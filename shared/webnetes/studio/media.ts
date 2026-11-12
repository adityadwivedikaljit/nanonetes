/**
 * THE MEDIA API — studio uploads (photos into a site's own asset tree) as
 * pure functions over injected hands.
 *
 * Nothing here touches Deno: a payload is validated and named in this
 * module, while the filesystem write and the IG index/handle reads are
 * INJECTED (the same seam as saveSite's write and history's git hands), so
 * the battery proves the whole contract with fakes and the server wires the
 * real ones next to realDeps/realRead.
 */

/** one validated upload: a sanitized file name and its decoded bytes */
export interface ValidatedMedia {
  name: string;
  bytes: Uint8Array;
}

/** the hand an upload needs: put bytes at a repo-relative path */
export interface MediaWriteDeps {
  write: (path: string, data: Uint8Array) => void;
}

/** the hands the instagram slice needs: the index, and the handles on disk */
export interface IgDeps {
  readIgIndex: () => unknown;
  listHandles: (slug: string) => string[];
}

import { SLUG_RE, siteOf } from "./slug.ts";
/** a bare file name: ASCII letters, digits, dots and hyphens — no separators */
const NAME_RE = /^[A-Za-z0-9.-]+$/;
/** the extensions an upload may carry (verified again via magic bytes below).
 *  Videos joined the shelf through the Video element's "Change video" door:
 *  the manual documents uploading your own video as the first of its two
 *  sources. The Wix upload article names no numeric ceiling, so the transport
 *  ceiling below is ours, shared by both media kinds. */
const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "gif"]);
const VIDEO_EXTS = new Set(["mp4", "webm", "ogv", "ogg"]);
/**
 * The decoded-size ceiling every upload door shares. The Wix manual states no
 * numeric limit for Media Manager uploads — its article names the four sources
 * and nothing else:
 *   https://support.wix.com/en/article/studio-editor-adding-creating-and-uploading-images
 * So this is OUR transport ceiling, not a product rule: 25 MB clears a
 * 24-megapixel camera JPEG and every normal phone photo, and it is the one
 * number the browser panel and the server both read.
 */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

/** the video container signatures: MP4/ISOBMFF `ftyp`, WebM EBML, Ogg */
function videoMagic(b: Uint8Array): boolean {
  const tag = (from: number, text: string): boolean => {
    for (let i = 0; i < text.length; i++) {
      if (b[from + i] !== text.charCodeAt(i)) return false;
    }
    return true;
  };
  return (
    (b.length > 12 && tag(4, "ftyp")) || // MP4: [size]ftyp<brand>
    (b.length > 8 && tag(0, "OggS")) || // Ogg (Theora/Vorbis)
    (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) // WebM / Matroska EBML
  );
}

/** the four accepted image signatures: JPEG FFD8FF, PNG 89504E47, RIFF..WEBP, GIF8 */
function imageMagic(b: Uint8Array): boolean {
  const tag = (from: number, text: string): boolean => {
    for (let i = 0; i < text.length; i++) {
      if (b[from + i] !== text.charCodeAt(i)) return false;
    }
    return true;
  };
  return (
    (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) || // JPEG
    (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) || // PNG
    (tag(0, "RIFF") && tag(8, "WEBP")) || // WEBP inside its RIFF container
    tag(0, "GIF8") // GIF87a / GIF89a
  );
}

/**
 * validate one upload's name and decoded bytes. The name must be a bare ASCII
 * file name (letters, digits, dots, hyphens — so path separators, and with
 * them "../" traversal, are refused by grammar), 1–80 chars, carrying an
 * image extension; the bytes must be ≤ MAX_UPLOAD_BYTES and their magic bytes
 * must really be a JPEG/PNG/WEBP/GIF. Every violation is a TypeError that
 * names the lie — the server maps those to named 400s. Both upload doors
 * (base64 from the browser panel, fetched bytes from the URL import) end here.
 */
export function validateMediaBytes(name: unknown, bytes: Uint8Array): ValidatedMedia {
  if (typeof name !== "string") throw new TypeError("media name must be a string");
  if (name.length === 0 || name.length > 80) {
    throw new TypeError(`illegal media name — must be 1–80 characters, got ${name.length}`);
  }
  if (!NAME_RE.test(name)) {
    throw new TypeError(
      `illegal media name "${name}" — path separators are not allowed; ` +
        `use a bare name of ASCII letters, digits, dots and hyphens`,
    );
  }
  const dot = name.lastIndexOf(".");
  const stem = dot === -1 ? "" : name.slice(0, dot);
  const ext = dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
  if (stem === "" || stem.startsWith(".") || !(IMAGE_EXTS.has(ext) || VIDEO_EXTS.has(ext))) {
    throw new TypeError(
      `illegal media name "${name}" — a media extension (jpg, jpeg, png, webp, gif, mp4, webm, ogg) is required`,
    );
  }
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    throw new TypeError(
      `media too large — ${bytes.byteLength} bytes decoded, the limit is ${MAX_UPLOAD_BYTES} (25 MB)`,
    );
  }
  if (!imageMagic(bytes) && !videoMagic(bytes)) {
    throw new TypeError(
      `media magic bytes do not name an accepted type (JPEG, PNG, WEBP, GIF, MP4, WEBM, OGG) — refusing "${name}"`,
    );
  }
  return { name, bytes };
}

/** validate one upload arriving from the wire as base64. */
export function validateMediaPayload(x: unknown): ValidatedMedia {
  if (typeof x !== "object" || x === null) {
    throw new TypeError("media payload must be an object with name and dataBase64");
  }
  const { name, dataBase64 } = x as { name?: unknown; dataBase64?: unknown };
  if (typeof dataBase64 !== "string") throw new TypeError("media data must be a base64 string");
  let bytes: Uint8Array;
  try {
    bytes = Uint8Array.from(atob(dataBase64), (c) => c.charCodeAt(0));
  } catch {
    throw new TypeError("media data is not valid base64");
  }
  return validateMediaBytes(name, bytes);
}

/* ---------------- the URL source (Wix: Link icon → paste → Import) -------- */

/** the content types the import door accepts, and the extension each wears */
const IMPORT_MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** the IPv4 ranges that are this machine, the LAN, or reserved space */
function privateV4(host: string): boolean {
  const parts = host.split(".");
  if (parts.length !== 4) return false;
  const nums: number[] = [];
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return false;
    const n = Number(p);
    if (n > 255) return false;
    nums.push(n);
  }
  const a = nums[0];
  const b = nums[1];
  if (a === undefined || b === undefined) return true;
  if (a === 0 || a === 10 || a === 127) return true; // this host / private / loopback
  if (a === 169 && b === 254) return true; // link-local
  if (a === 172 && b >= 16 && b <= 31) return true; // private
  if (a === 192 && b === 168) return true; // private
  if (a === 100 && b >= 64 && b <= 127) return true; // carrier-grade NAT
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a >= 224) return true; // multicast, reserved, broadcast
  return false;
}

/**
 * Is this hostname this machine, the LAN, or a name that only resolves there?
 * The import door must never fetch the studio's own network — an author-pasted
 * link is untrusted input. Literal IPs and the usual internal names are caught
 * here; a public name that resolves to a private address is the residual
 * DNS-rebinding risk, stated plainly rather than papered over.
 */
export function isPrivateHost(rawHost: string): boolean {
  const host = rawHost.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (host === "") return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".home.arpa")) return true;
  if (host === "::" || host === "::1") return true;
  if (host.startsWith("::ffff:")) return privateV4(host.slice("::ffff:".length));
  if (/^f[cd][0-9a-f]{2}:/.test(host)) return true; // IPv6 unique-local fc00::/7
  if (/^fe[89ab][0-9a-f]:/.test(host)) return true; // IPv6 link-local fe80::/10
  return privateV4(host);
}

/** A pasted import URL, validated: http(s) only, no credentials, never local. */
export function parseImportUrl(raw: unknown): URL {
  if (typeof raw !== "string" || raw.trim() === "") {
    throw new TypeError("the import URL must be a non-empty string");
  }
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    throw new TypeError(`the import URL "${raw.trim().slice(0, 120)}" is not a URL`);
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    throw new TypeError(`the import URL must be http:// or https:// — refusing "${u.protocol}"`);
  }
  if (u.username !== "" || u.password !== "") {
    throw new TypeError("the import URL must not carry credentials");
  }
  if (isPrivateHost(u.hostname)) {
    throw new TypeError(`the import URL points at this machine or its network — refusing "${u.hostname}"`);
  }
  return u;
}

/**
 * The shelf name a fetched image wears: the URL's last path segment, made a
 * bare name, with the extension the server actually served (the content type
 * decides — a .png path serving a JPEG is named .jpg).
 */
export function importNameFor(src: URL, contentType: string): string {
  const type = contentType.split(";")[0]!.trim().toLowerCase();
  const ext = IMPORT_MIME_EXT[type];
  if (ext === undefined) {
    throw new TypeError(`the URL is not an image (content-type "${type || "none"}")`);
  }
  let base = src.pathname.split("/").pop() ?? "";
  try {
    base = decodeURIComponent(base);
  } catch {
    /* a bad escape keeps the raw segment — the sanitizer below still applies */
  }
  const stem = base
    .replace(/\.[^.]*$/, "")
    .replace(/[^A-Za-z0-9.-]+/g, "-")
    .replace(/^[.-]+|[.-]+$/g, "")
    .slice(0, 60);
  return `${stem || "imported"}.${ext}`;
}

/**
 * land a validated upload inside its site's own asset tree:
 * aside/<slug>/assets/studio/<name>, returning the site-relative path the
 * studio references it by. An illegal slug is a named TypeError — nothing
 * is written.
 */
/** ISSUE-45: the folder law — one level, lowercase kebab, optional. A folder
 * is a shelf inside the site's own asset tree, never a traversal. */
export const FOLDER_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function writeMedia(
  slug: string,
  media: ValidatedMedia,
  deps: MediaWriteDeps,
  folder?: string,
): { path: string } {
  if (!SLUG_RE.test(slug)) throw new TypeError(`illegal slug "${slug}"`);
  let dir = "assets/studio";
  if (folder !== undefined && folder !== "") {
    if (!FOLDER_RE.test(folder)) throw new TypeError(`illegal folder "${folder}"`);
    dir += `/${folder}`;
  }
  deps.write(`aside/${siteOf(slug)}/${dir}/${media.name}`, media.bytes);
  return { path: `${dir}/${media.name}` };
}

/**
 * the instagram slice for one site: the IG index filtered down to the
 * handles that actually live under aside/<slug>/instagram/ (the injected
 * listHandles owns that listing; a missing directory is simply no handles,
 * and a shared handle keeps every index entry that carries it). The index
 * keeps its shape — only bySlug is narrowed. An illegal slug is a named
 * TypeError before any dep is asked for anything.
 */
export function igForSlug(slug: string, deps: IgDeps): unknown {
  if (!SLUG_RE.test(slug)) throw new TypeError(`illegal slug "${slug}"`);
  const handles = new Set(deps.listHandles(siteOf(slug)));
  const index = deps.readIgIndex();
  const bySlug = (index as { bySlug?: unknown }).bySlug;
  if (typeof bySlug !== "object" || bySlug === null) {
    throw new TypeError("the ig index carries no bySlug map");
  }
  const filtered: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(bySlug)) {
    const handle = (entry as { handle?: unknown }).handle;
    if (typeof handle === "string" && handles.has(handle)) filtered[key] = entry;
  }
  return {
    ...(typeof index === "object" && index !== null ? index : {}),
    bySlug: filtered,
  };
}
