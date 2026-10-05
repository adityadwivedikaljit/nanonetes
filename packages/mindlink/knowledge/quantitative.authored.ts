// packages/mindlink/quantitative.authored.ts — the morphometrics of
// record . Every value is EXTRACTED from a held full
// text (resources/extraction-quantitative/ is the extraction of record) and
// carries the evidence law's full conditioning: unit, dispersion where the
// source gives one, sex, age window where stated, n, citation.
//
// THE n CONVENTION: `n: 0` means "sample size not stated in the source
// passage" — an honest zero is loud; the C1 battery asserts every n === 0
// value marks it in its locator. Values are never invented to fill the field.
// A computed value (e.g. a midpoint of a stated range) says so in its locator.
//
// ADDRESSING LAW: records address the 109 region rows, the 919 structures, or
// the root aggregate itself ("brain" — the no-orphan law terminates at Brain).
import type { QuantitativeProfile, QuantitativeValue, Sex } from "./quantitative.ts";
import type { Citation } from "./descriptions.ts";
import { SOURCES } from "./sources.ts";
import { REGION_INSTANCES } from "../regions/generated.ts";
import { bindKnowledge, type StructureClassType } from "../core/mod.ts";
import * as Structures from "../structures.generated.ts";

export interface QuantRecord {
  /** Id of record: a region row, a structure id, or the "brain" root. */
  readonly id: string;
  readonly profile: QuantitativeProfile;
}

const duv = (t: string) => ({ ...SOURCES.duvernoy, locator: t } as Citation);
const felten = (t: string) => ({ ...SOURCES.brainAtlas, locator: t } as Citation);
const pausC = (t: string) => ({ ...SOURCES.paus, locator: t } as Citation);
const buzsaki = (t: string) =>
  ({ source: "György Buzsáki", work: "Rhythms of the Brain, Oxford University Press (held full text: resources/)", locator: t, kind: "textbook" } as Citation);

const NS = "n not stated";
const age = (from: number, to: number): readonly [number, number] => [from, to];
const combined = "combined" as Sex;

export const quantitativeRecords: readonly QuantRecord[] = [
  {
    id: "brain",
    profile: {
      morphometrics: {
        massG: [{
          value: 1350, unit: "g", dispersion: { kind: "range", value: 100 }, sex: combined, n: 0,
          citation: felten(`adult brain "weighs between 1250 and 1450 g" (Part I, Overview, PDF p. 18); value is the computed midpoint of the stated range; ${NS}`),
        }],
        volumeCm3: [
          {
            value: 1400, unit: "cm3", sex: combined, n: 0,
            citation: felten(`adult brain "occupies ∼1400 cc" (Part I, Overview, PDF p. 18); approx.; ${NS}`),
          },
          {
            value: 1300, unit: "cm3", sex: combined, n: 0,
            citation: pausC(`"1,300 cm3 of tissue, 100 billion neurons, and 176,000 km of axons" (PDF p. 5); approx.; ${NS}`),
          },
        ],
        neuronCountMillions: [{
          value: 100000, unit: "millions", sex: combined, n: 0,
          citation: pausC(`"100 billion neurons" (PDF p. 5); ${NS}`),
        }],
      },
      electrophysiology: {
        // THE BAND TAXONOMY OF RECORD (Buzsáki, PDF pp. 129–131): the classic
        // five (delta/theta/alpha/beta/gamma) "evenly and arbitrarily drawn",
        // plus the ln-integer classification of the fast and ultra-fast classes.
        oscillations: [
          { band: "delta", bandHz: [1.5, 4], species: "comparative", citations: [buzsaki("PDF p. 131, the classification figure (1.5–4 Hz); the conventional border 0.5–4 Hz is 'arbitrarily drawn' — PDF p. 129")] },
          { band: "theta", bandHz: [4, 10], species: "comparative", citations: [buzsaki("PDF pp. 129–131: conventional theta 4–8 Hz, rodent hippocampal theta 4–10 Hz; 'borders ... arbitrarily drawn'")] },
          { band: "alpha", bandHz: [8, 12], species: "human", citations: [buzsaki("PDF p. 129: alpha 8–12 Hz, the conventional human-EEG band")] },
          { band: "beta", bandHz: [10, 30], species: "comparative", citations: [buzsaki("PDF p. 131: beta 10–30 Hz in the classification figure")] },
          { band: "gamma", bandHz: [30, 80], species: "comparative", citations: [buzsaki("PDF pp. 130–131: gamma 30–80 Hz in the rat hippocampus and the classification figure; frequency tied to GABA_A kinetics (p. 92)")] },
          { band: "fast", bandHz: [80, 200], species: "rodent", citations: [buzsaki("PDF p. 130–131: fast oscillation 140–200 Hz in the rat hippocampus; 80–200 Hz class in the figure")] },
          { band: "ultrafast", bandHz: [200, 600], species: "rodent", citations: [buzsaki("PDF p. 131: 200–600 Hz, the ultra-fast class")] },
        ],
      },
    },
  },
  {
    id: "hi-l",
    profile: {
      electrophysiology: {
        oscillations: [
          { band: "theta", bandHz: [4, 10], species: "rodent", citations: [buzsaki("PDF p. 36: hippocampal 'theta' oscillation (4–10 hertz in rodents)"), buzsaki("PDF p. 130: theta (4–10 hertz) in the rat, independently generated with gamma and the fast oscillation")] },
          { band: "gamma", bandHz: [30, 80], species: "rodent", citations: [buzsaki("PDF p. 130: gamma (30–80 hertz) rhythm of the rat hippocampus")] },
          { band: "fast", bandHz: [140, 200], species: "rodent", citations: [buzsaki("PDF p. 130: a fast oscillation (140–200 hertz) of the rat hippocampus — the ripple band")] },
        ],
      },
      neurochemistry: {
        principalTransmitter: "glutamate — 'glutamate is the main excitatory neurotransmitter in the brain', the transmitter of the NMDA-dependent long-term potentiation the hippocampus is the classic substrate of (Cambridge Textbook of Neuroscience for Psychiatrists, PDF p. 46)",
        modulators: [
          "acetylcholine, medial septal cholinergic input — permissive for the theta oscillator (Buzsáki, PDF p. 326)",
          "GABA — GABA_A receptor kinetics set the gamma frequency of hippocampal interneuron networks (Buzsáki, PDF p. 92)",
        ],
      },
    },
  },
  {
    id: "vta",
    profile: {
      neurochemistry: {
        principalTransmitter: "dopamine — the VTA dopamine systems of the SEEKING circuitry (Panksepp, Affective Neuroscience, PDF pp. 268, 389; comparative mammalian)",
        modulators: [
          "GABA and glutamate populations are also present in the VTA (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148)",
          "endogenous opioids modulate VTA dopamine — opiate inhibition of dopamine (Panksepp, PDF p. 280)",
        ],
      },
    },
  },
  {
    id: "lc",
    profile: {
      neurochemistry: {
        principalTransmitter: "norepinephrine — the locus coeruleus, 'the large norepinephrine cell group' of the brainstem, central to arousal (Panksepp, Affective Neuroscience, PDF p. 148; comparative mammalian); 'locus coeruleus (LC): noradrenaline' (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148)",
      },
    },
  },
  {
    id: "dr",
    profile: {
      neurochemistry: {
        principalTransmitter: "serotonin — 'raphe nucleus (RN): serotonin' (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148; comparative mammalian)",
      },
    },
  },
  {
    id: "tmc",
    profile: {
      neurochemistry: {
        principalTransmitter: "histamine — 'tuberomammillary nucleus (TMN): histamine' (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148; comparative mammalian)",
      },
    },
  },
  {
    id: "pi-2",
    profile: {
      neurochemistry: {
        principalTransmitter: "melatonin — 'pineal gland: melatonin' (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148; comparative mammalian)",
      },
    },
  },
  {
    id: "ms",
    profile: {
      neurochemistry: {
        principalTransmitter: "acetylcholine — the medial septum within the basal forebrain's cholinergic system: 'basal forebrain (BF): gamma-aminobutyric acid (GABA), acetylcholine, glutamate' (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148)",
        modulators: [
          "the cholinergic medial septum is the classical candidate pacemaker of hippocampal theta (Buzsáki, Rhythms of the Brain, PDF p. 326)",
        ],
      },
    },
  },
  {
    id: "sn-l",
    profile: {
      neurochemistry: {
        principalTransmitter: "dopamine — substantia nigra pars compacta dopamine neurons (tyrosine hydroxylase = the dopamine-synthesizing enzyme), part of the mesocorticolimbic dopamine system (Cambridge Textbook of Neuroscience for Psychiatrists, PDF p. 165: 'SNc, substantia nigra pars compacta; TH, tyrosine hydroxylase (dopamine synthetase)'; comparative — the sex-difference table is rodent)",
      },
    },
  },
  {
    id: "ba9-l",
    profile: {
      neurochemistry: {
        principalTransmitter: "glutamate — cortical pyramidal projection neurons are glutamatergic; 'glutamate is the principal excitatory amino acid transmitter' (Uysal, Functional Neuroanatomy and Clinical Neuroscience, PDF p. 57) and 'glutamate is the main excitatory neurotransmitter' (Cambridge Textbook of Neuroscience for Psychiatrists, PDF p. 46)",
        modulators: [
          "mesocortical dopaminergic innervation of prefrontal cortex (Cambridge Textbook of Neuroscience for Psychiatrists, PDF p. 165: 'Mesocortical dopaminergic')",
        ],
      },
    },
  },
  {
    id: "amg-l",
    profile: {
      neurochemistry: {
        principalTransmitter: "glutamate — 'glutamate is the principal excitatory amino acid transmitter' (Uysal, PDF p. 57); 'glutamate is the main excitatory neurotransmitter' (Cambridge Textbook of Neuroscience for Psychiatrists, PDF p. 46)",
        modulators: [
          "estrogen receptors are found in the adult amygdala (Basic Neurochemistry 6th ed., NCBI Bookshelf NBK27965, 'Intracellular Steroid Receptors', McEwen)",
        ],
      },
    },
  },
  {
    id: "spinal",
    profile: {
      morphometrics: {
        extentMm: [{
          value: 500, unit: "mm", sex: combined, n: 0,
          citation: felten(`adult spinal cord "is approximately 50 cm long" (Part I, Overview, PDF p. 18); approx.; ${NS}`),
        }],
        volumeCm3: [{
          value: 150, unit: "cm3", sex: combined, n: 0,
          citation: felten(`spinal cord "occupies ∼150 cc" (Part I, Overview, PDF p. 18); approx.; ${NS}`),
        }],
      },
    },
  },
  {
    id: "ac-2",
    profile: {
      morphometrics: {
        extentMm: [
          {
            value: 26.9, unit: "mm", dispersion: { kind: "sd", value: 1.3 }, sex: combined, ageRange: age(10, 89), n: 272,
            citation: duv("Table 1.2B and text, PDF pp. 56–59: Talairach's AC-PC line on mid-sagittal T2-MRI ranges 22.7–30.1 mm (mean 26.9, SD 1.3); 272 normal adults, 17 male + 17 female per decade (decades 2–9); length stable with age"),
          },
          {
            value: 27.2, unit: "mm", dispersion: { kind: "sd", value: 1.3 }, sex: "male", ageRange: age(10, 89), n: 136,
            citation: duv("Table 1.2B, PDF p. 59: Talairach's AC-PC line, men mean 27.2 (SD 1.3), slightly larger than women (p < 0.001); half of the n = 272 series"),
          },
          {
            value: 26.5, unit: "mm", dispersion: { kind: "sd", value: 1.2 }, sex: "female", ageRange: age(10, 89), n: 136,
            citation: duv("Table 1.2B, PDF p. 59: Talairach's AC-PC line, women mean 26.5 (SD 1.2); half of the n = 272 series"),
          },
          {
            value: 26.2, unit: "mm", dispersion: { kind: "sd", value: 1.3 }, sex: combined, ageRange: age(10, 89), n: 272,
            citation: duv("text, PDF p. 57: Schaltenbrand's line (mid-AC to mid-PC) ranges 22.0–30.0 mm on MRI, mean 26.2 (SD 1.3), consistently shorter than Talairach's by ~0.7 mm; stable with age"),
          },
          {
            value: 25.07, unit: "mm", dispersion: { kind: "sd", value: 1.54 }, sex: combined, n: 55,
            citation: duv("text, PDF p. 56: Talairach's own measurements in 55 brains — range 20.5–28.5 mm, modal length 25 mm, mean 25.07 (SD 1.54) — correlated with the MRI series"),
          },
        ],
      },
    },
  },
  {
    id: "pc",
    profile: {
      morphometrics: {
        extentMm: [
          {
            value: 49.5, unit: "mm", dispersion: { kind: "sd", value: 3.1 }, sex: "male", ageRange: age(10, 89), n: 136,
            citation: duv("text, PDF p. 57: Tamraz's PC–Obex line larger in men (mean 49.5, SD 3.1; series range 40.9–58.8); shortens very slightly with age (0.26 mm per decade, p = 0.001); half of the n = 272 series"),
          },
          {
            value: 47.7, unit: "mm", dispersion: { kind: "sd", value: 2.5 }, sex: "female", ageRange: age(10, 89), n: 136,
            citation: duv("text, PDF p. 57: Tamraz's PC–Obex line in women (mean 47.7, SD 2.5); shortens very slightly with age (0.26 mm per decade); half of the n = 272 series"),
          },
        ],
      },
    },
  },
];

// ── addressing: instances (109) + structures (919) + the "brain" root ──
const ROOT_ID = "brain";
const instanceById = new Map(REGION_INSTANCES.map((r) => [r.id, r]));
const structureById = new Map<string, StructureClassType>();
for (const C of Object.values(Structures)) {
  if (typeof C !== "function") continue;
  const cls = C as StructureClassType;
  structureById.set(new cls().id, cls);
}

const registry = new Map<string, QuantitativeProfile>();
for (const r of quantitativeRecords) {
  const addressable = r.id === ROOT_ID || instanceById.has(r.id) || structureById.has(r.id);
  if (!addressable) throw new Error(`quantitative record ${r.id}: id does not resolve to an entity of record (no-orphan law)`);
  registry.set(r.id, r.profile);
  const instance = instanceById.get(r.id);
  if (instance) bindKnowledge(instance, r.profile);
  else if (r.id !== ROOT_ID) bindKnowledge(structureById.get(r.id)!, r.profile);
}

/** The quantitative profile of record for an id, if authored. */
export function quantitativeFor(id: string): QuantitativeProfile | undefined {
  return registry.get(id);
}

/** Ids of record carrying an authored quantitative profile. */
export const authoredQuantIds: readonly string[] = [...registry.keys()];

/** Every authored value across the registry — for the evidence-law battery. */
export function allQuantitativeValues(): readonly QuantitativeValue[] {
  const out: QuantitativeValue[] = [];
  for (const p of registry.values()) {
    const m = p.morphometrics;
    if (!m) continue;
    for (const list of [m.volumeCm3, m.massG, m.extentMm, m.thicknessMm, m.surfaceAreaCm2, m.neuronCountMillions]) {
      if (list) out.push(...list);
    }
  }
  return out;
}

/** Every authored oscillation band — for the C2 evidence-law battery. */
export function allOscillationBands(): readonly NonNullable<
  import("./quantitative.ts").Electrophysiology["oscillations"]
>[number][] {
  const out: NonNullable<import("./quantitative.ts").Electrophysiology["oscillations"]>[number][] = [];
  for (const p of registry.values()) {
    if (p.electrophysiology?.oscillations) out.push(...p.electrophysiology.oscillations);
  }
  return out;
}
