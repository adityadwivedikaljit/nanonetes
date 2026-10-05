// packages/mindlink/records/connectome-temporal.ts — B1: the tract-level
// connectomes of the temporal family. Edge law as in connectome-frontal.ts.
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
const gaz = (ch: string) => ({ ...SOURCES.gazzaniga, locator: ch } as Citation);
const yeo = (s: string) => ({ ...SOURCES.yeo2011, locator: s } as Citation);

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

export const connectomeTemporal: readonly RegionConnectomeRecord[] = [
  {
    id: "tp-l",
    connections: [
      C("ifgor-l", "Inferior frontal gyrus, orbital part", "uncinate fasciculus", "reciprocal", [mori("uncinate fasciculus, temporal limb")]),
      C("amg-l", "Amygdala", "uncinate fasciculus and direct amygdaloid connections", "reciprocal", [kandel("ch. 48, Emotion")]),
      C("ba10-l", "BA 10 - frontopolar", "uncinate fasciculus, rostral spread", "reciprocal", [mori("uncinate fasciculus")]),
      FC("ofg-l", "Orbitofrontal gyri", [yeo("limbic network: temporal pole with orbitofrontal cortex and amygdala")]),
    ],
  },
  {
    id: "stg-l",
    connections: [
      C("ifgop-l", "Inferior frontal gyrus, opercular part", "arcuate fasciculus", "reciprocal", [mori("arcuate fasciculus"), gaz("ch. 11, Language")]),
      C("pte-l", "Planum temporale", "short association fibers of the superior temporal plane", "reciprocal", [mai("superior temporal plane plates")]),
      C("ttg-l", "Transverse temporal gyrus", "U-fibers of the superior temporal plane", "afferent", [mori("short association fibers, temporal operculum")]),
      FC("ttg-l", "Transverse temporal gyrus", [yeo("auditory network: superior temporal with transverse temporal cortex")]),
    ],
  },
  {
    id: "sts-l",
    connections: [
      C("fug-l", "Fusiform gyrus", "inferior longitudinal fasciculus, lateral arm", "reciprocal", [mori("ILF")]),
      C("ang-l", "Angular gyrus", "middle longitudinal fasciculus", "reciprocal", [mori("middle longitudinal fasciculus")]),
      FC("ang-l", "Angular gyrus", [yeo("default network: superior temporal sulcus territory with parietal association cortex")]),
    ],
  },
  {
    id: "mtg-l",
    connections: [
      C("iog-l", "Inferior occipital gyrus", "inferior longitudinal fasciculus", "reciprocal", [mori("ILF")]),
      C("sts-l", "Superior temporal sulcus", "U-fibers of the superior temporal territory", "reciprocal", [mori("short association fibers")]),
      FC("ang-l", "Angular gyrus", [yeo("default network: middle temporal with angular gyrus")]),
    ],
  },
  {
    id: "itg-l",
    connections: [
      C("fug-l", "Fusiform gyrus", "U-fibers of the ventral temporal bank", "reciprocal", [mori("short association fibers, ventral temporal")]),
      C("iog-l", "Inferior occipital gyrus", "inferior longitudinal fasciculus", "reciprocal", [mori("ILF")]),
      C("phg-l", "Parahippocampal gyrus", "ventral temporal association fibers", "reciprocal", [mai("ventral temporal plates")]),
      FC("pcun-m", "Precuneus", [yeo("inferior temporal seed within the default network")]),
    ],
  },
  {
    id: "ttg-l",
    connections: [
      C("th-l", "Thalamus", "auditory radiation (medial geniculate to A1)", "afferent", [kandel("ch. 30, Audition: thalamocortical auditory relay")]),
      C("stg-l", "Superior temporal gyrus", "U-fibers of the superior temporal plane", "efferent", [mori("short association fibers, temporal operculum")]),
      FC("stg-l", "Superior temporal gyrus", [yeo("auditory network intrinsic coupling")]),
    ],
  },
  {
    id: "pte-l",
    connections: [
      C("ifgop-l", "Inferior frontal gyrus, opercular part", "arcuate fasciculus, posterior-to-frontal segment", "reciprocal", [mori("arcuate fasciculus"), gaz("ch. 11, Language")]),
      C("ttg-l", "Transverse temporal gyrus", "U-fibers of the temporal plane", "reciprocal", [mai("planum temporale plates")]),
      FC("ttg-l", "Transverse temporal gyrus", [yeo("auditory network: planum with primary auditory cortex")]),
    ],
  },
  {
    id: "ppo-l",
    connections: [
      C("stg-l", "Superior temporal gyrus", "U-fibers of the polar plane", "reciprocal", [mai("planum polare plates")]),
      C("tp-l", "Temporal pole", "short association fibers of the temporal pole", "reciprocal", [mori("short association fibers")]),
      FC("stg-l", "Superior temporal gyrus", [yeo("auditory network, anterior superior temporal coupling")]),
    ],
  },
  {
    id: "fug-l",
    connections: [
      C("iog-l", "Inferior occipital gyrus", "inferior longitudinal fasciculus, occipital arm", "reciprocal", [mori("ILF")]),
      C("amg-l", "Amygdala", "ventral amygdaloid (fusiform-amygdala) pathway", "efferent", [gaz("ch. 6, Object Recognition: fusiform to limbic targets"), kandel("ch. 48, Emotion")]),
      C("ba8-l", "BA 8 - frontal eye field", "inferior fronto-occipital fasciculus", "reciprocal", [mori("IFOF")]),
      FC("mog-l", "Middle occipital gyrus", [yeo("visual network: ventral occipitotemporal intrinsic coupling")]),
    ],
  },
  {
    id: "phg-l",
    connections: [
      C("hi-l", "Hippocampus", "entorhinal-perforant arrangement of the parahippocampal gyrus", "reciprocal", [kandel("ch. 66, Hippocampus: parahippocampal-hippocampal circuits")]),
      C("cg-m-2", "Cingulate gyrus, posterior", "cingulum bundle, temporal arm", "reciprocal", [mori("cingulum bundle")]),
      C("mb-l", "Mammillary body", "fornix, postcommissural supply from the hippocampal formation", "efferent", [kandel("ch. 66; Papez circuit")]),
      FC("pcun-m", "Precuneus", [yeo("default network: parahippocampal with posterior midline cortex")]),
    ],
  },
  {
    id: "ec-l",
    connections: [
      C("hi-l", "Hippocampus", "perforant path", "efferent", [kandel("ch. 66, Hippocampus: perforant path from entorhinal cortex")]),
      C("sg-l", "Straight gyrus", "medial orbitofrontal-entorhinal association fibers", "reciprocal", [mai("medial temporal-orbital association plates")]),
      FC("pcun-m", "Precuneus", [yeo("default network: parahippocampal/entorhinal with posterior midline")]),
    ],
  },
  {
    id: "un-l",
    connections: [
      C("amg-l", "Amygdala", "direct uncus-amygdala continuity", "reciprocal", [mai("uncus and amygdala plates")]),
      C("ob-l", "Olfactory bulb & tract", "lateral olfactory tract", "afferent", [kandel("ch. 32, Smell: lateral olfactory tract to piriform cortex and uncus")]),
      C("ec-l", "Entorhinal cortex", "uncal-entorhinal continuity of the medial temporal surface", "reciprocal", [mai("medial temporal surface plates")]),
    ],
  },
  {
    id: "its-l",
    connections: [
      C("itg-l", "Inferior temporal gyrus", "U-fibers of the inferior temporal territory", "reciprocal", [mori("short association fibers")]),
      C("fug-l", "Fusiform gyrus", "U-fibers crossing the inferior temporal sulcus", "reciprocal", [mori("short association fibers")]),
    ],
  },
  {
    id: "cos-l",
    connections: [
      C("phg-l", "Parahippocampal gyrus", "U-fibers of the collateral territory", "reciprocal", [mori("short association fibers, ventral temporal")]),
      C("fug-l", "Fusiform gyrus", "U-fibers crossing the collateral sulcus", "reciprocal", [mori("short association fibers")]),
    ],
  },
  {
    id: "rhs-l",
    connections: [
      C("ec-l", "Entorhinal cortex", "rhinal territory association fibers", "reciprocal", [mai("rhinal sulcus plates")]),
      C("un-l", "Uncus", "medial temporal surface association fibers", "reciprocal", [mai("rhinal sulcus and uncus plates")]),
    ],
  },
  {
    id: "ba22-l",
    connections: [
      C("ifgop-l", "Inferior frontal gyrus, opercular part", "arcuate fasciculus", "reciprocal", [gaz("ch. 11, Language: Wernicke-Broca connectivity"), mori("arcuate fasciculus")]),
      C("pte-l", "Planum temporale", "short association fibers of the posterior superior temporal territory", "reciprocal", [mai("posterior superior temporal plates")]),
      FC("ifgtr-l", "Inferior frontal gyrus, triangular part", [yeo("superior temporal with inferior frontal intrinsic coupling across the language-dominant hemisphere")]),
    ],
  },
  {
    id: "ba41-l",
    connections: [
      C("th-l", "Thalamus", "auditory radiation (MGB to core and belt)", "afferent", [kandel("ch. 30, Audition: MGB to auditory core and belt")]),
      C("stg-l", "Superior temporal gyrus", "U-fibers of the auditory belt territory", "efferent", [mori("short association fibers, temporal operculum")]),
      FC("ttg-l", "Transverse temporal gyrus", [yeo("auditory network: core-belt intrinsic coupling")]),
    ],
  },
];
