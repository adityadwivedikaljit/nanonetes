// assets/regions/model-view.js — the region's voxels, rotating.
//
// Loaded ONLY when the reader asks for it (a dynamic import from the region
// page). The asset is the region's own boundary voxels at 1 mm, ~12 KB, int16
// positions relative to the region centre (scripts/gen-region-models.py). No
// label volume, no 17 MB download: this is the volumetric structure itself.

const THREE_URL = "/assets/brain/vendor/three/three.module.js";

export async function mountRegionModel(host, id, colour) {
  const meta = await (await fetch("/assets/regions/models/index.json")).json();
  const info = meta.models && meta.models[id];
  if (!info) throw new Error("no model for " + id);

  const buf = await (await fetch(`/assets/regions/models/${id}.bin`)).arrayBuffer();
  const pts = new Int16Array(buf);

  const THREE = await import(THREE_URL);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.replaceChildren(renderer.domElement);
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.cursor = "grab";

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 4000);

  scene.add(new THREE.AmbientLight("#ffffff", 0.9));
  const key = new THREE.DirectionalLight("#fff3e6", 2.1);
  key.position.set(1, 1.4, 0.8);
  scene.add(key);
  const fill = new THREE.DirectionalLight("#b9d0ff", 0.9);
  fill.position.set(-1.2, -0.4, -0.9);
  scene.add(fill);

  // one instanced box per voxel — the cube IS the unit of the atlas
  const geo = new THREE.BoxGeometry(0.94, 0.94, 0.94);
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colour || info.colour || "#8FAFDA"),
    roughness: 0.42,
    metalness: 0.02,
    emissive: new THREE.Color(colour || info.colour || "#8FAFDA").multiplyScalar(0.06),
  });
  const count = Math.floor(pts.length / 3);
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const m = new THREE.Matrix4();
  let minX = 1e9, minY = 1e9, minZ = 1e9, maxX = -1e9, maxY = -1e9, maxZ = -1e9;
  for (let i = 0; i < count; i++) {
    // volume axes (x=R, y=A, z=S) → scene (X, Y=up=S, Z=-A)
    const x = pts[i * 3], y = pts[i * 3 + 1], z = pts[i * 3 + 2];
    const px = x, py = z, pz = -y;
    m.makeTranslation(px, py, pz);
    mesh.setMatrixAt(i, m);
    if (px < minX) minX = px; if (px > maxX) maxX = px;
    if (py < minY) minY = py; if (py > maxY) maxY = py;
    if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
  }
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);

  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = (minZ + maxZ) / 2;
  const radius = Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2;
  mesh.position.set(-cx, -cy, -cz);

  // a tiny orbit rig — no addon import, so the page needs no import map
  const state = { yaw: 0.62, pitch: 0.42, dist: radius * 4.2, dragging: false, lx: 0, ly: 0, spin: 0.0045 };
  const place = () => {
    const cp = Math.cos(state.pitch);
    camera.position.set(
      state.dist * cp * Math.sin(state.yaw),
      state.dist * Math.sin(state.pitch),
      state.dist * cp * Math.cos(state.yaw),
    );
    camera.lookAt(0, 0, 0);
  };
  place();
  const el = renderer.domElement;
  el.addEventListener("pointerdown", (e) => { state.dragging = true; state.lx = e.clientX; state.ly = e.clientY; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; });
  el.addEventListener("pointerup", (e) => { state.dragging = false; try { el.releasePointerCapture(e.pointerId); } catch {} el.style.cursor = "grab"; });
  el.addEventListener("pointermove", (e) => {
    if (!state.dragging) return;
    state.yaw -= (e.clientX - state.lx) * 0.008;
    state.pitch = Math.max(-1.35, Math.min(1.35, state.pitch + (e.clientY - state.ly) * 0.006));
    state.lx = e.clientX; state.ly = e.clientY;
    place();
  });
  el.addEventListener("wheel", (e) => {
    e.preventDefault();
    state.dist = Math.max(radius * 1.15, Math.min(radius * 6, state.dist * (1 + Math.sign(e.deltaY) * 0.08)));
    place();
  }, { passive: false });

  function size() {
    const w = host.clientWidth || 600;
    const h = host.clientHeight || 320;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  size();
  new ResizeObserver(size).observe(host);

  let raf = 0;
  function loop() {
    raf = requestAnimationFrame(loop);
    if (!state.dragging) { state.yaw += state.spin; place(); }
    renderer.render(scene, camera);
  }
  loop();

  // stop rendering when it scrolls out of view (a text page must stay cheap)
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting && !raf) loop();
      if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
    }
  }, { threshold: 0.05 });
  io.observe(host);

  return {
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}
