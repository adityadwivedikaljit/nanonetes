#!/usr/bin/env python3
# scripts/merge_taxonomy.py — fires when the taxonomy fleet settles: injects
# the validated behaviour/action/thought classification into all 110 region
# master dossiers (tags.terms[i].domain / .subcategory / .taskLike), so every
# region's decoded profile reads as tagged neuroscience, not raw terms.
# Run: python3 scripts/merge_taxonomy.py
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGIONS = ROOT / "packages" / "mindlink" / "regions"
TAX = ROOT / "corpus" / "term-taxonomy.json"

tax = {t["term"]: t for t in json.loads(TAX.read_text())["terms"]}
manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
tagged = terms = 0
for reg in manifest:
    f = REGIONS / reg["folder"] / "master.json"
    if not f.exists():
        continue
    m = json.loads(f.read_text())
    for t in m.get("tags", {}).get("terms", []):
        hit = tax.get(t["term"].strip().lower())
        terms += 1
        if hit:
            t["domain"] = hit["domain"]
            t["subcategory"] = hit["subcategory"]
            t["taskLike"] = hit["taskLike"]
            tagged += 1
    m["tags"]["taxonomyApplied"] = True
    f.write_text(json.dumps(m, indent=1) + "\n")
print(f"taxonomy merged into {len(manifest)} masters — {tagged}/{terms} region-term tags resolved")
