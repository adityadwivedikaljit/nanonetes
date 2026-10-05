import type { Citation } from "./descriptions.ts";
// packages/mindlink/quantitative.ts — the quantitative layer of MindLink.
//
// Numbers of record per entity: morphometry (volumes, masses, sizes — across
// age and sex), electrophysiology (firing rates, oscillations), and
// neurochemistry (neurotransmitters, receptor densities).
//
// THE EVIDENCE LAW: every value carries its citation, its n, and its sex /
// age conditioning. An unconditioned number ("the hippocampus is 4 cm") is
// not knowledge — it is a rumor with a decimal point.

export type { Citation } from "./descriptions.ts";

export type Sex = "male" | "female" | "combined";

export interface QuantitativeValue {
  readonly value: number;
  readonly unit: string;
  /** Dispersion of the sample, e.g. SD or range — in the same unit. */
  readonly dispersion?: { readonly kind: "sd" | "range" | "ci95"; readonly value: number };
  readonly sex: Sex;
  /** Age window in years, e.g. [20, 30]. Omitted = lifespan average. */
  readonly ageRange?: readonly [number, number];
  readonly citation: Citation;
  readonly n: number;
}

export interface Morphometrics {
  /** In vivo or post-mortem volume, cm³ (per condition). */
  readonly volumeCm3?: readonly QuantitativeValue[];
  /** Mass, g (post-mortem fresh weight, per condition). */
  readonly massG?: readonly QuantitativeValue[];
  /** Linear extent, mm (anteroposterior / mediolateral / superoinferior). */
  readonly extentMm?: readonly QuantitativeValue[];
  /** Cortical thickness, mm (for gray-matter structures). */
  readonly thicknessMm?: readonly QuantitativeValue[];
  /** Surface area, cm². */
  readonly surfaceAreaCm2?: readonly QuantitativeValue[];
  /** Neuron count, millions. */
  readonly neuronCountMillions?: readonly QuantitativeValue[];
}

export interface Electrophysiology {
  /** Intrinsic firing rate, Hz (mean ± condition). */
  readonly firingRateHz?: readonly QuantitativeValue[];
  /** Resting membrane potential, mV. */
  readonly restingPotentialMv?: readonly QuantitativeValue[];
  /** Dominant oscillation bands observed in/over this structure. */
  readonly oscillations?: readonly { readonly band: "delta" | "theta" | "alpha" | "beta" | "gamma" | "hfo"; readonly peakHz: number }[];
}

export interface Neurochemistry {
  /** Principal neurotransmitter of the projection neurons, e.g. "glutamate". */
  readonly principalTransmitter?: string;
  /** Notable neuromodulatory inputs, e.g. ["dopamine (VTA/SNc)", "norepinephrine (LC)"]. */
  readonly modulators?: readonly string[];
  /** Receptor families with quantified density where known. */
  readonly receptorDensities?: readonly {
    readonly receptor: string;
    readonly density: QuantitativeValue;
  }[];
}

/** The full quantitative record carried by an entity. Optional everywhere:
    an entity with an empty record is *unmeasured*, never mis-measured. */
export interface QuantitativeProfile {
  readonly morphometrics?: Morphometrics;
  readonly electrophysiology?: Electrophysiology;
  readonly neurochemistry?: Neurochemistry;
}
