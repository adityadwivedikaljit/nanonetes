// packages/mindlink/regions.ts — the hand-authored layer of MindLink:
// curated DESCRIPTIONS, CONNECTIVITY and QUANTITATIVE records for named
// regions. Everything here is cited; entries absent from this file are
// *pending authorship* (see pendingRegions) — never fabricated.
//
// CITATION LAW (enforced after the 2026-10-05 citation-incident): every Mai
// locator below is a machine-verified plate anchor — derived from the extracted
// atlas text (resources/extraction-mai/anchors_109.json): the plates whose
// overlay labels carry the region's abbreviation, with their MNI y-range.
// Every paper citation resolves to full text held in resources/papers/.
// Chapter citations (Gazzaniga 4th ed.) are verified against the held PDF's
// table of contents.
import type { DescriptionSet } from "../knowledge/descriptions.ts";
import type { BrainPartClass } from "../core/mod.ts";
import type { QuantitativeProfile } from "../knowledge/quantitative.ts";
import type { Connectome } from "../knowledge/connectivity.ts";
import { maiLocator } from "../knowledge/sources.ts";
export { maiLocator };
import { insularRecords } from "./insular.ts";

export interface RegionRecord {
  /** The lateralized instance this record describes. */
  readonly instance: BrainPartClass;
  readonly descriptions?: DescriptionSet;
  readonly quantitative?: QuantitativeProfile;
  readonly connectome?: Connectome;
}

// ── Insula — fully authored exemplar (the schema's proof of shape) ──

// ── Wave A, batch 1 (2026-10-05): seven cortical regions, dual descriptions.
// Mai anchors machine-verified against the extracted atlas (extraction-mai/);
// paper claims verified sentence-level against the held full texts.








// ── the registry — Wave A aggregation (brief 025) ──
import { frontalRecords } from "./frontal.ts";
import { parietalRecords } from "./parietal.ts";
import { temporalRecords } from "./temporal.ts";
import { occipitalRecords } from "./occipital.ts";
import { limbicRecords } from "./limbic.ts";
import { deepRecords } from "./deep-gray.ts";
import { ventricularBrainstemRecords } from "./brainstem-ventricular.ts";
import { cerebellumRecords } from "./cerebellum.ts";
import { brodmannRecords } from "./brodmann.ts";

const familyRecords = [
  ...insularRecords,
  ...frontalRecords, ...parietalRecords, ...temporalRecords, ...occipitalRecords,
  ...limbicRecords, ...deepRecords, ...ventricularBrainstemRecords,
  ...cerebellumRecords, ...brodmannRecords,
];

const records = new Map<string, RegionRecord>([
  ...familyRecords.map((r) => [r.instance.id, r] as const),
]);

export function recordFor(instanceId: string): RegionRecord | undefined {
  const own = records.get(instanceId);
  if (own) return own;
  // THE ENTITY LAW (charter §5, wave E2): an anatomical description is a truth
  // about the ENTITY — the right instance is served by its entity's record
  // until side-divergent evidence is authored. The served set is explicit and
  // asserted in the pending-law test (never a silent fallback).
  if (instanceId.endsWith("-r")) {
    return records.get(instanceId.slice(0, -2) + "-l");
  }
  return undefined;
}
export const authoredRecords: readonly string[] = [...records.keys()];
/** Rows covered through the entity law rather than their own record. */
export const entityServedRows = (allIds: readonly string[]): readonly string[] =>
  allIds.filter((id) => id.endsWith("-r") && !records.has(id) && recordFor(id) !== undefined);

/** Regions whose records are not yet authored — the explicit pending worklist
    (no-fabrication law: an absent record is pending, never invented). */
export function pendingRegions(allInstanceIds: readonly string[]): readonly string[] {
  return allInstanceIds.filter((id) => !records.has(id));
}
