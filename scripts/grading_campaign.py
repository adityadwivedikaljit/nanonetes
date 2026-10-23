#!/usr/bin/env python3
"""grading_campaign.py — THE GRADING CAMPAIGN HARNESS (G8 onward).

The matrix of record (correlates.authored.ts, G4 CEO seed + G5) covers 59
part-addresses; 53 manifest regions have no graded pairs. This harness does
not grade anything — grading is authored by hand from held evidence, in the
authored file, lawfully. What it does:

  worklist            — the uncovered regions, named, with their held evidence
  brief <id> ...      — per-region grading brief: decoded profile (top terms
                        with associations), top co-activations, the instruments
                        already graded in the matrix and what they mean, the
                        covered homolog's rows where one exists
  all                 — write every brief to corpus/campaign/

Run: python3 scripts/grading_campaign.py worklist|brief <id> [id...]|all
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data" / "correlates.json"
MANIFEST = ROOT / "corpus" / "regions_manifest.json"
REGIONS = ROOT / "packages" / "mindlink" / "regions"
CAMPAIGN = ROOT / "corpus" / "campaign"

INSTRUMENT_CONSTRUCTS = {
    "stroop": "incongruent conflict / selective attention",
    "flanker": "conflict monitoring (flanking distractors)",
    "simon": "spatial compatibility conflict",
    "gonogo": "response inhibition (prepotent go)",
    "stopsignal": "cancellation of an initiated response",
    "nback": "working memory maintenance/manipulation",
    "taskswitching": "set-shifting cost",
    "igt": "affective decision-making under risk (Iowa Gambling Task)",
    "ravens": "fluid reasoning",
    "mental-rotation": "spatial transformation",
    "facial-emotion": "facial emotion perception",
    "face-identity": "face identity processing",
    "emotional-stroop": "attentional bias to emotional content",
    "cyberball": "social exclusion / ostracism",
    "reward-prediction": "reward anticipation/prediction error",
    "reward-punishment": "reward vs punishment processing",
    "pain-induction": "nociceptive/affective pain",
    "oddball": "deviance detection (novelty/target)",
    "simple-rt": "arousal / response speed",
    "choice-rt": "decision under choice",
    "cpt": "sustained attention",
    "verb-generation": "semantic retrieval",
    "sentence-comprehension": "syntactic/semantic comprehension",
    "lexical-decision": "visual word recognition",
    "phoneme-discrimination": "phonological discrimination",
    "phonemic-fluency": "verbal production search",
    "picture-naming": "object naming",
    "rhyming-judgment": "phonological match",
    "semantic-decision": "semantic access",
    "word-listening": "spoken word processing",
    "motion-discrimination": "visual motion (MT pattern)",
    "contrast-detection": "early vision contrast",
    "checkerboard-reversal": "early visual drive",
    "grating-adaptation": "adaptation in early visual cortex",
    "visual-search": "attentional search",
    "texture-roughness": "somatosensory texture",
    "two-point-discrimination": "tactile acuity",
    "tactile-detection": "touch detection",
    "tactile-adaptation": "somatosensory adaptation",
    "joint-position-match": "proprioception",
    "grip-force-tracking": "motor control",
    "finger-sequence-learning": "motor sequence learning",
    "motor-imagery": "imagined movement",
    "bimanual-coordination": "bimanual control",
    "arithmetic": "calculation",
    "melody-deviant": "musical deviance (pitch)",
    "pitch-discrimination": "pitch acuity",
    "sound-localization": "auditory spatial processing",
    "stream-segregation": "auditory streaming",
    "antisaccade": " oculomotor inhibition",
    "word-listening": "spoken language",
}


def load():
    d = json.load(open(DATA))
    covered = set(d["parts"].keys())
    manifest = json.load(open(MANIFEST))["regions"]
    uncovered = [r for r in manifest if r["id"] not in covered]
    return d, covered, manifest, uncovered


def brief(reg):
    rid = reg["id"]
    folder = reg["folder"]
    mp = REGIONS / folder / "master.json"
    m = json.load(open(mp))
    terms = m.get("tags", {}).get("terms", [])[:18]
    coact = sorted(m.get("coactivation", []), key=lambda c: -c.get("coactivations", 0))[:6]
    homolog = None
    if rid.endswith("-l"):
        homolog = rid[:-2] + "-r"
    elif rid.endswith("-r"):
        homolog = rid[:-2] + "-l"
    d = json.load(open(DATA))
    homolog_rows = d["parts"].get(homolog, []) if homolog else []
    lines = [
        f"# GRADING BRIEF — {reg['name']} ({rid}) — folder {folder}",
        f"evidence: {m['evidence']['neurosynthStudies']:,} NS studies · "
        f"{m['evidence']['neuroqueryStudies']:,} NQ · {m['evidence']['papersOnDisk']} papers on disk",
        "",
        "## decoded profile (top terms, association) — the region's OWN held evidence",
        *(f"  {t['term']}  {t.get('association', 0):.3f}" for t in terms),
        "",
        "## top co-activations",
        *(f"  {c['region']}  {c['coactivations']:,}" for c in coact),
        "",
    ]
    if homolog_rows:
        lines.append(f"## covered homolog {homolog} rows (conventions: right-homolog caveat rides the fx text)")
        for r in homolog_rows:
            lines.append(f"  {r['instrument']} | {r['role']} | {r['tier']} | {r['credibility']} | {r['via']}")
            lines.append(f"    fx: {r['observedEffect'][:140]}")
    else:
        lines.append("## no covered homolog — grade only from this region's own profile evidence")
    lines.append("")
    lines.append("## instrument constructs (id: construct)")
    lines.append("  " + " · ".join(f"{k}: {v}" for k, v in list(INSTRUMENT_CONSTRUCTS.items())[:20]))
    return "\n".join(lines) + "\n"


def main():
    d, covered, manifest, uncovered = load()
    cmd = sys.argv[1] if len(sys.argv) > 1 else "worklist"
    if cmd == "worklist":
        print(f"UNCOVERED REGIONS — {len(uncovered)} of {len(manifest)} "
              f"(covered part-addresses: {len(covered)}, incl. structure addresses ifgop/lc)")
        for r in uncovered:
            mp = REGIONS / r["folder"] / "master.json"
            n = json.load(open(mp))["evidence"]["papersOnDisk"]
            print(f"  {r['id']:8s} {r['name']}  ({n} papers held)")
    elif cmd == "brief":
        for rid in sys.argv[2:]:
            reg = next((r for r in manifest if r["id"] == rid), None)
            print(brief(reg) if reg else f"no such region {rid}")
    elif cmd == "all":
        CAMPAIGN.mkdir(parents=True, exist_ok=True)
        for r in uncovered:
            (CAMPAIGN / f"{r['id']}.brief.md").write_text(brief(r))
        print(f"wrote {len(uncovered)} briefs to {CAMPAIGN}")
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
