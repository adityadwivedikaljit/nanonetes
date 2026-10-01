/**
 * Local preview server — a faithful, zero-dependency emulation of the
 * Cloudflare Pages router in public/_worker.js:
 *
 *   nanonetes.com / localhost        → public/  (brand site)
 *   <sub>.localhost / <sub>.nanonetes.com
 *     with sub in the roster         → public/therapists/<slug>/
 *   anything else                    → public/404.html
 *
 * Run: deno task dev   →  http://localhost:8770
 */
import { SITES } from "../roster/site-map.js";

const ROOT = new URL("../public/", import.meta.url).pathname;
const PORT = 8770;

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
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

function slugFromHost(host: string): "brand" | "notfound" | string {
  const h = host.toLowerCase().split(":")[0] ?? "";
  const suffix = ".nanonetes.com";
  if (!h.endsWith(suffix)) return "brand"; // localhost / 127.0.0.1 → brand site
  const candidate = h.slice(0, -suffix.length);
  const dir = (SITES as Record<string, string>)[candidate];
  if (candidate === "" || candidate === "www") return "brand";
  if (!candidate.includes(".") && dir) return candidate;
  return "notfound";
}

async function asset(path: string): Promise<Response | null> {
  const file = ROOT + path.replace(/^\/+/, "");
  if (!file.startsWith(ROOT)) return null; // traversal guard
  try {
    const data = await Deno.readFile(file);
    const type = MIME[file.slice(file.lastIndexOf("."))] ?? "application/octet-stream";
    return new Response(data, { headers: { "content-type": type } });
  } catch {
    return null;
  }
}

Deno.serve({ port: PORT, hostname: "127.0.0.1" }, async (req) => {
  const url = new URL(req.url);
  const resolved = slugFromHost(req.headers.get("host") ?? "");

  const notFound = async () => {
    const res = await asset("/404.html");
    if (!res) return new Response("not found", { status: 404 });
    return new Response(res.body, { status: 404, headers: res.headers });
  };

  if (resolved === "notfound") return await notFound();

  const slug = resolved === "brand" ? null : resolved;
  if (slug) {
    const siteDir = (SITES as Record<string, string>)[slug];
    if (!siteDir) return await notFound(); // roster slug without a directory — honest 404
    const base = "/therapists/" + siteDir;
    const target = url.pathname === "/" ? base + "/" : base + url.pathname;
    const candidates = url.pathname.endsWith("/")
      ? [target + "index.html"]
      : [target, target + "/index.html"];
    for (const c of candidates) {
      const res = await asset(c);
      if (res) return res;
    }
    return await notFound();
  }

  // brand site, with index.html resolution
  const candidates = url.pathname.endsWith("/")
    ? [url.pathname + "index.html"]
    : [url.pathname, url.pathname + "/index.html"];
  for (const c of candidates) {
    const res = await asset(c);
    if (res) return res;
  }
  return await notFound();
});

console.log(`Preview on http://localhost:8770 — subdomains via curl -H "Host: anjali.nanonetes.com"`);
