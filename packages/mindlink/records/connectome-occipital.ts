// packages/mindlink/records/connectome-occipital.ts — B1: the tract-level
// connectomes of the occipital family. Edge law as in connectome-frontal.ts.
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

export const connectomeOccipital: readonly RegionConnectomeRecord[] = [
  {
    id: "ocp-m",
    connections: [
      C("th-l", "Thalamus", "optic radiation (LGN to V1)", "afferent", [kandel("ch. 26, Vision: lateral geniculate to primary visual cortex")]),
      C("sog-l", "Superior occipital gyrus", "U-fibers of the occipital convexity", "reciprocal", [mori("short association fibers, occipital")]),
      C("spl-l", "Superior parietal lobule", "superior longitudinal fasciculus, occipital arm", "reciprocal", [mori("SLF, occipital component")]),
      FC("mog-l", "Middle occipital gyrus", [yeo("visual network: occipital pole intrinsic coupling")]),
    ],
  },
  {
    id: "cun-m",
    connections: [
      C("cs-m", "Calcarine sulcus", "U-fibers of the calcarine territory", "reciprocal", [mai("cuneus and calcarine plates")]),
      C("spl-l", "Superior parietal lobule", "parieto-occipital association fibers", "reciprocal", [mai("parieto-occipital plates")]),
      FC("ba18-m", "BA 18/19 - visual association", [yeo("visual network: cuneal association coupling")]),
    ],
  },
  {
    id: "lgg-m",
    connections: [
      C("cs-m", "Calcarine sulcus", "U-fibers of the lingual territory", "reciprocal", [mai("lingual gyrus and calcarine plates")]),
      C("phg-l", "Parahippocampal gyrus", "lingual-parahippocampal continuity of the ventral bank", "reciprocal", [mai("medial occipitotemporal plates")]),
      FC("ba18-m", "BA 18/19 - visual association", [yeo("visual network: lingual association coupling")]),
    ],
  },
  {
    id: "sog-l",
    connections: [
      C("ips-l", "Intraparietal sulcus", "parieto-occipital association fibers (dorsal stream corridor)", "reciprocal", [gaz("ch. 6, Object Recognition; dorsal stream anatomy"), mori("parieto-occipital association")]),
      C("mog-l", "Middle occipital gyrus", "U-fibers of the superior occipital territory", "reciprocal", [mori("short association fibers")]),
      FC("ips-l", "Intraparietal sulcus", [yeo("dorsal attention-visual coupling: superior occipital with IPS")]),
    ],
  },
  {
    id: "mog-l",
    connections: [
      C("fug-l", "Fusiform gyrus", "vertical occipital fasciculus", "reciprocal", [mori("vertical occipital fasciculus"), gaz("ch. 6, Object Recognition")]),
      C("ips-l", "Intraparietal sulcus", "superior longitudinal fasciculus, occipital arm", "reciprocal", [mori("SLF, occipital component")]),
      C("iog-l", "Inferior occipital gyrus", "U-fibers of the middle occipital territory", "reciprocal", [mori("short association fibers")]),
      FC("ba17-m", "BA 17 - primary visual", [yeo("visual network: extrastriate-striate intrinsic coupling")]),
    ],
  },
  {
    id: "iog-l",
    connections: [
      C("itg-l", "Inferior temporal gyrus", "inferior longitudinal fasciculus", "reciprocal", [mori("ILF, occipital origin")]),
      C("fug-l", "Fusiform gyrus", "inferior longitudinal fasciculus and U-fibers", "reciprocal", [mori("ILF")]),
      FC("mog-l", "Middle occipital gyrus", [yeo("visual network: ventral occipital coupling")]),
    ],
  },
  {
    id: "cs-m",
    connections: [
      C("ba17-m", "BA 17 - primary visual", "calcarine cortex U-fibers", "reciprocal", [mai("calcarine sulcus plates: primary visual cortex of the calcarine bank")]),
      C("lgg-m", "Lingual gyrus", "U-fibers of the calcarine territory", "reciprocal", [mai("calcarine and lingual plates")]),
      C("cun-m", "Cuneus", "U-fibers of the calcarine territory", "reciprocal", [mai("calcarine and cuneal plates")]),
    ],
  },
  {
    id: "tos-l",
    connections: [
      C("mog-l", "Middle occipital gyrus", "U-fibers of the transverse occipital territory", "reciprocal", [mori("short association fibers")]),
      C("ips-l", "Intraparietal sulcus", "parieto-occipital association fibers", "reciprocal", [mori("parieto-occipital association")]),
    ],
  },
  {
    id: "ba17-m",
    connections: [
      C("th-l", "Thalamus", "optic radiation (LGN to V1)", "afferent", [kandel("ch. 26, Vision: geniculostriate pathway")]),
      C("ba18-m", "BA 18/19 - visual association", "U-fibers of the striate-extrastriate border", "efferent", [kandel("ch. 26; V1 to V2/V3 feedforward projection")]),
      C("ocp-m", "Occipital pole", "callosal fibers through the splenium", "reciprocal", [kandel("ch. 26; transcallosal visual coupling")]),
      FC("ba18-m", "BA 18/19 - visual association", [yeo("visual network: primary and association visual intrinsic coupling")]),
    ],
  },
  {
    id: "ba18-m",
    connections: [
      C("ba17-m", "BA 17 - primary visual", "U-fibers of the striate-extrastriate border", "afferent", [kandel("ch. 26; V1 to extrastriate feedforward")]),
      C("fug-l", "Fusiform gyrus", "inferior longitudinal fasciculus and vertical occipital fibers", "efferent", [mori("ILF and vertical occipital fasciculus")]),
      C("ips-l", "Intraparietal sulcus", "parieto-occipital association fibers", "efferent", [gaz("ch. 6; dorsal stream origin")]),
      FC("mog-l", "Middle occipital gyrus", [yeo("visual network: association visual coupling")]),
    ],
  },
];
