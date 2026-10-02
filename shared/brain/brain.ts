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

export function brainFromData(regions: unknown, structures: unknown): Brain {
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

  const categories = new Map<string, StructureCategory>();
  for (const s of index.items) {
    const list: BrainStructure[] = [...(categories.get(s.category)?.structures ?? [])];
    list.push(s);
    categories.set(s.category, { name: s.category, structures: list });
  }

  const byId = new Map(typed.map((r) => [r.id, r] as const));
  const lobeIndex = new Map(lobes);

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
