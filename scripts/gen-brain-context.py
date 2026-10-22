#!/usr/bin/env python3
"""scripts/gen-brain-context.py — THE BRAIN CONTEXT OF RECORD (CEO order
2026-10-09: solids shown "in our brain, as it will look like to the users").
Emits: public/assets/brain/context/brain-shell.json (decimated point cloud of
both hemispheres' white surfaces, native RAS) and label-centroids.json (the
true RAS centroid of every volumetric label — the placement anchor for each
region's solid mesh)."""
import json
from pathlib import Path

import nibabel as nib
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FS = Path("/tmp/fsavg/fsaverage")
OUT = ROOT / "public" / "assets" / "brain" / "context"
OUT.mkdir(parents=True, exist_ok=True)

log = lambda *a: print(*a, flush=True)

# ── brain shell: decimated vertex point cloud of both hemispheres ──
pts = []
for hemi in ("lh", "rh"):
    v, _ = nib.freesurfer.io.read_geometry(str(FS / "surf" / f"{hemi}.white"))
    pts.append(v[::4])  # decimate ×4 → ~37k points total
shell = np.vstack(pts).astype(np.float32)
(OUT / "brain-shell.json.gz").write_bytes(
    __import__("gzip").compress(
        json.dumps({"n": len(shell), "div": 1,
                    "q": np.round(shell, 1).astype(np.float16).astype(float).tolist()}).encode()
    ))
log(f"brain shell: {len(shell):,} points")

# ── label centroids: true RAS centre of every volumetric label ──
img = nib.load(FS / "mri" / "aparc.a2009s+aseg.mgz")
data = np.asanyarray(img.dataobj)
affine = img.affine
centroids = {}
for vid in sorted(int(x) for x in np.unique(data) if x > 0):
    idx = np.argwhere(data == vid)
    if len(idx) < 100:
        continue
    ras = nib.affines.apply_affine(affine, idx.astype(np.float64))
    centroids[str(vid)] = [round(float(v), 2) for v in ras.mean(0)]
(OUT / "label-centroids.json").write_text(json.dumps(centroids, indent=1))
log(f"label centroids: {len(centroids)}")
