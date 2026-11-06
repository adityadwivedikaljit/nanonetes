#!/usr/bin/env python3
"""gen-region-chips.py — the brain-region chips the instrument runner shows.

The runner's brief and results list the regions an instrument engages. The test
modules carry short anatomical handles ("acc", "dlpfc", "fug", "m1"), which the
engine could not resolve: it fetched /assets/brain/regions.json (a path that no
longer exists), so the chips silently rendered nothing.

This builds the index the engine actually needs, and gives every handle a
readable name — resolved to an atlas region where one exists, expanded from a
small standard glossary where the handle is a generic anatomical label.

Output: public/assets/brain/data/region-chips.json
  { "<handle>": {"name","abbrev","area","fn","href"} }
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data"
OUT = DATA / "region-chips.json"

# standard anatomical expansions for handles that are not atlas regions
GLOSSARY = {
    "acc": ("Anterior cingulate cortex", "ACC"),
    "m1": ("Primary motor cortex", "M1"),
    "dlpfc": ("Dorsolateral prefrontal cortex", "DLPFC"),
    "vmpfc": ("Ventromedial prefrontal cortex", "vmPFC"),
    "vlpfcr": ("Ventrolateral prefrontal cortex (right)", "vlPFC-R"),
    "ofc": ("Orbitofrontal cortex", "OFC"),
    "fpc": ("Frontopolar cortex", "FPC"),
    "broca": ("Broca's area", "Broca"),
    "ifg": ("Inferior frontal gyrus", "IFG"),
    "aud": ("Auditory cortex", "Aud"),
    "vis": ("Visual cortex", "Vis"),
    "vassoc": ("Visual association cortex", "V-assoc"),
    "hip": ("Hippocampus", "Hip"),
    "amy": ("Amygdala", "Amy"),
    "thal": ("Thalamus", "Thal"),
    "pul": ("Pulvinar", "Pul"),
    "cer": ("Cerebellum", "Cer"),
    "stn": ("Subthalamic nucleus", "STN"),
    "acn": ("Nucleus accumbens", "AcN"),
    "psc": ("Primary somatosensory cortex", "S1"),
    "s1": ("Primary somatosensory cortex", "S1"),
    "mcc": ("Midcingulate cortex", "MCC"),
    "pcc": ("Posterior cingulate cortex", "PCC"),
    "ipc": ("Inferior parietal cortex", "IPC"),
    "sn": ("Substantia nigra", "SN"),
    "vta": ("Ventral tegmental area", "VTA"),
}


def main() -> None:
    regions = json.loads((DATA / "regions.json").read_text())["regions"]
    by_id = {r["id"]: r for r in regions}
    by_abbr = {(r.get("abbr") or "").lower(): r for r in regions if r.get("abbr")}
    by_name = {(r.get("name") or "").lower(): r for r in regions if r.get("name")}

    # every handle the test modules actually use
    handles: set[str] = set()
    for f in (ROOT / "public" / "assets" / "battery" / "tests").glob("*.js"):
        m = re.search(r"regions:\s*\[([^\]]*)\]", f.read_text())
        if m:
            handles.update(re.findall(r'"([^"]+)"', m.group(1)))

    def resolve(h: str) -> dict | None:
        r = by_id.get(h)
        if r is None and h not in ("-",):
            for suf in ("-l", "-r", "-m"):
                r = by_id.get(h + suf)
                if r is not None:
                    break
        if r is None:
            r = by_abbr.get(h.lower()) or by_name.get(h.lower())
        return r

    out: dict[str, dict] = {}
    for h in sorted(handles):
        r = resolve(h)
        if r is not None:
            page = ROOT / "public" / "regions" / r["id"] / "index.html"
            href = f"/regions/{r['id']}/" if page.exists() else f"/brain/?region={r['id']}"
            out[h] = {
                "name": r.get("name") or r["id"],
                "abbrev": r.get("abbr") or r["id"].upper(),
                "area": (r.get("lobe") or "").capitalize(),
                "fn": (r.get("node") or "")[:220],
                "href": href,
            }
            continue
        g = GLOSSARY.get(h.lower())
        name, abbrev = g if g else (h, h.upper())
        out[h] = {"name": name, "abbrev": abbrev, "area": "anatomy", "fn": "", "href": "/brain/"}

    OUT.write_text(json.dumps({"generated": "gen-region-chips.py", "chips": out}, separators=(",", ":")) + "\n")
    resolved = sum(1 for v in out.values() if v["href"].startswith("/regions/"))
    print(f"region chips: {len(out)} handles ({resolved} link to a region page) -> {OUT}")


if __name__ == "__main__":
    main()
