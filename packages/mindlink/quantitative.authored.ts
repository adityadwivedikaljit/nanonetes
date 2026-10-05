// packages/mindlink/quantitative.authored.ts — Wave C1: the morphometrics of
// record (roadmap 027 Phase C). Every value is EXTRACTED from a held full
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
import { REGION_INSTANCES } from "./regions.generated.ts";
import { bindKnowledge, type StructureClassType } from "./core.ts";
import * as Structures from "./structures.generated.ts";

export interface QuantRecord {
  /** Id of record: a region row, a structure id, or the "brain" root. */
  readonly id: string;
  readonly profile: QuantitativeProfile;
}

const duv = (t: string) => ({ ...SOURCES.duvernoy, locator: t } as Citation);
const felten = (t: string) => ({ ...SOURCES.brainAtlas, locator: t } as Citation);
const pausC = (t: string) => ({ ...SOURCES.paus, locator: t } as Citation);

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
