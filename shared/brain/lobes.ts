// shared/brain/lobes.ts — the lobe vocabulary (standards §11.1).
// Keys mirror regions.json `lobes[].key` exactly; labels/colors stay in the
// data of record — this file owns only the closed key set.
export const BRAIN_LOBES = [
  "frontal",
  "parietal",
  "temporal",
  "occipital",
  "insula",
  "limbic",
  "cerebellum",
  "brainstem",
] as const;

export type LobeKey = (typeof BRAIN_LOBES)[number];

export const BRAIN_LOBE_VALUES: readonly LobeKey[] = Object.values(BRAIN_LOBES);

export function isLobeKey(x: unknown): x is LobeKey {
  return typeof x === "string" && (BRAIN_LOBE_VALUES as readonly string[]).includes(x);
}
