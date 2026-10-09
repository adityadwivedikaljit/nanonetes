#!/usr/bin/env python3
# corpus/taxonomy/merge_validate.py — the deterministic gate of the taxonomy
# fleet: merge every classified batch, validate full coverage + closed
# domain vocabulary, emit corpus/term-taxonomy.json + a summary.
# Exits nonzero on any failure (the workflow gates on this).
import json
import sys
from pathlib import Path

d = Path(__file__).resolve().parent
DOMAINS = {"cognition", "emotion", "perception", "action-motor", "interoception",
           "social", "language", "consciousness", "drug-pharmacology",
           "anatomy-reference", "method-other"}

inputs = sorted(d.glob("batch-*.json"))
classified = sorted(d.glob("classified-*.json"))
expected = set()
for f in inputs:
    for t in json.loads(f.read_text()):
        expected.add(t.strip().lower())

merged = {}
errors = []
for f in classified:
    try:
        rows = json.loads(f.read_text())
    except Exception as e:
        errors.append(f"{f.name}: unparseable JSON ({e})")
        continue
    for row in rows:
        term = str(row.get("term", "")).strip().lower()
        domain = str(row.get("domain", "")).strip().lower()
        if not term:
            errors.append(f"{f.name}: empty term")
            continue
        if domain not in DOMAINS:
            errors.append(f"{f.name}: '{term}' has domain '{domain}' (not in vocabulary)")
            continue
        merged[term] = {"term": term, "domain": domain,
                        "subcategory": str(row.get("subcategory", "")).strip(),
                        "taskLike": bool(row.get("taskLike", False))}

missing = expected - set(merged)
if missing:
    errors.append(f"{len(missing)} terms never classified (e.g. {sorted(missing)[:5]})")

if errors:
    print("GATE FAILED:")
    for e in errors[:15]:
        print(" -", e)
    sys.exit(1)

out = {
    "generated": "the taxonomy fleet (subagent workflow, 2026-10-09) — validated against the full decoded-term universe",
    "domains": sorted(DOMAINS),
    "terms": sorted(merged.values(), key=lambda r: r["term"]),
}
Path(d.parent / "term-taxonomy.json").write_text(json.dumps(out, indent=1) + "\n")
from collections import Counter
c = Counter(v["domain"] for v in merged.values())
print(f"GATE PASSED — {len(merged)} terms classified, full coverage")
for k, v in c.most_common():
    print(f"  {k}: {v}")
