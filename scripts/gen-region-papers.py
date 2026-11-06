#!/usr/bin/env python3
"""gen-region-papers.py — the papers of record, per region, for the region pages.

corpus/campaign/admitted-<id>.json is the graded matrix's evidence trail: every
admitted row names its DOI. This flattens it to one small JSON the region pages
can read without pulling the whole matrix.

Output: public/assets/brain/data/region-papers.json
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "corpus" / "campaign"
OUT = ROOT / "public" / "assets" / "brain" / "data" / "region-papers.json"

papers: dict[str, list[dict]] = {}
for f in sorted(SRC.glob("admitted-*.json")):
    rid = f.stem.replace("admitted-", "")
    try:
        doc = json.loads(f.read_text())
    except Exception:
        continue
    # the corpus files are usually a list of rows; tolerate a wrapped shape
    if isinstance(doc, dict):
        for key in ("rows", "admitted", "entries", "parts"):
            if isinstance(doc.get(key), list):
                doc = doc[key]
                break
    rows = [r for r in doc if isinstance(r, dict)] if isinstance(doc, list) else []
    seen = set()
    for row in rows:
        ev = row.get("evidence") or {}
        doi = (ev.get("doi") or "").strip()
        if not doi or doi in seen:
            continue
        seen.add(doi)
        papers.setdefault(rid, []).append({
            "doi": doi,
            "instrument": row.get("instrument"),
            "role": row.get("role"),
            "effect": (row.get("observedEffect") or "")[:180],
        })

OUT.write_text(json.dumps({"generated": "gen-region-papers.py", "regions": papers}, separators=(",", ":")) + "\n")
print(f"papers of record: {len(papers)} regions, {sum(len(v) for v in papers.values())} DOIs -> {OUT} ({OUT.stat().st_size} bytes)")
