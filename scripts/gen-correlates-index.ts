// scripts/gen-correlates-index.ts — G6: THE INTERLINK DATA OF RECORD.
// Emits public/assets/brain/data/correlates.json — the per-part instrument
// index the brain UI renders (select a part → see its instruments), derived
// from the correlate matrix of record (G4 CEO seed + G5 network completion).
//
// Run: deno run --allow-read --allow-write scripts/gen-correlates-index.ts
import { ceoSeedCorrelates, completionCorrelates } from "../packages/mindlink/knowledge/correlates.authored.ts";
import { REGION_INSTANCE_IDS } from "../packages/mindlink/regions/generated.ts";
import { STRUCTURES_BY_ID } from "../packages/mindlink/core/universe.ts";

const allCorrelates = [...ceoSeedCorrelates, ...completionCorrelates];

// THE G7 AUDIT FIX: the index universe is the FULL ontology — anchored region
// rows AND the structure index. The G6 emission iterated region rows only,
// which silently dropped the 5 delivery-role intervention pairs targeting
// structure addresses (ifgop ×4, lc) — coverage the data of record carried
// but the browser never saw. "Every part shows its correlate coverage" is
// enforced by the audit gate: json pairs === authored pairs, exactly.

/** Correlate instrument id → the battery module that hosts it (open id
    space: correlates without a battery module cite their literature on the
    card instead of linking to a hosted run). */
const HOSTED: Record<string, string> = {
  stroop: "stroop",
  flanker: "flanker",
  simon: "simon",
  gonogo: "gonogo",
  stopsignal: "stopsignal",
  nback: "nback",
  igt: "igt",
  taskswitching: "switching",
};

const index: Record<string, unknown> = {};
let pairs = 0;
for (const target of [...new Set([...REGION_INSTANCE_IDS, ...STRUCTURES_BY_ID.keys()])]) {
  const list = allCorrelates.filter((c) => c.target === target).map((c) => ({
    instrument: c.instrument,
    role: c.role,
    tier: c.tier,
    credibility: c.credibility,
    via: c.via,
    observedEffect: c.observedEffect,
    flagged: c.flagged ?? null,
    hosted: HOSTED[c.instrument] ?? null,
  }));
  if (!list.length) continue;
  index[target] = list;
  pairs += list.length;
}

await Deno.writeTextFile(
  "public/assets/brain/data/correlates.json",
  JSON.stringify({ generated: "gen-correlates-index.ts (G6)", pairs, parts: index }, null, 1),
);
console.log(`correlates.json: ${pairs} pairs across ${Object.keys(index).length} parts`);
