// Local client projects have an immutable imported tree and a sparse writable overlay.
// The manifest, not request input, decides which sites and HTML pages can be edited.
import { createHash } from "node:crypto";
import { dirname, extname, join } from "node:path";
import { visitorCSS, visitorHTML } from "./studio-client-visitor.ts";

interface ClientPage {
  path: string;
  title: string;
}
interface ClientProject {
  id: string;
  name: string;
  title: string;
  entry: string;
  pages: ClientPage[];
}
interface Directory {
  version: 1;
  projects: ClientProject[];
}
const MAX_SOURCE = 48 * 1024 * 1024;
const slug = /^[a-z0-9][a-z0-9_-]*$/;
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".pdf": "application/pdf",
  ".webmanifest": "application/manifest+json",
  ".vtt": "text/vtt",
};
const json = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
const hash = (bytes: Uint8Array | string) => createHash("sha256").update(bytes).digest("hex");
class Refusal extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}
function safePath(path: string) {
  if (
    !path || path.length > 1500 || /[\\:\x00-\x1f\x7f]/.test(path) ||
    path.split("/").some((s) => !s || s.startsWith("."))
  ) throw new Refusal("Invalid project file path", 400);
  return path;
}
function within(root: string, path: string) {
  let at = root;
  // Check existing ancestors including the base of the overlay before creating anything.
  for (const part of safePath(path).split("/")) {
    at = join(at, part);
    try {
      if (Deno.lstatSync(at).isSymlink) {
        throw new Refusal("Linked project files are not served", 403);
      }
    } catch (e) {
      if (!(e instanceof Deno.errors.NotFound)) throw e;
    }
  }
  return at;
}
function regular(file: string) {
  try {
    return Deno.lstatSync(file).isFile;
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) return false;
    throw e;
  }
}
function readSource(file: string) {
  if (Deno.statSync(file).size > MAX_SOURCE) {
    throw new Refusal("Project file exceeds the local editing limit", 413);
  }
  return Deno.readTextFileSync(file);
}
async function body(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json")) {
    throw new Refusal("Expected application/json", 415);
  }
  const limit = MAX_SOURCE * 2 + 1024;
  if (Number(req.headers.get("content-length")) > limit || !req.body) {
    throw new Refusal("Invalid edit size", 413);
  }
  const reader = req.body.getReader(), blocks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    total += chunk.value.byteLength;
    if (total > limit) {
      await reader.cancel();
      throw new Refusal("Edit too large", 413);
    }
    blocks.push(chunk.value);
  }
  const bytes = new Uint8Array(total);
  let i = 0;
  for (const b of blocks) {
    bytes.set(b, i);
    i += b.length;
  }
  try {
    const obj: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw Error();
    return obj as Record<string, unknown>;
  } catch {
    throw new Refusal("Invalid edit JSON", 400);
  }
}
function linkedStyles(html: string, page: string, id: string): string[] {
  const base = "http://studio.invalid", mount = "/client-sites/" + id + "/";
  const result = new Set<string>();
  for (const [tag] of html.matchAll(/<link\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
    const attrs = Object.fromEntries(
      Array.from(
        tag.matchAll(/\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g),
        (m) => [m[1]!.toLowerCase(), m[2] ?? m[3] ?? m[4] ?? ""],
      ),
    );
    if (!attrs.rel?.toLowerCase().split(/\s+/).includes("stylesheet") || !attrs.href) continue;
    try {
      const target = new URL(attrs.href, base + mount + page);
      if (target.origin !== base) continue;
      const path = safePath(
        decodeURIComponent(
          target.pathname.startsWith(mount)
            ? target.pathname.slice(mount.length)
            : target.pathname.slice(1),
        ),
      );
      if (extname(path).toLowerCase() === ".css") result.add(path);
    } catch { /* remote or non-file stylesheet */ }
  }
  return [...result];
}
export function clientProjectRoutes(root: string) {
  let cached: { key: string; data: Directory } | undefined;
  const load = (): Directory => {
    const index = within(root, "client-library/index.json");
    if (!regular(index)) return { version: 1, projects: [] };
    const stat = Deno.statSync(index), key = [stat.ino, stat.size, stat.mtime?.valueOf()].join(":");
    if (cached?.key === key) return cached.data;
    const d = JSON.parse(readSource(index)) as Directory;
    if (d.version !== 1 || !Array.isArray(d.projects)) {
      throw Error("Client library index is invalid");
    }
    cached = { key, data: d };
    return d;
  };
  return async (req: Request): Promise<Response | null> => {
    const url = new URL(req.url), { pathname } = url;
    const asset = pathname.startsWith("/client-sites/");
    if (
      !asset &&
      !["/api/client-projects", "/api/client-page", "/api/client-style"].includes(pathname)
    ) return null;
    try {
      if (pathname === "/api/client-projects") {
        return req.method === "GET" ? json(load()) : json({ error: "Method not allowed" }, 405);
      }
      const isRead = req.method === "GET" || req.method === "HEAD";
      if (!isRead && (asset || req.method !== "PUT")) {
        return json({ error: "Method not allowed" }, 405);
      }
      const parts = asset ? pathname.slice("/client-sites/".length).split("/") : [];
      const id = asset ? parts.shift() : url.searchParams.get("id");
      if (!id || !slug.test(id)) throw new Refusal("Invalid project ID", 400);
      const project = load().projects.find((p) => p.id === id);
      if (!project) throw new Refusal("Project not in the imported library", 404);
      const isStyle = pathname === "/api/client-style";
      let path: string;
      try {
        path = asset
          ? decodeURIComponent(parts.join("/"))
          : url.searchParams.get(isStyle ? "path" : "page") ?? "";
      } catch {
        throw new Refusal("Invalid path encoding", 400);
      }
      if (asset && (!path || path.endsWith("/"))) path = path ? path + "index.html" : project.entry;
      if (!path && !isStyle) path = project.entry;
      safePath(path);
      const ext = extname(path).toLowerCase();
      const original = within(root, "client-library/sites/" + id + "/" + path),
        saved = within(root, "client-edits/" + id + "/" + path);
      if (!regular(original) || !mime[ext]) throw new Refusal("Project file not found", 404);
      if (!asset && (isStyle ? ext !== ".css" : !project.pages.some((p) => p.path === path))) {
        throw new Refusal("Not an editable project file", 404);
      }
      const current = regular(saved) ? saved : original;
      if (asset) {
        const permitted = url.origin + "/client-sites/" + id + "/";
        const packaged = url.origin + "/studio/canon-data/assets/";
        const csp = "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' " +
          permitted + "; style-src 'unsafe-inline' " + permitted + "; img-src data: blob: " +
          permitted + " " + packaged + "; font-src data: " + permitted + " " + packaged +
          "; media-src data: blob: " + permitted + " " + packaged +
          "; frame-src 'self' about:; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri " +
          permitted;
        const headers = {
          "content-type": mime[ext]!,
          "cache-control": "no-cache",
          "x-content-type-options": "nosniff",
          ...(![".html", ".htm"].includes(ext) && req.headers.get("origin") === "null"
            ? { "access-control-allow-origin": "null" }
            : {}),
          vary: "Origin",
          "referrer-policy": "no-referrer",
          "content-security-policy": ext === ".svg"
            ? "sandbox; default-src 'none'; style-src 'unsafe-inline'"
            : csp,
        };
        let content: BodyInit | null = null;
        if (req.method !== "HEAD") {
          const mount = "/client-sites/" + id + "/";
          content = ext === ".html" || ext === ".htm"
            ? visitorHTML(readSource(current), mount)
            : ext === ".css"
            ? visitorCSS(readSource(current), mount)
            : (await Deno.open(current)).readable;
        }
        return new Response(content, { headers });
      }
      const field = isStyle ? "css" : "html";
      if (isRead) {
        const text = readSource(current);
        return json({
          [field]: text,
          revision: hash(text),
          id,
          path,
          edited: current === saved,
          previewBase: url.origin + "/client-sites/" + id + "/" +
            path.split("/").map(encodeURIComponent).join("/"),
          ...(!isStyle
            ? {
              styles: linkedStyles(text, path, id).filter((p) =>
                regular(within(root, "client-library/sites/" + id + "/" + p))
              ),
            }
            : {}),
        });
      }
      const input = await body(req), text = input[field];
      if (typeof text !== "string" || !text.trim() || typeof input.revision !== "string") {
        throw new Refusal("Edit needs source and a revision", 400);
      }
      if (new TextEncoder().encode(text).length > MAX_SOURCE) {
        throw new Refusal("Edited source exceeds 48 MiB", 413);
      }
      // Do not await between revision comparison and rename: two saves to this process serialize here.
      const latest = readSource(regular(saved) ? saved : original), revision = hash(latest);
      if (revision !== input.revision) {
        return json({
          error: "Another tab changed this file. Keep your edits, then reload before saving.",
          revision,
        }, 409);
      }
      Deno.mkdirSync(dirname(saved), { recursive: true, mode: 0o700 });
      const tmp = Deno.makeTempFileSync({ dir: dirname(saved), prefix: ".save-" });
      try {
        Deno.writeTextFileSync(tmp, text);
        Deno.renameSync(tmp, saved);
      } finally {
        if (regular(tmp)) Deno.removeSync(tmp);
      }
      return json({ ok: true, id, path, revision: hash(text) });
    } catch (e) {
      if (e instanceof Refusal) return json({ error: e.message }, e.status);
      console.error("Client project store:", e);
      return json(
        { error: "The local client project store could not complete this request." },
        500,
      );
    }
  };
}
