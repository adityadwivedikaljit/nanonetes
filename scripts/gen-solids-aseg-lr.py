#!/usr/bin/env python3
"""gen-solids-aseg-lr.py — UNILATERAL subcortical solids with verified names.

The old gen-solids-all.py LUT mapped both hemispheres of every aseg structure
to ONE key (18+41 both -> aseg-amygdala), so later writes overwrote earlier
ones and some names were suspect. This script regenerates every aseg label as
aseg-<name>-l / aseg-<name>-r (midline without suffix), with the side decided
EMPIRICALLY from the RAS centroid (positive R = right), never from the LUT.

Pipeline per label: crop-to-bbox -> x3 upsample -> Gaussian -> marching cubes
-> affine to RAS -> centered. Writes .bin (nVerts u32, nTris u32, pos f32,
idx u32) + .mesh.json + .solid.json.

Run: corpus/.venv/bin/python scripts/gen-solids-aseg-lr.py
"""
import json
import struct
from pathlib import Path

import nibabel as nib
import numpy as np
from scipy import ndimage
from skimage import measure

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets" / "brain" / "solids"
FS = ROOT / "corpus" / "fsaverage" / "fsaverage"
if not FS.exists():  # the permanent home (2026-10-22, sha256 in the .sha256 sidecar); /tmp copy as legacy fallback
    FS = Path("/tmp/fsavg/fsaverage")

# Canonical FreeSurferColorLUT subcortical ids (names verified against the
# RAS-centroid audit printed by this script on every run).
CANDIDATES = {
    2: "cerebral-white-matter",
    4: "lateral-ventricle",
    5: "inferior-lateral-ventricle",
    7: "cerebellum-white-matter",
    8: "cerebellum-cortex",
    10: "thalamus-proper",
    11: "caudate",
    12: "putamen",
    13: "pallidum",
    14: "third-ventricle",
    15: "fourth-ventricle",
    16: "brain-stem",
    17: "hippocampus",
    18: "amygdala",
    26: "accumbens-area",
    28: "ventral-DC",
    41: "cerebral-white-matter",
    43: "lateral-ventricle",
    44: "inferior-lateral-ventricle",
    46: "cerebellum-white-matter",
    47: "cerebellum-cortex",
    49: "thalamus-proper",
    50: "caudate",
    51: "putamen",
    52: "pallidum",
    53: "hippocampus",
    54: "amygdala",
    58: "accumbens-area",
    60: "ventral-DC",
}

img = nib.load(FS / "mri" / "aparc.a2009s+aseg.mgz")
data = np.asanyarray(img.dataobj)
affine = img.affine
uniq = set(np.unique(data).tolist())

# midline names can only bind to one id each; keep the LARGEST id's mask
# (canonical: 14 third-ventricle, 15 fourth-ventricle, 16 brain-stem).
MIDLINE = {"third-ventricle": 14, "fourth-ventricle": 15, "brain-stem": 16}


def ras_centroid(mask):
    xs, ys, zs = np.where(mask)
    vox = np.stack([xs, ys, zs], 1).astype(np.float64)
    ras = nib.affines.apply_affine(affine, vox)
    return ras.mean(0)


def solid_for(mask):
    # crop to bbox so the x3 upsample works on the structure, not the void
    idx = np.argwhere(mask)
    lo, hi = idx.min(0), idx.max(0) + 1
    sub = mask[lo[0]:hi[0], lo[1]:hi[1], lo[2]:hi[2]]
    zoomed = ndimage.zoom(sub.astype(np.float32), 3, order=1)
    zoomed = ndimage.gaussian_filter(zoomed, 1.2)
    solid = zoomed >= 0.5
    field = ndimage.gaussian_filter(zoomed.astype(np.float32), 0.8)
    verts, faces, normals, _ = measure.marching_cubes(field, level=0.5)
    # map back: verts/3 + bbox offset, then affine to RAS
    vidx = verts / 3.0 + lo.astype(np.float32)
    ras = nib.affines.apply_affine(affine, vidx)
    ras = ras - ras.mean(0)
    return ras.astype(np.float32), faces.astype(np.uint32), int(solid.sum())


def write_one(key, label_id, disp):
    mask = data == label_id
    n = int(mask.sum())
    if n < 30:
        print(f"  {key}: too small ({n} voxels) — skipped", flush=True)
        return False
    pos, fidx, sv = solid_for(mask)
    with open(OUT / f"{key}.bin", "wb") as f:
        f.write(struct.pack("<II", pos.shape[0], fidx.shape[0]))
        f.write(pos.astype("<f4").tobytes())
        f.write(fidx.astype("<u4").tobytes())
    json.dump({"pos": pos.ravel().tolist(), "idx": fidx.ravel().tolist()},
              open(OUT / f"{key}.mesh.json", "w"))
    json.dump({"name": disp, "key": key, "label": int(label_id), "voxels": n,
               "solidVoxels": sv, "vertices": len(pos) // 3, "faces": len(fidx) // 3},
              open(OUT / f"{key}.solid.json", "w"))
    print(f"  {key}: {n} vox -> {fidx.shape[0]} tris", flush=True)
    return True


done = 0
print("AUDIT — id, name, voxels, RAS centroid (R-sign decides side):")
for vid, nm in sorted(CANDIDATES.items()):
    if vid not in uniq:
        print(f"  id {vid} ({nm}): NOT PRESENT in volume")
        continue
    mask = data == vid
    c = ras_centroid(mask)
    print(f"  {vid:>3} {nm:<26} {int(mask.sum()):>8}  R={c[0]:+.1f} A={c[1]:+.1f} S={c[2]:+.1f}")

print("WRITING:")
for vid, nm in sorted(CANDIDATES.items()):
    if vid not in uniq:
        continue
    mask = data == vid
    if int(mask.sum()) < 30:
        continue
    if nm in MIDLINE:
        if vid != MIDLINE[nm]:
            continue  # skip the smaller duplicate id
        if write_one(f"aseg-{nm}", vid, nm):
            done += 1
        continue
    c = ras_centroid(mask)
    side = "r" if c[0] > 0 else "l"
    if write_one(f"aseg-{nm}-{side}", vid, nm):
        done += 1

print(f"UNILATERAL ASEG COMPLETE — {done} solids written")
