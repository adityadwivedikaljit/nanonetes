#!/usr/bin/env python3
"""gen-volume-parcel-colors.py — a parcellation palette for the voxel brain.

The generator's LUT colours every cortical parcel with ONE colour (#C8B8A8),
so the volume renders as a single warm-grey mass: 150 parcels, one shade. The
atlas already owns a lobe palette (main.ts LOBE_HEX, mirroring
build_brain.py) — this script paints each parcel with its lobe's hue plus a
deterministic per-parcel jitter, so neighbouring gyri separate without the
render turning into a rainbow.

Lobe for a parcel that the region join never claimed is inherited from the
nearest joined parcel (spatial nearest-centroid) — honest approximation, and
strictly better than "all cortex is one colour".

Output: public/assets/brain/volume/parcel-colors.json
  { "palette": {...}, "labels": { "<labelId>": {"hex": "#..","lobe": ".."} } }
"""
from __future__ import annotations

import colorsys
import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
VOL = ROOT / "public" / "assets" / "brain" / "volume"
DATA = ROOT / "public" / "assets" / "brain" / "data"

# mirrors web/apps/atlas/main.ts LOBE_HEX (build_brain.py LOBE_COLORS)
LOBE_HEX = {
    "frontal": "#6f9fc9",
    "parietal": "#c9b96f",
    "temporal": "#c98a6f",
    "occipital": "#9a7fc9",
    "limbic": "#7fc9a6",
    "insula": "#d97fa6",
    "cerebellum": "#c9a06a",
    "brainstem": "#a8b8a0",
}

meta = json.loads((VOL / "volume.json").read_text())
regions_doc = json.loads((DATA / "regions.json").read_text())
lobe_of_region = {r["id"]: r.get("lobe", "") for r in regions_doc["regions"]}
dims = tuple(meta["dims"])

raw = np.fromfile(VOL / "labels-u8.lo.bin", dtype=np.uint8)
vol = raw.reshape(dims)

flat = np.flatnonzero(vol)
ids = vol.ravel()[flat]
xs = ((flat >> 16) & 255).astype(np.float64)
ys = ((flat >> 8) & 255).astype(np.float64)
zs = (flat & 255).astype(np.float64)

# per-label centroid
centroid: dict[int, np.ndarray] = {}
for lab in np.unique(ids):
    m = ids == lab
    centroid[int(lab)] = np.array([xs[m].mean(), ys[m].mean(), zs[m].mean()])

# joined parcels anchor their own lobe
lut = meta["lut"]
joined_lobe: dict[int, str] = {}
for e in lut:
    rid = e.get("regionId")
    if rid and lobe_of_region.get(rid):
        joined_lobe[e["id"]] = lobe_of_region[rid]

anchors = [(centroid[i], lobe) for i, lobe in joined_lobe.items() if i in centroid]


def h01(n: int, salt: float) -> float:
    v = (n * 2654435761 + int(salt * 1000)) & 0xFFFFFFFF
    return ((v ^ (v >> 13)) & 0xFFFFFFFF) / 0xFFFFFFFF


def hex_to_hsl(h: str) -> tuple[float, float, float]:
    r, g, b = (int(h[i : i + 2], 16) / 255 for i in (1, 3, 5))
    return colorsys.rgb_to_hls(r, g, b)


def hsl_to_hex(hh: float, ll: float, ss: float) -> str:
    r, g, b = colorsys.hls_to_rgb(hh % 1.0, max(0.0, min(1.0, ll)), max(0.0, min(1.0, ss)))
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))


# The generator's ASEG name/colour table drifts for the aseg half of the
# volume (label 41 = RIGHT CEREBRAL WHITE MATTER is named "Cerebellum vermis"
# and painted teal -> half the brain renders as a turquoise mass). Correct the
# big anatomy labels by their TRUE FreeSurfer id; the name bug is recorded in
# the report and stays with the generator.
ASEG_FIX = {
    2: ("#E4DCCC", "white"), 41: ("#E4DCCC", "white"),
    4: ("#9FB6D4", "ventricle"), 43: ("#9FB6D4", "ventricle"),
    14: ("#9FB6D4", "ventricle"), 15: ("#9FB6D4", "ventricle"), 24: ("#9FB6D4", "ventricle"),
    7: ("#D9CFC2", "white"), 46: ("#D9CFC2", "white"),
    8: ("#C9A06A", "cerebellum"), 47: ("#C9A06A", "cerebellum"),
    16: ("#A8B8A0", "brainstem"),
    10: ("#C98A8A", "subcortical"), 49: ("#C98A8A", "subcortical"),
    11: ("#C98A8A", "subcortical"), 50: ("#C98A8A", "subcortical"),
    12: ("#C98A8A", "subcortical"), 51: ("#C98A8A", "subcortical"),
    13: ("#C98A8A", "subcortical"), 52: ("#C98A8A", "subcortical"),
    17: ("#C99AA8", "subcortical"), 53: ("#C99AA8", "subcortical"),
    18: ("#C99AA8", "subcortical"), 54: ("#C99AA8", "subcortical"),
    26: ("#C98A8A", "subcortical"), 58: ("#C98A8A", "subcortical"),
    28: ("#C98A8A", "subcortical"), 60: ("#C98A8A", "subcortical"),
    31: ("#B9A8C9", "subcortical"), 63: ("#B9A8C9", "subcortical"),
}

out: dict[str, dict[str, str]] = {}
for e in lut:
    if e.get("src") in ASEG_FIX:
        fx, lobe = ASEG_FIX[e["src"]]
        out[str(e["id"])] = {"hex": fx, "lobe": lobe}
        continue
    lab = e["id"]
    grp = e["group"]
    hex_in = e["color"]
    rr, gg, bb = (int(hex_in[i : i + 2], 16) / 255 for i in (1, 3, 5))

    if grp != "cortex":
        out[str(lab)] = {"hex": hex_in, "lobe": grp}
        continue

    lobe = joined_lobe.get(lab)
    if lobe is None and lab in centroid and anchors:
        c = centroid[lab]
        best, bestd = None, 1e9
        for ac, alobe in anchors:
            d = float(np.linalg.norm(c - ac))
            if d < bestd:
                bestd, best = d, alobe
        lobe = best or "frontal"

    base = LOBE_HEX.get(lobe or "", hex_in)
    hh, ll, ss = hex_to_hsl(base)
    # deterministic jitter: ±7° hue, ±8% lightness, ±6% saturation
    hex_out = hsl_to_hex(
        hh + (h01(lab, 1.0) - 0.5) * 0.040,
        ll + (h01(lab, 2.0) - 0.5) * 0.16,
        ss + (h01(lab, 3.0) - 0.5) * 0.12,
    )
    out[str(lab)] = {"hex": hex_out, "lobe": lobe or grp}

doc = {"generated": "gen-volume-parcel-colors.py", "palette": LOBE_HEX, "labels": out}
(VOL / "parcel-colors.json").write_text(json.dumps(doc, indent=0) + "\n")
print(f"parcel colours: {len(out)} labels -> {VOL / 'parcel-colors.json'}")
