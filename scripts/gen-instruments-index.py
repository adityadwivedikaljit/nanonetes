#!/usr/bin/env python3
"""gen-instruments-index.py — the catalogue's own small index.

The instruments catalogue needs one thing from the correlate matrix: per hosted
instrument, which roles it plays and how many regions/pairs it touches. That
answer is ~6 KB; correlates.json is 772 KB. The catalogue must not download the
whole matrix to draw a list, so it gets this instead.

For hosted modules whose neural engagement is declared in their battery module
(`regions: [...]`) rather than `correlates.json`, resolves their handles via
`region-chips.json` so all 51 hosted instruments carry region & role metadata.

Output: public/assets/brain/data/instruments-index.json
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data"

matrix = json.loads((DATA / "correlates.json").read_text())
crosswalk = json.loads((DATA / "hosted-instruments.json").read_text())
chips = json.loads((DATA / "region-chips.json").read_text()).get("chips", {})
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

# Also ensure every hosted module in HOSTED values has an entry via its module-declared regions
for slug in sorted(set(HOSTED.values())):
    if slug in agg:
        continue
    mod_path = ROOT / "public" / "assets" / "battery" / "tests" / f"{slug}.js"
    if not mod_path.exists():
        continue
    txt = mod_path.read_text()
    m = re.search(r"regions\s*:\s*\[([^\]]*)\]", txt)
    handles = re.findall(r'"([^"]+)"', m.group(1)) if m else []
    mode_m = re.search(r'mode\s*:\s*"([^"]+)"', txt)
    mode = mode_m.group(1) if mode_m else "performance"
    a = agg.setdefault(slug, {"roles": {"assessor"} if mode == "scale" else {"assessor", "stimulator"}, "regions": {}, "pairs": 0})
    for h in handles:
        c = chips.get(h) or chips.get(h.lower())
        if not c:
            continue
        leaves = c.get("leaves") or ([c["id"]] if c.get("id") else [])
        for leaf in leaves:
            a["regions"][leaf] = a["regions"].get(leaf, 0) + 1
            a["pairs"] += 1

unhosted = sorted({row.get("instrument") for rows in matrix.get("parts", {}).values() for row in rows
                   if row.get("instrument") and row.get("instrument") not in HOSTED})

out = {}
for slug, a in sorted(agg.items()):
    top = sorted(a["regions"].items(), key=lambda kv: (-kv[1], kv[0]))[:4]
    out[slug] = {
        "roles": sorted(r for r in a["roles"] if r),
        "regions": len(a["regions"]),
        "pairs": a["pairs"],
        "top": [[rid, n] for rid, n in top],
    }

doc = {
    "generated": "gen-instruments-index.py from correlates.json + hosted-instruments.json + region-chips.json",
    "pairs": matrix.get("pairs"),
    "regionCount": len(matrix.get("parts", {})),
    "instruments": out,
    "unhosted": unhosted,
}
path = DATA / "instruments-index.json"
path.write_text(json.dumps(doc, separators=(",", ":")) + "\n")
print(f"instruments index: {len(out)} hosted instruments, {len(unhosted)} unhosted, {path.stat().st_size} bytes -> {path}")
