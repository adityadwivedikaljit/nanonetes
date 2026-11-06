/* ==========================================================================
   web/apps/atlas/views.ts — the six analytic views, TypeScript (wave E4:
   4e conversion, part II — the views/UI glue). Built ON the typed engine
   through an explicit init handle (no global-timing dependency). Each view
   is a configuration + extension that restores engine state on leave.

   Views (URL-addressable and shareable via ?view=…):
     atlas      per-region convention colors + legend + plate browsing
     boundaries transparent shells + region outlines, hover isolates
     graph      regions as nodes at real coordinates, lobe-family arcs
     slices     colored cross-sections on the cut + plate-style labels
     pathways   pick a system — everything else dims to wireframe
     clinic     region → functions → battery instruments → lesion effects
   ========================================================================== */
import type { EnginePart } from "./main.ts";

/** The typed engine handle main.ts hands us at init. */
export interface EngineHandle {
  THREE: typeof THREE;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: { target: THREE.Vector3 };
  renderer: THREE.WebGLRenderer;
  regions: EnginePart[];
  nodeMeshes: Map<string, THREE.Object3D & { material: THREE.MeshPhysicalMaterial }>;
  markerRoot: THREE.Group;
  clipPlanes: THREE.Plane[];
  DATA: { lobes: { key: string; label: string; color: string; desc: string }[] };
  lobesGlb: THREE.Object3D | null;
  ready: Promise<void>;
  select: (r: EnginePart, opts?: { fly?: boolean }) => void;
  applyView: (name: string) => void;
  applyMode: () => void;
  applyClip: () => void;
  applyLabelDensity: () => void;
  invalidate: () => void;
  setMode: (m: 'photoreal' | 'regions' | 'ghost') => void;
  setClip: (axis: 'none' | 'x' | 'y' | 'z', pos?: number | string) => void;
}

import * as THREE from "three";

let E!: EngineHandle;
const VIEWS: string[] = ["explore", "atlas", "boundaries", "graph", "slices", "pathways", "clinic"];
/* The lens names professionals expect (URL ids unchanged — ?view= contract).
   "Connectome" says what the graph view IS; "Systems" says what pathways traces. */
const TAB_LABELS: Record<string, string> = { explore: "Explore", atlas: "Anatomy", boundaries: "Boundaries",
  graph: "Connectome", slices: "Slices", pathways: "Systems", clinic: "Clinic" };
/* Views that OWN the representation: the Display pane disables the control
   and shows "set by view" — honest UI instead of a silent override. */
const PINNED_MODE: Record<string, string> = { atlas: "regions", boundaries: "regions", slices: "regions",
  graph: "ghost", pathways: "ghost", clinic: "ghost" };
function syncModePane(view: string): void {
  const modes = document.getElementById("modes") as HTMLElement;
  const pinned = view !== "explore" ? PINNED_MODE[view]! : null;
  modes.classList.toggle("pinned", pinned !== null);
  modes.querySelectorAll("button").forEach((b: HTMLButtonElement) => { b.disabled = pinned !== null; });
}
/* ---------- shared helpers ---------- */
const lobeColor = (lobe: string): string => (E.DATA.lobes.find((l: { key: string; color: string }) => l.key === lobe) || {}).color || "#cccccc";

function regionsByLobe() {
  const m = new Map();
  for (const r of E.regions) {
    if (!m.has(r.lobe)) m.set(r.lobe, []);
    m.get(r.lobe).push(r);
  }
  return m;
}

/** Per-region distinct color: hue locked to lobe (the documented convention,
    which Aditya's build already encodes), lightness stepped within the lobe. */
function regionDistinctColor(r: EnginePart, i: number, n: number): THREE.Color {
  const c = new E.THREE.Color(lobeColor(r.lobe || "frontal"));
  const hsl: { h: number; s: number; l: number } = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, Math.min(1, hsl.s * 1.05), 0.34 + 0.42 * (n <= 1 ? 0.5 : i / (n - 1)));
  return c;
}

function regionMeshOf(r: EnginePart): THREE.Mesh | null {
  if (!E.lobesGlb || !r.node) return null;
  let found: THREE.Mesh | null = null;
  E.lobesGlb.traverse((o: THREE.Object3D) => {
    if ((o as THREE.Mesh).isMesh && o.name === r.node) found = o as THREE.Mesh;
  });
  return found;
}

/* ---------- view state + restore ---------- */
let activeView = "explore";
const restoreFns: (() => void)[] = [];
function onLeave(fn: () => void): void { restoreFns.push(fn); }
function leaveView(): void { while (restoreFns.length) restoreFns.pop()!(); }

function setMode(m: 'photoreal' | 'regions' | 'ghost'): void { E.setMode(m); }
function note(t: string): void { (document.getElementById("modeNote") as HTMLElement).textContent = t; }

/* ---------- mesh picking (atlas/boundaries views raycast region meshes) --- */
let ray: THREE.Raycaster | null = null; // created lazily — the bundle's module
// body runs BEFORE initViews assigns E (the old two-file layout never hit this)
function pickRegionMesh(ev: PointerEvent | MouseEvent): EnginePart | null {
  ray ??= new THREE.Raycaster();
  const el = E.renderer.domElement;
  const b = el.getBoundingClientRect();
  const m = new E.THREE.Vector2(((ev.clientX - b.left) / b.width) * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1);
  ray.setFromCamera(m, E.camera);
  if (!E.lobesGlb) return null;
  const hits = ray.intersectObjects(E.lobesGlb!.children, true).filter((h: { object: { isMesh?: boolean } }) => h.object.isMesh);
  if (!hits.length) return null;
  const name = hits[0]!.object.name;
  return E.regions.find((r: EnginePart) => r.node === name) || null;
}

/* =========================================================== atlas view === */
function enterAtlas() {
  setMode("regions");
  const byLobe = regionsByLobe();
  for (const [, list] of byLobe) {
    list.forEach((r: EnginePart, i: number) => {
      const mesh = regionMeshOf(r);
      if (!mesh) return;
      const mat = mesh.material;
      onLeave(() => { mat.color.set(lobeColor(r.lobe)); mat.opacity = 1; mat.transparent = false; mat.needsUpdate = true; });
      mat.color.copy(regionDistinctColor(r, i, list.length));
      mat.needsUpdate = true;
      r._distinct = "#" + regionDistinctColor(r, i, list.length).getHexString();
    });
  }
  // legend gains the convention note
  const legend = document.getElementById("lobeLegend") as HTMLElement;
  const conv = document.createElement("div");
  conv.className = "desc";
  conv.textContent = "Atlas convention: hue locked to lobe; shade distinguishes regions within it. Click any region.";
  legend.append(conv);
  onLeave(() => conv.remove());

  // plate browsing: coronal levels ordered rostral→caudal, labelled with the
  // atlas pages of the regions nearest the cut (Mai & Paxinos order)
  const cor = E.regions.filter((r: EnginePart) => r.kind !== "internal" && r.pages).sort((a: EnginePart, b: EnginePart) => b.pos[2] - a.pos[2]);
  const step = document.createElement("div");
  step.id = "plateStep";
  step.innerHTML = `<label>Plates <span class="hint">coronal · rostral → caudal</span></label>
    <input type="range" min="0" max="${cor.length - 1}" step="1" value="0">
    <div class="plateLbl mono"></div>`;
  (document.getElementById("search") as HTMLElement).before(step);   // Structure pane: plates are navigation
  const input = step.querySelector("input") as HTMLInputElement;
  const lbl = step.querySelector(".plateLbl") as HTMLElement;
  const showPlate = () => {
    const r = cor[+input.value] as EnginePart;
    lbl.textContent = `${r!.abbr} — atlas pp. ${r!.pages}`;
    E.setClip("z", -(r!.pos[2] as number));
  };
  input.addEventListener("input", showPlate);
  showPlate();
  onLeave(() => { step.remove(); E.setClip("none"); });

  const move = (ev: PointerEvent | MouseEvent) => { const r = pickRegionMesh(ev); E.renderer.domElement.style.cursor = r ? "pointer" : ""; };
  const click = (ev: PointerEvent | MouseEvent) => { const r = pickRegionMesh(ev); if (r) E.select(r, { fly: true }); };
  E.renderer.domElement.addEventListener("pointermove", move);
  E.renderer.domElement.addEventListener("click", click);
  onLeave(() => { E.renderer.domElement.removeEventListener("pointermove", move); E.renderer.domElement.removeEventListener("click", click); });

  note("Atlas — every region its own color under the lobe convention. Sweep the plates; click a region for its card.");
}

/* ====================================================== boundaries view === */
function enterBoundaries() {
  setMode("regions");
  const outlines: { mesh: THREE.Mesh; edges: THREE.LineSegments; mat: THREE.MeshPhysicalMaterial }[] = [];
  // EdgesGeometry is O(triangles) synchronous work — the old code recomputed
  // it on EVERY entry (the view-switch hitch). Compute once per mesh, keep.
  const edgesGeoCache = ((globalThis as { __NN_EDGES?: Map<THREE.Mesh, THREE.EdgesGeometry> }).__NN_EDGES ??= new Map());
  for (const r of E.regions) {
    const mesh = regionMeshOf(r);
    if (!mesh) continue;
    const mat = mesh.material;
    onLeave(() => {
      mat.opacity = 1; mat.transparent = false; mat.depthWrite = true; mat.side = E.THREE.FrontSide; mat.needsUpdate = true;
    });
    mat.transparent = true; mat.opacity = 0.16; mat.depthWrite = false; mat.side = E.THREE.DoubleSide;
    mat.color.copy(new E.THREE.Color(lobeColor(r.lobe || "frontal")));
    mat.needsUpdate = true;

    let geo = edgesGeoCache.get(mesh);
    if (!geo) edgesGeoCache.set(mesh, geo = new E.THREE.EdgesGeometry(mesh.geometry, 24));
    const edges = new E.THREE.LineSegments(geo, new E.THREE.LineBasicMaterial({ color: regionDistinctColor(r, r._i || 0, 8), transparent: true, opacity: 0.55 }));
    mesh.add(edges);
    outlines.push({ mesh, edges, mat });
    onLeave(() => { mesh.remove(edges); (edges.material as THREE.Material).dispose(); });
  }

  let hovered: EnginePart | null = null;
  const isolate = (r: EnginePart | null) => {
    for (const o of outlines) {
      const mine = r && o.mesh.name === r.node;
      o.mat.opacity = !r ? 0.16 : mine ? 0.5 : 0.04;
      o.edges.material.opacity = !r ? 0.55 : mine ? 1 : 0.08;
      o.mat.needsUpdate = true;
    }
    E.invalidate();
  };
  const move = (ev: PointerEvent | MouseEvent) => {
    const r = pickRegionMesh(ev);
    if (r !== hovered) { hovered = r; isolate(r); E.renderer.domElement.style.cursor = r ? "pointer" : ""; }
  };
  const click = (ev: PointerEvent | MouseEvent) => { const r = pickRegionMesh(ev); if (r) E.select(r, { fly: true }); };
  E.renderer.domElement.addEventListener("pointermove", move);
  E.renderer.domElement.addEventListener("click", click);
  onLeave(() => {
    E.renderer.domElement.removeEventListener("pointermove", move);
    E.renderer.domElement.removeEventListener("click", click);
    isolate(null);
  });

  note("Boundaries — transparent shells; hover isolates a region so the nesting reads. Click for its card.");
}

/* =========================================================== graph view === */
let graphRoot: THREE.Group | null = null;
function enterGraph() {
  setMode("ghost");
  E.nodeMeshes.forEach((mesh, name) => { if (!name.startsWith("Cortex")) mesh.visible = false; });

  graphRoot = new E.THREE.Group();
  E.scene.add(graphRoot);
  onLeave(() => { E.scene.remove(graphRoot); graphRoot = null; });

  const byLobe = regionsByLobe();
  const nodeMeshes = new Map();
  const positions = new Map();

  // light 3-D relaxation: pulled toward the lobe centroid, pushed apart
  for (const [, list] of byLobe) {
    const c = new E.THREE.Vector3();
    list.forEach((r: EnginePart) => c.add(new E.THREE.Vector3(...r.pos)));
    c.divideScalar(list.length);
    list.forEach((r: EnginePart, i: number) => {
      const p = new E.THREE.Vector3(...r.pos);
      p.lerp(c, 0.45);
      p.y += (i % 2 ? 1 : -1) * 0.012 * (1 + (i % 3));
      positions.set(r.id, p);
    });
  }
  const all = [...positions.entries()];
  for (let iter = 0; iter < 24; iter++) {
    for (const [, p] of all) {
      for (const [, q] of all) {
        if (p === q) continue;
        const d = p.distanceTo(q);
        if (d < 0.035) p.addScaledVector(p.clone().sub(q).normalize(), 0.0015);
      }
    }
  }

  const nodeGeo = new E.THREE.SphereGeometry(0.011, 14, 12);
  for (const r of E.regions) {
    const p = positions.get(r.id);
    if (!p) continue;
    const col = regionDistinctColor(r, 0, 1);
    const m = new E.THREE.Mesh(nodeGeo, new E.THREE.MeshBasicMaterial({ color: col }));
    m.position.copy(p);
    m.userData.region = r;
    graphRoot.add(m);
    nodeMeshes.set(r.id, m);
    // arcs within each lobe (nearest-neighbour chain) — the lobe-family network
  }
  const arcMat: Record<string, THREE.LineBasicMaterial> = {};
  for (const [lobe, list] of byLobe) {
    const ordered = [...list].sort((a: EnginePart, b: EnginePart) => positions.get(a.id).x - positions.get(b.id).x);
    arcMat[lobe] = new E.THREE.LineBasicMaterial({ color: new E.THREE.Color(lobeColor(lobe)), transparent: true, opacity: 0.38 });
    for (let i = 1; i < ordered.length; i++) {
      const a = positions.get(ordered[i - 1].id), b = positions.get(ordered[i].id);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.addScaledVector(a.clone().cross(b).normalize().length() ? a.clone().cross(b).normalize() : new E.THREE.Vector3(0, 1, 0), 0.022);
      const curve = new E.THREE.QuadraticBezierCurve3(a, mid, b);
      graphRoot.add(new E.THREE.Line(new E.THREE.BufferGeometry().setFromPoints(curve.getPoints(20)), arcMat[lobe]));
    }
  }

  const gRay = new E.THREE.Raycaster();
  const move = (ev: PointerEvent | MouseEvent) => {
    const el = E.renderer.domElement;
    const b = el.getBoundingClientRect();
    gRay.setFromCamera(new E.THREE.Vector2(((ev.clientX - b.left) / b.width) * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1), E.camera);
    const hit = gRay.intersectObjects(graphRoot.children, false)[0];
    E.renderer.domElement.style.cursor = hit ? "pointer" : "";
  };
  const click = (ev: PointerEvent | MouseEvent) => {
    const el = E.renderer.domElement;
    const b = el.getBoundingClientRect();
    gRay.setFromCamera(new E.THREE.Vector2(((ev.clientX - b.left) / b.width) * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1), E.camera);
    const hit = gRay.intersectObjects(graphRoot.children, false)[0];
    if (hit && hit.object.userData.region) E.select(hit.object.userData.region, { fly: true });
  };
  E.renderer.domElement.addEventListener("pointermove", move);
  E.renderer.domElement.addEventListener("click", click);
  onLeave(() => {
    E.renderer.domElement.removeEventListener("pointermove", move);
    E.renderer.domElement.removeEventListener("click", click);
    E.setMode("photoreal");
  });

  E.camera.position.set(2.6, 1.4, 2.9);
  E.controls.target.set(0, 0, 0);
  note("Graph — regions as nodes at their real coordinates, arcs within lobe families. Click a node for its card.");
}

/* ========================================================== slices view === */
function enterSlices() {
  setMode("regions");
  // denser interior colors so the cut reads as a painted section
  for (const r of E.regions) {
    const mesh = regionMeshOf(r);
    if (!mesh) continue;
    const mat = mesh.material;
    onLeave(() => { if (mat._pre) { mat.color.copy(mat._pre); mat.needsUpdate = true; } });
    mat._pre = mat.color.clone();
    mat.color.multiplyScalar(0.82);
    mat.side = E.THREE.DoubleSide;
    mat.needsUpdate = true;
    onLeave(() => { mat.side = E.THREE.FrontSide; });
  }
  E.setClip("z", 0);
  const controls = document.getElementById("clipCtl") as HTMLElement;
  (controls.querySelector("label") as HTMLElement).innerHTML = `Cut <span class="hint">sagittal · axial · coronal</span>`;
  // plate-style labels near the cut plane
  const tick = () => {
    parseFloat((document.getElementById("clipPos") as HTMLInputElement).value);
    const n = E.clipPlanes[0].constant === 10 ? null : E.clipPlanes[0].normal;
    let changed = false;
    for (const r of E.regions) {
      if (!r.labelObj) continue;
      const near = n && Math.abs(new E.THREE.Vector3(...r.pos).dot(n) + E.clipPlanes[0].constant) < 0.16;
      const had = r.labelEl!.classList.contains("plate");
      r.labelEl!.classList.toggle("plate", !!near && (r.kind !== "internal"));
      if (r.labelEl!.classList.contains("plate") !== had) changed = true;
      if (near && !r.labelObj.visible) { r.labelObj.visible = true; changed = true; }
    }
    if (changed) E.invalidate();   // labels only repaint when one newly brightens
  };
  const iv = setInterval(tick, 300);
  onLeave(() => {
    clearInterval(iv);
    E.setClip("none");
    (controls.querySelector("label") as HTMLElement).innerHTML = `Cut <span class="hint">reveal slices</span>`;
    document.querySelectorAll<HTMLElement>(".lbl.plate").forEach((e) => e.classList.remove("plate"));
    E.applyLabelDensity();
  });
  note("Slices — paint the section, sweep the plane; labels brighten where the cut passes them.");
}

/* ======================================================= pathways view === */
function enterPathways() {
  setMode("ghost");
  const systems = [
    { key: "wm", label: "White-matter highways", match: (r: EnginePart) => /CorpusCallosum|Fornix|Ventricles|Aqueduct/.test(r.node || "") },
    { key: "deep", label: "Deep gray nuclei", match: (r: EnginePart) => r.kind === "internal" && !/Ventricle|Aqueduct|CorpusCallosum|Fornix/.test(r.node || "") },
    { key: "frontal", label: "Frontal system", match: (r: EnginePart) => r.lobe === "frontal" },
    { key: "parietal", label: "Parietal system", match: (r: EnginePart) => r.lobe === "parietal" },
    { key: "temporal", label: "Temporal system", match: (r: EnginePart) => r.lobe === "temporal" },
    { key: "occipital", label: "Occipital system", match: (r: EnginePart) => r.lobe === "occipital" },
    { key: "limbic", label: "Limbic system", match: (r: EnginePart) => r.lobe === "limbic" || r.lobe === "insula" },
    { key: "cer", label: "Cerebellum & stem", match: (r: EnginePart) => r.lobe === "cerebellum" || r.lobe === "brainstem" },
  ];

  // dim the cortex to a wireframe ghost so the chosen system is the story
  const wireMats = [];
  E.nodeMeshes.forEach((mesh, name) => {
    if (!name.startsWith("Cortex")) return;
    const prev = mesh.material;
    const wire = new E.THREE.MeshBasicMaterial({ color: "#3a4250", wireframe: true, transparent: true, opacity: 0.22, clippingPlanes: E.clipPlanes });
    mesh.material = wire;
    wireMats.push({ mesh, prev, wire });
    onLeave(() => { mesh.material = prev; wire.dispose(); });
  });

  const strip = document.createElement("div");
  strip.id = "pathwayPicker";
  strip.innerHTML = `<p class="picker-label">Trace a system</p><div class="chips"></div>`;
  const chips = strip.querySelector(".chips") as HTMLElement;
  const apply = (sys: { key: string; label: string; match: (r: EnginePart) => boolean } | null) => {
    strip.querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.classList.toggle("active", b.dataset.sys === (sys && sys.key)));
    for (const r of E.regions) {
      const inSys = sys && sys.match(r);
      const mesh = regionMeshOf(r);
      if (mesh) {
        mesh.visible = true;
        mesh.material.transparent = true;
        mesh.material.opacity = inSys ? 0.92 : 0.05;
        mesh.material.depthWrite = inSys;
        mesh.material.color.copy(new E.THREE.Color(inSys ? lobeColor(r.lobe || "frontal") : "#666"));
        mesh.material.needsUpdate = true;
      }
      if (r.marker) { r.marker.visible = !!inSys; if (inSys) r.labelObj.visible = true; }
    }
    E.invalidate();
    note(sys ? `Pathways — ${sys.label}: everything else fades to wireframe.` : "Pathways — pick a system to trace it.");
  };
  for (const sys of systems) {
    const b = document.createElement("button");
    b.dataset.sys = sys.key;
    b.textContent = sys.label;
    b.addEventListener("click", () => apply(b.classList.contains("active") ? null : (sys as { key: string; label: string; match: (r: EnginePart) => boolean })));
    chips.append(b);
  }
  (document.getElementById("search") as HTMLElement).before(strip);  // Structure pane: tracing target is navigation
  apply(systems[0] ?? null);
  onLeave(() => {
    strip.remove();
    for (const r of E.regions) {
      const mesh = regionMeshOf(r);
      if (mesh) { mesh.material.opacity = 1; mesh.material.transparent = false; mesh.material.depthWrite = true; mesh.material.needsUpdate = true; }
    }
  });

  note("Pathways — pick a system; the rest of the brain steps back to wireframe.");
}

/* ========================================================== clinic view === */
/* Battery keys → atlas regions (documented anatomical equivalences; the join
   is editorial — instruments declare keys, the atlas names structures). */
const KEY_MAP: Record<string, { abbrs?: string[]; names?: RegExp[] }> = {
  dlpfc: { abbrs: ["MFG"] }, acc: { abbrs: ["CG"] }, acn: { abbrs: ["CG"] },
  vmpfc: { abbrs: ["FP", "IFGOr"] }, vlpfcR: { abbrs: ["IFGOr"] }, ofc: { abbrs: ["IFGOr"] },
  fpc: { abbrs: ["FP"] }, broca: { abbrs: ["IFGOp", "IFGTr"] }, sma: { abbrs: ["SFG", "PrG"] },
  m1: { abbrs: ["PrG"] }, ins: { abbrs: ["Ins"] }, spl: { abbrs: ["SPL", "PCun"] },
  smg: { abbrs: ["SMG", "AnG"] }, fug: { abbrs: ["FuG"] }, itg: { abbrs: ["ITG"] },
  stg: { abbrs: ["STG"] }, aud: { abbrs: ["TTG", "STG"] }, phg: { abbrs: ["PHG", "EC"] },
  vis: { abbrs: ["Cun", "LgG"] }, vassoc: { abbrs: ["OcP", "Cun"] }, psc: { abbrs: ["CG", "PCun"] },
  amy: { names: [/amygdala/i] }, hip: { names: [/hippocampus|subiculum|entorhinal/i] },
  thal: { names: [/thalamus|pulvinar/i] }, pul: { names: [/pulvinar|thalamus/i] },
  stn: { names: [/subthalamic|subthalamus/i] }, cer: { names: [/cerebellum/i] },
};
/* Lesion one-liners — standard teaching neuroanatomy, majors only; the card
   carries an explicit reflection-not-diagnosis disclaimer. */
const LESIONS: Record<string, string> = {
  MFG: "Dysexecutive syndrome — planning, working memory and self-monitoring falter.",
  IFGOp: "Broca's aphasia — effortful, non-fluent speech; comprehension largely spared.",
  IFGTr: "Broca's-area contribution loss — syntax and speech planning degrade.",
  PrG: "Contralateral weakness of face, arm or leg, by the lesion's extent.",
  STG: "Wernicke-type aphasia (dominant side) — fluent but empty, poorly understood speech.",
  SPL: "Contralateral neglect; spatial reasoning and attention fail (usually right-sided).",
  SMG: "Gerstmann-type features — finger agnosia, left–right confusion, acalculia.",
  CG: "Apathy or akinetic mutism; motivation and pain–emotion integration suffer.",
  FP: "Personality change, disinhibition, collapsed long-range planning.",
  IFGOr: "Disinhibition and impaired reversal learning; olfactory and taste circuits dull.",
  FuG: "Visual agnosia — faces and objects lose meaning along the ventral stream.",
  ITG: "Object and semantic knowledge thin out; face processing degrades.",
  PHG: "Memory consolidation falters — early territory of Alzheimer's pathology.",
  EC: "Early memory and smell decline; medial-temporal memory circuits fail first.",
  Ins: "Interoception blunts — internal states, pain affect and taste grow mute.",
  Cun: "Cortical blindness or field cuts in the affected visual territory.",
  LgG: "Visual-field deficits; reading can suffer with dominant-side lesions.",
  OcP: "Visual association loss — sight without recognition in the affected field.",
};

let batteryIndex: { id: string; name: string }[] | null = null; // [{id,name,group,regions:[keys]}] — loaded once
async function loadBatteryIndex() {
  if (batteryIndex) return batteryIndex;
  batteryIndex = [];
  const res = await fetch("/");
  const html = await res.text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  for (const row of doc.querySelectorAll("tr")) {
    const link = row.querySelector("a[href^='/battery/#']");
    if (!link) continue;
    const bid = link.getAttribute("href")?.split("#")[1] ?? "";
        batteryIndex.push({ id: bid, name: row.querySelector(".instrument-name")?.textContent?.trim() || (link.textContent ?? "") });
  }
  return batteryIndex;
}

function instrumentsFor(region: EnginePart, batteryRows: { id: string; name: string }[], keyUsage: Record<string, string[]>) {
  const keys = Object.entries(KEY_MAP)
    .filter(([, cand]) => {
      const byAbbr = cand.abbrs?.includes(region.abbr);
      const byName = cand.names?.some((rx) => rx.test(region.name));
      return byAbbr || byName;
    })
    .map(([k]) => k);
  return batteryRows.filter((b: { id: string; name: string }) => keys.some((k) => keyUsage[b.id]?.includes(k)));
}

function enterClinic() {
  setMode("ghost");
  loadBatteryIndex().then(async (rows) => {
    // pull each instrument's declared region keys
    const keyUsage: Record<string, string[]> = {};
    for (const b of rows) {
      try {
        // read SOURCE, never execute: importing test modules transitively
        // boots the battery engine, which expects its own page DOM
        const src = await (await fetch(`/assets/battery/tests/${b.id}.js`)).text();
        const m = /regions:\s*\[([^\]]*)\]/.exec(src);
        keyUsage[b.id] = m
            ? (m[1]!.split(",").map((k: string) => k.trim().replace(/^['"]|['"]$/g, "")).filter((k: string) => k) as string[])
            : [];
      } catch { /* instruments that fail to read simply don't join */ }
    }
(E as EngineHandle & { _clinicJoin?: unknown })._clinicJoin = { rows, keyUsage };

    const card = document.createElement("div");
    card.id = "clinicCard";
    card.className = "hidden";
    card.innerHTML = `
      <button id="clinicClose" title="Close">✕</button>
      <div class="tagrow"><span class="chip" id="clinicChip"></span></div>
      <h2 id="clinicName"></h2>
      <p class="clinic-fn" id="clinicFn"></p>
      <div class="clinic-block"><label>Battery instruments that engage it</label><div id="clinicInstruments"></div></div>
      <div class="clinic-block"><label>What lesions here tend to do</label><p id="clinicLesion"></p></div>
      <p class="clinic-note">Teaching neuroanatomy, not diagnosis — a clinician maps lesions to the person, never the reverse.</p>`;
    (document.getElementById("info") as HTMLElement).after(card);
    onLeave(() => card.remove());

    (document.getElementById("clinicClose") as HTMLElement).addEventListener("click", () => card.classList.add("hidden"));
    const refresh = () => {
      const sel = document.querySelector("#info[data-id]:not(.hidden)") as HTMLElement;
      const r = sel ? E.regions.find((x: EnginePart) => x.id === (sel as HTMLElement).dataset.id) : null;
      if (!r) { card.classList.add("hidden"); return; }
      card.classList.remove("hidden");
      (document.getElementById("clinicChip") as HTMLElement).textContent = r.abbr + " · " + (r.lobe || "deep");
      (document.getElementById("clinicName") as HTMLElement).textContent = r.name;
      (document.getElementById("clinicFn") as HTMLElement).textContent = r.desc || "";
      const list = instrumentsFor(r, rows, keyUsage);
      (document.getElementById("clinicInstruments") as HTMLElement).innerHTML = list.length
        ? list.map((b: { id: string; name: string }) => `<a href="/battery/#${b.id}">${b.name}</a>`).join("")
        : `<span class="none">No instrument singles this region out yet — see the full battery.</span>`;
      (document.getElementById("clinicLesion") as HTMLElement).textContent = LESIONS[r.abbr] || "—";
    };
    const iv = setInterval(refresh, 400);
    onLeave(() => clearInterval(iv));
  }).catch(() => { /* battery page unavailable — clinic card simply won't render */ });

  note("Clinic — pick a structure (index, search, or the model): its functions, the instruments that engage it, and what lesions do.");
}

/* ============================================================== router === */
const ENTER: Record<string, (() => void) | undefined> = { atlas: enterAtlas, boundaries: enterBoundaries, graph: enterGraph, slices: enterSlices, pathways: enterPathways, clinic: enterClinic };

function activate(name: string, { push = true } = {}): void {
  if (!VIEWS.includes(name) || name === activeView) return;
  leaveView();
  activeView = name;
  document.querySelectorAll<HTMLButtonElement>("#viewTabs button").forEach((b) => b.classList.toggle("active", b.dataset.v === name));
  if (push) {
    const u = new URL(location.href);
    if (name === "explore") u.searchParams.delete("view"); else u.searchParams.set("view", name);
    history.replaceState(null, "", u);
  }
  if (ENTER[name]) ENTER[name]!();
  else note("Explore — photoreal, regions, ghost. Hover a marker or pick from the index.");
  syncModePane(name);
  E.invalidate();   // view enter/leave mutates state outside the engine's own paths
}

function _buildTabs() { // parked: the strip call is commented out below — kept for the lane that re-enables it (lint: no-unused-vars)
  const tabs = document.createElement("nav");
  tabs.id = "viewTabs";
  tabs.setAttribute("aria-label", "Analytic views");
  for (const v of VIEWS) {
    const b = document.createElement("button");
    b.dataset.v = v;
    b.textContent = TAB_LABELS[v] ?? v;
    b.addEventListener("click", () => activate(b.dataset.v ?? ""));
    tabs.append(b);
  }
  (document.getElementById("stage") as HTMLElement).after(tabs);   // the strip flows directly under the banner (mobile) and floats fixed on desktop
}

/** Init from main.ts after the engine is constructed; views boot on ready. */
export function initViews(engine: EngineHandle): void {
  E = engine;
  // THE VOLUME ERA: the analytic-view strip (explore / atlas / boundaries /
  // graph / slices / pathways / clinic) drove the retired surface meshes — in
  // the voxel atlas those views have nothing to act on. The strip was dead UI
  // over a working stage ("useless options with no purpose"), so it is not
  // built; the stage keeps one view, and Slices is a scene toggle in DISPLAY.
  // The module stays for the day a view has something real to do.
  void E.ready.then(() => {
    /* buildTabs(); */
  });
}
