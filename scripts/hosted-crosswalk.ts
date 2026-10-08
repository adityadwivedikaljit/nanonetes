// scripts/hosted-crosswalk.ts — the hosted-module crosswalk of record
// (correlate instrument id → battery module), shared by the generators.
export const HOSTED_CROSSWALK: Record<string, string> = {
  stroop: "stroop",
  flanker: "flanker",
  simon: "simon",
  gonogo: "gonogo",
  stopsignal: "stopsignal",
  nback: "nback",
  igt: "igt",
  taskswitching: "switching",
  "simple-rt": "rt",
};
