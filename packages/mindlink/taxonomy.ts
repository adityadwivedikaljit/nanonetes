// packages/mindlink/taxonomy.ts — the classification registry (runtime graph):
// which region classes belong to which system/network/group — queried from
// the generated classes + curated membership, not from strings.
import { SYSTEMS } from "./systems/generated.ts";
import { NETWORKS } from "./systems/networks.generated.ts";
import { LOBES } from "./lobes.ts";
import type { FunctionalSystem, CognitiveNetwork, RegionClassType, BrainRegionClass } from "./core/mod.ts";
import type { Lobe } from "./lobes.ts";

export const taxonomySystems: readonly FunctionalSystem[] = SYSTEMS;
export const taxonomyNetworks: readonly CognitiveNetwork[] = NETWORKS;
export const taxonomyLobes: readonly Lobe[] = LOBES;

/** Region classes belonging to a functional system (Auditory, Visual, …). */
export function regionsOfSystem(name: string): readonly RegionClassType[] {
  const s = SYSTEMS.find((s) => s.name === name || s.id === "system-" + name);
  return s ? s.members : [];
}

/** Region classes belonging to a cognitive network (DMN, CEN, Salience). */
export function regionsOfNetwork(name: string): readonly RegionClassType[] {
  const n = NETWORKS.find((n) => n.name === name || n.id === "network-" + name);
  return n ? n.members : [];
}

/** The systems a region class belongs to (identity = same class object). */
export function systemsOf(region: BrainRegionClass): readonly FunctionalSystem[] {
  return SYSTEMS.filter((s) => s.members.some((m) => m === (region as never)));
}

/** The networks a region class belongs to. */
export function networksOf(region: BrainRegionClass): readonly CognitiveNetwork[] {
  return NETWORKS.filter((n) => n.members.some((m) => m === (region as never)));
}
