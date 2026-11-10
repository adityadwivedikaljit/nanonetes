#!/usr/bin/env python3
"""gen-volume-centroids.py — per-region anchors ON the voxel volume.

The atlas used to place its region markers at `pos` from regions.json — a
coordinate space baked for the old surface model (mm/90). The volume stage
is built from labels-u8.lo.bin instead, so those markers floated in empty
space around the brain. This script derives the anchor from the volume
itself, in the volume's own voxel coordinates:

  centroid  — mean voxel of every label mapped to that regionId
  out       — the farthest voxel of the region along the brain-centre ray
              (a surface point, so the marker is visible on the rendered
              surface instead of buried inside the opaque volume)

The engine maps a voxel to world with the same swizzle the shader uses:
  world = ((x-cx)*s, (z-cz)*s, -(y-cy)*s)      s = 1/90, c = bbox centre

Output: public/assets/brain/volume/centroids.json
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
VOL = ROOT / "public" / "assets" / "brain" / "volume"

meta = json.loads((VOL / "volume.json").read_text())
dims = tuple(meta["dims"])
raw = np.fromfile(VOL / "labels-u8.lo.bin", dtype=np.uint8)
assert raw.size == dims[0] * dims[1] * dims[2], raw.size
vol = raw.reshape(dims)  # (x, y, z) = RAS

lut = meta["lut"]
# region -> its own label ids. volume.json's `regions` map is the authoritative
# binding (a label may legitimately belong to more than one region — e.g. the
# a2009s parahippocampal patch backs phg-l, ec-l, un-l and ba28-l — while the
# LUT's single `regionId` is only the primary owner). Fall back to the LUT for
# a volume.json written before that map existed.
region_ids: dict[str, list[int]] = {}
if isinstance(meta.get("regions"), dict):
    region_ids = {rid: list(v.get("ids") or []) for rid, v in meta["regions"].items()}
else:
    for e in lut:
        rid = e.get("regionId")
        if rid:
            region_ids.setdefault(rid, []).append(e["id"])

flat = np.flatnonzero(vol)
ids = vol.ravel()[flat]
xs = (flat >> 16) & 255
ys = (flat >> 8) & 255
zs = flat & 255

sums = {}
counts = {}
for rid in sorted(region_ids):
    lab_ids = np.array(region_ids[rid], dtype=np.int64)
    if lab_ids.size == 0:
        continue
    m = np.isin(ids, lab_ids)
    n = int(m.sum())
    if n == 0:
        continue
    counts[rid] = n
    sums[rid] = np.array([xs[m].mean(), ys[m].mean(), zs[m].mean()])

# brain centre: mean of every labelled voxel
brain_c = np.array([xs.mean(), ys.mean(), zs.mean()])

bbox = meta["bboxVox"]
cx = (bbox[0][0] + bbox[0][1]) / 2.0
cy = (bbox[1][0] + bbox[1][1]) / 2.0
cz = (bbox[2][0] + bbox[2][1]) / 2.0

out: dict[str, dict[str, object]] = {}
for rid, c in sums.items():
    d = c - brain_c
    norm = float(np.linalg.norm(d)) or 1.0
    d = d / norm
    # walk outward from the centroid until we leave the labelled tissue
    p = c.copy()
    far = None
    for step in range(1, 160):
        q = c + d * step
        ix, iy, iz = (int(round(q[0])), int(round(q[1])), int(round(q[2])))
        if not (0 <= ix < dims[0] and 0 <= iy < dims[1] and 0 <= iz < dims[2]):
            break
        if vol[ix, iy, iz] == 0:
            far = q
            break
    if far is None:
        far = c
    out[rid] = {
        "vox": [round(float(c[0]), 2), round(float(c[1]), 2), round(float(c[2]), 2)],
        "out": [round(float(far[0]), 2), round(float(far[1]), 2), round(float(far[2]), 2)],
        "count": counts[rid],
    }

doc = {
    "generated": "gen-volume-centroids.py from labels-u8.lo.bin",
    "dims": list(dims),
    "centerVox": [cx, cy, cz],
    "brainCenterVox": [round(float(v), 2) for v in brain_c],
    "regions": out,
}
(VOL / "centroids.json").write_text(json.dumps(doc, indent=1) + "\n")
print(f"centroids: {len(out)} regions -> {VOL / 'centroids.json'}")
