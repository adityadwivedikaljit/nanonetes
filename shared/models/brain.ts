// shared/models/brain.ts — THE BRAIN AS ITS PARTS (one species, CEO law).
//
// There is ONE anatomical entity: the BrainPart — a named part of the brain.
// A gyrus, a nucleus, a tract, a sulcus: all parts. The 919-entry Mai index
// and the lateralized rows of regions.json are the SAME species at different
// resolution: index parts carry category metadata; anchored parts additionally
// carry coordinates, laterality and morphology. AnchoredPart is a narrowing
// VIEW of BrainPart (required fields), never a second species.
//
// Wire law: these parsers adapt to the file shapes of record (regions.json,
// structures.json); the domain never splits to match a file.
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
import { isStructureCategory } from "../brain/categories.ts";

export const BRAIN_SIDES = ["M", "L", "R"] as const;
export type BrainSide = (typeof BRAIN_SIDES)[number];

/** Surface morphology of an anchored part (the wire field is "kind"). */
export const PART_MORPHOLOGIES = ["surface", "area", "sulcus", "internal"] as const;
export type PartMorphology = (typeof PART_MORPHOLOGIES)[number];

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

/** THE domain entity: one part of the brain. Coordinate/laterality fields
    exist only on anchored parts (narrowed via AnchoredPart / anchored()). */
export interface BrainPart {
  readonly id: string;
  readonly name: string;
  readonly abbr: string;
  /** Family in the index of record ("Gyri, Surface Morphology", …);
      "Regions of record" for lateralized rows. */
  readonly category: string;
  /** Atlas page references (Mai et al.), often "". */
  readonly pages: string;
  readonly desc: string;
  // — anchored-part fields (guaranteed via AnchoredPart) —
  readonly side?: BrainSide;
  readonly morphology?: PartMorphology;
  readonly lobe?: string;
  /** 3D mesh binding, or a functional note when the part has no mesh. */
  readonly node?: string;
  readonly pos?: Vec3;
  readonly normal?: Vec3;
  readonly mni?: Vec3;
}

/** A BrainPart whose coordinates, laterality and morphology are guaranteed —
    the lateralized rows of record. A narrowing view, not a second species. */
export interface AnchoredPart extends BrainPart {
  readonly side: BrainSide;
  readonly morphology: PartMorphology;
  readonly lobe: string;
  readonly node: string;
  readonly pos: Vec3;
  readonly normal: Vec3;
  readonly mni: Vec3;
}

/** Narrow an arbitrary part to its anchored view, or undefined. */
export function anchored(part: BrainPart): AnchoredPart | undefined {
  return part.side !== undefined && part.pos !== undefined && part.mni !== undefined &&
      part.normal !== undefined && part.morphology !== undefined && part.lobe !== undefined &&
      part.node !== undefined
    ? (part as AnchoredPart)
    : undefined;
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
  /** The anchored parts of record (regions.json rows). */
  readonly parts: readonly AnchoredPart[];
  readonly nodes: readonly BrainNode[];
  readonly views: ReadonlyMap<AtlasViewName, AtlasPose>;
}

/** Parse one lateralized row of regions.json → an anchored part. */
export function anchoredPartFromRaw(x: unknown): AnchoredPart {
  const o = reqObj(x, "part");
  return {
    id: reqString(o, "id"),
    name: reqString(o, "name"),
    abbr: reqString(o, "abbr"),
    category: nullString(o, "category") ?? "Regions of record",
    side: reqEnumOf(o, "side", BRAIN_SIDES),
    morphology: reqEnumOf(o, "kind", PART_MORPHOLOGIES),
    lobe: reqString(o, "lobe"),
    node: reqString(o, "node"),
    pos: vec3(o["pos"], "pos"),
    normal: vec3(o["normal"], "normal"),
    mni: vec3(o["mni"], "mni"),
    pages: nullString(o, "pages") ?? "",
    desc: nullString(o, "desc") ?? "",
  };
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
    parts: reqArray(o, "regions").map(anchoredPartFromRaw),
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

/** Parse one index entry → a part (category metadata; id supplied by the
    caller's id-of-record derivation). */
export function indexPartFromRaw(x: unknown): BrainPart {
  const o = reqObj(x, "part");
  return {
    id: reqString(o, "id"),
    name: reqString(o, "name"),
    abbr: nullString(o, "abbr") ?? "",
    category: reqString(o, "category"),
    pages: nullString(o, "pages") ?? "",
    desc: "",
  };
}

export interface PartIndex {
  readonly items: readonly BrainPart[];
}

const slug = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Parse the full 919 index into parts. THE ID LAW of record: id = slug of
    abbr (else name), deduped "-2"-style across the index — the same
    convention the atlas build itself uses (cg-m / cg-m-2). Category must be
    a known facet of record (enum-checked at the boundary). */
export function partIndexFromRaw(x: unknown): PartIndex {
  const raw = arrayOf(x, "structures.json");
  const used = new Set<string>();
  const items = raw.map((entry, index) => {
    const o = reqObj(entry, `structures[${index}]`);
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
    return { id, name, abbr, category, pages: nullString(o, "pages") ?? "", desc: "" } satisfies BrainPart;
  });
  return { items };
}
