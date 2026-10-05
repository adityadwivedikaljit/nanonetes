// packages/mindlink/structures.authored.ts — the authored layer for the 919
// structures of record: wave-by-wave Bhashya descriptions (roadmap Phase A).
// The join key is the EXACT name string of structures.json.
import type { StructureDescriptionRecord } from "./records/structures-a2.ts";
import { structuresA2 } from "./records/structures-a2.ts";
import { structuresA3 } from "./records/structures-a3.ts";

const all: readonly StructureDescriptionRecord[] = [...structuresA2, ...structuresA3];

const index = new Map<string, StructureDescriptionRecord>(all.map((r) => [r.name, r]));

export function structureDescriptionFor(name: string): StructureDescriptionRecord | undefined {
  return index.get(name);
}
export const authoredStructureNames: readonly string[] = [...index.keys()];
export const authoredStructureRecords = all;
