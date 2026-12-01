import { isJsonValue } from "../json.ts";
import type { CanonDocumentInput } from "./canon-document.ts";

/** A catalogue ID identifies the design, not the placement (SectionInstance.id).
 * Keep additional JSON metadata on the editable copy, never on the viewer's globals. */
export interface CanonInstance extends CanonDocumentInput {
  id: string;
  tokens: Record<string, string>;
}

const encoder = new TextEncoder();
export const MAX_CANON_BYTES = 12_000_000; // the largest original CSS alone is 7.8 MB
export const MAX_CANON_RECORD_BYTES = 20_000_000; // includes the actual KV envelope, below 25 MiB
const jsonBytes = (value: unknown) => encoder.encode(JSON.stringify(value)).byteLength;
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

export function canonInstanceFromRaw(value: unknown, path = "instance"): CanonInstance {
  if (!record(value)) throw new TypeError(`${path}: expected an editable Canon instance`);
  for (const key of ["id", "name", "html", "css", "js"] as const) {
    const s = value[key];
    if (typeof s !== "string") throw new TypeError(`${path}.${key}: expected a string`);
    if ((key === "id" || key === "name") && (!s.trim() || s.length > (key === "name" ? 200 : 512))) {
      throw new TypeError(`${path}.${key}: expected a nonempty ${key} of at most ${key === "name" ? 200 : 512} characters`);
    }
  }
  if (!record(value.tokens) || Object.values(value.tokens).some(v => typeof v !== "string")) {
    throw new TypeError(`${path}.tokens: expected a map of token names to strings`);
  }
  if (value.allowLinkedMedia !== undefined && typeof value.allowLinkedMedia !== 'boolean') throw new TypeError(`${path}.allowLinkedMedia: expected a boolean`);
  if (!isJsonValue(value)) throw new TypeError(`${path}: metadata must be JSON`);
  if (jsonBytes(value) > MAX_CANON_BYTES) throw new TypeError(`${path}: exceeds ${MAX_CANON_BYTES} UTF-8 bytes`);
  return value as unknown as CanonInstance;
}

// The larger store allowance is for actual Canon source only. Adding an empty
// Canon section cannot smuggle a larger unrelated model/library into storage.
export function canonSections(model: unknown): Record<string, unknown>[] {
  return record(model) && record(model.slots)
    ? Object.values(model.slots).flatMap(v => Array.isArray(v) ? v.filter(s => record(s) && s.kind === "canon") : [])
    : [];
}
export function canonAssets(libraries: unknown[]): Record<string, unknown>[] {
  return libraries.flatMap(lib => record(lib) && Array.isArray(lib.assets)
    ? lib.assets.map(a => a?.model).filter(s => record(s) && s.kind === "canon") : []);
}
export class StudioSizeError extends TypeError {}
export function checkStudioStorage(payload: unknown, envelope: unknown, sections: Record<string, unknown>[], base: number, label: string): void {
  const total = jsonBytes(payload);
  if (sections.length && jsonBytes(envelope) > MAX_CANON_RECORD_BYTES) {
    throw new StudioSizeError(`${label} exceeds ${MAX_CANON_RECORD_BYTES} UTF-8 bytes; export a local copy instead`);
  }
  let sourceBytes = 0;
  for (const [i, section] of sections.entries()) {
    const instance = canonInstanceFromRaw(record(section.props) ? section.props.instance : null, `${label}.canon[${i}].instance`);
    sourceBytes += jsonBytes({ html: instance.html, css: instance.css, js: instance.js, tokens: instance.tokens });
  }
  if (total - sourceBytes > base) {
    throw new StudioSizeError(`${label} exceeds ${base} UTF-8 bytes of non-Canon content; export a local copy instead`);
  }
}
