// knowledge/correlates.ts — G4: THE NEURAL CORRELATE SCHEMA OF RECORD
// (roadmap 027 Phase G, CEO architecture). The efficacy matrix between
// instruments and brain parts, stored ON the parts.
//
// THE FIVE LAWS (CEO articulation, 2026-10-06):
//  1. Efficacy is a property of the INSTRUMENT×REGION PAIR, never the
//     instrument. The Stroop is Primary-for-aMCC, Secondary-for-dlPFC, and a
//     Secondary inhibitor-of-DMN — three records, three arrays.
//  2. Stimulator and Assessor are SEPARATE axes. An instrument can be a
//     Primary stimulator and only a conditional assessor of the same region.
//  3. Isolation is the fidelity gradient — behavioral scores index NETWORKS
//     (Secondary); neuroimaging indexes REGIONS (Primary). The field
//     `via` carries this distinction on every assessor record.
//  4. Credibility is an orthogonal, evidence-driven tier; contested findings
//     are held at "standard-scientific" and flagged, never inflated.
//  5. THE QUANT: the observed neural correlates — activations, effect sizes,
//     coordinates — ride the record, connected to the quantitative layer's
//     value+unit+dispersion+n+citation discipline.
//
// THE INFINITE-SPACE LAW: `instrument` is an open id space (any designed
// experience with known correlates is an instrument — tests are merely the
// subset we host). The curation law lives in the data: we admit only
// correlates we are scientifically sure of, cited to authoritative texts.

export const EFFICACY_ROLES = {
  stimulator: "engages/drives the part's activity (an intervention probe)",
  assessor: "reads the part's function (a measurement probe)",
  inhibitor: "suppresses the part's activity (task-induced deactivation et al.)",
} as const;

export type EfficacyRole = keyof typeof EFFICACY_ROLES;

export const EFFICACY_ROLE_VALUES: readonly EfficacyRole[] =
  Object.keys(EFFICACY_ROLES) as readonly EfficacyRole[];

export function isEfficacyRole(x: unknown): x is EfficacyRole {
  return typeof x === "string" && x in EFFICACY_ROLES;
}

export const ROLE_TIERS = {
  primary: "the instrument is among the strongest probes for this part",
  secondary: "reliably recruited/read, but not the defining probe",
  tertiary: "weak, indirect, or task-parameter dependent",
  modulatory: "modulates the part without directly probing it",
} as const;

export type RoleTier = keyof typeof ROLE_TIERS;

export const ROLE_TIER_VALUES: readonly RoleTier[] =
  Object.keys(ROLE_TIERS) as readonly RoleTier[];

export function isRoleTier(x: unknown): x is RoleTier {
  return typeof x === "string" && x in ROLE_TIERS;
}

export const CREDIBILITY_TIERS = {
  "highly-credible": "heavily replicated / meta-analytic",
  "standard-scientific": "peer-reviewed and accepted; open questions remain",
  "newly-researched": "recent but backed by solid research",
} as const;

export type CredibilityTier = keyof typeof CREDIBILITY_TIERS;

export const CREDIBILITY_TIER_VALUES: readonly CredibilityTier[] =
  Object.keys(CREDIBILITY_TIERS) as readonly CredibilityTier[];

export function isCredibilityTier(x: unknown): x is CredibilityTier {
  return typeof x === "string" && x in CREDIBILITY_TIERS;
}

/** How an assessor reads the part — the fidelity law's carrier
    (behavioral scores index networks; imaging indexes regions). */
export const ASSESSMENT_VIA = {
  behavioral: "behavioral scores alone — network-indexing",
  fMRI: "fMRI activation/deactivation — region-indexing",
  EEG: "scalp electrophysiology",
  MEG: "magnetoencephalography",
  iEEG: "intracranial electrophysiology",
} as const;

export type AssessmentVia = keyof typeof ASSESSMENT_VIA;

/** Stimulator/inhibitor records deliver rather than read. */
export type CorrelateVia = AssessmentVia | "delivery";

export function isCorrelateVia(x: unknown): x is CorrelateVia {
  return typeof x === "string" && (x === "delivery" || x in ASSESSMENT_VIA);
}

/** One observed quantitative correlate (the F1 QUANT law, pair-scoped). */
export interface CorrelateQuant {
  readonly measure: string;
  readonly value: number;
  readonly unit?: string;
  readonly n?: number;
  readonly coordinates?: readonly (readonly [number, number, number])[];
  readonly citation: { source: string; work: string; locator: string };
}

/** THE record: one instrument × part pair, fully graded. */
export interface NeuralCorrelate {
  /** Open id space — any designed experience (tests, games, applets, …). */
  readonly instrument: string;
  /** The part of record this correlate addresses. */
  readonly target: string;
  readonly role: EfficacyRole;
  readonly tier: RoleTier;
  readonly credibility: CredibilityTier;
  /** Assessors read via a modality; stimulators/inhibitors deliver. */
  readonly via: CorrelateVia;
  /** The stated finding, in one sentence. */
  readonly observedEffect: string;
  /** The citations of record (the citation law binds correlates too). */
  readonly citations?: readonly { source: string; work: string; locator: string }[];
  /** Open scientific debates — the credibility law holds flagged records at
      "standard-scientific" until adjudicated. */
  readonly flagged?: readonly string[];
}

/** The role's verb — an exhaustive switch (the assert-never law, armed). */
export function roleVerb(role: EfficacyRole): string {
  switch (role) {
    case "stimulator":
      return "stimulates";
    case "assessor":
      return "assesses";
    case "inhibitor":
      return "inhibits";
    default: {
      const _exhaustive: never = role;
      return _exhaustive;
    }
  }
}
