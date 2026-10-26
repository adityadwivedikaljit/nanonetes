#!/usr/bin/env python3
"""emit_g8_batch.py — admit a graded fleet round's rows into the authored matrix.

Usage: python3 scripts/emit_g8_batch.py <admitted-file.json> <batch-tag>
  e.g. python3 scripts/emit_g8_batch.py corpus/campaign/admitted-g8b3.json g8b3

Rewrites the named batch section of packages/mindlink/knowledge/correlates.authored.ts.
Idempotent: the section between the batch's markers is replaced wholesale.
NOTE: after emitting a NEW batch tag, join `...<tag>Correlates,` into the
matrixCorrelates array by hand (one line), then regenerate the index:
  deno run -A scripts/gen-correlates-index.ts
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUTH = ROOT / "packages" / "mindlink" / "knowledge" / "correlates.authored.ts"

if len(sys.argv) < 3:
    raise SystemExit(__doc__)
SRC = ROOT / sys.argv[1]
BATCH = sys.argv[2]

BEGIN = f"// ── G8 BATCH {BATCH}: THE GRADING FLEET"
END = f"// ── END G8 BATCH {BATCH} ──"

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
    fx = json.dumps(r["observedEffect"])
    lines.append(
        '  { i: %s, t: %s, role: "%s", tier: "secondary", cred: "standard-scientific", via: %s,\n'
        '    fx: %s, src: %s },' % (
            json.dumps(r["instrument"]), json.dumps(r["target"]),
            r["role"], json.dumps(r["via"]), fx, cite))

block = f"""{BEGIN} (fleet round, 2026-10-23) ──
// Rows admitted by scripts/validate_campaign_rows.py (instrument of record,
// tier/credibility fixed, pair-key unused, DOI on disk or profile term
// grounded) and read at the review gate before emission. The fleet law
// holds: secondary/standard-scientific only — primaries and highly-credible
// remain the CEO's pen. Machine-emitted by scripts/emit_g8_batch.py from
// {sys.argv[1]}.
{"" if "type FleetRow" in AUTH.read_text() else ("type FleetRow = { i: string; t: string; role: EfficacyRole; tier: RoleTier;\n"
              "              cred: CredibilityTier; via: CorrelateVia; fx: string;\n"
              "              src: { source: string; work: string; locator: string } };\n")}const batchRows{BATCH}: FleetRow[] = [
{chr(10).join(lines)}
];

export const {BATCH}Correlates: readonly NeuralCorrelate[] = batchRows{BATCH}.map((s) => ({{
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
    print(f"NEW BATCH — now join `  ...{BATCH}Correlates,` into the matrixCorrelates array by hand")
AUTH.write_text(t)
print(f"emitted {len(lines)} rows as {BATCH} into correlates.authored.ts")
