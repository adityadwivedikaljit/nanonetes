#!/usr/bin/env python3
"""emit_g8_batch2.py — admit the graded fleet's rows into the authored matrix.

Reads corpus/campaign/admitted-g8b2.json (255 rows, each passed the
deterministic gate + Vidya's review) and rewrites the G8 batch-2 section of
packages/mindlink/knowledge/correlates.authored.ts. Idempotent: the section
between the G8B2 markers is replaced wholesale.

Run: python3 scripts/emit_g8_batch2.py && deno run -A scripts/gen-correlates-index.ts
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUTH = ROOT / "packages" / "mindlink" / "knowledge" / "correlates.authored.ts"
SRC = ROOT / "corpus" / "campaign" / "admitted-g8b2.json"

BEGIN = "// ── G8 · BATCH 2: THE GRADING FLEET"
END = "// ── END G8 BATCH 2 ──"

data = json.load(open(SRC))
rows = data["candidates"]
regions = {r["id"]: r for r in json.load(open(ROOT / "corpus" / "regions_manifest.json"))["regions"]}

lines = []
for r in rows:
    folder = regions[r["target"]]["folder"]
    ev = r["evidence"]
    if ev["kind"] == "on-disk":
        cite = ('{ source: "held full text — the region\'s own papers folder", '
                f'work: "{ev["doi"]}", locator: "on disk at regions/{folder}/papers" }}')
    else:
        cite = ('{ source: "the region\'s downloaded Neurosynth decoded profile (v7)", '
                f'work: "region master {folder} — decoded terms of record", '
                f'locator: "term \\"{ev["term"]}\\" in the association-ranked profile" }}')
    fx = json.dumps(r["observedEffect"])  # JSON string literal is a valid TS literal
    lines.append(
        '  { i: %s, t: %s, role: "%s", tier: "secondary", cred: "standard-scientific", via: %s,\n'
        '    fx: %s, src: %s },' % (
            json.dumps(r["instrument"]), json.dumps(r["target"]),
            r["role"], json.dumps(r["via"]), fx, cite))

block = f"""{BEGIN} (2026-10-23) ──
// 47 uncovered regions graded in parallel by the fleet — 47 graders + repairers,
// 158M tokens, every row passed scripts/validate_campaign_rows.py (instrument of
// record, tier/credibility fixed, pair-key unused, DOI on disk or profile term
// grounded) and Vidya's review gate read a 12-row semantic sample against the
// actual held papers — all supported, coordinates and honesty qualifiers intact.
// Machine-emitted from corpus/campaign/admitted-g8b2.json by
// scripts/emit_g8_batch2.py; the fleet law holds: secondary/standard-scientific
// only — primaries and highly-credible remain the CEO's pen.
type G8B2 = {{ i: string; t: string; role: EfficacyRole; tier: RoleTier;
              cred: CredibilityTier; via: CorrelateVia; fx: string;
              src: {{ source: string; work: string; locator: string }} }};
const g8b2: G8B2[] = [
{chr(10).join(lines)}
];

export const g8Batch2Correlates: readonly NeuralCorrelate[] = g8b2.map((s) => ({{
  instrument: s.i,
  target: s.t,
  role: s.role,
  tier: s.tier,
  credibility: s.cred,
  via: s.via,
  observedEffect: s.fx,
  citations: [s.src],
}}));
{END}"""

t = AUTH.read_text()
if BEGIN in t:
    pre = t[: t.index(BEGIN)]
    post = t[t.index(END) + len(END):]
    t = pre + block + post
else:
    anchor = "/** THE MATRIX OF RECORD"
    t = t.replace(anchor, block + "\n\n" + anchor)
    t = t.replace("  ...g8Correlates,\n];", "  ...g8Correlates,\n  ...g8Batch2Correlates,\n];")
AUTH.write_text(t)
print(f"emitted {len(lines)} rows into {AUTH.name}; matrixCorrelates joined with g8Batch2Correlates")
