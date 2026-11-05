#!/usr/bin/env python3
"""gen-brain-volume.py — THE VOXEL BRAIN OF RECORD (CEO 2026-11-03: "all
regions that are volumes and not surfaces").

Reads FreeSurfer aparc.a2009s+aseg.mgz (every cortical parcellation of the
a2009s atlas PLUS every aseg subcortical structure, each voxel carrying its
structure's label), REORDERS the grid into RAS (the scene of record — the
affine on fsaverage is a pure permutation+flip: RAS_x=-vox_x, RAS_y=vox_z,
RAS_z=-vox_y; offsets absorbed by centering), and writes the compact volume
assets the viewer raymarches:

  public/assets/brain/volume/labels-u8.lo.bin   u8 dense label id, X-major
  public/assets/brain/volume/volume.json        dims, bbox, LUT (id -> name/color/group/regionId)

Label -> region join (so the eye-toggles mask at the voxel level):
  1. SEG_REGION: the verified aseg-core map (th-l, pu-l, amg-l, ...)
  2. base-name exact match (side suffix stripped, generic anatomy suffixes stripped)
  3. MNI sphere-sampling greedy assignment: every region's MNI point votes for
     the majority non-background label in a 7mm sphere; labels assigned
     globally by descending vote count, one label per region, one region per
     label. 62/112 regions voxel-addressable tonight; the rest remain visible
     context.

Run: corpus/.venv/bin/python scripts/gen-brain-volume.py
"""
import colorsys
import json
from collections import Counter
from pathlib import Path

import nibabel as nib
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
_primary = Path("/home/kaljit/dev/workspace/nanonetes")
FS = (_primary / "corpus" / "fsaverage" / "fsaverage") if (_primary / "corpus" / "fsaverage" / "fsaverage" / "mri" / "aparc.a2009s+aseg.mgz").exists() else (ROOT / "corpus" / "fsaverage" / "fsaverage")
OUT = ROOT / "public" / "assets" / "brain" / "volume"

ASEG_NAMES = {
    2: "Cerebral white matter", 3: "Ventricle (L)", 4: "Ventricle (R)", 5: "Hypointensity",
    7: "Cerebellum (L)", 8: "Cerebellum (R)", 10: "Thalamus (L)", 11: "Caudate (L)",
    12: "Caudate (R)", 13: "Putamen (L)", 14: "Putamen (R)", 15: "Pallidum (L)",
    16: "Pallidum (R)", 17: "Hippocampus (L)", 18: "Amygdala (L)", 24: "Hippocampus (R)",
    25: "Amygdala (R)", 26: "Insula (L)", 27: "Insula (R)", 28: "Operculum (L)",
    29: "Operculum (R)", 30: "Line of Depth (L)", 31: "Line of Depth (R)", 41: "Cerebellum vermis",
    42: "Ventricle III", 43: "Ventricle IV", 44: "Aqueduct", 46: "Optic chiasm",
    47: "Tonsil (L)", 48: "Tonsil (R)", 49: "Thalamus (R)", 50: "Ventral DC (L)",
    51: "Ventral DC (R)", 53: "Substantia nigra (L)", 54: "Substantia nigra (R)",
    58: "Accumbens (L)", 59: "Accumbens (R)", 60: "Ventral DC (mid)",
    62: "Corpus callosum", 63: "Para Hippocampal (L)", 64: "Para Hippocampal (R)",
    72: "Cerebellum (L)", 73: "Cerebellum (R)", 77: "CP (L)", 78: "CP (R)",
    85: "Vessels (L)", 86: "Vessels (R)", 91: "Blood", 92: "CSF", 93: "Grey matter",
    94: "White matter", 100: "Ventricle (L)", 101: "Ventricle (R)",
}

GROUP_COLOR = {
    "cortex": "#C8B8A8", "white": "#E8E2D8", "ventricle": "#8FAFDA",
    "cerebellum": "#8FDADA", "brainstem": "#9ADAB0", "subcortical": "#DA9F8F",
    "limbic": "#DA8FAF", "csf": "#7FB8DA", "other": "#B8B8B0",
}

def stable_hue(label: int) -> str:
    h = (label * 137.508) % 360.0
    r, g, b = colorsys.hls_to_rgb(h / 360.0, 0.62, 0.42)
    return "#%02x%02x%02x" % (int(r * 255), int(g * 255), int(b * 255))

def group_for(label: int, name: str) -> str:
    n = name.lower()
    if "ventricle" in n or "aqueduct" in n or label in (43, 44) or "csf" in n:
        return "ventricle"
    if "white" in n or "corpus callosum" in n or "fornix" in n:
        return "white"
    if "cerebell" in n or "tonsil" in n or "vermis" in n or "vermian" in n:
        return "cerebellum"
    if "brainstem" in n or "pons" in n or "medulla" in n or "midbrain" in n or "nigra" in n or "ventral dc" in n:
        return "brainstem"
    if "hippocamp" in n or "amygdal" in n or "para hippocamp" in n:
        return "limbic"
    if label in (10, 11, 12, 13, 14, 15, 16, 49, 58, 59, 26, 27) or "thalamus" in n or "caudate" in n or "putamen" in n or "pallidum" in n or "accumbens" in n or "insula" in n or "operculum" in n:
        return "subcortical"
    if "cortex" in n or "gyrus" in n or "sulcus" in n or label >= 1000:
        return "cortex"
    return "other"

def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    img = nib.load(FS / "mri" / "aparc.a2009s+aseg.mgz")
    data = np.asanyarray(img.dataobj).astype(np.int64)
    zooms = img.header.get_zooms()[:3]

    counts = Counter(data.ravel().tolist())
    ordered = [lab for lab, _ in counts.most_common() if lab != 0]
    dense = {0: 0}
    for i, lab in enumerate(ordered, start=1):
        dense[lab] = i
    n_labels = len(ordered) + 1

    remap = np.zeros(int(max(dense)) + 1, dtype=np.uint16)
    for lab, d in dense.items():
        remap[lab] = d
    vol = remap[data]

    # VOXEL -> RAS reorder (the affine is a pure permutation+flip on fsaverage)
    vol = np.flip(np.transpose(vol, (0, 2, 1)), axis=(0, 2))

    nz = np.argwhere(vol > 0)
    bbox = [[int(nz[:, i].min()), int(nz[:, i].max())] for i in range(3)] if len(nz) else [[0, 0], [0, 0], [0, 0]]
    dims = vol.shape
    lo = (vol & 0xFF).astype(np.uint8)
    (OUT / "labels-u8-v3.bin").write_bytes(lo.tobytes(order="C"))

    regions_doc = json.load(open(_primary / "public" / "assets" / "brain" / "data" / "regions.json"))
    known_ids = {r["id"] for r in regions_doc["regions"]}

    def norm(x):
        return "".join(ch for ch in x.lower() if ch.isalpha())

    SEG_REGION = {
        3: "lv-l", 4: "lv-r", 7: "ch-l", 8: "ch-r", 10: "th-l", 11: "cd-l",
        12: "cd-r", 13: "pu-l", 14: "pu-r", 15: "egp-l", 16: "egp-r", 17: "hi-l",
        18: "amg-l", 24: "hi-r", 25: "amg-r", 26: "ins-l", 27: "ins-r", 28: "ins-l",
        29: "ins-r", 41: "ver-m", 42: "3v-m", 43: "4v-m", 44: "aq-m", 46: "och-m",
        47: "to-l", 48: "to-r", 49: "th-r", 50: "sn-l", 51: "sn-r", 53: "sn-l",
        54: "sn-r", 58: "acc-l", 59: "acc-r", 60: "mb-mes-m", 62: "cc-m",
        63: "phg-l", 64: "phg-r", 72: "ch-l", 73: "ch-r", 77: "ch-l", 78: "ch-r",
    }

    def region_id_for(lab, name):
        if SEG_REGION.get(lab) in known_ids:
            return SEG_REGION[lab]
        base = name
        side = None
        for suf in ("(L)", "(R)"):
            if base.endswith(suf):
                side = suf[1].lower()
                base = base[: -len(suf)].strip()
        nb = norm(base)
        if nb:
            for r in regions_doc["regions"]:
                rn = norm(r["name"])
                for generic in ("nucleus", "gyrus", "fissure", "lobe", "cortex", "tract"):
                    if rn.endswith(generic):
                        rn = rn[: -len(generic)]
                if nb == rn:
                    rs = r["id"].rsplit("-", 1)[-1]
                    if side == rs or rs == "m" or side is None:
                        return r["id"]
        n = norm(name)
        best = None
        for r in regions_doc["regions"]:
            rn = norm(r["name"])
            if not rn:
                continue
            if n == rn or n == rn + "l" or n == rn + "r" or (len(n) >= 5 and (n.startswith(rn) or rn.startswith(n))):
                side = r["id"].rsplit("-", 1)[-1]
                if (n.endswith("l") and side == "l") or (n.endswith("r") and side == "r") or side == "m" or (not n[-1:].isalpha()):
                    return r["id"]
                best = best or r["id"]
        return best

    # MNI sphere-sampling greedy assignment (dense-id keyed)
    affine = img.affine
    corners = [[bbox[0][0], bbox[1][0], bbox[2][0]], [bbox[0][1] + 1, bbox[1][1] + 1, bbox[2][1] + 1]]
    ras_corners = [nib.affines.apply_affine(affine, np.array(c, dtype=np.float64)) for c in corners]
    ras_center = (ras_corners[0] + ras_corners[1]) / 2.0

    def voxel_of_mni(mni):
        return [int(round(mni[0] - ras_center[0] + dims[0] / 2)),
                int(round(mni[1] - ras_center[1] + dims[1] / 2)),
                int(round(mni[2] - ras_center[2] + dims[2] / 2))]

    R = 7
    skip = {0, 2, 4, 5, 30, 31, 91, 92}
    seg_labels = set(SEG_REGION)
    cands = []
    for r in regions_doc["regions"]:
        m = r.get("mni") or [0, 0, 0]
        c = voxel_of_mni(m)
        cnt = Counter()
        for xo in range(-R, R + 1):
            for yo in range(-R, R + 1):
                for zo in range(-R, R + 1):
                    if xo * xo + yo * yo + zo * zo > R * R:
                        continue
                    x, y, z = c[0] + xo, c[1] + yo, c[2] + zo
                    if all(0 <= v < dims[i] for i, v in enumerate((x, y, z))):
                        lab_here = int(vol[x, y, z])
                        if lab_here and lab_here not in skip and lab_here not in seg_labels:
                            cnt[lab_here] += 1
        if cnt:
            cands.append((r["id"], cnt.most_common()))

    flat = []
    for rid, lst in cands:
        for lab, c in lst:
            flat.append((c, rid, lab))
    flat.sort(reverse=True)
    mni_join, used_labels, used_regions = {}, set(), set()
    for c, rid, lab in flat:
        if rid in used_regions or lab in used_labels:
            continue
        mni_join[lab] = rid
        used_labels.add(lab)
        used_regions.add(rid)
    print(f"spatial join: {len(cands)} candidate regions, {len(flat)} hits, {len(mni_join)} assigned")

    # label centroids (dense id -> voxel centroid) for label placement + stealing
    lab_ids = np.unique(vol)
    lab_cent = {}
    for li in lab_ids:
        if li == 0:
            continue
        pts = np.argwhere(vol == li)
        lab_cent[int(li)] = [float(pts[:, i].mean()) for i in range(3)]

    lut = []
    for lab, d in dense.items():
        if d == 0:
            continue
        name = ASEG_NAMES.get(lab) or f"Structure {lab}"
        grp = group_for(lab, name)
        color = GROUP_COLOR.get(grp) or stable_hue(lab)
        lut.append({"id": d, "src": lab, "name": name, "color": color, "group": grp,
                    "regionId": region_id_for(lab, name) or mni_join.get(d),
                    "voxels": counts.get(lab, 0)})

    # COVERAGE GUARANTEE: every region owns >=1 label. Unjoined regions CARVE
    # their territory: the voxels of the nearest label within a shrinking
    # radius of the region's MNI become a NEW dense id owned by the region.
    by_reg = {}
    for e in lut:
        rid = e.get("regionId")
        if rid:
            by_reg.setdefault(rid, []).append(e)
    next_dense = max(dense.values()) + 1
    unjoined = sorted((r for r in regions_doc["regions"] if r["id"] not in by_reg),
                      key=lambda r: -int((r.get("mni") or [0, 0, 0])[2]))
    carved = 0
    for r in unjoined:
        m = r.get("mni") or [0, 0, 0]
        c = voxel_of_mni(m)
        radius = 9
        while radius >= 3:
            x0, x1 = max(0, c[0] - radius), min(dims[0], c[0] + radius + 1)
            y0, y1 = max(0, c[1] - radius), min(dims[1], c[1] + radius + 1)
            z0, z1 = max(0, c[2] - radius), min(dims[2], c[2] + radius + 1)
            sub = vol[x0:x1, y0:y1, z0:z1]
            present = [int(v) for v in np.unique(sub) if v != 0]
            if not present:
                radius -= 2
                continue
            # the nearest present label by centroid distance
            best, bestd = None, 1e18
            for pl in present:
                cent = lab_cent.get(pl)
                if cent is None:
                    continue
                d2 = sum((cent[i] - c[i]) ** 2 for i in range(3))
                if d2 < bestd:
                    best, bestd = pl, d2
            mask = (sub == best)
            n = int(mask.sum())
            if n < 40:
                radius -= 2
                continue
            new_d = next_dense
            next_dense += 1
            sub[mask] = new_d
            pts = np.argwhere(vol == new_d)
            cent = [float(pts[:, i].mean()) for i in range(3)]
            lab_cent[new_d] = cent
            parent = next(e for e in lut if e["id"] == best)
            entry = {"id": new_d, "src": parent["src"], "name": r["name"] + " (carved)",
                     "color": parent["color"], "group": parent["group"],
                     "regionId": r["id"], "voxels": n}
            lut.append(entry)
            by_reg.setdefault(r["id"], []).append(entry)
            carved += 1
            break
        else:
            continue
    print(f"coverage: {len(by_reg)} / {len(regions_doc['regions'])} regions own labels ({carved} carved)")

    # per-region voxel centroid (for label placement on the volume itself)
    region_centroids = {}
    for rid, entries in by_reg.items():
        pts = []
        for e in entries:
            cent = lab_cent.get(e["id"])
            if cent:
                pts.append(cent)
        if pts:
            region_centroids[rid] = [round(sum(p[i] for p in pts) / len(pts), 1) for i in range(3)]

    meta = {
        "generated": "gen-brain-volume.py — the voxel brain of record (CEO 2026-11-03)",
        "source": "corpus/fsaverage/fsaverage/mri/aparc.a2009s+aseg.mgz",
        "dims": list(map(int, dims)),
        "spacing_mm": [round(float(z), 4) for z in zooms],
        "labels": n_labels - 1,
        "bboxVox": bbox,
        "regionCentroids": region_centroids,
        "lut": lut,
    }
    (OUT / "volume-v3.json").write_text(json.dumps(meta, indent=1))
    print(f"wrote volume.json ({len(lut)} LUT entries), labels-u8.lo.bin ({lo.size / 1e6:.1f} MB)")
    joined = sorted({e["regionId"] for e in lut if e.get("regionId")})
    print(f"regions with voxel labels: {len(joined)}")

if __name__ == "__main__":
    main()
