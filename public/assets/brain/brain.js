/* Nanonetes brain atlas — zero-dependency WebGL wireframe brain.
   Geometry is generated procedurally (stylised cortex, cerebellum, brainstem);
   region nodes come from regions.json (Mai, Majtanik & Paxinos nomenclature).
   Interactions: drag = orbit, wheel/pinch = zoom, two-finger/shift-drag = pan,
   tap/hover = inspect a region, network chips = light up pathways. */

const canvas = document.getElementById("brain-canvas");
const info = document.getElementById("brain-info");
const gl = canvas.getContext("webgl", { antialias: true, alpha: true });

const NETWORK_COLORS = {
  executive: "#7FD7FF", salience: "#FFD75E", inhibition: "#FF8A7A",
  reward: "#7ED0A5", default: "#C9A7FF", visual: "#F2F2EC",
  motor: "#FFA94D", limbic: "#F27EA9", auditory: "#6BD5C8",
};

if (!gl) {
  document.getElementById("brain-hint").textContent =
    "This browser cannot run WebGL — the atlas needs it for the 3D view.";
  throw new Error("no webgl");
}

/* ---------- tiny mat4 / vec3 ---------- */
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
}
function lookAt(eye, target, up) {
  const z = norm3(sub3(eye, target));
  const x = norm3(cross3(up, z));
  const y = cross3(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0,
    -dot3(x, eye), -dot3(y, eye), -dot3(z, eye), 1];
}
function multiply(a, b) {
  const o = new Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    o[r * 4 + c] = a[c] * b[r * 4] + a[4 + c] * b[r * 4 + 1] + a[8 + c] * b[r * 4 + 2] + a[12 + c] * b[r * 4 + 3];
  }
  return o;
}

/* ---------- shaders ---------- */
const VS = `
attribute vec3 aPos; attribute vec4 aColor; attribute float aSize;
uniform mat4 uMVP; uniform float uPixelRatio; uniform float uTime;
varying vec4 vColor; varying float vFade;
void main() {
  vec4 clip = uMVP * vec4(aPos, 1.0);
  gl_Position = clip;
  float twinkle = 1.0 + 0.10 * sin(uTime * 1.7 + aPos.x * 9.0 + aPos.y * 5.0);
  gl_PointSize = aSize * uPixelRatio * twinkle;
  float depthFade = smoothstep(11.0, 3.4, clip.w);
  vColor = vec4(aColor.rgb, aColor.a * mix(0.45, 1.0, depthFade));
}`;
const FS = `
precision mediump float; varying vec4 vColor;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.28, d);
  gl_FragColor = vec4(vColor.rgb, vColor.a * soft);
}`;
const prog = (() => {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl.VERTEX_SHADER, VS));
  gl.attachShader(p, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(p);
  return p;
})();
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
const loc = {
  aPos: gl.getAttribLocation(prog, "aPos"),
  aColor: gl.getAttribLocation(prog, "aColor"),
  aSize: gl.getAttribLocation(prog, "aSize"),
  uMVP: gl.getUniformLocation(prog, "uMVP"),
  uPR: gl.getUniformLocation(prog, "uPixelRatio"),
  uTime: gl.getUniformLocation(prog, "uTime"),
};

/* ---------- buffers ---------- */
const objects = [];               // static geometry, drawn every frame
function addObject(verts, mode) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const o = { buffer, count: verts.length / 8, mode };
  objects.push(o);
  return o;
}
/* vertex stride: x,y,z, r,g,b,a, size */
const V = (p, hex, a, size) => {
  const n = parseInt(hex.slice(1), 16);
  return [p[0], p[1], p[2], ((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, a, size];
};

/* ---------- procedural geometry ---------- */
function cortexDeform(x, y, z) {
  x *= 0.74; z *= 0.66;
  const temporal = Math.exp(-Math.pow((y + 0.28) / 0.22, 2));
  if (y > -0.5 && y < -0.05) { x *= 1 + 0.30 * temporal; z *= 1 - 0.12 * temporal; }
  if (y > 0.45) { const k = (y - 0.45) / 0.55; x *= 1 - 0.22 * k; z *= 1 - 0.12 * k; }
  if (y < -0.55) x *= 1 - 0.28 * Math.max(0, (-y - 0.55) / 0.45);
  if (z < -0.28) z = -0.28 + (z + 0.28) * 0.45;
  if (z > 0.15 && Math.abs(x) < 0.09) z -= 0.09 * (1 - Math.abs(x) / 0.09);
  return [x, y, z];
}
function hemisphereDeform(x, y, z) {
  // base ellipsoid — lateral 0.70, anterior-posterior 1.0, vertical 0.60
  x *= 0.70; z *= 0.60;
  // temporal lobe: lateral bulge, low and central
  const tb = Math.exp(-Math.pow((y + 0.28) / 0.26, 2)) * Math.exp(-Math.pow((z + 0.12) / 0.34, 2));
  x *= 1 + 0.38 * tb; z -= 0.10 * tb;
  // frontal taper
  if (y > 0.42) { const k = (y - 0.42) / 0.58; x *= 1 - 0.16 * k; z *= 1 - 0.06 * k; }
  // occipital taper
  if (y < -0.5) { const k = (-y - 0.5) / 0.5; x *= 1 - 0.10 * k; }
  // flat-ish base
  if (z < -0.26) z = -0.26 + (z + 0.26) * 0.45;
  // gyri folds — layered ripple reads as cortical texture
  const rr = 1 + 0.05 * Math.sin(13 * Math.atan2(z + 0.1, y) + 2.2 * Math.sin(7 * x * 3))
               + 0.03 * Math.sin(9 * z * 3 + y * 6);
  return [x * rr, y * rr, z * rr];
}
function buildHemisphere(side) {
  const LON = 76, LAT = 52, pts = [], lines = [];
  const grid = [];
  const GAP = 0.045; // interhemispheric gap half-width
  for (let i = 0; i <= LAT; i++) {
    grid[i] = [];
    const v = (i / LAT) * Math.PI; // pole +y (frontal) → -y (occipital)
    for (let j = 0; j <= LON; j++) {
      const u = (j / LON) * Math.PI; // half revolution: lateral 0 → 1 → 0, height +z → -z
      let x = Math.sin(v) * Math.sin(u);      // lateral, ≥ 0
      let y = Math.cos(v);                     // anterior → posterior
      let z = Math.sin(v) * Math.cos(u);       // superior → inferior
      // medial flat wall — every hemisphere keeps a flat inner face
      x = Math.max(x, 0.05);
      [x, y, z] = hemisphereDeform(x, y, z);
      x = side * (x + GAP);
      const shade = Math.min(1, 0.38 + 0.55 * (z * 0.5 + 0.5) + 0.1 * Math.sin(u * 9));
      grid[i][j] = { p: [x, y, z], a: shade };
    }
  }
  for (let i = 0; i <= LAT; i++) for (let j = 0; j <= LON; j++) {
    const g = grid[i][j];
    pts.push(...V(g.p, "#EDEDE8", 0.4 + 0.5 * g.a, 2.8));
    if (j < LON && i < LAT) {
      lines.push(...V(g.p, "#EDEDE8", 0.22, 1), ...V(grid[i][j + 1].p, "#EDEDE8", 0.22, 1));
      lines.push(...V(g.p, "#EDEDE8", 0.2, 1), ...V(grid[i + 1][j].p, "#EDEDE8", 0.2, 1));
    }
  }
  addObject(pts, gl.POINTS);
  addObject(lines, gl.LINES);
}
function buildCerebellum() {
  const pts = [];
  let made = 0;
  while (made < 3400) {
    let x = Math.random() * 2 - 1, y = Math.random() * 2 - 1, z = Math.random() * 2 - 1;
    const l = Math.hypot(x, y, z);
    if (l > 1 || l < 0.25) continue;
    x /= l; y /= l; z /= l;
    const py = -0.52 + y * 0.30;
    const folia = 0.3 + 0.45 * Math.abs(Math.sin(py * 38));
    pts.push(...V([x * 0.52, py, -0.40 + z * 0.24], "#EDEDE8", 0.12 + 0.5 * folia, 2.1));
    made++;
  }
  addObject(pts, gl.POINTS);
}
function buildBrainstem() {
  const pts = [];
  for (let i = 0; i < 500; i++) {
    const t = Math.random(), a = Math.random() * Math.PI * 2;
    const r = 0.075 + Math.random() * 0.045;
    pts.push(...V([Math.cos(a) * r, 0.05 - t * 0.40, -0.10 - t * 0.55 + Math.sin(a) * r * 0.8], "#EDEDE8", 0.45, 1.8));
  }
  addObject(pts, gl.POINTS);
}
buildHemisphere(1);   // right
buildHemisphere(-1);  // left
buildCerebellum();
buildBrainstem();

/* ---------- regions ---------- */
let REGIONS = null;
let nodeObject = null, haloObject = null, edgeObject = null;
let activeNetwork = null, hoverId = null, selectedId = null;

function buildNodes() {
  const pts = [], halos = [];
  for (const id of Object.keys(REGIONS)) {
    const r = REGIONS[id];
    const color = NETWORK_COLORS[r.networks[0]] || "#FFFFFF";
    pts.push(...V(r.coords, color, 0.98, 9));
    halos.push(...V(r.coords, color, 0.2, 24));
  }
  nodeObject = addObject(pts, gl.POINTS);
  haloObject = addObject(halos, gl.POINTS);
}
function refreshNodeColors() {
  if (!REGIONS) return;
  const verts = [], halos = [];
  for (const id of Object.keys(REGIONS)) {
    const r = REGIONS[id];
    const c = r.coords;
    const len = Math.hypot(c[0], c[1], c[2]) || 1;
    const pulled = c.map(v => v * (len > 0.74 ? 0.74 / len : 1)); // keep beacons on/near the shell
    const color = NETWORK_COLORS[r.networks[0]] || "#FFFFFF";
    const inN = !activeNetwork || r.networks.includes(activeNetwork);
    const focus = id === selectedId || id === hoverId;
    verts.push(...V(pulled, color, (inN ? 1 : 0.12) * (focus ? 1 : 0.9), focus ? 15 : 10.5));
    halos.push(...V(pulled, color, inN ? 0.26 : 0.04, focus ? 34 : 26));
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, nodeObject.buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, haloObject.buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(halos), gl.DYNAMIC_DRAW);
}
function buildEdges(networkKey) {
  if (edgeObject) { objects.splice(objects.indexOf(edgeObject), 1); edgeObject = null; }
  if (!networkKey) return;
  const members = Object.keys(REGIONS).filter((id) => REGIONS[id].networks.includes(networkKey));
  const color = NETWORK_COLORS[networkKey];
  const lines = [];
  const SEG = 20;
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      const a = REGIONS[members[i]].coords, b = REGIONS[members[j]].coords;
      for (let s = 0; s < SEG; s++) {
        const t0 = s / SEG, t1 = (s + 1) / SEG;
        const L = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
          .map((v) => v * (1 + 0.55 * Math.sin(Math.PI * t)));
        lines.push(...V(L(t0), color, 0.38, 1.4), ...V(L(t1), color, 0.38, 1.4));
      }
    }
  }
  if (lines.length) edgeObject = addObject(lines, gl.LINES);
}

/* ---------- camera ---------- */
const view = { yaw: 1.15, pitch: 0.32, dist: 3.1, target: [0, 0, 0], minDist: 1.9, maxDist: 5.5 };
const goal = { ...view };
function snapAngle(a, from) {
  let d = a - from;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return from + d;
}
let mvp = null;

function updateMatrix() {
  const proj = perspective(38 * Math.PI / 180, canvas.width / canvas.height, 0.1, 20);
  const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
  const eye = [
    view.target[0] + view.dist * Math.sin(view.yaw) * cp,
    view.target[1] + view.dist * Math.cos(view.yaw) * cp,
    view.target[2] + view.dist * sp,
  ];
  mvp = multiply(proj, lookAt(eye, view.target, [0, 0, 1]));
}
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  gl.viewport(0, 0, canvas.width, canvas.height);
}
window.addEventListener("resize", resize);

/* ---------- pointer interaction ---------- */
const pointers = new Map();
let lastPinch = 0, dragged = false;
/* pointer events give viewport coords; projected nodes are canvas-relative */
const toLocal = (e) => {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
};

canvas.addEventListener("pointerdown", (e) => {
  try { canvas.setPointerCapture(e.pointerId); } catch {}
  const l = toLocal(e);
  pointers.set(e.pointerId, { x: l.x, y: l.y, pan: e.shiftKey || e.button === 1 });
  dragged = false;
});
canvas.addEventListener("pointermove", (e) => {
  const l = toLocal(e);
  const p = pointers.get(e.pointerId);
  if (!p) {
    hoverId = nearestNode(l.x, l.y);
    canvas.style.cursor = hoverId ? "pointer" : "grab";
    refreshNodeColors();
    if (hoverId) {
      showTip(l.x + 16, l.y - 30, REGIONS[hoverId].abbrev + " · " + REGIONS[hoverId].name);
    } else hideTip();
    return;
  }
  const dx = l.x - p.x, dy = l.y - p.y;
  p.x = l.x; p.y = l.y;
  if (pointers.size === 1) {
    if (Math.abs(dx) + Math.abs(dy) > 2) dragged = true;
    if (p.pan || panMode) {
      const k = goal.dist * 0.0016;
      const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
      const fwd = norm3([-Math.sin(view.yaw) * cp, -Math.cos(view.yaw) * cp, -sp]);
      const right = norm3(cross3(fwd, [0, 0, 1]));
      const up = cross3(right, fwd);
      for (let i = 0; i < 3; i++) goal.target[i] += -right[i] * dx * k + up[i] * dy * k;
    } else {
      goal.yaw -= dx * 0.0052;
      goal.pitch = Math.max(-1.35, Math.min(1.45, goal.pitch + dy * 0.0042));
    }
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (lastPinch) goal.dist = Math.max(goal.minDist, Math.min(goal.maxDist, goal.dist * (lastPinch / d)));
    lastPinch = d;
    dragged = true;
  }
});
function endPointer(e) {
  const wasSingle = pointers.size === 1;
  const l = toLocal(e);
  pointers.delete(e.pointerId);
  if (pointers.size < 2) lastPinch = 0;
  if (wasSingle && !dragged) {
    const id = nearestNode(l.x, l.y);
    if (id) select(id); else deselect();
  }
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", endPointer);
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  goal.dist = Math.max(goal.minDist, Math.min(goal.maxDist, goal.dist * (1 + e.deltaY * 0.0011)));
}, { passive: false });

function nearestNode(x, y) {
  if (!window.__nodeScreen) return null;
  let best = null, bestD = 34;
  for (const n of window.__nodeScreen) {
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) { bestD = d; best = n.id; }
  }
  return best;
}
function project(p) {
  const m = mvp;
  const cx = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12];
  const cy = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13];
  const cw = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
  return [(cx / cw * 0.5 + 0.5) * canvas.clientWidth, (1 - (cy / cw * 0.5 + 0.5)) * canvas.clientHeight];
}

/* ---------- selection UI ---------- */
function select(id) {
  selectedId = id;
  const r = REGIONS[id];
  info.hidden = false;
  document.getElementById("info-abbrev").textContent = r.abbrev;
  document.getElementById("info-name").textContent = r.name;
  document.getElementById("info-area").textContent = r.area;
  document.getElementById("info-fn").textContent = r.fn;
  document.getElementById("info-networks").innerHTML =
    "networks: " + r.networks.map((n) => `<b style="color:${NETWORK_COLORS[n]}">${n}</b>`).join(", ");
  refreshNodeColors();
}
function deselect() {
  selectedId = null;
  info.hidden = true;
  refreshNodeColors();
}
document.getElementById("info-close").addEventListener("click", deselect);

/* ---------- render loop ---------- */
let lastInteraction = 0;
["pointerdown", "pointermove", "wheel"].forEach((ev) =>
  canvas.addEventListener(ev, () => { lastInteraction = performance.now(); }, { passive: true }));
function frame() {
  stepCamera();
  if (performance.now() - lastInteraction > 2500 && pointers.size === 0 && !panMode) view.yaw += 0.0008;
  resize();
  updateMatrix();
  drawGizmo();
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(prog);
  gl.uniformMatrix4fv(loc.uMVP, false, new Float32Array(mvp));
  gl.uniform1f(loc.uPR, Math.min(2, window.devicePixelRatio || 1));
  gl.uniform1f(loc.uTime, performance.now() / 1000);

  const bind = (o) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, o.buffer);
    gl.enableVertexAttribArray(loc.aPos);
    gl.enableVertexAttribArray(loc.aColor);
    gl.enableVertexAttribArray(loc.aSize);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(loc.aColor, 4, gl.FLOAT, false, 32, 12);
    gl.vertexAttribPointer(loc.aSize, 1, gl.FLOAT, false, 28, 28);
  };
  for (const o of objects) {
    if (o === nodeObject || o === haloObject) continue;
    bind(o);
    gl.drawArrays(o.mode, 0, o.count);
  }
  if (nodeObject) {
    window.__nodeScreen = Object.keys(REGIONS).map((id) => {
      const [x, y] = project(REGIONS[id].coords);
      return { id, x, y };
    });
    bind(haloObject);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);           // additive bloom for halos
    gl.drawArrays(gl.POINTS, 0, haloObject.count);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    bind(nodeObject);
    gl.drawArrays(gl.POINTS, 0, nodeObject.count);
  }
  requestAnimationFrame(frame);
}

/* ---------- orientation gizmo (2D overlay) ---------- */
const gz = document.getElementById("gizmo");
const gtx = gz ? gz.getContext("2d") : null;
const AXES = [
  { v: [1, 0, 0], c: "#E56B4E", l: "X" },
  { v: [0, 1, 0], c: "#7ED0A5", l: "Y" },
  { v: [0, 0, 1], c: "#5FB4E5", l: "Z" },
];
function drawGizmo() {
  if (!gtx) return;
  const w = gz.width, h = gz.height, cx = w / 2, cy = h / 2, R = w * 0.31;
  gtx.clearRect(0, 0, w, h);
  gtx.beginPath(); gtx.arc(w/2, h/2, w*0.42, 0, 7);
  gtx.fillStyle = "rgba(16,16,20,.5)"; gtx.fill();
  const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
  const sy = Math.sin(view.yaw), cyw = Math.cos(view.yaw);
  const fwd = norm3([-sy * cp, -cyw * cp, -sp]);
  const right = norm3(cross3([0, 0, 1], fwd));
  const up = cross3(fwd, right);
  for (const ax of AXES) {
    const ex = dot3(ax.v, right), ey = dot3(ax.v, up);
    gtx.strokeStyle = ax.c; gtx.lineWidth = 1.6; gtx.globalAlpha = 0.9;
    gtx.beginPath(); gtx.moveTo(cx, cy); gtx.lineTo(cx + ex * R, cy - ey * R); gtx.stroke();
    gtx.beginPath(); gtx.arc(cx + ex * R, cy - ey * R, 5.5, 0, 7); gtx.fillStyle = ax.c; gtx.fill();
    gtx.fillStyle = "#101014"; gtx.font = "600 8px sans-serif"; gtx.textAlign = "center"; gtx.textBaseline = "middle";
    gtx.fillText(ax.l, cx + ex * R, cy - ey * R);
  }
  gtx.globalAlpha = 1;
}
let gDrag = null;
gz.addEventListener("pointerdown", (e) => {
  gDrag = { x: e.clientX, y: e.clientY };
  try { gz.setPointerCapture(e.pointerId); } catch {}
});
gz.addEventListener("pointermove", (e) => {
  if (!gDrag) return;
  goal.yaw -= (e.clientX - gDrag.x) * 0.012;
  goal.pitch = Math.max(-1.45, Math.min(1.5, goal.pitch + (e.clientY - gDrag.y) * 0.008));
  gDrag = { x: e.clientX, y: e.clientY };
});
gz.addEventListener("pointerup", () => { gDrag = null; });

/* ---------- hover label ---------- */
const tip = document.createElement("div");
tip.className = "node-tip";
tip.hidden = true;
document.querySelector(".brain-stage-wrap").append(tip);
function updateTip() {
  if (!hoverId || window.innerWidth < 700) { tip.hidden = true; return; }
  const r = REGIONS[hoverId];
  const p = window.__nodeScreen.find(n => n.id === hoverId);
  if (!r || !p) { tip.hidden = true; return; }
  const wrap = document.querySelector(".brain-stage-wrap").getBoundingClientRect();
  tip.hidden = false;
  tip.style.left = (p.x + wrap.left - wrapLeftCache) + "px";
  tip.style.top = (p.y + wrap.top - wrapTopCache) + "px";
  tip.textContent = r.abbrev + " · " + r.name;
}
let wrapLeftCache = 0, wrapTopCache = 0;
function updateTipPos(x, y) {
  const wrap = document.querySelector(".brain-stage-wrap").getBoundingClientRect();
  tip.hidden = false;
  tip.style.left = (x - wrap.left + 14) + "px";
  tip.style.top = (y - wrap.top - 10) + "px";
  tip.textContent = hoverId ? (REGIONS[hoverId].abbrev + " · " + REGIONS[hoverId].name) : "";
}

/* ---------- boot ---------- */
async function main() {
  const data = await (await fetch("/assets/brain/regions.json")).json();
  REGIONS = data.regions;
  buildNodes();

  const chips = document.getElementById("network-chips");
  const note = document.getElementById("picker-note");
  for (const [key, n] of Object.entries(data.networks)) {
    const li = document.createElement("li");
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "region-chip";
    chip.innerHTML = `<span class="dot" style="background:${NETWORK_COLORS[key]}"></span>${n.name}`;
    chip.addEventListener("click", () => {
      const wasActive = chip.classList.contains("active");
      chips.querySelectorAll(".region-chip").forEach((c) => c.classList.remove("active"));
      activeNetwork = wasActive ? null : key;
      if (wasActive) { note.textContent = ""; buildEdges(null); }
      else {
        chip.classList.add("active");
        note.innerHTML = `<strong>${n.name}.</strong> ${n.fn}`;
        buildEdges(key);
      }
      refreshNodeColors();
    });
    li.append(chip);
    chips.append(li);
  }

  const preset = new URLSearchParams(location.search).get("region");
  if (preset && REGIONS[preset]) {
    select(preset);
    view.target = REGIONS[preset].coords.map((v) => v * 0.4);
    view.dist = 2.5;
  }
  resize();
  refreshNodeColors();
  wireViewControls();
  requestAnimationFrame(frame);
}
main();

/* ---------- axis snap + zoom + reset + pan ---------- */
let panMode = false;
function stepCamera() {
  const k = 0.18;
  view.yaw += (goal.yaw - view.yaw) * k;
  view.pitch += (goal.pitch - view.pitch) * k;
  view.dist += (goal.dist - view.dist) * k;
  for (let i = 0; i < 3; i++) view.target[i] += (goal.target[i] - view.target[i]) * k;
}
function wireViewControls() {
  document.querySelectorAll("[data-view]").forEach((b) => {
    b.addEventListener("click", () => {
      const v = b.dataset.view;
      if (v === "xy") { goal.pitch = 1.5; }
      if (v === "yz") { goal.yaw = Math.PI / 2; goal.pitch = 0; }
      if (v === "xz") { goal.yaw = 0; goal.pitch = 0; }
    });
  });
  const z = document.getElementById("zoom");
  if (z) {
    z.value = String(goal.dist);
    z.addEventListener("input", () => { goal.dist = Number(z.value); });
    setInterval(() => { z.value = String(Math.round(view.dist * 100) / 100); }, 400);
  }
  const pb = document.getElementById("pan-toggle");
  if (pb) pb.addEventListener("click", () => {
    panMode = !panMode;
    pb.setAttribute("aria-pressed", String(panMode));
    pb.classList.toggle("on", panMode);
  });
  const rb = document.getElementById("reset-view");
  if (rb) rb.addEventListener("click", () => {
    Object.assign(goal, { yaw: 1.15, pitch: 0.32, dist: 3.1, target: [0, 0, 0] });
    panMode = false;
    const pbt = document.getElementById("pan-toggle");
    if (pbt) { pbt.setAttribute("aria-pressed", "false"); pbt.classList.remove("on"); }
  });
}
