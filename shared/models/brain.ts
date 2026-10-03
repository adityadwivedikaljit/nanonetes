// shared/models/brain.ts — the atlas domain: regions, structures, views.
// Sources of truth: public/assets/brain/data/regions.json (Mai et al. 4th ed.
// mapping) and structures.json (the 919-entry index; the file's ROOT is the
// items array). Bounds law: these are curated data files with no production
// validator, so the model type-checks and enum-checks but invents NO length
// limits — a limit that doesn't mirror a real validator is a lie that real
// data will break (meta.cortex proved it on day one).
// Known data law of record: 87/109 regions.json normals are near-zero
// (Vidya, context §14-of-record) — the model types the field; the FIX belongs
// in the Python build pipeline, not here.

import {
  ParseError,
  finiteOf,
  nullString,
  arrayOf,
  reqArray,
  reqBool,
  reqEnumOf,
  reqObj,
  reqString,
  stringOf,
} from "../parse.ts";
import { isLobeKey, type LobeKey } from "../brain/lobes.ts";
import { axisPosition, type AxisPosition } from "../brain/axes.ts";
import { isStructureCategory, type StructureCategoryKey } from "../brain/categories.ts";

export const BRAIN_SIDES = ["M", "L", "R"] as const;
export type BrainSide = (typeof BRAIN_SIDES)[number];

export const BRAIN_REGION_KINDS = ["surface", "area", "sulcus", "internal"] as const;
export type BrainRegionKind = (typeof BRAIN_REGION_KINDS)[number];

export const ATLAS_VIEW_NAMES = [
  "hero",
  "front",
  "left",
  "right",
  "top",
  "back",
  "ghost",
] as const;
export type AtlasViewName = (typeof ATLAS_VIEW_NAMES)[number];

/** A 3D point, parsed from the JSON [x, y, z] triple. */
export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

function vec3(x: unknown, what: string): Vec3 {
  if (!Array.isArray(x) || x.length !== 3) {
    throw new ParseError(`${what}: expected [x, y, z]`);
  }
  return {
    x: finiteOf(x[0], `${what}[0]`),
    y: finiteOf(x[1], `${what}[1]`),
    z: finiteOf(x[2], `${what}[2]`),
  };
}

export function vec3ToJson(v: Vec3): readonly [number, number, number] {
  return [v.x, v.y, v.z];
}

export interface BrainLobe {
  readonly key: string;
  readonly label: string;
  readonly color: string;
  readonly desc: string;
}

export interface BrainRegion {
  readonly id: string;
  readonly name: string;
  readonly abbr: string;
  readonly side: BrainSide;
  readonly kind: BrainRegionKind;
  /** Lobe key as the data spells it (see lobeKey for the enum'd facet). */
  readonly lobe: string;
  /** The lobe facet, enum-checked at the boundary (ontology brief §3.1). */
  readonly lobeKey: LobeKey;
  /** Directional facets, DERIVED from mni at parse (ontology brief §3.1). */
  readonly axes: AxisPosition;
  /** GLB mesh name, or a functional note when the region has no mesh. */
  readonly node: string;
  readonly pos: Vec3;
  readonly normal: Vec3;
  readonly mni: Vec3;
  /** Atlas page references (Mai et al.). */
  readonly pages: string;
  readonly desc: string;
}

export interface BrainNode {
  /** GLB mesh name (the name-keyed law — gltfpack must never strip these). */
  readonly name: string;
  readonly color: string;
  readonly opacity: number;
  readonly roughness: number;
  readonly ghost: boolean;
  readonly desc: string;
}

export interface AtlasPose {
  readonly pos: Vec3;
  readonly target: Vec3;
}

export interface AtlasMeta {
  readonly scale: number;
  readonly cortex: string;
  readonly structures: string;
  readonly axis: string;
}

export interface AtlasData {
  readonly meta: AtlasMeta;
  readonly lobes: readonly BrainLobe[];
  readonly regions: readonly BrainRegion[];
  readonly nodes: readonly BrainNode[];
  readonly views: ReadonlyMap<AtlasViewName, AtlasPose>;
}

export function brainRegionFromRaw(x: unknown): BrainRegion {
  const o = reqObj(x, "region");
  const wire = {
    id: reqString(o, "id"),
    name: reqString(o, "name"),
    abbr: reqString(o, "abbr"),
    side: reqEnumOf(o, "side", BRAIN_SIDES),
    kind: reqEnumOf(o, "kind", BRAIN_REGION_KINDS),
    lobe: reqString(o, "lobe"),
    node: reqString(o, "node"),
    pos: vec3(o["pos"], "pos"),
    normal: vec3(o["normal"], "normal"),
    mni: vec3(o["mni"], "mni"),
    pages: nullString(o, "pages") ?? "",
    desc: nullString(o, "desc") ?? "",
  };
  if (!isLobeKey(wire.lobe)) {
    throw new ParseError(`region ${wire.id}: unknown lobe key "${wire.lobe}"`);
  }
  return { ...wire, lobeKey: wire.lobe, axes: axisPosition(wire.mni) };
}

/** Parse the whole regions.json document. */
export function atlasDataFromRaw(x: unknown): AtlasData {
  const o = reqObj(x, "regions.json");
  const meta = reqObj(o["meta"], "meta");
  const viewsRaw = reqObj(o["views"], "views");
  const views = new Map<AtlasViewName, AtlasPose>();
  for (const name of ATLAS_VIEW_NAMES) {
    const pose = viewsRaw[name];
    if (pose === undefined) continue;
    const p = reqObj(pose, `views.${name}`);
    views.set(name, { pos: vec3(p["pos"], "pos"), target: vec3(p["target"], "target") });
  }
  return {
    meta: {
      scale: finiteOf(meta["scale"], "meta.scale"),
      cortex: stringOf(meta["cortex"], "meta.cortex"),
      structures: stringOf(meta["structures"], "meta.structures"),
      axis: stringOf(meta["axis"], "meta.axis"),
    },
    lobes: reqArray(o, "lobes").map((l) => {
      const lo = reqObj(l, "lobe");
      return {
        key: reqString(lo, "key"),
        label: reqString(lo, "label"),
        color: reqString(lo, "color"),
        desc: reqString(lo, "desc"),
      };
    }),
    regions: reqArray(o, "regions").map(brainRegionFromRaw),
    nodes: reqArray(o, "nodes").map((n) => {
      const no = reqObj(n, "node");
      return {
        name: reqString(no, "name"),
        color: reqString(no, "color"),
        opacity: finiteOf(no["opacity"], "opacity"),
        roughness: finiteOf(no["roughness"], "roughness"),
        ghost: reqBool(no, "ghost"),
        desc: reqString(no, "desc"),
      };
    }),
    views,
  };
}

// ---- structures.json — the 919-entry full index (root IS the array) ----

export interface BrainStructure {
  /** Derived stable address: slug of abbr (else name), deduped `-2`-style —
      the same convention the atlas build uses for node ids. */
  readonly id: string;
  readonly name: string;
  readonly abbr: string;
  readonly category: string;
  /** The category facet, enum-checked at the boundary. */
  readonly categoryKey: StructureCategoryKey;
  /** Atlas page refs, often "". */
  readonly pages: string;
}

const slug = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Parse one structure (id derived from its own abbr/name — for index
    parsing use structuresFromRaw, which dedupes across the whole index). */
export function brainStructureFromRaw(x: unknown): BrainStructure {
  const o = reqObj(x, "structure");
  const name = reqString(o, "name");
  const abbr = nullString(o, "abbr") ?? "";
  const category = reqString(o, "category");
  if (!isStructureCategory(category)) {
    throw new ParseError(`structure "${name}": unknown category "${category}"`);
  }
  return { id: slug(abbr || name), name, abbr, category, categoryKey: category, pages: nullString(o, "pages") ?? "" };
}

/** Parse the full 919 index: ids are derived and deduped ACROSS the index
    (two entries with the same abbr/name slug get -2, -3 — the atlas build's
    own cg-m / cg-m-2 convention). Category must be a known facet. */
export function structuresFromRaw(x: unknown): BrainStructure[] {
  const items = arrayOf(x, "structures.json");
  const used = new Set<string>();
  return items.map((raw, index) => {
    const o = reqObj(raw, `structures[${index}]`);
    const name = reqString(o, "name");
    const abbr = nullString(o, "abbr") ?? "";
    const category = reqString(o, "category");
    if (!isStructureCategory(category)) {
      throw new ParseError(`structures[${index}] "${name}": unknown category "${category}"`);
    }
    let id = slug(abbr || name);
    let n = 2;
    while (used.has(id)) id = `${slug(abbr || name)}-${n++}`;
    used.add(id);
    return {
      id,
      name,
      abbr,
      category,
      categoryKey: category,
      pages: nullString(o, "pages") ?? "",
    };
  });
}

export interface StructureIndex {
  readonly items: readonly BrainStructure[];
}

export interface StructureIndex {
  readonly items: readonly BrainStructure[];
}

export function structureIndexFromRaw(x: unknown): StructureIndex {
  return { items: structuresFromRaw(x) };
}
