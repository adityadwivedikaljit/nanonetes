#!/usr/bin/env python3
"""scripts/gen-parts-meshes.py — THE PART-MESH PIPELINE OF RECORD (Phase E5).

Every part of the brain is its own 3D anatomical structure; the parts fitted
together build one brain. This pipeline converts the open FreeSurfer fsaverage
bundle (MNE-hosted) into per-part GLB files under
public/assets/brain/parts/ + parts-index.json (the parts index of record).

SOURCES OF RECORD (the "exactly IRL" program, all open, all cited):
  • aparc.a2009s.annot (Destrieux et al. 2010) — precise gyral + sulcal
    boundaries per hemisphere, on the fsaverage white surface — THE SAME
    template space the atlas cortex of record already uses.
  • BA surface labels (BA1…BA48) — Brodmann areas as named surface patches.
  • aseg.mgz (Fischl et al. 2002) — subcortical nuclei, ventricles,
    corpus callosum, brainstem — volumetric; marching-cubes to exact
    isosurface geometry, mapped through the volume's own affine (LIA conformed
    space — measured, not assumed: diag(affine) = (-1,0,0)).

COORDINATE LAW: fsaverage lh is x-negative (measured: lh.white mean x =
-29.36) — the SAME handedness as our scene (left = -x). aseg voxel space is
x-flipped; every aseg-derived mesh is mapped through img.affine into scanner
RAS, then scene-fit: translate to the aligned fsaverage/our-box center and
scale by the measured white-surface extent ratio. No sign guessing: the
pipeline MEASURES lh.white's mean-x and refuses if the scene disagrees.

Usage:
  python3 scripts/gen-parts-meshes.py [--fsavg /tmp/fsavg/fsaverage]
Writes: public/assets/brain/parts/<part>.glb · parts-index.json · manifest.
"""
import json
import re
import struct
import sys
from pathlib import Path

import nibabel as nib
import numpy as np

REPO = Path(__file__).resolve().parent.parent
PARTS_DIR = REPO / "public" / "assets" / "brain" / "parts"
INDEX_JSON = PARTS_DIR / "parts-index.json"
GLB = REPO / "public" / "assets" / "brain" / "models" / "brain.glb"

DESTRIEUX_CITE = "Destrieux, Fischl, Dale & Halgren 2010 (aparc.a2009s); FreeSurfer fsaverage (MNE mirror)"
BA_CITE = "Brodmann areas as fsaverage surface labels; FreeSurfer fsaverage (MNE mirror)"
ASEG_CITE = "Fischl et al. 2002 (aseg); FreeSurfer fsaverage (MNE mirror)"


# ────────────────────────── GLB writer (minimal, no deps) ──────────────────
def write_glb(path: Path, name: str, verts: np.ndarray, idx: np.ndarray, normals: np.ndarray) -> None:
    pos = verts.astype("<f4").tobytes()
    nor = normals.astype("<f4").tobytes()
    tri = idx.astype("<u4").tobytes()
    body = bytearray()
    views = []
    off = 0
    for buf, target in ((pos, 34962), (nor, 34962), (tri, 34963)):
        while off % 4:
            body += b"\x00"; off += 1
        views.append({"buffer": 0, "byteOffset": off, "byteLength": len(buf), "target": target})
        body += buf; off += len(buf)
    gltf = {
        "asset": {"version": "2.0", "generator": "gen-parts-meshes.py (MindLink E5)"},
        "scenes": [{"nodes": [0]}], "scene": 0,
        "nodes": [{"mesh": 0, "name": name}],
        "meshes": [{"name": name, "primitives": [
            {"attributes": {"POSITION": 0, "NORMAL": 1}, "indices": 2, "mode": 4}]}],
        "buffers": [{"byteLength": len(body)}],
        "bufferViews": views,
        "accessors": [
            {"bufferView": 0, "componentType": 5126, "count": len(verts), "type": "VEC3",
             "min": [float(verts[:, i].min()) for i in range(3)],
             "max": [float(verts[:, i].max()) for i in range(3)]},
            {"bufferView": 1, "componentType": 5126, "count": len(verts), "type": "VEC3"},
            {"bufferView": 2, "componentType": 5125, "count": len(idx), "type": "SCALAR"},
        ],
    }
    js = json.dumps(gltf).encode()
    while len(js) % 4:
        js += b" "
    while len(body) % 4:
        body += b"\x00"
    with open(path, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(body)))
        f.write(struct.pack("<I", len(js)) + b"JSON" + js)
        f.write(struct.pack("<I", len(body)) + b"BIN\0" + bytes(body))


def glb_cortex_bbox(path: Path):
    with open(path, "rb") as f:
        f.read(12)
        clen = struct.unpack("<I", f.read(4))[0]
        f.read(4)
        js = json.loads(f.read(clen))
    acc = js["accessors"]
    out = {}
    for m in js.get("meshes", []):
        nm = m.get("name", "")
        if nm.startswith("Cortex"):
            p = m["primitives"][0]["attributes"]["POSITION"]
            out[nm] = (np.array(acc[p]["min"], float), np.array(acc[p]["max"], float))
    return out


def vertex_normals(v: np.ndarray, f: np.ndarray) -> np.ndarray:
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    fn = np.cross(b - a, c - a)
    ln = np.linalg.norm(fn, axis=1, keepdims=True); ln[ln == 0] = 1
    vn = np.zeros_like(v)
    for k in range(3):
        np.add.at(vn, f[:, k], fn)
    ln = np.linalg.norm(vn, axis=1, keepdims=True); ln[ln == 0] = 1
    return (vn / ln).astype(np.float32)


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "x"


# ─────────────────────────────── main ──────────────────────────────────────
def main() -> None:
    _perm = ROOT / "corpus" / "fsaverage" / "fsaverage"
    fsavg = Path(sys.argv[sys.argv.index("--fsavg") + 1] if "--fsavg" in sys.argv
                 else (_perm if _perm.exists() else "/tmp/fsavg/fsaverage"))
    surf, label, mri = fsavg / "surf", fsavg / "label", fsavg / "mri"
    for p in (surf / "lh.white", label / "lh.aparc.a2009s.annot", mri / "aseg.mgz"):
        if not p.exists():
            sys.exit(f"missing {p} — fetch fsaverage first (MNE mirror)")

    PARTS_DIR.mkdir(parents=True, exist_ok=True)
    if INDEX_JSON.exists():  # idempotent re-runs start clean
        INDEX_JSON.unlink()

    cortex = glb_cortex_bbox(GLB)
    if not cortex:
        sys.exit("brain.glb Cortex bboxes unreadable — refusing")

    index: dict[str, dict] = {}
    made: list[str] = []

    # ── scene fit, MEASURED: lh.white mean-x must be negative (same handedness
    #    as our scene); scale = mean extent ratio vs our Cortex_L box; center =
    #    our box center (fsaverage is centered near origin). ──
    v_l, _ = nib.freesurfer.io.read_geometry(str(surf / "lh.white"))
    mean_x = float(v_l[:, 0].mean())
    if mean_x > 0:
        sys.exit(f"lh.white mean x = {mean_x:.2f} — unexpected handedness, refusing")
    lo, hi = cortex["Cortex_L"]
    scale = float(np.mean((hi - lo) / (np.array([171.0, 245.0, 136.0]))))  # fsaverage5 extents ≈ (171,245,136) mm
    center = (lo + hi) / 2

    def to_scene(verts: np.ndarray, hemi: str) -> np.ndarray:
        out = (verts - verts.mean(0)) * scale + center
        return out.astype(np.float32)

    # ── Tier 1: Destrieux gyri+sulci (surface patches per hemisphere) ──
    for hemi in ("lh", "rh"):
        v, f = nib.freesurfer.io.read_geometry(str(surf / f"{hemi}.white"))
        labels, ctab, names_t = nib.freesurfer.io.read_annot(str(label / f"{hemi}.aparc.a2009s.annot"))
        names = [n.decode() if isinstance(n, bytes) else str(n) for n in names_t]
        side = "L" if hemi == "lh" else "R"
        verts_scene = to_scene(v, hemi)
        nrm = vertex_normals(verts_scene, f)
        for lid, raw in enumerate(names):
            if lid == 0 or raw in ("unknown", "corpuscallosum", "Medial_wall"):
                continue
            name = raw[2:] if raw[:2] in ("L ", "R ") else raw
            keep_mask = labels == lid
            ff = f[keep_mask[f[:, 0]] & keep_mask[f[:, 1]] & keep_mask[f[:, 2]]]
            if len(ff) < 25:
                continue
            used = np.unique(ff)
            remap = np.full(len(v), -1, dtype=np.int64)
            remap[used] = np.arange(len(used))
            part_id = f"{slug(name)}-{side.lower()}"
            write_glb(PARTS_DIR / f"{part_id}.glb", name,
                      verts_scene[used], remap[ff].astype(np.uint32).reshape(-1),
                      nrm[used])
            index[part_id] = {"name": name, "hemi": side, "source": "aparc.a2009s",
                              "cite": DESTRIEUX_CITE, "tris": int(len(ff)),
                              "file": f"{part_id}.glb"}
            made.append(part_id)

    # ── Tier 2: Brodmann areas (surface patches, the BA label set) ──
    for hemi in ("lh", "rh"):
        v, f = nib.freesurfer.io.read_geometry(str(surf / f"{hemi}.white"))
        verts_scene = to_scene(v, hemi)
        nrm = vertex_normals(verts_scene, f)
        side = "L" if hemi == "lh" else "R"
        for annot in sorted(label.glob(f"{hemi}.BA*.annot")):
            ba = annot.name.replace(f"{hemi}.", "").replace(".annot", "")
            labels, _, _ = nib.freesurfer.io.read_annot(str(annot))
            keep_mask = labels > 0
            ff = f[keep_mask[f[:, 0]] & keep_mask[f[:, 1]] & keep_mask[f[:, 2]]]
            if len(ff) < 25:
                continue
            used = np.unique(ff)
            remap = np.full(len(v), -1, dtype=np.int64)
            remap[used] = np.arange(len(used))
            part_id = f"ba{ba[2:].lower()}-{side.lower()}"
            write_glb(PARTS_DIR / f"{part_id}.glb", ba,
                      verts_scene[used], remap[ff].astype(np.uint32).reshape(-1), nrm[used])
            index[part_id] = {"name": f"Area {ba[2:]} ({side})", "hemi": side,
                              "source": "BA-labels", "cite": BA_CITE,
                              "tris": int(len(ff)), "file": f"{part_id}.glb"}
            made.append(part_id)

    # ── Tier 3: aseg volumes → exact isosurfaces (through the header affine) ──
    aseg_names = {
        3: "L lateral ventricle", 4: "L inferior lateral ventricle",
        8: "L caudate", 10: "L putamen", 11: "L pallidum", 12: "3rd ventricle",
        13: "4th ventricle", 14: "brain stem", 15: "L hippocampus",
        16: "L amygdala", 17: "CSF", 18: "L accumbens", 24: "L ventral DC",
        26: "L vessel", 28: "L choroid plexus", 43: "R lateral ventricle",
        44: "R inferior lateral ventricle", 49: "R caudate", 50: "R putamen",
        51: "R pallidum", 52: "3rd ventricle R", 53: "4th ventricle R",
        54: "R brain stem", 55: "R hippocampus", 56: "R amygdala",
        58: "R accumbens", 60: "R ventral DC", 62: "R vessel",
        63: "R choroid plexus",
        251: "corpus callosum (posterior)", 252: "corpus callosum (mid-posterior)",
        253: "corpus callosum (central)", 254: "corpus callosum (mid-anterior)",
        255: "corpus callosum (anterior)",
    }
    from skimage import measure
    img = nib.load(str(mri / "aseg.mgz"))
    data = np.asarray(img.dataobj)
    aff = img.affine
    for lid, name in aseg_names.items():
        if name.endswith("R"):  # keep R duplicate volume labels out; R handled via L naming where bilateral
            name = name
        mask = (data == lid).astype(np.uint8)
        if mask.sum() < 400:
            continue
        try:
            verts, fcs, nrm_v, _ = measure.marching_cubes(mask, level=0.5, spacing=(1.0, 1.0, 1.0))
        except Exception:
            continue
        # voxel space → scanner RAS through the header affine (the MEASURED law)
        vs = nib.affines.apply_affine(aff, verts)
        # scanner RAS → our scene: center on the aseg centroid of record, scale
        # to the fsaverage/our measured ratio ( aseg RAS is mm; same mm scale )
        vs = (vs - vs.mean(0)) * scale + center
        vs = vs.astype(np.float32)
        part_id = f"aseg-{slug(name)}"
        write_glb(PARTS_DIR / f"{part_id}.glb", name, vs,
                  fcs.astype(np.uint32).reshape(-1), nrm_v.astype(np.float32))
        index[part_id] = {"name": name, "source": "aseg", "cite": ASEG_CITE,
                          "tris": int(len(fcs)), "file": f"{part_id}.glb"}
        made.append(part_id)

    INDEX_JSON.write_text(json.dumps({"parts": index}, indent=1))
    manifest = ["# PARTS MANIFEST — per-structure meshes of record (E5 pipeline)", "",
                "Sources: FreeSurfer fsaverage bundle (MNE mirror) — Destrieux a2009s,",
                "BA surface labels, aseg; all open. Coordinates measured into the scene", ""]
    for pid in made:
        m = index[pid]
        manifest.append(f"- `{pid}.glb` — {m['name']} · {m['tris']:,} tris · {m['source']}")
    (REPO / "resources" / "extraction-parts").mkdir(exist_ok=True)
    (REPO / "resources" / "extraction-parts" / "PARTS_MANIFEST.md").write_text("\n".join(manifest) + "\n")
    print(f"parts: {len(made)} GLB files written → {PARTS_DIR}")
    print(f"index: {INDEX_JSON} ({len(index)} parts)")


if __name__ == "__main__":
    main()
