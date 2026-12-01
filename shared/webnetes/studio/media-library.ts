/**
 * THE MEDIA LIBRARY MODEL — a site's uploaded pictures as records that ride
 * the ASSET-LIBRARY EDGE PATH (/api/assets/<site>), not a new route.
 *
 * Wix grammar (Media Manager → My Uploads → select an image → Title → Alt
 * text → Done):
 *   https://support.wix.com/en/article/studio-editor-adding-alt-text-to-images
 *   - "Select an image."
 *   - "Enter a title for the image in the field."
 *   - "Edit the alt text for your image under Alt text if you want it to be
 *     different from the image's title."
 *   - "Click Done."
 * The manual's default is therefore TITLE → ALT; our honesty law (the image
 * citizen's required `alt`) makes that fallback explicit at insert time.
 *
 * Storage: the asset library already ships a `libraries` list in one KV/file
 * value. The media shelf is one library named "Media" carrying `media: []`;
 * every other library keeps its `assets` snapshots untouched. That reuses the
 * existing edge route and its admin gate byte-for-byte.
 *
 * This module is PURE (no Deno, no DOM) so the engine bundle and the tests
 * share ONE definition of the contract.
 */

/** One stored media record: the file, the path the page references, its Wix
 *  title, its alt text, and when it entered the shelf. */
export interface MediaRecord {
  readonly name: string;
  readonly path: string;
  readonly title: string;
  readonly alt: string;
  readonly addedAt: number;
}

/** One file the server saw on the site's disk shelf (the media-list route). */
export interface MediaFile {
  readonly name: string;
  readonly path: string;
  readonly mtime?: number;
}

/** A record joined with the disk truth: `onDisk` is false for an edge-only
 *  record (a data URL) or a file that has since left the shelf. */
export interface MediaView extends MediaRecord {
  readonly onDisk: boolean;
}

/** The shelf's name inside the asset-library payload. */
export const MEDIA_LIBRARY = "Media";
/** The ceiling the edge route's 512 KB value budget can actually carry. */
export const MAX_MEDIA_RECORDS = 200;
/**
 * The upload transport ceiling, re-exported for the browser panel: the panel
 * and the server read ONE number (defined beside the image gate in media.ts).
 */
export { MAX_UPLOAD_BYTES } from "./media.ts";
const MAX_NAME = 120;
const MAX_TITLE = 120;
const MAX_ALT = 500;
/** a data-URL path carries the picture itself; the shelf caps the file at
 *  400 KB before encoding, so this ceiling only refuses an absurd payload. */
const MAX_PATH = 900_000;

/** The site-relative path grammar the Kiln already writes. */
const STUDIO_PATH_RE = /^assets\/studio\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)?[A-Za-z0-9][A-Za-z0-9.-]*$/;
/** The embedded form the edge upload path stores (raster only: the media API
 *  accepts JPEG, PNG, WEBP and GIF — never SVG). */
const DATA_IMAGE_RE = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;

const isObject = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);

const str = (v: unknown, field: string, max: number, required: boolean): string => {
  if (v === undefined || v === null) {
    if (required) throw new TypeError(`${field} must be a string`);
    return "";
  }
  if (typeof v !== "string") throw new TypeError(`${field} must be a string`);
  if (required && v.length === 0) throw new TypeError(`${field} must not be empty`);
  if (v.length > max) throw new TypeError(`${field} is over ${max} characters`);
  return v;
};

/** One record off the wire — every lie a named TypeError. `addedAt` defaults
 *  to 0 for records written before the field existed (old shelves stay
 *  readable; the merge sorts them last). */
export function parseMediaRecord(x: unknown): MediaRecord {
  if (!isObject(x)) throw new TypeError("media record must be an object");
  const name = str(x["name"], "media.name", MAX_NAME, true);
  if (name.includes("/") || name.includes("\\") || name.includes("..")) {
    throw new TypeError(`media.name "${name}" must be a bare file name, not a path`);
  }
  const path = str(x["path"], "media.path", MAX_PATH, true);
  if (!STUDIO_PATH_RE.test(path) && !DATA_IMAGE_RE.test(path)) {
    throw new TypeError(
      `media.path must be assets/studio/... or an embedded image data URL — refusing "${path.slice(0, 80)}"`,
    );
  }
  const title = str(x["title"], "media.title", MAX_TITLE, false);
  const alt = str(x["alt"], "media.alt", MAX_ALT, false);
  const at = x["addedAt"];
  const addedAt = typeof at === "number" && Number.isFinite(at) && at >= 0 ? at : 0;
  return { name, path, title, alt, addedAt };
}

/** A whole shelf: absent means empty, anything else must be a list. */
export function parseMediaRecords(x: unknown): MediaRecord[] {
  if (x === undefined || x === null) return [];
  if (!Array.isArray(x)) throw new TypeError("media: expected a list");
  if (x.length > MAX_MEDIA_RECORDS) {
    throw new TypeError(`media: over ${MAX_MEDIA_RECORDS} records`);
  }
  return x.map((raw, i) => {
    try {
      return parseMediaRecord(raw);
    } catch (e) {
      if (e instanceof TypeError) throw new TypeError(`media[${i}]: ${e.message}`);
      throw e;
    }
  });
}

/** The honesty law's one reading: an authored alt, else the Wix title, else
 *  the file name. Insert is refused when this is still empty. */
export function effectiveAlt(record: Pick<MediaRecord, "alt" | "title" | "name">): string {
  return (record.alt.trim() || record.title.trim() || record.name.trim());
}

/** The record a title/alt edit produces. */
export interface MediaInput {
  readonly name?: string;
  readonly path: string;
  readonly title?: string;
  readonly alt?: string;
  readonly addedAt?: number;
}

/** Replace by path (one picture, one record) or append; never mutates. */
export function upsertMedia(records: readonly MediaRecord[], input: MediaInput): MediaRecord[] {
  if (!isObject(input)) throw new TypeError("media input must be an object");
  const path = str(input.path, "media.path", MAX_PATH, true);
  const existing = records.find((r) => r.path === path);
  const name = str(input.name ?? existing?.name ?? path.split("/").pop() ?? "picture", "media.name", MAX_NAME, true);
  if (name.includes("/") || name.includes("\\") || name.includes("..")) {
    throw new TypeError(`media.name "${name}" must be a bare file name, not a path`);
  }
  if (!STUDIO_PATH_RE.test(path) && !DATA_IMAGE_RE.test(path)) {
    throw new TypeError(`media.path is not a studio path or an image data URL`);
  }
  const title = str(input.title ?? existing?.title ?? name, "media.title", MAX_TITLE, false);
  const alt = str(input.alt ?? existing?.alt ?? "", "media.alt", MAX_ALT, false);
  const addedAt = input.addedAt ?? existing?.addedAt ?? 0;
  const next: MediaRecord = { name, path, title, alt, addedAt };
  const index = records.findIndex((r) => r.path === path);
  if (index === -1) {
    if (records.length >= MAX_MEDIA_RECORDS) {
      throw new TypeError(`media library is full — ${MAX_MEDIA_RECORDS} records`);
    }
    return [...records, next];
  }
  return records.map((r, i) => (i === index ? next : r));
}

/** Drop one path; a missing path is simply the same list (idempotent). */
export function removeMedia(records: readonly MediaRecord[], path: string): MediaRecord[] {
  return records.filter((r) => r.path !== path);
}

/** Join stored records with the disk listing: a file the shelf has never seen
 *  becomes a record (title = file name, alt empty — the author must name it),
 *  a known record keeps its authored title/alt. Newest first. */
export function mergeMedia(records: readonly MediaRecord[], files: readonly MediaFile[]): MediaView[] {
  const byPath = new Map<string, MediaRecord>();
  for (const r of records) byPath.set(r.path, r);
  const onDisk = new Set<string>();
  for (const f of files) {
    onDisk.add(f.path);
    if (!byPath.has(f.path)) {
      byPath.set(f.path, {
        name: f.name,
        path: f.path,
        title: f.name,
        alt: "",
        addedAt: f.mtime ?? 0,
      });
    }
  }
  return [...byPath.values()]
    .map((r) => ({ ...r, onDisk: onDisk.has(r.path) }))
    .sort((a, b) => b.addedAt - a.addedAt || a.title.localeCompare(b.title));
}

/** What the shelf scan found, and how many malformed records it refused to
 *  render (the panel names the loss instead of hiding it). */
export interface MediaScan {
  readonly records: MediaRecord[];
  readonly invalid: number;
}

/** Read the "Media" shelf out of the asset-library `libraries` payload. A
 *  malformed record is counted and dropped — it never reaches the panel. */
export function mediaFromLibraries(libs: unknown): MediaScan {
  if (!Array.isArray(libs)) return { records: [], invalid: 0 };
  const records: MediaRecord[] = [];
  let invalid = 0;
  for (const lib of libs) {
    if (!isObject(lib) || lib["name"] !== MEDIA_LIBRARY || !Array.isArray(lib["media"])) continue;
    for (const raw of lib["media"]) {
      try {
        records.push(parseMediaRecord(raw));
      } catch {
        invalid++;
      }
    }
  }
  return { records: records.slice(0, MAX_MEDIA_RECORDS), invalid };
}

/** Write the shelf back into the asset-library payload without touching any
 *  other library. Returns a NEW list; the caller persists it through the same
 *  /api/assets route the saved-section libraries already use. */
export function librariesWithMedia(libs: unknown, records: readonly MediaRecord[]): Array<Record<string, unknown>> {
  const list: Array<Record<string, unknown>> = Array.isArray(libs)
    ? libs.filter(isObject).map((l) => ({ ...l }))
    : [];
  const at = list.findIndex((l) => l["name"] === MEDIA_LIBRARY);
  if (at === -1) {
    list.push({ name: MEDIA_LIBRARY, assets: [], media: [...records] });
    return list;
  }
  const existing = list[at]!;
  list[at] = {
    ...existing,
    name: MEDIA_LIBRARY,
    assets: Array.isArray(existing["assets"]) ? existing["assets"] : [],
    media: [...records],
  };
  return list;
}
