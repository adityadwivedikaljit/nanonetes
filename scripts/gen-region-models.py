#!/usr/bin/env python3
"""gen-region-models.py — the region's voxels, as a tiny 3D asset.

The region pages get a real, rotatable model instead of only a slice figure:
the region's own boundary voxels, 1 mm, as int16 positions relative to the
region's centre. A few thousand cubes per region — light enough to load on a
text page, and honest (these ARE the voxels, not a smoothed stand-in).

Output:
  public/assets/regions/models/<id>.bin   int16 little-endian [x,y,z]*N
  public/assets/regions/models/index.json { id: {count, size, center, colour} }
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data"
VOL = ROOT / "public" / "assets" / "brain" / "volume"
OUT = ROOT / "public" / "assets" / "regions" / "models"

PALETTE = {
    "frontal": "#8FAFDA", "parietal": "#c9b96f", "temporal": "#c98a6f",
    "occipital": "#9a7fc9", "limbic": "#7fc9a6", "insula": "#d97fa6",
    "cerebellum": "#c9a06a", "brainstem": "#a8b8a0", "white": "#E4DCCC",
    "ventricle": "#9FB6D4", "subcortical": "#C98A8A", "other": "#B8B8B0",
}


def erode(mask: np.ndarray) -> np.ndarray:
    """6-connected erosion: a voxel survives only if all neighbours are inside."""
    out = mask.copy()
    out[1:, :, :] &= mask[:-1, :, :]
    out[:-1, :, :] &= mask[1:, :, :]
    out[:, 1:, :] &= mask[:, :-1, :]
    out[:, :-1, :] &= mask[:, 1:, :]
    out[:, :, 1:] &= mask[:, :, :-1]
    out[:, :, :-1] &= mask[:, :, 1:]
    return out


def main() -> None:
    meta = json.loads((VOL / "volume.json").read_text())
    colours = json.loads((VOL / "parcel-colors.json").read_text()) if (VOL / "parcel-colors.json").exists() else {"labels": {}}
    regions = json.loads((DATA / "regions.json").read_text())["regions"]
    dims = tuple(meta["dims"])
    vol = np.fromfile(VOL / "labels-u8.lo.bin", dtype=np.uint8).reshape(dims)

    region_labels: dict[str, list[int]] = {}
    lobe_of: dict[str, str] = {}
    for e in meta["lut"]:
        rid = e.get("regionId")
        if not rid:
            continue
        region_labels.setdefault(rid, []).append(e["id"])
        lobe_of.setdefault(rid, colours["labels"].get(str(e["id"]), {}).get("lobe", "other"))
    for rid, rmeta in meta.get("regions", {}).items():
        ids = rmeta.get("ids") or []
        if ids:
            region_labels[rid] = list(ids)
            lobe_of.setdefault(rid, colours["labels"].get(str(ids[0]), {}).get("lobe", "other"))
    for r in regions:
        lobe_of.setdefault(r["id"], r.get("lobe", "other"))

    # Also build 3D boundary models for functional territories & networks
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
            lobe_of.setdefault(cid, lobe_of.get(m0, "frontal"))
            all_targets.append(cid)

    OUT.mkdir(parents=True, exist_ok=True)
    index: dict[str, dict] = {}
    for rid in all_targets:
        page = ROOT / "public" / "regions" / rid / "index.html"
        labels = region_labels.get(rid)
        if not labels or not page.exists():
            continue
        mask = np.isin(vol, labels)
        if not mask.any():
            continue
        shell = mask & ~erode(mask)
        pts = np.argwhere(shell)  # (x, y, z)
        if pts.shape[0] == 0:
            continue
        # cap pathological regions: a dense nucleus can have 20k shell voxels;
        # 8k is more than enough to read the shape at page size
        if pts.shape[0] > 8000:
            sel = np.linspace(0, pts.shape[0] - 1, 8000).astype(np.int64)
            pts = pts[sel]
        centre = mask.sum(axis=0) if False else np.argwhere(mask).mean(axis=0)
        rel = (pts - centre).astype(np.int16)
        rel.tofile(OUT / f"{rid}.bin")
        index[rid] = {
            "count": int(rel.shape[0]),
            "center": [round(float(v), 2) for v in centre],
            "extent": [int(v) for v in (pts.max(axis=0) - pts.min(axis=0) + 1)],
            "colour": PALETTE.get(lobe_of.get(rid, "other"), PALETTE["other"]),
        }

    (OUT / "index.json").write_text(json.dumps({"generated": "gen-region-models.py", "models": index}, separators=(",", ":")) + "\n")
    total = sum(v["count"] for v in index.values())
    print(f"region models: {len(index)} regions, {total} voxels, {sum((OUT / (k + '.bin')).stat().st_size for k in index) // 1024} KB -> {OUT}")


if __name__ == "__main__":
    main()
