// shared/brain/brain.ts — Level 0: THE AGGREGATE over the ONE species.
// brainFromData(regionsRaw, structuresRaw, groups?) objectifies the data of
// record into the typed Brain: every part carries its facets (side, lobe key,
// morphology, derived MNI axes where anchored), the index is grouped into
// categories, and queries are pure functions over immutable maps. There are
// no "regions" and "structures" as kinds — only PARTS at two resolutions
// (anchored rows; index entries), one collection.
//
// THE MINDLINK SEAM (OPEN, deliberately): per-part inhibit/stimulate/measure
// tools hang from BrainPart. The CEO defers the modality vocabulary; the seam
// is typed `never` until he names it.
import { atlasDataFromRaw, partIndexFromRaw, type BrainPart } from "../models/brain.ts";
import type {
  AtlasMeta,
  AtlasViewName,
  AtlasPose,
  BrainLobe,
  BrainNode,
  BrainSide,
  PartMorphology,
} from "../models/brain.ts";
import { isLobeKey, type LobeKey } from "./lobes.ts";
import { axisPosition, type AxisPosition } from "./axes.ts";
import { brodmannIndex, type BrodmannArea } from "./brodmann.ts";
import {
  resolveGroup,
  groupsOfPart,
  groupRegistryFromRaw,
  type GroupResolution,
  type PartGroup,
} from "./groups.ts";
import { STRUCTURE_CATEGORY_VALUES } from "./categories.ts";

/** CEO-deferred: the MindLink modality vocabulary lands here as an enum in
    shared/enums.ts; tools attach to BrainPart through this seam. */
export type PartToolSeam = never;

/** A part with its derived facets (anchored rows carry lobeKey/axes). */
export interface PartTyped extends BrainPart {
  readonly lobeKey?: LobeKey;
  readonly axes?: AxisPosition;
}

/** The anchored (lateralized-row) view of a typed part — required fields
    re-declared to win over the optional base declarations. */
export interface AnchoredPartTyped extends PartTyped {
  readonly side: BrainSide;
  readonly morphology: PartMorphology;
  readonly lobe: string;
  readonly node: string;
  readonly pos: import("../models/brain.ts").Vec3;
  readonly normal: import("../models/brain.ts").Vec3;
  readonly mni: import("../models/brain.ts").Vec3;
  readonly lobeKey: LobeKey;
  readonly axes: AxisPosition;
}

export interface Hemisphere {
  readonly side: BrainSide;
  readonly parts: readonly AnchoredPartTyped[];
}

export interface Lobe extends BrainLobe {
  readonly key: LobeKey;
  readonly parts: readonly AnchoredPartTyped[];
}

export interface PartCategory {
  /** The category string, exactly as structures.json spells it. */
  readonly name: string;
  readonly parts: readonly BrainPart[];
}

export interface Brain {
  readonly meta: AtlasMeta;
  readonly lobes: ReadonlyMap<LobeKey, Lobe>;
  /** L + R hemispheres; midline (M) parts attach to BOTH sides' midline sets. */
  readonly hemispheres: ReadonlyMap<"L" | "R", Hemisphere>;
  /** THE collection: every part of record in one list — the 120 anchored rows
      (E2) plus the 919 index entries, deduplicated by id (anchored rows win
      the shared ids; the union count is asserted by the canaries). */
  readonly parts: readonly PartTyped[];
  /** The anchored subset (lateralized rows with coordinates). */
  readonly anchoredParts: readonly AnchoredPartTyped[];
  /** The index subset (the 919 Mai-index entries). */
  readonly indexParts: readonly BrainPart[];
  readonly categories: ReadonlyMap<string, PartCategory>;
  readonly nodes: readonly BrainNode[];
  readonly views: ReadonlyMap<AtlasViewName, AtlasPose>;
  readonly brodmann: ReadonlyMap<string, BrodmannArea>;
  /** The whole-brain group graph: lateralized families, lobe families,
      curated anatomical/functional wholes. */
  readonly groups: ReadonlyMap<string, PartGroup>;
  /** Resolve a group (recursing subgroups) to member parts. */
  readonly groupMembers: (
    groupId: string,
    opts?: { recursive?: boolean; side?: "L" | "R" | "M" },
  ) => GroupResolution;
  /** Reverse index: groups a part belongs to. */
  readonly groupsOf: (partId: string) => readonly PartGroup[];
  /** THE STRUCTURAL HIERARCHY: walk from any addressed object up to Brain. */
  readonly hierarchyOf: (id: string) => readonly string[];
  readonly partById: (id: string) => PartTyped | undefined;
  readonly partsInLobe: (key: LobeKey) => readonly AnchoredPartTyped[];
  readonly partsAlong: (
    axis: keyof AxisPosition,
    value: AxisPosition[keyof AxisPosition],
  ) => readonly AnchoredPartTyped[];
  readonly partsOfMorphology: (m: PartMorphology) => readonly AnchoredPartTyped[];
  readonly partsInCategory: (name: string) => readonly BrainPart[];
  readonly hemisphereOf: (part: AnchoredPartTyped) => readonly Hemisphere[];
}

export function brainFromData(regionsRaw: unknown, structuresRaw: unknown, groups?: unknown): Brain {
  const atlas = atlasDataFromRaw(regionsRaw);
  const index = partIndexFromRaw(structuresRaw);

  const anchoredTyped: AnchoredPartTyped[] = atlas.parts.map((r) => {
    if (!isLobeKey(r.lobe)) {
      throw new Error(`part ${r.id}: unknown lobe key "${r.lobe}"`);
    }
    return { ...r, lobeKey: r.lobe, axes: axisPosition(r.mni) };
  });

  const lobes = new Map<LobeKey, Lobe>();
  for (const lobe of atlas.lobes) {
    if (!isLobeKey(lobe.key)) {
      throw new Error(`lobe "${lobe.key}": unknown lobe key`);
    }
    lobes.set(lobe.key, {
      ...lobe,
      key: lobe.key,
      parts: anchoredTyped.filter((r) => r.lobeKey === lobe.key),
    });
  }

  const hemis = new Map<"L" | "R", Hemisphere>();
  for (const side of ["L", "R"] as const) {
    const midline = anchoredTyped.filter((r) => r.side === "M");
    hemis.set(side, { side, parts: [...anchoredTyped.filter((r) => r.side === side), ...midline] });
  }

  // THE one collection: anchored rows first (they win shared ids), index
  // entries appended where their id is not already present.
  const byId = new Map<string, PartTyped>(anchoredTyped.map((r) => [r.id, r] as const));
  for (const s of index.items) if (!byId.has(s.id)) byId.set(s.id, s);
  const parts: readonly PartTyped[] = [...byId.values()];

  const lobeIndex = new Map(lobes);
  const groupMap: ReadonlyMap<string, PartGroup> = groups === undefined
    ? new Map()
    : groupRegistryFromRaw(groups);

  // ── the structural containment graph: child → parent edges ──
  const parents = new Map<string, string[]>();
  const add = (child: string, parent: string): void => {
    parents.set(child, [...(parents.get(child) ?? []), parent]);
  };
  for (const g of groupMap.values()) {
    for (const m of g.members) add(m, g.id);
    if (g.relation !== "system") {
      add(g.id, `lobe-${anchoredTyped.find((r) => r.id === g.members[0])?.lobeKey ?? "frontal"}`);
    }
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

  const categories = new Map<string, PartCategory>();
  for (const s of index.items) {
    const list: BrainPart[] = [...(categories.get(s.category)?.parts ?? [])];
    list.push(s);
    categories.set(s.category, { name: s.category, parts: list });
  }
  // index parts are addressed into the containment graph via their category
  for (const s of index.items) {
    const ps = parents.get(s.id) ?? [];
    parents.set(s.id, [...ps, `category:${s.category}`]);
  }

  // every part must reach Brain — the no-orphan law, refused at parse.
  for (const p of parts) {
    const seen = new Set<string>([p.id]);
    const stack = [...(parents.get(p.id) ?? [])];
    let reached = false;
    while (stack.length) {
      const n = stack.pop()!;
      if (n === ROOT) { reached = true; break; }
      if (seen.has(n)) continue;
      seen.add(n);
      stack.push(...(parents.get(n) ?? []));
    }
    if (!reached) throw new Error(`brainFromData: part ${p.id} is an orphan — it reaches no Brain root`);
  }

  const anchoredMap = new Map(anchoredTyped.map((r) => [r.id, r] as const));
  return {
    meta: atlas.meta,
    lobes: lobeIndex,
    hemispheres: hemis,
    parts,
    anchoredParts: anchoredTyped,
    indexParts: index.items,
    categories,
    nodes: atlas.nodes,
    views: atlas.views,
    brodmann: brodmannIndex(anchoredTyped),
    hierarchyOf,
    partById: (id) => byId.get(id),
    groups: groupMap,
    groupMembers: (groupId, opts) =>
      resolveGroup(groupMap, anchoredMap, groupId, opts ?? {}),
    groupsOf: (partId) => groupsOfPart(groupMap, partId),
    partsInLobe: (key) => lobeIndex.get(key)?.parts ?? [],
    partsAlong: (axis, value) => anchoredTyped.filter((r) => r.axes[axis] === value),
    partsOfMorphology: (m) => anchoredTyped.filter((r) => r.morphology === m),
    partsInCategory: (name) => categories.get(name)?.parts ?? [],
    hemisphereOf: (part) =>
      part.side === "M"
        ? [hemis.get("L")!, hemis.get("R")!]
        : [hemis.get(part.side as "L" | "R")!],
  };
}

