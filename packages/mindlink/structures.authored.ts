// packages/mindlink/structures.authored.ts — the authored layer for the 919
// structures of record: wave-by-wave Bhashya descriptions (roadmap Phase A).
// The join key is the EXACT name string of structures.json.
import type { StructureDescriptionRecord } from "./records/structures-a2.ts";
import { structuresA2 } from "./records/structures-a2.ts";
import { structuresA3 } from "./records/structures-a3.ts";
import { structuresA4 } from "./records/structures-a4.ts";
import { structuresA5 } from "./records/structures-a5.ts";
import { structuresA6 } from "./records/structures-a6.ts";
import { structuresA7 } from "./records/structures-a7.ts";
import { structuresA8 } from "./records/structures-a8.ts";
import { structuresA9 } from "./records/structures-a9.ts";
import { structuresA10 } from "./records/structures-a10.ts";

const all: readonly StructureDescriptionRecord[] = [...structuresA2, ...structuresA3, ...structuresA4, ...structuresA5, ...structuresA6, ...structuresA7, ...structuresA8, ...structuresA9, ...structuresA10];

// first-wins: duplicated names of record (e.g. two "field of hippocampus" rows
// for CA1 and CA2) keep their first authored record in the name index, while
// all records remain in `all` for per-wave coverage tests.
const index = new Map<string, StructureDescriptionRecord>();
for (const r of all) if (!index.has(r.name)) index.set(r.name, r);

export function structureDescriptionFor(name: string): StructureDescriptionRecord | undefined {
  return index.get(name);
}
export const authoredStructureNames: readonly string[] = [...index.keys()];
export const authoredStructureRecords = all;
