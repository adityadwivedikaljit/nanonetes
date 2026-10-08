// scripts/gen-instrument-classes.ts — THE INSTRUMENT CLASSES (CEO law
// 2026-10-08: "Each Instrument/Game/Applet/Modulator gets its own class").
// (1) instruments/ — one class per instrument of record (the graded matrix
//     registry, 57 strong). (2) Per-region modulators.ts — the top-50
//     candidate modulator classes per brain region, generated from that
//     region's downloaded Neurosynth decoded profile (the alphabetical
//     campaign's population layer; each names its association evidence).
//
// Run: deno run --allow-read --allow-write scripts/gen-instrument-classes.ts
import { matrixCorrelates } from "../packages/mindlink/knowledge/correlates.authored.ts";
import type { NeuralCorrelate } from "../packages/mindlink/knowledge/correlates.ts";
import { HOSTED_CROSSWALK } from "./hosted-crosswalk.ts";

const pascal = (s: string) => {
  const out = s.replace(/[^a-zA-Z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : "")).replace(/^./, (c) => c.toUpperCase());
  return /^[0-9]/.test(out) ? "M" + out : out; // terms may start with digits — classes may not
};

// ── 1. the base ──
await Deno.mkdir("packages/mindlink/instruments", { recursive: true });
await Deno.writeTextFile(
  "packages/mindlink/instruments/Modulator.ts",
  `// instruments/Modulator.ts — THE MODULATOR BASE (CEO law 2026-10-08:
// "Each Instrument/Game/Applet/Modulator gets its own class"). A modulator
// is anything that stimulates, inhibits or assesses a brain region's
// activity: a task, a game, an applet, a physical neuromodulator, a
// Neurosynth-decoded candidate paradigm. Data classes of record — the
// implementation (the runnable applet) lands per instrument; the evidence
// and the grading land first.
export type ModulatorKind = "stimulator" | "inhibitor" | "assessor" | "candidate";
export type ModulatorFormat = "instrument" | "game" | "applet" | "protocol" | "paradigm" | "candidate-term";

export abstract class Modulator {
  abstract readonly id: string;
  abstract readonly name: string;
  abstract readonly kind: ModulatorKind;
  abstract readonly format: ModulatorFormat;
  /** The brain regions this modulator acts on or indexes (addresses of record). */
  abstract readonly regions: readonly string[];
  /** Where this modulator's grading/candidacy comes from — a citation, the
      matrix of record, or the downloaded corpus. */
  abstract readonly provenance: string;
}

/** A Neurosynth-decoded candidate: a cognitive term whose association with
    the region's literature qualifies it as a modulator-in-waiting. It
    becomes a graded instrument through the campaign, never by assumption. */
export abstract class CandidateModulator extends Modulator {
  abstract readonly term: string;
  abstract readonly association: number;
  abstract readonly rank: number;
  abstract readonly regionId: string;
}
`,
);

// ── 2. one class per instrument of record ──
const byInstrument = new Map<string, NeuralCorrelate[]>();
for (const c of matrixCorrelates) {
  const bucket = byInstrument.get(c.instrument) ?? [];
  bucket.push(c);
  byInstrument.set(c.instrument, bucket);
}
let n = 0;
const indexLines: string[] = [];
for (const [id, recs] of [...byInstrument.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const cls = pascal(id) + "Instrument";
  const regions = [...new Set(recs.map((r) => r.target))];
  const roles = [...new Set(recs.map((r) => r.role))];
  const hosted = HOSTED_CROSSWALK[id] ?? null;
  const firstCited = recs.find((r) => r.citations && r.citations.length > 0);
  const cite = firstCited?.citations?.[0] ?? { source: "the matrix of record", work: "correlates.authored.ts", locator: "" };
  await Deno.writeTextFile(
    `packages/mindlink/instruments/${cls}.ts`,
    `// instruments/${cls}.ts — the ${id} instrument of record.
import { Modulator } from "./Modulator.ts";

/** ${id} — graded against ${regions.length} brain regions in the matrix of
    record (roles: ${roles.join(", ")}). ${hosted ? `Hosted in the battery at /battery/#${hosted}.` : "Literature-graded; not yet hosted as an applet."} */
export class ${cls} extends Modulator {
  readonly id = "${id}";
  readonly name = "${id}";
  readonly kind = "${roles.includes("stimulator") ? "stimulator" : roles.includes("inhibitor") ? "inhibitor" : "assessor"}" as const;
  readonly format = "instrument" as const;
  readonly regions = ${JSON.stringify(regions)};
  readonly provenance = "${(cite.source + " — " + cite.work).replace(/"/g, "'")}";
  /** The graded records in the matrix of record. */
  static readonly records = ${recs.length};
}
`,
  );
  indexLines.push(`export { ${cls} } from "./${cls}.ts";`);
  n++;
}
await Deno.writeTextFile("packages/mindlink/instruments/index.ts", indexLines.join("\n") + "\n");
console.log(`instrument classes: ${n} (+ Modulator base)`);

// ── 3. per-region top-50 candidate modulator classes ──
const manifest = JSON.parse(await Deno.readTextFile("corpus/regions_manifest.json")).regions;
let regionsDone = 0;
for (const r of manifest) {
  const dir = `packages/mindlink/regions/${r.folder}`;
  const tsv = await Deno.readTextFile(`${dir}/neurosynth/decoded_terms.tsv`).catch(() => "");
  const lines = tsv.split("\n").filter((l) => l.trim());
  const rows = lines.slice(1).map((l) => l.split("\t"));
  const seen = new Set<string>();
  const out: string[] = [
    `// regions/${r.folder}/modulators.ts — the ${r.name.toUpperCase()} (${r.id}) CANDIDATE MODULATORS.`,
    `// Generated from the region's DOWNLOADED Neurosynth v7 decoded profile`,
    `// (top ${Math.min(50, rows.length)} of its association-ranked cognitive terms). One class`,
    `// per modulator — the CEO's law — each naming its association evidence.`,
    `// Candidates become graded instruments through the campaign, never by assumption.`,
    `import { CandidateModulator } from "../../instruments/Modulator.ts";`,
    ``,
  ];
  for (const cols of rows.slice(0, 50)) {
    const [rank, term, assoc] = cols as [string, string, string];
    let cn = pascal(term).replace(/[^A-Za-z0-9]/g, "") + "Modulator";
    if (seen.has(cn)) continue;
    seen.add(cn);
    out.push(`/** "${term}" — association ${Number(assoc).toFixed(4)}, rank ${rank} in the ${r.name} decoded profile. */`);
    out.push(`export class ${cn} extends CandidateModulator {`);
    out.push(`  readonly id = "${r.id}:${term}";`);
    out.push(`  readonly name = ${JSON.stringify(term)};`);
    out.push(`  readonly kind = "candidate" as const;`);
    out.push(`  readonly format = "candidate-term" as const;`);
    out.push(`  readonly regions = ["${r.id}"];`);
    out.push(`  readonly provenance = "Neurosynth v7 decoded profile — scripts/fetch_region_evidence.py (the download of record)";`);
    out.push(`  readonly term = ${JSON.stringify(term)};`);
    out.push(`  readonly association = ${Number(assoc).toFixed(6)};`);
    out.push(`  readonly rank = ${Number(rank)};`);
    out.push(`  readonly regionId = "${r.id}";`);
    out.push(`}`);
    out.push(``);
  }
  await Deno.writeTextFile(`${dir}/modulators.ts`, out.join("\n"));
  regionsDone++;
}
console.log(`candidate modulator classes: top-50 per region across ${regionsDone} regions`);
