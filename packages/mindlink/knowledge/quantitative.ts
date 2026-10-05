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

// THE VOCABULARY LAW (shared/enums.ts style): closed const-map vocabularies +
// derived unions + guards — special keywords are never bare string unions.

export const SEX = {
  male: "male sample",
  female: "female sample",
  combined: "both sexes, or the source does not sex-split",
} as const;

export type Sex = keyof typeof SEX;

export const SEX_VALUES: readonly Sex[] = Object.keys(SEX) as readonly Sex[];

export function isSex(x: unknown): x is Sex {
  return typeof x === "string" && x in SEX;
}

export const SPECIES = {
  human: "human data",
  rodent: "rodent (animal-model) data",
  comparative: "comparative mammalian data",
} as const;

export type Species = keyof typeof SPECIES;

export const SPECIES_VALUES: readonly Species[] = Object.keys(SPECIES) as readonly Species[];

export function isSpecies(x: unknown): x is Species {
  return typeof x === "string" && x in SPECIES;
}

export const OSCILLATION_BANDS = {
  delta: "slow-wave band",
  theta: "hippocampal/limbic theta band",
  alpha: "conventional human-EEG alpha band",
  beta: "beta band",
  gamma: "gamma band (GABA_A-kinetic)",
  fast: "fast/ripple band",
  ultrafast: "ultra-fast band",
  hfo: "high-frequency oscillations",
} as const;

export type OscillationBand = keyof typeof OSCILLATION_BANDS;

export const OSCILLATION_BAND_VALUES: readonly OscillationBand[] =
  Object.keys(OSCILLATION_BANDS) as readonly OscillationBand[];

export function isOscillationBand(x: unknown): x is OscillationBand {
  return typeof x === "string" && x in OSCILLATION_BANDS;
}

export interface QuantitativeValue {
  readonly value: number;
  readonly unit: string;
  /** Dispersion of the sample, e.g. SD or range — in the same unit. */
  readonly dispersion?: { readonly kind: "sd" | "range" | "ci95"; readonly value: number };
  readonly sex: Sex;
  /** Age window in years, e.g. [20, 30]. Omitted = lifespan average. */
  readonly ageRange?: readonly [number, number];
  /** Species the measurement was made in (the species law: animal-model
      values are labeled; omitted = the source states human/general). */
  readonly species?: Species;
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
  /** Dominant oscillation bands observed in/over this structure. The band
      window is the source's statement; peakHz only where an observed peak is
      stated. The citation law binds bands: every item cites its source. */
  readonly oscillations?: readonly {
    readonly band: OscillationBand;
    readonly bandHz: readonly [number, number];
    readonly peakHz?: number;
    readonly species?: Species;
    readonly citations: readonly Citation[];
  }[];
}

export interface Neurochemistry {
  /** Principal neurotransmitter of the projection neurons, e.g. "glutamate".
      THE INLINE-SOURCE CONVENTION: string chemistry fields carry their source
      pointer inline (work + locator) — a chemistry claim without a pointer
      does not ship. */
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
