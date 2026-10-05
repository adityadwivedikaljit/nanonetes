// packages/mindlink/records/connectome-deep.ts — B1: the tract-level
// connectomes of the deep gray family. Edge law as in connectome-frontal.ts.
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
const yeo = (s: string) => ({ ...SOURCES.yeo2011, locator: s } as Citation);
const rich = (s: string) => ({ ...SOURCES.vhs2011, locator: s } as Citation);
const raichle01 = (s: string) => ({ ...SOURCES.raichle2001, locator: s } as Citation);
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
const FC = (
  to: string,
  toName: string,
  citations: readonly Citation[],
): Connection => ({ to, toName, modality: "functional", citations });

export const connectomeDeep: readonly RegionConnectomeRecord[] = [
  {
    id: "cd-l",
    connections: [
      C("sfg-l", "Superior frontal gyrus", "dorsolateral frontostriatal fibers", "afferent", [kandel("ch. 43, Basal Ganglia: corticostriatal input")]),
      C("ofg-l", "Orbitofrontal gyri", "orbitofrontal-striatal fibers", "afferent", [kandel("ch. 43; ventral striatal input")]),
      C("pu-l", "Putamen", "intrastriatal continuity (caudate-putamen bridge)", "reciprocal", [mai("striatum plates")]),
      C("th-l", "Thalamus", "thalamostriatal fibers", "afferent", [kandel("ch. 43; thalamostriatal projection")]),
      C("ba9-l", "BA 9 - dorsolateral prefrontal", "thalamocortical output of the dorsal striatal loop", "efferent", [kandel("ch. 43; basal ganglia loop through thalamus to prefrontal cortex")]),
    ],
  },
  {
    id: "pu-l",
    connections: [
      C("prg-l", "Precentral gyrus", "somatotopic corticostriatal fibers", "afferent", [kandel("ch. 43; motor corticostriatal input")]),
      C("egp-l", "Globus pallidus, external segment", "striatopallidal fibers (indirect pathway)", "efferent", [kandel("ch. 43; indirect pathway")]),
      C("sn-l", "Substantia nigra", "striatonigral fibers (direct pathway)", "efferent", [kandel("ch. 43; direct pathway")]),
      C("hi-l", "Hippocampus", "rich-club structural backbone (striatal-hippocampal)", "reciprocal", [rich("putamen among the subcortical rich-club hubs; the backbone interconnects them")]),
      FC("th-l", "Thalamus", [yeo("somatomotor-striatal intrinsic coupling")]),
    ],
  },
  {
    id: "egp-l",
    connections: [
      C("sn-l", "Substantia nigra", "pallidonigral fibers of the indirect pathway", "efferent", [kandel("ch. 43; external pallidum to subthalamic nucleus and substantia nigra")]),
      C("th-l", "Thalamus", "pallidothalamic fibers (lenticular fasciculus and ansa lenticularis)", "efferent", [kandel("ch. 43; pallidothalamic output")]),
      C("pu-l", "Putamen", "striatopallidal fibers", "afferent", [kandel("ch. 43; striatal input to pallidum")]),
    ],
  },
  {
    id: "th-l",
    connections: [
      C("ba4-r", "BA 4 - primary motor", "thalamocortical radiation (motor nuclei to M1)", "efferent", [kandel("ch. 37; ventrolateral thalamus to motor cortex")]),
      C("pog-l", "Postcentral gyrus", "thalamocortical radiation (somatic nuclei to S1)", "efferent", [kandel("ch. 21, Somatosensory")]),
      C("ttg-l", "Transverse temporal gyrus", "auditory radiation (medial geniculate to A1)", "efferent", [kandel("ch. 30, Audition")]),
      C("ba17-m", "BA 17 - primary visual", "optic radiation (lateral geniculate to V1)", "efferent", [kandel("ch. 26, Vision")]),
      C("pu-l", "Putamen", "rich-club structural backbone (thalamic-striatal)", "reciprocal", [rich("thalamus among the subcortical rich-club hubs; the backbone interconnects them")]),
    ],
  },
  {
    id: "hi-l",
    connections: [
      C("ec-l", "Entorhinal cortex", "perforant path", "afferent", [kandel("ch. 66, Hippocampus: perforant path")]),
      C("mb-l", "Mammillary body", "fornix (postcommissural fibers)", "efferent", [kandel("ch. 66; Papez circuit: hippocampus to mammillary body")]),
      C("cg-m-2", "Cingulate gyrus, posterior", "cingulum bundle, temporal arm", "efferent", [mori("cingulum bundle")]),
      C("th-l", "Thalamus", "rich-club structural backbone (hippocampal-thalamic)", "reciprocal", [rich("hippocampus among the subcortical rich-club hubs; the backbone interconnects them")]),
      FC("pcun-m", "Precuneus", [raichle01("hippocampal contribution to the default-mode baseline")]),
    ],
  },
  {
    id: "amg-l",
    connections: [
      C("ofg-l", "Orbitofrontal gyri", "ventral amygdalofugal pathway and uncinate fasciculus", "reciprocal", [kandel("ch. 48, Emotion: amygdala-orbitofrontal interconnection")]),
      C("hy", "hypothalamus", "stria terminalis and ventral amygdalofugal pathway", "efferent", [kandel("ch. 48; amygdala to hypothalamus")]),
      C("un-l", "Uncus", "direct medial temporal continuity", "reciprocal", [mai("amygdala and uncus plates")]),
      C("th-l", "Thalamus", "stria terminalis to the thalamic mediodorsal nucleus", "efferent", [kandel("ch. 48; amygdala output to mediodorsal thalamus")]),
      FC("tp-l", "Temporal pole", [yeo("limbic network: amygdala with temporal pole and orbitofrontal cortex")]),
    ],
  },
  {
    id: "cl-l",
    connections: [
      C("ins-l", "Insular cortex", "external and extreme capsule claustral relationships", "reciprocal", [mai("claustrum and insula plates")]),
      C("ifgtr-l", "Inferior frontal gyrus, triangular part", "extreme capsule fiber system, claustral corridor", "reciprocal", [nolte("ch. 34; extreme capsule adjacent to the claustrum")]),
      C("pu-l", "Putamen", "claustrum-striatal capsule relationships", "reciprocal", [mai("claustrum, external capsule plates")]),
    ],
  },
  {
    id: "rn-l",
    connections: [
      C("dt-l", "Dentate nucleus", "superior cerebellar peduncle (dentatorubrothalamic fibers)", "afferent", [kandel("ch. 42, Cerebellum: dentate to red nucleus and thalamus"), duv("superior cerebellar peduncle decussation")]),
      C("spinal", "spinal cord", "rubrospinal tract", "efferent", [kandel("ch. 37, Motor: rubrospinal system")]),
      C("th-l", "Thalamus", "dentatorubrothalamic fibers", "efferent", [duv("red nucleus and the central tegmental field")]),
    ],
  },
  {
    id: "sn-l",
    connections: [
      C("pu-l", "Putamen", "nigrostriatal dopaminergic pathway", "efferent", [kandel("ch. 43; nigrostriatal projection")]),
      C("cd-l", "Caudate nucleus", "nigrostriatal dopaminergic pathway, caudate arm", "efferent", [kandel("ch. 43; nigrostriatal projection")]),
      C("egp-l", "Globus pallidus, external segment", "striatonigral and pallidonigral fibers", "afferent", [kandel("ch. 43; indirect pathway output")]),
    ],
  },
  {
    id: "dt-l",
    connections: [
      C("th-l", "Thalamus", "superior cerebellar peduncle (dentatothalamic fibers)", "efferent", [duv("dentato-rubro-thalamic tract"), kandel("ch. 42, Cerebellum")]),
      C("rn-l", "Red nucleus", "superior cerebellar peduncle, rubral termination", "efferent", [duv("dentate to red nucleus fibers")]),
      C("ch-l", "Cerebellar hemisphere", "dentate position within the hemispheric white matter", "reciprocal", [duv("cerebellar nuclei and hemispheric anatomy")]),
    ],
  },
  {
    id: "mb-l",
    connections: [
      C("hi-l", "Hippocampus", "fornix (postcommissural fibers)", "afferent", [kandel("ch. 66; Papez circuit")]),
      C("th-l", "Thalamus", "mammillothalamic tract (tract of Vicq d'Azyr)", "efferent", [kandel("ch. 66; Papez circuit: mammillary body to anterior thalamic nucleus")]),
      C("md-m", "Medulla oblongata", "mammillotegmental fasciculus", "efferent", [nolte("ch. 25; mammillotegmental projection")]),
    ],
  },
];
