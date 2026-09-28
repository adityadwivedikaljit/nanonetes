/**
 * Local preview for the INDEPENDENT aside fleet — runs the actual
 * generated router (aside-sites/public/_worker.js) with a filesystem
 * back-end standing in for env.ASSETS:
 *
 *   localhost:8771                    → 404 (no brand site here)
 *   <sub>.nanonetes.com, sub mapped  → aside-sites/public/<sub>/
 *   anything else                     → 404
 *
 * Run: deno task aside-dev   (after deno task aside-build)
 * Test: curl -s -H "Host: bombay-bake-house.nanonetes.com" http://localhost:8771/
 */
import { existsSync } from "node:fs";
import worker from "../aside-sites/public/_worker.js";

const ROOT = new URL("../aside-sites/public/", import.meta.url).pathname;
const PORT = 8771;

if (!existsSync(ROOT + "_worker.js")) {
  console.error("aside-sites/public/ is empty — run `deno task aside-build` first.");
  Deno.exit(1);
}

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

// Filesystem stand-in for the Pages static asset server: resolves
// directory paths to index.html, 404 otherwise.
const ASSETS = {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    const base = ROOT + rel;
    if (!base.startsWith(ROOT)) return new Response(null, { status: 404 }); // traversal guard
    const candidates = base.endsWith("/") ? [base + "index.html"] : [base, base + "/index.html"];
    for (const file of candidates) {
      try {
        const data = await Deno.readFile(file);
        const type = MIME[file.slice(file.lastIndexOf("."))] ?? "application/octet-stream";
        return new Response(data, { headers: { "content-type": type } });
      } catch {
        /* try next candidate */
      }
    }
    return new Response(null, { status: 404 });
  },
};

Deno.serve(
  { port: PORT, hostname: "127.0.0.1" },
  (req) => worker.fetch(req, { ASSETS }) as Promise<Response>,
);

console.log(
  `aside preview on http://localhost:${PORT} — curl -H "Host: <sub>.nanonetes.com" http://localhost:${PORT}/`,
);
