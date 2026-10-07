// knowledge/modality.ts — F1: THE MODALITY VOCABULARY OF RECORD (roadmap 027
// Phase F). The CEO's deferred enum, landed: the closed set of ways an
// instrument or intervention can touch a part or network of the brain.
//
// THE VOCABULARY LAW (C4, CEO correction "we don't do strings for special
// keywords"): a closed const-map + derived union + guard — never loose strings.
//
// THE ASSERT-NEVER LAW (brief 015 §3.3, now lit): any switch over the
// vocabulary must be exhaustive — adding a kind turns on every switch by
// compiler force.

/** The modality kinds of record (the CEO's list, closed). */
export const MODALITY_KINDS = {
  measure: "observational — read the part's structure or activity",
  stimulate: "raise activity above baseline (excitatory intervention)",
  inhibit: "lower activity below baseline (inhibitory intervention)",
  increase: "up-shift an ongoing process (tonic amplification)",
  decrease: "down-shift an ongoing process (tonic attenuation)",
  production: "the part manufactures or releases a substance",
  flow: "the part conducts or gates a signal stream",
} as const;

export type ModalityKind = keyof typeof MODALITY_KINDS;

export const MODALITY_KIND_VALUES: readonly ModalityKind[] =
  Object.keys(MODALITY_KINDS) as readonly ModalityKind[];

export function isModality(x: unknown): x is ModalityKind {
  return typeof x === "string" && x in MODALITY_KINDS;
}

/** The polarity of record — the exhaustive switch the vocabulary lights up.
    Adding a kind without extending this switch is a COMPILE error
    (the assertNever law, brief 015 §3.3, finally armed). */
export type ModalityPolarity = "observational" | "excitatory" | "inhibitory" | "modulatory";

export function modalityPolarity(kind: ModalityKind): ModalityPolarity {
  switch (kind) {
    case "measure":
      return "observational";
    case "stimulate":
    case "increase":
    case "production":
    case "flow":
      return "excitatory";
    case "inhibit":
    case "decrease":
      return "inhibitory";
    default: {
      // the assertNever law: an unhandled kind fails the build, not the brain
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

/** A modality assertion of record: one kind touching one target, cited. */
export interface ModalityProfile {
  /** The target's address of record (region row, structure id, or network id
      prefixed "network-"). */
  readonly target: string;
  readonly kind: ModalityKind;
  /** What the modality does or would do, in one sentence. */
  readonly effect: string;
  /** The mechanism or basis (transmitter system, stimulation site, signal). */
  readonly basis: string;
  /** Inline-source convention (as C3): the held source, stated in place. */
  readonly citations: readonly { source: string; work: string; locator: string }[];
  /** The species law: whose evidence labels the assertion. */
  readonly species: "human" | "rodent" | "comparative" | "human+rodent";
}

/** Network targets are keyed "network-<key>" — a separate address space from
    the part universe (networks hold part CLASSES, they are not parts). */
export function isNetworkTarget(target: string): boolean {
  return target.startsWith("network-");
}
