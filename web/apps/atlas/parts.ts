// web/apps/atlas/parts.ts — THE BRAIN AS ITS PARTS (CEO architecture, E3).
// One species, one import: every part of the brain — the 120 anchored rows
// and the 919 index entries alike — is a BrainPart; fitted together the parts
// build one brain. Selecting a part shows THAT part's 3D — never a point on
// a shell.
//
// Part kinds, honestly typed:
//   "mesh"   — a real anatomical model bound from the GLB of record (32 today)
//   "patch"  — the part's actual cortical surface, extracted from the cortex
//              geometry around its anchor (the surface gyri/sulci/areas)
//   "pending"— no model authored yet — an explicit named pending carrying its
//              anchor marker until parts/<id>.glb exists on disk
import * as THREE from "three";
import type { AnchoredPart, BrainPart, Vec3 } from "../../../shared/models/brain.ts";

/** A brain part's 3D presence in the assembly. */
export interface PartObject3D {
  /** Part id of record. */
  readonly id: string;
  readonly label: string;
  readonly kind: "mesh" | "patch" | "pending";
  /** The part's 3D object; null while pending. */
  object3d: THREE.Object3D | null;
  /** Bounding-sphere radius (fly-to framing); 0 while pending. */
  radius: number;
  /** Anchor (the part's position of record). */
  readonly anchor: Vec3;
  /** Hemisphere for parts that have one. */
  readonly side: "L" | "R" | "M";
}

/** GLB mesh name → part id of record. Every mesh resolves against the
    anchored rows (verified at boot). */
export const MESH_CROSSWALK: Readonly<Record<string, string>> = {
  Thalamus_L: "th", Thalamus_R: "th-r",
  Caudate_L: "cd", Caudate_R: "cd-r",
  Putamen_L: "pu", Putamen_R: "pu-r",
  Pallidum_L: "egp", Pallidum_R: "egp-r",
  Hippocampus_L: "hi", Hippocampus_R: "hi-r",
  Amygdala_L: "amg", Amygdala_R: "amg-r",
  RedNucleus_L: "rn", RedNucleus_R: "rn-r",
  SubstantiaNigra_L: "sn", SubstantiaNigra_R: "sn-r",
  Insula_L: "ins", Insula_R: "ins-r",
  Dentate_L: "dt", Dentate_R: "dt-r",
  Ventricles: "lv", CorpusCallosum: "cc", Fornix: "fx",
  OlfactorySystem: "ob", OpticChiasm: "och", MammillaryBodies: "mb",
  Pituitary: "pit", Pineal: "ep",
  Cerebellum: "ch-l", Brainstem: "mb-mes-m",
};

/** Region-row id → a SHARED whole-organ mesh it presents as (the claustrum
    shares the insula, as in the atlas of record). */
const SHARED_MESH: Readonly<Record<string, string>> = {
  "cl-l": "Insula_L", "cl-r": "Insula_R",
  "ver-m": "Cerebellum", "to-l": "Cerebellum",
  "pons-m": "Brainstem", "md-m": "Brainstem",
};

export const angularRadius = (morphology: string): number =>
  morphology === "sulcus" ? 0.5 : morphology === "area" ? 0.62 : 0.7;

/** Extract a part's cortical patch: the triangles of the hemisphere geometry
    whose centroid lies within the part's angular radius of its anchor — real
    cortical anatomy, sharing the source attributes (the chunking pattern). */
export function extractPatch(
  mesh: THREE.Mesh,
  anchor: Vec3,
  radiusRad: number,
  material: THREE.Material,
): THREE.Group | null {
  const geo = mesh.geometry;
  const index = geo.index;
  const pos = geo.attributes.position;
  if (!index) return null;
  // THE FRAME LAW (measured, not assumed): the GLB stores POSITION as
  // normalized INT16 — decoded attribute space ≠ marker space, and chunk
  // groups drop the Cortex node's translation. The one frame that makes
  // anchor and face centroids comparable is the CHUNK'S LOCAL space:
  //   • the anchor arrives in SCENE units → worldToLocal maps it through
  //     every ancestor transform;
  //   • the direction origin is the hemisphere center in the SAME local
  //     frame — freshly computed from the bounding box (the bounding SPHERE
  //     is pre-assigned per chunk for frustum culling and would lie).
  mesh.updateWorldMatrix(true, false);
  const localAnchor = mesh.worldToLocal(new THREE.Vector3(anchor.x, anchor.y, anchor.z));
  geo.computeBoundingBox();
  const center = geo.boundingBox!.getCenter(new THREE.Vector3());
  const dir = localAnchor.sub(center);
  if (dir.lengthSq() < 1e-9) return null;
  dir.normalize();
  const cosLimit = Math.cos(radiusRad);
  const v = new THREE.Vector3();
  const keep: number[] = [];
  for (let i = 0; i < index.count; i += 3) {
    v.set(0, 0, 0);
    for (let j = 0; j < 3; j++) {
      v.fromBufferAttribute(pos, index.getX(i + j));
    }
    v.divideScalar(3).sub(center).normalize();
    if (v.dot(dir) >= cosLimit) {
      keep.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
    }
  }
  const dbg = (globalThis as { __PART_DEBUG?: unknown[] }).__PART_DEBUG ?? [];
  dbg.push({ step: "A-kept", kept: keep.length / 3, trisInChunk: index.count / 3 });
  (globalThis as { __PART_DEBUG?: unknown[] }).__PART_DEBUG = dbg;
  if (keep.length < 9) return null; // fewer than 3 triangles — not a part
  const g = new THREE.BufferGeometry();
  for (const name of Object.keys(geo.attributes)) {
    const attr = geo.getAttribute(name);
    if (attr) g.setAttribute(name, attr);
  }
  g.setIndex(keep);
  // bounding sphere from ONLY this part's indexed vertices (the chunk law —
  // the shared position attribute must never leak the full-hemisphere sphere)
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let j = 0; j < keep.length; j++) {
    // (bisect point B: before bbox walk)
    v.fromBufferAttribute(pos, keep[j]!);
    if (v.x < minX) minX = v.x; else if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; else if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; else if (v.z > maxZ) maxZ = v.z;
  }
  const box = new THREE.Box3().set(
    new THREE.Vector3(minX, minY, minZ),
    new THREE.Vector3(maxX, maxY, maxZ),
  );
  const sphere = new THREE.Sphere();
  box.getBoundingSphere(sphere);
  g.boundingSphere = sphere;
  const group = new THREE.Group();
  group.add(new THREE.Mesh(g, material));
  const dbg2 = (globalThis as { __PART_DEBUG?: unknown[] }).__PART_DEBUG ?? [];
  dbg2.push({ step: "D-returning", kids: group.children.length });
  (globalThis as { __PART_DEBUG?: unknown[] }).__PART_DEBUG = dbg2;
  return group;
}

export interface PartAssemblyInput {
  anchoredParts: readonly AnchoredPart[];
  indexParts: readonly BrainPart[];
  nodeMeshes: Map<string, THREE.Object3D & { material?: THREE.Material }>;
  makePatchMaterial: (part: AnchoredPart) => THREE.Material;
}

/** Build the assembly: one PartObject3D per part of record — mesh-backed
    where the GLB binds, real cortical patches for the surface parts, named
    pendings otherwise. Fitted together, the parts build one brain. */
export function buildAssembly(input: PartAssemblyInput): {
  parts: Map<string, PartObject3D>;
  surfaceParts: PartObject3D[];
} {
  const { anchoredParts, indexParts, nodeMeshes, makePatchMaterial } = input;
  const parts = new Map<string, PartObject3D>();
  const surfaceParts: PartObject3D[] = [];
  const anchoredById = new Map(anchoredParts.map((p) => [p.id, p] as const));

  // 1. mesh-backed parts (the crosswalk of record + shared whole organs)
  const meshBound = new Set<string>();
  for (const [glbName, partId] of Object.entries(MESH_CROSSWALK)) {
    const obj = nodeMeshes.get(glbName);
    if (!obj) continue;
    const row = anchoredById.get(partId);
    parts.set(partId, {
      id: partId,
      label: row?.name ?? glbName,
      kind: "mesh",
      object3d: obj,
      radius: new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3()).length() / 2,
      anchor: row?.mni ?? { x: 0, y: 0, z: 0 },
      side: glbName.endsWith("_L") ? "L" : glbName.endsWith("_R") ? "R" : "M",
    });
    meshBound.add(partId);
  }
  for (const [rowId, glbName] of Object.entries(SHARED_MESH)) {
    const shared = parts.get(MESH_CROSSWALK[glbName] ?? "");
    const row = anchoredById.get(rowId);
    if (!shared || !row || parts.has(rowId)) continue;
    parts.set(rowId, { ...shared, id: rowId, label: row.name, anchor: row.mni, side: row.side });
    meshBound.add(rowId);
  }

  // 2. surface parts: real cortical patches around each anchor
  for (const p of anchoredParts) {
    if (p.morphology === "internal" || meshBound.has(p.id)) continue;
    const hemiName = p.mni.x < 0 ? "Cortex_L" : p.mni.x > 0 ? "Cortex_R" : null;
    const hemi = hemiName ? nodeMeshes.get(hemiName) as THREE.Mesh | undefined : undefined;
    if (!hemi) continue;
    const group = extractPatch(hemi, p.mni, angularRadius(p.morphology), makePatchMaterial(p));
    if (!group) continue;
    const part: PartObject3D = {
      id: p.id,
      label: p.name,
      kind: "patch",
      object3d: group,
      radius: new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3()).length() / 2,
      anchor: p.mni,
      side: p.side,
    };
    parts.set(p.id, part);
    surfaceParts.push(part);
  }

  // 3. every remaining part of record: a named pending
  for (const p of indexParts) {
    if (parts.has(p.id)) continue;
    parts.set(p.id, {
      id: p.id, label: p.name, kind: "pending", object3d: null,
      radius: 0, anchor: { x: 0, y: 0, z: 0 }, side: "M",
    });
  }
  return { parts, surfaceParts };
}
