// packages/mindlink/records/connectome-frontal.ts — B1: the tract-level
// connectomes of the frontal family (roadmap 027 Phase B). Every edge names
// its tract, target id of record, direction and modality; every edge cites.
// Sources of record: Mori (white-matter tract anatomy), Mai atlas plates,
// Kandel (canonical pathways), Duvernoy (brainstem relay), held papers for
// intrinsic functional couplings and rich-club hub structure.
import type { Citation } from "../descriptions.ts";
import type { Connection } from "../connectivity.ts";
import { SOURCES } from "../sources.ts";

export interface RegionConnectomeRecord {
  /** The region instance id of record this connectome hangs from. */
  readonly id: string;
  readonly connections: readonly Connection[];
}

const mori = (t: string) => ({ ...SOURCES.mori, locator: t } as Citation);
const kandel = (ch: string) => ({ ...SOURCES.kandel, locator: ch } as Citation);
const mai = (p: string) => ({ ...SOURCES.maiAtlas, locator: p } as Citation);
const gaz = (ch: string) => ({ ...SOURCES.gazzaniga, locator: ch } as Citation);
const yeo = (s: string) => ({ ...SOURCES.yeo2011, locator: s } as Citation);
const rich = (s: string) => ({ ...SOURCES.vhs2011, locator: s } as Citation);
const nolte = (ch: string) => ({ ...SOURCES.nolte, locator: ch } as Citation);
const raichle01 = (s: string) => ({ ...SOURCES.raichle2001, locator: s } as Citation);
const menonU = (s: string) => ({ ...SOURCES.menonUddin, locator: s } as Citation);
const menon11 = (s: string) => ({ ...SOURCES.menon, locator: s } as Citation);

const C = (
  to: string,
  toName: string,
  tract: string,
  direction: Connection["direction"],
  citations: readonly Citation[],
): Connection => ({
  to,
  toName,
  modality: "structural",
  tract,
  ...(direction === undefined ? {} : { direction }),
  citations,
});
const FC = (
  to: string,
  toName: string,
  citations: readonly Citation[],
): Connection => ({ to, toName, modality: "functional", citations });

export const connectomeFrontal: readonly RegionConnectomeRecord[] = [
  {
    id: "fp-m",
    connections: [
      C("sfg-l", "Superior frontal gyrus", "superior longitudinal fasciculus I", "reciprocal", [mori("SLF I, fronto-parietal component")]),
      C("tp-l", "Temporal pole", "uncinate fasciculus", "reciprocal", [mori("uncinate fasciculus")]),
      C("cg-m", "Cingulate gyrus, anterior", "cingulum bundle", "reciprocal", [mori("cingulum bundle, frontal arm")]),
      C("cd-l", "Caudate nucleus", "anterior frontostriatal fibers", "efferent", [kandel("ch. 43, Basal Ganglia")]),
      C("sfg-l", "Superior frontal gyrus", "rich-club structural backbone", "reciprocal", [rich("superior frontal cortex among the rich-club hubs")]),
      FC("pcun-m", "Precuneus", [raichle01("medial anterior and posterior midline regions share the default-mode baseline"), yeo("frontopolar cortex within the default network")]),
    ],
  },
  {
    id: "sfg-l",
    connections: [
      C("spl-l", "Superior parietal lobule", "superior longitudinal fasciculus I", "reciprocal", [mori("SLF I, dorsal frontoparietal component")]),
      C("cg-m", "Cingulate gyrus, anterior", "cingulum bundle", "reciprocal", [mori("cingulum bundle")]),
      C("pons-m", "Pons", "frontopontine fibers", "efferent", [kandel("ch. 43; corticopontine system")]),
      C("cd-l", "Caudate nucleus", "dorsolateral frontostriatal fibers", "efferent", [kandel("ch. 43, Basal Ganglia")]),
      C("sfg-l", "Superior frontal gyrus", "rich-club structural backbone", "reciprocal", [rich("superior frontal cortex among the rich-club hubs")]),
      FC("ips-l", "Intraparietal sulcus", [yeo("frontoparietal control network couples superior frontal and intraparietal cortex")]),
      FC("pcun-m", "Precuneus", [raichle01("medial midline default-mode coupling")]),
    ],
  },
  {
    id: "mfg-l",
    connections: [
      C("smg-l", "Supramarginal gyrus", "superior longitudinal fasciculus II", "reciprocal", [mori("SLF II, fronto-parietal")]),
      C("ang-l", "Angular gyrus", "superior longitudinal fasciculus II", "reciprocal", [mori("SLF II terminal spread")]),
      C("cd-l", "Caudate nucleus", "dorsolateral frontostriatal fibers", "efferent", [kandel("ch. 43, Basal Ganglia")]),
      C("ba8-l", "BA 8 - frontal eye field", "inferior fronto-occipital fasciculus, dorsal arm", "reciprocal", [mori("IFOF dorsal component")]),
      FC("ang-l", "Angular gyrus", [yeo("frontoparietal control network: middle frontal with angular gyrus"), menon11("central executive network coupling of dorsolateral prefrontal and posterior parietal cortex")]),
    ],
  },
  {
    id: "ifgop-l",
    connections: [
      C("stg-l", "Superior temporal gyrus", "arcuate fasciculus", "reciprocal", [mori("arcuate fasciculus, long direct segment"), gaz("ch. 11, Language")]),
      C("smg-l", "Supramarginal gyrus", "superior longitudinal fasciculus III", "reciprocal", [mori("SLF III, fronto-parietal opercular")]),
      C("ba6-l", "BA 6 - premotor/SMA", "short association (U) fibers of the frontal operculum", "reciprocal", [mori("short association fibers")]),
      C("ba22-l", "BA 22 - Wernicke", "arcuate fasciculus", "reciprocal", [gaz("ch. 11, Language: Broca-Wernicke connectivity")]),
      FC("smg-l", "Supramarginal gyrus", [yeo("ventral attention network couples inferior frontal operculum with temporoparietal junction")]),
    ],
  },
  {
    id: "ifgtr-l",
    connections: [
      C("stg-l", "Superior temporal gyrus", "arcuate fasciculus, anterior segment", "reciprocal", [mori("arcuate fasciculus, anterior third segment")]),
      C("tp-l", "Temporal pole", "uncinate fasciculus", "reciprocal", [mori("uncinate fasciculus")]),
      C("ins-l", "Insular cortex", "extreme capsule fiber system", "reciprocal", [nolte("ch. 34; extreme capsule pathway")]),
      FC("ifgop-l", "Inferior frontal gyrus, opercular part", [yeo("ventral attention network: inferior frontal coupling")]),
    ],
  },
  {
    id: "ifgor-l",
    connections: [
      C("tp-l", "Temporal pole", "uncinate fasciculus", "reciprocal", [mori("uncinate fasciculus, frontal limb")]),
      C("amg-l", "Amygdala", "uncinate fasciculus", "reciprocal", [kandel("ch. 48, Emotion: amygdala-orbitofrontal pathway"), mori("uncinate fasciculus")]),
      FC("ins-l", "Insular cortex", [menonU("salience network: anterior insula with ventrolateral prefrontal/orbitofrontal territory")]),
    ],
  },
  {
    id: "prg-l",
    connections: [
      C("spinal", "spinal cord", "corticospinal (pyramidal) tract", "efferent", [kandel("ch. 37, Motor: corticospinal system")]),
      C("md-m", "Medulla oblongata", "corticobulbar fibers", "efferent", [kandel("ch. 37; corticobulbar projections")]),
      C("pons-m", "Pons", "corticopontine fibers", "efferent", [kandel("ch. 37; corticopontocerebellar system")]),
      C("prg-r", "Precentral gyrus", "corpus callosum, body", "reciprocal", [kandel("ch. 37; transcallosal homotopic coupling")]),
      C("pog-l", "Postcentral gyrus", "short association (U) fibers around the central sulcus", "reciprocal", [mori("U-fibers, central region")]),
      C("ch-l", "Cerebellar hemisphere", "corticopontocerebellar pathway", "efferent", [kandel("ch. 42, Cerebellum")]),
      FC("pog-l", "Postcentral gyrus", [yeo("somatomotor network: precentral-postcentral intrinsic coupling")]),
    ],
  },
  {
    id: "prg-r",
    connections: [
      C("spinal", "spinal cord", "corticospinal (pyramidal) tract", "efferent", [kandel("ch. 37, Motor: corticospinal system")]),
      C("md-m", "Medulla oblongata", "corticobulbar fibers", "efferent", [kandel("ch. 37; corticobulbar projections")]),
      C("pons-m", "Pons", "corticopontine fibers", "efferent", [kandel("ch. 37; corticopontocerebellar system")]),
      C("prg-l", "Precentral gyrus", "corpus callosum, body", "reciprocal", [kandel("ch. 37; transcallosal homotopic coupling")]),
      FC("pog-l", "Postcentral gyrus", [yeo("somatomotor network, right-hemisphere representation")]),
    ],
  },
  {
    id: "pcl-m",
    connections: [
      C("spinal", "spinal cord", "corticospinal tract, leg area", "efferent", [kandel("ch. 37; paracentral corticospinal origin")]),
      C("th-l", "Thalamus", "thalamocortical radiation to the paracentral lobule", "afferent", [kandel("ch. 21, Somatosensory: thalamocortical relay")]),
    ],
  },
  {
    id: "sma-m",
    connections: [
      C("spinal", "spinal cord", "corticospinal tract, direct SMA component", "efferent", [kandel("ch. 37; SMA corticospinal contribution")]),
      C("prg-l", "Precentral gyrus", "short association fibers, premotor-motor", "efferent", [kandel("ch. 37; SMA to M1 projection")]),
      C("ch-l", "Cerebellar hemisphere", "corticopontocerebellar pathway", "efferent", [kandel("ch. 42, Cerebellum")]),
      C("ver-m", "Vermis of cerebellum", "corticopontocerebellar pathway, medial", "efferent", [kandel("ch. 42, Cerebellum")]),
    ],
  },
  {
    id: "ofg-l",
    connections: [
      C("tp-l", "Temporal pole", "uncinate fasciculus", "reciprocal", [mori("uncinate fasciculus")]),
      C("amg-l", "Amygdala", "ventral amygdalofugal/orbitofrontal pathway", "reciprocal", [kandel("ch. 48, Emotion")]),
      C("cd-l", "Caudate nucleus", "orbitofrontal-striatal fibers", "efferent", [kandel("ch. 43; ventral and orbital frontostriatal loops")]),
      FC("amg-l", "Amygdala", [yeo("limbic network: orbitofrontal cortex with amygdala and temporal pole")]),
    ],
  },
  {
    id: "sg-l",
    connections: [
      C("ec-l", "Entorhinal cortex", "medial orbitofrontal-entorhinal association fibers", "reciprocal", [mai("straight gyrus and medial orbitofrontal surface plates")]),
      C("amg-l", "Amygdala", "medial orbitofrontal-amygdala pathway", "reciprocal", [kandel("ch. 48, Emotion")]),
      FC("amg-l", "Amygdala", [yeo("limbic network, medial orbitofrontal component")]),
    ],
  },
  {
    id: "fmg-l",
    connections: [
      C("fp-m", "Frontal pole", "frontomarginal tract (of Wernicke)", "reciprocal", [mai("frontomarginal sulcus and tract, frontal plates")]),
      C("ifgtr-l", "Inferior frontal gyrus, triangular part", "short association (U) fibers", "reciprocal", [mori("short association fibers, frontal convexity")]),
    ],
  },
  {
    id: "olfs-l",
    connections: [
      C("sg-l", "Straight gyrus", "short association fibers of the medial orbital surface", "reciprocal", [mai("olfactory sulcus, orbital surface plates")]),
      C("ob-l", "Olfactory bulb & tract", "olfactory tract, surface relationship", "afferent", [mai("olfactory bulb, tract and sulcus plates")]),
    ],
  },
  {
    id: "sfs-l",
    connections: [
      C("sfg-l", "Superior frontal gyrus", "U-fibers of the superior frontal territory", "reciprocal", [mori("short association fibers")]),
      C("mfg-l", "Middle frontal gyrus", "U-fibers bridging the superior frontal sulcus", "reciprocal", [mori("short association fibers")]),
    ],
  },
  {
    id: "ifs-l",
    connections: [
      C("mfg-l", "Middle frontal gyrus", "U-fibers of the inferior frontal territory", "reciprocal", [mori("short association fibers")]),
      C("ifgop-l", "Inferior frontal gyrus, opercular part", "U-fibers bridging the inferior frontal sulcus", "reciprocal", [mori("short association fibers")]),
    ],
  },
  {
    id: "ce-l",
    connections: [
      C("prg-l", "Precentral gyrus", "U-fibers of the central region", "reciprocal", [mori("short association fibers around the central sulcus")]),
      C("pog-l", "Postcentral gyrus", "U-fibers of the central region", "reciprocal", [mori("short association fibers around the central sulcus")]),
    ],
  },
  {
    id: "ba4-r",
    connections: [
      C("spinal", "spinal cord", "corticospinal (pyramidal) tract", "efferent", [kandel("ch. 37, Motor: corticospinal system")]),
      C("pog-l", "Postcentral gyrus", "transcallosal and U-fiber sensorimotor coupling", "reciprocal", [mori("corpus callosum and short association fibers")]),
      FC("pog-l", "Postcentral gyrus", [yeo("somatomotor network, primary motor-sensory intrinsic coupling")]),
    ],
  },
  {
    id: "ba6-l",
    connections: [
      C("spinal", "spinal cord", "corticospinal tract, premotor component", "efferent", [kandel("ch. 37; premotor corticospinal contribution")]),
      C("prg-l", "Precentral gyrus", "premotor-motor association fibers", "efferent", [kandel("ch. 37; premotor to M1 projection")]),
      C("spl-l", "Superior parietal lobule", "superior longitudinal fasciculus I", "reciprocal", [mori("SLF I")]),
    ],
  },
  {
    id: "ba8-l",
    connections: [
      C("sc-r", "Superior colliculus", "frontotectal fibers (via the internal capsule)", "efferent", [kandel("ch. 25, Eye Movements: frontal eye field to superior colliculus")]),
      C("pons-m", "Pons", "frontopontine fibers", "efferent", [kandel("ch. 25; paramedian pontine reticular formation relay")]),
      C("fug-l", "Fusiform gyrus", "inferior fronto-occipital fasciculus", "reciprocal", [mori("IFOF, long arm")]),
      FC("ips-l", "Intraparietal sulcus", [yeo("dorsal attention network: frontal eye field with intraparietal cortex")]),
    ],
  },
  {
    id: "ba9-l",
    connections: [
      C("spl-l", "Superior parietal lobule", "superior longitudinal fasciculus II", "reciprocal", [mori("SLF II")]),
      C("pcun-m", "Precuneus", "cingulum bundle, dorsal arm", "reciprocal", [mori("cingulum bundle")]),
      C("cd-l", "Caudate nucleus", "dorsolateral frontostriatal fibers", "efferent", [kandel("ch. 43; dorsolateral prefrontal-striatal loop")]),
      C("ba9-l", "BA 9 - dorsolateral prefrontal", "rich-club structural backbone", "reciprocal", [rich("superior frontal cortex among the rich-club hubs")]),
      FC("ang-l", "Angular gyrus", [menon11("central executive network: dorsolateral prefrontal with posterior parietal cortex")]),
    ],
  },
  {
    id: "ba10-l",
    connections: [
      C("sfg-l", "Superior frontal gyrus", "frontopolar association fibers", "reciprocal", [mori("frontopolar (fronto-marginal and longitudinal) fibers")]),
      C("tp-l", "Temporal pole", "uncinate fasciculus, rostral spread", "reciprocal", [mori("uncinate fasciculus")]),
      FC("pcun-m", "Precuneus", [yeo("default network: frontopolar with posterior midline cortex"), raichle01("midline default-mode coupling")]),
    ],
  },
  {
    id: "ba11-l",
    connections: [
      C("tp-l", "Temporal pole", "uncinate fasciculus", "reciprocal", [mori("uncinate fasciculus, orbital limb")]),
      C("amg-l", "Amygdala", "orbitofrontal-amygdala pathway", "reciprocal", [kandel("ch. 48, Emotion")]),
      C("cd-l", "Caudate nucleus", "orbitofrontal-striatal fibers", "efferent", [kandel("ch. 43; orbital frontostriatal loop")]),
      FC("amg-l", "Amygdala", [yeo("limbic network: orbitofrontal-amygdala intrinsic coupling")]),
    ],
  },
];
