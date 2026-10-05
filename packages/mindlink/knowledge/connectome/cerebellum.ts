// packages/mindlink/records/connectome-cerebellum.ts — B1: the tract-level
// connectomes of the cerebellar family. Edge law as in connectome-frontal.ts.
import type { Citation } from "../descriptions.ts";
import type { Connection } from "../connectivity.ts";
import { SOURCES } from "../sources.ts";

export interface RegionConnectomeRecord {
  readonly id: string;
  readonly connections: readonly Connection[];
}

const kandel = (ch: string) => ({ ...SOURCES.kandel, locator: ch } as Citation);
const duv = (p: string) => ({ ...SOURCES.duvernoy, locator: p } as Citation);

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

export const connectomeCerebellum: readonly RegionConnectomeRecord[] = [
  {
    id: "ch-l",
    connections: [
      C("th-l", "Thalamus", "superior cerebellar peduncle (dentatothalamic fibers)", "efferent", [duv("superior cerebellar peduncle"), kandel("ch. 42, Cerebellum: output to thalamus and cortex")]),
      C("pons-m", "Pons", "middle cerebellar peduncle (pontocerebellar fibers)", "afferent", [duv("middle cerebellar peduncle")]),
      C("md-m", "Medulla oblongata", "inferior cerebellar peduncle (spinocerebellar and olivocerebellar fibers)", "afferent", [duv("inferior cerebellar peduncle")]),
      C("dt-l", "Dentate nucleus", "dentate nucleus within the hemispheric white matter", "reciprocal", [duv("cerebellar nuclei")]),
    ],
  },
  {
    id: "ver-m",
    connections: [
      C("md-m", "Medulla oblongata", "inferior cerebellar peduncle (spinocerebellar, vermal)", "afferent", [duv("vermis and spinocerebellar fibers")]),
      C("mb-mes-m", "Midbrain", "superior cerebellar peduncle, vermian output", "efferent", [duv("superior cerebellar peduncle")]),
      C("4v-m", "Fourth ventricle", "vermian roof of the fourth ventricle", "reciprocal", [duv("fourth ventricle and vermis")]),
    ],
  },
  {
    id: "to-l",
    connections: [
      C("md-m", "Medulla oblongata", "inferior cerebellar peduncle, tonsillar connections (olivocerebellar)", "reciprocal", [duv("cerebellar tonsil and olivocerebellar system")]),
      C("ch-l", "Cerebellar hemisphere", "tonsillar attachment to the hemispheric biventer lobule", "reciprocal", [duv("tonsil and biventer lobule")]),
    ],
  },
];
