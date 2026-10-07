// knowledge/psychometrics.ts — F3: THE PSYCHOMETRICS-VALIDITY SCAFFOLD
// (roadmap 027 Phase F). The vocabulary and seam that Phase G's instruments
// and batteries will populate, typed NOW so the product phase lands on law,
// not strings.
//
// THE SOURCE OF RECORD: Furr & Bacharach, "Psychometrics: An Introduction"
// (2014, 628 p — held in resources/, file-health verified). The validity and
// reliability kinds below are the standard taxonomy the book teaches.
//
// THE SEAM LAW: an InstrumentProfile is TYPED here (address, modality,
// validity claims, reliability claims) but no instruments are authored —
// that is Phase G, on the CEO's trigger. The scaffold refuses nothing and
// invents nothing.

/** Validity kinds of record (Furr & Bacharach's taxonomy, closed). */
export const VALIDITY_KINDS = {
  content: "does the instrument cover the domain's content?",
  construct: "does it measure the theoretical construct it names?",
  criterion: "does it predict the criterion outcome?",
  convergent: "does it agree with instruments of the same construct?",
  discriminant: "does it diverge from instruments of different constructs?",
  ecological: "does it hold in real-world settings?",
} as const;

export type ValidityKind = keyof typeof VALIDITY_KINDS;

export const VALIDITY_KIND_VALUES: readonly ValidityKind[] =
  Object.keys(VALIDITY_KINDS) as readonly ValidityKind[];

export function isValidityKind(x: unknown): x is ValidityKind {
  return typeof x === "string" && x in VALIDITY_KINDS;
}

/** Reliability kinds of record (Furr & Bacharach, closed). */
export const RELIABILITY_KINDS = {
  "test-retest": "stability across time",
  "inter-rater": "agreement across scorers",
  "internal-consistency": "coherence across items (alpha/omega)",
  "parallel-forms": "equivalence across forms",
} as const;

export type ReliabilityKind = keyof typeof RELIABILITY_KINDS;

export const RELIABILITY_KIND_VALUES: readonly ReliabilityKind[] =
  Object.keys(RELIABILITY_KINDS) as readonly ReliabilityKind[];

export function isReliabilityKind(x: unknown): x is ReliabilityKind {
  return typeof x === "string" && x in RELIABILITY_KINDS;
}

/** A validity or reliability CLAIM an instrument will declare (Phase G):
    the kind plus the evidence that backs it — never a bare adjective. */
export interface PsychometricClaim {
  readonly kind: ValidityKind | ReliabilityKind;
  /** The evidence of record for this claim (study, coefficient, sample). */
  readonly evidence: string;
  readonly citations: readonly { source: string; work: string; locator: string }[];
}

/** THE INSTRUMENT SEAM (Phase G populates): one instrument of the battery —
    typed to brain addresses and modalities, governed by the claims above. */
export interface InstrumentProfile {
  readonly id: string;
  readonly name: string;
  /** The brain parts this instrument engages (EntityAddresses of record). */
  readonly targets: readonly string[];
  /** The modality kinds it exercises (the F1 vocabulary — guard-checked). */
  readonly modalities: readonly import("./modality.ts").ModalityKind[];
  /** The psychometric claims of record (kind + evidence, per Furr). */
  readonly claims: readonly PsychometricClaim[];
}

/** The vocabulary law, exercised on the psychometric side too: any switch
    over claim kinds must be exhaustive — this discriminator is the switch
    Phase G's scoring engine will own. */
export function claimDomain(kind: ValidityKind | ReliabilityKind): "validity" | "reliability" {
  switch (kind) {
    case "content":
    case "construct":
    case "criterion":
    case "convergent":
    case "discriminant":
    case "ecological":
      return "validity";
    case "test-retest":
    case "inter-rater":
    case "internal-consistency":
    case "parallel-forms":
      return "reliability";
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

/** The Furr citation of record, prebuilt for the scaffold's consumers. */
export const FURR_CITE = {
  source: "Furr & Bacharach",
  work: "Psychometrics: An Introduction, 2014 (held, resources/)",
  locator: "validity and reliability taxonomies",
} as const;
