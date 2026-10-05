// packages/mindlink/records/connectome-brainstem.ts — B1: the connectomes of
// the ventricular system, the great commissures and pathways, and the
// brainstem. CSF flow is recorded as directed structural flow along the
// ventricular lumen (Mai/Duvernoy). Edge law as in connectome-frontal.ts.
import type { Citation } from "../descriptions.ts";
import type { Connection } from "../connectivity.ts";
import { SOURCES } from "../sources.ts";

export interface RegionConnectomeRecord {
  readonly id: string;
  readonly connections: readonly Connection[];
}

const mori = (t: string) => ({ ...SOURCES.mori, locator: t } as Citation);
const kandel = (ch: string) => ({ ...SOURCES.kandel, locator: ch } as Citation);
const mai = (p: string) => ({ ...SOURCES.maiAtlas, locator: p } as Citation);
const duv = (p: string) => ({ ...SOURCES.duvernoy, locator: p } as Citation);
const nolte = (ch: string) => ({ ...SOURCES.nolte, locator: ch } as Citation);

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

export const connectomeBrainstem: readonly RegionConnectomeRecord[] = [
  {
    id: "lv-l",
    connections: [
      C("3v-m", "Third ventricle", "interventricular foramen (of Monro)", "efferent", [mai("lateral ventricle and foramen of Monro plates")]),
      C("hi-l", "Hippocampus", "temporal horn relationships of the choroid fissure", "reciprocal", [mai("temporal horn and choroid fissure plates")]),
      C("cc-m", "Corpus callosum", "callosal fibers forming the roof of the lateral ventricle", "reciprocal", [mai("lateral ventricle and corpus callosum plates")]),
    ],
  },
  {
    id: "3v-m",
    connections: [
      C("aq-m", "Cerebral aqueduct", "cerebral aqueduct (of Sylvius)", "efferent", [mai("third ventricle and aqueduct plates")]),
      C("lv-l", "Lateral ventricle", "interventricular foramen (of Monro)", "afferent", [mai("foramen of Monro plates")]),
      C("ep-m", "Pineal gland", "pineal recess relationship of the third ventricle", "reciprocal", [mai("third ventricle recesses plates")]),
    ],
  },
  {
    id: "aq-m",
    connections: [
      C("4v-m", "Fourth ventricle", "cerebral aqueduct", "efferent", [mai("aqueduct and fourth ventricle plates")]),
      C("3v-m", "Third ventricle", "cerebral aqueduct", "afferent", [mai("aqueduct plates")]),
    ],
  },
  {
    id: "4v-m",
    connections: [
      C("aq-m", "Cerebral aqueduct", "cerebral aqueduct", "afferent", [mai("fourth ventricle plates")]),
      C("md-m", "Medulla oblongata", "median and lateral apertures (of Magendie and Luschka) into the subarachnoid space", "efferent", [duv("fourth ventricle outlets")]),
      C("ver-m", "Vermis of cerebellum", "vermian roof of the fourth ventricle", "reciprocal", [duv("fourth ventricle and cerebellar relations")]),
    ],
  },
  {
    id: "cc-m",
    connections: [
      C("prg-l", "Precentral gyrus", "callosal radiation, body", "efferent", [mori("corpus callosum: body and radiations"), kandel("ch. 37; transcallosal motor coupling")]),
      C("ocp-m", "Occipital pole", "callosal radiation, splenium", "efferent", [mori("splenial radiations")]),
      C("fp-m", "Frontal pole", "callosal radiation, genu (forceps minor)", "efferent", [mori("genu and forceps minor")]),
      C("ba17-m", "BA 17 - primary visual", "splenial callosal fibers", "efferent", [kandel("ch. 26; transcallosal visual coupling")]),
    ],
  },
  {
    id: "fx-m",
    connections: [
      C("mb-l", "Mammillary body", "fornix, postcommissural fibers", "efferent", [kandel("ch. 66, Hippocampus: Papez circuit")]),
      C("hi-l", "Hippocampus", "fornix origin in the fimbria", "afferent", [kandel("ch. 66; fimbria-fornix system")]),
      C("3v-m", "Third ventricle", "fornix anatomical relationship to the ventricular wall", "reciprocal", [mai("fornix and third ventricle plates")]),
    ],
  },
  {
    id: "ob-l",
    connections: [
      C("un-l", "Uncus", "lateral olfactory tract to the piriform-uncal cortex", "efferent", [kandel("ch. 32, Smell: lateral olfactory tract")]),
      C("ptg-m", "Paraterminal gyrus", "medial olfactory stria termination", "efferent", [kandel("ch. 32; olfactory striae")]),
      C("ofg-l", "Orbitofrontal gyri", "olfactory tubercle-orbitofrontal projection", "efferent", [kandel("ch. 32; olfactory cortex to orbitofrontal cortex")]),
    ],
  },
  {
    id: "och-m",
    connections: [
      C("th-l", "Thalamus", "optic tract to the lateral geniculate nucleus", "efferent", [kandel("ch. 26, Vision: optic tract and LGN")]),
      C("sc-r", "Superior colliculus", "brachium of the superior colliculus (retinotectal component)", "efferent", [kandel("ch. 26; retinotectal projection")]),
    ],
  },
  {
    id: "pit-m",
    connections: [
      C("hy", "hypothalamus", "infundibulum (pituitary stalk): hypothalamo-hypophyseal tract and portal system", "reciprocal", [kandel("ch. 51, Endocrine: hypothalamo-hypophyseal connection")]),
      C("3v-m", "Third ventricle", "infundibular recess relationship", "reciprocal", [mai("infundibulum and recesses plates")]),
    ],
  },
  {
    id: "ep-m",
    connections: [
      C("3v-m", "Third ventricle", "pineal recess of the third ventricle", "reciprocal", [mai("pineal gland and recesses plates")]),
      C("md-m", "Medulla oblongata", "sympathetic descending pathway relay to the pineal (via the intermediolateral column)", "afferent", [nolte("ch. 25; pineal sympathetic innervation")]),
    ],
  },
  {
    id: "mb-mes-m",
    connections: [
      C("rn-l", "Red nucleus", "rubrospinal and dentatorubral fibers of the tegmentum", "reciprocal", [duv("midbrain tegmentum: red nucleus")]),
      C("sn-l", "Substantia nigra", "nigral territory of the midbrain", "reciprocal", [duv("substantia nigra anatomy")]),
      C("pons-m", "Pons", "brainstem continuity (tegmentum and cerebral peduncle)", "reciprocal", [duv("brainstem longitudinal organization")]),
      C("spinal", "spinal cord", "corticospinal fibers traversing the cerebral peduncle", "reciprocal", [kandel("ch. 37; peduncular pyramidal fibers")]),
    ],
  },
  {
    id: "pons-m",
    connections: [
      C("ch-l", "Cerebellar hemisphere", "middle cerebellar peduncle (pontocerebellar fibers)", "efferent", [duv("middle cerebellar peduncle"), kandel("ch. 42; pontocerebellar system")]),
      C("prg-l", "Precentral gyrus", "corticopontine fibers relaying to cerebellum", "afferent", [kandel("ch. 42; corticopontocerebellar relay")]),
      C("md-m", "Medulla oblongata", "brainstem continuity (corticospinal and tegmental tracts)", "reciprocal", [duv("pons-medulla continuity")]),
      C("ba8-l", "BA 8 - frontal eye field", "pontine paramedian reticular formation relay", "afferent", [kandel("ch. 25, Eye Movements: PPRF")]),
    ],
  },
  {
    id: "md-m",
    connections: [
      C("spinal", "spinal cord", "pyramidal decussation and corticospinal tract", "reciprocal", [kandel("ch. 37; medullary pyramids and decussation")]),
      C("ver-m", "Vermis of cerebellum", "inferior cerebellar peduncle (spinocerebellar and olivocerebellar fibers)", "efferent", [duv("inferior cerebellar peduncle")]),
      C("pons-m", "Pons", "brainstem continuity", "reciprocal", [duv("medulla-pons continuity")]),
      C("th-l", "Thalamus", "somatic afferent relay (medial lemniscus) toward the thalamus", "efferent", [kandel("ch. 21; medial lemniscus to VPL")]),
    ],
  },
  {
    id: "sc-r",
    connections: [
      C("spinal", "spinal cord", "tectospinal tract (decussating)", "efferent", [kandel("ch. 25, Eye Movements; ch. 37: tectospinal pathway")]),
      C("th-l", "Thalamus", "tectothalamic fibers (to the pulvinar and related nuclei)", "efferent", [kandel("ch. 26; superior colliculus to pulvinar")]),
      C("och-m", "Optic chiasm", "retinotectal fibers via the brachium of the superior colliculus", "afferent", [kandel("ch. 26; retinotectal projection")]),
    ],
  },
  {
    id: "ic-r",
    connections: [
      C("th-l", "Thalamus", "brachium of the inferior colliculus to the medial geniculate nucleus", "efferent", [kandel("ch. 30, Audition: inferior colliculus to MGB")]),
      C("pons-m", "Pons", "lateral lemniscus ascending through the pontine tegmentum", "afferent", [kandel("ch. 30; lateral lemniscus")]),
    ],
  },
];
