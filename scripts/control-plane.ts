#!/usr/bin/env -S deno run --node-modules-dir=manual --allow-read=/home/kaljit/dev/workspace --allow-write=/home/kaljit/dev/workspace --allow-run --allow-env --allow-net=127.0.0.1:8788
/**
 * Nanonetes control plane (B2) — LOCAL ONLY, binds 127.0.0.1:8788.
 *
 * Lets the /admin/ console (running on the public site) manage the static
 * fleet from this machine: contact-layer toggles, whole-page edits, deploys.
 * Every mutating endpoint requires a Firebase ID token whose decoded claim
 * is admin:true (verified against the project's public keys), and every
 * mutation is git-committed so anything can be undone with git.
 *
 *   deno run --node-modules-dir=manual --allow-read=/home/kaljit/dev/workspace \
 *     --allow-write=/home/kaljit/dev/workspace --allow-run --allow-env \
 *     --allow-net=127.0.0.1:8788 scripts/control-plane.ts   # 127.0.0.1:8788
 *
 * TypeScript since Phase 3 (2026-10-02); behavior proven by the same endpoint suites.
 *
 * Do NOT expose this port beyond loopback. There is no other guardrail.
 */
import http from "node:http";
import { readdirSync, existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFileSync, writeFileSync, unlinkSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { flipContact, validateEdit, retirePlan, applyRetirement, reactivatePlan, logEntry, hideSection, showSection, editSectionText, swapSectionImage, hiddenSectionIds, validateSectionText, validateImageUpload, decodeImageData, setFeatureFlag, effectiveFlags, validateFeatureOp, FEATURE_KEYS, embedsOnPage, applyEmbed, removeEmbed, validateEmbedOp, buildEmbedBlock, syncEmbedRuntime, sectionInnerEnd } from "./lib/control-plane-lib.ts";
import { discoverAdapter, extractStorefront, applyStorefront } from "../shared/webnetes.ts";
import { applyStorefrontWithParts } from "../shared/webnetes/parts.ts";
import { reidentifyPremium } from "../shared/webnetes.ts";
import { webnetesStorefrontFromRaw } from "../shared/models/webnetes.ts";
import { createDeployRunner } from "./deploy-runner.ts";
import { galleryImagePath } from "./lib/control-plane-lib.ts";

/** The shape every handler throws: bare { status, message } literals, preserved exactly. */
interface HttpError {
  status: number;
  message: string;
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require_ = createRequire(join(root, "..", "tools-firebase", "package.json"));
const { cert, getApps, initializeApp } = require_("firebase-admin");
const { getAuth } = require_("firebase-admin/auth");

if (!getApps().length) {
  initializeApp({ credential: cert("/home/kaljit/dev/workspace/.firebase-service-account.json"), projectId: "nanonetes" });
}

const PORT = 8788;
const CONTACT = join(root, "roster", "contact-test.json");
const FEATURES = join(root, "roster", "features.json");
const EMBEDS = join(root, "roster", "embeds.json");
const EMBED_RUNTIME = join(root, "public", "assets", "brand", "nn-embed.js");
const exec = promisify(execFile);

// W6 — every webnetes apply ships live (CEO verbatim: "deployed real time
// live as soon as I change them in dashboard or crm"). Webnetes edits the
// aside/ SOURCE tree; aside sites serve from the SEPARATE `aside-sites`
// Pages project — `deno task aside-deploy` = aside-build (aside/ →
// aside-sites/public/) + wrangler deploy of that project. deploy.sh (the
// main site) does NOT carry asides and is the wrong pipeline here. Deploys
// run DETACHED: saves return instantly, saves landing mid-deploy coalesce
// into one follow-up (last-wins — each deploy builds from disk).
// THREE independent locks — the two site trees live in two Cloudflare Pages
// projects, and the manual Deploy card is a third, heavier path:
//   aside-sites  save-ship: TARGETED — aside-build --only re-stages just the
//                changed sites; wrangler's warm cache uploads only their
//                bytes. A one-site save never runs the 47-site fleet
//                (CEO, 2026-11-06). Empty scopes = full build (Deploy card).
//   main         save-ship: LEAN therapist ship — stage+stamp+deploy without
//                the platform build (no sync/gates/bundle rebuild).
//   platform     the manual Deploy card: the FULL deploy.sh (sync, gates
//                announcement, bundle build, everything) — unchanged.
const ships = {
  "aside-sites": createDeployRunner(async (pendingScopes: string[]) => {
    const buildArgs = pendingScopes.length
      ? ["task", "aside-build", ...pendingScopes.flatMap((s) => ["--only", s])]
      : ["task", "aside-build"];
    await exec("deno", buildArgs, {
      cwd: root, timeout: 900_000, maxBuffer: 4_000_000,
      env: { ...process.env },
    });
    const o = await exec("npx", ["-y", "wrangler", "pages", "deploy", "aside-sites/public", "--project-name", "aside-sites", "--commit-dirty=true"], {
      cwd: root, timeout: 900_000, maxBuffer: 4_000_000,
      env: { ...process.env },
    });
    return o.stdout;
  }),
  main: createDeployRunner(async () => {
    const o = await exec("bash", ["scripts/ship-therapist.sh"], {
      cwd: root, timeout: 900_000, maxBuffer: 4_000_000,
      env: { ...process.env },
    });
    return o.stdout;
  }),
  platform: createDeployRunner(() =>
    exec("bash", ["scripts/deploy.sh"], {
      cwd: root, timeout: 900_000, maxBuffer: 4_000_000,
      env: { ...process.env, SKIP_GATES: "1" },
    }).then((o) => o.stdout),
  ),
};
const shipFor = (slug: string) => {
  const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8")) as { therapists: { slug: string; sub?: string }[] };
  return roster.therapists.some((t) => t.slug === slug || t.sub === slug) ? ships.main : ships["aside-sites"];
};
const siteMapPromise = import("file://" + join(root, "roster", "site-map.js")) as Promise<{ SITES: Record<string, string> }>;
const siteFileFor = async (slugParam: string): Promise<string> => {
  // the URL names the SITE (its subdomain); the folder is storage. Asides use
  // one string for both; therapists differ (sub "anjali" → folder
  // "anjali-gupta") — resolve through the one mapping of record.
  const { SITES } = await siteMapPromise;
  const folder = SITES[slugParam] ?? slugParam;
  for (const p of [join(root, "aside", slugParam, "index.html"), join(root, "aside", folder, "index.html"), join(root, "public", "therapists", folder, "index.html")]) {
    if (existsSync(p)) return p;
  }
  throw { status: 404, message: "Unknown slug (no aside or therapist site carries it)." };
};

const send = (res: http.ServerResponse, status: number, body: unknown, extra: http.OutgoingHttpHeaders = {}) => {
  // Origin allowlist: the production console + the local dev server's console
  // (loopback→loopback). Every route stays admin-gated regardless of origin.
  const ALLOWED_ORIGINS = new Set(["https://nanonetes.com", "http://127.0.0.1:8770", "http://localhost:8770"]);
  const origin = res.req?.headers?.origin; // node types headers loosely; real header values are strings
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": ALLOWED_ORIGINS.has(origin as string) ? origin as string : "https://nanonetes.com",
    "access-control-allow-headers": "authorization, content-type",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    ...extra,
  });
  res.end(JSON.stringify(body));
};

function readLog(file: string): unknown[] {
  try { return JSON.parse(readFileSync(file, "utf8")); } catch { return []; }
}

const run = async (cmd: string, args: string[], opts: import("node:child_process").ExecFileOptions = {}): Promise<string> => {
  const { stdout } = await exec(cmd, args, { cwd: root, ...opts });
  return stdout.trim();
};

// git add that tolerates absent paths: roster/features-stash exists only while
// some feature removal is live — on a clean tree `git add` on it hard-errors
// and the flip would 500 (latent since B6; surfaces only when the dir is gone).
const gitAdd = async (...paths: string[]) => {
  const existing = paths.filter((p) => { try { return existsSync(join(root, p)); } catch { return false; } });
  if (existing.length) await run("git", ["add", ...existing]);
};

async function requireAdmin(req: http.IncomingMessage): Promise<string> {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) throw { status: 401, message: "Bearer token required." };
  let decoded;
  try {
    decoded = await getAuth().verifyIdToken(auth.slice(7));
  } catch (e) {
    // silent 401s cost hours today — the verify failure reason goes to the
    // plane log; the client still gets a clean 401
    console.error(`[control-plane] verify failed: ${(e as { code?: string; message?: string }).code || ""} ${(e as Error).message?.slice(0, 200)}`);
    throw { status: 401, message: "Invalid or expired token." }; // malformed/forged tokens are 401, never a 500
  }
  if (decoded.admin !== true) throw { status: 403, message: "Administrator claim required." };
  return decoded.uid;
}

/** Request-body boundary: dynamic JSON — each route declares the shape it assumes; the lib helpers re-validate and throw. */
const json = <T = Record<string, unknown>>(req: http.IncomingMessage): Promise<T> => new Promise((resolve, reject) => {
  let b = "";
  req.on("data", (c) => { b += c; if (b.length > 1_000_000) reject(new Error("body too large")); });
  req.on("end", () => { try { resolve((b ? JSON.parse(b) : {}) as T); } catch (e) { reject(e); } });
  req.on("error", reject);
});

/** Raw bytes for the upload route — its own cap (JSON's 1 MB is for JSON routes). */
const readRaw = (req: http.IncomingMessage, limitBytes = 8 * 1024 * 1024): Promise<Buffer> => new Promise((resolve, reject) => {
  const chunks: Buffer[] = [];
  let size = 0;
  req.on("data", (c: Buffer) => {
    size += c.length;
    if (size > limitBytes) { req.destroy(); reject({ status: 413, message: "Image too large (8 MB max)." }); return; }
    chunks.push(c);
  });
  req.on("end", () => resolve(Buffer.concat(chunks)));
  req.on("error", reject);
});

const server = http.createServer(async (req, res) => {
  // Private Network Access: the PRODUCTION console (https://nanonetes.com)
  // calling this loopback plane is a public→local request — Chrome only
  // allows it when the preflight answers this header. Without it every
  // local-plane card fails with "Failed to fetch" from production.
  // Local/Private Network Access: the PRODUCTION console (https://nanonetes.com)
  // calling this loopback plane is a public→local request. Chrome gates it on
  // the preflight: BOTH spellings — the newer "Local-Network" and the legacy
  // "Private-Network" — are answered; without them every local-plane card
  // fails with "Failed to fetch" from the production dashboard.
  if (req.method === "OPTIONS") {
    return send(res, 204, {}, {
      "Access-Control-Allow-Local-Network": "true",
      "Access-Control-Allow-Private-Network": "true",
    });
  }
  const url = new URL(req.url as string, "http://127.0.0.1"); // req.url is always set on server requests
  try {
    const uid = await requireAdmin(req); // every endpoint below is admin-only

    if (req.method === "GET" && url.pathname === "/api/sites") {
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      const dirty = (await run("git", ["status", "--porcelain", "--", "public", "roster"])).length > 0;
      const last = await run("git", ["log", "--oneline", "-1"]).catch(() => "");
      return send(res, 200, {
        sites: roster.therapists.map((t: { slug: string; name: string; tagline: string }) => ({
          slug: t.slug, name: t.name, tagline: t.tagline,
          contact: (config.sites?.[t.slug]?.testMode ?? config.testMode) ? "test" : "dormant",
        })),
        dirty, last,
      });
    }

    if (req.method === "POST" && url.pathname === "/api/contact") {
      const body = await json<{ mode?: unknown; site?: unknown }>(req);
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (body.site && !roster.therapists.some((t: { slug: string }) => t.slug === body.site)) throw { status: 400, message: "Unknown slug." };
      const next = flipContact(config, { mode: body.mode as "test" | "dormant", site: body.site as string | undefined }); // compile-time-only casts — flipContact re-validates both and throws on bad input
      writeFileSync(CONTACT, JSON.stringify(next, null, 2) + "\n");
      const args = ["run", "--allow-read=.", "--allow-write=public/therapists", "scripts/inject-contact-layer.ts", ...(body.site ? [body.site as string] : [])]; // cast compile-time-only — the roster check above proved body.site is a slug string
      const out = await run("deno", args);
      const changed = (out.match(/repl|inj/g) || []).length;
      if (changed > 0) {
        await run("git", ["add", "roster/contact-test.json", "public/therapists"]);
        await run("git", ["commit", "-q", "-m", `chore(contact): ${body.mode}${body.site ? " → " + body.site : " fleet-wide"} (control plane)`]);
      }
      return send(res, 200, { ok: true, changed, output: out.split("\n").slice(-6) });
    }

    if (req.method === "GET" && url.pathname.startsWith("/api/site/")) {
      const slug = url.pathname.split("/")[3]!; // route shape /api/site/<slug> guarantees segment 3
      return send(res, 200, { slug, content: readFileSync(join(root, "public", "therapists", slug, "index.html"), "utf8") });
    }

    if (req.method === "POST" && url.pathname.startsWith("/api/site/")) {
      const slug = url.pathname.split("/")[3]!; // route shape /api/site/<slug> guarantees segment 3
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      const { content } = await json<{ content?: unknown }>(req);
      const problem = validateEdit(content);
      if (problem) throw { status: 400, message: problem };
      const file = join(root, "public", "therapists", slug, "index.html");
      writeFileSync(file, content as string); // compile-time-only — validateEdit enforced typeof content === "string" (it throws otherwise)
      await run("git", ["add", `public/therapists/${slug}/index.html`]);
      await run("git", ["commit", "-q", "-m", `chore(content): ${slug} page edited via control plane`]);
      return send(res, 200, { ok: true, slug });
    }

    if (req.method === "POST" && url.pathname === "/api/revert-all") {
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const next = flipContact(config, { mode: "dormant" });
      writeFileSync(CONTACT, JSON.stringify(next, null, 2) + "\n");
      const out = await run("deno", ["run", "--allow-read=.", "--allow-write=public/therapists", "scripts/inject-contact-layer.ts"]);
      await run("git", ["add", "roster/contact-test.json", "public/therapists"]);
      await run("git", ["commit", "-q", "-m", "chore(contact): fleet reverted to dormant baseline (control plane)"]).catch(() => {});
      return send(res, 200, { ok: true, output: out.split("\n").slice(-4) });
    }

    if (req.method === "GET" && url.pathname === "/api/pipeline") {
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      let log: unknown[] = [];
      try { log = JSON.parse(readFileSync(join(root, "data", "reassignments.json"), "utf8")); } catch {}
      return send(res, 200, {
        active: roster.therapists.map((t: { slug: string; sub: string; name: string; tagline: string }) => ({
          slug: t.slug, sub: t.sub, name: t.name, tagline: t.tagline,
          contact: (config.sites?.[t.slug]?.testMode ?? config.testMode) ? "test" : "dormant",
        })),
        retired: (() => { try { return readdirSync(join(root, "aside")).filter((n2) => !n2.startsWith(".")); } catch { return []; } })(),
        log: log.slice(-10).reverse(),
      });
    }

    if (req.method === "POST" && url.pathname === "/api/pipeline/retire") {
      const body = await json<{ slug: string; reason?: string | null; by?: string }>(req); // retirePlan throws "Unknown slug" for absent slugs — helper re-validates
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const plan = retirePlan(roster, config, body.slug);
      await run("git", ["mv", join("public", "therapists", body.slug), join("aside", body.slug)]);
      writeFileSync(join(root, "roster", "sites.json"), JSON.stringify(plan.roster, null, 2) + "\n");
      writeFileSync(CONTACT, JSON.stringify(plan.contactConfig, null, 2) + "\n");
      await run("deno", ["run", "--allow-read=.", "--allow-write=roster,public/assets/brand", "scripts/sync-manifest.ts"]);
      const log = readLog(join(root, "data", "reassignments.json"));
      log.push(logEntry({ slug: body.slug, sub: plan.entry.sub, action: "retired", client: plan.entry.name, reason: body.reason || null, by: body.by || "founder" }));
      writeFileSync(join(root, "data", "reassignments.json"), JSON.stringify(log, null, 2) + "\n");
      await run("git", ["add", "aside", "public/therapists", "roster", "data/reassignments.json"]);
      await run("git", ["commit", "-q", "-m", `chore(pipeline): retired ${body.slug} (${body.reason || "no reason given"})`]);
      return send(res, 200, { ok: true, entry: plan.entry, note: "Slot retired. Subdomain now serves the brand 404 after the next deploy." });
    }

    if (req.method === "POST" && url.pathname === "/api/pipeline/reactivate") {
      const body = await json<{ slug: string; sub: string; name: string; tagline: string; specialty: string; by?: string }>(req); // reactivatePlan validates slug/sub/name/tagline/specialty and throws — helper re-validates
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const plan = reactivatePlan(roster, body);
      const asideDir = join(root, "aside", body.slug);
      await run("git", ["mv", asideDir, join("public", "therapists", body.slug)]);
      writeFileSync(join(root, "roster", "sites.json"), JSON.stringify(plan.roster, null, 2) + "\n");
      writeFileSync(CONTACT, JSON.stringify(applyRetirement(config, body.slug), null, 2) + "\n");
      await run("deno", ["run", "--allow-read=.", "--allow-write=roster,public/assets/brand", "scripts/sync-manifest.ts"]);
      const log = readLog(join(root, "data", "reassignments.json"));
      log.push(logEntry({ slug: body.slug, sub: body.sub, action: "reactivated", client: body.name, by: body.by || "founder" }));
      writeFileSync(join(root, "data", "reassignments.json"), JSON.stringify(log, null, 2) + "\n");
      await run("git", ["add", "aside", "public/therapists", "roster", "data/reassignments.json"]);
      await run("git", ["commit", "-q", "-m", `chore(pipeline): reactivated ${body.slug} for ${body.name}`]);
      return send(res, 200, { ok: true, note: "Slot reactivated. Deploy to bring the subdomain back." });
    }

    if (req.method === "POST" && url.pathname === "/api/deploy") {
      const tail = await ships.platform.runNow();
      return send(res, 200, { ok: true, tail: tail.split("\n").slice(-5) });
    }

    if (req.method === "GET" && url.pathname === "/api/deploy/status") {
      return send(res, 200, { "aside-sites": ships["aside-sites"].status(), main: ships.main.status(), platform: ships.platform.status() });
    }

    if (req.method === "GET" && url.pathname === "/api/status") {
      return send(res, 200, {
        last: await run("git", ["log", "--oneline", "-1"]).catch(() => ""),
        dirty: (await run("git", ["status", "--porcelain", "--", "public", "roster"])).length > 0,
      });
    }

    // B5 — Section inventory for one site (registry + live hidden state).
    // The file's markers are the truth of hidden state; the registry is the inventory.
    if (req.method === "GET" && url.pathname.startsWith("/api/sections/") && url.pathname.split("/").length === 4) {
      const slug = url.pathname.split("/")[3]!; // the guard above guarantees segment 3 exists
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };

      const registry = JSON.parse(readFileSync(join(root, "roster", "sections-registry.json"), "utf8"));
      const siteData = registry.sites[slug];
      if (!siteData) throw { status: 404, message: "Section registry not found for slug — run scripts/section-registry.ts." };

      const html = readFileSync(join(root, "public", "therapists", slug, "index.html"), "utf8");
      const hidden = new Set(hiddenSectionIds(html));
      return send(res, 200, {
        slug,
        site: siteData.site,
        sections: siteData.sections.map((s: { id: string }) => ({ ...s, hidden: hidden.has(s.id) })),
      });
    }

    // B5 — Hide section (idempotent-guarded: double-hide is a 409, never a double wrap)
    if (req.method === "POST" && url.pathname.startsWith("/api/sections/") && url.pathname.endsWith("/hide")) {
      const slug = url.pathname.split("/")[3]!; // route shape /api/sections/<slug>/hide guarantees segment 3
      const body = await json<{ sectionId?: unknown }>(req);
      const { sectionId } = body;

      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      if (!sectionId || typeof sectionId !== "string") throw { status: 400, message: "Missing sectionId." };

      const file = join(root, "public", "therapists", slug, "index.html");
      const content = readFileSync(file, "utf8");

      const result = hideSection(content, sectionId);
      if (!result) throw { status: 404, message: `Section ${sectionId} not found.` };
      if (result.alreadyHidden) throw { status: 409, message: `Section ${sectionId} is already hidden.` };

      writeFileSync(file, result.html);
      await run("git", ["add", `public/therapists/${slug}/index.html`]);
      await run("git", ["commit", "-q", "-m", `cp(hide): ${slug}#${sectionId} — section hidden`]);
      return send(res, 200, { ok: true, sectionId });
    }

    // B5 — Show (unhide) section: removes exactly the two markers
    if (req.method === "POST" && url.pathname.startsWith("/api/sections/") && url.pathname.endsWith("/show")) {
      const slug = url.pathname.split("/")[3]!; // route shape /api/sections/<slug>/show guarantees segment 3
      const body = await json<{ sectionId?: unknown }>(req);
      const { sectionId } = body;

      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      if (!sectionId || typeof sectionId !== "string") throw { status: 400, message: "Missing sectionId." };

      const file = join(root, "public", "therapists", slug, "index.html");
      const content = readFileSync(file, "utf8");

      const result = showSection(content, sectionId);
      if (!result) throw { status: 404, message: `Hidden section ${sectionId} not found.` };

      writeFileSync(file, result.html);
      await run("git", ["add", `public/therapists/${slug}/index.html`]);
      await run("git", ["commit", "-q", "-m", `cp(show): ${slug}#${sectionId} — section restored`]);
      return send(res, 200, { ok: true, sectionId });
    }

    // B5 — Edit text within ONE section (literal find/replace, section-scoped)
    if (req.method === "POST" && url.pathname.startsWith("/api/sections/") && url.pathname.endsWith("/edit")) {
      const slug = url.pathname.split("/")[3]!; // route shape /api/sections/<slug>/edit guarantees segment 3
      const body = await json<{ sectionId?: unknown; findText?: unknown; replaceText?: unknown }>(req);
      const { sectionId, findText, replaceText } = body;

      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      const problem = validateSectionText(findText, replaceText);
      if (problem) throw { status: 400, message: problem };
      if (!sectionId || typeof sectionId !== "string") throw { status: 400, message: "Missing sectionId." };

      const file = join(root, "public", "therapists", slug, "index.html");
      const content = readFileSync(file, "utf8");

      const result = editSectionText(content, sectionId, findText as string, replaceText as string); // compile-time-only casts — validateSectionText enforced string-ness above
      if (!result) throw { status: 404, message: `Section ${sectionId} not found.` };
      if (!result.changed) throw { status: 404, message: `findText not found inside section ${sectionId} — nothing changed.` };

      const summary = `"${String(findText).slice(0, 60)}" → "${String(replaceText).slice(0, 60)}"`;
      writeFileSync(file, result.html);
      await run("git", ["add", `public/therapists/${slug}/index.html`]);
      await run("git", ["commit", "-q", "-m", `cp(edit): ${slug}#${sectionId} — ${summary}`]);
      return send(res, 200, { ok: true, sectionId });
    }

    // B5 — Swap the first image of ONE section; the new file lands in the site's own assets/
    if (req.method === "POST" && url.pathname.startsWith("/api/sections/") && url.pathname.endsWith("/image")) {
      const slug = url.pathname.split("/")[3]!; // route shape /api/sections/<slug>/image guarantees segment 3
      const body = await json<{ sectionId?: unknown; imageData?: unknown; filename?: unknown }>(req);
      const { sectionId, imageData, filename } = body;

      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      if (!sectionId || typeof sectionId !== "string") throw { status: 400, message: "Missing sectionId." };
      const problem = validateImageUpload({ imageData, filename });
      if (problem) throw { status: 400, message: problem };

      const assetName = `cp-${Date.now()}-${String(filename).replace(/[^\w.-]/g, "_")}`;
      const assetsDir = join(root, "public", "therapists", slug, "assets");
      writeFileSync(join(assetsDir, assetName), decodeImageData(imageData));

      const file = join(root, "public", "therapists", slug, "index.html");
      const content = readFileSync(file, "utf8");
      const result = swapSectionImage(content, sectionId, `assets/${assetName}`);
      if (!result) {
        try { unlinkSync(join(assetsDir, assetName)); } catch {}
        throw { status: 404, message: `Section ${sectionId} has no <img> to swap — upload discarded, nothing committed.` };
      }

      writeFileSync(file, result.html);
      await run("git", ["add", `public/therapists/${slug}/index.html`, `public/therapists/${slug}/assets/${assetName}`]);
      await run("git", ["commit", "-q", "-m", `cp(image): ${slug}#${sectionId} — swapped image to ${assetName}`]);
      return send(res, 200, { ok: true, sectionId, asset: `assets/${assetName}`, oldSrc: result.oldSrc });
    }

    // B5 — Restore a site's index.html byte-identical to its authored state.
    // Git is the snapshot: authored = newest commit on the file that is NOT a
    // control-plane cp(...) mutation. No copies, no second source of truth.
    if (req.method === "POST" && url.pathname.startsWith("/api/sections/") && url.pathname.endsWith("/restore")) {
      const slug = url.pathname.split("/")[3]!; // route shape /api/sections/<slug>/restore guarantees segment 3
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      const relPath = `public/therapists/${slug}/index.html`;

      const log = await run("git", ["log", "--format=%H%x00%s", "--", relPath]);
      const authored = log.split("\n").map((l) => l.split("\0")).find(([, subject]) => !subject!.startsWith("cp(")); // split of a non-empty log line always yields the hash at [0]
      if (!authored) throw { status: 409, message: "No authored baseline found for this site." };

      const { stdout: authoredHtml } = await exec("git", ["show", `${authored[0]!}:${relPath}`], { cwd: root, maxBuffer: 4_000_000 }); // git log above yielded at least one line
      const file = join(root, relPath);
      const current = readFileSync(file, "utf8");
      if (current === authoredHtml) {
        return send(res, 200, { ok: true, restored: false, authoredCommit: authored[0]!.slice(0, 10), note: "Already at authored state — nothing to restore." });
      }

      writeFileSync(file, authoredHtml);
      await run("git", ["add", relPath]);
      await run("git", ["commit", "-q", "-m", `cp(restore): ${slug} — restored to authored state (byte-identical)`]);
      return send(res, 200, { ok: true, restored: true, authoredCommit: authored[0]!.slice(0, 10), note: "Restored byte-identical to the authored baseline." });
    }

    // B6 — Feature switchboard. config flips auto-commit (cp(feature) …) and
    // re-run the injector so the page state always matches the config.
    if (req.method === "GET" && url.pathname === "/api/features") {
      const config = JSON.parse(readFileSync(FEATURES, "utf8"));
      return send(res, 200, {
        features: Object.fromEntries(FEATURE_KEYS.map((k) => [k, {
          enabled: config.features?.[k]?.enabled ?? true,
          doc: config.features?.[k]?._doc || "",
        }])),
        sites: config.sites || {},
      });
    }

    if (req.method === "POST" && url.pathname === "/api/features") {
      // global default flip + fleet-wide re-inject (mirror of revert-all UX)
      const body = await json<Record<string, unknown>>(req);
      const problem = validateFeatureOp(body);
      if (problem) throw { status: 400, message: problem };
      const config = JSON.parse(readFileSync(FEATURES, "utf8"));
      const next = setFeatureFlag(config, { feature: body.feature, value: body.value });
      writeFileSync(FEATURES, JSON.stringify(next, null, 2) + "\n");
      const out = await run("deno", ["run", "--allow-read=.", "--allow-write=public/therapists,roster/features-stash", "scripts/inject-features.ts"]);
      await gitAdd("roster/features.json", "roster/features-stash", "public/therapists");
      await run("git", ["commit", "-q", "-m", `cp(feature): global — ${body.feature} ${body.value ? "ON" : "OFF"}`]).catch(() => {});
      return send(res, 200, { ok: true, scope: "global", output: out.split("\n").slice(-4) });
    }

    if (req.method === "GET" && url.pathname.startsWith("/api/features/") && url.pathname.split("/").length === 4) {
      const slug = url.pathname.split("/")[3]!; // the guard above guarantees segment 3 exists
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      const config = JSON.parse(readFileSync(FEATURES, "utf8"));
      let removed: unknown[] = [];
      try {
        const stash = JSON.parse(readFileSync(join(root, "roster", "features-stash", slug + ".json"), "utf8"));
        removed = [...new Set(stash.removals.map((r: { feature: string }) => r.feature))];
      } catch {}
      return send(res, 200, { slug, flags: effectiveFlags(config, slug), removed });
    }

    if (req.method === "POST" && url.pathname.startsWith("/api/features/") && url.pathname.split("/").length === 4) {
      const slug = url.pathname.split("/")[3]!; // the guard above guarantees segment 3 exists
      const body = await json<Record<string, unknown>>(req);
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      const problem = validateFeatureOp({ ...body, site: slug });
      if (problem) throw { status: 400, message: problem };
      const config = JSON.parse(readFileSync(FEATURES, "utf8"));
      const next = setFeatureFlag(config, { feature: body.feature, value: body.value, site: slug });
      writeFileSync(FEATURES, JSON.stringify(next, null, 2) + "\n");
      const out = await run("deno", ["run", "--allow-read=.", "--allow-write=public/therapists,roster/features-stash", "scripts/inject-features.ts", slug]);
      if (out.includes("FAIL")) throw { status: 500, message: "injector failed: " + out.split("\n").filter((l) => l.includes("FAIL"))[0]! }; // includes() above guarantees a matching line exists
      await gitAdd("roster/features.json", "roster/features-stash", `public/therapists/${slug}`);
      await run("git", ["commit", "-q", "-m", `cp(feature): ${slug} — ${body.feature} ${body.value ? "ON" : "OFF"}`]).catch(() => {});
      return send(res, 200, { ok: true, slug, feature: body.feature, value: body.value, output: out.split("\n").slice(-3) });
    }

    // B7 — Tool embeds (item 21). Catalog + per-site apply/remove, admin-gated,
    // auto-commit. Guards hold server-side: a hidden section (B5 markers) and a
    // section currently removed by a B6 feature flag both refuse to host an embed.
    if (req.method === "GET" && url.pathname === "/api/embeds") {
      return send(res, 200, JSON.parse(readFileSync(EMBEDS, "utf8")));
    }

    if (req.method === "GET" && url.pathname.startsWith("/api/embeds/") && url.pathname.split("/").length === 4) {
      const slug = url.pathname.split("/")[3]!; // the guard above guarantees segment 3 exists
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      const html = readFileSync(join(root, "public", "therapists", slug, "index.html"), "utf8");
      const hidden = new Set(hiddenSectionIds(html));
      let titles: Record<string, string | undefined> = {};
      try {
        const registry = JSON.parse(readFileSync(join(root, "roster", "sections-registry.json"), "utf8"));
        titles = Object.fromEntries((registry.sites[slug]?.sections || []).map((s: { id: string; title: string }) => [s.id, s.title]));
      } catch {}
      return send(res, 200, {
        slug,
        embeds: embedsOnPage(html).map((e) => ({
          ...e,
          title: titles[e.sectionId] || null,
          sectionHidden: hidden.has(e.sectionId),
          mounted: sectionInnerEnd(html, e.sectionId) !== null,
        })),
      });
    }

    if (req.method === "POST" && url.pathname.startsWith("/api/embeds/") && url.pathname.split("/").length === 4) {
      const slug = url.pathname.split("/")[3]!; // the guard above guarantees segment 3 exists
      const body = await json<Record<string, unknown>>(req);
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      const catalog = JSON.parse(readFileSync(EMBEDS, "utf8"));
      const problem = validateEmbedOp(catalog, body);
      if (problem) throw { status: 400, message: problem };

      const file = join(root, "public", "therapists", slug, "index.html");
      const html = readFileSync(file, "utf8");
      if (hiddenSectionIds(html).includes(body.sectionId as string)) { // compile-time-only — validateEmbedOp enforced sectionId is a string
        throw { status: 409, message: `Section ${body.sectionId} is hidden — show it before embedding into it.` };
      }
      if (sectionInnerEnd(html, body.sectionId as string) === null) { // compile-time-only — validateEmbedOp enforced sectionId is a string
        throw { status: 404, message: `Section ${body.sectionId} is not on the page (wrong id, or its markup is currently removed by a feature flag).` };
      }
      const block = buildEmbedBlock(catalog.tools[body.tool as string], body as { tool: string; sectionId: string; token?: string }); // compile-time-only casts — validateEmbedOp enforced tool/sectionId (and token for templated tools)
      const result = applyEmbed(html, { tool: body.tool as string, sectionId: body.sectionId as string, block }); // compile-time-only — validateEmbedOp enforced both
      if (!result) throw { status: 404, message: `Section ${body.sectionId} vanished mid-edit — nothing changed.` };
      if (result.alreadyEmbedded) throw { status: 409, message: `${body.tool} is already embedded in ${body.sectionId}.` };

      writeFileSync(file, syncEmbedRuntime(result.html, readFileSync(EMBED_RUNTIME, "utf8")));
      await run("git", ["add", `public/therapists/${slug}/index.html`]);
      await run("git", ["commit", "-q", "-m", `cp(embed): ${slug}#${body.sectionId} — ${body.tool} applied`]);
      return send(res, 200, { ok: true, tool: body.tool, sectionId: body.sectionId });
    }

    if (req.method === "POST" && url.pathname.startsWith("/api/embeds/") && url.pathname.endsWith("/remove")) {
      const slug = url.pathname.split("/")[3]!; // route shape /api/embeds/<slug>/remove guarantees segment 3
      const body = await json<Record<string, unknown>>(req);
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t: { slug: string }) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      if (typeof body.tool !== "string" || typeof body.sectionId !== "string") throw { status: 400, message: "tool and sectionId are required." };

      const file = join(root, "public", "therapists", slug, "index.html");
      const html = readFileSync(file, "utf8");
      const result = removeEmbed(html, body as { tool: string; sectionId: string }); // compile-time-only — the typeof guard above enforced both
      if (!result) throw { status: 404, message: `No ${body.tool} embed in ${body.sectionId} on ${slug}.` };

      writeFileSync(file, syncEmbedRuntime(result.html, readFileSync(EMBED_RUNTIME, "utf8")));
      await run("git", ["add", `public/therapists/${slug}/index.html`]);
      await run("git", ["commit", "-q", "-m", `cp(embed): ${slug}#${body.sectionId} — ${body.tool} removed`]);
      return send(res, 200, { ok: true, tool: body.tool, sectionId: body.sectionId });
    }

    // ---- Webnetes (site-content package): storefronts as editable data ----
    if (req.method === "GET" && url.pathname.startsWith("/api/webnetes/ig/") && url.pathname.split("/").length === 5) {
      const slug = url.pathname.split("/")[4]!;
      const index = JSON.parse(readFileSync(join(root, "workers/api/src/data/ig-index.json"), "utf8")) as {
        bySlug?: Record<string, unknown>;
      };
      const entry = index.bySlug?.[slug];
      if (!entry) throw { status: 404, message: "No Instagram harvest for this site." };
      return send(res, 200, { slug, ig: entry });
    }

    if (req.method === "GET" && url.pathname === "/api/webnetes/sites") {
      // THE ALL-SITES LAW: the picker lists every site we operate — asides and
      // platform therapists — each with its live claimed state.
      const manifest = JSON.parse(readFileSync(join(root, "aside", "aside-subs.json"), "utf8")) as { sites: { slug: string; name?: string }[] };
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8")) as { therapists: { slug: string; sub: string; name: string }[] };
      const claimed = (file: string): boolean => existsSync(file) && !!discoverAdapter(readFileSync(file, "utf8"));
      const sites = [
        ...manifest.sites.map((s) => ({ slug: s.slug, name: s.name || s.slug, kind: "aside", claimed: claimed(join(root, "aside", s.slug, "index.html")) })),
        ...roster.therapists.map((t) => ({ slug: t.sub, name: t.name, kind: "therapist", claimed: claimed(join(root, "public", "therapists", t.slug, "index.html")) })),
      ];
      return send(res, 200, { sites });
    }

    if (req.method === "GET" && url.pathname.startsWith("/api/webnetes/") && url.pathname.split("/").length === 4) {
      const slug = url.pathname.split("/")[3]!;
      const file = await siteFileFor(slug);
      const html = readFileSync(file, "utf8");
      const adapter = discoverAdapter(html);
      if (!adapter) throw { status: 500, message: "No adapter — impossible: universal-text claims every page." };
      return send(res, 200, { slug, content: adapter.extract(html, slug), html });
    }

    if (req.method === "POST" && url.pathname.startsWith("/api/webnetes/") && url.pathname.endsWith("/apply")) {
      const slug = url.pathname.split("/")[3]!;
      const { content } = await json<{ content?: unknown }>(req);
      // the URL's slug is the authority — editors post the storefront without it
      const storefront = webnetesStorefrontFromRaw({ ...(content as Record<string, unknown>), slug });
      const file = await siteFileFor(slug); // asides AND platform therapists — the all-sites law
      const html = readFileSync(file, "utf8");
      const adapter = discoverAdapter(html);
      if (!adapter) throw { status: 500, message: "No adapter — impossible: universal-text claims every page." };
      // parts present → the catalog orchestrates (content first, structure last)
      // — but ONLY for structural adapters: a text-scope adapter (universal-text)
      // cannot render parts, and its extracted content rides parts as as-shipped
      // values. Routing bespoke pages into the parts machinery sent them hunting
      // for family anchors (brand-mark) that bespoke pages don't have.
      const hasParts = Boolean((storefront as { parts?: { navbar?: string; hero?: string } }).parts?.navbar) ||
        Boolean((storefront as { parts?: { navbar?: string; hero?: string } }).parts?.hero);
      const out = hasParts && adapter.scope === "structural"
        ? applyStorefrontWithParts(html, storefront, slug)
        : adapter.apply(html, storefront, slug); // text adapters apply their honored set
      writeFileSync(file, out);
      const rel = file.slice(root.length + 1);
      await run("git", ["add", rel]);
      // identical content stages nothing — a no-diff save is a clean no-op
      // (fast targeted ship, zero uploads) instead of a git-commit failure
      const staged = (await run("git", ["status", "--porcelain", "--", rel])).trim();
      if (staged) await run("git", ["commit", "-q", "-m", `chore(webnetes): ${slug} storefront content applied (control plane)`]);
      shipFor(slug).request(slug); // targeted: only THIS site re-stages (W6, coalesced)
      return send(res, 200, { ok: true, slug, html: out, deploying: true });
    }

    // W4 slice 2: gallery image upload — raw bytes in, a validated file in the
    // site's assets/gallery/ out, committed and shipped like every mutation.
    if (req.method === "POST" && url.pathname.startsWith("/api/webnetes/") && url.pathname.endsWith("/gallery-image")) {
      const slug = url.pathname.split("/")[3]!;
      const siteFile = await siteFileFor(slug); // 404s for unknown slugs on both trees
      const bytes = await readRaw(req);
      if (bytes.length === 0) throw { status: 400, message: "Empty body — send the image bytes raw." };
      const name = url.searchParams.get("name") || "photo";
      const dir = join(dirname(siteFile), "assets", "gallery");
      const existing = existsSync(dir) ? readdirSync(dir).map((f) => `assets/gallery/${f}`) : [];
      const rel = galleryImagePath(name, bytes, existing);
      if (!rel) throw { status: 415, message: "Not an image we ship — jpg, png or webp only (checked by magic bytes, not the filename)." };
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, rel.split("/").pop()!), bytes);
      const siteRel = siteFile.slice(root.length + 1, -"/index.html".length);
      await run("git", ["add", `${siteRel}/assets/gallery`]);
      const galleryStaged = (await run("git", ["status", "--porcelain", "--", `${siteRel}/assets/gallery`])).trim();
      if (galleryStaged) await run("git", ["commit", "-q", "-m", `chore(webnetes): ${slug} gallery image ${rel.split("/").pop()} (uploaded)`]);
      shipFor(slug).request(slug);
      return send(res, 200, { ok: true, path: rel, deploying: true });
    }

    if (req.method === "POST" && url.pathname === "/api/webnetes/clone") {
      const body = await json<Record<string, unknown>>(req);
      const template = String(body["template"] || "");
      const newSlug = String(body["slug"] || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const contentRaw = body["content"];
      if (!template || !newSlug || !contentRaw) throw { status: 400, message: "template, slug and content are required." };
      const templateFile = join(root, "aside", template, "index.html");
      if (!existsSync(templateFile)) throw { status: 404, message: "Unknown template." };
      const sourceHtml = readFileSync(templateFile, "utf8");
      const adapter = discoverAdapter(sourceHtml);
      if (!adapter) throw { status: 400, message: "Bespoke template — no adapter claims it." };
      // the clone law (cliClone): full re-identity. apply honors authored meta
      // descriptions verbatim, so a clone inheriting the template's description
      // would ship the template's name onto the new site — re-derive it unless
      // the caller sent an explicit one.
      const base = webnetesStorefrontFromRaw({ ...(contentRaw as Record<string, unknown>), slug: newSlug });
      const tpl = adapter.extract(sourceHtml, template);
      const description = base.description ||
        tpl.description
          .replace(tpl.identity.name, base.identity.name)
          .replace(tpl.identity.craft, base.identity.craft)
          .replace(tpl.identity.city, base.identity.city);
      const storefront = webnetesStorefrontFromRaw({ ...(contentRaw as Record<string, unknown>), slug: newSlug, description });
      const out = reidentifyPremium(adapter.apply(sourceHtml, storefront, newSlug), storefront);
      const dir = join(root, "aside", newSlug);
      if (existsSync(dir)) throw { status: 409, message: "That slug already exists." };
      Deno.mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "index.html"), out);
      const manifest = JSON.parse(readFileSync(join(root, "aside", "aside-subs.json"), "utf8")) as { sites: { sub: string; slug: string }[] };
      if (!manifest.sites.some((s: { slug: string }) => s.slug === newSlug)) {
        manifest.sites.push({ sub: newSlug, slug: newSlug });
        writeFileSync(join(root, "aside", "aside-subs.json"), JSON.stringify(manifest, null, 2) + "\n");
      }
      await run("git", ["add", `aside/${newSlug}`, "aside/aside-subs.json"]);
      await run("git", ["commit", "-q", "-m", `chore(webnetes): ${newSlug} cloned from ${template} (control plane)`]);
      return send(res, 201, { ok: true, slug: newSlug });
    }

    return send(res, 404, { error: "unknown control-plane route" });
  } catch (e) {
    const err = e as HttpError; // handlers throw bare { status, message } literals — preserved exactly; other errors carry no status → 500
    return send(res, err.status || 500, { error: err.message || String(e) });
  }
});

server.listen(PORT, "127.0.0.1", () => console.log(`[control-plane] http://127.0.0.1:${PORT} — loopback only, admin tokens only`));
