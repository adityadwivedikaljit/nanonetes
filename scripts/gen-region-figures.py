#!/usr/bin/env python3
"""gen-region-figures.py — a volumetric figure for every region page.

Each region page gets an image that answers "where is it, actually?": three
orthogonal slices through the region's own centroid, at 1 mm, with the region's
voxels lit in its lobe colour and everything else a faint grey ghost. Static
PNGs — crawlable, cacheable, no WebGL on a text page.

Output: public/assets/regions/figures/<id>.png  (RGBA, 3 panels)
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data"
VOL = ROOT / "public" / "assets" / "brain" / "volume"
OUT = ROOT / "public" / "assets" / "regions" / "figures"

PALETTE = {
    "frontal": "#8FAFDA", "parietal": "#c9b96f", "temporal": "#c98a6f",
    "occipital": "#9a7fc9", "limbic": "#7fc9a6", "insula": "#d97fa6",
    "cerebellum": "#c9a06a", "brainstem": "#a8b8a0", "white": "#E4DCCC",
    "ventricle": "#9FB6D4", "subcortical": "#C98A8A", "other": "#B8B8B0",
}
GREY = (108, 114, 122, 165)
EDGE = (20, 20, 24, 160)
SCALE = 2
PANEL = 256


def hex_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def main() -> None:
    meta = json.loads((VOL / "volume.json").read_text())
    colours = json.loads((VOL / "parcel-colors.json").read_text()) if (VOL / "parcel-colors.json").exists() else {"labels": {}}
    regions = json.loads((DATA / "regions.json").read_text())["regions"]
    dims = tuple(meta["dims"])
    bb = meta["bboxVox"]
    vol = np.fromfile(VOL / "labels-u8.lo.bin", dtype=np.uint8).reshape(dims)

    region_labels: dict[str, list[int]] = {}
    region_lobe: dict[str, str] = {}
    for e in meta["lut"]:
        rid = e.get("regionId")
        if not rid:
            continue
        region_labels.setdefault(rid, []).append(e["id"])
        lobe = colours["labels"].get(str(e["id"]), {}).get("lobe", "other")
        region_lobe.setdefault(rid, lobe)
    for rid, rmeta in meta.get("regions", {}).items():
        ids = rmeta.get("ids") or []
        if ids:
            region_labels[rid] = list(ids)
            lobe = colours["labels"].get(str(ids[0]), {}).get("lobe", "other")
            region_lobe.setdefault(rid, lobe)
    for r in regions:
        region_lobe.setdefault(r["id"], r.get("lobe", "other"))

    # Also generate 3-plane slice figures for functional territories & networks
    kn = json.loads((DATA / "knowledge.json").read_text()) if (DATA / "knowledge.json").exists() else {}
    circuits = kn.get("circuits") or {}
    all_targets = [r["id"] for r in regions]
    for cid, cmeta in circuits.items():
        if cid.startswith("lobe-") or cid in region_labels:
            continue
        c_ids: list[int] = []
        for m in cmeta.get("members", []):
            for lid in region_labels.get(m, []):
                if lid not in c_ids:
                    c_ids.append(lid)
        if c_ids:
            region_labels[cid] = c_ids
            m0 = (cmeta.get("members") or [""])[0]
            region_lobe.setdefault(cid, region_lobe.get(m0, "frontal"))
            all_targets.append(cid)

    OUT.mkdir(parents=True, exist_ok=True)
    made = 0
    for rid in all_targets:
        page = ROOT / "public" / "regions" / rid / "index.html"
        labels = region_labels.get(rid)
        if not labels or not page.exists():
            continue
        mask = np.isin(vol, labels)
        if not mask.any():
            continue
        cx, cy, cz = (int(round(v)) for v in np.argwhere(mask).mean(axis=0))
        lobe = region_lobe.get(rid, "other")
        r_c, g_c, b_c = hex_rgb(PALETTE.get(lobe, PALETTE["other"]))
        accent = (r_c, g_c, b_c, 235)
        soft = (r_c, g_c, b_c, 120)

        def panel(plane: str) -> Image.Image:
            if plane == "axial":
                sl = vol[:, :, cz].T[::-1, :]
                mk = mask[:, :, cz].T[::-1, :]
            elif plane == "coronal":
                sl = vol[:, cy, :].T[::-1, :]
                mk = mask[:, cy, :].T[::-1, :]
            else:
                sl = vol[cx, :, :].T[::-1, :]
                mk = mask[cx, :, :].T[::-1, :]
            # sagittal panels are (y,z) — put them in a square frame
            img = np.zeros((*sl.shape, 4), dtype=np.uint8)
            tissue = sl > 0
            img[tissue] = GREY
            img[mk] = accent
            # a soft halo so a 1-2 voxel structure is findable
            halo = np.zeros_like(tissue)
            for sh in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                shifted = np.roll(np.roll(mk, sh[0], axis=0), sh[1], axis=1)
                halo |= shifted
            img[halo & ~mk] = soft
            im = Image.fromarray(img, "RGBA")
            # crop to the anatomy, so the structure is legible at panel size
            if plane == "axial":
                box = (bb[0][0], dims[1] - 1 - bb[1][1], bb[0][1] + 1, dims[1] - bb[1][0])
            elif plane == "coronal":
                box = (bb[0][0], dims[2] - 1 - bb[2][1], bb[0][1] + 1, dims[2] - bb[2][0])
            else:
                box = (dims[1] - 1 - bb[1][1], dims[2] - 1 - bb[2][1], dims[1] - bb[1][0], dims[2] - bb[2][0])
            im = im.crop(box)
            w, h = im.size
            square = Image.new("RGBA", (max(w, h), max(w, h)), (0, 0, 0, 0))
            square.paste(im, ((max(w, h) - w) // 2, (max(w, h) - h) // 2))
            return square.resize((PANEL * SCALE, PANEL * SCALE), Image.NEAREST)

        panels = [panel(p) for p in ("axial", "coronal", "sagittal")]
        gap = 6
        sheet = Image.new("RGBA", (PANEL * SCALE * 3 + gap * 2, PANEL * SCALE), (0, 0, 0, 0))
        for i, p in enumerate(panels):
            sheet.paste(p, (i * (PANEL * SCALE + gap), 0), p)
        sheet.save(OUT / f"{rid}.png", optimize=True)
        made += 1

    print(f"region figures: {made} -> {OUT}")


if __name__ == "__main__":
    main()
