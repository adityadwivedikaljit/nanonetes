// knowledge/qualitative.ts — the qualitative metrics layer of MindLink
// (roadmap 027 Phase C). Non-numeric knowledge of record: system roles,
// behavioral associations, clinical notes, connectivity findings.
//
// THE VOCABULARY LAW (shared/enums.ts style, CEO correction 2026-10-06):
// special keywords are closed const-map vocabularies + derived unions +
// guards — never bare string unions and never free-text keywords.
import type { Citation } from "./descriptions.ts";
export type { Citation } from "./descriptions.ts";

export const QUALITATIVE_KINDS = {
  "system-role": "a role within a functional system of record",
  behavioral: "a behavioral association of record",
  clinical: "a clinical association of record",
  "connectivity-note": "a connectivity finding",
} as const;

export type QualitativeKind = keyof typeof QUALITATIVE_KINDS;

export const QUALITATIVE_KIND_VALUES: readonly QualitativeKind[] =
  Object.keys(QUALITATIVE_KINDS) as readonly QualitativeKind[];

export function isQualitativeKind(x: unknown): x is QualitativeKind {
  return typeof x === "string" && x in QUALITATIVE_KINDS;
}

export interface QualitativeAssertion {
  readonly kind: QualitativeKind;
  /** The assertion, carrying its work + locator inline (the inline-source
      convention); the structured citations field carries the pool entry. */
  readonly text: string;
  readonly species?: import("./quantitative.ts").Species;
  readonly citations: readonly Citation[];
}

/** The qualitative record carried by an entity. Optional everywhere: an
    entity without one is *uncharacterized*, never mis-characterized. */
export interface QualitativeProfile {
  readonly assertions: readonly QualitativeAssertion[];
}
