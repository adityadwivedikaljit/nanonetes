#!/usr/bin/env python3
"""gen-instruments-index.py — the catalogue's own small index.

The instruments catalogue needs one thing from the correlate matrix: per hosted
instrument, which roles it plays and how many regions/pairs it touches. That
answer is 1 KB; correlates.json is 772 KB. The catalogue must not download the
whole matrix to draw a list, so it gets this instead.

Output: public/assets/brain/data/instruments-index.json
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data"

matrix = json.loads((DATA / "correlates.json").read_text())
crosswalk = json.loads((DATA / "hosted-instruments.json").read_text())
HOSTED = crosswalk.get("hosted", crosswalk)

agg: dict[str, dict] = {}
for region_id, rows in matrix.get("parts", {}).items():
    for row in rows:
        slug = HOSTED.get(row.get("instrument"))
        if not slug:
            continue
        a = agg.setdefault(slug, {"roles": set(), "regions": {}, "pairs": 0})
        a["roles"].add(row.get("role"))
        a["regions"][region_id] = a["regions"].get(region_id, 0) + 1
        a["pairs"] += 1

unhosted = sorted({row.get("instrument") for rows in matrix.get("parts", {}).values() for row in rows
                   if row.get("instrument") and row.get("instrument") not in HOSTED})

out = {}
for slug, a in agg.items():
    top = sorted(a["regions"].items(), key=lambda kv: (-kv[1], kv[0]))[:4]
    out[slug] = {
        "roles": sorted(r for r in a["roles"] if r),
        "regions": len(a["regions"]),
        "pairs": a["pairs"],
        "top": [[rid, n] for rid, n in top],
    }

doc = {
    "generated": "gen-instruments-index.py from correlates.json + hosted-instruments.json",
    "pairs": matrix.get("pairs"),
    "regionCount": len(matrix.get("parts", {})),
    "instruments": out,
    "unhosted": unhosted,
}
path = DATA / "instruments-index.json"
path.write_text(json.dumps(doc, separators=(",", ":")) + "\n")
print(f"instruments index: {len(out)} hosted instruments, {len(unhosted)} unhosted, {path.stat().st_size} bytes -> {path}")
