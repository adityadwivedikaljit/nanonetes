// packages/mindlink/connectome.ts — the connectome registry (roadmap 027,
// Phase B): tract-level Connection records for the 109 region rows of record,
// resolved to their RegionInstance domain objects and BOUND as knowledge
// (architecture charter §5: knowledge hangs off the entity).
//
// THE MODALITY LAW (connectivity.ts): structural, tract-tracing, functional
// and electrophysiological edges are different species — recorded separately,
// never merged. Wave B1 carries named-tract structural anatomy (Mori, Mai,
// Duvernoy, Kandel) plus the canonical functional couplings stated by the
// held papers (Raichle 2001, Yeo 2011, Menon 2011, Menon & Uddin 2010,
// van den Heuvel & Sporns 2011).
import { REGION_INSTANCES } from "./regions.generated.ts";
import { bindKnowledge, type RegionInstance } from "./core.ts";
import { connectomeOf, type Connectome, type Connection } from "./connectivity.ts";
import { connectomeFrontal } from "./records/connectome-frontal.ts";
import { connectomeParietal } from "./records/connectome-parietal.ts";
import { connectomeTemporal } from "./records/connectome-temporal.ts";
import { connectomeOccipital } from "./records/connectome-occipital.ts";
import { connectomeLimbic } from "./records/connectome-limbic.ts";
import { connectomeDeep } from "./records/connectome-deep.ts";
import { connectomeBrainstem } from "./records/connectome-brainstem.ts";
import { connectomeCerebellum } from "./records/connectome-cerebellum.ts";
import { connectomeFunctional } from "./records/connectome-functional.ts";

interface IdKeyedConnectomeRecord {
  /** The region instance id of record this connectome hangs from. */
  readonly id: string;
  readonly connections: readonly Connection[];
}

const familyRecords: readonly IdKeyedConnectomeRecord[] = [
  ...connectomeFrontal, ...connectomeParietal, ...connectomeTemporal,
  ...connectomeOccipital, ...connectomeLimbic, ...connectomeDeep,
  ...connectomeBrainstem, ...connectomeCerebellum, ...connectomeFunctional,
];

const instancesById = new Map<string, RegionInstance>(
  REGION_INSTANCES.map((i) => [i.id, i]),
);

// merge by id of record: B2's FC supplements CONCAT onto B1's tract edges
// (duplicated ids are families of one entity, not conflicts)
const edgesById = new Map<string, Connection[]>();
for (const r of familyRecords) {
  const edges = edgesById.get(r.id) ?? [];
  edges.push(...r.connections);
  edgesById.set(r.id, edges);
}

const registry = new Map<string, Connectome>();
for (const [id, edges] of edgesById) {
  const c = connectomeOf(edges);
  registry.set(id, c);
  const instance = instancesById.get(id);
  if (instance) bindKnowledge(instance, c); // the entity itself now carries its wiring
}

/** The connectome of a region instance id, if authored. */
export function connectomeFor(instanceId: string): Connectome | undefined {
  return registry.get(instanceId);
}

/** Instance ids of record carrying an authored connectome. */
export const authoredConnectomes: readonly string[] = [...registry.keys()];

/** Ids of record with no authored connectome yet — the explicit pending
    worklist (no-fabrication law: absent = pending, never invented). */
export function pendingConnectomes(allInstanceIds: readonly string[]): readonly string[] {
  return allInstanceIds.filter((id) => !registry.has(id));
}

/** Total authored edges across the registry. */
export const authoredConnectionCount: number = familyRecords.reduce(
  (n, r) => n + r.connections.length,
  0,
);
