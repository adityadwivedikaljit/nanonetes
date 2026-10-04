// packages/mindlink/partonomy.ts — the part-whole lattice of MindLink.
//
// THE PARTONOMY LAW (CEO ruling 2026-10-04): every entity is a typed object
// that knows (a) which entities it is PART OF, at which LEVEL of the
// hierarchy, and (b) which entities are PART OF IT. No string lookups —
// every relation resolves to a typed node.
//
// Levels of the structural lattice (nearest → broadest):
//   entity   the object itself (a lateralized region instance)
//   group    curated family (VLPFC, striatum, medial temporal, DMN, …)
//   lobe     FrontalLobe, TemporalLobe, …
//   hemisphere
//   brain    the aggregate root

import { LOBES } from "./lobes.ts";

export type PartonomyLevel =
  | "entity"
  | "group"
  | "lobe"
  | "hemisphere"
  | "brain";

export interface PartRef {
  readonly id: string;
  readonly level: PartonomyLevel;
  readonly label: string;
}

export interface PartonomyRelations {
  /** Entities this entity is PART OF, nearest → broadest:
      [groups…, lobe, hemisphere, Brain]. */
  readonly partOf: readonly PartRef[];
  /** Entities that are PART OF this entity (subparts, members). */
  readonly hasParts: readonly PartRef[];
  /** The entity's own depth kind. */
  readonly level: PartonomyLevel;
}

/** One curated group of record (shape mirrors region-groups.json entries
    as parsed by the shared layer). */
export interface GroupOfRecord {
  readonly id: string;
  readonly label: string;
  readonly relation: "anatomical" | "functional" | "system";
  readonly members: readonly string[];
}

/** Region-id → its group memberships, precomputed once from the 36 groups
    of record (shared/brain/region-groups.json → parsed groups). */
export function groupMembershipIndex(
  groups: readonly GroupOfRecord[],
): ReadonlyMap<string, readonly GroupOfRecord[]> {
  const idx = new Map<string, GroupOfRecord[]>();
  for (const g of groups) {
    for (const m of g.members) {
      // groups may nest other group ids — those are group→group edges,
      // tracked separately from region membership.
      if (!idx.has(m)) idx.set(m, []);
      idx.get(m)!.push(g);
    }
  }
  return idx;
}

/** Part-whole relations for a REGION of record: its lobe, its hemisphere,
    every curated group containing it, and the Brain root. */
export function partonomyForRegion(
  regionId: string,
  lobeKey: string,
  side: "L" | "R" | "M",
  membership: ReadonlyMap<string, readonly GroupOfRecord[]>,
): PartonomyRelations {
  const lobe = LOBES.find((l) => l.key === lobeKey);
  if (!lobe) throw new Error(`unknown lobe key ${lobeKey}`);
  const partOf: PartRef[] = [];
  for (const g of membership.get(regionId) ?? []) {
    partOf.push({ id: g.id, level: "group", label: g.label });
  }
  partOf.push({ id: `lobe-${lobeKey}`, level: "lobe", label: lobe!.label });
  if (side === "M") {
    partOf.push(
      { id: "hemisphere-L", level: "hemisphere", label: "Left hemisphere" },
      { id: "hemisphere-R", level: "hemisphere", label: "Right hemisphere" },
    );
  } else {
    partOf.push({ id: `hemisphere-${side}`, level: "hemisphere", label: side === "L" ? "Left hemisphere" : "Right hemisphere" });
  }
  partOf.push({ id: "brain", level: "brain", label: "Brain" });
  // groups the region HAS as subparts: none — leaf regions have no parts.
  return { partOf, hasParts: [], level: "entity" };
}

/** Part-whole relations for a GROUP of record: its region members are its
    hasParts; its parent lobe-family comes from its members' lobes. */
export function partonomyForGroup(
  groupId: string,
  label: string,
  memberIds: readonly string[],
  regionLobe: ReadonlyMap<string, string>,
): PartonomyRelations {
  const partOf: PartRef[] = [];
  const lobeSet = new Set<string>();
  for (const id of memberIds) {
    const lobeKey = regionLobe.get(id);
    if (lobeKey && !lobeSet.has(lobeKey)) { lobeSet.add(lobeKey); partOf.push(lobeRefFor(lobeKey)); }
  }
  partOf.push({ id: "brain", level: "brain", label: "Brain" });
  const hasParts: PartRef[] = memberIds.map((id) => ({ id, level: "entity" as const, label: id }));
  return { partOf, hasParts, level: "group" };
}

function ok(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

function lobeRefFor(lobeKey: string): PartRef {
  const lobe = LOBES.find((l) => l.key === lobeKey);
  if (!lobe) throw new Error(`unknown lobe key ${lobeKey}`);
  return { id: `lobe-${lobeKey}`, level: "lobe", label: lobe.label };
}

/** Universal accessor on the partonomy: resolve an id of record. */
export function node(
  id: string,
  regionIndex: ReadonlyMap<string, { label: string; lobeKey: string }>,
  groupIndex: ReadonlyMap<string, { label: string; members: readonly string[] }>,
): PartRef | undefined {
  if (regionIndex.has(id)) return { id, level: "entity", label: regionIndex.get(id)!.label };
  if (groupIndex.has(id)) return { id, level: "group", label: groupIndex.get(id)!.label };
  if (id === "brain") return { id, level: "brain", label: "Brain" };
  return undefined;
}
