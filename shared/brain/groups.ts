// shared/brain/groups.ts — subregion structure WITHOUT inheritance (brief
// §3.1 extension, CEO question 2026-10-02: "how do you manage subregions?").
//
// THE LAW: anatomical parcellation is many-parented and overlapping — BA44
// is-a Brodmann area, is-part-of the inferior frontal gyrus, is-member-of
// VLPFC, sits-in frontal lobe, lives-in the left hemisphere. A class
// hierarchy cannot express that without lying; this is why Uberon/FMA/Allen
// model regions as INSTANCES with typed RELATION EDGES. So:
//   • BrainRegion instances stay leaf DATA (never subclasses).
//   • RegionGroup is a named node in a relation graph: anatomical (whole =
//     sum of parts), functional (a territory/composite), or system.
//   • Members reference region ids AND other group ids — hierarchy is a
//     walk, cycles are refused.
//   • Groups are SIDE-AGNOSTIC: the hemisphere is each member region's
//     facet. "VLPFC with left/right" = groupMembers("vlpfc", { side: "L" }).
import type { BrainRegionTyped } from "./brain.ts";

export const GROUP_RELATIONS = ["anatomical", "functional", "system"] as const;
export type GroupRelation = (typeof GROUP_RELATIONS)[number];

export function isGroupRelation(x: unknown): x is GroupRelation {
  return typeof x === "string" && (GROUP_RELATIONS as readonly string[]).includes(x);
}

export interface RegionGroup {
  readonly id: string;
  readonly label: string;
  readonly relation: GroupRelation;
  /** Region ids and/or other group ids (hierarchy by walk, cycles refused). */
  readonly members: readonly string[];
  /** Citation for the grouping (Mai pages / standard usage). */
  readonly cite?: string;
}

export interface GroupMemberRegion {
  readonly region: BrainRegionTyped;
  readonly via: readonly string[]; // group chain, e.g. ["pfc", "vlpfc"]
}

export interface GroupResolution {
  readonly regions: readonly GroupMemberRegion[];
  readonly groups: readonly string[]; // resolved subgroup ids, in walk order
}

export function regionGroupFromRaw(x: unknown): RegionGroup {
  const o = x as Record<string, unknown>;
  const id = o["id"] as string;
  const label = o["label"] as string;
  const relation = o["relation"];
  const members = o["members"] as readonly string[];
  if (typeof id !== "string" || id.length === 0) throw new Error("group: id required");
  if (typeof label !== "string" || label.length === 0) throw new Error(`group ${id}: label required`);
  if (!isGroupRelation(relation)) throw new Error(`group ${id}: unknown relation ${String(relation)}`);
  if (!Array.isArray(members) || members.length === 0 || members.some((m) => typeof m !== "string")) {
    throw new Error(`group ${id}: members must be a non-empty string array`);
  }
  const cite = typeof o["cite"] === "string" ? o["cite"] : undefined;
  return { id, label, relation, members, ...(cite ? { cite } : {}) };
}

export function groupRegistryFromRaw(x: unknown): ReadonlyMap<string, RegionGroup> {
  const o = x as { groups?: unknown };
  const list = o?.["groups"];
  if (!Array.isArray(list)) throw new Error("region-groups.json: expected { groups: [...] }");
  const map = new Map<string, RegionGroup>();
  for (const raw of list) {
    const g = regionGroupFromRaw(raw);
    if (map.has(g.id)) throw new Error(`group ${g.id}: duplicate id`);
    map.set(g.id, g);
  }
  return map;
}

/** Resolve a group to its leaf regions (recursing into subgroups, deduping,
    refusing unknown ids and cycles). side filters by the member's facet. */
export function resolveGroup(
  groups: ReadonlyMap<string, RegionGroup>,
  regions: ReadonlyMap<string, BrainRegionTyped>,
  groupId: string,
  opts: { recursive?: boolean; side?: "L" | "R" | "M" } = {},
): GroupResolution {
  const seen = new Set<string>();
  const byId = new Map<string, GroupMemberRegion>();
  const groupOrder: string[] = [];
  const walk = (id: string, via: readonly string[]): void => {
    if (seen.has(id)) return;
    seen.add(id);
    const group = groups.get(id);
    if (group) {
      groupOrder.push(id);
      for (const m of group.members) walk(m, [...via, id]);
      return;
    }
    const region = regions.get(id);
    if (!region) throw new Error(`group ${groupId}: unknown member "${id}"`);
    if (opts.side && region.side !== opts.side) return;
    byId.set(id, { region, via });
  };
  walk(groupId, []);
  return {
    regions: [...byId.values()],
    groups: groupOrder.filter((g) => g !== groupId),
  };
}

/** Reverse index: which groups reference this region (directly). */
export function groupsOfRegion(
  groups: ReadonlyMap<string, RegionGroup>,
  regionId: string,
): readonly RegionGroup[] {
  return [...groups.values()].filter((g) => g.members.includes(regionId));
}
