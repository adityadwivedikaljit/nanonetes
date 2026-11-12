/**
 * THE EDGE MEDIA STORE — the deployed studio's answer to "where does an
 * uploaded file actually live?"
 *
 * The local `deno task studio` server writes uploads into the site's own
 * `aside/<site>/assets/studio/` tree. A Cloudflare Pages deployment has no
 * writable disk, so the hosted studio needs a durable store: this module
 * lays media on the KV binding the worker already owns (`STUDIO_SITES`).
 *
 * What KV gives us, stated plainly rather than papered over:
 *   - one VALUE may be at most 25 MiB, so a 25 MB upload is split into
 *     fixed-size chunks and described by a manifest;
 *   - keys are flat, so a media object is named by (site, path) — never by
 *     a browser-supplied absolute path;
 *   - reads are cached at the edge, which is exactly what a media URL wants.
 *
 * The rules themselves are NOT re-implemented here: names, folders, magic
 * bytes and the 25 MB ceiling all come from shared/webnetes/studio/media.ts,
 * the same module the local server validates with. One contract, two shells.
 *
 * Wix behaviour this mirrors (the manual page the panel cites):
 *   https://support.wix.com/en/article/studio-editor-adding-creating-and-uploading-images
 *   "Click Media on the left side of the editor." … "Click + Upload Media."
 *   "Your computer: Drag and drop files into the Media Manager or click
 *    Upload from Computer." … "Click Upload Selection." … "Paste the URL link
 *    and click Import."
 * The page states no numeric size limit and no format table — its only
 * examples are images and GIFs. Our 25 MB ceiling is therefore OUR transport
 * bound (MAX_UPLOAD_BYTES), documented as such in media.ts, not a Wix rule.
 *
 * This module is pure over an injected KV hand, so the battery proves the
 * whole storage contract with an in-memory fake (scripts/edge-media.test.ts).
 */
import { FOLDER_RE, MAX_UPLOAD_BYTES } from "../../shared/webnetes/studio/media.ts";

/** The three KV operations the store needs. `list` is optional so the
 *  existing test doubles (which predate this store) stay valid; the real
 *  binding always has it. */
export interface MediaKV {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string, opts?: { expirationTtl?: number }) => Promise<void>;
  list?: (opts: {
    prefix?: string;
    limit?: number;
    cursor?: string;
  }) => Promise<{ keys: Array<{ name: string }>; list_complete?: boolean; cursor?: string }>;
}

/** One shelf entry, as the media-list route returns it. */
export interface MediaFile {
  name: string;
  path: string;
  mtime: number;
}

/** A stored object's manifest. `chunks` is how many `media-chunk:` values
 *  the bytes occupy; `size` is the decoded byte count (the integrity check). */
export interface MediaManifest {
  v: 1;
  site: string;
  /** site-relative reference the composed page carries: assets/studio/... */
  path: string;
  name: string;
  folder: string;
  type: string;
  size: number;
  chunks: number;
  addedAt: number;
}

/** Raw bytes per KV value: 4 MiB encodes to ~5.33 MiB of base64, well under
 *  KV's 25 MiB value ceiling and small enough that a range read touches only
 *  the chunks it needs. */
export const MEDIA_CHUNK_BYTES = 4 * 1024 * 1024;

/** A stored object that failed its own integrity check (a chunk vanished).
 *  Named, so the route can answer 503 rather than serve half a picture. */
export class MediaStoreError extends Error {}

const metaKey = (site: string, path: string) => `media-meta:${site}:${path}`;
const chunkKey = (site: string, path: string, i: number) => `media-chunk:${site}:${path}:${i}`;
const indexKey = (site: string) => `media-index:${site}`;

/* ---------------- names and types ---------------- */

/** One decoded media reference: a bare name, optionally one folder shelf. */
export interface MediaName {
  name: string;
  folder: string;
  /** the site-relative path the page references */
  path: string;
}

/**
 * Parse the `name` query the panel sends. Grammar: `[folder/]name`, where
 * the folder is one lowercase kebab shelf (the folder law) and the name is
 * a bare ASCII file name. Separators beyond that single slash — and with
 * them traversal — are refused by grammar, before any KV key is built.
 */
export function parseMediaName(raw: unknown): MediaName {
  if (typeof raw !== "string" || raw.length === 0) {
    throw new TypeError("media name must be a non-empty string");
  }
  if (raw.length > 160) throw new TypeError(`media name is over 160 characters`);
  if (raw.includes("..") || raw.includes("\\") || raw.startsWith("/")) {
    throw new TypeError(`illegal media name "${raw}" — traversal is not a name`);
  }
  const slash = raw.indexOf("/");
  const folder = slash === -1 ? "" : raw.slice(0, slash);
  const name = slash === -1 ? raw : raw.slice(slash + 1);
  if (folder !== "" && !FOLDER_RE.test(folder)) {
    throw new TypeError(`illegal media folder "${folder}" — one lowercase kebab shelf`);
  }
  if (name === "" || !/^[A-Za-z0-9][A-Za-z0-9.-]*$/.test(name)) {
    throw new TypeError(`illegal media name "${raw}" — a bare file name is required`);
  }
  return { name, folder, path: folder ? `assets/studio/${folder}/${name}` : `assets/studio/${name}` };
}

/** Build the reference for a validated (bare) name plus an optional folder.
 *  `writeMedia` in shared/ applies the same folder law; this is its edge
 *  twin, kept separate because the edge does not write to a filesystem. */
export function mediaPathFor(name: string, folder?: string): MediaName {
  if (folder !== undefined && folder !== "") {
    if (!FOLDER_RE.test(folder)) throw new TypeError(`illegal folder "${folder}"`);
    return parseMediaName(`${folder}/${name}`);
  }
  return parseMediaName(name);
}

const TYPE_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".ogv": "video/ogg",
  ".ogg": "video/ogg",
};

/** The content type a stored object wears, by extension (the upload gate
 *  already proved the bytes match a known signature). */
export function mediaTypeFor(name: string): string {
  const dot = name.lastIndexOf(".");
  const ext = dot === -1 ? "" : name.slice(dot).toLowerCase();
  return TYPE_BY_EXT[ext] ?? "application/octet-stream";
}

/* ---------------- base64, chunked so no call stack is ever asked to
 * expand a 25 MB array in one go ---------------- */

const BIN_SLICE = 0x8000;

export function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += BIN_SLICE) {
    bin += String.fromCharCode(...bytes.subarray(i, i + BIN_SLICE));
  }
  return btoa(bin);
}

export function base64ToBytes(text: string): Uint8Array {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/* ---------------- the index: what the grid lists ---------------- */

type MediaIndex = { media: MediaManifest[] };

const emptyIndex = (): MediaIndex => ({ media: [] });

async function readIndex(kv: MediaKV, site: string): Promise<MediaIndex | null> {
  const raw = await kv.get(indexKey(site));
  if (typeof raw !== "string" || raw === "") return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== "object" || parsed === null || !Array.isArray((parsed as MediaIndex).media)) return null;
    return parsed as MediaIndex;
  } catch {
    // a corrupt index is rebuilt from the manifests, never trusted blindly
    return null;
  }
}

async function rebuildIndex(kv: MediaKV, site: string): Promise<MediaIndex> {
  if (!kv.list) return emptyIndex();
  const prefix = `media-meta:${site}:`;
  const media: MediaManifest[] = [];
  let cursor: string | undefined;
  do {
    const page = await kv.list({ prefix, limit: 200, ...(cursor ? { cursor } : {}) });
    for (const key of page.keys) {
      const raw = await kv.get(key.name);
      if (typeof raw !== "string") continue;
      try {
        const m = JSON.parse(raw) as MediaManifest;
        if (m && m.v === 1 && typeof m.path === "string") media.push(m);
      } catch { /* a malformed manifest simply is not a shelf row */ }
    }
    cursor = page.list_complete === false ? page.cursor : undefined;
  } while (cursor !== undefined && media.length < 500);
  return { media };
}

async function writeIndex(kv: MediaKV, site: string, index: MediaIndex): Promise<void> {
  await kv.put(indexKey(site), JSON.stringify(index));
}

/* ---------------- write ---------------- */

/**
 * Store one already-validated upload. The caller has passed the bytes through
 * validateMediaBytes/validateMediaPayload (magic bytes + 25 MB ceiling); this
 * function owns chunking, the manifest and the shelf index.
 *
 * Returns the site-relative path the page references. An illegal name is a
 * named TypeError before anything is written.
 */
export async function saveMedia(
  kv: MediaKV,
  site: string,
  name: string,
  folder: string,
  bytes: Uint8Array,
  now = Date.now(),
): Promise<{ path: string; size: number; type: string }> {
  const ref = mediaPathFor(name, folder === "" ? undefined : folder);
  if (bytes.byteLength === 0) throw new TypeError("media bytes are empty");
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    throw new TypeError(`media too large — ${bytes.byteLength} bytes, the limit is ${MAX_UPLOAD_BYTES} (25 MB)`);
  }
  const chunks = Math.max(1, Math.ceil(bytes.byteLength / MEDIA_CHUNK_BYTES));
  const type = mediaTypeFor(ref.name);
  // chunks first, manifest second: a torn upload leaves no manifest, so the
  // shelf never lists an object whose bytes are missing
  for (let i = 0; i < chunks; i++) {
    const slice = bytes.subarray(i * MEDIA_CHUNK_BYTES, (i + 1) * MEDIA_CHUNK_BYTES);
    await kv.put(chunkKey(site, ref.path, i), bytesToBase64(slice));
  }
  const manifest: MediaManifest = {
    v: 1,
    site,
    path: ref.path,
    name: ref.name,
    folder: ref.folder,
    type,
    size: bytes.byteLength,
    chunks,
    addedAt: now,
  };
  await kv.put(metaKey(site, ref.path), JSON.stringify(manifest));

  const index = (await readIndex(kv, site)) ?? (await rebuildIndex(kv, site));
  const next = index.media.filter((m) => m.path !== ref.path);
  next.push(manifest);
  await writeIndex(kv, site, { media: next });
  return { path: ref.path, size: bytes.byteLength, type };
}

/* ---------------- read ---------------- */

export interface StoredMedia {
  manifest: MediaManifest;
  bytes: Uint8Array;
}

/**
 * Read one object's bytes. A missing manifest is null (an honest 404); a
 * manifest whose chunk is gone throws MediaStoreError (a 503, never a
 * truncated picture pretending to be whole).
 */
export async function readMedia(kv: MediaKV, site: string, name: string): Promise<StoredMedia | null> {
  const ref = parseMediaName(name);
  return await readMediaPath(kv, site, ref.path);
}

/** Read by the site-relative path (`assets/studio/...`) — the shape a
 *  published page's URL carries. */
export async function readMediaPath(kv: MediaKV, site: string, path: string): Promise<StoredMedia | null> {
  if (!path.startsWith("assets/studio/")) throw new TypeError(`not a studio media path: "${path}"`);
  const ref = parseMediaName(path.slice("assets/studio/".length));
  const raw = await kv.get(metaKey(site, ref.path));
  if (typeof raw !== "string" || raw === "") return null;
  let manifest: MediaManifest;
  try {
    manifest = JSON.parse(raw) as MediaManifest;
  } catch {
    throw new MediaStoreError(`the manifest for "${ref.path}" is not JSON — the stored object is corrupt`);
  }
  if (!manifest || manifest.v !== 1 || manifest.path !== ref.path) {
    throw new MediaStoreError(`the manifest for "${ref.path}" does not describe this object`);
  }
  const parts = await Promise.all(
    Array.from({ length: manifest.chunks }, (_, i) => kv.get(chunkKey(site, ref.path, i))),
  );
  let total = 0;
  const decoded: Uint8Array[] = [];
  for (const [i, part] of parts.entries()) {
    if (typeof part !== "string") {
      throw new MediaStoreError(`chunk ${i} of "${ref.path}" is missing — the object is incomplete`);
    }
    const bytes = base64ToBytes(part);
    decoded.push(bytes);
    total += bytes.byteLength;
  }
  if (total !== manifest.size) {
    throw new MediaStoreError(
      `"${ref.path}" checksum mismatch — manifest says ${manifest.size} bytes, the chunks carry ${total}`,
    );
  }
  const all = new Uint8Array(total);
  let at = 0;
  for (const part of decoded) {
    all.set(part, at);
    at += part.byteLength;
  }
  return { manifest, bytes: all };
}

/* ---------------- list ---------------- */

/**
 * The grid's listing. Newest first (the Kiln's fresh work on top), one
 * folder level deep, exactly the shape the local server's media-list returns
 * so the browser panel reads both without a branch.
 */
export async function listMedia(
  kv: MediaKV,
  site: string,
  folder = "",
): Promise<{ files: MediaFile[]; folders: string[] }> {
  if (folder !== "" && !FOLDER_RE.test(folder)) throw new TypeError(`illegal folder "${folder}"`);
  const index = (await readIndex(kv, site)) ?? (await rebuildIndex(kv, site));
  const folders = new Set<string>();
  for (const m of index.media) {
    if (m.folder) folders.add(m.folder);
  }
  const wanted = index.media.filter((m) => (folder === "" ? true : m.folder === folder));
  const files: MediaFile[] = wanted
    .map((m) => ({ name: m.name, path: m.path, mtime: m.addedAt }))
    .sort((a, b) => b.mtime - a.mtime || a.name.localeCompare(b.name));
  return { files, folders: [...folders].sort() };
}

/* ---------------- the account's sites ("My Wix Account") ---------------- */

export interface AccountSite {
  slug: string;
  media: number;
  instagram: boolean;
}

/**
 * Every site the account holds, read from the KV keys the studio already
 * writes (`site:<slug>`, `site:<slug>~<page>`, `site:draft-<slug>`). Drafts
 * are not sites; a page is not a site. The count is the media index's, and
 * `instagram` is false on the edge by policy: the harvest directories are
 * deliberately stripped from deploys (scripts/deploy.sh: "Lead-intel dirs
 * (instagram/) are internal — stripped from staging, never deployed").
 */
export async function listAccountSites(kv: MediaKV, limit = 60): Promise<AccountSite[]> {
  if (!kv.list) return [];
  const names = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await kv.list({ prefix: "site:", limit: 1000, ...(cursor ? { cursor } : {}) });
    for (const key of page.keys) {
      const m = /^site:([a-z0-9]+(?:-[a-z0-9]+)*)(?:~[a-z0-9]+(?:-[a-z0-9]+)*)?$/.exec(key.name);
      // `site:draft-<slug>` is the working copy the autosave writes — a
      // draft is not a site the account lists
      if (m?.[1] && !m[1].startsWith("draft-")) names.add(m[1]);
    }
    cursor = page.list_complete === false ? page.cursor : undefined;
  } while (cursor !== undefined && names.size < 500);
  const slugs = [...names].sort().slice(0, limit);
  const counts = await Promise.all(slugs.map(async (slug) => {
    const index = await readIndex(kv, slug);
    return index?.media.length ?? 0;
  }));
  return slugs.map((slug, i) => ({ slug, media: counts[i] ?? 0, instagram: false }));
}

/* ---------------- byte ranges (video seeking) ---------------- */

/** One parsed `Range: bytes=a-b` request, or null when the header is absent
 *  or not the single-range form browsers send. */
export function parseRange(header: string | null, size: number): { start: number; end: number } | null {
  if (!header || size <= 0) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m) return null;
  const startRaw = m[1] ?? "";
  const endRaw = m[2] ?? "";
  if (startRaw === "" && endRaw === "") return null;
  if (startRaw === "") {
    // suffix form: the last N bytes
    const n = Number(endRaw);
    if (!Number.isFinite(n) || n <= 0) return null;
    return { start: Math.max(0, size - n), end: size - 1 };
  }
  const start = Number(startRaw);
  const end = endRaw === "" ? size - 1 : Number(endRaw);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) return null;
  return { start, end: Math.min(end, size - 1) };
}

/**
 * The HTTP wrapper every media byte answer shares: ETag, cache, byte ranges
 * (a video must be seekable), and HEAD without a body.
 */
export function mediaResponse(media: StoredMedia, request: Request): Response {
  const { manifest, bytes } = media;
  const etag = `"${manifest.size}-${manifest.addedAt}"`;
  const headers = new Headers({
    "content-type": manifest.type,
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=3600",
    etag,
    "x-content-type-options": "nosniff",
  });
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }
  const range = parseRange(request.headers.get("range"), bytes.byteLength);
  if (range) {
    const slice = bytes.subarray(range.start, range.end + 1);
    headers.set("content-length", String(slice.byteLength));
    headers.set("content-range", `bytes ${range.start}-${range.end}/${bytes.byteLength}`);
    return new Response(request.method === "HEAD" ? null : (slice as unknown as BodyInit), { status: 206, headers });
  }
  if (request.headers.get("range") !== null && bytes.byteLength > 0) {
    headers.set("content-range", `bytes */${bytes.byteLength}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-length", String(bytes.byteLength));
  return new Response(request.method === "HEAD" ? null : (bytes as unknown as BodyInit), { status: 200, headers });
}
