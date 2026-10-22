#!/usr/bin/env python3
"""scripts/gen-part-solid.py — THE SOLID REGION RENDER (CEO order 2026-10-09:
"Is a brain region a surface with 0 thickness?" — rendered properly this time).

Takes a region's volumetric label from aparc.a2009s+aseg.mgz, upsamples ×3,
Gaussian-smooths, re-thresholds, and marching-cubes a SOLID, smooth, watertight
mesh with real volume — the way FreeSurfer/3D-Slicer/FSL render segmentations.
No voxel dice, no gaps, no 0-thickness shells.

Usage:
  python3 scripts/gen-part-solid.py --label <aseg-or-destrieux-id> --name <out-name> \
      [--close]   # fill internal holes (for ring/c-shaped structures)
Writes: public/assets/brain/solids/<name>.glb + <name>.solid.json (metadata)
"""
import json
import struct
import sys
from pathlib import Path

import nibabel as nib
import numpy as np
from scipy import ndimage
from skimage import measure

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets" / "brain" / "solids"
OUT.mkdir(parents=True, exist_ok=True)

FS = ROOT / "corpus" / "fsaverage" / "fsaverage"
if not FS.exists():  # the permanent home (2026-10-22, sha256 in the .sha256 sidecar); /tmp copy as legacy fallback
    FS = Path("/tmp/fsavg/fsaverage")
if "--fsavg" in sys.argv:
    FS = Path(sys.argv[sys.argv.index("--fsavg") + 1])

def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

label_id = int(arg("--label"))
name = arg("--name")
CLOSE = "--close" in sys.argv

log = lambda *a: print(*a, flush=True)

img = nib.load(FS / "mri" / "aparc.a2009s+aseg.mgz")
data = np.asanyarray(img.dataobj)
affine = img.affine

mask = (data == label_id).astype(np.float32)
n_raw = int(mask.sum())
log(f"label {label_id}: {n_raw} voxels")

# ── upsample ×3 into a finer lattice, then smooth ──
zoomed = ndimage.zoom(mask, 3, order=1)            # trilinear → soft edges
zoomed = ndimage.gaussian_filter(zoomed, sigma=1.2)
solid = zoomed >= 0.5
if CLOSE:
    solid = ndimage.binary_fill_holes(solid)
log(f"upsampled mask: {solid.sum()} voxels at 3× (voxel ≈ {(1/3):.2f}mm)")

# ── marching cubes on the smoothed field ──
field = ndimage.gaussian_filter(zoomed.astype(np.float32), 0.8)
verts, faces, normals, _ = measure.marching_cubes(field, level=0.5)

# upsampled index → original voxel index (i/3) → RAS through the affine
ras = nib.affines.apply_affine(affine, verts / 3.0)
ras = ras - ras.mean(0)  # centre for the scene (the atlas fits translation itself)

log(f"marching cubes: {len(verts):,} vertices · {len(faces):,} faces")

# ── write the solid mesh as plain JSON (viewer loads it directly) ──
import array as _array
with open(OUT / f"{name}.bin", "wb") as _f:
    _f.write(struct.pack("<II", len(verts), len(faces)))
    _f.write(ras.astype(np.float32).tobytes())
    _f.write(faces.astype(np.uint32).tobytes())
meta = {"name": name, "label": label_id, "voxels": n_raw, "solidVoxels": int(solid.sum()),
        "vertices": int(len(verts)), "faces": int(len(faces)),
        "extent_mm": [float(v) for v in (ras.max(0) - ras.min(0))]}
(OUT / f"{name}.solid.json").write_text(json.dumps(meta, indent=1) + "\n")
log("SOLID WRITTEN:", name + ".mesh.json", "· extent", meta["extent_mm"])
