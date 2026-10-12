#!/usr/bin/env python3
# scripts/build_guide_inputs.py — THE EVIDENCE PACKS (war order 2026-10-09:
# "make our brain into something one can spend hours and days exploring").
# Distills each region's master.json into a compact guide-input.json — the
# fleet's per-region briefing: region identity, MindLink knowledge (anatomy
# + function + citations), the tagged behaviour/action/thought profile,
# key studies (top 30 by citation-bearing recency), the coactivation map
# (top 25), the graded correlates + candidate levers, and the experiences.
# Agents read THESE (30-60KB), never the multi-MB masters.
# Run: python3 scripts/build_guide_inputs.py
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGIONS = ROOT / "packages" / "mindlink" / "regions"

count = 0
for rdir in sorted(REGIONS.iterdir()):
    master = rdir / "master.json"
    if not master.exists():
        continue
    m = json.loads(master.read_text())

    studies = m.get("neurosynth", {}).get("studies", [])
    key_studies = studies[:30]
    terms = m.get("tags", {}).get("terms", [])[:60]
    coact = sorted(m.get("coactivation", []),
                   key=lambda c: -c.get("coactivations", 0))[:25]

    knowledge = m.get("mindlink", {}).get("knowledge") or {}
    if isinstance(knowledge, dict) and "anatomical" not in knowledge:
        knowledge = {"anatomical": knowledge.get("anatomy"), "functional": knowledge.get("functional")}
    pack = {
        "region": m["region"],
        "evidence": m["evidence"],
        "knowledge": knowledge,
        "tags": {"terms": terms},
        "keyStudies": [{"title": s.get("title", ""), "authors": s.get("authors", ""),
                        "year": s.get("year", ""), "journal": s.get("journal", ""),
                        "doi": s.get("doi", "")} for s in key_studies],
        "coactivation": coact,
        "correlates": m.get("mindlink", {}).get("correlates", []),
        "experiences": m.get("mindlink", {}).get("experiences", []),
        "correlatesNote": "the graded instrument×region records of the matrix — role/tier/credibility are OF RECORD",
        "candidatesNote": "candidate modulators are Neurosynth-decoded terms — candidates, never graded instruments",
    }
    (rdir / "guide-input.json").write_text(json.dumps(pack, indent=1) + "\n")
    count += 1
print(f"guide inputs: {count} evidence packs")
