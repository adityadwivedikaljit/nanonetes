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
  citizenManifest,
  composeHandler,
  historyList,
  historyRead,
  historyRestore,
  lawsHandler,
  loadSite,
  saveSite,
  templatesHandler,
} from "../shared/webnetes/studio/handlers.ts";
import type { VersionEntry } from "../shared/webnetes/studio/history.ts";
import { igForSlug, validateMediaPayload, writeMedia } from "../shared/webnetes/studio/media.ts";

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
  if (req.method === "POST" && url.pathname === "/api/save") {
    const { slug, model } = await req.json() as { slug: string; model: unknown };
    return json(saveSite(slug, model, realDeps));
  }
  if (req.method === "GET" && url.pathname.startsWith("/api/site/")) {
    const slug = url.pathname.slice("/api/site/".length);
    return json(loadSite(slug, realRead));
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
    // raw JSON in; a model that never validates is a named 400, not a silent compose
    const model = await req.json();
    const r = composeHandler(model);
    return json(r, r.ok === false && r.error !== undefined ? 400 : 200);
  }
  if (req.method === "POST" && url.pathname === "/api/laws") {
    const { html } = await req.json() as { html: string };
    return json(lawsHandler(html));
  }
  // ---------- media: uploads land inside the site's own assets (PKG-007) ----------
  if (req.method === "POST" && url.pathname === "/api/studio/media") {
    const body = await req.json() as { slug?: unknown; filename?: unknown; dataBase64?: unknown };
    try {
      if (typeof body.slug !== "string") {
        throw new TypeError(`illegal slug "${String(body.slug)}" — must be a string`);
      }
      const media = validateMediaPayload({ name: body.filename, dataBase64: body.dataBase64 });
      return json({ ok: true, path: writeMedia(body.slug, media, realDeps).path });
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
  return json({ error: "not found" }, 404);
});
