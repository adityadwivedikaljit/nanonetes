#!/usr/bin/env -S deno run --allow-net=127.0.0.1:8772 --allow-read=.,.. --allow-write=aside --allow-run=git
/**
 * THE STUDIO SERVER — a thin shell over the pure handlers. No logic lives
 * here; it only carries bytes between the browser and the functions the
 * batteries gate.
 *
 *   deno task studio        → http://127.0.0.1:8772
 */
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  addSitePage,
  citizenManifest,
  composeHandler,
  historyList,
  historyRead,
  historyRestore,
  lawsHandler,
  loadSite,
  loadWorkingCopy,
  publishSite,
  readSiteCustom,
  readSitePages,
  removeSitePage,
  saveSite,
  saveSiteCustom,
  templatesHandler,
} from "../shared/webnetes/studio/handlers.ts";
import type { VersionEntry } from "../shared/webnetes/studio/history.ts";
import { igForSlug, validateMediaPayload, writeMedia } from "../shared/webnetes/studio/media.ts";
import { parseMediaRecords } from "../shared/webnetes/studio/media-library.ts";
import { SLUG_RE, siteOf } from "../shared/webnetes/studio/slug.ts";
import { addRedirect, parseRedirects } from "../shared/webnetes/pages.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
/** the real hands: write into the aside tree (text or bytes), commit through git */
const realDeps = {
  write: (path: string, data: string | Uint8Array) => {
    const file = join(ROOT, path);
    Deno.mkdirSync(dirname(file), { recursive: true });
    if (typeof data === "string") Deno.writeTextFileSync(file, data);
    else Deno.writeFileSync(file, data);
  },
  commit: (msg: string) => {
    new Deno.Command("git", { cwd: ROOT, args: ["add", "-A", "aside/"] }).outputSync();
    new Deno.Command("git", { cwd: ROOT, args: ["commit", "-m", msg] }).outputSync();
  },
};
const realRead = (slug: string): string => {
  try {
    return Deno.readTextFileSync(join(ROOT, "aside", slug, "index.html"));
  } catch {
    return "";
  }
};
/** a raw repo-relative read — the page registry lives at aside/<site>/pages.json */
const realReadPath = (path: string): string => {
  try {
    return Deno.readTextFileSync(join(ROOT, path));
  } catch {
    return "";
  }
};

/** the real handle list: the directories under aside/<slug>/instagram/ */
const realListHandles = (slug: string): string[] => {
  try {
    return [...Deno.readDirSync(join(ROOT, "aside", slug, "instagram"))]
      .filter((e) => e.isDirectory)
      .map((e) => e.name);
  } catch {
    return []; // a site with no instagram drop is simply a site with no handles
  }
};
/** the real IG hands: the cross-fleet index, and one site's on-disk handles */
const realIgDeps = {
  readIgIndex: (): unknown =>
    JSON.parse(Deno.readTextFileSync(join(ROOT, "workers/api/src/data/ig-index.json"))),
  listHandles: realListHandles,
};

/** the real time machine: git reads the notarized past of the aside tree */
const realGitLog = (slug: string): VersionEntry[] => {
  try {
    const out = new Deno.Command("git", {
      cwd: ROOT,
      args: ["log", "--format=%H|%aI|%s", "--", `aside/${slug}/index.html`],
    }).outputSync();
    if (!out.success) return []; // no history yet is an empty history, honestly
    return new TextDecoder().decode(out.stdout)
      .split("\n")
      .filter((line) => /^[0-9a-f]{40}\|/.test(line))
      .map((line) => {
        const [hash = "", date = "", ...rest] = line.split("|"); // the subject may carry "|"
        return { hash, date, msg: rest.join("|") };
      });
  } catch {
    return [];
  }
};
const realGitShow = (slug: string, hash: string): string => {
  try {
    const out = new Deno.Command("git", {
      cwd: ROOT,
      args: ["show", `${hash}:aside/${slug}/index.html`],
    }).outputSync();
    return out.success ? new TextDecoder().decode(out.stdout) : "";
  } catch {
    return "";
  }
};
/** a restore reuses the save hands — old bytes come from git, the write lands where save writes */
const realRestoreDeps = {
  read: realGitShow,
  write: realDeps.write,
  commit: realDeps.commit,
};

const STUDIO_DIR = new URL("../public/studio/", import.meta.url).pathname;
const STUDIO_HTML = STUDIO_DIR + "index.html";
const MIME: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".html": "text/html; charset=utf-8",
};

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

Deno.serve({ port: 8772, hostname: "127.0.0.1" }, async (req) => {
  const url = new URL(req.url);
  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    return new Response(Deno.readTextFileSync(STUDIO_HTML), { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  // the studio's own static assets (S round 2: the app is split by responsibility)
  if (req.method === "GET" && url.pathname.startsWith("/studio/")) {
    const rel = url.pathname.slice("/studio/".length);
    const file = STUDIO_DIR + rel;
    if (!file.startsWith(STUDIO_DIR) || !rel.match(/^([\w.-]+\/)?[\w.-]+\.[a-z]+$/)) {
      return json({ error: "not found" }, 404);
    }
    try {
      return new Response(Deno.readTextFileSync(file), {
        headers: { "content-type": MIME[file.slice(file.lastIndexOf("."))] ?? "text/plain" },
      });
    } catch {
      return json({ error: "not found" }, 404);
    }
  }
  if (req.method === "GET" && url.pathname === "/api/citizens") return json(citizenManifest());
  if (req.method === "GET" && url.pathname === "/api/templates") return json(templatesHandler());
  // ---------- G8-v1: the comments — the author's threads per section ----------
  if (req.method === "GET" && url.pathname.startsWith("/api/comments/")) {
    const slug = decodeURIComponent(url.pathname.slice("/api/comments/".length));
    if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
    let comments: unknown[] = [];
    try { comments = (JSON.parse(Deno.readTextFileSync(join(ROOT, "aside", slug, "comments.json"))) ?? {}).comments ?? []; } catch { /* no file yet */ }
    return json({ ok: true, slug, comments });
  }
  if (req.method === "POST" && url.pathname.startsWith("/api/comments/")) {
    const slug = decodeURIComponent(url.pathname.slice("/api/comments/".length));
    if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
    let body: { comments?: unknown };
    try { body = await req.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
    const list = Array.isArray(body.comments) ? (body.comments as unknown[]).slice(0, 200) : null;
    if (!list) return json({ ok: false, error: "comments: expected a list" }, 400);
    for (const [i2, cm] of list.entries()) {
      if (typeof cm !== "object" || cm === null) throw new TypeError(`comments[${i2}]: expected an object`);
    }
    try {
      Deno.mkdirSync(join(ROOT, "aside", slug), { recursive: true });
      Deno.writeTextFileSync(join(ROOT, "aside", slug, "comments.json"), JSON.stringify({ slug, comments: list, savedAt: Date.now() }));
    } catch (e) {
      return json({ ok: false, error: String(e).slice(0, 120) }, 500);
    }
    // best-effort, same law as the assets route: the file write is the feature
    try { realDeps.commit(`studio: ${slug} comments updated`); } catch { /* nicety */ }
    return json({ ok: true, slug, count: list.length });
  }
  // ---------- G5 completion: the asset library — the saved-section snapshots ----------
  if (req.method === "GET" && url.pathname.startsWith("/api/assets/")) {
    const slug = decodeURIComponent(url.pathname.slice("/api/assets/".length));
    if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
    let libraries: unknown[] = [];
    try { libraries = (JSON.parse(Deno.readTextFileSync(join(ROOT, "aside", slug, "assets.json"))) ?? {}).libraries ?? []; } catch { /* no file yet */ }
    return json({ ok: true, slug, libraries });
  }
  if (req.method === "POST" && url.pathname.startsWith("/api/assets/")) {
    const slug = decodeURIComponent(url.pathname.slice("/api/assets/".length));
    if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
    let body: { libraries?: unknown };
    try { body = await req.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
    const libs = Array.isArray(body.libraries) ? (body.libraries as unknown[]).slice(0, 24) : null;
    if (!libs) return json({ ok: false, error: "libraries: expected a list" }, 400);
    for (const [i2, lib] of libs.entries()) {
      const l = lib as { assets?: unknown[]; media?: unknown };
      if (typeof lib !== "object" || lib === null || !Array.isArray(l.assets)) {
        throw new TypeError(`libraries[${i2}]: expected an object with an assets list`);
      }
      if (l.assets.length > 40) l.assets = l.assets.slice(0, 40);
      // the media shelf rides the same payload — a malformed record is a named
      // 400 before anything is written
      if ("media" in l) {
        try {
          parseMediaRecords(l.media);
        } catch (e) {
          if (e instanceof TypeError) return json({ ok: false, error: `libraries[${i2}].${e.message}` }, 400);
          throw e;
        }
      }
    }
    const bytes = JSON.stringify(libs);
    if (bytes.length > 512_000) return json({ ok: false, error: "the asset library is over 512 KB" }, 413);
    try {
      Deno.mkdirSync(join(ROOT, "aside", slug), { recursive: true });
      Deno.writeTextFileSync(join(ROOT, "aside", slug, "assets.json"), JSON.stringify({ slug, libraries: libs, savedAt: Date.now() }));
    } catch (e) {
      return json({ ok: false, error: String(e).slice(0, 120) }, 500);
    }
    // the file write is the feature — the git commit is a nicety and never
    // fails the save (a commit refusal still leaves the store holding)
    try { realDeps.commit(`studio: ${slug} asset library updated`); } catch { /* best-effort */ }
    return json({ ok: true, slug, count: libs.length });
  }
  if (req.method === "POST" && url.pathname === "/api/save") {
    const { slug, model } = await req.json() as { slug: string; model: unknown };
    return json(saveSite(slug, model, realDeps));
  }
  // ---------- the page registry: the site's page list, server-held ----------
  // GET    /api/pages/<site>        → the registered page names
  // POST   /api/pages/<site>        → add a page  { name }
  // DELETE /api/pages/<site>/<name> → remove a page
  // The list used to live only in the browser's localStorage; it is shared
  // now, so a page added in one browser is visible in another.
  if (url.pathname.startsWith("/api/pages/")) {
    const parts = url.pathname.slice("/api/pages/".length).split("/");
    const site = decodeURIComponent(parts[0] ?? "");
    if (req.method === "GET" && parts.length === 1) {
      return json({ ok: true, site, pages: readSitePages(site, realReadPath) });
    }
    if (req.method === "POST" && parts.length === 1) {
      const body = await req.json().catch(() => ({})) as { name?: unknown };
      const r = addSitePage(site, typeof body?.name === "string" ? body.name : "", realDeps, realReadPath);
      return json(r, r.ok ? 200 : 400);
    }
    if (req.method === "DELETE" && parts.length === 2) {
      const r = removeSitePage(site, decodeURIComponent(parts[1] ?? ""), realDeps, realReadPath);
      return json(r, r.ok ? 200 : 400);
    }
    return json({ ok: false, error: "method not allowed" }, 405);
  }
  // ---------- site custom code: the Wix Settings > Custom Code list ----------
  // GET  /api/site-custom/<site> → the site's snippets (All pages / specific)
  // POST /api/site-custom/<site> → replace the list  { custom: [...] }
  // Site state, beside the page registry — never a page-model field.
  //   https://support.wix.com/en/article/wix-editor-embedding-custom-code-on-your-site
  if (url.pathname.startsWith("/api/site-custom/")) {
    const site = decodeURIComponent(url.pathname.slice("/api/site-custom/".length));
    if (req.method === "GET") {
      return json({ ok: true, site, custom: readSiteCustom(site, realReadPath) });
    }
    if (req.method === "POST") {
      const body = await req.json().catch(() => ({})) as { custom?: unknown };
      const r = saveSiteCustom(site, body?.custom ?? [], realDeps);
      return json(r, r.ok ? 200 : 400);
    }
    return json({ ok: false, error: "method not allowed" }, 405);
  }
  // ---------- Publish: site-level, Wix's top-right Publish ----------
  // "Click Publish at the top right of the editor to make your changes live."
  // The current page's live model plus every registered page are composed with
  // the site menu applied and written in one act. The site's custom-code
  // registry rides the same act: every page gets its applicable share.
  if (req.method === "POST" && url.pathname.startsWith("/api/publish/")) {
    const site = decodeURIComponent(url.pathname.slice("/api/publish/".length));
    const body = await req.json().catch(() => ({})) as { slug?: unknown; model?: unknown; siteCustom?: unknown };
    const slug = typeof body?.slug === "string" ? body.slug : site;
    const pages = readSitePages(site, realReadPath);
    // The client's live registry rides the publish body (an Apply that has not
    // finished its own POST must not lose the snippet to a race). When it is
    // present it is validated and becomes the stored registry first; otherwise
    // the on-disk registry is the source. Either way publish reads ONE list.
    let siteCustom = readSiteCustom(site, realReadPath);
    if (body?.siteCustom !== undefined) {
      const saved = saveSiteCustom(site, body.siteCustom, realDeps);
      if (!saved.ok) return json(saved, 400);
      siteCustom = saved.custom;
    }
    const r = publishSite(site, slug, body?.model, pages, realRead, realDeps, siteCustom);
    return json(r, r.ok ? 200 : 400);
  }
  // ---------- slug-change redirects: the 301 Wix leaves behind ----------
  // "Wix automatically creates a 301 redirect for the page so the old link
  // refers to the new link" (studio-editor-adding-and-managing-pages). On a
  // page rename the studio posts old→new here; the record lives beside the
  // site so a redeploy keeps the permanent redirects.
  if (req.method === "POST" && url.pathname.startsWith("/api/redirects/")) {
    const site = decodeURIComponent(url.pathname.slice("/api/redirects/".length));
    if (!SLUG_RE.test(site) || site.includes("~")) return json({ ok: false, error: `illegal site "${site}"` }, 400);
    let body: { from?: unknown; to?: unknown };
    try { body = await req.json() as { from?: unknown; to?: unknown }; } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
    if (typeof body.from !== "string" || typeof body.to !== "string") {
      return json({ ok: false, error: "redirects: expected from and to" }, 400);
    }
    const file = join(ROOT, "aside", site, "redirects.json");
    let raw: string | null = null;
    try { raw = Deno.readTextFileSync(file); } catch { /* first redirect for this site */ }
    const map = addRedirect(parseRedirects(raw), body.from, body.to);
    try {
      Deno.mkdirSync(dirname(file), { recursive: true });
      Deno.writeTextFileSync(file, JSON.stringify(map, null, 2));
    } catch (e) {
      return json({ ok: false, error: String(e).slice(0, 120) }, 500);
    }
    try { realDeps.commit(`studio: ${site} redirect ${body.from || "(home)"} → ${body.to || "(home)"}`); } catch { /* best-effort */ }
    return json({ ok: true, site, count: Object.keys(map).length });
  }
  // ---------- the working copy: reopen restores the autosaved draft ----------
  // Wix's editor reopens onto the autosaved working copy; the draft shadow
  // record wins over the published page (handlers.loadWorkingCopy).
  if (req.method === "GET" && url.pathname.startsWith("/api/working/")) {
    const slug = decodeURIComponent(url.pathname.slice("/api/working/".length));
    return json(loadWorkingCopy(slug, realRead));
  }
  if (req.method === "GET" && url.pathname.startsWith("/api/site/")) {
    const slug = url.pathname.slice("/api/site/".length);
    return json(loadSite(slug, realRead));
  }
  // ---------- page delete: unlisting a page takes its bytes with it ----------
  if (req.method === "DELETE" && url.pathname.startsWith("/api/site/")) {
    const slug = url.pathname.slice("/api/site/".length);
    if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
    // a bare slug IS the site — deletion here is a page-level act; a whole
    // site's removal is a file-tree decision, never a panel click
    if (!slug.includes("~")) return json({ ok: false, error: "refusing to delete a whole site (the home page)" }, 400);
    const file = join(ROOT, "aside", slug, "index.html");
    try {
      Deno.removeSync(file);
    } catch {
      return json({ ok: false, error: `page "${slug}" has no saved model` }, 404);
    }
    realDeps.commit(`studio: ${slug} deleted from the studio`);
    try { Deno.removeSync(join(ROOT, "aside", slug)); } catch { /* non-empty or gone — nothing to sweep */ }
    return json({ ok: true, slug });
  }
  // ---------- history: time travel over the notarization (PKG-004) ----------
  if (req.method === "GET" && url.pathname.startsWith("/api/history/")) {
    const rest = url.pathname.slice("/api/history/".length);
    const slash = rest.indexOf("/");
    const slug = slash === -1 ? rest : rest.slice(0, slash);
    const hash = slash === -1 ? undefined : rest.slice(slash + 1);
    try {
      // the list of a site's notarized moments, newest first — or the bytes of one
      return hash === undefined ? json(historyList(slug, realGitLog)) : json(historyRead(slug, hash, realGitShow));
    } catch (e) {
      // a lying slug/hash is a named 400, the compose boundary's own convention
      if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
      throw e;
    }
  }
  if (req.method === "POST" && url.pathname.startsWith("/api/history/") && url.pathname.endsWith("/restore")) {
    const slug = url.pathname.slice("/api/history/".length, -"/restore".length);
    const { hash } = await req.json() as { hash: string };
    return json(historyRestore(slug, hash, realRestoreDeps));
  }
  if (req.method === "POST" && url.pathname === "/api/compose") {
    // raw JSON in; a model that never validates is a named 400, not a silent
    // compose. A body of { model, site } carries the site-wide custom-code
    // context (pageName + snippets); a bare model stays the old contract.
    const body = await req.json();
    const hasSite = body !== null && typeof body === "object" && "model" in body && "site" in body;
    const r = hasSite
      ? composeHandler((body as Record<string, unknown>)["model"], (body as Record<string, unknown>)["site"])
      : composeHandler(body);
    return json(r, r.ok === false && r.error !== undefined ? 400 : 200);
  }
  if (req.method === "POST" && url.pathname === "/api/laws") {
    const { html } = await req.json() as { html: string };
    return json(lawsHandler(html));
  }
  // ---------- media: uploads land inside the site's own assets (PKG-007) ----------
  if (req.method === "POST" && url.pathname === "/api/studio/media") {
    const body = await req.json() as { slug?: unknown; filename?: unknown; dataBase64?: unknown; folder?: unknown };
    try {
      if (typeof body.slug !== "string") {
        throw new TypeError(`illegal slug "${String(body.slug)}" — must be a string`);
      }
      const media = validateMediaPayload({ name: body.filename, dataBase64: body.dataBase64 });
      const folder = body.folder === undefined ? undefined : String(body.folder);
      return json({ ok: true, path: writeMedia(body.slug, media, realDeps, folder).path });
    } catch (e) {
      // a lying payload/slug is a named 400 — the same convention as history
      if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
      throw e;
    }
  }
  if (req.method === "GET" && url.pathname.startsWith("/api/studio/ig/")) {
    const slug = url.pathname.slice("/api/studio/ig/".length);
    try {
      return json(igForSlug(slug, realIgDeps));
    } catch (e) {
      if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
      throw e;
    }
  }
  // ---------- media-list: the Kiln's grid (MEERA-5) — a site's own uploads ----------
  if (req.method === "GET" && url.pathname === "/api/studio/media-list") {
    const slug = url.searchParams.get("slug") ?? "";
    try {
      if (!SLUG_RE.test(slug)) throw new TypeError(`illegal slug "${slug}"`);
      // ISSUE-45: the folders ride the list — the site's own shelves, one
      // level deep; the optional folder filter reads that shelf only
      const folder = url.searchParams.get("folder") ?? "";
      if (folder && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(folder)) throw new TypeError(`illegal folder "${folder}"`);
      const base = join(ROOT, "aside", siteOf(slug), "assets", "studio");
      const dir = folder ? join(base, folder) : base;
      const files: Array<{ name: string; path: string; mtime: number }> = [];
      const folders: string[] = [];
      try {
        for (const e of Deno.readDirSync(dir)) {
          if (e.isDirectory && !folder) { folders.push(e.name); continue; }
          if (!e.isFile) continue;
          const st = Deno.statSync(join(dir, e.name));
          files.push({ name: e.name, path: folder ? `assets/studio/${folder}/${e.name}` : `assets/studio/${e.name}`, mtime: st.mtime?.getTime() ?? 0 });
        }
      } catch {
        // no studio dir yet is simply no uploads yet — an honest empty grid
      }
      files.sort((a, b) => b.mtime - a.mtime); // newest first — the kiln's fresh work on top
      folders.sort();
      return json({ ok: true, slug, folder, files, folders });
    } catch (e) {
      if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
      throw e;
    }
  }
  // ---------- media bytes: the Kiln's thumbnails, by slug + bare name ----------
  if (req.method === "GET" && url.pathname === "/api/studio/media") {
    const slug = url.searchParams.get("slug") ?? "";
    const name = url.searchParams.get("name") ?? "";
    // the same grammar guards the write side enforces: the slug law, and a
    // bare file name — separators (and with them "../" traversal) refused
    if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
    // ISSUE-45: the name may carry ONE folder shelf — never a traversal
    if (!/^(?:[a-z0-9]+(-[a-z0-9]+)*\/)?[A-Za-z0-9.-]+$/.test(name) || name.includes("..")) {
      return json({ ok: false, error: `illegal media name "${name}"` }, 400);
    }
    const types: Record<string, string> = {
      ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif",
    };
    const ext = name.slice(name.lastIndexOf(".")).toLowerCase();
    try {
      const slash = name.indexOf("/");
      const rel = slash === -1 ? join("assets", "studio", name) : join("assets", "studio", name.slice(0, slash), name.slice(slash + 1));
      const bytes = Deno.readFileSync(join(ROOT, "aside", siteOf(slug), rel));
      return new Response(bytes, { headers: { "content-type": types[ext] ?? "application/octet-stream" } });
    } catch {
      return json({ ok: false, error: "not found" }, 404);
    }
  }
  // ---------- the preview's site-relative media (MEERA-5/6): the srcdoc canvas
  // resolves site-relative paths against the studio origin, so the studio
  // serves the two media shapes — studio uploads (assets/studio/<name>) and
  // the instagram harvest (instagram/<handle>/…/<file>) — by UNIQUE match
  // across the fleet. A name living in two sites' trees is refused by name,
  // never guessed. ----------
  {
    const rel = url.pathname.match(/^\/(assets\/studio\/[A-Za-z0-9.-]+|instagram\/[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)+)$/)?.[1];
    if (req.method === "GET" && rel) {
      const types: Record<string, string> = {
        ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
        ".webp": "image/webp", ".gif": "image/gif", ".mp4": "video/mp4",
      };
      const hits: string[] = [];
      try {
        for (const site of Deno.readDirSync(join(ROOT, "aside"))) {
          if (!site.isDirectory) continue;
          try {
            Deno.statSync(join(ROOT, "aside", site.name, ...rel.split("/")));
            hits.push(site.name);
          } catch { /* not in this site's tree */ }
        }
      } catch { /* no aside tree, no media */ }
      if (hits.length === 1) {
        const ext = rel.slice(rel.lastIndexOf(".")).toLowerCase();
        const bytes = Deno.readFileSync(join(ROOT, "aside", hits[0]!, ...rel.split("/")));
        return new Response(bytes, { headers: { "content-type": types[ext] ?? "application/octet-stream" } });
      }
      return json(
        { ok: false, error: hits.length === 0 ? "not found" : `ambiguous media path "${rel}" — it lives in ${hits.length} sites' trees` },
        404,
      );
    }
  }
  return json({ error: "not found" }, 404);
});
