// packages/mindlink/regions.ts — the hand-authored layer of MindLink:
// curated DESCRIPTIONS, CONNECTIVITY and QUANTITATIVE records for named
// regions. Everything here is cited; entries absent from this file are
// *pending authorship* (descriptions.ts PENDING law) — never fabricated.
import { InsularCortexLInstance } from "./regions.generated.ts";
import { SOURCES } from "./sources.ts";
import type { DescriptionSet } from "./descriptions.ts";
import type { RegionInstance } from "./core.ts";
import type { QuantitativeProfile } from "./quantitative.ts";
import type { Connection, Connectome } from "./connectivity.ts";
import { connectomeOf } from "./connectivity.ts";

export interface RegionRecord {
  /** The lateralized instance this record describes. */
  readonly instance: RegionInstance;
  readonly descriptions?: DescriptionSet;
  readonly quantitative?: QuantitativeProfile;
  readonly connectome?: Connectome;
}

// ── Insula — fully authored exemplar (the schema's proof of shape) ──
const insulaInstance = InsularCortexLInstance;

const insulaRecord: RegionRecord = {
  instance: insulaInstance,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The insula is a pyramidal hidden lobe folded deep within the lateral (Sylvian) fissure, capped by the frontal, parietal and temporal opercula. Its surface divides into an anterior part — three short gyri — and a posterior part with two long gyri, separated by the central sulcus of the insula, and ringed by the circular sulcus, which separates it from the opercula. Cytoarchitectonically it is agranular/dysgranular Allocortex-adjacent: a three-to-five-layer cortex unlike the six-layer neocortex of the lobes.",
      citations: [{ ...SOURCES.maiAtlas, locator: "pp. 188–195" }, { ...SOURCES.nolte, locator: "ch. 34" }],
    },
    functional: {
      kind: "functional",
      text: "Interoceptive cortex: the insula maps the body's internal state — pain, temperature, visceral sensation, taste — integrating it with emotion and salience assignment. Anterior insula couples interoception with executive control and awareness; posterior insula carries primary interosensory representation. It is a hub of the salience network, toggling between the default-mode and central-executive networks.",
      citations: [
        { source: "Craig", work: "How Do You Feel? An Interoceptive Moment with Your Neurobiological Self, Princeton, 2015", locator: "ch. 2–8", kind: "textbook" },
        { source: "Menon & Uddin", work: "Saliency, switching, attention and control: a network model of insula function, Brain Struct Funct 2010", locator: "214:655–667", kind: "paper" },
      ],
    },
  },
  quantitative: {
    morphometrics: {
      volumeCm3: [{ value: 16.3, unit: "cm³", sex: "combined", citation: { source: "Pakkenberg & Gundersen", work: "Neocortical neuron number in humans, J Comp Neurol 1997", locator: "Table 3", kind: "paper" }, n: 11 }],
    },
  },
};

// ── the registry ──
const records = new Map<string, RegionRecord>([["ins-l", insulaRecord]]);

export function recordFor(instanceId: string): RegionRecord | undefined {
  return records.get(instanceId);
}
export const authoredRecords: readonly string[] = [...records.keys()];
