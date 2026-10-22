#!/usr/bin/env python3
"""gen-context-hulls.py — lightweight glass-brain hulls + .bin repack.

The embedded dossier context view cannot load 30+ full solids (the cerebral
WM pair alone is ~15MB of .bin). This script:
  1. builds three coarse hulls — hull-cerebrum (labels 2,3,41,42),
     hull-cerebellum (7,8,46,47), hull-brainstem (16) — via a x0.5 downsample
     pipeline so each stays ~1-2MB of .bin;
  2. repacks every OTHER solid still only present as .mesh.json into .bin,
     then deletes the heavy .mesh.json (the .bin is the serving format).

Run: corpus/.venv/bin/python scripts/gen-context-hulls.py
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

img = nib.load(FS / "mri" / "aparc.a2009s+aseg.mgz")
data = np.asanyarray(img.dataobj)
affine = img.affine

HULLS = {"hull-cerebrum": [2, 3, 41, 42],
         "hull-cerebellum": [7, 8, 46, 47],
         "hull-brainstem": [16]}


def hull_for(labels):
    mask = np.isin(data, labels)
    # x0.5 downsample -> gaussian -> MC on the coarse grid keeps it light
    small = mask[::2, ::2, ::2].astype(np.float32)
    small = ndimage.gaussian_filter(small, 0.8)
    verts, faces, _, _ = measure.marching_cubes(small, level=0.5)
    lo_v = verts * 2.0  # back to full-res voxel space
    ras = nib.affines.apply_affine(affine, lo_v)
    ras = ras - ras.mean(0)
    return ras.astype(np.float32), faces.astype(np.uint32), int(mask.sum())


for key, labels in HULLS.items():
    pos, fidx, nvox = hull_for(labels)
    with open(OUT / f"{key}.bin", "wb") as f:
        f.write(struct.pack("<II", pos.shape[0], fidx.shape[0]))
        f.write(pos.astype("<f4").tobytes())
        f.write(fidx.astype("<u4").tobytes())
    json.dump({"name": key, "key": key, "label": 0, "voxels": nvox,
               "solidVoxels": nvox, "vertices": int(pos.shape[0]),
               "faces": int(fidx.shape[0])},
              open(OUT / f"{key}.solid.json", "w"))
    mb = (OUT / f"{key}.bin").stat().st_size / 1e6
    print(f"  {key}: {nvox} vox -> {fidx.shape[0]} tris ({mb:.1f} MB)", flush=True)

# ── repack every JSON-only mesh to .bin ──
repacked = kept = 0
for mj in sorted(OUT.glob("*.mesh.json")):
    key = mj.name[: -len(".mesh.json")]
    bin_p = OUT / f"{key}.bin"
    if not bin_p.exists():
        d = json.load(open(mj))
        pos = np.asarray(d["pos"], dtype=np.float32).reshape(-1, 3)
        fidx = np.asarray(d["idx"], dtype=np.uint32).reshape(-1, 3)
        with open(bin_p, "wb") as f:
            f.write(struct.pack("<II", len(pos), len(fidx)))
            f.write(pos.astype("<f4").tobytes())
            f.write(fidx.astype("<u4").tobytes())
        repacked += 1
    mj.unlink()
    kept += 1
print(f"REPACKED {repacked} new .bin, removed {kept} .mesh.json files")

nbins = len(list(OUT.glob("*.bin")))
print(f"TOTAL .bin solids+ hulls: {nbins}")
