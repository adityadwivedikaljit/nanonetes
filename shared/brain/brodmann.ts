// shared/brain/brodmann.ts — the Brodmann index, DERIVED from the data of
// record: a region whose kind is "area" and whose abbreviation matches BA<n>
// is a Brodmann area (the abbreviations ARE the designations in regions.json:
// BA4, BA6, … BA44). No sidecar map was needed; none may be invented.
import type { BrainRegion } from "../models/brain.ts";

export interface BrodmannArea {
  /** e.g. "BA44" — exactly the data's abbreviation. */
  readonly designation: string;
  readonly regions: readonly BrainRegion[];
}

const BA_RE = /^BA\d{1,2}$/;

export function brodmannIndex(regions: readonly BrainRegion[]): ReadonlyMap<string, BrodmannArea> {
  const byDesignation = new Map<string, BrainRegion[]>();
  for (const r of regions) {
    if (r.kind !== "area" || !BA_RE.test(r.abbr)) continue;
    const list = byDesignation.get(r.abbr) ?? [];
    byDesignation.set(r.abbr, [...list, r]);
  }
  return new Map([...byDesignation.entries()].map(([designation, list]) => [
    designation,
    { designation, regions: list } as BrodmannArea,
  ]));
}
