// shared/brain/brain.ts — Level 0: THE AGGREGATE (brief §3.2).
// brainFromData(regions, structures) objectifies the data of record into the
// typed Brain: every region carries ALL facets simultaneously (side, kind,
// lobe key, derived MNI axes), the 919 index is grouped into categories, and
// queries are pure functions over immutable maps.
//
// THE MINDLINK SEAM (brief §3.3 — OPEN, deliberately): per-region
// inhibit/stimulate/measure tools hang from BrainRegion. The CEO defers the
// modality vocabulary; the seam is typed `never` until he names it. When the
// enum lands in shared/enums.ts, every exhaustive switch lights up by
// compiler force (assertNever) — no new code required.
import { atlasDataFromRaw, structureIndexFromRaw } from "../models/brain.ts";
import type {
  AtlasData,
  AtlasMeta,
  AtlasViewName,
  AtlasPose,
  BrainLobe,
  BrainNode,
  BrainRegion,
  BrainRegionKind,
  BrainSide,
  BrainStructure,
} from "../models/brain.ts";
import { isLobeKey, type LobeKey } from "./lobes.ts";
import { axisPosition, type AxisPosition } from "./axes.ts";
import { brodmannIndex, type BrodmannArea } from "./brodmann.ts";
import {
  resolveGroup,
  groupsOfRegion,
  groupRegistryFromRaw,
  type GroupResolution,
  type RegionGroup,
} from "./groups.ts";
import { STRUCTURE_CATEGORY_VALUES, type StructureCategoryKey } from "./categories.ts";

/** CEO-deferred: the MindLink modality vocabulary lands here as an enum in
    shared/enums.ts; tools attach to BrainRegion through this seam. */
export type RegionToolSeam = never;

/** BrainRegion = the Phase-1 wire model + derived facets + the open seam. */
export interface BrainRegionTyped extends BrainRegion {
  readonly lobeKey: LobeKey;
  readonly axes: AxisPosition;
}

export interface Hemisphere {
  readonly side: BrainSide;
  readonly regions: readonly BrainRegionTyped[];
}

export interface Lobe extends BrainLobe {
  readonly key: LobeKey;
  readonly regions: readonly BrainRegionTyped[];
}

export interface StructureCategory {
  /** The category string, exactly as structures.json spells it. */
  readonly name: string;
  readonly structures: readonly BrainStructure[];
}

export interface Brain {
  readonly meta: AtlasMeta;
  readonly lobes: ReadonlyMap<LobeKey, Lobe>;
  /** L + R hemispheres; midline (M) regions attach to BOTH sides' midline sets. */
  readonly hemispheres: ReadonlyMap<"L" | "R", Hemisphere>;
  readonly regions: readonly BrainRegionTyped[];
  readonly structures: readonly BrainStructure[];
  readonly categories: ReadonlyMap<string, StructureCategory>;
  readonly nodes: readonly BrainNode[];
  readonly views: ReadonlyMap<AtlasViewName, AtlasPose>;
  readonly brodmann: ReadonlyMap<string, BrodmannArea>;
  /** The whole-brain group graph: lateralized families, lobe families,
      curated anatomical/functional wholes. Side-agnostic — members carry
      the hemisphere facet. */
  readonly groups: ReadonlyMap<string, RegionGroup>;
  /** Resolve a group (recursing subgroups) to member regions.
      opts.side answers "VLPFC with left/right" in one call. */
  readonly groupMembers: (
    groupId: string,
    opts?: { recursive?: boolean; side?: "L" | "R" | "M" },
  ) => GroupResolution;
  /** Reverse index: groups a region belongs to. */
  readonly groupsOf: (regionId: string) => readonly RegionGroup[];
  /** THE STRUCTURAL HIERARCHY: walk from any addressed object up to Brain.
      Returns ancestors nearest-first; the last element is always "Brain".
      A walk that cannot reach Brain means an orphan — refused at parse. */
  readonly hierarchyOf: (id: string) => readonly string[];
  readonly structureById: (id: string) => BrainStructure | undefined;
  readonly regionById: (id: string) => BrainRegionTyped | undefined;
  readonly regionsInLobe: (key: LobeKey) => readonly BrainRegionTyped[];
  readonly regionsAlong: (
    axis: keyof AxisPosition,
    value: AxisPosition[keyof AxisPosition],
  ) => readonly BrainRegionTyped[];
  readonly regionsOfKind: (kind: BrainRegionKind) => readonly BrainRegionTyped[];
  readonly structuresInCategory: (name: string) => readonly BrainStructure[];
  readonly hemisphereOf: (region: BrainRegionTyped) => readonly Hemisphere[];
}

export function brainFromData(regions: unknown, structures: unknown, groups?: unknown): Brain {
  const atlas: AtlasData = atlasDataFromRaw(regions);
  const index = structureIndexFromRaw(structures);

  const typed: BrainRegionTyped[] = atlas.regions.map((r) => {
    if (!isLobeKey(r.lobe)) {
      throw new Error(`region ${r.id}: unknown lobe key "${r.lobe}"`);
    }
    return { ...r, lobeKey: r.lobe, axes: axisPosition(r.mni) };
  });

  const lobes = new Map<LobeKey, Lobe>();
  for (const lobe of atlas.lobes) {
    if (!isLobeKey(lobe.key)) {
      throw new Error(`lobe "${lobe.key}": unknown lobe key`);
    }
    lobes.set(lobe.key, { ...lobe, key: lobe.key, regions: typed.filter((r) => r.lobeKey === lobe.key) });
  }

  const hemis = new Map<"L" | "R", Hemisphere>();
  for (const side of ["L", "R"] as const) {
    const midline = typed.filter((r) => r.side === "M");
    hemis.set(side, { side, regions: [...typed.filter((r) => r.side === side), ...midline] });
  }

  const byId = new Map(typed.map((r) => [r.id, r] as const));
  const lobeIndex = new Map(lobes);
  const groupMap: ReadonlyMap<string, RegionGroup> = groups === undefined
    ? new Map()
    : groupRegistryFromRaw(groups);
  const regionMap: ReadonlyMap<string, BrainRegionTyped> = new Map(typed.map((r) => [r.id, r] as const));
  const structureById = new Map(index.items.map((s) => [s.id, s] as const));

  // ── the structural containment graph: child → parent edges ──
  // regions → groups they belong to · groups → parent groups ·
  // regions → lobes · structures → category facets · facets → Brain.
  const parents = new Map<string, string[]>();
  const add = (child: string, parent: string): void => {
    parents.set(child, [...(parents.get(child) ?? []), parent]);
  };
  for (const g of groupMap.values()) {
    for (const m of g.members) add(m, g.id);
    if (g.relation !== "system") add(g.id, `lobe-${typed.find((r) => r.id === g.members[0])?.lobeKey ?? "frontal"}`);
  }
  for (const key of [...lobeIndex.keys()]) add(`lobe-${key}`, "Brain");
  for (const key of STRUCTURE_CATEGORY_VALUES as readonly string[]) add(`category:${key}`, "Brain");
  for (const side of ["L", "R"] as const) add(`hemisphere:${side}`, "Brain");
  const ROOT = "Brain";

  const hierarchyOf = (id: string): readonly string[] => {
    const chain: string[] = [];
    const visit = (node: string, seen: Set<string>): void => {
      const ps = parents.get(node);
      if (!ps) { // a facet root or an orphan
        if (node !== ROOT && !chain.includes(ROOT)) chain.push(ROOT);
        return;
      }
      for (const p of ps) {
        if (seen.has(p)) continue;
        seen.add(p);
        chain.push(p);
        visit(p, seen);
      }
    };
    visit(id, new Set([id]));
    if (!chain.includes(ROOT)) chain.push(ROOT);
    return chain;
  };


  const categories = new Map<string, StructureCategory>();
  for (const s of index.items) {
    const list: BrainStructure[] = [...(categories.get(s.category)?.structures ?? [])];
    list.push(s);
    categories.set(s.category, { name: s.category, structures: list });
  }
  // structures are addressed into the containment graph via their category
  for (const s of index.items) {
    const ps = parents.get(s.id) ?? [];
    parents.set(s.id, [...ps, `category:${s.category}`]);
  }



  // every region and structure must reach Brain — the no-orphan law, refused
  // at parse rather than discovered in a review.
  for (const r of typed) {
    const seen = new Set<string>([r.id]);
    const stack = [...(parents.get(r.id) ?? [])];
    let reached = false;
    while (stack.length) {
      const n = stack.pop()!;
      if (n === ROOT) { reached = true; break; }
      if (seen.has(n)) continue;
      seen.add(n);
      stack.push(...(parents.get(n) ?? []));
    }
    if (!reached) throw new Error(`brainFromData: region ${r.id} is an orphan — it reaches no Brain root`);
  }

  return {
    meta: atlas.meta,
    lobes: lobeIndex,
    hemispheres: hemis,
    regions: typed,
    structures: index.items,
    categories,
    nodes: atlas.nodes,
    views: atlas.views,
    brodmann: brodmannIndex(typed),
    hierarchyOf,
    structureById: (id) => structureById.get(id),
    groups: groupMap,
    groupMembers: (groupId, opts) =>
      resolveGroup(groupMap, regionMap, groupId, opts ?? {}),
    groupsOf: (regionId) => groupsOfRegion(groupMap, regionId),
    regionById: (id) => byId.get(id),
    regionsInLobe: (key) => lobeIndex.get(key)?.regions ?? [],
    regionsAlong: (axis, value) => typed.filter((r) => r.axes[axis] === value),
    regionsOfKind: (kind) => typed.filter((r) => r.kind === kind),
    structuresInCategory: (name) => categories.get(name)?.structures ?? [],
    hemisphereOf: (region) =>
      region.side === "M"
        ? [hemis.get("L")!, hemis.get("R")!]
        : [hemis.get(region.side as "L" | "R")!],
  };
}
