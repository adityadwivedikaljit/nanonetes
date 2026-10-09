#!/usr/bin/env python3
# scripts/build_region_master.py — THE MASTER DOSSIER (CEO war order
# 2026-10-09: "all the corpus divided by brain regions, tagged with what
# behaviour/action/thought's neural correlates their categorized region is
# for and all other metadata we already possess").
#
# Merges EVERYTHING we hold, per brain region, into one master.json per
# region folder:
#   neurosynth/  — every study (title/authors/year/journal/DOI), the decoded
#                  cognitive profile (the behaviour/action/thought tags of
#                  record), the LDA topics, the coactivation map
#   neuroquery/  — the second corpus's same-region studies (PMIDs + titles)
#   papers/      — the downloaded full texts (PDF/XML) with their DOIs
#   mindlink/    — the correlate matrix records for this region, the graded
#                  instruments, the experiences touching it, and the E5
#                  knowledge sidecar (anatomy + function + citations)
# Run: python3 scripts/build_region_master.py
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGIONS = ROOT / "packages" / "mindlink" / "regions"
DATA = ROOT / "public" / "assets" / "brain" / "data"

log = lambda *a: print(*a, flush=True)

manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
correlates = json.loads((DATA / "correlates.json").read_text())["parts"]
experiences = json.loads((DATA / "experiences.json").read_text())
knowledge = json.loads((DATA / "knowledge.json").read_text())["parts"]

# experiences → region index (targets are region ids)
exp_by_region = {}
for e in experiences["shipped"]:
    for t in e["targets"]:
        exp_by_region.setdefault(t, []).append({
            "id": e["id"], "name": e["name"], "format": e["format"],
            "action": e["action"], "modality": e["modality"],
            "measurementPair": [m["instrument"] for m in e["measurementPair"]],
        })

count = 0
for reg in manifest:
    folder, rid = reg["folder"], reg["id"]
    rdir = REGIONS / folder

    def tsv_rows(rel, skip=1):
        f = rdir / rel
        if not f.exists():
            return []
        lines = f.read_text().splitlines()
        out = []
        for line in lines[skip:]:
            if line.strip():
                out.append(line.split("\t"))
        return out

    # neurosynth studies (full metadata of record)
    studies = []
    for p in tsv_rows("neurosynth/studies.tsv"):
        if len(p) >= 7:
            studies.append({"studyId": p[0], "title": p[1], "authors": p[2],
                            "year": p[3], "journal": p[4], "doi": p[5],
                            "peaksInRegion": int(float(p[6] or 0))})

    decoded_terms = [{"rank": int(p[0]), "term": p[1], "association": float(p[2])}
                     for p in tsv_rows("neurosynth/decoded_terms.tsv") if len(p) >= 4]
    decoded_topics = [{"topic": p[1], "weight": float(p[3])}
                      for p in tsv_rows("neurosynth/decoded_topics.tsv") if len(p) >= 4]
    coact = [{"region": p[0], "regionName": p[1], "coactivations": int(p[2])}
             for p in tsv_rows("neurosynth/coactivation.tsv") if len(p) >= 3]
    nq = [{"pmid": p[0], "title": p[1]} for p in tsv_rows("neuroquery/studies.tsv", skip=1) if len(p) >= 2]

    papers = []
    pdir = rdir / "papers"
    if pdir.exists():
        for f in sorted(pdir.iterdir()):
            if f.suffix in (".pdf", ".xml"):
                papers.append({"file": f.name, "format": f.suffix[1:]})

    mind = {
        "correlates": correlates.get(rid, []),
        "experiences": exp_by_region.get(rid, []),
        "knowledge": knowledge.get(rid) or knowledge.get("parts", {}).get(rid) or None,
    }

    master = {
        "generated": "build_region_master.py (CEO war order 2026-10-09 — the master dossier of record)",
        "region": {"id": rid, "name": reg["name"], "side": reg["side"],
                   "lobe": reg["lobe"], "mni": reg["mni"], "folder": folder},
        "evidence": {
            "neurosynthStudies": len(studies),
            "neuroqueryStudies": len(nq),
            "decodedTerms": len(decoded_terms),
            "coactivatingRegions": len(coact),
            "papersOnDisk": len(papers),
        },
        "tags": {
            "note": "behaviour/action/thought neural-correlate profile of record — Neurosynth v7 decoded association for this region",
            "terms": decoded_terms,
            "topics": decoded_topics,
        },
        "neurosynth": {"studies": studies},
        "neuroquery": {"studies": nq},
        "coactivation": coact,
        "papers": papers,
        "mindlink": mind,
    }
    (rdir / "master.json").write_text(json.dumps(master, indent=1) + "\n")
    count += 1
    if count % 20 == 0:
        log(f"{count}/{len(manifest)} region masters written")

index = {
    "generated": "build_region_master.py (2026-10-09)",
    "regions": [{"id": r["id"], "name": r["name"], "folder": r["folder"]} for r in manifest],
}
(ROOT / "public" / "assets" / "brain" / "data" / "region-masters-index.json").write_text(
    json.dumps(index, indent=1) + "\n")
log(f"COMPLETE — {count} master dossiers + index")
