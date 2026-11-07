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
/** the extensions an upload may carry (verified again via magic bytes below) */
const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "gif"]);
/** the decoded-size ceiling: 8 MB */
const MAX_BYTES = 8 * 1024 * 1024;

/** the four accepted signatures: JPEG FFD8FF, PNG 89504E47, RIFF..WEBP, GIF8 */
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
 * validate one upload arriving from the wire. The name must be a bare ASCII
 * file name (letters, digits, dots, hyphens — so path separators, and with
 * them "../" traversal, are refused by grammar), 1–80 chars, carrying an
 * image extension; the payload must decode from base64 to ≤8 MB whose magic
 * bytes really are a JPEG/PNG/WEBP/GIF. Every violation is a TypeError that
 * names the lie — the server maps those to named 400s.
 */
export function validateMediaPayload(x: unknown): ValidatedMedia {
  if (typeof x !== "object" || x === null) {
    throw new TypeError("media payload must be an object with name and dataBase64");
  }
  const { name, dataBase64 } = x as { name?: unknown; dataBase64?: unknown };
  if (typeof name !== "string") throw new TypeError("media name must be a string");
  if (typeof dataBase64 !== "string") throw new TypeError("media data must be a base64 string");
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
  if (stem === "" || stem.startsWith(".") || !IMAGE_EXTS.has(ext)) {
    throw new TypeError(
      `illegal media name "${name}" — an image extension (jpg, jpeg, png, webp, gif) is required`,
    );
  }
  let bytes: Uint8Array;
  try {
    bytes = Uint8Array.from(atob(dataBase64), (c) => c.charCodeAt(0));
  } catch {
    throw new TypeError("media data is not valid base64");
  }
  if (bytes.byteLength > MAX_BYTES) {
    throw new TypeError(
      `media too large — ${bytes.byteLength} bytes decoded, the limit is ${MAX_BYTES} (8 MB)`,
    );
  }
  if (!imageMagic(bytes)) {
    throw new TypeError(
      `media magic bytes do not name an accepted image type (JPEG, PNG, WEBP, GIF) — refusing "${name}"`,
    );
  }
  return { name, bytes };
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
