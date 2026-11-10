#!/usr/bin/env python3
"""gen-brain-volume-proofs.py — the visual acceptance evidence for the voxel
brain of record (report 101).

Renders, from the FILES ON DISK (public/assets/brain/volume/volume.json,
labels-u8.lo.bin, parcel-colors.json) and nothing else:

  reports/brain-volume-shots/101-1-axial-label-map.png
      3 axial slices of the new label volume, every region a different parcel
      colour, region boundaries drawn as hairlines.
  reports/brain-volume-shots/101-2-new-structures-3d.png
      the 13 regions that had NO volume before (11 voxelized from brain.glb
      meshes + the two that turned out to be really segmented: cc-m, och-m),
      each as its own marching-cubes solid.
  reports/brain-volume-shots/101-3-placement-check.png
      the same structures drawn ON the volume so the anatomical placement can
      be checked (midbrain level for red nucleus / substantia nigra, cerebellar
      level for the dentate).

Run: corpus/.venv/bin/python scripts/gen-brain-volume-proofs.py
"""
from __future__ import annotations

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import ListedColormap
from scipy import ndimage
from skimage import measure

ROOT = Path(__file__).resolve().parent.parent
VOL = ROOT / "public" / "assets" / "brain" / "volume"
OUT = ROOT / "reports" / "brain-volume-shots"
DATA = ROOT / "public" / "assets" / "brain" / "data"

NEW = [
    ("rn-l", "Red nucleus L"), ("rn-r", "Red nucleus R"),
    ("sn-l", "Substantia nigra L"), ("sn-r", "Substantia nigra R"),
    ("dt-l", "Dentate nucleus L"), ("dt-r", "Dentate nucleus R"),
    ("fx-m", "Fornix"), ("mb-l", "Mammillary body L"),
    ("ob-l", "Olfactory bulb & tract L"), ("och-m", "Optic chiasm"),
    ("pit-m", "Pituitary"), ("ep-m", "Pineal"),
    ("cc-m", "Corpus callosum"),
]

meta = json.loads((VOL / "volume.json").read_text())
regions = meta["regions"]
dims = tuple(meta["dims"])
vol = np.fromfile(VOL / "labels-u8.lo.bin", dtype=np.uint8).reshape(dims)
colours = json.loads((VOL / "parcel-colors.json").read_text())["labels"]
regions_doc = {r["id"]: r for r in json.loads((DATA / "regions.json").read_text())["regions"]}

# dense id -> rgb
rgb = np.zeros((256, 3), dtype=np.float32)
for e in meta["lut"]:
    hexs = colours.get(str(e["id"]), {}).get("hex", e["color"])
    rgb[e["id"]] = [int(hexs[i : i + 2], 16) / 255 for i in (1, 3, 5)]


def slices_from_volume(ids: np.ndarray) -> np.ndarray:
    return rgb[ids]


def boundary_mask(sl: np.ndarray) -> np.ndarray:
    """hairline where the dense label changes in-plane"""
    b = np.zeros(sl.shape, dtype=bool)
    b[:-1, :] |= sl[:-1, :] != sl[1:, :]
    b[:, :-1] |= sl[:, :-1] != sl[:, 1:]
    return b


# ── figure 1: axial label map with region boundaries ─────────────────────────
cen = np.array([(meta["bboxVox"][i][0] + meta["bboxVox"][i][1]) / 2 for i in range(3)])
planes = [(int(cen[2]) + 30, "z = +30 mm  (thalamus / basal ganglia)"),
          (int(cen[2]), "z = 0 mm  (motor strip / insula)"),
          (int(cen[2]) - 42, "z = -42 mm  (cerebellum / brainstem)")]
fig, axes = plt.subplots(1, 3, figsize=(19.5, 6.6), facecolor="#101010")
for ax, (z, title) in zip(axes, planes):
    sl = vol[:, :, z].T                      # rows = y (anterior up), cols = x
    img = slices_from_volume(sl)
    img[boundary_mask(sl)] = np.array([0.05, 0.05, 0.05])
    ax.imshow(img, origin="lower", interpolation="nearest")
    n = len(np.unique(sl)) - 1
    ax.set_title(f"{title}\n{n} distinct labels in this slice", color="#eee", fontsize=11)
    ax.set_xlabel("RAS x  (left  →  right)  mm", color="#999", fontsize=8)
    ax.set_ylabel("RAS y  (posterior → anterior)  mm", color="#999", fontsize=8)
    ax.tick_params(colors="#777", labelsize=7)
    for sp in ax.spines.values():
        sp.set_color("#444")
fig.suptitle("Voxel brain of record — axial label map, region boundaries as hairlines "
             f"({len(meta['lut'])} labels, {sum(1 for r in regions if regions[r]['voxels'] > 0)}/120 regions with voxels)",
             color="#fff", fontsize=12)
fig.tight_layout(rect=(0, 0, 1, 0.94))
fig.savefig(OUT / "101-1-axial-label-map.png", dpi=130, facecolor="#101010")
plt.close(fig)
print("wrote 101-1-axial-label-map.png")

# ── figure 2: every newly-voxelized structure as a 3D solid ──────────────────
methods = {m["rid"]: m.get("method", "") for m in meta.get("meshRegions", [])}
fig = plt.figure(figsize=(19.5, 15.5), facecolor="#0d0d0d")
fig.suptitle("Regions that had NO volume before — 13 of the 15 now real voxel solids\n"
             "(11 solid-voxelized from brain.glb meshes; cc-m and och-m turned out to be "
             "segmented in the source volume after all; cl-l / cl-r have no source at all)",
             color="#fff", fontsize=13)
for i, (rid, label) in enumerate(NEW):
    ax = fig.add_subplot(4, 4, i + 1, projection="3d")
    ax.set_axis_off()
    ax.patch.set_alpha(0.0)
    e = regions[rid]
    ids = e["ids"]
    m = np.isin(vol, ids) if ids else np.zeros(dims, bool)
    hexs = colours.get(str(ids[0]), {}).get("hex", "#cccccc") if ids else "#555"
    col = [int(hexs[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    if m.any():
        pts = np.argwhere(m)
        lo = np.maximum(pts.min(0) - 2, 0)
        hi = np.minimum(pts.max(0) + 3, np.array(dims))
        sub = m[lo[0]:hi[0], lo[1]:hi[1], lo[2]:hi[2]]
        field = ndimage.gaussian_filter(sub.astype(np.float32), 0.6)
        try:
            v, f, _, _ = measure.marching_cubes(field, 0.5)
            ax.plot_trisurf(v[:, 0], v[:, 1], v[:, 2], triangles=f, color=col,
                            linewidth=0.05, edgecolor=(0, 0, 0, 0.18), antialiased=True,
                            shade=True)
            ax.set_box_aspect(sub.shape)
            ax.view_init(elev=22, azim=-62)
        except Exception:
            ax.text2D(0.5, 0.5, "no surface", color="#c66", ha="center")
    how = methods.get(rid, "")
    how = "shell+close+fill (open mesh)" if "shell" in how else ("ray-parity" if how else "")
    ax.text2D(0.5, 0.055, how, transform=ax.transAxes, color="#8a8a8a",
              fontsize=6.6, ha="center")
    ax.set_title(f"{label}\n{rid} · {e['voxels']:,} voxels · centroid RAS {e['centroid']}",
                 color="#ddd", fontsize=8.5, pad=0)
for j, (rid, why) in enumerate([
        ("cl-l", "NO SOURCE:\nno claustrum label in the volume,\nno claustrum mesh in brain.glb;\nthe Insula_L mesh is the insula\n(and degenerate: 9 verts / 8 tris)"),
        ("cl-r", "NO SOURCE:\nno claustrum label in the volume,\nno claustrum mesh in brain.glb;\nthe Insula_R mesh is the insula"),
        ("sma-m", "NO VOLUMETRIC SOURCE:\nthe only audited key is the medial wall;\nrequirement 1c forbids binding\nmedial wall to a cortical region")]):
    ax = fig.add_subplot(4, 4, 14 + j)
    ax.set_axis_off()
    ax.set_facecolor("#0d0d0d")
    ax.text(0.02, 0.78, f"{rid} — not voxelized", color="#C1665E", fontsize=10, weight="bold",
            transform=ax.transAxes)
    ax.text(0.02, 0.42, why, color="#bbb", fontsize=8.2, transform=ax.transAxes, va="top")
fig.tight_layout(rect=(0, 0, 1, 0.945))
fig.savefig(OUT / "101-2-new-structures-3d.png", dpi=115, facecolor="#0d0d0d")
plt.close(fig)
print("wrote 101-2-new-structures-3d.png")

# ── figure 3: placement check — the new structures ON the volume ─────────────
def show_overlay(z0: int, z1: int, rids: list[str], title: str, fname: str):
    """max-projection of a z slab, so every structure in the slab is shown at its
    true left-right / anterior-posterior position."""
    slab = vol[:, :, z0:z1 + 1]
    sl = vol[:, :, (z0 + z1) // 2].T                  # tissue context
    base = np.zeros((*sl.shape, 3), dtype=np.float32) + 0.10
    lab = slices_from_volume(sl)
    base[sl > 0] = lab[sl > 0] * 0.26
    vis = []
    for rid in rids:
        ids = regions[rid]["ids"]
        if not ids:
            continue
        proj = np.isin(slab, ids).any(axis=2).T
        if not proj.any():
            continue
        hexs = colours.get(str(ids[0]), {}).get("hex", "#ffffff")
        col = np.array([int(hexs[i : i + 2], 16) / 255 for i in (1, 3, 5)])
        base[proj] = np.clip(col * 1.18, 0, 1)
        p = np.argwhere(np.isin(vol, ids)).mean(0)
        vis.append((rid, regions[rid]["voxels"], p[0], p[1]))
    if not vis:
        print(f"  (no structure of {rids} in slab {z0}-{z1})")
        return
    xs = [v[2] for v in vis]; ys = [v[3] for v in vis]
    m = 36
    x0, x1 = max(0, int(min(xs)) - m), min(dims[0], int(max(xs)) + m)
    y0, y1 = max(0, int(min(ys)) - m), min(dims[1], int(max(ys)) + m)
    fig = plt.figure(figsize=(13.2, 9.0), facecolor="#0d0d0d")
    ax = fig.add_axes((0.055, 0.075, 0.66, 0.84))
    ax.set_facecolor("#0d0d0d")
    ax.imshow(np.clip(base, 0, 1), origin="lower", interpolation="nearest")
    ax.set_xlim(x0, x1); ax.set_ylim(y0, y1)
    order = sorted(vis, key=lambda v: (v[0].split("-")[0], v[0]))
    for k, (rid, n, cx, cy) in enumerate(order, start=1):
        ax.text(cx, cy, str(k), color="#101010", fontsize=8.5, weight="bold",
                ha="center", va="center", zorder=6,
                bbox=dict(boxstyle="circle,pad=0.18", fc="#ffffff", ec="none", alpha=0.92))
    ax.set_title(title, color="#eee", fontsize=10.5)
    ax.set_xlabel(f"volume x = RAS x + 127 mm  ·  max-projection of axial slabs z = {z0}..{z1} "
                  f"(RAS z {z0 - 127:+d}..{z1 - 127:+d} mm)", color="#888", fontsize=7.5)
    ax.set_ylabel("volume y = RAS y + 128 mm", color="#888", fontsize=7.5)
    ax.tick_params(colors="#777", labelsize=7)
    for sp in ax.spines.values():
        sp.set_color("#333")
    # numbered legend on the right — no crossing leader lines
    fig.text(0.715, 0.90, "regions shown (RAS mm centroid)", color="#eee", fontsize=9)
    for k, (rid, n, cx, cy) in enumerate(order, start=1):
        c = regions[rid]["centroid"]
        ras = (c[0] - 127, c[1] - 128, c[2] - 127)
        fig.text(0.715, 0.858 - 0.043 * (k - 1),
                 f"{k}. {rid:6s} {n:5,d}v  RAS {ras[0]:+.1f} {ras[1]:+.1f} {ras[2]:+.1f}",
                 color="#dcdcdc", fontsize=8.0, family="monospace")
    fig.savefig(OUT / fname, dpi=125, facecolor="#0d0d0d")
    plt.close(fig)
    print("wrote", fname)


show_overlay(102, 134, ["rn-l", "rn-r", "sn-l", "sn-r", "mb-l", "och-m", "ep-m"],
             "Midbrain level — red nucleus, substantia nigra, mammillary body, optic chiasm, pineal\n"
             "drawn ON the label volume (dim parcellation behind)", "101-3a-placement-midbrain.png")
show_overlay(76, 92, ["dt-l", "dt-r"], "Cerebellar level - dentate nucleus inside the cerebellar hemispheres\n"
             "(the cerebellar cortex is the tan ribbon; the dentate is the nucleus buried inside it)",
             "101-3b-placement-dentate.png")
show_overlay(96, 158, ["fx-m", "cc-m", "pit-m", "ep-m"],
             "Callosal / diencephalic level - the fornix arch, the corpus callosum, the pituitary and the pineal",
             "101-3c-placement-midline.png")
# ── figure 4: the 117 region GLBs in three orthographic sections ─────────────
# Orthographic point sections cut straight out of the GLB files (not the voxel
# grid): if regions-index.json's frame is right, three slabs through the mesh
# set have to look like a brain with every parcel in its place.
import struct as _struct

IDX = json.loads((VOL / "regions-index.json").read_text())


def load_glb(path: Path):
    b = path.read_bytes()
    clen, _ = _struct.unpack("<II", b[12:20])
    js = json.loads(b[20:20 + clen])
    boff = 20 + clen + 8
    prim = js["meshes"][0]["primitives"][0]
    a = js["accessors"][prim["attributes"]["POSITION"]]
    bv = js["bufferViews"][a["bufferView"]]
    pos = np.frombuffer(b, dtype="<f4", count=a["count"] * 3,
                        offset=boff + bv["byteOffset"]).reshape(-1, 3)
    return pos.astype(np.float64)


P, C = [], []
for rid, e in IDX["regions"].items():
    P.append(load_glb(VOL / e["glb"]))
    hexs = e["color"]
    C.append(np.tile([int(hexs[i : i + 2], 16) / 255 for i in (1, 3, 5)],
                     (len(P[-1]), 1)))
P = np.vstack(P)
C = np.vstack(C)
print(f"loaded {len(IDX['regions'])} GLBs, {len(P):,} vertices")

sections = [
    ("axial  (cut at scene Y = 0 mm)", 1, 0.0,
     lambda s: s[:, 0], lambda s: -s[:, 2], "scene X (L→R)  mm/90", "anterior ↑  (scene −Z)"),
    ("coronal  (cut at scene Z = −10 mm)", 2, -0.111,
     lambda s: s[:, 0], lambda s: s[:, 1], "scene X (L→R)  mm/90", "superior ↑  (scene Y)"),
    ("sagittal  (cut at scene X = −30 mm, left)", 0, -0.333,
     lambda s: -s[:, 2], lambda s: s[:, 1], "anterior ←  (scene −Z)", "superior ↑  (scene Y)"),
]
fig, axes = plt.subplots(1, 3, figsize=(19.5, 7.6), facecolor="#0d0d0d")
for ax, (ttl, axis, value, fx, fy, xl, yl) in zip(axes, sections):
    sel = np.abs(P[:, axis] - value) < 0.012
    ax.set_facecolor("#0d0d0d")
    ax.scatter(fx(P[sel]), fy(P[sel]), c=C[sel], s=4.2, linewidths=0, alpha=0.95)
    ax.set_title(f"{ttl}\n{int(sel.sum()):,} GLB vertices within ±1.1 mm of the plane",
                 color="#eee", fontsize=10)
    ax.set_aspect("equal")
    ax.tick_params(colors="#777", labelsize=7)
    for sp in ax.spines.values():
        sp.set_color("#333")
    ax.set_xlabel(xl, color="#888", fontsize=8)
    ax.set_ylabel(yl, color="#888", fontsize=8)
fig.suptitle("Per-region solid meshes in the volume-scene frame — three orthographic sections cut straight out of the "
             f"{len(IDX['regions'])} GLB files ({IDX['totals']['tris']:,} tris, {IDX['totals']['bytes'] / 1e6:.2f} MB)",
             color="#fff", fontsize=12)
fig.tight_layout(rect=(0, 0, 1, 0.92))
fig.savefig(OUT / "101-4-region-glb-sections.png", dpi=140, facecolor="#0d0d0d")
plt.close(fig)
print("wrote 101-4-region-glb-sections.png")

print("done ->", OUT)