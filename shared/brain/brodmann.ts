// shared/brain/brodmann.ts — the Brodmann index, DERIVED from the data of
// record: a part whose morphology is "area" and whose abbreviation matches BA<n>
// is a Brodmann area (the abbreviations ARE the designations in parts.json:
// BA4, BA6, … BA44). No sidecar map was needed; none may be invented.
import type { AnchoredPart } from "../models/brain.ts";

export interface BrodmannArea {
  /** e.g. "BA44" — exactly the data's abbreviation. */
  readonly designation: string;
  readonly parts: readonly AnchoredPart[];
}

const BA_RE = /^BA\d{1,2}$/;

export function brodmannIndex(parts: readonly AnchoredPart[]): ReadonlyMap<string, BrodmannArea> {
  const byDesignation = new Map<string, AnchoredPart[]>();
  for (const part of parts) {
    if (part.morphology !== "area" || !BA_RE.test(part.abbr)) continue;
    const list = byDesignation.get(part.abbr) ?? [];
    byDesignation.set(part.abbr, [...list, part]);
  }
  return new Map([...byDesignation.entries()].map(([designation, list]) => [
    designation,
    { designation, parts: list } as BrodmannArea,
  ]));
}
