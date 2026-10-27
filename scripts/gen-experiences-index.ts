// scripts/gen-experiences-index.ts — G7: THE EXPERIENCE SURFACE DATA.
// Emits public/assets/brain/data/experiences.json — the modulating
// experiences of record (G3) as the Instruments page renders them: each
// shipped experience with its mechanism, its brain targets (deep links into
// the atlas) and its measurement pair (deep links into the hosted battery
// modules); the named pendings close the section honestly.
//
// Run: deno run --allow-read --allow-write scripts/gen-experiences-index.ts
import { shippedExperiences, pendingExperiences } from "../packages/mindlink/knowledge/experiences.authored.ts";

/** Battery module that hosts each measurement instrument (same crosswalk
    as gen-correlates-index.ts — one hosted vocabulary across surfaces). */
const HOSTED: Record<string, string> = {
  stroop: "stroop",
  flanker: "flanker",
  simon: "simon",
  gonogo: "gonogo",
  stopsignal: "stopsignal",
  nback: "nback",
  igt: "igt",
  taskswitching: "switching",
  corsi: "corsi",
  digitspan: "digitspan",
  rt: "rt",
  sdmt: "sdmt",
  trailmaking: "trailmaking",
  "repetition-priming": "priming",
  bart: "bart",
  ddt: "ddt",
  swls: "swls",
  who5: "who5",
  pss10: "pss10",
  stai6: "stai6",
  dass21: "dass21",
  gad7: "gad7",
  phq9: "phq9",
  isi: "isi",
  ess: "ess",
  grit: "grit",
  k10: "k10",
  audit: "audit",
  sart: "sart",
  iat: "iat",
};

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
console.log(
  `experiences.json: ${doc.shipped.length} shipped + ${doc.pending.length} named pendings`,
);
