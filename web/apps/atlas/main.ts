// web/apps/atlas/main.ts — the 3D Photorealistic Atlas engine, TypeScript
// (wave E3: the 4e conversion, part I — atlas core). Data of record: Mai,
// Majtanik & Paxinos, Atlas of the Human Brain 4th ed. + fsaverage surface,
// parsed at the boundary through shared/models (the one-species law).
import * as THREE from "three";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { extractPatch, angularRadius } from "./parts.ts";
import { mountSliceView, type SliceView } from "./slices.ts";
import {
  mountUI,
  type UICircuit,
  type UICorrelateDoc,
  type UIHandle,
  type UIHost,
  type UIKnowledge,
  type UINeedle,
  type UIRegion,
} from "./ui.ts";

const qs = new URLSearchParams(location.search);
const SHOT = qs.get('shot') === '1';
(globalThis as Record<string, unknown>).__ATLAS_BUILD = 'surface-3';
// debug lens: ?surface=1 shows the repaired surface model instead of the volume
const SURFACE_MODE = true;   // the repaired surface model owns the stage
const _SURFACE_DEBUG = qs.get('surface') === '1'; // parked: the debug surface flag awaits its lane (lint: no-unused-vars)

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`atlas: element #${id} missing`);
  return el as T;
};
const stage = $('stage');

// ---------------------------------------------------------------- scene ----
// Pixel budget: a coarse-pointer (finger) device is a palm-distance device —
// it cannot resolve more than ~1.5 device px per CSS px, but it pays full GPU
// fragment cost for them. Capping 3x phones at 1.5 renders ~1.8x fewer
// fragments than the old flat 2x cap (4x fewer than native 3x), with no
// visible difference. ?shot=1 keeps the legacy 2x cap so captures stay
// deterministic and full-quality.
const DPR_CAP = !SHOT && matchMedia('(pointer: coarse)').matches ? 1.5 : 2;
const applyDPR = () => renderer.setPixelRatio(Math.min(devicePixelRatio, DPR_CAP));

// Render into the STAGE's box, not the window — on phones the stage is a
// 52svh banner and the chrome flows beneath it (nn-chrome.css). Defined
// before renderer/camera exist; first invoked after both are constructed.
function sizeToStage(): void {
  const w = stage.clientWidth || innerWidth;
  const h = stage.clientHeight || innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  labelRenderer.setSize(w, h);
}

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
// NEUTRAL, NOT ACES. ACES was chosen when the surface was UNLIT (toneMapped:
// false) to stop the brightest parcels clipping; now that the material is lit,
// ACES is applied to the whole lit image and it is exactly what desaturates the
// approved atlas palette toward grey (measured: mean parcel saturation fell
// from 0.20 unlit to 0.07 under ACES). Khronos PBR-Neutral keeps the hue and
// only rolls off the very top.
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.localClippingEnabled = true;
// SHADOW MAP: OFF, DELIBERATELY. A 1024 shadow map over a folded, CLOSED
// 1.3 M-triangle shell self-shadows into heavy acne (the dark chocolate frame
// with blown white streaks), and raising the resolution only moves the
// artefact. The fold darkening a still frame needs is the baked
// normal-walked occlusion in paintSurface below — it is per-vertex, has no
// depth precision to fight, and is deterministic. The lights still model the
// form; the occlusion models the folds.
stage.appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
Object.assign(labelRenderer.domElement.style, { position: 'absolute', top: '0', left: '0', pointerEvents: 'none' });
$('labels').appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
// the stage follows the site theme from the FIRST frame — the boot script
// sets data-theme before this module runs, so read it, don't wait for a change
const initialLight = document.documentElement.getAttribute('data-theme') === 'light';
scene.background = new THREE.Color(initialLight ? '#ece9e2' : '#101216');
renderer.toneMappingExposure = initialLight ? 1.14 : 1.08;

// the 3D stage follows the site theme (html[data-theme], nn-chrome.css carries
// the palette). A MutationObserver keeps on-demand rendering honest: a theme
// flip with no camera movement still triggers exactly one re-render.
const THEME_BG = { dark: '#101216', light: '#ece9e2' };   // light = the plate paper
function applySceneTheme(): void {
  const light = document.documentElement.getAttribute('data-theme') === 'light';
  scene.background?.set(light ? THEME_BG.light : THEME_BG.dark);
  // the photoreal shading was tuned for the night stage; the plate needs
  // slightly more exposure so the cortex reads as the colored object on paper
  renderer.toneMappingExposure = light ? 1.14 : 1.08;
  invalidate();
}
new MutationObserver(applySceneTheme)
  .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.05, 40);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 0.9;
controls.maxDistance = 6;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// everything exists — first true sizing pass (stage box, not window)
sizeToStage();
applyDPR();

// THE STUDIO RIG. The surface material is lit, so these three lights are what
// give the brain its form: a warm key from the viewer's upper left, a cool rim
// from behind right for silhouette separation, and a warm bounce from below so
// the temporal underside does not melt into the near-black stage. The ambient
// is deliberately low — a strong ambient is exactly what flattens a lit object
// back into a 2D-looking wash.
const keyLight = new THREE.DirectionalLight('#fff2df', 2.8);
keyLight.position.set(-2.4, 2.3, -1.3);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight('#cfe0ff', 1.0);
rimLight.position.set(2.6, 0.9, 2.8);
scene.add(rimLight);
const bounceLight = new THREE.DirectionalLight('#ffd6b4', 0.3);
bounceLight.position.set(0.4, -1.8, -2.0);
scene.add(bounceLight);
scene.add(new THREE.AmbientLight('#46506a', 0.42));

// ---------------------------------------------------------------- state ----
type Mode = 'photoreal' | 'regions' | 'ghost';
type LabelDensity = 'none' | 'key' | 'all';
type ClipAxisName = 'none' | 'x' | 'y' | 'z';

/** An anchored part of record augmented with its 3D presence (the engine's
    working shape — one species, per shared/models). */
export interface EnginePart {
  id: string; name: string; abbr: string; side: 'L' | 'R' | 'M';
  kind: 'surface' | 'area' | 'sulcus' | 'internal';
  lobe: string; node: string;
  pos: [number, number, number]; normal: [number, number, number]; mni: [number, number, number];
  pages: string; desc: string;
  marker?: THREE.Mesh; labelObj?: CSS2DObject; labelEl?: HTMLDivElement;
  /** view-layer runtime fields (atlas/boundaries views) */
  _distinct?: string; _i?: number; _pre?: THREE.Color;
}

interface StructureEntry { name: string; abbr: string; category: string; pages: string; }
interface NodeEntry { name: string; color: string; opacity: number; roughness: number; ghost: boolean; desc: string; }
interface LobeEntry { key: string; label: string; color: string; desc: string; }
interface ViewPose { pos: [number, number, number]; target: [number, number, number]; }

/** The engine's data of record (validated at the boundary via shared/models,
    surfaced in the wire shape the NN_ENGINE contract exposes). */
interface AtlasDoc {
  meta: { scale: number; cortex: string; structures: string; axis: string };
  lobes: LobeEntry[];
  regions: EnginePart[];
  nodes: NodeEntry[];
  views: Record<string, ViewPose>;
}

let DATA: AtlasDoc | null = null;
let STRUCTURES: StructureEntry[] | null = null;
const nodeMeshes = new Map<string, THREE.Object3D & { material: THREE.MeshPhysicalMaterial }>();
const regions: EnginePart[] = [];
/** id → part, filled when the document lands */
const REGION_BY_ID = new Map<string, EnginePart>();
let mode: Mode = (qs.get('mode') as Mode | null) ?? 'photoreal'; // setMode() serves the Clinic/Slices deep views
const labelDensity: LabelDensity = (qs.get('labels') as LabelDensity | null) ?? 'none';
/** THE CARD OF RECORD: the one region the left panel has open (null while
    nothing — or several — are selected). */
let selected: EnginePart | null = null;
/** the region ids whose SOLID volumes are lit; every other parcel is a ghost */
const selectionIds = new Set<string>();
/** an active neural-correlate term — its regions ARE the selection */
let activeTerm: string | null = null;
/** an active circuit — its members ARE the selection */
let activeCircuit: string | null = null;
let ui: UIHandle | null = null;
let lobesGlb: THREE.Object3D | null = null;
const clipPlanes = [new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)];
const REDUCE_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** region → voxel count (mm³ at the 1 mm grid), from the volume of record */
const volumeVoxels = new Map<string, number>();
const LOBE_LABEL: Record<string, string> = {};
const LOBE_DESC: Record<string, string> = {};let clipAxis: ClipAxisName = 'none'; // setClip() serves the Slices deep view

const MAJOR = new Set(['FP','SFG','MFG','PrG','PoG','SPL','PCun','AnG','SMG','TP','STG',
  'MTG','ITG','FuG','PHG','TTG','OcP','Cun','LgG','CG','EC','Ins','ce','lf','cs',
  'CH','Ver','Pons','Md','Mb-Mes','To']);

// lobe colors mirror build_brain.py LOBE_COLORS (+ fixed extra chips)
const LOBE_HEX: Record<string, string> = {
  frontal: '#6f9fc9', parietal: '#c9b96f', temporal: '#c98a6f',
  occipital: '#9a7fc9', limbic: '#7fc9a6', insula: '#d97fa6',
  cerebellum: '#c9a06a', brainstem: '#a8b8a0',
};

// -------------------------------------------------------------- loading ----
const loadMsg = $('loadMsg');
function setMsg(t: string): void { loadMsg.textContent = t; }

async function fetchJSON<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return await r.json() as T;
}

interface MatSource { color?: THREE.Color; roughness?: number; transparent?: boolean; opacity?: number; }
function upgradeMaterial(src: MatSource, { vertexColors = false } = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color: src.color ? src.color.clone() : new THREE.Color('#c99a88'),
    roughness: src.roughness ?? 0.5,
    metalness: 0.0,
    vertexColors,
    envMapIntensity: 0.9,
    clearcoat: 0.07,
    clearcoatRoughness: 0.5,
    sheen: 0.35,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#ff9d8c'),
    transparent: !!src.transparent,
    opacity: src.opacity ?? 1.0,
    depthWrite: !(src.transparent),
    side: THREE.FrontSide,
    clippingPlanes: clipPlanes,
  });
  return m;
}

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);   // models are meshopt-compressed (EXT_meshopt_compression)

/** fetch → GLTFLoader.parse with byte-true progress (Content-Length is sent
    for the uncompressed .glb payloads). onProgress(loaded, total|null). */
async function loadModel(url: string, onProgress?: (loaded: number, total: number | null) => void): Promise<THREE.Object3D> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const total = Number(r.headers.get('Content-Length')) || null;
  if (!r.body || !onProgress) {
    const buf = await r.arrayBuffer();
    if (onProgress) onProgress(buf.byteLength, total);
    return await parseGlb(buf);
  }
  const reader = r.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); loaded += value.byteLength;
    onProgress(loaded, total);
  }
  const buf = new Uint8Array(loaded);
  let o = 0;
  for (const c of chunks) { buf.set(c, o); o += c.byteLength; }
  return await parseGlb(buf.buffer);
}

function parseGlb(buffer: ArrayBuffer): Promise<THREE.Object3D> {
  return new Promise((res, rej) => loader.parse(buffer, '', (g: { scene: THREE.Object3D }) => res(g.scene), rej));
}

const fmtMB = (b: number) => (b / 1048576).toFixed(1);

function collectMeshes(root: THREE.Object3D, map: Map<string, THREE.Object3D & { material: THREE.MeshPhysicalMaterial }>): void {
  root.traverse((o: THREE.Object3D) => { if (o.isMesh) map.set(o.name, o); });
}

// ------------------------------------------------------ volume stage ----
// THE VOXEL BRAIN (CEO 2026-11-03) · THE SCULPTED PASS (2026-11-06)
//
// The first pass accumulated flat LUT colours front-to-back: no normal, no
// light, no depth cue — a parcellated brain that read as coloured fog. Its
// region markers were worse: they still sat at `pos` from regions.json, the
// coordinate space of the OLD surface model, so they floated in empty space
// around the volume ("labels off-scaled around").
//
// This pass fixes both at the root:
//   1. SCALE. The volume is drawn at the scene's own ruler — mm/90 — with
//      the RAS swizzle (volume x=R, y=A, z=S  ->  scene X=R, Y=S, Z=-A).
//      The volume is centred on the world origin, which is where every
//      authored camera pose already looks.
//   2. LIGHT. Half-voxel march, first VISIBLE voxel wins; the occupancy
//      gradient gives a real normal, and key/rim/ambient + a deterministic
//      per-structure tint make the parcellation legible.
//   3. ANCHORS. Markers are placed from the voxels themselves
//      (scripts/gen-volume-centroids.py -> centroids.json), so every dot
//      sits on the structure it names.
const MM_PER_UNIT = 90;          // regions.json meta.scale — the scene's ruler
const VS = 1 / MM_PER_UNIT;      // world units per 1 mm voxel

interface VolumeState {
  uniforms: Record<string, { value: unknown }>;
  mask: Uint8Array;
  maskTex: THREE.DataTexture;
  sel: Uint8Array;
  selTex: THREE.DataTexture;
  byRegionId: Map<string, number[]>;
  labels: Uint8Array;
  dims: [number, number, number];
  bbox: [[number, number], [number, number], [number, number]];
  centerVox: [number, number, number];
  rgba: Uint8Array;
  rgbaAtlas: Uint8Array;
  dens: Uint8Array;
  densDims: number;
  lut: { id: number; name: string; color: string; group: string; regionId: string | null }[];
  byId: { name: string; regionId: string | null; lobe: string }[];
}
let volumeState: VolumeState | null = null;

interface CentroidDoc {
  regions: Record<string, { vox: [number, number, number]; out: [number, number, number]; count: number }>;
}

/** volume voxel -> scene world (the same swizzle the shader runs) */
function voxToWorld(
  v: readonly [number, number, number],
  cen: readonly [number, number, number],
): THREE.Vector3 {
  return new THREE.Vector3((v[0] - cen[0]) * VS, (v[2] - cen[2]) * VS, -(v[1] - cen[1]) * VS);
}

/** snap every region marker onto the volume it belongs to */
function placeMarkersOnVolume(cents: CentroidDoc, cen: [number, number, number]): void {
  let placed = 0;
  for (const r of DATA!.regions) {
    if (!r.marker) continue;
    const c = cents.regions[r.id];
    if (!c) { r.marker.userData.anchored = false; r.marker.visible = false; continue; }
    // internal structures keep their true centre (inside the tissue); everything
    // else anchors on the surface point of its own voxels so it is visible
    const p = r.kind === 'internal' ? c.vox : c.out;
    r.marker.position.copy(voxToWorld(p, cen));
    r.marker.userData.anchored = true;
    placed++;
  }
  console.log(`[atlas] ${placed}/${DATA!.regions.length} markers anchored to the volume`);
  applyLabelDensity();
}

/** The volume is drawn at its true size (mm/90 — a 173 mm brain is 1.92
    units), while every authored camera pose was tuned against the retired,
    smaller surface model. Pull the poses back once, by the ratio that lets
    the whole brain breathe inside the frame. */
const VOLUME_CAM_K = 1.42;
let posesPulled = false;
function pullBackForVolume(): void {
  if (posesPulled || !DATA) return;
  posesPulled = true;
  for (const v of Object.values(DATA.views)) {
    v.pos = [v.pos[0] * VOLUME_CAM_K, v.pos[1] * VOLUME_CAM_K, v.pos[2] * VOLUME_CAM_K] as [number, number, number];
    v.target = [v.target[0] * VOLUME_CAM_K, v.target[1] * VOLUME_CAM_K, v.target[2] * VOLUME_CAM_K] as [number, number, number];
  }
  camera.position.multiplyScalar(VOLUME_CAM_K);
  controls.target.multiplyScalar(VOLUME_CAM_K);
  controls.update();
  invalidate();
}

// ---------------------------------------------------- hover: name the voxel ----
// Markers are anchors, not labels: pointing anywhere on the brain marches ONE
// ray through the LABEL volume on the CPU (a few hundred array reads — far
// cheaper than raycasting the million-triangle surface) and names the parcel
// under the cursor. The pointer card then rides the cursor: the region's name,
// its lobe, one line of function, the page door and the three instrument roles.
// Hover must stay cheap, so nothing allocates until the region under the
// cursor actually changes: moves only reposition the card.
const _pickRay = new THREE.Raycaster();
const _pickNdc = new THREE.Vector2();

/** The dense label id under the cursor, or null. Only the id is ever consumed,
    so nothing is allocated on the hover path beyond the raycast scratch. */
function pickVolume(clientX: number, clientY: number): number | null {
  const v = volumeState;
  if (!v) return null;
  const rect = renderer.domElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  _pickNdc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
  _pickRay.setFromCamera(_pickNdc, camera);
  const o = _pickRay.ray.origin, d = _pickRay.ray.direction;
  const hx = v.dims[0] * VS * 0.5, hy = v.dims[2] * VS * 0.5, hz = v.dims[1] * VS * 0.5;
  let tmin = 0, tmax = Infinity;
  for (const [oo, dd, h] of [[o.x, d.x, hx], [o.y, d.y, hy], [o.z, d.z, hz]] as [number, number, number][]) {
    if (Math.abs(dd) < 1e-9) { if (Math.abs(oo) > h) return null; continue; }
    let ta = (-h - oo) / dd, tb = (h - oo) / dd;
    if (ta > tb) { const q = ta; ta = tb; tb = q; }
    tmin = Math.max(tmin, ta); tmax = Math.min(tmax, tb);
  }
  if (tmin > tmax) return null;
  const [dx, dy, dz] = v.dims;
  const mask = v.mask;
  const stepLen = VS * 1.2;
  const p = new THREE.Vector3();
  for (let t = tmin; t <= tmax; t += stepLen) {
    p.copy(o).addScaledVector(d, t);
    const vx = Math.round(p.x / VS + v.centerVox[0]);
    const vy = Math.round(-p.z / VS + v.centerVox[1]);
    const vz = Math.round(p.y / VS + v.centerVox[2]);
    if (vx < 0 || vy < 0 || vz < 0 || vx >= dx || vy >= dy || vz >= dz) continue;
    const id = v.labels[(vx * dy + vy) * dz + vz] ?? 0;
    if (!id || (mask[id] ?? 0) < 128) continue;
    return id;
  }
  return null;
}

let hoverFrame = 0;
let lastPointer: PointerEvent | null = null;
let dragMoved = false;
let downAt: { x: number; y: number } | null = null;

function queueHover(ev: PointerEvent): void {
  lastPointer = ev;
  if (hoverFrame) return;
  hoverFrame = requestAnimationFrame(() => {
    hoverFrame = 0;
    const e = lastPointer;
    if (!e || !volumeState || dragMoved) return;
    const hit = pickVolume(e.clientX, e.clientY);
    const rid = hit ? volumeState.byId[hit]?.regionId ?? null : null;
    if (rid) ui?.showHover(rid, e.clientX, e.clientY);
    else ui?.hideHover();
  });
}

renderer.domElement.addEventListener('pointerdown', (ev: PointerEvent) => {
  downAt = { x: ev.clientX, y: ev.clientY };
  dragMoved = false;
  invalidate();
});
renderer.domElement.addEventListener('pointermove', (ev: PointerEvent) => {
  if (downAt && Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y) > 4) dragMoved = true;
  queueHover(ev);
  if (ev.buttons !== 0) invalidate();   // orbit drag: deltas render on the next frame
});
renderer.domElement.addEventListener('pointerleave', () => {
  ui?.hideHover();
  lastPointer = null;
});
renderer.domElement.addEventListener('pointerup', (ev: PointerEvent) => {
  const wasDrag = dragMoved;
  downAt = null;
  dragMoved = false;
  if (wasDrag || !volumeState) return;
  const hit = pickVolume(ev.clientX, ev.clientY);
  if (!hit) return;
  const rid = volumeState.byId[hit]?.regionId;
  if (rid) toggleRegion(rid);   // tap to select, tap again to take it off
});
renderer.domElement.addEventListener('wheel', () => invalidate(), { passive: true });

// ------------------------------------------------- regions with a page ----
// Not every part-address has a generated page; the card's door only appears
// for the ones that do (a 404 is worse than no link). The manifest is read
// once, and the UI asks hasPage() before it renders the link.
let REGION_PAGES: Set<string> | null = null;
fetch('/regions/manifest.json').then((r) => r.ok ? r.json() : null)
  .then((d: { regions?: string[] } | null) => { if (d?.regions) REGION_PAGES = new Set(d.regions); })
  .catch(() => { REGION_PAGES = new Set(); });

// ------------------------------------------- the surface, parcellated -------
// brain.glb is the fsaverage pial surface: crisp gyri, correct hemispheres.
// Each vertex is coloured by the parcel it sits in — sampled from the same
// label volume the slices use, walking inward a little when a vertex lands in
// the CSF of a sulcus. This is the atlas surface the 2D map promised.
/** The GLB's pial surface is NOT in the volume's frame: its bounding box sits
    ~17 mm up and ~19 mm back from the volume box centre (the GLB keeps the
    scanner origin). Sampling labels without correcting that put every parcel
    on the wrong tissue. Shift the surface once so the two share a centre. */
function alignSurfaceToVolume(): void {
  if (!volumeState) return;
  const box = new THREE.Box3();
  for (const [, m] of nodeMeshes) { m.updateMatrixWorld(true); box.expandByObject(m); }
  if (box.isEmpty()) return;
  const c = box.getCenter(new THREE.Vector3());
  if (c.length() < 1e-4) return;
  for (const [, m] of nodeMeshes) m.position.sub(c);
  scene.updateMatrixWorld(true);
  console.log(`[atlas] surface aligned to the volume frame (shifted ${c.toArray().map((v: number) => v.toFixed(3)).join(', ')})`);
}

let volumeMesh: THREE.Mesh | null = null;
let surfacePainted = false;
let centroidsDoc: CentroidDoc | null = null;

/** The surface albedo, CORRECTLY COLOUR-MANAGED. The atlas palette bytes were
    written straight into the vertex colours as if they were linear values —
    but they are sRGB bytes, so every parcel came out roughly a third of a stop
    too bright and desaturated (the milk-wash the CEO sees). Convert sRGB →
    linear once per label id, with a mild saturation trim, and cache it. */
let albedoCache: { src: Uint8Array; out: Float32Array } | null = null;
function surfaceAlbedo(src: Uint8Array): Float32Array {
  if (albedoCache && albedoCache.src === src) return albedoCache.out;
  const out = new Float32Array(src.length);
  const c = new THREE.Color();
  for (let i = 0; i < src.length; i += 4) {
    c.setRGB(src[i]! / 255, src[i + 1]! / 255, src[i + 2]! / 255, THREE.SRGBColorSpace);
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    c.setHSL(hsl.h, Math.min(1, hsl.s * 1.08), Math.max(0.10, hsl.l * 0.96));
    out[i] = c.r; out[i + 1] = c.g; out[i + 2] = c.b; out[i + 3] = 1;
  }
  albedoCache = { src, out };
  return out;
}

/** per-geometry parcellation: the label under each vertex + the colour it gets */
interface SurfacePaint {
  ids: Uint8Array;        // label id per vertex (0 = no tissue found)
  base: Float32Array;     // the parcel colour per vertex
}
const surfacePaint = new WeakMap<THREE.BufferGeometry, SurfacePaint>();

function paintSurface(force = false): void {
  const v = volumeState;
  if (!v || (surfacePainted && !force)) return;
  surfacePainted = true;
  const [dx, dy, dz] = v.dims;
  const rgba = surfaceAlbedo(v.rgbaAtlas);   // approved atlas palette, sRGB→linear + trimmed
  const labels = v.labels;
  const [cx, cy, cz] = v.centerVox;
  const dens = v.dens;
  const dDims = v.densDims;
  // labels that are NOT cortex: white matter, ventricles, CSF — a pial vertex
  // must not take its colour from these
  // ANATOMICAL PURITY OF THE PIAL SURFACE. A pial (cortex) vertex may only be
  // painted with a CORTICAL parcel. The walk used to accept the first label
  // that was not white matter or CSF, and it steps up to 10 mm inward — deep
  // enough to reach the hippocampus, amygdala, thalamus, caudate, putamen,
  // pallidum, accumbens or the brain stem from the medial temporal / insular
  // surface. Those got painted onto the cortex as if they were cortex, which is
  // anatomically wrong AND it made a deep selection look "represented" on the
  // surface, so the volume fallback never came up. Cortex only; anything else
  // stays honestly unparcellated (neutral grey).
  const corticalOk = new Uint8Array(256);
  for (const e of v.lut) if (e.group === 'cortex') corticalOk[e.id] = 1;
  scene.updateMatrixWorld(true);
  const tmp = new THREE.Vector3();
  let verts = 0, hit = 0;
  for (const [, root] of nodeMeshes) {
    root.traverse((o: THREE.Object3D) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.geometry?.attributes.position) return;
      const geo = mesh.geometry;
      const pos = geo.attributes.position;
      const n = pos.count;
      const ids = new Uint8Array(n);
      const base = new Float32Array(n * 3);
      // THE GLB SHIPS NO NORMALS. Compute them FIRST: the occlusion walk below
      // runs along the true surface normal, and the LIT material needs them.
      if (!geo.attributes.normal) geo.computeVertexNormals();
      const nrmAttr = geo.attributes.normal as THREE.BufferAttribute;
      const nMat = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
      const nvec = new THREE.Vector3();
      for (let i = 0; i < n; i++) {
        tmp.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
        // The pial surface IS the outer cortex boundary, so a vertex sits on
        // the edge of — or just outside — the labelled tissue. Step a few
        // millimetres INWARD (toward the volume centre) and prefer the first
        // GREY-MATTER parcel: the old walk shrank the position toward the
        // origin by 4% a step (up to ~29 mm) and landed in white matter for a
        // third of the cortex, which is why the brain rendered cream.
        // world → volume: vx = x/VS + cx, vy = -z/VS + cy, vz = y/VS + cz
        // (the same mapping voxToWorld uses; the y/z signs were flipped here,
        // so every vertex was sampling its mirror image — front for back, top
        // for bottom — and the parcellation came back scrambled)
        const wx = tmp.x, wy = tmp.y, wz = tmp.z;
        // OUTWARD surface normal — needed by the label walk AND the occlusion
        // walk below. The GLB's winding is inverted, so the computed normal
        // points inward: flip it against the radial.
        nvec.fromBufferAttribute(nrmAttr, i).applyMatrix3(nMat).normalize();
        if (nvec.x * wx + nvec.y * wy + nvec.z * wz < 0) nvec.multiplyScalar(-1);
        // Walk INWARD ALONG THE NORMAL in world space, then through the ONE
        // volume mapping (vx = x/VS + cx, vy = -z/VS + cy, vz = y/VS + cz).
        // The old walk used a hand-permuted radial direction (-x, +z, -y) whose
        // z term was wrong, and a radial direction is near-tangential on the
        // inferior and medial surfaces — so a fifth of the pial surface could
        // never find a cortical parcel and came back grey.
        let id = 0;
        for (let k = 1; k <= 10 && !id; k++) {
          const mm = k * 1.15;                            // 1.15 ... 11.5 mm inward
          const px = wx - nvec.x * mm * VS, py = wy - nvec.y * mm * VS, pz = wz - nvec.z * mm * VS;
          const x = Math.round(px / VS + cx);
          const y = Math.round(-pz / VS + cy);
          const z = Math.round(py / VS + cz);
          if (x < 0 || y < 0 || z < 0 || x >= dx || y >= dy || z >= dz) continue;
          const cand = labels[(x * dy + y) * dz + z] ?? 0;
          if (cand && corticalOk[cand]) id = cand;        // a CORTICAL parcel only
        }
        if (!id) {
          // second attempt: straight toward the volume centre
          const rn = Math.hypot(wx, wy, wz) || 1;
          const ix = -wx / rn, iy = -wy / rn, iz = -wz / rn;
          for (let k = 1; k <= 10 && !id; k++) {
            const mm = k * 1.15;
            const px = wx + ix * mm * VS, py = wy + iy * mm * VS, pz = wz + iz * mm * VS;
            const x = Math.round(px / VS + cx);
            const y = Math.round(-pz / VS + cy);
            const z = Math.round(py / VS + cz);
            if (x < 0 || y < 0 || z < 0 || x >= dx || y >= dy || z >= dz) continue;
            const cand = labels[(x * dy + y) * dz + z] ?? 0;
            if (cand && corticalOk[cand]) id = cand;
          }
        }
        ids[i] = id;
        verts++;
        // GYRAL OCCLUSION WALKED ALONG THE TRUE SURFACE NORMAL. Deep in a sulcus
        // the neighbouring bank sits a few millimetres out along this vertex's
        // normal (tissue there → dark); a gyrus crown is open to the air
        // (bright). The previous walk used the vertex's RADIAL direction from
        // the volume centre, which is NOT the surface normal on the walls of a
        // fold — so the sulci never darkened and the brain read as a flat,
        // painted image. This term is still baked (deterministic, no light
        // dependence) but it is now a real ambient-occlusion signal under the
        // lit material below.
        let shade = 0.62;   // fallback: a mid-dark surface for unlabelled verts
        {
          const wx0 = tmp.x, wy0 = tmp.y, wz0 = tmp.z;
          let occ = 0, taps = 0;
          for (const mm of [1.2, 2.4, 3.6, 5.0, 6.5, 8.5]) {
            const s = mm * VS;
            const sx = Math.round((wx0 + nvec.x * s) / VS + cx);
            const sy = Math.round(-(wz0 + nvec.z * s) / VS + cy);
            const sz = Math.round((wy0 + nvec.y * s) / VS + cz);
            if (sx < 0 || sy < 0 || sz < 0 || sx >= dDims || sy >= dDims || sz >= dDims) { taps++; continue; }
            occ += dens[(sx * dDims + sy) * dDims + sz]! / 255;
            taps++;
          }
          shade = Math.max(0.18, 1 - 1.05 * (taps ? occ / taps : 0));
        }
        const sh = Math.min(1.0, 0.42 + 0.68 * shade);   // brightest crest never clips to white
        if (id) {
          hit++;
          const o4 = id * 4;
          // `rgba` is the surfaceAlbedo LUT: LINEAR 0..1, already converted.
          base[i * 3] = Math.min(1, rgba[o4]! * sh);
          base[i * 3 + 1] = Math.min(1, rgba[o4 + 1]! * sh);
          base[i * 3 + 2] = Math.min(1, rgba[o4 + 2]! * sh);
        } else {
          // No-parcel tissue: keep it a quiet desaturated grey. At the old
          // 0.62 it was the brightest thing on the lit surface (blown white
          // ribbons along every unparcellated sulcus).
          base[i * 3] = 0.30 * sh; base[i * 3 + 1] = 0.285 * sh; base[i * 3 + 2] = 0.27 * sh;
        }
      }
      surfacePaint.set(geo, { ids, base });
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(base), 3));
      // LIT, NOT BAKED. The surface used to be a MeshBasicMaterial: the
      // renderer painted the baked vertex colours verbatim, so no light ever
      // touched the geometry — a still frame carried no highlight, no falloff
      // and no rim, and the brain read as a 2D watercolour until you rotated it
      // and the parallax gave it away. It is now a physical tissue material
      // under the key/rim/fill rig + the PMREM environment, with the baked
      // occlusion above riding in the albedo as ambient occlusion.
      // DoubleSide: this GLB's triangle winding is inverted, so FrontSide culled
      // the near faces and the dark background showed through the silhouette.
      // Three flips the normal for back faces, so DoubleSide now lights
      // correctly from either side.
      const old = mesh.material as THREE.Material;
      const mat = new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.7,
        metalness: 0.0,
        clearcoat: 0.0,
        sheen: 0.0,
        envMapIntensity: 0.4,
        side: THREE.DoubleSide,
      });
      mesh.material = mat as unknown as typeof mesh.material;
      old.dispose();
      mat.needsUpdate = true;
    });
  }
  console.log(`[atlas] surface parcellated: ${verts} vertices, ${(100 * hit / Math.max(1, verts)).toFixed(1)}% landed in labelled tissue`);
  // the paint changed -> the ghost needs its own albedo, and any selection
  // already asked for must be re-shown against the new geometry
  ghostColors = new WeakMap();
  applySurfaceSelection();
  syncSolids();
  invalidate();
}

/** THE GHOST. With nothing selected the stage is the approved parcellation:
    the fsaverage pial surface, parcel colours, neutral tone mapping, the studio
    light rig and the baked fold occlusion — the render the CEO approved
    ("This Brain is exactly what I want"). With a selection, the SAME surface
    turns translucent and cool so it still reads as a brain with its folds,
    while the selected regions render as SOLID volumes in front of it (the
    ref-B model). Only the albedo and the blend state change here: geometry,
    lights and tone mapping stay exactly as approved. */
const GHOST_OPACITY = 0.28;
let ghostColors = new WeakMap<THREE.BufferGeometry, Float32Array>();

function ghostPaintFor(geo: THREE.BufferGeometry, base: Float32Array): Float32Array {
  const cached = ghostColors.get(geo);
  if (cached) return cached;
  // One pale, cool tone per vertex carrying the baked occlusion as luminance,
  // so sulci still darken and gyri still catch the key light: a ghost with
  // folds, not a flat silhouette.
  const out = new Float32Array(base.length);
  for (let i = 0; i < base.length; i += 3) {
    const lum = 0.25 * base[i]! + 0.55 * base[i + 1]! + 0.20 * base[i + 2]!;
    // Steeper ramp than a flat wash: sulci (dim baked occlusion) fall to a
    // third of the gyral value, so the folds stay legible under the translucency
    // the way ref-B reads. A little of the parcel hue survives so the ghost is
    // still "the same brain, gone quiet" rather than a grey placeholder.
    const k = Math.min(0.94, 0.06 + 2.05 * lum);
    out[i] = 0.58 * k + 0.15 * base[i]!;
    out[i + 1] = 0.62 * k + 0.15 * base[i + 1]!;
    out[i + 2] = 0.71 * k + 0.11 * base[i + 2]!;
  }
  ghostColors.set(geo, out);
  return out;
}

function applySurfaceSelection(): void {
  const active = selectionIds.size > 0;
  for (const [, root] of nodeMeshes) {
    root.traverse((o: THREE.Object3D) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.geometry?.attributes.position) return;
      const geo = mesh.geometry;
      const paint = surfacePaint.get(geo);
      const attr = geo.attributes.color as THREE.BufferAttribute | undefined;
      if (!paint || !attr) return;
      const col = attr.array as Float32Array;
      col.set(active ? ghostPaintFor(geo, paint.base) : paint.base);
      attr.needsUpdate = true;
      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      if (mat.transparent !== active) {
        mat.transparent = active;
        mat.opacity = active ? GHOST_OPACITY : 1;
        mat.depthWrite = !active;
        mat.needsUpdate = true;   // blend state is part of the shader program key
      } else if (active) {
        mat.opacity = GHOST_OPACITY;
      }
    });
  }
}

// ---------------------------------------------------------- scene toggle ----
// 3D is the sculpture; Slices is the parcellation map. One stage, two faces.
let sliceView: SliceView | null = null;

function ensureSliceView(): SliceView | null {
  if (sliceView) return sliceView;
  const v = volumeState;
  if (!v) return null;
  sliceView = mountSliceView({
    source: {
      labels: v.labels,
      dims: v.dims,
      bbox: v.bbox,
      rgba: v.rgba,
      nameOf: (id) => v.byId[id]?.name ?? `label ${id}`,
      regionOf: (id) => v.byId[id]?.regionId ?? null,
      regionNameOf: (rid) => DATA?.regions.find((r) => r.id === rid)?.name ?? rid,
    },
    onPick: (regionId) => {
      setScene('3d');
      if (!regionId) return;
      const r = regions.find((x) => x.id === regionId);
      if (r) select(r, { fly: true });
    },
  });
  return sliceView;
}

function setScene(mode: '3d' | 'slices'): void {
  const onSlices = mode === 'slices';
  if (onSlices) {
    const sv = ensureSliceView();
    if (!sv) return;
    sv.show();
  } else {
    sliceView?.hide();
  }
  const stageEl = document.getElementById('stage');
  if (stageEl) stageEl.style.visibility = onSlices ? 'hidden' : '';
  const note = document.getElementById('modeNote');
  if (note) {
    note.textContent = onSlices ? NOTE_SLICES : NOTE_3D;
  }
  labelRenderer.domElement.style.visibility = onSlices ? 'hidden' : '';
  controls.enabled = !onSlices;
  document.querySelectorAll<HTMLButtonElement>('#sceneMode button').forEach((b) =>
    b.classList.toggle('active', b.dataset.scene === mode));
  invalidate();
}

document.querySelectorAll<HTMLButtonElement>('#sceneMode button').forEach((b) =>
  b.addEventListener('click', () => setScene((b.dataset.scene as '3d' | 'slices' | undefined) ?? '3d')));

async function mountVolumeStage(): Promise<void> {
  const [meta, cents, parcels] = await Promise.all([
    fetch('/assets/brain/volume/volume.json?v=@@V@@').then((r) => r.json()),
    fetch('/assets/brain/volume/centroids.json?v=@@V@@').then((r) => r.json()).catch(() => null),
    fetch('/assets/brain/volume/parcel-colors.json?v=@@V@@').then((r) => r.json()).catch(() => null),
  ]);
  const lo = new Uint8Array(await (await fetch('/assets/brain/volume/labels-u8.lo.bin?v=@@V@@')).arrayBuffer());
  // the field behind the sculpted surface: 1.6 mm, one light blur pass — fine
  // enough to keep the gyri apart, smooth enough to bisect an isosurface
  const [densMeta, densBuf] = await Promise.all([
    fetch('/assets/brain/volume/density.json?v=@@V@@').then((r) => r.json()).catch(() => null),
    fetch('/assets/brain/volume/density-160.bin?v=@@V@@').then((r) => r.arrayBuffer()),
  ]);
  const densRaw = new Uint8Array(densBuf);
  const dd = (densMeta?.dims ?? [160, 160, 160]) as [number, number, number];
  const densTex = new THREE.Data3DTexture(densRaw, dd[0], dd[1], dd[2]);
  densTex.format = THREE.RedFormat;
  densTex.type = THREE.UnsignedByteType;
  densTex.minFilter = densTex.magFilter = THREE.LinearFilter;
  densTex.unpackAlignment = 1;
  densTex.wrapS = densTex.wrapT = densTex.wrapR = THREE.ClampToEdgeWrapping;
  densTex.needsUpdate = true;
  const dims = meta.dims as [number, number, number];
  const [dx, dy, dz] = dims;

  const texture = new THREE.Data3DTexture(lo, dx, dy, dz);
  texture.format = THREE.RedFormat;
  texture.type = THREE.UnsignedByteType;
  texture.minFilter = texture.magFilter = THREE.NearestFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;

  const lutData = new Uint8Array(256 * 4);
  const byRegionId = new Map<string, number[]>();
  // The generator's LUT paints every cortical parcel with ONE colour, so 150
  // parcels read as a single warm-grey mass. parcel-colors.json gives each
  // parcel its lobe's hue (the atlas's own LOBE_HEX) plus a stable jitter.
  const parcelHex: Record<string, { hex: string; lobe: string }> = parcels?.labels ?? {};
  for (let i = 0; i < meta.lut.length; i++) {
    const e = meta.lut[i];
    const hex = parcelHex[String(e.id)]?.hex ?? e.color;
    const c = new THREE.Color(hex);
    lutData[i * 4] = Math.round(c.r * 255); lutData[i * 4 + 1] = Math.round(c.g * 255);
    lutData[i * 4 + 2] = Math.round(c.b * 255); lutData[i * 4 + 3] = 255;
    // white-matter parcels must not answer to a cortical region id (the
    // greedy join mapped the whole cerebral white matter to one sulcus)
    if (e.regionId && e.group !== 'white') {
      const arr = byRegionId.get(e.regionId) || [];
      arr.push(e.id); byRegionId.set(e.regionId, arr);
    }
  }
  // ONE palette everywhere: the 3D stage wears the SAME parcel hues as the
  // 2D map, but lifted to one bright value — the CEO chose a coloured atlas,
  // and the 2D parcellation is the look he already called beautiful. The 3D
  // was wearing a lobe-only chord that flattened neighbouring gyri into one
  // field, and then a dim one; this keeps the parcel identity, bright.
  const lut3d = new Uint8Array(256 * 4);
  const tmpCol = new THREE.Color();
  for (let i = 0; i < meta.lut.length; i++) {
    const e = meta.lut[i];
    tmpCol.set(parcelHex[String(e.id)]?.hex ?? e.color);
    const hsl = { h: 0, s: 0, l: 0 };
    tmpCol.getHSL(hsl);
    tmpCol.setHSL(hsl.h, Math.min(0.85, hsl.s * 1.08), 0.63);
    lut3d[i * 4] = Math.min(255, Math.round(tmpCol.r * 255));
    lut3d[i * 4 + 1] = Math.min(255, Math.round(tmpCol.g * 255));
    lut3d[i * 4 + 2] = Math.min(255, Math.round(tmpCol.b * 255));
    lut3d[i * 4 + 3] = 255;
  }
  const lutTex = new THREE.DataTexture(lut3d, 256, 1, THREE.RGBAFormat);
  lutTex.minFilter = lutTex.magFilter = THREE.NearestFilter;
  lutTex.needsUpdate = true;
  const mask = new Uint8Array(256).fill(255);
  const maskTex = new THREE.DataTexture(mask, 256, 1, THREE.RedFormat);
  maskTex.minFilter = maskTex.magFilter = THREE.NearestFilter;
  maskTex.needsUpdate = true;

  // the selection is its own 256-entry mask: hiding is about what exists,
  // selection is about what is LIT — the ghost pass reads them differently
  const sel = new Uint8Array(256).fill(0);
  const selTex = new THREE.DataTexture(sel, 256, 1, THREE.RedFormat);
  selTex.minFilter = selTex.magFilter = THREE.NearestFilter;
  selTex.needsUpdate = true;

  const bb = meta.bboxVox as [[number, number], [number, number], [number, number]];
  const centerVox: [number, number, number] = [
    (bb[0][0] + bb[0][1]) / 2, (bb[1][0] + bb[1][1]) / 2, (bb[2][0] + bb[2][1]) / 2,
  ];
  // world extents: volume x -> X, volume z -> Y, volume y -> Z
  const boxSize = new THREE.Vector3(dx * VS, dz * VS, dy * VS);

  const uniforms: Record<string, THREE.IUniform> = {
      map: { value: texture },
      dens: { value: densTex },
      lut: { value: lutTex },
      mask: { value: maskTex },
      sel: { value: selTex },
      selOn: { value: 0 },
      // 0 = no ghost shell from the volume: the translucent pial surface IS
      // the ghost. The box then draws only selected voxels the GLB solid
      // layer cannot represent (its own fallback).
      shellOn: { value: 1 },
      boxMin: { value: boxSize.clone().multiplyScalar(-0.5) },
      boxMax: { value: boxSize.clone().multiplyScalar(0.5) },
      dims: { value: new THREE.Vector3(dx, dy, dz) },
      cen: { value: new THREE.Vector3(centerVox[0], centerVox[1], centerVox[2]) },
      vs: { value: VS },
  };
  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms,
    vertexShader: `out vec3 vOrigin; out vec3 vDirection;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vOrigin = cameraPosition;
        vDirection = wp.xyz - cameraPosition;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `precision highp float; precision highp sampler3D;
      in vec3 vOrigin; in vec3 vDirection;
      out vec4 fragColor;
      uniform sampler3D map; uniform sampler3D dens;
      uniform sampler2D lut; uniform sampler2D mask; uniform sampler2D sel;
      uniform float selOn; uniform float shellOn;
      uniform vec3 boxMin; uniform vec3 boxMax;
      uniform vec3 dims; uniform vec3 cen; uniform float vs;

      vec2 hitBox(vec3 ro, vec3 rd) {
        vec3 inv = 1.0 / rd;
        vec3 t0 = (boxMin - ro) * inv, t1 = (boxMax - ro) * inv;
        vec3 tsm = min(t0, t1), tbg = max(t0, t1);
        return vec2(max(max(tsm.x, tsm.y), tsm.z), min(min(tbg.x, tbg.y), tbg.z));
      }
      vec3 texco(vec3 w) {
        vec3 v = vec3(w.x / vs + cen.x, -w.z / vs + cen.y, w.y / vs + cen.z);
        return v / dims;
      }
      bool inside(vec3 t) {
        return t.x >= 0.0 && t.x <= 1.0 && t.y >= 0.0 && t.y <= 1.0 && t.z >= 0.0 && t.z <= 1.0;
      }
      float densAt(vec3 w) { vec3 t = texco(w); return inside(t) ? texture(dens, t).r : 0.0; }
      int labelAt(vec3 w) {
        vec3 t = texco(w);
        if (!inside(t)) return 0;
        return int(floor(texture(map, t).r * 255.0 + 0.5));
      }
      bool shown(int id) { return id > 0 && texelFetch(mask, ivec2(id - 1, 0), 0).r > 0.5; }
      bool picked(int id) { return selOn > 0.5 && id > 0 && texelFetch(sel, ivec2(id - 1, 0), 0).r > 0.5; }
      float pk(vec3 p) { return picked(labelAt(p)) ? 1.0 : 0.0; }

      // key + fill + specular + rim, with an ambient term driven by the field
      vec3 shade(vec3 base, vec3 n, vec3 rd, float ao) {
        vec3 L1 = normalize(vec3(-0.45, 0.72, -0.50));
        vec3 L2 = normalize(vec3(0.62, 0.18, 0.58));
        vec3 V = -rd;
        float d1 = max(dot(n, L1), 0.0);
        float d2 = max(dot(n, L2), 0.0);
        float wrap = 0.5 + 0.5 * d1;
        vec3 H = normalize(L1 + V);
        // matte tissue, not ceramic: a low, broad sheen and a stronger
        // ambient-occlusion term so the folds read by shade rather than gloss
        float spec = pow(max(dot(n, H), 0.0), 16.0) * 0.075;
        float rim = pow(1.0 - max(dot(n, V), 0.0), 2.4);
        // two-tone: warm key + cool fill, a wrap so nothing goes dead-black,
        // and the AO only ever softens — never extinguishes — the surface
        vec3 col = base * (0.40 * ao + 0.50 * d1 + 0.18 * d2 + 0.08 * wrap);
        col += base * 0.10;                       // a gentle global bounce
        col += vec3(spec) * (0.4 + 0.6 * ao);
        col += base * rim * 0.28;
        return col;
      }

      void main() {
        vec3 rd = normalize(vDirection);
        vec2 hb = hitBox(vOrigin, rd);
        if (hb.x >= hb.y) discard;
        float t0 = max(hb.x, 0.0);
        float span = hb.y - t0;
        if (span <= 0.0) discard;

        float stepLen = vs * 2.2;
        int n = int(clamp(span / stepLen, 24.0, 420.0));
        float dt = span / float(n);
        bool haveSel = selOn > 0.5;

        float tPrev = t0;
        vec3 nrm = -rd;
        bool surfaced = false;

        // the ghost: the whole brain at low opacity, so a deep structure has a
        // place in space (the CEO's 'wireframe or opacity' context)
        vec3 ghost = vec3(0.0);
        float ga = 0.0;

        for (int i = 0; i <= 420; i++) {
          if (i > n) break;
          float t = t0 + float(i) * dt;
          vec3 pos = vOrigin + rd * t;

          if (!surfaced) {
            if (densAt(pos) <= 0.5) { tPrev = t; continue; }
            float lo = tPrev, hi = t;
            for (int k = 0; k < 5; k++) {
              float mid = 0.5 * (lo + hi);
              if (densAt(vOrigin + rd * mid) > 0.5) hi = mid; else lo = mid;
            }
            vec3 p = vOrigin + rd * hi;
            float e = vs * 1.7;
            vec3 g = vec3(
              densAt(p + vec3(e, 0.0, 0.0)) - densAt(p - vec3(e, 0.0, 0.0)),
              densAt(p + vec3(0.0, e, 0.0)) - densAt(p - vec3(0.0, e, 0.0)),
              densAt(p + vec3(0.0, 0.0, e)) - densAt(p - vec3(0.0, 0.0, e)));
            if (dot(g, g) > 1e-6) nrm = -normalize(g);
            surfaced = true;

            int sid = labelAt(p);
            if (sid == 0) { for (int k = 1; k <= 3; k++) { sid = labelAt(p + rd * (vs * float(k))); if (sid > 0) break; } }
            if (!shown(sid)) { tPrev = hi + dt; continue; }

            if (!haveSel) {
              // AO from the field itself: tight in a sulcus, open on a gyrus
              float e2 = vs * 2.4;
              float occ = densAt(p + nrm * e2) + densAt(p + nrm * e2 * 2.0) + densAt(p + nrm * e2 * 3.0);
              float ao = clamp(1.0 - occ * 0.52, 0.24, 1.0);
              vec3 base = texelFetch(lut, ivec2(sid - 1, 0), 0).rgb;
              fragColor = vec4(shade(base, nrm, rd, ao), 1.0);
              return;
            }
            if (picked(sid)) {
              vec3 base = texelFetch(lut, ivec2(sid - 1, 0), 0).rgb;
              vec3 c = shade(base * 1.12, nrm, rd, 1.0);
              fragColor = vec4(c, 1.0);
              return;
            }
            // THE GHOST IS THE SHELL, not fog: shade the outer surface dimly
            // once, then keep marching (coarse) for the selected structure
            if (shellOn > 0.5) {
              ghost = shade(vec3(0.62, 0.68, 0.78), nrm, rd, 0.45) * 0.62;
              ga = 0.42;
            }
            tPrev = hi + dt;
            continue;
          }

          // inside the brain: is this voxel one of the selected regions?
          int id = labelAt(pos);
          if (id <= 0 || !shown(id)) continue;
          if (picked(id)) {
            float e = vs * 1.1;
            vec3 gs = vec3(
              pk(pos + vec3(e, 0.0, 0.0)) - pk(pos - vec3(e, 0.0, 0.0)),
              pk(pos + vec3(0.0, e, 0.0)) - pk(pos - vec3(0.0, e, 0.0)),
              pk(pos + vec3(0.0, 0.0, e)) - pk(pos - vec3(0.0, 0.0, e)));
            vec3 nS = dot(gs, gs) < 1e-6 ? nrm : -normalize(gs);
            vec3 base = texelFetch(lut, ivec2(id - 1, 0), 0).rgb;
            vec3 c = shade(base * 1.15, nS, rd, 1.0);
            // the ghost shell sits in front of it
            fragColor = vec4(ghost * ga + c * (1.0 - ga), 1.0);
            return;
          }
        }

        if (ga < 0.01) discard;
        fragColor = vec4(ghost, ga);
      }`,
    transparent: true,
    depthWrite: false,
    // DOUBLE-sided: the fly-to parks the camera INSIDE the volume box for
    // subcortical targets, and a BackSide-only box renders nothing from in
    // there (the blank stage the CEO's deep link showed)
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
  mesh.scale.copy(boxSize);
  mesh.renderOrder = 5;
  mesh.visible = false;   // shown by applyRegionVisibility() — see THE DEEP FIX
  scene.add(mesh);
  // The mesh was never referenced again, so nothing could ever show it: that
  // is why selecting a DEEP structure (hippocampus, thalamus, a nucleus) lit
  // nothing at all and left an empty stage with a card reading "1 lit".
  volumeMesh = mesh;

  const byId: { name: string; regionId: string | null; lobe: string }[] = [];
  for (const e of meta.lut) {
    byId[e.id] = {
      name: e.name,
      regionId: e.group === 'white' ? null : e.regionId,
      lobe: parcelHex[String(e.id)]?.lobe ?? e.group,
    };
  }
  volumeState = { uniforms: uniforms as Record<string, { value: unknown }>, mask, maskTex, sel, selTex, byRegionId, labels: lo, dims, bbox: bb, centerVox, rgba: lutData, rgbaAtlas: lut3d, dens: densRaw, densDims: dd[0], lut: meta.lut, byId };
  // the region voxel counts & dense label ids of record (including the 32
  // regions whose labels are shared with an exact primary owner)
  const vregions = (meta as { regions?: Record<string, { voxels?: number; ids?: number[] }> }).regions;
  if (vregions) {
    for (const [rid, e] of Object.entries(vregions)) {
      if (!e) continue;
      if (typeof e.voxels === 'number') volumeVoxels.set(rid, e.voxels);
      if (Array.isArray(e.ids) && e.ids.length) byRegionId.set(rid, e.ids);
    }
  }

  // the markers have been waiting for this: their anchors are the voxels
  centroidsDoc = (cents as CentroidDoc | null) ?? null;
  if (cents && cents.regions) placeMarkersOnVolume(cents as CentroidDoc, centerVox);
  alignSurfaceToVolume();
  pullBackForVolume();

  // THE ONE VIEW: surfaces stand down the moment the volume stands up.
  applyRegionVisibility();
  paintSurface();
  invalidate();
}

// ------------------------------------------------------------------ modes ----
// the one-line note under SCENE in DISPLAY: what this view does with a click
const NOTE_3D = 'Selection stays solid; the rest turns to a ghost. Escape clears.';
const NOTE_SLICES = 'Wheel walks the stack · click a region to open it in 3D.';
function applyMode(): void {
  // ONE VIEW (CEO): surfaces never show — the pial stage owns the scene.
  for (const [, mesh] of nodeMeshes) mesh.visible = SURFACE_MODE;
  if (lobesGlb) lobesGlb.traverse((o: THREE.Object3D) => { if (o.isMesh) o.visible = false; });
  $('modeNote').textContent = NOTE_3D;
  invalidate();
}

// ----------------------------------------------------------------- clip ----
function applyClip(): void {
  const axis = clipAxis;
  const p = clipPlanes[0];
  if (axis === 'none') {
    p.normal.set(0, 0, 1); p.constant = 10; // fully outside
  } else {
    const v = parseFloat(($('clipPos') as HTMLInputElement).value);
    if (axis === 'x') { p.normal.set(1, 0, 0); p.constant = -v; }
    if (axis === 'y') { p.normal.set(0, 1, 0); p.constant = -v; }
    if (axis === 'z') { p.normal.set(0, 0, 1); p.constant = -v; }
  }
  invalidate();
}

// -------------------------------------------------------------- markers ----
const markerGeo = new THREE.SphereGeometry(0.0085, 12, 10);
const markerRoot = new THREE.Group();
scene.add(markerRoot);


function regionColor(r: EnginePart): string {
  if (r.lobe && LOBE_HEX[r.lobe]) return LOBE_HEX[r.lobe]!;
  const n = r.node && DATA!.nodes.find((x) => x.name === r.node);
  return n ? n.color : '#cccccc';
}

function buildMarkers(): void {
  const byId = new Map();
  for (const r of DATA!.regions) {
    const color = regionColor(r);
    const mesh = new THREE.Mesh(markerGeo, new THREE.MeshBasicMaterial({ color }));
    // The anchor is NOT r.pos any more — that is the retired surface model's
    // coordinate space, and it is exactly why the dots floated in the void.
    // placeMarkersOnVolume() sets the position from the voxels once the volume
    // lands; until then the marker is invisible, so nothing can be orphaned.
    mesh.userData.anchored = false;
    mesh.visible = false;
    mesh.userData.region = r;
    markerRoot.add(mesh);
    r.marker = mesh;

    const el = document.createElement('div');
    el.className = 'lbl';
    // The parcel colour goes on the DOT only. Colouring the text as well put
    // 11px light-blue type on the ~170-lum ghost shell in every capture —
    // legible on paper, mush on screen. Text stays near-white; --lbl feeds
    // .lbl::before so the dot still identifies the region by colour.
    el.style.setProperty('--lbl', color);
    el.textContent = r.abbr;
    const lo = new CSS2DObject(el);
    lo.position.set(0, 0, 0);
    mesh.add(lo);
    r.labelEl = el;
    r.labelObj = lo;
    byId.set(r.id, r);
    REGION_BY_ID.set(r.id, r);
    regions.push(r);
  }
  applyLabelDensity();
}

function applyRegionVisibility(): void {
  // One state, three consequences: the ghost body, the solid volumes, and the
  // information panel. The masks the Slices view reads are written by
  // syncSolids() — it is the only place that knows which regions the GLB
  // layer can draw and which must ride the voxel fallback.
  const lit = selectionIds.size > 0;
  for (const r of regions) {
    const anchored = r.marker ? r.marker.userData.anchored !== false : false;
    const on = lit && selectionIds.has(r.id);
    // the marker dot + abbr label name the selected regions on the stage —
    // capped so a 21-region correlate does not turn the brain into a word cloud
    if (r.marker) r.marker.visible = anchored && on;
    if (r.labelObj) r.labelObj.visible = anchored && on && selectionIds.size <= 8;
  }
  applySurfaceSelection();
  syncSolids();
  ui?.refresh();
  invalidate();
}

function applyLabelDensity(): void {
  for (const r of regions) {
    let show;
    if (labelDensity === 'none') show = false;
    else if (labelDensity === 'all') show = true;
    else show = r.kind === 'internal' || MAJOR.has(r.abbr) || (r.kind === 'surface' && r.abbr.length <= 3);
    // internals live inside the cortex: only advertise them in ghost mode
    if (r.kind === 'internal' && mode !== 'ghost') show = false;
    r.labelObj.visible = show;
    r.marker.visible = show;
  }
  if (selected) selected.marker.visible = true;
  applyRegionVisibility();
}

// Reusable temps: updateLabelFade runs every rendered frame for every visible
// label — allocating here fed the GC ~400 Vector3/s at "All" density and
// caused mobile jank spikes. These three never leave module scope.
const _labelN = new THREE.Vector3();
const _labelV = new THREE.Vector3();
const _labelW = new THREE.Vector3();

function updateLabelFade(): void {
  const camPos = camera.position;
  for (const r of regions) {
    if (!r.labelObj.visible) continue;
    let op = 1;
    if (r.kind !== 'internal') {
      _labelN.set(...r.normal);
      r.marker.getWorldPosition(_labelW);
      _labelV.copy(camPos).sub(_labelW).normalize();
      const d = _labelN.dot(_labelV);
      op = THREE.MathUtils.smoothstep(d, -0.15, 0.25);
      op = 0.15 + 0.85 * op;
    }
    const s = op.toFixed(2);
    if (r.labelEl!.style.opacity !== s) r.labelEl!.style.opacity = s;   // skip unchanged: no style churn
  }
}

// -------------------------------------------------------------- picking ----

// --------------------------------------------- the part-isolation law (CEO) --
// Every part of the brain is its own 3D anatomical structure; the parts fit
// together to build one brain. SELECTING a part shows THAT part's 3D alone —
// its real mesh where the GLB of record binds one, its true cortical patch
// (extracted on demand from the live hemisphere geometry) for surface parts,
// its anchor marker while no model exists. Fitted together = full brain.
const patchCache = new Map<string, THREE.Object3D>();

const partsIndex = new Map<string, { file: string; name?: string; tris?: number }>();
fetch('/assets/brain/parts/parts-index.json').then(r2 => r2.json()).then((j: { parts: Record<string, { file: string }> }) => {
  for (const [pid, meta] of Object.entries(j.parts)) partsIndex.set(pid, meta);
}).catch(() => { /* parts index optional until parts exist */ });


function partObject3d(r: EnginePart): THREE.Object3D | null {
  // 1. a real anatomical mesh of record — NOT the whole-hemisphere shells:
  //    Cortex_L/R are the ASSEMBLY's substrate; a surface part's own 3D is
  //    its extracted cortical patch (below), never the entire hemisphere.
  if (r.node === 'Cortex_L' || r.node === 'Cortex_R') return null;
  const nm = nodeMeshes.get(r.node);
  if (nm && !r.node.startsWith('(')) return nm;
  // 2. the part's true cortical patch (lazy — extracted from the CURRENT
  //    hemisphere geometry, so the LOD→full hot-swap is honored)
  if (r.kind !== 'internal' && r.mni[0] !== 0) {
    let p = patchCache.get(r.id) ?? null;
    if (!p) {
      const hemiObj = nodeMeshes.get(r.mni[0] < 0 ? 'Cortex_L' : 'Cortex_R');
      if (hemiObj) {
        // the hemisphere is a chunk GROUP (60 chunks sharing the source
        // attributes) — the gyrus surface spans many chunks, so extract from
        // EVERY chunk and merge: complete real cortical folds, per part.
        const chunks: THREE.Mesh[] = hemiObj.type === 'Group'
          ? (hemiObj.children.filter((c: THREE.Object3D): c is THREE.Mesh => (c as THREE.Mesh).isMesh))
          : [hemiObj as THREE.Mesh];
        const mat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(regionColor(r)), roughness: 0.55, metalness: 0,
          clearcoat: 0.1, sheen: 0.4, sheenColor: new THREE.Color('#ff9d8c'),
        });
        const merged = new THREE.Group();
        let tris = 0;
        for (const chunk of chunks) {
          // the SCENE-space anchor: the marker position (where the part lives)
          const piece = extractPatch(chunk, { x: r.pos[0], y: r.pos[1], z: r.pos[2] },
            angularRadius(r.kind), mat);
          // count BEFORE merged.add — Object3D.add re-parents (steals) the
          // child, and the source group's children.length drops to 0
          if (piece && piece.children[0]) { tris++; merged.add(piece.children[0]); }
        }
        if (tris > 0) {
          merged.name = `part-${r.id}`;
          merged.visible = false;
          scene.add(merged);
          patchCache.set(r.id, merged);
          p = merged;
        }
      }
    }
    return p;
  }
  return null; // pending — the anchor marker stands in
}

// ══════════════════════════════════════════════════════════════════════════
// THE SELECTION (CEO 2026-11-10) — one store, one render path
// ══════════════════════════════════════════════════════════════════════════
// `selectionIds` is the truth: the regions whose SOLID volumes are lit. The
// panel state is DERIVED from it (nothing / one / several) unless a correlate
// term or a circuit owns the stage, which is explicit state. Every mutation
// ends in applyRegionVisibility(): the cortex becomes a ghost, the solid
// volumes load and show, the chip bar and the information panel refresh.

function setSelectionIds(ids: readonly string[], additive = false): void {
  if (!additive) {
    selectionIds.clear();
    activeTerm = null;
    activeCircuit = null;
  }
  for (const id of ids) {
    if (additive && selectionIds.has(id)) selectionIds.delete(id);
    else selectionIds.add(id);
  }
  const one = selectionIds.size === 1 ? [...selectionIds][0]! : null;
  selected = one ? REGION_BY_ID.get(one) ?? null : null;
  applyRegionVisibility();
}

function clearSelection(): void {
  selectionIds.clear();
  activeTerm = null;
  activeCircuit = null;
  selected = null;
  applyRegionVisibility();
}

/** tap-to-select, tap-again-to-deselect; tapping a different region ADDS it —
    the chip bar is the set, and several solids side by side is the point */
function toggleRegion(rid: string): void {
  const adding = !selectionIds.has(rid);
  activeTerm = null;
  activeCircuit = null;
  if (adding) selectionIds.add(rid);
  else selectionIds.delete(rid);
  const one = selectionIds.size === 1 ? [...selectionIds][0]! : null;
  selected = one ? REGION_BY_ID.get(one) ?? null : null;
  applyRegionVisibility();
  if (adding && selected) flyToRegion(selected);
}

function selectOnly(rid: string, fly = true): void {
  activeTerm = null;
  activeCircuit = null;
  selectionIds.clear();
  selectionIds.add(rid);
  selected = REGION_BY_ID.get(rid) ?? null;
  applyRegionVisibility();
  if (fly && selected) flyToRegion(selected);
}

/** the legacy entry point the Slices view and the views seam call */
function select(r: EnginePart, { fly = true }: { fly?: boolean; add?: boolean } = {}): void {
  selectOnly(r.id, fly);
}

function openCorrelate(term: string | null, { fly = true }: { fly?: boolean } = {}): void {
  if (!term) {
    activeTerm = null;
    selectionIds.clear();
    selected = null;
    applyRegionVisibility();
    return;
  }
  const t = CORR_DOC?.terms.find((x) => x.term === term) ?? null;
  activeCircuit = null;
  activeTerm = term;
  selectionIds.clear();
  if (t) for (const rr of t.regions) selectionIds.add(rr.id);
  selected = null;
  applyRegionVisibility();
  const first = t?.regions[0];
  if (fly && first) {
    const r = REGION_BY_ID.get(first.id);
    if (r) flyToRegion(r);
  }
}

function openCircuit(id: string | null, { fly = false }: { fly?: boolean } = {}): void {
  if (!id) {
    activeCircuit = null;
    selectionIds.clear();
    selected = null;
    applyRegionVisibility();
    return;
  }
  const c = CIRCUITS?.find((x) => x.id === id) ?? null;
  activeTerm = null;
  activeCircuit = id;
  selectionIds.clear();
  if (c) for (const m of c.members) if (REGION_BY_ID.has(m)) selectionIds.add(m);
  selected = null;
  applyRegionVisibility();
  const first = c?.members.find((m) => REGION_BY_ID.has(m));
  if (fly && first) {
    const r = REGION_BY_ID.get(first);
    if (r) flyToRegion(r);
  }
}

// ---------------------------------------------------------- the solid layer --
// THE SOLID SELECTION. One GLB per region (lane atlas-volume), added to the
// scene with an IDENTITY transform: those vertices are already in this scene
// frame (volume-scene-mm90 — origin at the volume box centre, 1 unit = 90 mm).
// Fetched lazily on the first selection, cached for the session.
// A region with no mesh — or whose mesh is still in flight — rides the voxel
// fallback: the ray-marched label volume with the box's ghost shell OFF, so
// the translucent pial surface stays the only ghost.
interface SolidMeta {
  glb?: string;
  /** the dense LUT ids this region OWNS. A label may back several regions:
      `lut[].regionId` names only the exact primary owner, so the hide/show
      masks must be built from these lists, not from the LUT. */
  ids?: number[];
  voxels?: number;
  centroid?: [number, number, number];
  bbox?: number[][];
  color?: string;
  tris?: number;
  frame?: string;
  units?: string;
}
const solidRoot = new THREE.Group();
solidRoot.name = 'solid-selection';
solidRoot.renderOrder = 1;
scene.add(solidRoot);
const solidCache = new Map<string, THREE.Object3D>();
/** region → its dense label ids, filled from regions-index.json (see SolidMeta.ids) */
const solidIds = new Map<string, number[]>();
const solidPending = new Set<string>();
const solidFailed = new Set<string>();
let SOLID_INDEX: Record<string, SolidMeta> | null = null;
let solidIndexState: 'idle' | 'loading' | 'ready' | 'absent' = 'idle';
const SOLID_LOAD_CAP = 6;   // concurrent fetches; the cache grows to all 120

function solidColorOf(rid: string, meta: SolidMeta | null): THREE.Color {
  const part = REGION_BY_ID.get(rid);
  const c = new THREE.Color(meta?.color ?? (part ? regionColor(part) : '#c9a06a'));
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  // the parcel hues are deep albedo; a SOLID anatomical mass needs them at a
  // readable mid value under the same studio rig, and neighbours must differ
  c.setHSL(hsl.h, Math.min(1, hsl.s * 1.22), THREE.MathUtils.clamp(hsl.l * 1.04 + 0.06, 0.42, 0.60));
  return c;
}

function solidMaterial(rid: string, meta: SolidMeta | null): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: solidColorOf(rid, meta),
    roughness: 0.62,
    metalness: 0.0,
    clearcoat: 0.04,
    clearcoatRoughness: 0.6,
    sheen: 0.14,
    sheenColor: new THREE.Color('#ffb894'),
    envMapIntensity: 0.55,
    side: THREE.DoubleSide,        // a closed mass: both faces carry the light
    clippingPlanes: clipPlanes,
  });
}

async function ensureSolidIndex(): Promise<void> {
  if (solidIndexState !== 'idle') return;
  solidIndexState = 'loading';
  try {
    const doc = await fetchJSON<{ regions?: Record<string, SolidMeta> } | Record<string, SolidMeta>>(
      '/assets/brain/volume/regions-index.json?v=@@V@@',
    );
    const map = (doc as { regions?: Record<string, SolidMeta> }).regions ?? (doc as Record<string, SolidMeta>);
    SOLID_INDEX = map ?? null;
    solidIndexState = SOLID_INDEX ? 'ready' : 'absent';
    if (SOLID_INDEX) {
      let n = 0;
      solidIds.clear();
      for (const [rid, m] of Object.entries(SOLID_INDEX)) {
        if (!m) continue;
        if (m.glb) n++;
        if (Array.isArray(m.ids) && m.ids.length) solidIds.set(rid, m.ids);
      }
      console.log(`[atlas] solid region meshes: ${n} in the index, ${solidIds.size} id lists`);
    }
  } catch {
    solidIndexState = 'absent';
    SOLID_INDEX = null;
    console.log('[atlas] no regions-index.json yet — the voxel fallback carries selection');
  }
  syncSolids();
}

async function loadSolidMesh(rid: string, meta: SolidMeta): Promise<void> {
  if (!meta.glb) return;
  solidPending.add(rid);
  const url = meta.glb.startsWith('/') ? meta.glb : `/assets/brain/volume/${meta.glb}`;
  try {
    const obj = await loadModel(url);
    const mat = solidMaterial(rid, meta);
    obj.traverse((o: THREE.Object3D) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
      mesh.material = mat;
    });
    const group = new THREE.Group();
    group.name = `solid-${rid}`;
    group.userData.rid = rid;
    group.add(obj);
    group.visible = selectionIds.has(rid);
    solidRoot.add(group);
    solidCache.set(rid, group);
    console.log(`[atlas] solid mesh ${rid} on stage (${meta.tris ?? '?'} tris)`);
  } catch (e) {
    solidFailed.add(rid);
    console.warn(`[atlas] solid mesh ${rid} failed — the voxel fallback carries it`, e);
  } finally {
    solidPending.delete(rid);
    syncSolids();
    ui?.refresh();
    invalidate();
  }
}

/** the regions the label-volume shader must draw: selected regions the GLB
    layer is not (yet) showing */
function shaderCarried(): Set<string> {
  const out = new Set<string>();
  for (const rid of selectionIds) {
    const g = solidCache.get(rid);
    if (g && g.visible) continue;
    out.add(rid);
  }
  return out;
}

function writeSelectionMasks(ids: Set<string>): void {
  const v = volumeState;
  if (!v) return;
  const sm = v.sel;
  for (let i = 0; i < 256; i++) sm[i] = 0;
  for (const rid of ids) {
    // the region's OWN dense ids first (they cover the 32 regions whose labels
    // are shared with an exact owner), then the LUT's primary-owner list
    const own = solidIds.get(rid);
    if (own) for (const x of own) sm[x] = 255;
    const arr = v.byRegionId.get(rid);
    if (arr) for (const x of arr) sm[x] = 255;
  }
  v.selTex.needsUpdate = true;
  const on = v.uniforms.selOn;
  if (on) on.value = ids.size ? 1 : 0;
  const shell = v.uniforms.shellOn;
  if (shell) shell.value = 0;   // the pial ghost is the ghost; the box is solid-only
}

function syncSolids(): void {
  if (selectionIds.size === 0) {
    for (const g of solidCache.values()) g.visible = false;
    writeSelectionMasks(new Set());
    if (volumeMesh) volumeMesh.visible = false;
    return;
  }
  if (solidIndexState === 'idle') void ensureSolidIndex();
  const want = new Set(selectionIds);
  for (const [rid, g] of solidCache) g.visible = want.has(rid);
  for (const rid of want) {
    const meta = SOLID_INDEX?.[rid];
    if (!meta?.glb) continue;
    if (solidCache.has(rid) || solidPending.has(rid) || solidFailed.has(rid)) continue;
    if (solidPending.size >= SOLID_LOAD_CAP) continue;
    void loadSolidMesh(rid, meta);
  }
  const shaderIds = shaderCarried();
  writeSelectionMasks(shaderIds);
  if (volumeMesh) volumeMesh.visible = shaderIds.size > 0;
}

// ------------------------------------------------- the sidecars of record --
interface KnowledgeCite { source: string; work: string; locator?: string }
interface KnowledgeEntry {
  name?: string;
  anatomical?: { text: string; citations: KnowledgeCite[] } | null;
  functional?: { text: string; citations: KnowledgeCite[] } | null;
  connectome?: {
    efferents: { to: string; toName: string; modality: string; tract: string | null; direction: string; citation: KnowledgeCite | null }[];
    afferents: { from: string; fromName: string; modality: string; tract: string | null; direction: string; citation: KnowledgeCite | null }[];
  } | null;
  quantitative?: {
    morphometrics?: Record<string, { value: number; unit: string; sex?: string; n?: number; citation?: KnowledgeCite }[]>;
    electrophysiology?: { oscillations?: { band: string; bandHz: [number, number]; species?: string; citations?: KnowledgeCite[] }[] };
    neurochemistry?: { principalTransmitter?: string; modulators?: string[] };
  } | null;
  qualitative?: { kind: string; species?: string; text: string; citations?: KnowledgeCite[] }[] | null;
  modalities?: { kind: string; effect: string; basis?: string; species?: string; citations?: KnowledgeCite[] }[] | null;
  partonomy?: { id: string; label: string; abbr: string; relation: string }[];
}
interface CorrelateEntry {
  instrument: string; role: string; tier: string; credibility: string; via: string;
  observedEffect: string; flagged: string[] | null; hosted: string | null;
}
interface TermEntry { term: string; n: number; w: number; regions: { id: string; w: number }[] }
interface CorrRegionDoc {
  id: string; name: string; abbr: string; lobe: string; kind: string; side: string;
  terms: string[]; instruments: Partial<Record<'assessor' | 'inhibitor' | 'stimulator', string[]>> | null;
  hasPage: boolean;
}
interface CorrelateIndexDoc {
  terms: TermEntry[];
  regions: CorrRegionDoc[];
  circuits: { id: string; label: string; abbr?: string; members: string[]; relation: string; cite?: string; desc?: string }[];
}
interface InstrumentsIndexDoc {
  pairs: number;
  regionCount: number;
  instruments: Record<string, { roles: string[]; regions: number; pairs: number }>;
}
interface GroupsDoc {
  groups: { id: string; label: string; abbr?: string; members: string[]; relation: string; cite?: string; desc?: string }[];
}

let KNOWLEDGE: Record<string, KnowledgeEntry> | null = null;
let CORRELATES: Record<string, CorrelateEntry[]> | null = null;
let CORR_DOC: UICorrelateDoc | null = null;
let CIRCUITS: UICircuit[] | null = null;
let INSTRUMENTS_INDEX: InstrumentsIndexDoc | null = null;

function needlesOf(rid: string): UINeedle[] | null {
  if (CORRELATES === null) return null;
  return (CORRELATES[rid] ?? []).map((c) => ({
    instrument: c.instrument,
    role: c.role,
    tier: c.tier,
    credibility: c.credibility,
    observedEffect: c.observedEffect,
    hosted: c.hosted,
  }));
}

function knowledgeOf(rid: string): UIKnowledge | null {
  const k = KNOWLEDGE?.[rid];
  if (!k) return null;
  return {
    anatomical: k.anatomical ? { text: k.anatomical.text, citations: k.anatomical.citations } : null,
    functional: k.functional ? { text: k.functional.text, citations: k.functional.citations } : null,
    connectome: k.connectome ?? null,
    quantitative: k.quantitative ?? null,
    qualitative: k.qualitative ?? null,
    modalities: k.modalities ?? null,
    partonomy: k.partonomy ?? [],
  };
}

let uiRegionCache: UIRegion[] | null = null;
function uiRegions(): UIRegion[] {
  if (uiRegionCache) return uiRegionCache;
  uiRegionCache = regions.map((r) => ({
    id: r.id,
    name: r.name,
    abbr: r.abbr,
    side: r.side,
    kind: r.kind,
    lobe: r.lobe,
    // one line of function: the document's `desc` when it has one, else its
    // `node` field when that is prose rather than a mesh name (internal parts)
    oneliner: (r.desc || (/[.;]/.test(r.node) && r.node.length > 42 ? r.node : '')).trim(),
  }));
  return uiRegionCache;
}

let pairTotal = 0;
function pairsCount(): number {
  if (INSTRUMENTS_INDEX) return INSTRUMENTS_INDEX.pairs;
  if (!CORRELATES || pairTotal) return pairTotal;
  for (const rows of Object.values(CORRELATES)) pairTotal += rows.length;
  return pairTotal;
}

async function loadSidecars(): Promise<void> {
  const load = async <T>(url: string): Promise<T | null> => {
    try {
      return await fetchJSON<T>(url);
    } catch (e) {
      console.warn('[atlas] sidecar missing', url, e);
      return null;
    }
  };
  const [kn, corr, idx, groups, inst] = await Promise.all([
    load<{ parts: Record<string, KnowledgeEntry> }>('/assets/brain/data/knowledge.json'),
    load<{ parts: Record<string, CorrelateEntry[]> }>('/assets/brain/data/correlates.json'),
    load<CorrelateIndexDoc>('/assets/brain/data/correlate-index.json'),
    load<GroupsDoc>('/assets/brain/data/region-groups.json'),
    load<InstrumentsIndexDoc>('/assets/brain/data/instruments-index.json'),
  ]);
  if (kn?.parts) KNOWLEDGE = kn.parts;
  if (corr?.parts) CORRELATES = corr.parts;
  if (idx?.terms && idx.regions) {
    CORR_DOC = {
      terms: idx.terms,
      regions: idx.regions.map((r) => ({
        id: r.id, name: r.name, abbr: r.abbr, lobe: r.lobe, kind: r.kind, side: r.side,
        terms: r.terms, instruments: r.instruments, hasPage: r.hasPage,
      })),
      circuits: idx.circuits,
    };
  }
  if (idx?.circuits?.length) {
    CIRCUITS = idx.circuits.map((g) => ({
      id: g.id,
      label: g.label,
      ...(g.abbr ? { abbr: g.abbr } : {}),
      members: g.members,
      relation: g.relation,
      ...(g.cite ? { cite: g.cite } : {}),
      ...(g.desc ? { desc: g.desc } : {}),
    }));
  } else if (groups?.groups) {
    CIRCUITS = groups.groups.map((g) => ({
      id: g.id,
      label: g.label,
      ...(g.abbr ? { abbr: g.abbr } : {}),
      members: g.members,
      relation: g.relation,
      ...(g.cite ? { cite: g.cite } : {}),
      ...(g.desc ? { desc: g.desc } : {}),
    }));
  }
  if (inst) INSTRUMENTS_INDEX = inst;
  console.log(
    `[atlas] sidecars: ${Object.keys(KNOWLEDGE ?? {}).length} anatomy/function records, ` +
    `${Object.keys(CORRELATES ?? {}).length} instrument maps, ` +
    `${CORR_DOC?.terms.length ?? 0} correlate terms, ${CIRCUITS?.length ?? 0} circuits`,
  );
  ui?.refresh();
}

function hostBridge(): UIHost {
  return {
    region: (id) => {
      const r = REGION_BY_ID.get(id);
      return r ? (uiRegions().find((x) => x.id === r.id) ?? null) : null;
    },
    allRegions: uiRegions,
    lobeHex: LOBE_HEX,
    lobeLabel: LOBE_LABEL,
    lobeDesc: LOBE_DESC,
    counts: () => ({
      regions: regions.length,
      structures: STRUCTURES?.length ?? 0,
      lobes: DATA?.lobes.length ?? 0,
      pairs: pairsCount(),
      instruments: INSTRUMENTS_INDEX ? Object.keys(INSTRUMENTS_INDEX.instruments).length : 0,
      regionsWithInstruments: INSTRUMENTS_INDEX?.regionCount ?? 0,
    }),
    voxelsOf: (id) => volumeVoxels.get(id) ?? centroidsDoc?.regions[id]?.count ?? null,
    knowledge: knowledgeOf,
    needles: needlesOf,
    correlate: () => CORR_DOC,
    circuits: () => CIRCUITS,
    structures: () => STRUCTURES,
    hasPage: (id) => REGION_PAGES ? REGION_PAGES.has(id) : true,
    state: () => ({ selection: [...selectionIds], correlate: activeTerm, circuit: activeCircuit }),
    toggle: toggleRegion,
    only: (id) => selectOnly(id, true),
    selectMany: (ids) => setSelectionIds(ids, false),
    clear: clearSelection,
    correlateTerm: (term) => openCorrelate(term),
    circuit: (id) => openCircuit(id),
    flyTo: (id) => {
      const r = REGION_BY_ID.get(id);
      if (r) flyToRegion(r);
    },
  };
}

function regionIdFromToken(tok: string): string | null {
  const direct = REGION_BY_ID.get(tok);
  if (direct) return direct.id;
  const abbr = regions.find((r) => r.abbr.toLowerCase() === tok.toLowerCase());
  return abbr ? abbr.id : null;
}

/** URL state — shared links and deterministic captures:
    ?region=<id> (select + fly) · ?sel=a,b · ?corr=<term> · ?circuit=<id> ·
    ?dd=regions|correlates · ?q=<query> · ?fly=1 */
function applyDeepLinks(): void {
  const term = qs.get('corr');
  const circuit = qs.get('circuit');
  const sel = qs.get('sel') ?? qs.get('region');
  if (term) {
    openCorrelate(term, { fly: false });
  } else if (circuit) {
    openCircuit(circuit, { fly: qs.get('fly') === '1' });
  } else if (sel) {
    const ids = sel.split(',').map(regionIdFromToken).filter((x): x is string => !!x);
    if (ids.length) {
      setSelectionIds(ids, false);
      if (qs.get('region') || qs.get('fly') === '1') {
        const first = ids[0] ? REGION_BY_ID.get(ids[0]) : null;
        if (first) flyToRegion(first);
      }
    }
  }
  const dd = qs.get('dd');
  if (dd === 'regions' || dd === 'correlates') ui?.open(dd);
  const q = qs.get('q');
  if (q && (dd === 'regions' || dd === 'correlates')) ui?.setQuery(dd, q);
}

// ── the card's own controls ────────────────────────────────────────────────
$('infoClose').addEventListener('click', clearSelection);
$('infoBack').addEventListener('click', restoreAssembly);
$('infoFly').addEventListener('click', () => {
  if (selected) flyToRegion(selected);
});
globalThis.addEventListener('keydown', (ev: KeyboardEvent) => {
  if (ev.key !== 'Escape') return;
  if (ui?.close()) return;                 // an open dropdown closes first
  ui?.closeHover();
  if (selectionIds.size || activeTerm || activeCircuit) clearSelection();
});

// ── E5 end ──

// -------------------------------------------------------------- selection --
// (the selection store lives above, beside the solid layer)

function restoreAssembly(): void {
  clearSelection();
}

// ---------------------------------------------------------------- camera ---
interface FlyAnim { t0: number; ms: number; p0: THREE.Vector3; p1: THREE.Vector3; t0v: THREE.Vector3; t1: THREE.Vector3; }
let flyAnim: FlyAnim | null = null;
function flyTo(pos: readonly number[], target: readonly number[], ms = 850): void {
  const dur = REDUCE_MOTION ? 0 : ms;   // prefers-reduced-motion: no flight
  flyAnim = {
    t0: performance.now(), ms: dur,
    p0: camera.position.clone(), p1: new THREE.Vector3(...pos),
    t0v: controls.target.clone(), t1: new THREE.Vector3(...target),
  };
  invalidate();
}
function flyToRegion(r: EnginePart): void {
  const tgt = r.marker.getWorldPosition(new THREE.Vector3());
  const dir = r.kind === 'internal'
    ? new THREE.Vector3(...r.pos).normalize()
    : new THREE.Vector3(...r.normal);
  // the volume is drawn at true size (mm/90), so the old close-up distances
  // parked the camera inside the cortex. Frame the region from outside.
  // park the camera far enough OUT that the ghost brain is visible around
  // the structure — flying to a subcortical region used to fill the frame
  // with voxels and nothing else
  const dist = r.kind === 'internal' ? 1.80 : 1.55;
  flyTo(tgt.clone().add(dir.multiplyScalar(dist)).toArray(), tgt.toArray(), 900);
}

function applyView(name: string): void {
  const v = DATA?.views[name];
  if (!v) return;
  flyTo(v.pos, v.target, 700);
  document.querySelectorAll<HTMLButtonElement>('#views button').forEach((b) =>
    b.classList.toggle('active', b.dataset.view === name));
}

document.querySelectorAll<HTMLButtonElement>('#views button').forEach((b) =>
  b.addEventListener('click', () => applyView(b.dataset.view ?? 'hero')));

// -------------------------------------------------------------------- ui ---
// The chip bar, the two searchable dropdowns and the information panel are
// built in ui.ts; main.ts owns the data and the selection state it renders.

// controls wiring
// ONE VIEW: the modes/Labels/Cut controls no longer exist in the UI. The
// hidden #clipPos/#ghostOpacity inputs stay because applyMode/applyClip read
// them once at init — the engine keeps its shape, the panel keeps its calm.
$('resetCam').addEventListener('click', () => applyView('hero'));

addEventListener('resize', () => {
  sizeToStage();
  applyDPR();
  // keep the fitted framing when the phone rotates / the banner resizes
  if (!SHOT && camera.aspect < 1.05 && fitReady) fitBrainToView(false);
  invalidate();
});

// ---------------------------------------------------- on-demand rendering ---
// The GPU only wakes when something can change: an orbit/zoom gesture, a
// damping settle, a camera flight, or an explicit invalidate() from any state
// mutation (mode, clip, selection, view extensions). Idle tab = zero rendered
// frames — no heat, no battery drain, phones especially. controls.update()
// returns true exactly while the camera is still moving, which is what keeps
// the loop alive through drag + inertia and lets it die on the first still frame.
let rafId: number | null = null;
let dirty = true;          // a mutation is waiting to be shown
let shotFrames = 0;        // ?shot=1 contract: __READY after 3 rendered frames

function frame(): void {
  rafId = null;
  if (flyAnim) {
    const t = flyAnim.ms <= 0 ? 1 : Math.min(1, (performance.now() - flyAnim.t0) / flyAnim.ms);
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    camera.position.lerpVectors(flyAnim.p0, flyAnim.p1, e);
    controls.target.lerpVectors(flyAnim.t0v, flyAnim.t1, e);
    if (t >= 1) flyAnim = null;
  }
  const moved = controls.update();
  if (moved || dirty || (SHOT && shotFrames < 3)) {
    updateLabelFade();
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
    dirty = false;
    if (SHOT && ++shotFrames === 3) (globalThis as { __READY?: boolean }).__READY = true;
  }
  if (moved || flyAnim || (SHOT && shotFrames < 3)) invalidate();
}

function invalidate(): void {
  dirty = true;          // the whole point: an invalidation is a promise to repaint
  if (rafId === null) rafId = requestAnimationFrame(frame);
}

// --------------------------------------------- portrait fit (module scope) --
// CEO order 2026-10-02: on phones/narrow screens the authored hero pose
// (desktop-tuned) overflows the frame. Fit the whole brain with generous air
// at the top — the controls live below the stage banner there. SHOT keeps the
// authored pose: captures must stay deterministic.
let fitRadius = 1.0;
const fitCenter = new THREE.Vector3();
let fitReady = false;

function computeFit(): void {
  const box = new THREE.Box3();
  for (const name of ['Cortex_L', 'Cortex_R']) {
    const g = nodeMeshes.get(name);
    if (g) box.expandByObject(g);
  }
  if (box.isEmpty()) return;
  const s = new THREE.Sphere();
  box.getBoundingSphere(s);
  fitRadius = s.radius;
  fitCenter.copy(s.center);
  fitReady = true;
}

function fitBrainToView(recenter = true): void {
  const halfY = THREE.MathUtils.degToRad(camera.fov * 0.5);
  const halfX = Math.atan(Math.tan(halfY) * camera.aspect);
  const dist = (fitRadius * 1.5) / Math.sin(Math.min(halfY, halfX));
  if (recenter) controls.target.set(fitCenter.x, fitCenter.y + fitRadius * 0.12, fitCenter.z);
  const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
  if (dir.lengthSq() < 1e-6) dir.set(0.4, 0.25, 1).normalize();
  camera.position.copy(controls.target).addScaledVector(dir.normalize(), dist);
  invalidate();
}

// ------------------------------------------------- partial rendering -------
// The two photoreal hemispheres are single ~655k-triangle meshes, so the
// renderer's frustum cull is all-or-nothing per hemisphere. Split each into a
// spatial grid of index chunks that SHARE the source attributes — the GPU
// uploads vertex data once (the buffer cache is keyed by attribute object),
// only the index buffer is partitioned — and every chunk gets its own
// bounding sphere, so off-screen / behind-camera chunks are skipped per view.
// The win is at close zoom: flying to a region leaves most chunks outside
// the frustum. Group.material forwards to the shared material so every
// existing handle (applyMode, select, pathways view) keeps working untouched.
// Grid resolution: 4³ ≈ 60 chunks/hemisphere (cheap, ~3% culled at close-up);
// finer grids cull more but add draw calls at wide views. ?chunks=N overrides
// for measurement.
const CHUNK_GRID = Math.min(10, Math.max(1, parseInt(qs.get('chunks') ?? '4', 10) || 4));
// 164k-vertex pial hemispheres: chunking them meant 128 draw calls AND 128
// copies of the same position attribute in VRAM (~240 MB). The brain is always
// on screen, so culling buys nothing — draw the two hemispheres directly.
// NB: URLSearchParams.get() returns null (not undefined) when absent — that
// comparison was always true and chunking never actually switched off
const SPLIT_CORTEX = qs.has('chunks');
const _cv = new THREE.Vector3();
const _cbox = new THREE.Box3();
const _csph = new THREE.Sphere();

function splitHemisphere(mesh: THREE.Mesh): THREE.Object3D {
  const geo = mesh.geometry, index = geo.index, pos = geo.attributes.position;
  if (!SPLIT_CORTEX) return mesh;   // the surface stage draws two hemispheres, not 128 chunks
  if (!index) return mesh;
  geo.computeBoundingBox();
  const min = geo.boundingBox.min;
  const size = new THREE.Vector3();
  geo.boundingBox.getSize(size);
  const G = CHUNK_GRID, G2 = G * G;
  const buckets = new Map();
  for (let i = 0; i < index.count; i += 3) {
    let cx = 0, cy = 0, cz = 0;
    for (let j = 0; j < 3; j++) {
      _cv.fromBufferAttribute(pos, index.getX(i + j));
      cx += _cv.x; cy += _cv.y; cz += _cv.z;
    }
    const gx = Math.min(G - 1, Math.max(0, ((cx / 3 - min.x) / size.x * G) | 0));
    const gy = Math.min(G - 1, Math.max(0, ((cy / 3 - min.y) / size.y * G) | 0));
    const gz = Math.min(G - 1, Math.max(0, ((cz / 3 - min.z) / size.z * G) | 0));
    const key = gx * G2 + gy * G + gz;
    let b = buckets.get(key);
    if (!b) buckets.set(key, b = []);
    b.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
  }
  const group = new THREE.Group();
  group.name = mesh.name;
  // the GLB carries each structure's placement (Cortex_L sits at x -0.372,
  // Cortex_R at +0.384, each with its own scale). The chunked group used to
  // drop that transform, so both hemispheres rendered on top of each other at
  // the origin — the reason the surface model was never showable.
  group.position.copy(mesh.position);
  group.quaternion.copy(mesh.quaternion);
  group.scale.copy(mesh.scale);
  for (const idx of buckets.values()) {
    const g = new THREE.BufferGeometry();
    for (const name in geo.attributes) {
      const attr = geo.attributes[name];
      if (attr) g.setAttribute(name, attr);   // copy whatever exists (this atlas: position + color, no normals)
    }
    g.setIndex(idx);
    // bounding sphere from ONLY the vertices this chunk indexes — the shared
    // position attribute spans the whole hemisphere, and computeBoundingSphere
    // would give every chunk the full-hemisphere sphere (nothing ever culls).
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let j = 0; j < idx.length; j++) {
      _cv.fromBufferAttribute(pos, idx[j]);
      if (_cv.x < minX) minX = _cv.x; else if (_cv.x > maxX) maxX = _cv.x;
      if (_cv.y < minY) minY = _cv.y; else if (_cv.y > maxY) maxY = _cv.y;
      if (_cv.z < minZ) minZ = _cv.z; else if (_cv.z > maxZ) maxZ = _cv.z;
    }
    _cbox.min.set(minX, minY, minZ);
    _cbox.max.set(maxX, maxY, maxZ);
    _cbox.getBoundingSphere(_csph);
    g.boundingSphere = _csph.clone();
    const chunk = new THREE.Mesh(g, mesh.material);
    group.add(chunk);
  }
  Object.defineProperty(group, 'material', {
    get: () => mesh.material,
    set: (m) => { mesh.material = m; for (const c of group.children) c.material = m; },
  });
  return group;
}

/** Wire the lobar-paint model (regions mode). Shared by the SHOT path and
    the background stream. */
function mountLobes(glb: THREE.Object3D): void {
  scene.add(glb);
  glb.traverse((o: THREE.Object3D) => {
    if (o.isMesh) {
      o.material = upgradeMaterial(o.material, { vertexColors: true });
      o.material.clippingPlanes = clipPlanes;
      o.visible = false;
    }
  });
}

/** Background upgrade after first paint (non-SHOT): lobar paint + the full
    photoreal cortex stream in; the cortex hot-swaps into the chunk groups
    with materials/clipping re-applied. The atlas was already interactive. */
async function streamFullCortex(): Promise<void> {
  try {
    lobesGlb = await loadModel('/assets/brain/models/lobes.glb');
    mountLobes(lobesGlb);
    applyMode();

    const full = await loadModel('/assets/brain/models/brain.glb');
    const fullMeshes = new Map();
    full.traverse((o: THREE.Object3D) => { if (o.isMesh) fullMeshes.set(o.name, o); });
    for (const name of ['Cortex_L', 'Cortex_R']) {
      const old = nodeMeshes.get(name);
      const fm = fullMeshes.get(name);
      if (!old || !fm) continue;
      fm.material = upgradeMaterial(fm.material, { vertexColors: true });
      fm.material.clippingPlanes = clipPlanes;
      const group = splitHemisphere(fm);
      scene.remove(old);
      old.traverse((o: THREE.Object3D) => { if (o.isMesh) o.geometry.dispose(); });   // LOD indices + its attrs
      scene.add(group);
      nodeMeshes.set(name, group);
    }
    computeFit();
    applyMode();
    applyClip();
    applyLabelDensity();
    paintSurface(true);   // the swapped-in geometry needs its own parcellation
    variantsCompiled = false;   // the swapped-in materials are NEW objects —
    precompileVariants();       // their ghost/regions variants compile now
    invalidate();
  } catch (e) {
    console.error('background upgrade failed (LOD stays active)', e);
  }
}

/** Build the ghost + regions shader variants once, at idle, so the first
    user toggle doesn't pay the compile stall (the mode-switch hitch). */
let variantsCompiled = false;
function precompileVariants(): void {
  if (variantsCompiled || SHOT) return;
  variantsCompiled = true;
  const run = () => {
    const surface = [];
    for (const [name, mesh] of nodeMeshes) {
      const isSurface = name.startsWith('Cortex') || name === 'Cerebellum' || name === 'Brainstem';
      if (isSurface) surface.push(mesh);
    }
    // THE GLASS LEAK. This used to set the live materials translucent for the
    // ghost compile and then call applyMode(), which only restores VISIBILITY —
    // so after ~2.5 s of idle the hero stage was silently left as a 15% glass
    // shell, the whole brain washed into the background, and that is what the
    // CEO was looking at. Snapshot the exact material state and put it back.
    const saved: { m: THREE.Material; transparent: boolean; opacity: number; depthWrite: boolean }[] = [];
    for (const root of surface) {
      root.traverse((o: THREE.Object3D) => {
        const mm = o as THREE.Mesh;
        if (!mm.isMesh) return;
        const mat = mm.material as THREE.Material;
        saved.push({ m: mat, transparent: mat.transparent, opacity: mat.opacity, depthWrite: mat.depthWrite });
      });
    }
    // ghost variant: translucent surface
    for (const s of saved) { s.m.transparent = true; s.m.opacity = 0.15; s.m.depthWrite = false; s.m.needsUpdate = true; }
    renderer.compile(scene, camera);
    // regions variant: lobes visible, cortex hidden
    if (lobesGlb) lobesGlb.traverse((o: THREE.Object3D) => { if (o.isMesh) o.visible = true; });
    for (const n of ['Cortex_L', 'Cortex_R']) { const g = nodeMeshes.get(n); if (g) g.visible = false; }
    renderer.compile(scene, camera);
    for (const s of saved) { s.m.transparent = s.transparent; s.m.opacity = s.opacity; s.m.depthWrite = s.depthWrite; s.m.needsUpdate = true; }
    applyMode();   // restore the live state exactly
    invalidate();
  };
  ('requestIdleCallback' in window) ? requestIdleCallback(run, { timeout: 2500 }) : setTimeout(run, 1200);
}

// ------------------------------------------------------------------ main ---
async function main(): Promise<void> {
  setMsg('Loading atlas data…');
  DATA = await fetchJSON<AtlasDoc>('/assets/brain/data/regions.json');
  STRUCTURES = await fetchJSON<StructureEntry[]>('/assets/brain/data/structures.json');
  // Parse, don't assert (the boundary law): both documents of record are
  // PROVEN by the one-species parsers before the engine trusts them.
  const { atlasDataFromRaw, partIndexFromRaw } = await import('../../../shared/models/brain.ts');
  atlasDataFromRaw(DATA);          // throws on any shape drift
  partIndexFromRaw(STRUCTURES);    // 919 index parts, id law enforced

  // CEO order 2026-10-02 — fast first paint: the 338 KB LOD (all 32 meshes,
  // names intact) makes the atlas interactive on a 100 kbps 3G link in
  // seconds; the full photoreal cortex + lobar paint stream in behind it and
  // hot-swap in. ?shot=1 loads the FULL model directly — captures stay
  // byte-deterministic.
  const brain = await loadModel(SHOT ? '/assets/brain/models/brain.glb'
                                     : '/assets/brain/models/brain-lod.glb',
    (l, t) => setMsg(`Loading brain… ${fmtMB(l)}${t ? ' / ' + fmtMB(t) : ''} MB`));
  collectMeshes(brain, nodeMeshes);

  if (SHOT) {
    setMsg('Loading deep structures…');
    lobesGlb = await loadModel('/assets/brain/models/lobes.glb');
    mountLobes(lobesGlb);
  }


  for (const [name, mesh] of nodeMeshes) {
    mesh.material = upgradeMaterial(mesh.material, {
      vertexColors: name.startsWith('Cortex'),
    });
    mesh.material.clippingPlanes = clipPlanes;
    scene.add(mesh);
  }

  for (const name of ['Cortex_L', 'Cortex_R']) {
    const hemi = nodeMeshes.get(name);
    if (!hemi) continue;
    const group = splitHemisphere(hemi);
    if (group === hemi) continue;
    scene.remove(hemi);
    scene.add(group);
    nodeMeshes.set(name, group);
  }

  setMsg('Placing region markers…');
  buildMarkers();
  // the lobe key the information panel shows
  for (const l of DATA.lobes) {
    LOBE_LABEL[l.key] = l.label;
    LOBE_DESC[l.key] = l.desc;
  }
  applyMode();
  applyClip();

  // THE STAGE and the UI come up in parallel: the volume streams in, the
  // sidecars (knowledge, instruments, correlates, circuits) load behind it,
  // and the selection bar is usable the moment it paints. Deep links are
  // applied only when both are ready — a ?region= fly-to must not race the
  // camera pull-back the volume performs on mount.
  const volumeJob = volumeState ? Promise.resolve() : mountVolumeStage();
  const sidecarsJob = loadSidecars();
  try {
    ui = mountUI(hostBridge());
  } catch (e) {
    console.error('[atlas] selection UI failed to mount', e);
  }
  void Promise.all([volumeJob, sidecarsJob])
    .then(() => {
      applyDeepLinks();
      (globalThis as Record<string, unknown>).__ATLAS_READY = true;
      invalidate();
    })
    .catch((e) => console.error('[atlas] stage init:', e));

  // URL overrides for deterministic screenshots
  const pose = qs.get('pose');
  if (pose && DATA!.views[pose]) {
    camera.position.set(...DATA!.views[pose]!.pos);
    controls.target.set(...DATA!.views[pose]!.target);
  } else {
    const v = DATA!.views['hero']!;
    camera.position.set(...v.pos);
    controls.target.set(...v.target);
  }
  computeFit();
  if (!SHOT && camera.aspect < 1.05 && fitReady) fitBrainToView();
  const clip = qs.get('clip');
  if (clip) {
    const [a = 'none', p] = (clip ?? 'none:none').split(':') as [ClipAxisName, string?];
    clipAxis = a;
    ($('clipPos') as HTMLInputElement).value = String(p ?? 0);
    document.querySelectorAll<HTMLButtonElement>('#clipAxis button').forEach((x) => x.classList.toggle('active', x.dataset.a === a));
    ($('clipPos') as HTMLInputElement).disabled = a === 'none';
    applyClip();
  }

  $('loading').remove();
  invalidate();          // first frame renders here; the loop sleeps after it
  // The surface models are DEAD WEIGHT in the volume era: 5.2 MB of cortex +
  // lobes that applyMode() would immediately hide. Never fetch them.
  // the surface IS the stage now, so the full-resolution cortex streams in
  // behind the LOD (fast first paint stays; the crisp pial surface replaces it)
  const SURFACE_MODELS = true;
  if (!SHOT && SURFACE_MODELS) {
    streamFullCortex();  // background: full cortex + lobar paint; no await —
    precompileVariants();
  }
}

import { initViews } from "./views.ts";
const ready = main().catch((e) => {
  setMsg('Failed: ' + e.message);
  console.error(e);
});

// ---- WS2 extension seam (consumed by nn-views.js) --------------------------
// The engine above is unchanged; this exposes live handles for the six
// analytic views. Getters keep the `let`-bound state honest as main() loads.
(globalThis as Record<string, unknown>).NN_ENGINE = {
  cam: () => ({ pos: camera.position.toArray(), target: controls.target.toArray() }),
  view: (name: string) => { applyView(name); return name; },
  sceneMode: (mode: string) => { setScene(mode === 'slices' ? 'slices' : '3d'); return mode; },
  parts: {
    isolate(id: string) {
      const r = regions.find((x) => x.id === id);
      if (!r) return `no part ${id}`;
      try { selectOnly(r.id); return `isolated ${id}`; }
      catch (e) { return `ERROR: ${String(e)}`; }
    },
    restore() { restoreAssembly(); return "restored"; },
    patch(id: string) {
      const r = regions.find((x) => x.id === id);
      if (!r) return `no part ${id}`;
      try {
        const obj = partObject3d(r);
        if (!obj) return "null (pending)";
        const box = new THREE.Box3().setFromObject(obj);
        const s = new THREE.Sphere(); box.getBoundingSphere(s);
        const kids = obj.children.length;
        let tris = 0;
        for (const c of obj.children) {
          const g = (c as THREE.Mesh).geometry;
          if (g?.index) tris += g.index.count / 3;
        }
        return JSON.stringify({ kind: obj.type, kids, tris, radius: s.radius });
      } catch (e) { return `ERROR: ${String(e)}`; }
    },
    cachedPatches() { return [...patchCache.keys()]; },
    debugVis() {
      const out: Record<string, boolean> = {};
      for (const [n, o] of nodeMeshes) out[n] = o.visible;
      return out;
    },
  },
  THREE, scene, camera, controls, renderer, labelRenderer,
  regions, nodeMeshes, markerRoot, clipPlanes, STRUCTURES_REF: null,
  get DATA() { return DATA; },
  get STRUCTURES() { return STRUCTURES; },
  get lobesGlb() { return lobesGlb; },
  get ready() { return ready; },
  select, flyTo, applyView, applyMode, applyClip, applyLabelDensity, invalidate,
  setMode(m: Mode) { mode = m; applyMode(); applyLabelDensity(); },
  setClip(axis: ClipAxisName, pos?: number) {
    clipAxis = axis;
    if (pos !== undefined) ($('clipPos') as HTMLInputElement).value = String(pos);
    document.querySelectorAll<HTMLButtonElement>('#clipAxis button').forEach((x) => x.classList.toggle('active', x.dataset.a === axis));
    ($('clipPos') as HTMLInputElement).disabled = axis === 'none';
    applyClip();
  },
};
initViews((globalThis as unknown as { NN_ENGINE: Parameters<typeof initViews>[0] }).NN_ENGINE);
