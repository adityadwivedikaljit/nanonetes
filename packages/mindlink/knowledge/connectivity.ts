import type { Citation } from "./descriptions.ts";
// packages/mindlink/connectivity.ts — the wiring layer of MindLink.
//
// THE MODALITY LAW: a connection is meaningless without its evidence
// modality. Structural (tractography/streamlined), tract-tracing
// (histological), functional (coactivation/metabolic), electrophysiological.
// Cross-modality numbers are never merged — a Diffusion MRI streamline
// count and an fMRI correlation are different species of fact.

export type { Citation } from "./descriptions.ts";

// THE VOCABULARY LAW (shared/enums.ts style): modalities are a closed
// const-map vocabulary + derived union + guard — the Modality Law's species
// of evidence, never free-text.
export const CONNECTION_MODALITIES = {
  structural: "diffusion MRI tractography (streamlines)",
  "tract-tracing": "histological tracer studies (non-human primate comparative)",
  functional: "task/rest fMRI coactivation",
  electrophysiologic: "invasive recording, CCEP",
} as const;

export type ConnectionModality = keyof typeof CONNECTION_MODALITIES;

export const CONNECTION_MODALITY_VALUES: readonly ConnectionModality[] =
  Object.keys(CONNECTION_MODALITIES) as readonly ConnectionModality[];

export function isConnectionModality(x: unknown): x is ConnectionModality {
  return typeof x === "string" && x in CONNECTION_MODALITIES;
}

export interface ConnectionStrength {
  /** Modality-native metric, e.g. streamline count ×10³, correlation r,
      t-value of CCEP amplitude — the unit names the metric. */
  readonly metric: string;
  readonly value: number;
  readonly dispersion?: { readonly kind: "sd" | "range" | "ci95"; readonly value: number };
  readonly n: number;
  readonly citation: Citation;
}

export interface Connection {
  /** Target region id of record (source = the entity carrying the connectome). */
  readonly to: string;
  readonly toName: string;
  readonly modality: ConnectionModality;
  /** Tract name where a named pathway carries the connection
      (e.g. "arcuate fasciculus", "uncinate fasciculus"). */
  readonly tract?: string;
  readonly strength?: ConnectionStrength;
  /** Directionality where established: efferent (outgoing), afferent (incoming),
      reciprocal. Unmarked = bidirectional/undirected evidence. */
  readonly direction?: "efferent" | "afferent" | "reciprocal";
  /** The citation law binds edges too: every connection cites its source of
      record (Mori tract anatomy, Duvernoy, Kandel, held papers). */
  readonly citations: readonly Citation[];
}

export interface Connectome {
  readonly edges: readonly Connection[];
  /** Outgoing connections (efferents). */
  efferents(): readonly Connection[];
  /** Incoming connections (afferents). */
  afferents(): readonly Connection[];
  /** Strongest N edges by native metric magnitude, any direction. */
  strongest(n: number): readonly Connection[];
  connectedTo(regionId: string): readonly Connection[];
}

export function connectomeOf(edges: readonly Connection[]): Connectome {
  return {
    edges,
    efferents: () => edges.filter((e) => e.direction === "efferent" || e.direction === "reciprocal"),
    afferents: () => edges.filter((e) => e.direction === "afferent" || e.direction === "reciprocal"),
    strongest: (n) => [...edges].sort((a, b) => (b.strength?.value ?? 0) - (a.strength?.value ?? 0)).slice(0, n),
    connectedTo: (regionId) => edges.filter((e) => e.to === regionId),
  };
}
