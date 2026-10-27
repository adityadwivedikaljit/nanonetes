// scripts/gen-experiences-index.ts — G7: THE EXPERIENCE SURFACE DATA.
// Emits public/assets/brain/data/experiences.json — the modulating
// experiences of record (G3) as the Instruments page renders them: each
// shipped experience with its mechanism, its brain targets (deep links into
// the atlas) and its measurement pair (deep links into the hosted battery
// modules); the named pendings close the section honestly.
//
// Run: deno run --allow-read --allow-write scripts/gen-experiences-index.ts
import { shippedExperiences, pendingExperiences } from "../packages/mindlink/knowledge/experiences.authored.ts";
import { HOSTED } from "../packages/mindlink/knowledge/hosted.ts";

/** (the hosted crosswalk lives in knowledge/hosted.ts — one home; this
    script also emits it as hosted-instruments.json for the dossier
    builder's run-links) */

const doc = {
  generated: "gen-experiences-index.ts (G7)",
  shipped: shippedExperiences.map((e) => ({
    id: e.id,
    name: e.name,
    format: e.format,
    action: e.action,
    modality: e.modality,
    targets: [...e.targets],
    mechanism: e.mechanism,
    minutes: e.minutes,
    sessions: e.sessions,
    measurementPair: e.measurementPair.map((m) => ({ instrument: m, hosted: HOSTED[m] ?? null })),
  })),
  pending: pendingExperiences.map((p) => ({
    id: p.id,
    name: p.name,
    modality: p.modality,
    targets: [...p.targets],
    gatedOn: p.gatedOn,
  })),
};

await Deno.writeTextFile(
  "public/assets/brain/data/experiences.json",
  JSON.stringify(doc, null, 1) + "\n",
);
await Deno.writeTextFile(
  "public/assets/brain/data/hosted-instruments.json",
  JSON.stringify({ generated: "gen-experiences-index.ts (G7) from knowledge/hosted.ts", hosted: HOSTED }, null, 1) + "\n",
);
console.log(
  `experiences.json: ${doc.shipped.length} shipped + ${doc.pending.length} named pendings; hosted-instruments.json: ${Object.keys(HOSTED).length} instruments`,
);
