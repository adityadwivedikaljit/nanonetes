#!/usr/bin/env python3
"""fix-volume-aseg.py — repair the ASEG half of the volume's label table.

gen-brain-volume.py named the aseg labels from a hand-written approximation
list, not from FreeSurfer's own LUT, and it was wrong almost everywhere:

    src 12  (Left-Putamen)          was named "Caudate (R)"
    src 47  (Right-Cerebellum-Ctx)  was named "Tonsil (L)"
    src 41  (Right-Cerebral-WM)     was named "Cerebellum vermis"
    src 16  (Brain-Stem)            was named "Pallidum (R)"

…and the region join read those names, so putamen voxels were joined to the
CAUDATE region. This script rewrites the names/groups for every aseg label from
the canonical table and re-runs the join for them against regions.json.

The dense ids, the .bin volume and the a2009s parcels are untouched.

Run: python3 scripts/fix-volume-aseg.py
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOL = ROOT / "public" / "assets" / "brain" / "volume"
DATA = ROOT / "public" / "assets" / "brain" / "data"

# FreeSurferColorLUT.txt — the canonical aseg labels this volume can contain
ASEG = {
    2: "Left-Cerebral-White-Matter", 4: "Left-Lateral-Ventricle", 5: "Left-Inf-Lat-Vent",
    7: "Left-Cerebellum-White-Matter", 8: "Left-Cerebellum-Cortex",
    10: "Left-Thalamus-Proper", 11: "Left-Caudate", 12: "Left-Putamen", 13: "Left-Pallidum",
    14: "3rd-Ventricle", 15: "4th-Ventricle", 16: "Brain-Stem",
    17: "Left-Hippocampus", 18: "Left-Amygdala", 24: "CSF",
    26: "Left-Accumbens-area", 28: "Left-VentralDC", 30: "Left-vessel",
    31: "Left-choroid-plexus",
    41: "Right-Cerebral-White-Matter", 43: "Right-Lateral-Ventricle", 44: "Right-Inf-Lat-Vent",
    46: "Right-Cerebellum-White-Matter", 47: "Right-Cerebellum-Cortex",
    49: "Right-Thalamus-Proper", 50: "Right-Caudate", 51: "Right-Putamen", 52: "Right-Pallidum",
    53: "Right-Hippocampus", 54: "Right-Amygdala", 58: "Right-Accumbens-area",
    60: "Right-VentralDC", 62: "Right-vessel", 63: "Right-choroid-plexus",
    77: "WM-hypointensities", 85: "Optic-Chiasm",
}

# the canonical name → the atlas region it IS (the join the wrong names broke)
ASEG_REGION = {
    "Left-Thalamus-Proper": "th-l", "Right-Thalamus-Proper": "th-r",
    "Left-Caudate": "cd-l", "Right-Caudate": "cd-r",
    "Left-Putamen": "pu-l", "Right-Putamen": "pu-r",
    "Left-Hippocampus": "hi-l", "Right-Hippocampus": "hi-r",
    "Left-Amygdala": "amg-l", "Right-Amygdala": "amg-r",
    "Left-Cerebellum-Cortex": "ch-l",
    "Right-Cerebellum-Cortex": "ch-r",
    "Left-Lateral-Ventricle": "lv-l",
    "Right-Lateral-Ventricle": "lv-r",
    "3rd-Ventricle": "3v-m", "4th-Ventricle": "4v-m",
    "Brain-Stem": "bs-m",
    "Left-Pallidum": "egp-l", "Right-Pallidum": "egp-r",
    "Left-Accumbens-area": None, "Right-Accumbens-area": None,
    "Left-VentralDC": "sn-l", "Right-VentralDC": "sn-r",
    "Left-Cerebral-White-Matter": None, "Right-Cerebral-White-Matter": None,
    "Left-Cerebellum-White-Matter": None, "Right-Cerebellum-White-Matter": None,
    "CSF": None, "Left-Inf-Lat-Vent": None, "Right-Inf-Lat-Vent": None,
    "Left-vessel": None, "Right-vessel": None,
    "Left-choroid-plexus": None, "Right-choroid-plexus": None,
    "WM-hypointensities": None, "Optic-Chiasm": "oc-m",
}


def group_for(label: int, name: str) -> str:
    n = name.lower()
    if "ventricle" in n or "csf" in n or "choroid" in n or label in (43, 44, 4, 5, 14, 15, 24, 31, 63):
        return "ventricle"
    if "white-matter" in n or "hypointensit" in n:
        return "white"
    if "cerebellum" in n or "vermis" in n or "tonsil" in n:
        return "cerebellum"
    if "brain-stem" in n or "ventraldc" in n:
        return "brainstem"
    if "hippocampus" in n or "amygdala" in n:
        return "limbic"
    if any(k in n for k in ("thalamus", "caudate", "putamen", "pallidum", "accumbens")):
        return "subcortical"
    return "other"


def main() -> None:
    meta = json.loads((VOL / "volume.json").read_text())
    regions = {r["id"] for r in json.loads((DATA / "regions.json").read_text())["regions"]}
    fixed = renamed = rejoined = 0
    for e in meta["lut"]:
        src = e["src"]
        if src not in ASEG:
            continue
        name = ASEG[src]
        if e["name"] != name:
            renamed += 1
        e["name"] = name
        e["group"] = group_for(src, name)
        want = ASEG_REGION.get(name)
        if want and want not in regions:
            want = None
        if e.get("regionId") != want:
            rejoined += 1
        e["regionId"] = want
        fixed += 1
    (VOL / "volume.json").write_text(json.dumps(meta, indent=1) + "\n")
    print(f"aseg labels repaired: {fixed} labels, {renamed} renamed, {rejoined} re-joined")
    for e in sorted(meta["lut"], key=lambda x: x["src"]):
        if e["src"] < 100:
            print(f"  {e['src']:<4} {e['name']:<32} {e['group']:<12} {e['regionId'] or '-'}")


if __name__ == "__main__":
    main()
