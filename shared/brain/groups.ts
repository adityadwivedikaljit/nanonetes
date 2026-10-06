// shared/brain/groups.ts — subpart structure WITHOUT inheritance (brief
// §3.1 extension, CEO question 2026-10-02: "how do you manage subregions?").
//
// THE LAW: anatomical parcellation is many-parented and overlapping — BA44
// is-a Brodmann area, is-part-of the inferior frontal gyrus, is-member-of
// VLPFC, sits-in frontal lobe, lives-in the left hemisphere. A class
// hierarchy cannot express that without lying; this is why Uberon/FMA/Allen
// model parts as INSTANCES with typed RELATION EDGES. So:
//   • BrainPart instances stay leaf DATA (never subclasses).
//   • PartGroup is a named node in a relation graph: anatomical (whole =
//     sum of parts), functional (a territory/composite), or system.
//   • Members reference part ids AND other group ids — hierarchy is a
//     walk, cycles are refused.
//   • Groups are SIDE-AGNOSTIC: the hemisphere is each member part's
//     facet. "VLPFC with left/right" = groupMembers("vlpfc", { side: "L" }).
import type { AnchoredPartTyped } from "./brain.ts";

export const GROUP_RELATIONS = ["anatomical", "functional", "system"] as const;
export type GroupRelation = (typeof GROUP_RELATIONS)[number];

export function isGroupRelation(x: unknown): x is GroupRelation {
  return typeof x === "string" && (GROUP_RELATIONS as readonly string[]).includes(x);
}

export interface PartGroup {
  readonly id: string;
  readonly label: string;
  readonly relation: GroupRelation;
  /** Part ids and/or other group ids (hierarchy by walk, cycles refused). */
  readonly members: readonly string[];
  /** Citation for the grouping (Mai pages / standard usage). */
  readonly cite?: string;
}

export interface GroupMemberPart {
  readonly part: AnchoredPartTyped;
  readonly via: readonly string[]; // group chain, e.g. ["pfc", "vlpfc"]
}

export interface GroupResolution {
  readonly parts: readonly GroupMemberPart[];
  readonly groups: readonly string[]; // resolved subgroup ids, in walk order
}

export function partGroupFromRaw(x: unknown): PartGroup {
  const o = x as Record<string, unknown>;
  const id = o["id"] as string;
  const label = o["label"] as string;
  const relation = o["relation"];
  const members = o["members"] as readonly string[];
  if (typeof id !== "string" || id.length === 0) throw new Error("group: id required");
  if (typeof label !== "string" || label.length === 0) throw new Error(`group ${id}: label required`);
  if (!isGroupRelation(relation)) throw new Error(`group ${id}: unknown relation ${String(relation)}`);
  if (!Array.isArray(members) || members.length === 0 || members.some((m: string) => typeof m !== "string")) {
    throw new Error(`group ${id}: members must be a non-empty string array`);
  }
  const cite = typeof o["cite"] === "string" ? o["cite"] : undefined;
  return { id, label, relation, members, ...(cite ? { cite } : {}) };
}

export function groupRegistryFromRaw(x: unknown): ReadonlyMap<string, PartGroup> {
  const o = x as { groups?: unknown };
  const list = o?.["groups"];
  if (!Array.isArray(list)) throw new Error("region-groups.json: expected { groups: [...] }");
  const map = new Map<string, PartGroup>();
  for (const raw of list) {
    const g = partGroupFromRaw(raw);
    if (map.has(g.id)) throw new Error(`group ${g.id}: duplicate id`);
    map.set(g.id, g);
  }
  return map;
}

/** Resolve a group to its leaf regions (recursing into subgroups, deduping,
    refusing unknown ids and cycles). side filters by the member's facet. */
export function resolveGroup(
  groups: ReadonlyMap<string, PartGroup>,
  parts: ReadonlyMap<string, AnchoredPartTyped>,
  groupId: string,
  opts: { recursive?: boolean; side?: "L" | "R" | "M" } = {},
): GroupResolution {
  const seen = new Set<string>();
  const byId = new Map<string, GroupMemberPart>();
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
    const part = parts.get(id);
    if (!part) throw new Error(`group ${groupId}: unknown member "${id}"`);
    if (opts.side && part.side !== opts.side) return;
    byId.set(id, { part, via });
  };
  walk(groupId, []);
  return {
    parts: [...byId.values()],
    groups: groupOrder.filter((g) => g !== groupId),
  };
}

/** Reverse index: which groups reference this region (directly). */
export function groupsOfPart(
  groups: ReadonlyMap<string, PartGroup>,
  partId: string,
): readonly PartGroup[] {
  return [...groups.values()].filter((g) => g.members.includes(partId));
}
