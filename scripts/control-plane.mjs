#!/usr/bin/env node
/**
 * Nanonetes control plane (B2) — LOCAL ONLY, binds 127.0.0.1:8788.
 *
 * Lets the /admin/ console (running on the public site) manage the static
 * fleet from this machine: contact-layer toggles, whole-page edits, deploys.
 * Every mutating endpoint requires a Firebase ID token whose decoded claim
 * is admin:true (verified against the project's public keys), and every
 * mutation is git-committed so anything can be undone with git.
 *
 *   node scripts/control-plane.mjs          # 127.0.0.1:8788
 *
 * Do NOT expose this port beyond loopback. There is no other guardrail.
 */
import http from "node:http";
import { readdirSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { flipContact, validateEdit, retirePlan, applyRetirement, reactivatePlan, logEntry, hideSection, showSection, editSectionText, validateSectionEdit } from "./lib/control-plane-lib.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require_ = createRequire(join(root, "..", "tools-firebase", "package.json"));
const { cert, getApps, initializeApp } = require_("firebase-admin");
const { getAuth } = require_("firebase-admin/auth");

if (!getApps().length) {
  initializeApp({ credential: cert("/home/kaljit/dev/workspace/.firebase-service-account.json"), projectId: "nanonetes" });
}

const PORT = 8788;
const CONTACT = join(root, "roster", "contact-test.json");
const exec = promisify(execFile);

const send = (res, status, body, extra = {}) => {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "https://nanonetes.com",
    "access-control-allow-headers": "authorization, content-type",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    ...extra,
  });
  res.end(JSON.stringify(body));
};

function readLog(file) {
  try { return JSON.parse(readFileSync(file, "utf8")); } catch { return []; }
}

const run = async (cmd, args, opts = {}) => {
  const { stdout } = await exec(cmd, args, { cwd: root, ...opts });
  return stdout.trim();
};

async function requireAdmin(req) {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) throw { status: 401, message: "Bearer token required." };
  const decoded = await getAuth().verifyIdToken(auth.slice(7));
  if (decoded.admin !== true) throw { status: 403, message: "Administrator claim required." };
  return decoded.uid;
}

const json = (req) => new Promise((resolve, reject) => {
  let b = "";
  req.on("data", (c) => { b += c; if (b.length > 1_000_000) reject(new Error("body too large")); });
  req.on("end", () => { try { resolve(b ? JSON.parse(b) : {}); } catch (e) { reject(e); } });
  req.on("error", reject);
});

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  const url = new URL(req.url, "http://127.0.0.1");
  try {
    const uid = await requireAdmin(req); // every endpoint below is admin-only

    if (req.method === "GET" && url.pathname === "/api/sites") {
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      const dirty = (await run("git", ["status", "--porcelain", "--", "public", "roster"])).length > 0;
      const last = await run("git", ["log", "--oneline", "-1"]).catch(() => "");
      return send(res, 200, {
        sites: roster.therapists.map((t) => ({
          slug: t.slug, name: t.name, tagline: t.tagline,
          contact: (config.sites?.[t.slug]?.testMode ?? config.testMode) ? "test" : "dormant",
        })),
        dirty, last,
      });
    }

    if (req.method === "POST" && url.pathname === "/api/contact") {
      const body = await json(req);
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (body.site && !roster.therapists.some((t) => t.slug === body.site)) throw { status: 400, message: "Unknown slug." };
      const next = flipContact(config, { mode: body.mode, site: body.site });
      writeFileSync(CONTACT, JSON.stringify(next, null, 2) + "\n");
      const args = ["scripts/inject-contact-layer.mjs", ...(body.site ? [body.site] : [])];
      const out = await run("node", args);
      const changed = (out.match(/repl|inj/g) || []).length;
      if (changed > 0) {
        await run("git", ["add", "roster/contact-test.json", "public/therapists"]);
        await run("git", ["commit", "-q", "-m", `chore(contact): ${body.mode}${body.site ? " → " + body.site : " fleet-wide"} (control plane)`]);
      }
      return send(res, 200, { ok: true, changed, output: out.split("\n").slice(-6) });
    }

    if (req.method === "GET" && url.pathname.startsWith("/api/site/")) {
      const slug = url.pathname.split("/")[3];
      return send(res, 200, { slug, content: readFileSync(join(root, "public", "therapists", slug, "index.html"), "utf8") });
    }

    if (req.method === "POST" && url.pathname.startsWith("/api/site/")) {
      const slug = url.pathname.split("/")[3];
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      const { content } = await json(req);
      const problem = validateEdit(content);
      if (problem) throw { status: 400, message: problem };
      const file = join(root, "public", "therapists", slug, "index.html");
      writeFileSync(file, content);
      await run("git", ["add", `public/therapists/${slug}/index.html`]);
      await run("git", ["commit", "-q", "-m", `chore(content): ${slug} page edited via control plane`]);
      return send(res, 200, { ok: true, slug });
    }

    if (req.method === "POST" && url.pathname === "/api/revert-all") {
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const next = flipContact(config, { mode: "dormant" });
      writeFileSync(CONTACT, JSON.stringify(next, null, 2) + "\n");
      const out = await run("node", ["scripts/inject-contact-layer.mjs"]);
      await run("git", ["add", "roster/contact-test.json", "public/therapists"]);
      await run("git", ["commit", "-q", "-m", "chore(contact): fleet reverted to dormant baseline (control plane)"]).catch(() => {});
      return send(res, 200, { ok: true, output: out.split("\n").slice(-4) });
    }

    if (req.method === "GET" && url.pathname === "/api/pipeline") {
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      let log = [];
      try { log = JSON.parse(readFileSync(join(root, "data", "reassignments.json"), "utf8")); } catch {}
      return send(res, 200, {
        active: roster.therapists.map((t) => ({
          slug: t.slug, sub: t.sub, name: t.name, tagline: t.tagline,
          contact: (config.sites?.[t.slug]?.testMode ?? config.testMode) ? "test" : "dormant",
        })),
        retired: (() => { try { return readdirSync(join(root, "aside")).filter((n2) => !n2.startsWith(".")); } catch { return []; } })(),
        log: log.slice(-10).reverse(),
      });
    }

    if (req.method === "POST" && url.pathname === "/api/pipeline/retire") {
      const body = await json(req);
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const plan = retirePlan(roster, config, body.slug);
      await run("git", ["mv", join("public", "therapists", body.slug), join("aside", body.slug)]);
      writeFileSync(join(root, "roster", "sites.json"), JSON.stringify(plan.roster, null, 2) + "\n");
      writeFileSync(CONTACT, JSON.stringify(plan.contactConfig, null, 2) + "\n");
      await run("node", ["scripts/sync-manifest.mjs"]);
      const log = readLog(join(root, "data", "reassignments.json"));
      log.push(logEntry({ slug: body.slug, sub: plan.entry.sub, action: "retired", client: plan.entry.name, reason: body.reason || null, by: body.by || "founder" }));
      writeFileSync(join(root, "data", "reassignments.json"), JSON.stringify(log, null, 2) + "\n");
      await run("git", ["add", "aside", "public/therapists", "roster", "data/reassignments.json"]);
      await run("git", ["commit", "-q", "-m", `chore(pipeline): retired ${body.slug} (${body.reason || "no reason given"})`]);
      return send(res, 200, { ok: true, entry: plan.entry, note: "Slot retired. Subdomain now serves the brand 404 after the next deploy." });
    }

    if (req.method === "POST" && url.pathname === "/api/pipeline/reactivate") {
      const body = await json(req);
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      const config = JSON.parse(readFileSync(CONTACT, "utf8"));
      const plan = reactivatePlan(roster, body);
      const asideDir = join(root, "aside", body.slug);
      await run("git", ["mv", asideDir, join("public", "therapists", body.slug)]);
      writeFileSync(join(root, "roster", "sites.json"), JSON.stringify(plan.roster, null, 2) + "\n");
      writeFileSync(CONTACT, JSON.stringify(applyRetirement(config, body.slug), null, 2) + "\n");
      await run("node", ["scripts/sync-manifest.mjs"]);
      const log = readLog(join(root, "data", "reassignments.json"));
      log.push(logEntry({ slug: body.slug, sub: body.sub, action: "reactivated", client: body.name, by: body.by || "founder" }));
      writeFileSync(join(root, "data", "reassignments.json"), JSON.stringify(log, null, 2) + "\n");
      await run("git", ["add", "aside", "public/therapists", "roster", "data/reassignments.json"]);
      await run("git", ["commit", "-q", "-m", `chore(pipeline): reactivated ${body.slug} for ${body.name}`]);
      return send(res, 200, { ok: true, note: "Slot reactivated. Deploy to bring the subdomain back." });
    }

    if (req.method === "POST" && url.pathname === "/api/deploy") {
      const { stdout } = await exec("bash", ["scripts/deploy.sh"], { cwd: root, timeout: 900_000, maxBuffer: 4_000_000 });
      return send(res, 200, { ok: true, tail: stdout.split("\n").slice(-5) });
    }

    if (req.method === "GET" && url.pathname === "/api/status") {
      return send(res, 200, {
        last: await run("git", ["log", "--oneline", "-1"]).catch(() => ""),
        dirty: (await run("git", ["status", "--porcelain", "--", "public", "roster"])).length > 0,
      });
    }

    // B5 — Section registry endpoint
    if (req.method === "GET" && url.pathname.startsWith("/api/sections/")) {
      const slug = url.pathname.split("/")[3];
      if (!slug) return send(res, 400, { error: "Missing slug" });
      
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      
      const registryPath = join(root, "roster", "sections-registry.json");
      const registry = JSON.parse(readFileSync(registryPath, "utf8"));
      const siteData = registry.sites[slug];
      
      if (!siteData) throw { status: 404, message: "Section registry not found for slug." };
      
      return send(res, 200, siteData);
    }

    // B5 — Hide section
    if (req.method === "POST" && url.pathname.startsWith("/api/sections/") && url.pathname.endsWith("/hide")) {
      const slug = url.pathname.split("/")[3];
      const body = await json(req);
      const { sectionId } = body;
      
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      if (!sectionId) throw { status: 400, message: "Missing sectionId." };
      
      const file = join(root, "public", "therapists", slug, "index.html");
      let content = readFileSync(file, "utf8");
      
      const result = hideSection(content, sectionId);
      if (!result) throw { status: 404, message: `Section ${sectionId} not found.` };
      
      writeFileSync(file, result.html);
      await run("git", ["add", `public/therapists/${slug}/index.html`]);
      await run("git", ["commit", "-q", "-m", `chore(section): hid ${slug}#${sectionId} via control plane (B5)`]);
      
      return send(res, 200, { ok: true, sectionId });
    }

    // B5 — Show (unhide) section
    if (req.method === "POST" && url.pathname.startsWith("/api/sections/") && url.pathname.endsWith("/show")) {
      const slug = url.pathname.split("/")[3];
      const body = await json(req);
      const { sectionId } = body;
      
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      if (!sectionId) throw { status: 400, message: "Missing sectionId." };
      
      const file = join(root, "public", "therapists", slug, "index.html");
      let content = readFileSync(file, "utf8");
      
      const result = showSection(content, sectionId);
      if (!result) throw { status: 404, message: `Hidden section ${sectionId} not found.` };
      
      writeFileSync(file, result.html);
      await run("git", ["add", `public/therapists/${slug}/index.html`]);
      await run("git", ["commit", "-q", "-m", `chore(section): showed ${slug}#${sectionId} via control plane (B5)`]);
      
      return send(res, 200, { ok: true, sectionId });
    }

    // B5 — Edit section text
    if (req.method === "POST" && url.pathname.startsWith("/api/sections/") && url.pathname.endsWith("/edit")) {
      const slug = url.pathname.split("/")[3];
      const body = await json(req);
      const { sectionId, findText, replaceText } = body;
      
      const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
      if (!roster.therapists.some((t) => t.slug === slug)) throw { status: 400, message: "Unknown slug." };
      if (!sectionId || !findText || !replaceText) throw { status: 400, message: "Missing sectionId, findText, or replaceText." };
      
      const validation = validateSectionEdit({ type: "html", content: body.content });
      if (validation) throw { status: 400, message: validation };
      
      const file = join(root, "public", "therapists", slug, "index.html");
      let content = readFileSync(file, "utf8");
      
      const result = editSectionText(content, sectionId, findText, replaceText);
      if (!result) throw { status: 404, message: `Section ${sectionId} not found for editing.` };
      
      writeFileSync(file, result.html);
      await run("git", ["add", `public/therapists/${slug}/index.html`]);
      await run("git", ["commit", "-q", "-m", `chore(section): edited ${slug}#${sectionId}: "${findText}" → "${replaceText}" (B5)`]);
      
      return send(res, 200, { ok: true, sectionId });
    }

    return send(res, 404, { error: "unknown control-plane route" });
  } catch (e) {
    return send(res, e.status || 500, { error: e.message || String(e) });
  }
});

server.listen(PORT, "127.0.0.1", () => console.log(`[control-plane] http://127.0.0.1:${PORT} — loopback only, admin tokens only`));
