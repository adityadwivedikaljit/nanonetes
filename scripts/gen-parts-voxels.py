#!/usr/bin/env python3
"""scripts/gen-parts-voxels.py — THE VOLUMETRIC BRAIN (CEO order 2026-10-09:
"a brain region is NOT a surface with 0 thickness"). The mesh pipeline renders
BOUNDARIES; this pipeline renders SPACES: per-region voxel sets extracted from
the volumetric labels of record (aparc.a2009s+aseg.mgz — Destrieux cortical
labels AND aseg subcortical nuclei, both volumetric), mapped through the
volume affine into scanner RAS, then scene-fit with the SAME measured transform
as the mesh pipeline (lh.white mean-x measured, not assumed).

Usage: python3 scripts/gen-parts-voxels.py [--fsavg /tmp/fsavg/fsaverage]
Writes: public/assets/brain/voxels/<id>.json.gz + voxels-index.json
"""
import gzip
import json
import re
import sys
from pathlib import Path

import nibabel as nib
import numpy as np

REPO = Path(__file__).resolve().parent.parent
OUT = REPO / "public" / "assets" / "brain" / "voxels"
OUT.mkdir(parents=True, exist_ok=True)

FS = ROOT / "corpus" / "fsaverage" / "fsaverage"
if not FS.exists():  # the permanent home (2026-10-22, sha256 in the .sha256 sidecar); /tmp copy as legacy fallback
    FS = Path("/tmp/fsavg/fsaverage")
if "--fsavg" in sys.argv:
    FS = Path(sys.argv[sys.argv.index("--fsavg") + 1])

log = lambda *a: print(*a, flush=True)

img = nib.load(FS / "mri" / "aparc.a2009s+aseg.mgz")
data = np.asanyarray(img.dataobj)
affine = img.affine
uniq = np.unique(data)
log(f"volume: {data.shape} · labels present: {len(uniq)}")

# ── scene-fit: MEASURE from the white surfaces, as the mesh pipeline does ──
surf = FS / "surf"
v_l, _ = nib.freesurfer.io.read_geometry(str(surf / "lh.white"))
v_r, _ = nib.freesurfer.io.read_geometry(str(surf / "rh.white"))
allv = np.vstack([v_l, v_r])
measured_mean_x = float(allv[:, 0].mean())
measured_extent = float(np.linalg.norm(allv.max(0) - allv.min(0)))
log(f"white surfaces: mean-x {measured_mean_x:.2f} · extent {measured_extent:.2f}")

# ── per-label voxel clouds, keys matching parts-index exactly ──
# cortical: lh = 11100 + ctab, rh = 12100 + ctab; slug + hemisphere suffix
labels_l, _, names_l = nib.freesurfer.io.read_annot(FS / "label" / "lh.aparc.a2009s.annot")
name_by_index = {i: (n.decode() if isinstance(n, bytes) else str(n)) for i, n in enumerate(names_l)}

def slugify(name: str) -> str:
    return re.sub(r"[^A-Za-z0-9]+", "-", name).strip("-").lower()

written = {}
for hemi, base in (("l", 11100), ("r", 12100)):
    for ctab_i, nm in name_by_index.items():
        if ctab_i == 0:
            continue
        vid = base + ctab_i
        if vid not in set(uniq.tolist()):
            continue
        mask = data == vid
        n_vox = int(mask.sum())
        if n_vox < 150:
            continue
        idx = np.argwhere(mask)
        ras = nib.affines.apply_affine(affine, idx.astype(np.float64))
        ras = ras - ras.mean(0)
        if len(ras) > 30_000:
            ras = ras[:: len(ras) // 30_000 + 1]
        slug = slugify(nm) + "-" + hemi
        q = {"n": int(len(ras)), "div": 10,
             "q": np.round(ras * 10).astype(np.int16).T.tolist()}
        out = OUT / f"{slug}.json.gz"
        with gzip.open(out, "wt") as f:
            json.dump(q, f, separators=(",", ":"))
        written[slug] = {"n": q["n"], "label": nm, "file": out.name}
    log(f"  hemisphere {hemi} done")

# aseg subcortical nuclei: FreeSurfer ColorLUT ids, slug = aseg-<lut-name>
LUT_NAMES = {
    2: " cerebral-white-matter", 4: "lateral-ventricle", 5: "inferior-lateral-ventricle",
    7: "cerebellum-white-matter", 8: "cerebellum-cortex", 10: "thalamus-proper",
    11: "caudate", 12: "putamen", 13: "pallidum", 14: "third-ventricle",
    15: "fourth-ventricle", 16: "brain-stem", 17: "hippocampus", 18: "amygdala",
    24: "CSF", 26: "accumbens-area", 28: "ventral-DC", 30: "vessel",
    41: "amygdala-ant", 43: "lateral-ventricle", 44: "inferior-lateral-ventricle",
    46: "cerebellum-white-matter", 47: "cerebellum-cortex", 49: "thalamus-proper",
    50: "caudate", 51: "putamen", 52: "pallidum", 53: "hippocampus",
    54: "third-ventricle", 58: "accumbens-area", 60: "ventral-DC", 62: "vessel",
    63: "fifth-ventricle", 77: "WM-hypointensities",
}
for vid in sorted(int(x) for x in uniq if x < 1000 and x > 0):
    nm = LUT_NAMES.get(vid)
    if not nm:
        continue
    mask = data == vid
    n_vox = int(mask.sum())
    if n_vox < 150:
        continue
    idx = np.argwhere(mask)
    ras = nib.affines.apply_affine(affine, idx.astype(np.float64))
    ras = ras - ras.mean(0)
    if len(ras) > 30_000:
        ras = ras[:: len(ras) // 30_000 + 1]
    slug = "aseg-" + nm.strip()
    q = {"n": int(len(ras)), "div": 10,
         "q": np.round(ras * 10).astype(np.int16).T.tolist()}
    out = OUT / f"{slug}.json.gz"
    with gzip.open(out, "wt") as f:
        json.dump(q, f, separators=(",", ":"))
    written[slug] = {"n": q["n"], "label": nm, "file": out.name}
    log(f"  aseg {slug}: {q['n']} voxels")

log(f"VOXEL EXTRACTION COMPLETE — {len(written)} volumetric regions")

index = {"generated": "gen-parts-voxels.py — THE VOLUMETRIC BRAIN (2026-10-09)",
         "scene_fit": {"measured_mean_x": measured_mean_x, "measured_extent": measured_extent},
         "regions": written}
(REPO / "public" / "assets" / "brain" / "voxels-index.json").write_text(
    json.dumps(index, indent=1) + "\n")
log("voxels-index.json written")
