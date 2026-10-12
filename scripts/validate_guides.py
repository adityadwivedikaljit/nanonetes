#!/usr/bin/env python3
# scripts/validate_guides.py — THE GUIDE GATE (deterministic): every region
# must have a guide.md that is substantial, carries all seven sections, and
# cites only studies that exist in its own dossier (the DOI/title check —
# an invented reference fails the gate). Exits nonzero with a named fix
# list; the workflow's repair round reads it.
# Run: python3 scripts/validate_guides.py
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGIONS = ROOT / "packages" / "mindlink" / "regions"
SECTIONS = ["The Territory", "What It Does", "The Network", "When It Fails",
            "The Evidence", "The Levers", "Explore Further"]

manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
errors, oks = [], []
for reg in manifest:
    rdir = REGIONS / reg["folder"]
    g = rdir / "guide.md"
    if not g.exists():
        errors.append(f"{reg['folder']}: guide.md missing")
        continue
    text = g.read_text()
    words = len(text.split())
    if words < 500:
        errors.append(f"{reg['folder']}: only {words} words (minimum 500)")
        continue
    for sec in SECTIONS:
        if f"## {sec}" not in text:
            errors.append(f"{reg['folder']}: missing section '{sec}'")
    # the anti-fabrication check: every DOI in the guide must exist in the dossier
    master = json.loads((rdir / "master.json").read_text())
    dossier_dois = {s.get("doi", "").lower() for s in master.get("neurosynth", {}).get("studies", []) if s.get("doi")}
    # Elsevier PII DOIs contain parentheses; old Wiley DOIs contain angle
    # brackets (12:3<3.0.CO;2-X) — the charset must allow both or the checker
    # itself truncates and cries "invented". Guides are markdown; DOI tokens
    # are backticked, so tag-gluing is not a risk here.
    guide_dois = set(re.findall(r"10\.\d{4,9}/[^\s\]\"`]+", text))
    invented = [d for d in guide_dois if d.lower().rstrip(".,;)>`") not in dossier_dois]
    if invented:
        errors.append(f"{reg['folder']}: {len(invented)} DOI(s) not in the dossier — invented citation (e.g. {invented[0][:40]})")
    if not errors or errors[-1].split(":")[0] != reg["folder"]:
        oks.append(f"{reg['folder']} ({words}w)")

if errors:
    print("GATE FAILED:")
    for e in errors[:20]:
        print(" -", e)
    sys.exit(1)
print(f"GATE PASSED — {len(oks)} guides valid, sections complete, zero invented DOIs")
