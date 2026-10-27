// knowledge/hosted.ts — THE HOSTED CROSSWALK OF RECORD.
// Maps every matrix instrument id that has a runnable hosted battery module
// to its module key in public/assets/battery/engine.js TESTS. One home —
// gen-experiences-index.ts renders experience measurement pairs from it,
// gen-experiences-index emits it as public/assets/brain/data/hosted-instruments.json
// for the dossier builder's run-links. An instrument absent here has no
// hosted module — it renders as text, never a dead link.
export const HOSTED: Record<string, string> = {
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
  oddball: "oddball",
  bart: "bart",
  ddt: "ddt",
  iat: "iat",
  swls: "swls",
  who5: "who5",
  pss10: "pss10",
  stai6: "stai6",
  pss4: "pss4",
  dass21: "dass21",
  gad7: "gad7",
  phq9: "phq9",
  isi: "isi",
  ess: "ess",
  grit: "grit",
  k10: "k10",
  audit: "audit",
  sart: "sart",
  brs: "brs",
  rses: "rses",
  aq10: "aq10",
};
