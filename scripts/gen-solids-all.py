#!/usr/bin/env python3
"""scripts/gen-solids-all.py — THE SOLID BRAIN, ALL REGIONS (CEO order
2026-10-09: not one amygdala — every structure in the atlas as a solid).

Loads aparc.a2009s+aseg.mgz ONCE, then for every label:
  ×3 upsample → Gaussian smooth → re-threshold → marching cubes → solid mesh
written as public/assets/brain/solids/<key>.mesh.json (+ .solid.json metadata).
Keys match the parts-index exactly: <destrieux-slug>-<l|r> and aseg-<slug>.

Run: corpus/.venv/bin/python scripts/gen-solids-all.py
"""
import json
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
log = lambda *a: print(*a, flush=True)

img = nib.load(FS / "mri" / "aparc.a2009s+aseg.mgz")
data = np.asanyarray(img.dataobj)
affine = img.affine
uniq = set(np.unique(data).tolist())

labels_l, _, names_l = nib.freesurfer.io.read_annot(FS / "label" / "lh.aparc.a2009s.annot")
names = [n.decode() if isinstance(n, bytes) else str(n) for n in names_l]

def slugify(s):
    return __import__("re").sub(r"[^A-Za-z0-9]+", "-", s).strip("-").lower()

def solid_for(mask):
    zoomed = ndimage.zoom(mask.astype(np.float32), 3, order=1)
    zoomed = ndimage.gaussian_filter(zoomed, 1.2)
    solid = zoomed >= 0.5
    field = ndimage.gaussian_filter(zoomed.astype(np.float32), 0.8)
    verts, faces, normals, _ = measure.marching_cubes(field, level=0.5)
    ras = nib.affines.apply_affine(affine, verts / 3.0)
    ras = ras - ras.mean(0)
    return ras.astype(np.float32), faces.astype(np.uint32), normals.astype(np.float32), int(solid.sum())

def write_one(key, label_id, disp):
    mask = (data == label_id)
    if mask.sum() < 100:
        log(f"  {key}: too small ({int(mask.sum())} voxels) — skipped")
        return False
    pos, idx, nor, sv = solid_for(mask)
    json.dump({"pos": pos.ravel().tolist(), "idx": idx.ravel().tolist()},
              open(OUT / f"{key}.mesh.json", "w"))
    json.dump({"name": disp, "key": key, "label": int(label_id), "voxels": int(mask.sum()),
               "solidVoxels": sv, "vertices": len(pos) // 3, "faces": len(idx) // 3},
              open(OUT / f"{key}.solid.json", "w"))
    return True

# ── cortical: lh = 11100 + ctab, rh = 12100 + ctab ──
done = 0
for ctab_i in range(1, len(names)):
    nm = names[ctab_i]
    slug = slugify(nm)
    for hemi, base in (("l", 11100), ("r", 12100)):
        vid = base + ctab_i
        if vid not in uniq:
            continue
        key = f"{slug}-{hemi}"
        if write_one(key, vid, nm):
            done += 1
    if ctab_i % 10 == 0:
        log(f"cortical ctab {ctab_i}/{len(names)-1} — {done} solids so far")

# ── aseg nuclei ──
LUT = {2: "cerebral-white-matter", 4: "lateral-ventricle", 5: "inferior-lateral-ventricle",
       7: "cerebellum-white-matter", 8: "cerebellum-cortex", 10: "thalamus-proper",
       11: "caudate", 12: "putamen", 13: "pallidum", 14: "third-ventricle",
       15: "fourth-ventricle", 16: "brain-stem", 17: "hippocampus", 18: "amygdala",
       26: "accumbens-area", 28: "ventral-DC", 41: "amygdala", 43: "lateral-ventricle",
       46: "cerebellum-white-matter", 47: "cerebellum-cortex", 49: "thalamus-proper",
       50: "caudate", 51: "putamen", 52: "pallidum", 53: "hippocampus",
       54: "third-ventricle", 58: "accumbens-area", 60: "ventral-DC"}
for vid, nm in sorted(LUT.items()):
    key = f"aseg-{nm}"
    if write_one(key, vid, nm):
        done += 1

index = {"generated": "gen-solids-all.py — THE SOLID BRAIN (2026-10-09)",
         "solids": done}
(OUT / "all-solids-index.json").write_text(json.dumps(index, indent=1) + "\n")
log(f"SOLID BRAIN COMPLETE — {done} solid meshes written to public/assets/brain/solids/")
