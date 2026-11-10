// scripts/decode-brain-glb-meshes.mjs — decode the meshopt-compressed meshes of
// public/assets/brain/models/brain.glb into plain float32 vertex + uint32 index
// buffers, with each node's translation+scale applied (the glTF "scene" frame).
//
// WHY THIS EXISTS: brain.glb uses EXT_meshopt_compression + KHR_mesh_quantization
// (both in extensionsRequired), so its accessor bufferViews are stubs and the
// vertex data cannot be read with nibabel/numpy/pygltflib. The repo already
// vendors the reference decoder (meshoptimizer 1.1 wasm, three.js addon) — this
// script drives it from Deno so the Python volume pipeline can voxelize the
// structures that exist ONLY as meshes (red nucleus, substantia nigra, dentate,
// pituitary, pineal, mammillary bodies, olfactory system, optic chiasm, fornix,
// corpus callosum, ...).
//
// Usage:
//   deno run --allow-read --allow-write scripts/decode-brain-glb-meshes.mjs \
//       [--glb public/assets/brain/models/brain.glb] [--out /tmp/nanonetes-glb-meshes]
//
// Writes: <out>/<NodeName>.bin  (u32 nverts, u32 ntris, f32 xyz*nverts, u32 idx*3*ntris)
//         <out>/index.json
import { MeshoptDecoder } from "../public/assets/brain/vendor/three/addons/libs/meshopt_decoder.module.js";

function arg(name, dflt) {
  const i = Deno.args.indexOf(name);
  return i >= 0 ? Deno.args[i + 1] : dflt;
}

const GLB = arg("--glb", "public/assets/brain/models/brain.glb");
const OUT = arg("--out", "/tmp/nanonetes-glb-meshes");
const SKIP = new Set((arg("--skip", "") || "").split(",").map((s) => s.trim()).filter(Boolean));

const buf = await Deno.readFile(GLB);
const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
if (dv.getUint32(0, true) !== 0x46546c67) throw new Error("not a GLB");
const total = dv.getUint32(8, true);

let json = null, bin = null;
for (let off = 12; off < total;) {
  const clen = dv.getUint32(off, true);
  const ctype = dv.getUint32(off + 4, true);
  const chunk = new Uint8Array(buf.buffer, buf.byteOffset + off + 8, clen);
  if (ctype === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(chunk));
  else if (ctype === 0x004e4942) bin = chunk;
  off += 8 + clen;
}
if (!json || !bin) throw new Error("GLB missing JSON or BIN chunk");

await MeshoptDecoder.ready;

const COMP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const NCOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

function scalar(view, T, o) {
  return T === Int16Array ? view.getInt16(o, true)
    : T === Uint16Array ? view.getUint16(o, true)
    : T === Int8Array ? view.getInt8(o)
    : T === Uint8Array ? view.getUint8(o)
    : T === Uint32Array ? view.getUint32(o, true)
    : view.getFloat32(o, true);
}

// glTF-Transform shares one bufferView between many meshes (e.g. every
// non-cortex index buffer lives in bufferView 3), and EXT_meshopt_compression
// describes the WHOLE decoded bufferView — not the accessor. So decode the
// bufferView once (cached) and slice each accessor out of it.
const bvCache = new Map();
function decodedBufferView(bvi) {
  if (bvCache.has(bvi)) return bvCache.get(bvi);
  const bv = json.bufferViews[bvi];
  const ext = bv.extensions && bv.extensions.EXT_meshopt_compression;
  let out;
  if (ext) {
    const src = new Uint8Array(bin.buffer, bin.byteOffset + ext.byteOffset, ext.byteLength);
    out = new Uint8Array(ext.count * ext.byteStride);
    MeshoptDecoder.decodeGltfBuffer(out, ext.count, ext.byteStride, src, ext.mode, ext.filter || "NONE");
    out = { bytes: out, stride: ext.byteStride, base: 0 };
  } else {
    out = { bytes: bin, stride: bv.byteStride || 0, base: bv.byteOffset || 0 };
  }
  bvCache.set(bvi, out);
  return out;
}

// read one accessor (meshopt-compressed or plain) -> typed array
function readAccessor(ai) {
  const acc = json.accessors[ai];
  const bv = json.bufferViews[acc.bufferView];
  const T = COMP[acc.componentType];
  const n = NCOMP[acc.type];
  const count = acc.count;
  const e = T.BYTES_PER_ELEMENT;
  const dv0 = decodedBufferView(acc.bufferView);
  const stride = dv0.stride || n * e;
  const view = new DataView(dv0.bytes.buffer, dv0.bytes.byteOffset, dv0.bytes.byteLength);
  const start = dv0.base + (acc.byteOffset || 0);
  const out = new T(count * n);
  if (stride === n * e && start % e === 0) {
    // fast path: contiguous
    const direct = new T(view.buffer, view.byteOffset + start, count * n);
    out.set(direct);
    return out;
  }
  for (let i = 0; i < count; i++) {
    for (let a = 0; a < n; a++) out[i * n + a] = scalar(view, T, start + i * stride + a * e);
  }
  return out;
}

await Deno.mkdir(OUT, { recursive: true });
const index = {};
let nbytes = 0;
for (let ni = 0; ni < json.nodes.length; ni++) {
  const node = json.nodes[ni];
  if (node.mesh === undefined || node.mesh === null) continue;
  const nodeName = node.name || json.meshes[node.mesh].name || `mesh${ni}`;
  if (SKIP.has(nodeName)) continue;
  const mesh = json.meshes[node.mesh];
  const prim = mesh.primitives[0];
  const pos = readAccessor(prim.attributes.POSITION);
  const nverts = pos.length / 3;
  let idx = new Uint32Array(0), ntris = 0;
  if (prim.indices !== undefined) {
    const raw = readAccessor(prim.indices);
    ntris = raw.length / 3;
    idx = raw instanceof Uint32Array ? raw : Uint32Array.from(raw);
  }
  const tr = node.translation || [0, 0, 0];
  const sc = node.scale || [1, 1, 1];
  const verts = new Float32Array(nverts * 3);
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < nverts; i++) {
    for (let a = 0; a < 3; a++) {
      const v = pos[i * 3 + a] * sc[a] + tr[a];
      verts[i * 3 + a] = v;
      if (v < lo[a]) lo[a] = v;
      if (v > hi[a]) hi[a] = v;
    }
  }
  const head = new Uint32Array([nverts, ntris]);
  const name = node.name || mesh.name || `mesh${ni}`;
  const path = `${OUT}/${name}.bin`;
  const payload = new Uint8Array(8 + verts.byteLength + idx.byteLength);
  payload.set(new Uint8Array(head.buffer), 0);
  payload.set(new Uint8Array(verts.buffer), 8);
  payload.set(new Uint8Array(idx.buffer), 8 + verts.byteLength);
  await Deno.writeFile(path, payload);
  nbytes += payload.byteLength;
  index[name] = { file: `${name}.bin`, nverts, ntris, bbox: [lo, hi] };
  console.log(`${name.padEnd(18)} verts=${String(nverts).padStart(6)} tris=${String(ntris).padStart(6)} bbox ${lo.map((x) => x.toFixed(3))} .. ${hi.map((x) => x.toFixed(3))}`);
}
await Deno.writeFile(`${OUT}/index.json`, new TextEncoder().encode(JSON.stringify({ glb: GLB, meshes: index }, null, 1)));
console.log(`\ndecoded ${Object.keys(index).length} meshes, ${(nbytes / 1024).toFixed(1)} KB -> ${OUT}`);
