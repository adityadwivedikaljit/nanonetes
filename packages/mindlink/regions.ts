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
import {
  InsularCortexLInstance,
  SuperiorFrontalGyrusLInstance,
  MiddleFrontalGyrusLInstance,
  PrecentralGyrusLInstance,
  PostcentralGyrusLInstance,
  SuperiorTemporalGyrusLInstance,
  InferiorTemporalGyrusLInstance,
  PrecuneusMInstance,
} from "./regions.generated.ts";
import { SOURCES, maiLocator } from "./sources.ts";
export { maiLocator };
import type { DescriptionSet } from "./descriptions.ts";
import type { RegionInstance } from "./core.ts";
import type { QuantitativeProfile } from "./quantitative.ts";
import type { Connectome } from "./connectivity.ts";

export interface RegionRecord {
  /** The lateralized instance this record describes. */
  readonly instance: RegionInstance;
  readonly descriptions?: DescriptionSet;
  readonly quantitative?: QuantitativeProfile;
  readonly connectome?: Connectome;
}

// ── Insula — fully authored exemplar (the schema's proof of shape) ──
const insulaRecord: RegionRecord = {
  instance: InsularCortexLInstance,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The insula is a pyramidal hidden lobe folded deep within the lateral (Sylvian) fissure, capped by the frontal, parietal and temporal opercula. Its surface divides into an anterior part — three short gyri — and a posterior part with two long gyri, separated by the central sulcus of the insula, and ringed by the circular sulcus, which separates it from the opercula. Cytoarchitectonically it is agranular/dysgranular allocortex-adjacent: a three-to-five-layer cortex unlike the six-layer neocortex of the lobes.",
      citations: [
        { ...SOURCES.maiAtlas, locator: maiLocator("y −43.7…+1.4 mm", 19, "Ins") },
        { ...SOURCES.nolte, locator: "ch. 34" },
      ],
    },
    functional: {
      kind: "functional",
      text: "Interoceptive cortex: the insula maps the body's internal state — pain, temperature, visceral sensation, taste — integrating it with emotion and salience assignment. Anterior insula couples interoception with executive control and awareness; posterior insula carries primary interosensory representation. It is a hub of the salience network, toggling between the default-mode and central-executive networks.",
      citations: [
        { source: "Craig", work: "How Do You Feel? An Interoceptive Moment with Your Neurobiological Self, Princeton, 2015", locator: "ch. 2–8", kind: "textbook" },
        { source: "Menon & Uddin", work: "Saliency, switching, attention and control: a network model of insula function, Brain Struct Funct 2010", locator: "214:655–667 · PMC2899886 (full text held)", kind: "paper" },
      ],
    },
  },
};

// ── Wave A, batch 1 (2026-10-05): seven cortical regions, dual descriptions.
// Mai anchors machine-verified against the extracted atlas (extraction-mai/);
// paper claims verified sentence-level against the held full texts.

const superiorFrontalRecord: RegionRecord = {
  instance: SuperiorFrontalGyrusLInstance,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The largest and most medial of the three longitudinal frontal convolutions. Laterally it runs from the frontopolar region back to the precentral sulcus, bounded below by the superior frontal sulcus (with its accessory parts); medially it is continuous with its medial part around the superior margin of the hemisphere. Its rostral two-thirds are heteromodal association cortex; its most posterior dorsal bend approaches the supplementary motor and frontal-eye-field region.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −19.7…+63.5 mm", 47, "SFG/SFGL/SFGM") }],
    },
    functional: {
      kind: "functional",
      text: "Rostral (prefrontal) territory: working memory, task-set maintenance and executive control — the dorsolateral prefrontal band. The caudal-dorsal portion participates in oculomotor control (frontal eye field) and in the frontoparietal control network identified by intrinsic connectivity, which bridges external-attention and default-mode systems.",
      citations: [
        { ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" },
        { ...SOURCES.yeo2011, locator: "frontoparietal control network among the seven intrinsic networks" },
      ],
    },
  },
};

const middleFrontalRecord: RegionRecord = {
  instance: MiddleFrontalGyrusLInstance,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The middle frontal gyrus stretches between the superior and inferior frontal sulci along the dorsolateral convexity, from the frontal pole nearly to the precentral sulcus. Its posterior bank houses area 8 (frontal eye field); its mid-rostral expanse corresponds to the granular dorsolateral prefrontal areas (9/46 in the Brodmann-derived nomenclature) that thicken toward the pole.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −9.7…+63.5 mm", 39, "MFG") }],
    },
    functional: {
      kind: "functional",
      text: "Core dorsolateral prefrontal cortex: the active-maintenance and manipulation store of working memory, top-down attentional selection, and decision forming. Its posterior margin executes voluntary saccades through the frontal eye field. Damage here impairs executive control rather than sensory capacity.",
      citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }],
    },
  },
};

const precentralRecord: RegionRecord = {
  instance: PrecentralGyrusLInstance,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The precentral gyrus runs parallel to and immediately in front of the central sulcus, from the medial surface (continuous with the paracentral lobule) down toward the Sylvian fissure, bordered behind by the central sulcus and before by the precentral sulcus. Its layer V contains the giant Betz pyramidal cells; together with the posterior bank of the precentral sulcus it forms the primary motor area (Brodmann area 4), anterior to area 6.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −35.1…+10.1 mm", 37, "PrG") }],
    },
    functional: {
      kind: "functional",
      text: "Primary motor cortex: the final somatotopically organized cortical stage for voluntary movement execution, projecting through the corticospinal tract. Intrinsic-connectivity parcellations place it at the core of the somatomotor network; stimulation evokes focal movements ordered as the motor homunculus. Lesion produces contralateral paresis of the represented body part.",
      citations: [
        { ...SOURCES.gazzaniga, locator: "ch. 8, Action" },
        { ...SOURCES.yeo2011, locator: "somatomotor network (fcMRI topography within motor and somatosensory cortex)" },
      ],
    },
  },
};

const postcentralRecord: RegionRecord = {
  instance: PostcentralGyrusLInstance,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The postcentral gyrus lies immediately behind the central sulcus, bounded behind by the postcentral sulcus and continuous medially with the paracentral lobule. Cytologically it is primary somatosensory cortex — Brodmann areas 3, 1 and 2, with the granular layer IV (internal granular layer) densely developed.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −50.7…−8.4 mm", 29, "PoG") }],
    },
    functional: {
      kind: "functional",
      text: "Primary somatosensory cortex (S1): the first cortical map of touch, pressure, limb position and fine vibration, arranged somatotopically as the sensory homunculus. It grounds tactile discrimination and feeds the parietal association cortex for spatial body sense; its intrinsic connectivity forms the sensory half of the somatomotor network.",
      citations: [
        { ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" },
        { ...SOURCES.yeo2011, locator: "somatomotor network (fcMRI topography within motor and somatosensory cortex)" },
      ],
    },
  },
};

const superiorTemporalRecord: RegionRecord = {
  instance: SuperiorTemporalGyrusLInstance,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The superior temporal gyrus forms the superior bank of the temporal lobe, bordered above by the lateral (Sylvian) fissure and below by the superior temporal sulcus. Its dorsal surface conceals the transverse temporal gyri (primary auditory cortex); its posterior part deepens into the planum temporale, which is markedly asymmetric in the language-dominant hemisphere.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −74.6…+13.0 mm", 42, "STG") }],
    },
    functional: {
      kind: "functional",
      text: "Auditory association cortex: phonemic and speech-sound analysis, environmental sound recognition, and — in the dominant hemisphere's posterior territory (Wernicke's region) — the comprehension lexis of language. Posterior damage in the dominant hemisphere yields sensory (fluent) aphasia with impaired comprehension; the region is also a core of the auditory intrinsic network.",
      citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }],
    },
  },
};

const inferiorTemporalRecord: RegionRecord = {
  instance: InferiorTemporalGyrusLInstance,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The inferior temporal gyrus runs along the ventrolateral aspect of the hemisphere between the inferior temporal sulcus above and the occipitotemporal (fusiform) sulcus below, extending from the temporal pole into the ventral occipital region. It is six-layer association cortex whose connectivity ties lateral occipital visual areas to the anterior temporal lobe and to limbic structures.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −85.1…+17.1 mm", 60, "ITG") }],
    },
    functional: {
      kind: "functional",
      text: "High-order ventral visual stream ('what' pathway): invariant object, face and letter-string recognition, feeding semantic memory. An inferior temporal seed was among the regions defining the default network in intrinsic-connectivity work, consistent with its role in semantic and memory-guided representation.",
      citations: [
        { ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" },
        { ...SOURCES.yeo2011, locator: "ITG among the default-network seeds" },
      ],
    },
  },
};

const precuneusRecord: RegionRecord = {
  instance: PrecuneusMInstance,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The precuneus is the large medial surface of the parietal lobe, wedged between the marginal branch of the cingulate sulcus (in front), the parieto-occipital sulcus (behind) and the subparietal sulcus (below). It is one of the largest single medial cortical masses, heteromodal association in structure, with among the highest resting metabolic rates in the brain.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −82.3…−38.0 mm", 28, "PCu") }],
    },
    functional: {
      kind: "functional",
      text: "Posterior hub of the default mode network: the midline posterior cingulate–precuneus band is a principal node of the brain's baseline activity, first mapped as a 'default mode' in Raichle's 2001 analysis. Cognitively it supports episodic memory retrieval, visuospatial imagery, first-person perspective and self-referential thought; its metabolic activity drops during goaldirected external tasks.",
      citations: [
        { ...SOURCES.raichle2001, locator: "midline areas within the posterior cingulate and precuneus" },
        { ...SOURCES.yeo2011, locator: "pCun among the default-network seeds" },
      ],
    },
  },
};

// ── the registry — Wave A aggregation (brief 025) ──
import { frontalRecords } from "./records/frontal.ts";
import { parietalRecords } from "./records/parietal.ts";
import { temporalRecords } from "./records/temporal.ts";
import { occipitalRecords } from "./records/occipital.ts";
import { limbicRecords } from "./records/limbic.ts";
import { deepRecords } from "./records/deep.ts";
import { ventricularBrainstemRecords } from "./records/ventricular-brainstem.ts";
import { cerebellumRecords } from "./records/cerebellum.ts";
import { brodmannRecords } from "./records/brodmann.ts";

const familyRecords = [
  ...frontalRecords, ...parietalRecords, ...temporalRecords, ...occipitalRecords,
  ...limbicRecords, ...deepRecords, ...ventricularBrainstemRecords,
  ...cerebellumRecords, ...brodmannRecords,
];

const records = new Map<string, RegionRecord>([
  ["ins-l", insulaRecord],
  ["sfg-l", superiorFrontalRecord],
  ["mfg-l", middleFrontalRecord],
  ["prg-l", precentralRecord],
  ["pog-l", postcentralRecord],
  ["stg-l", superiorTemporalRecord],
  ["itg-l", inferiorTemporalRecord],
  ["pcun-m", precuneusRecord],
  ...familyRecords.map((r) => [r.instance.id, r] as const),
]);

export function recordFor(instanceId: string): RegionRecord | undefined {
  return records.get(instanceId);
}
export const authoredRecords: readonly string[] = [...records.keys()];

/** Regions whose records are not yet authored — the explicit pending worklist
    (no-fabrication law: an absent record is pending, never invented). */
export function pendingRegions(allInstanceIds: readonly string[]): readonly string[] {
  return allInstanceIds.filter((id) => !records.has(id));
}
