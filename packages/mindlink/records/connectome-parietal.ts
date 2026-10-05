// packages/mindlink/records/connectome-parietal.ts — B1: the tract-level
// connectomes of the parietal family. Edge law as in connectome-frontal.ts.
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
const rich = (s: string) => ({ ...SOURCES.vhs2011, locator: s } as Citation);
const craig = (ch: string) => ({ ...SOURCES.craig, locator: ch } as Citation);
const raichle01 = (s: string) => ({ ...SOURCES.raichle2001, locator: s } as Citation);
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

export const connectomeParietal: readonly RegionConnectomeRecord[] = [
  {
    id: "pog-l",
    connections: [
      C("th-l", "Thalamus", "thalamocortical radiation (VPL/VPM to S1)", "afferent", [kandel("ch. 21, Somatosensory: thalamocortical relay")]),
      C("prg-l", "Precentral gyrus", "U-fibers around the central sulcus", "reciprocal", [mori("short association fibers, central region")]),
      C("spl-l", "Superior parietal lobule", "superior longitudinal fasciculus, parietal arm", "reciprocal", [mori("SLF, parietal component")]),
      C("ins-l", "Insular cortex", "spinothalamo-cortical continuation to insular cortex", "efferent", [craig("ch. 6-9; spinothalamic input to insular cortex")]),
      FC("prg-l", "Precentral gyrus", [yeo("somatomotor network: postcentral-precentral intrinsic coupling")]),
    ],
  },
  {
    id: "spl-l",
    connections: [
      C("prg-l", "Precentral gyrus", "superior longitudinal fasciculus I", "reciprocal", [mori("SLF I")]),
      C("sfg-l", "Superior frontal gyrus", "superior longitudinal fasciculus I", "reciprocal", [mori("SLF I, parietal origin")]),
      C("cun-m", "Cuneus", "parieto-occipital association fibers", "reciprocal", [mai("parieto-occipital association plates")]),
      C("spl-l", "Superior parietal lobule", "rich-club structural backbone", "reciprocal", [rich("superior parietal cortex among the rich-club hubs")]),
      FC("ips-l", "Intraparietal sulcus", [yeo("dorsal attention network: superior parietal with intraparietal cortex")]),
    ],
  },
  {
    id: "pcun-m",
    connections: [
      C("cg-m-2", "Cingulate gyrus, posterior", "cingulum bundle", "reciprocal", [mori("cingulum bundle, parietal arm")]),
      C("spl-l", "Superior parietal lobule", "short association fibers of the precuneus", "reciprocal", [mori("short association fibers, medial parietal")]),
      C("pcun-m", "Precuneus", "rich-club structural backbone", "reciprocal", [rich("precuneus: the principal cortical rich-club hub")]),
      FC("ba10-l", "BA 10 - frontopolar", [raichle01("posterior midline with anterior midline default-mode coupling"), yeo("default network: precuneus with medial prefrontal cortex")]),
      FC("ang-l", "Angular gyrus", [yeo("default network: precuneus with angular gyrus")]),
    ],
  },
  {
    id: "smg-l",
    connections: [
      C("ifgop-l", "Inferior frontal gyrus, opercular part", "superior longitudinal fasciculus III", "reciprocal", [mori("SLF III")]),
      C("stg-l", "Superior temporal gyrus", "arcuate fasciculus, posterior segment", "reciprocal", [mori("arcuate fasciculus, posterior segment")]),
      C("mfg-l", "Middle frontal gyrus", "superior longitudinal fasciculus II", "reciprocal", [mori("SLF II")]),
      FC("tp-l", "Temporal pole", [yeo("ventral attention network: temporoparietal junction coupling")]),
    ],
  },
  {
    id: "ang-l",
    connections: [
      C("stg-l", "Superior temporal gyrus", "arcuate fasciculus, long segment", "reciprocal", [mori("arcuate fasciculus"), gaz("ch. 11, Language")]),
      C("mfg-l", "Middle frontal gyrus", "superior longitudinal fasciculus II", "reciprocal", [mori("SLF II")]),
      C("ocp-m", "Occipital pole", "inferior longitudinal fasciculus, parietal arm", "reciprocal", [mori("ILF and parieto-occipital association")]),
      FC("pcun-m", "Precuneus", [yeo("default network: angular gyrus with precuneus/posterior cingulate")]),
      FC("mfg-l", "Middle frontal gyrus", [menon11("central executive network: posterior parietal with dorsolateral prefrontal cortex")]),
    ],
  },
  {
    id: "ips-l",
    connections: [
      C("spl-l", "Superior parietal lobule", "U-fibers of the intraparietal territory", "reciprocal", [mori("short association fibers, parietal")]),
      C("mog-l", "Middle occipital gyrus", "parieto-occipital association fibers", "reciprocal", [mai("parieto-occipital association plates")]),
      FC("ba8-l", "BA 8 - frontal eye field", [yeo("dorsal attention network: intraparietal with frontal eye field")]),
      FC("fug-l", "Fusiform gyrus", [yeo("dorsal attention-visual coupling across the intraparietal sulcus")]),
    ],
  },
  {
    id: "pos-m",
    connections: [
      C("spl-l", "Superior parietal lobule", "U-fibers of the parieto-occipital territory", "reciprocal", [mori("short association fibers")]),
      C("mog-l", "Middle occipital gyrus", "U-fibers crossing the parieto-occipital sulcus", "reciprocal", [mori("short association fibers")]),
    ],
  },
  {
    id: "ba1-r",
    connections: [
      C("th-l", "Thalamus", "thalamocortical radiation to S1", "afferent", [kandel("ch. 21, Somatosensory")]),
      C("ba4-r", "BA 4 - primary motor", "U-fibers of the central region", "reciprocal", [mori("short association fibers, central region")]),
      FC("prg-l", "Precentral gyrus", [yeo("somatomotor network, right-hemisphere sensorimotor coupling")]),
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
    id: "ipocs-l",
    connections: [
      C("pog-l", "Postcentral gyrus", "U-fibers of the postcentral territory", "reciprocal", [mori("short association fibers")]),
      C("spl-l", "Superior parietal lobule", "U-fibers of the superior parietal territory", "reciprocal", [mori("short association fibers")]),
    ],
  },
];
