// packages/mindlink/records/connectome-limbic.ts — B1: the tract-level
// connectomes of the limbic family (cingulate, paraolfactory, insular and
// medial frontal-limbic territories). Edge law as in connectome-frontal.ts.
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
const yeo = (s: string) => ({ ...SOURCES.yeo2011, locator: s } as Citation);
const rich = (s: string) => ({ ...SOURCES.vhs2011, locator: s } as Citation);
const nolte = (ch: string) => ({ ...SOURCES.nolte, locator: ch } as Citation);
const craig = (ch: string) => ({ ...SOURCES.craig, locator: ch } as Citation);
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

export const connectomeLimbic: readonly RegionConnectomeRecord[] = [
  {
    id: "cg-m",
    connections: [
      C("phg-l", "Parahippocampal gyrus", "cingulum bundle, full arc", "reciprocal", [mori("cingulum bundle")]),
      C("hi-l", "Hippocampus", "cingulum bundle, caudal arm", "reciprocal", [mori("cingulum bundle")]),
      C("scg-m", "Subcallosal gyrus", "cingulum bundle, rostral arm", "reciprocal", [mori("cingulum bundle, subgenual arm")]),
      C("ins-l", "Insular cortex", "cingulate-insular short association system", "reciprocal", [nolte("ch. 34")]),
      FC("ins-l", "Insular cortex", [menonU("salience network: anterior cingulate with anterior insula — the toggle's two hubs")]),
      FC("ba9-l", "BA 9 - dorsolateral prefrontal", [menon11("triple-network model: salience network coupling to central executive")]),
    ],
  },
  {
    id: "cg-m-2",
    connections: [
      C("pcun-m", "Precuneus", "cingulum bundle, parietal arm", "reciprocal", [mori("cingulum bundle")]),
      C("hi-l", "Hippocampus", "cingulum bundle, temporal arm", "reciprocal", [mori("cingulum bundle")]),
      C("th-l", "Thalamus", "rich-club structural backbone (posterior cingulate-thalamic)", "reciprocal", [rich("posterior cingulate cortex: a principal rich-club hub; the backbone interconnects them")]),
      FC("pcun-m", "Precuneus", [raichle01("posterior cingulate and precuneus: the default mode's metabolic core")]),
      FC("hi-l", "Hippocampus", [yeo("default network: posterior cingulate with hippocampal coupling")]),
    ],
  },
  {
    id: "icg-m",
    connections: [
      C("hi-l", "Hippocampus", "cingulum bundle, isthmic arm into the parahippocampal gyrus", "efferent", [mori("cingulum bundle, temporal continuation")]),
      C("phg-l", "Parahippocampal gyrus", "cingulum bundle, isthmic arm", "efferent", [mai("isthmus of the cingulate gyrus plates")]),
    ],
  },
  {
    id: "ptg-m",
    connections: [
      C("ob-l", "Olfactory bulb & tract", "olfactory tract termination on the paraterminal gyrus", "afferent", [kandel("ch. 32, Smell: primary olfactory cortex")]),
      C("scg-m", "Subcallosal gyrus", "paraolfactory association fibers", "reciprocal", [mai("paraterminal and subcallosal plates")]),
    ],
  },
  {
    id: "scg-m",
    connections: [
      C("hy", "hypothalamus", "medial forebrain bundle, subcallosal component", "efferent", [nolte("ch. 25; limbic-hypothalamic pathways")]),
      C("cg-m", "Cingulate gyrus, anterior", "cingulum bundle, subgenual arm", "reciprocal", [mori("cingulum bundle")]),
      FC("amg-l", "Amygdala", [yeo("limbic network: subgenual/medial prefrontal with amygdala")]),
    ],
  },
  {
    id: "pcg-m",
    connections: [
      C("pcun-m", "Precuneus", "cingulum bundle, dorsal arm", "reciprocal", [mori("cingulum bundle")]),
      C("cg-m", "Cingulate gyrus, anterior", "cingulum bundle", "reciprocal", [mori("cingulum bundle")]),
      FC("pcun-m", "Precuneus", [raichle01("paracingulate and posterior midline default-mode coupling")]),
    ],
  },
  {
    id: "hf-l",
    connections: [
      C("hi-l", "Hippocampus", "hippocampal fissure territory (molecular layer continuity)", "reciprocal", [mai("hippocampal formation plates")]),
      C("ec-l", "Entorhinal cortex", "entorhinal perforant arrangement across the fissure territory", "reciprocal", [kandel("ch. 66, Hippocampus")]),
    ],
  },
  {
    id: "ins-l",
    connections: [
      C("th-l", "Thalamus", "thalamo-insular projections (spinothalamic relay continuation)", "afferent", [craig("ch. 6-9; spinothalamic and thalamo-insular pathway")]),
      C("amg-l", "Amygdala", "insular-amygdaloid association fibers", "reciprocal", [nolte("ch. 34")]),
      C("ifgop-l", "Inferior frontal gyrus, opercular part", "extreme capsule fiber system", "reciprocal", [nolte("ch. 34; extreme capsule")]),
      FC("cg-m", "Cingulate gyrus, anterior", [menonU("salience network: anterior insula with anterior cingulate — switching between default and executive networks")]),
      FC("ba9-l", "BA 9 - dorsolateral prefrontal", [menon11("salience-to-central-executive coupling via the insula")]),
    ],
  },
  {
    id: "lf-l",
    connections: [
      C("ins-l", "Insular cortex", "opercular-insular U-fibers across the lateral fissure", "reciprocal", [mai("lateral fissure and insula plates")]),
      C("stg-l", "Superior temporal gyrus", "U-fibers of the superior temporal plane", "reciprocal", [mori("short association fibers")]),
    ],
  },
  {
    id: "cis-l",
    connections: [
      C("ins-l", "Insular cortex", "circular sulcus territory U-fibers", "reciprocal", [mai("circular sulcus of the insula plates")]),
      C("ifgop-l", "Inferior frontal gyrus, opercular part", "opercular U-fibers", "reciprocal", [mai("opercular-insular plates")]),
    ],
  },
  {
    id: "ba25-m",
    connections: [
      C("hy", "hypothalamus", "medial forebrain bundle, subgenual component", "efferent", [nolte("ch. 25; subgenual-hypothalamic autonomic pathway")]),
      C("scg-m", "Subcallosal gyrus", "subgenual association fibers", "reciprocal", [mai("subgenual cingulate plates")]),
      FC("cg-m", "Cingulate gyrus, anterior", [menonU("subgenual cingulate within the salience-autonomic coupling of the anterior cingulate")]),
    ],
  },
];
