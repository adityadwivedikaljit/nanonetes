#!/usr/bin/env -S deno run --allow-net=127.0.0.1:8772 --allow-read=.,..
/**
 * THE STUDIO SERVER — a thin shell over the pure handlers. No logic lives
 * here; it only carries bytes between the browser and the functions the
 * batteries gate.
 *
 *   deno task studio        → http://127.0.0.1:8772
 */
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { citizenManifest, composeHandler, lawsHandler, loadSite, saveSite, templatesHandler } from "../shared/webnetes/studio/handlers.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
/** the real hands: write into the aside tree, commit through git */
const realDeps = {
  write: (path: string, data: string) => {
    const file = join(ROOT, path);
    Deno.mkdirSync(dirname(file), { recursive: true });
    Deno.writeTextFileSync(file, data);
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
  return json({ error: "not found" }, 404);
});
