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

const qs = new URLSearchParams(location.search);
const SHOT = qs.get('shot') === '1';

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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.localClippingEnabled = true;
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

const keyLight = new THREE.DirectionalLight('#fff1e2', 1.35);
keyLight.position.set(-1.6, 1.6, -2.2);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight('#bcd6ff', 0.55);
rimLight.position.set(2.0, 0.6, 2.4);
scene.add(rimLight);
scene.add(new THREE.AmbientLight('#3a3f46', 0.5));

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
let mode: Mode = (qs.get('mode') as Mode | null) ?? 'photoreal'; // setMode() serves the Clinic/Slices deep views
const labelDensity: LabelDensity = (qs.get('labels') as LabelDensity | null) ?? 'key';
let selected: EnginePart | null = null;
// ONE VIEW + SELECTION (CEO): click selects regions (multi); the selected
// render SOLID, everything else drops to a ghost volume for context; nothing
// selected = the full solid brain. Re-click unselects.
const selection = new Map<string, EnginePart>();
let lobesGlb: THREE.Object3D | null = null;
const clipPlanes = [new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)];
let clipAxis: ClipAxisName = 'none'; // setClip() serves the Slices deep view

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
// THE VOXEL BRAIN (CEO 2026-11-03): one raymarched 3D-texture stage replaces
// the surface meshes. Every voxel carries its structure's label
// (gen-brain-volume.py); the shader colors it through the LUT; per-region
// visibility is a label mask — isolate/hide works at the voxel level.
let volumeState: {
  mask: Uint8Array;
  maskTex: THREE.DataTexture;
  byRegionId: Map<string, number[]>;
} | null = null;

async function mountVolumeStage(): Promise<void> {
  const meta = await (await fetch('/assets/brain/volume/volume.json?v=@@V@@')).json();
  const lo = new Uint8Array(await (await fetch('/assets/brain/volume/labels-u8.lo.bin?v=@@V@@')).arrayBuffer());
  const [dx, dy, dz] = meta.dims as [number, number, number];

  const texture = new THREE.Data3DTexture(lo, dx, dy, dz);
  texture.format = THREE.RedFormat;
  texture.type = THREE.UnsignedByteType;
  texture.minFilter = texture.magFilter = THREE.NearestFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;

  const lutData = new Uint8Array(256 * 4);
  const byRegionId = new Map<string, number[]>();
  for (let i = 0; i < meta.lut.length; i++) {
    const e = meta.lut[i];
    const c = new THREE.Color(e.color);
    lutData[i * 4] = Math.round(c.r * 255); lutData[i * 4 + 1] = Math.round(c.g * 255);
    lutData[i * 4 + 2] = Math.round(c.b * 255); lutData[i * 4 + 3] = 255;
    if (e.regionId) {
      const arr = byRegionId.get(e.regionId) || [];
      arr.push(e.id); byRegionId.set(e.regionId, arr);
    }
  }
  const lutTex = new THREE.DataTexture(lutData, 256, 1, THREE.RGBAFormat);
  lutTex.minFilter = lutTex.magFilter = THREE.NearestFilter;
  lutTex.needsUpdate = true;

  const mask = new Uint8Array(256).fill(255);
  const maskTex = new THREE.DataTexture(mask, 256, 1, THREE.RedFormat);
  maskTex.minFilter = maskTex.magFilter = THREE.NearestFilter;
  maskTex.needsUpdate = true;

  const bb = meta.bboxVox as [[number, number], [number, number], [number, number]];
  const sizeVox = [bb[0][1] - bb[0][0] + 1, bb[1][1] - bb[1][0] + 1, bb[2][1] - bb[2][0] + 1] as const;
  const SCALE = 1.55 / Math.max(sizeVox[0], sizeVox[1], sizeVox[2]);
  const boxSize = new THREE.Vector3(sizeVox[0] * SCALE, sizeVox[1] * SCALE, sizeVox[2] * SCALE);
  const centerVox = [(bb[0][0] + bb[0][1]) / 2, (bb[1][0] + bb[1][1]) / 2, (bb[2][0] + bb[2][1]) / 2] as const;
  const centerOff = new THREE.Vector3(
    (centerVox[0] - dx / 2) * SCALE, (centerVox[1] - dy / 2) * SCALE, (centerVox[2] - dz / 2) * SCALE);

  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      map: { value: texture },
      lut: { value: lutTex },
      mask: { value: maskTex },
      boxMin: { value: boxSize.clone().multiplyScalar(-0.5) },
      boxMax: { value: boxSize.clone().multiplyScalar(0.5) },
      steps: { value: 420 },
    },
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
      uniform sampler3D map; uniform sampler2D lut; uniform sampler2D mask;
      uniform vec3 boxMin; uniform vec3 boxMax; uniform int steps;
      vec2 hitBox(vec3 ro, vec3 rd) {
        vec3 inv = 1.0 / rd;
        vec3 t0 = (boxMin - ro) * inv, t1 = (boxMax - ro) * inv;
        vec3 tsm = min(t0, t1), tbg = max(t0, t1);
        return vec2(max(max(tsm.x, tsm.y), tsm.z), min(min(tbg.x, tbg.y), tbg.z));
      }
      void main() {
        vec3 rd = normalize(vDirection);
        vec2 hit = hitBox(vOrigin, rd);
        if (hit.x >= hit.y) discard;
        float span = hit.y - max(hit.x, 0.0);
        float step = span / float(steps);
        vec3 acc = vec3(0.0); float alpha = 0.0;
        vec3 selCol = vec3(0.0); bool selSeen = false;
        for (int i = 0; i < 512; i++) {
          if (float(i) >= float(steps)) break;
          vec3 pos = vOrigin + rd * (max(hit.x, 0.0) + float(i) * step);
          vec3 tc = (pos - boxMin) / (boxMax - boxMin);
          if (any(lessThan(tc, vec3(0.0))) || any(greaterThan(tc, vec3(1.0)))) continue;
          float lv = texture(map, tc).r * 255.0;
          int id = int(floor(lv + 0.5));
          if (id <= 0) continue;
          float m = texelFetch(mask, ivec2(id - 1, 0), 0).r;
          if (m < 0.02) continue;
          vec3 col = texelFetch(lut, ivec2(id - 1, 0), 0).rgb;
          if (m > 0.5) {
            // SELECTED: the promoted layer — solid, and it wins over the ghost
            // accumulated in front of it (a person must SEE the region).
            selCol = col; selSeen = true;
            break;
          }
          float a = 0.05;
          acc += (1.0 - alpha) * col * a;
          alpha += (1.0 - alpha) * a;
          if (alpha > 0.95) break;
        }
        if (selSeen) { fragColor = vec4(selCol, 0.92); return; }
        if (alpha < 0.02) discard;
        fragColor = vec4(acc, alpha);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
  mesh.scale.copy(boxSize);
  mesh.position.copy(centerOff.multiplyScalar(-1));
  mesh.renderOrder = 5;
  scene.add(mesh);
  volumeState = { mask, maskTex, byRegionId };
  (globalThis as unknown as Record<string, unknown>).__VV = { ok: true, cents: Object.keys(meta.regionCentroids || {}).length };

  // Labels live ON the volumetric mesh: every region's marker moves to its
  // voxel centroid (regions without voxels keep their anchor marker hidden).
  const world = new THREE.Vector3();
  for (const r of regions) {
    const c = (meta.regionCentroids || {})[r.id] as [number, number, number] | undefined;
    if (!c) { if (r.marker) r.marker.visible = false; continue; }
    const local = new THREE.Vector3(
      (c[0] + 0.5) / dx - 0.5, (c[1] + 0.5) / dy - 0.5, (c[2] + 0.5) / dz - 0.5);
    world.copy(local.multiply(boxSize)).add(mesh.position);
    if (r.marker) r.marker.position.copy(world);
    if (r.labelObj) r.labelObj.position.copy(world);
  }

  // THE ONE VIEW: surfaces stand down the moment the volume stands up.
  applyRegionVisibility();
  invalidate();
}

// ------------------------------------------------------------------ modes ----
function applyMode(): void {
  // ONE VIEW (CEO): surfaces never show — the voxel volume owns the stage.
  for (const [, mesh] of nodeMeshes) mesh.visible = false;
  if (lobesGlb) lobesGlb.traverse((o: THREE.Object3D) => { if (o.isMesh) o.visible = false; });
  $('ghostCtl').classList.toggle('hidden', true);
  $('lobeLegend').classList.toggle('hidden', true);
  $('modeNote').textContent = 'One view — the whole brain, rendered as voxels. Pick a region from the index: the eye hides or shows it; double-click shows only that structure.';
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

function groupOf(r: EnginePart): string {
  if (r.kind === 'area') return 'Brodmann areas';
  if (r.kind === 'internal') {
    if (/Ventricle|Aqueduct/.test(r.node)) return 'Ventricles & CSF';
    if (/CorpusCallosum|Fornix/.test(r.node)) return 'White matter & limbic pathways';
    if (/Olfactory|Optic|Pituitary|Pineal/.test(r.node)) return 'Optic, endocrine & midline';
    if (/Cerebellum|Dentate/.test(r.node)) return 'Cerebellum & brainstem';
    return 'Deep gray nuclei & medial temporal';
  }
  if (r.lobe === 'insula') return 'Insula & opercula';
  if (r.lobe === 'cerebellum' || r.lobe === 'brainstem' || r.kind === 'surface' && /CH|Ver|To|Pons|Md|Mb-Mes|SC|IC/.test(r.abbr))
    return 'Cerebellum & brainstem';
  return { frontal: 'Frontal lobe', parietal: 'Parietal lobe', temporal: 'Temporal lobe',
           occipital: 'Occipital lobe', limbic: 'Limbic & medial surfaces' }[r.lobe] || 'Other';
}

function buildMarkers(): void {
  const byId = new Map();
  for (const r of DATA!.regions) {
    const color = regionColor(r);
    const mesh = new THREE.Mesh(markerGeo, new THREE.MeshBasicMaterial({ color }));
    mesh.position.set(...r.pos);
    if (r.kind !== 'internal') {
      const n = new THREE.Vector3(...r.normal);
      mesh.position.addScaledVector(n, 0.006);
    }
    mesh.userData.region = r;
    markerRoot.add(mesh);
    r.marker = mesh;

    const el = document.createElement('div');
    el.className = 'lbl';
    el.style.color = color;
    el.textContent = r.abbr;
    const lo = new CSS2DObject(el);
    lo.position.set(0, 0, 0);
    mesh.add(lo);
    r.labelEl = el;
    r.labelObj = lo;
    byId.set(r.id, r);
    regions.push(r);
  }
  applyLabelDensity();
}

function applyRegionVisibility(): void {
  // SELECTION law at the voxel level: selected = solid (255), the rest = ghost
  // (64) so a person reads where the region sits in the whole brain; empty
  // selection = the full solid brain.
  const hasSel = selection.size > 0;
  if (volumeState) {
    const m = volumeState.mask;
    for (let i = 0; i < 256; i++) m[i] = hasSel ? 64 : 255;
    for (const [rid, ids] of volumeState.byRegionId) {
      if (selection.has(rid)) ids.forEach((x) => { m[x] = 255; });
    }
    volumeState.maskTex.needsUpdate = true;
  }
  for (const r of regions) {
    const sel = selection.has(r.id);
    if (r.marker) r.marker.visible = hasSel ? sel : true;
    if (r.labelObj) r.labelObj.visible = hasSel ? sel : true;
  }
  if (selected && selected.marker) selected.marker.visible = true;
  const btn = document.getElementById('showAll');
  if (btn) {
    btn.textContent = selection.size === 1
      ? `Full brain — 1 region selected`
      : selection.size > 1
        ? `Full brain — ${selection.size} regions selected`
        : 'Full brain';
    btn.style.display = selection.size ? '' : 'none';
  }
  invalidate();
}

function toggleSelect(r: EnginePart): void {
  if (selection.has(r.id) && selected === r) {
    selection.delete(r.id);
    if (selected === r) selected = null;
    r.marker!.scale.setScalar(1);
    r.labelEl?.classList.remove('sel');
    applyRegionVisibility();
    $('info').classList.add('hidden');
    invalidate();
    return;
  }
  selection.set(r.id, r);
  select(r, { fly: true });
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
const ray = new THREE.Raycaster();
ray.params.Points = { threshold: 0.02 };
let hovered: EnginePart | null = null;
const tooltip = $('tooltip');

function pick(ev: PointerEvent | MouseEvent): EnginePart | null {
  const mouse = new THREE.Vector2((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(markerRoot.children, false);
  return hits.length ? hits[0].object.userData.region : null;
}

renderer.domElement.addEventListener('pointermove', (ev: PointerEvent) => {
  const r = pick(ev);
  if (r !== hovered) {
    if (hovered && hovered !== selected) hovered.marker.scale.setScalar(1);
    hovered = r;
    if (hovered) {
      hovered.marker.scale.setScalar(1.7);
      tooltip.innerHTML = `<div class="t">${hovered.name}</div><div class="s">${hovered.abbr} · ${hovered.kind}${hovered.pages ? ' · atlas p. ' + hovered.pages.split(',')[0] : ''}</div>`;
      tooltip.classList.remove('hidden');
    } else {
      tooltip.classList.add('hidden');
    }
    renderer.domElement.style.cursor = hovered ? 'pointer' : '';
    invalidate();                       // marker scale / tooltip state changed
  }
  if (ev.buttons !== 0) invalidate();   // orbit drag: deltas render on the next frame
  if (hovered) {
    tooltip.style.left = Math.min(ev.clientX + 14, innerWidth - 280) + 'px';
    tooltip.style.top = (ev.clientY + 14) + 'px';
  }
});
renderer.domElement.addEventListener('pointerdown', () => invalidate());
renderer.domElement.addEventListener('wheel', () => invalidate(), { passive: true });

renderer.domElement.addEventListener('click', (ev: MouseEvent) => {
  const r = pick(ev);
  if (r) select(r, { fly: false });
});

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
const remoteParts = new Map<string, THREE.Object3D>();

async function partGlb(r: EnginePart): Promise<THREE.Object3D | null> {
  // THE PART FILES OF RECORD: parts/<id>.glb — precise per-structure meshes
  // (Destrieux/BA surface patches + aseg isosurfaces), generated by
  // scripts/gen-parts-meshes.py from the open fsaverage bundle.
  const cached = remoteParts.get(r.id);
  if (cached) return cached;
  const meta = partsIndex.get(r.id);
  if (!meta) return null;
  const obj = await loadModel(`/assets/brain/parts/${meta.file}`);
  remoteParts.set(r.id, obj);
  return obj;
}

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

/** THE ISOLATION STATE: re-asserted EVERY FRAME while a part is isolated —
    boot-time stragglers (idle callbacks, late fetches) may re-show meshes,
    but the frame loop re-applies the part's solo visibility before each
    render. One-time writes lose that race; per-frame assertion wins it. */
let isolated: EnginePart | null = null;
let isolatedObj: THREE.Object3D | null = null;

function applyIsolation(): void {
  if (!isolated) return;
  for (const obj of nodeMeshes.values()) obj.visible = obj === isolatedObj;
  if (lobesGlb) lobesGlb.traverse((o: THREE.Object3D) => { if ((o as THREE.Mesh).isMesh) o.visible = false; });
  for (const p of patchCache.values()) p.visible = p === isolatedObj;
  for (const q of regions) {
    if (q.marker) q.marker.visible = q === isolated;
    if (q.labelObj) q.labelObj.visible = q === isolated;
  }
}

function isolatePart(r: EnginePart): void {
  // isolation IS the volume mask now (CEO: the region must show as its 3D
  // volume, with the ghost brain for context) — no mesh swap, no flight.
  isolated = r;
  applyRegionVisibility();
}

function select(r: EnginePart, { fly = true } = {}): void {
  selection.set(r.id, r);
  selected = r;
  r.marker!.scale.setScalar(1.7);
  r.labelEl?.classList.add('sel');

  $('info').classList.remove('hidden');
  $('infoAbbr').textContent = r.abbr;
  $('infoSide').textContent = r.side === 'M' ? 'midline' : r.side + ' hemisphere';
  const lobeChip = $('infoLobe');
  lobeChip.textContent = r.lobe || '';
  lobeChip.style.background = (LOBE_HEX[r.lobe] || '#666') + '55';
  $('infoName').textContent = r.name;
  $('infoCat').textContent = `atlas category: ${catOf(r)}`;
  $('infoDesc').textContent = r.desc || '';
  $('infoPages').textContent = r.pages ? `Atlas of the Human Brain (4th ed.) — pp. ${r.pages}` : 'Atlas of the Human Brain (4th ed.)';
  $('info').dataset.id = r.id;
  const pageLink = document.getElementById('infoPageLink') as HTMLAnchorElement | null;
  if (pageLink) pageLink.href = `/regions/${r.id}/`;
  void renderKnowledge(r.id);
  document.querySelectorAll(`.tree .item[data-id="${r.id}"]`).forEach((e) => e.classList.add('selected'));
  isolatePart(r);
  invalidate();
  if (fly) flyToRegion(r);
}

interface KnowledgeEntry { anatomical?: { text?: string; citations?: { source: string; locator?: string }[] }; functional?: { text?: string; citations?: { source: string; locator?: string }[] }; }
let KNOWLEDGE: Record<string, KnowledgeEntry> | null = null;

async function renderKnowledge(id: string): Promise<void> {
  if (KNOWLEDGE === null) {
    try {
      KNOWLEDGE = (await (await fetch('/assets/brain/data/knowledge.json')).json()).parts as Record<string, KnowledgeEntry>;
    } catch { KNOWLEDGE = {}; }
  }
  const k = KNOWLEDGE[id];
  const box = document.getElementById('infoKnowledge');
  if (!box) return;
  if (!k) { box.classList.add('hidden'); return; }
  const set = (pid: string, v?: string) => { (document.getElementById(pid) as HTMLElement).textContent = v ?? ''; };
  set('knAnat', k.anatomical?.text);
  set('knFunc', k.functional?.text);
  const cites = [...(k.anatomical?.citations ?? []), ...(k.functional?.citations ?? [])];
  (document.getElementById('knCites') as HTMLElement).innerHTML = cites
    .slice(0, 4).map((c) => `<span class="cite">${c.source}${c.locator ? ' · ' + c.locator : ''}</span>`).join('');
  void renderInstruments(id, box);
  box.classList.remove('hidden');
}

// ── THE INSTRUMENT STORY: grouped by role, linked to pages and runs ──
interface CorrelateEntry {
  instrument: string; role: string; tier: string; credibility: string; via: string;
  observedEffect: string; flagged: string[] | null; hosted: string | null;
}
let CORRELATES: Record<string, CorrelateEntry[]> | null = null;
async function renderInstruments(id: string, box: HTMLElement): Promise<void> {
  if (CORRELATES === null) {
    try {
      CORRELATES = (await (await fetch('/assets/brain/data/correlates.json')).json()).parts as Record<string, CorrelateEntry[]>;
    } catch { CORRELATES = {}; }
  }
  let host = box.querySelector('#knInstruments') as HTMLElement | null;
  if (!host) {
    host = document.createElement('div');
    host.id = 'knInstruments';
    host.className = 'kn';
    host.innerHTML = '<label>Instruments that touch this part</label><ul class="inst-list" id="knInstList"></ul>';
    box.append(host);
  }
  const list = host.querySelector('#knInstList') as HTMLElement;
  list.replaceChildren();
  const mine = (CORRELATES[id] ?? []).slice().sort((a, b) => {
    const rank = (e: CorrelateEntry) => (e.role === "stimulator" ? 0 : e.role === "assessor" ? 1 : 2);
    const tr = (e: CorrelateEntry) => (e.tier === "primary" ? 0 : e.tier === "secondary" ? 1 : e.tier === "tertiary" ? 2 : 3);
    return rank(a) - rank(b) || tr(a) - tr(b);
  });
  const groups: Record<string, CorrelateEntry[] | undefined> = { stimulates: [], assesses: [], inhibits: [] };
  for (const c of mine) (groups[c.role] ?? groups.assesses)!.push(c);
  for (const role of ["stimulates", "assesses", "inhibits"] as const) {
    const rows = groups[role]!;
    if (!rows.length) continue;
    const gh = document.createElement('div');
    gh.className = `inst-group g-${role}`;
    gh.innerHTML = `<label class="g-head">${role.charAt(0).toUpperCase() + role.slice(1)}</label>`;
    for (const c of rows) {
      const li = document.createElement('li');
      li.className = `inst ${c.role} ${c.tier}`;
      const det = document.createElement('details');
      det.className = 'inst-det';
      det.innerHTML = `<summary><strong>${c.instrument}</strong> <span class="inst-role">${c.via}</span></summary><span class="inst-fx">${c.observedEffect}</span>`;
      li.append(det);
      const links = document.createElement('span');
      links.className = 'inst-links';
      links.innerHTML = `<a class="inst-page" href="/instruments/${c.instrument}/">page</a>` +
        (c.hosted ? ` <a class="inst-run" href="/battery/#${c.hosted}">run</a>` : '');
      li.append(links);
      gh.append(li);
    }
    list.append(gh);
  }
  if (!mine.length) {
    const li = document.createElement('li');
    li.className = 'inst none';
    li.textContent = 'No graded instruments yet — this region awaits its grading flight.';
    list.append(li);
  }
}

function restoreAssembly(): void {
  selection.clear();
  selected = null;
  isolated = null;
  applyMode();
  applyLabelDensity();
  applyRegionVisibility();
}

function catOf(r: EnginePart): string {
  const g = groupOf(r);
  return g + (r.kind === 'area' ? ' (cytoarchitectonic area)' : r.kind === 'sulcus' ? ' (sulcus)' : '');
}

$('infoClose').addEventListener('click', () => { $('info').classList.add('hidden'); });
$('infoFly').addEventListener('click', () => { if (selected) flyToRegion(selected); });

// ---------------------------------------------------------------- camera ---
interface FlyAnim { t0: number; ms: number; p0: THREE.Vector3; p1: THREE.Vector3; t0v: THREE.Vector3; t1: THREE.Vector3; }
let flyAnim: FlyAnim | null = null;
function flyTo(pos: readonly number[], target: readonly number[], ms = 850): void {
  flyAnim = {
    t0: performance.now(), ms,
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
  const dist = r.kind === 'internal' ? 1.15 : 0.85;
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
function buildLegend(): void {
  const el = $('lobeLegend');
  el.innerHTML = '';
  for (const l of DATA!.lobes) {
    if (l.key === 'insula') continue; // painted in ghost mode, not in lobar paint
    const row = document.createElement('div');
    row.className = 'chip-row';
    const sw = document.createElement('span');
    sw.className = 'swatch';
    sw.style.background = l.color;
    row.append(sw, document.createTextNode(l.label));
    el.append(row);
  }
  const d = document.createElement('div');
  d.className = 'desc';
  d.textContent = 'Schematic teaching boundaries — not histological borders.';
  el.append(d);
}

function buildTree(): void {
  const tree = $('tree');
  tree.innerHTML = '';
  const groups = new Map<string, EnginePart[]>();
  for (const r of regions) {
    const g = groupOf(r);
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)?.push(r);
  }
  const order = ['Frontal lobe', 'Parietal lobe', 'Temporal lobe', 'Occipital lobe',
    'Limbic & medial surfaces', 'Insula & opercula', 'Brodmann areas',
    'Deep gray nuclei & medial temporal', 'Ventricles & CSF',
    'White matter & limbic pathways', 'Optic, endocrine & midline', 'Cerebellum & brainstem', 'Other'];
  for (const g of order) {
    const items = groups.get(g);
    if (!items) continue;
    const det = document.createElement('details');
    if (['Frontal lobe', 'Deep gray nuclei & medial temporal', 'Cerebellum & brainstem'].includes(g)) det.open = true;
    const sum = document.createElement('summary');
    sum.textContent = `${g} `;
    const n = document.createElement('span');
    n.className = 'count';
    n.textContent = String(items.length);
    sum.append(n);
    const box = document.createElement('div');
    box.className = 'items';
    for (const r of items) {
      const it = document.createElement('div');
      it.className = 'item';
      it.dataset.id = r.id;
      const dot = document.createElement('span');
      dot.className = 'dot';
      dot.style.background = regionColor(r);
      const a = document.createElement('span');
      a.className = 'a';
      a.textContent = r.abbr;
      const nm = document.createElement('span');
      nm.textContent = r.name + (r.side !== 'M' ? ` (${r.side})` : '');
      it.append(dot, a, nm);
      it.addEventListener('click', () => select(r, { fly: true }));
      box.append(it);
    }
    det.append(sum, box);
    tree.append(det);
  }
}

function buildIndex(): void {
  $('idxCount').textContent = `· ${STRUCTURES!.length} structures`;
  const box = $('indexTree');
  box.innerHTML = '';
  const meshed = new Set(regions.map((r) => r.abbr));
  const cats = new Map<string, StructureEntry[]>();
  for (const s of STRUCTURES!) {
    if (!cats.has(s.category)) cats.set(s.category, [] as StructureEntry[]);
    cats.get(s.category)?.push(s);
  }
  for (const [cat, items] of [...cats.entries()].sort((a: [string, StructureEntry[]], b: [string, StructureEntry[]]) => b[1].length - a[1].length)) {
    const det = document.createElement('details');
    const sum = document.createElement('summary');
    sum.textContent = `${cat} `;
    const n = document.createElement('span');
    n.className = 'count';
    n.textContent = String(items.length);
    sum.append(n);
    const box2 = document.createElement('div');
    box2.className = 'items';
    for (const s of items) {
      const it = document.createElement('div');
      it.className = 'item';
      it.dataset.abbr = s.abbr;
      const a = document.createElement('span');
      a.className = 'a';
      a.textContent = s.abbr;
      const nm = document.createElement('span');
      nm.textContent = s.name;
      it.append(a, nm);
      if (meshed.has(s.abbr)) {
        const eye = document.createElement('button');
        eye.className = 'eye';
        eye.type = 'button';
        eye.setAttribute('aria-label', `hide or show ${s.name}`);
        eye.textContent = '👁';
        eye.addEventListener('click', (ev) => { ev.stopPropagation(); const m0 = regions.find((x) => x.abbr === s.abbr); if (m0) toggleSelect(m0); });
        it.append(eye);
      }
      it.addEventListener('click', () => { const m0 = regions.find((x) => x.abbr === s.abbr); if (m0) toggleSelect(m0); else selectStructure(s); });
      box2.append(it);
    }
    det.append(sum, box2);
    box.append(det);
  }
}

function selectStructure(s: StructureEntry): void {
  const matches = regions.filter((r) => r.abbr === s.abbr);
  if (matches.length && matches[0]) {
    select(matches[0], { fly: true });
    return;
  }
  $('info').classList.remove('hidden');
  $('infoAbbr').textContent = s.abbr;
  $('infoSide').textContent = 'atlas index';
  $('infoLobe').textContent = '';
  $('infoName').textContent = s.name;
  $('infoCat').textContent = `atlas category: ${s.category}`;
  $('infoDesc').textContent = `Listed in the Atlas of the Human Brain (4th ed.) under “${s.category}”. This deep/subdivided structure is labeled in the atlas plates; use Ghost mode to explore its 3D neighborhood.`;
  $('infoPages').textContent = s.pages ? `atlas pp. ${s.pages}` : '';
  $('infoFly').style.display = 'none';
}

// search
const searchBox = $('search') as HTMLInputElement;
searchBox.addEventListener('input', (): void => {
  const q = searchBox.value.trim().toLowerCase();
  const box = $('searchResults');
  if (q.length < 2) { box.classList.add('hidden'); return; }
  box.innerHTML = '';
  const add = (hit: { abbr: string; name: string; extra?: string | undefined; go: () => void }) => {
    const el = document.createElement('div');
    el.className = 'hit';
    el.innerHTML = `<span class="a"></span><span class="n"></span><span class="c"></span>`;
    (el.querySelector('.a') as HTMLElement).textContent = hit.abbr;
    (el.querySelector('.n') as HTMLElement).textContent = hit.name;
    (el.querySelector('.c') as HTMLElement).textContent = hit.extra ?? '';
    el.addEventListener('click', () => {
      box.classList.add('hidden');
      searchBox.value = '';
      hit.go();
    });
    box.append(el);
  };
  let count = 0;
  for (const r of regions) {
    if (count >= 8) break;
    if (r.name.toLowerCase().includes(q) || r.abbr.toLowerCase().includes(q)) {
      add({ abbr: r.abbr, name: r.name + (r.side !== 'M' ? ` (${r.side})` : ''), extra: '3D', go: () => select(r, { fly: true }) });
      count++;
    }
  }
  for (const s of STRUCTURES!) {
    if (count >= 14) break;
    if (s.name.toLowerCase().includes(q) || s.abbr.toLowerCase().includes(q)) {
      const dup = regions.some((r) => r.abbr === s.abbr);
      if (!dup) { add({ abbr: s.abbr, name: s.name, extra: s.category.split(',')[0], go: () => selectStructure(s) }); count++; }
    }
  }
  box.classList.remove('hidden');
});

// controls wiring
// ONE VIEW: the modes/Labels/Cut controls no longer exist in the UI. The
// hidden #clipPos/#ghostOpacity inputs stay because applyMode/applyClip read
// them once at init — the engine keeps its shape, the panel keeps its calm.
$('resetCam').addEventListener('click', () => applyView('hero'));

document.getElementById('showAll')?.addEventListener('click', () => {
  selection.clear();
  selected = null;
  applyMode();
  applyLabelDensity();
  applyRegionVisibility();
  $('info').classList.add('hidden');
});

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
    const t = Math.min(1, (performance.now() - flyAnim.t0) / flyAnim.ms);
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    camera.position.lerpVectors(flyAnim.p0, flyAnim.p1, e);
    controls.target.lerpVectors(flyAnim.t0v, flyAnim.t1, e);
    if (t >= 1) flyAnim = null;
  }
  const moved = controls.update();
  if (isolated) applyIsolation();   // THE ISOLATION STATE: per-frame assertion wins any race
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
const _cv = new THREE.Vector3();
const _cbox = new THREE.Box3();
const _csph = new THREE.Sphere();

function splitHemisphere(mesh: THREE.Mesh): THREE.Object3D {
  const geo = mesh.geometry, index = geo.index, pos = geo.attributes.position;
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
  if (!volumeState) mountVolumeStage().catch((e) => console.error('volume stage:', e));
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
    // ghost variant: translucent surface
    for (const m of surface) { const mat = m.material; mat.transparent = true; mat.opacity = 0.15; mat.depthWrite = false; mat.needsUpdate = true; }
    renderer.compile(scene, camera);
    // regions variant: lobes visible, cortex hidden
    if (lobesGlb) lobesGlb.traverse((o: THREE.Object3D) => { if (o.isMesh) o.visible = true; });
    for (const n of ['Cortex_L', 'Cortex_R']) { const g = nodeMeshes.get(n); if (g) g.visible = false; }
    renderer.compile(scene, camera);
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
  if (!volumeState) mountVolumeStage().catch((e) => console.error('volume stage:', e));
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
  buildLegend();
  buildTree();
  buildIndex();
  applyMode();
  applyClip();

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
  const sel = qs.get('sel') ?? qs.get('region');   // ?region= — THE INTERLINK:
  // the battery's region chips link here with the part id of record
  if (sel) {
    const r = regions.find((x) => x.id === sel || x.abbr.toLowerCase() === sel.toLowerCase());
    if (r) { mode = 'ghost'; applyMode(); select(r, { fly: false }); isolatePart(r); }
  }
  if (qs.get('index') === '1') {
    const d = $('fullIndex') as HTMLDetailsElement;
    d.open = true;
    d.querySelectorAll('details').forEach((x, i) => { if (i < 3) x.open = true; });
  }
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
  if (!SHOT) {
    streamFullCortex();  // background: full cortex + lobar paint; no await —
    precompileVariants();
  }
}

const ready = main().catch((e) => {
  setMsg('Failed: ' + e.message);
  console.error(e);
});

// ---- WS2 extension seam (consumed by nn-views.js) --------------------------
// The engine above is unchanged; this exposes live handles for the six
// analytic views. Getters keep the `let`-bound state honest as main() loads.
(globalThis as Record<string, unknown>).NN_ENGINE = {
  parts: {
    isolate(id: string) {
      const r = regions.find((x) => x.id === id);
      if (!r) return `no part ${id}`;
      try { isolatePart(r); return `isolated ${id}`; }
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
// ONE VIEW (CEO): the multi-view tab system (Explore/Anatomy/Slices/...) stands down — views.ts remains for reference, nothing mounts it.
