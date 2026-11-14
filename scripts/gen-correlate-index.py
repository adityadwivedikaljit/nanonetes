#!/usr/bin/env python3
"""gen-correlate-index.py — THE CORRELATE SEARCH INDEX (task T2).

Turns the per-region Neurosynth v7 decoded cognitive profile that already sits
on disk into ONE compact file the top-centre dropdown can load and search:

    q  ->  term  ->  every region whose decoded profile carries that term,
                     ranked by association weight

INPUTS (all read from disk; nothing here is hand-typed):
  packages/mindlink/regions/<Folder>/master.json   tags.terms[]  (110 regions,
      the behaviour/action/thought profile of record — {rank, term, association})
  public/assets/brain/data/regions.json            120 atlas regions (name, abbr,
      lobe, kind, side, the MNI coordinate of record)
  public/assets/brain/data/correlates.json         the graded instrument matrix
      (parts[rid][] -> {instrument, role, ...}), role in assessor|inhibitor|stimulator
  public/assets/brain/data/region-groups.json      named groups/circuits
  public/regions/<rid>/index.html                  the page that exists (or not)

THE 10 BRODMANN AREAS WITH NO MASTER DOSSIER (ba44-l, ba45-l, ba20-l, ba21-l,
ba37-l, ba39-l, ba40-l, ba24-m, ba28-l, ba23-m) have no master.json, no
knowledge entry and no graded rows — but they DO have an MNI coordinate of
record in regions.json, and the Neurosynth v7 corpus of record is on disk at
corpus/neurosynth/repo. So their decoded profile is COMPUTED here with the very
same ROI law scripts/fetch_region_evidence.py used to build the other 110:
a study touches the region when >=1 reported peak falls within 10 mm of the
coordinate of record; association = mean tfidf term weight over those studies
minus the global mean; top 250. Nothing is invented, and the implementation is
verified at build time by reproducing decoded_terms.tsv for every master it can
(see meta.decodeImplementation.validation).

OUTPUTS:
  public/assets/brain/data/correlate-index.json   term vocabulary + region cards + circuits
  public/assets/brain/data/search-index.json      plain region-name search rows

Usage:
  corpus/.venv/bin/python scripts/gen-correlate-index.py            # build both
  corpus/.venv/bin/python scripts/gen-correlate-index.py --verify   # load + search + report
"""
from __future__ import annotations

import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data"
REGIONS = ROOT / "packages" / "mindlink" / "regions"
PAGES = ROOT / "public" / "regions"
NS = ROOT / "corpus" / "neurosynth" / "repo"
NS_VERSION = "7"
ROI_MM = 10.0
TOP_TERMS_PER_REGION = 25
MAX_TERMS_PER_REGION = 250  # the profile depth of record

OUT_INDEX = DATA / "correlate-index.json"
OUT_SEARCH = DATA / "search-index.json"

SEARCH_WORDS = ["thinking", "memory", "reward", "fear", "language", "inhibition", "attention"]

log = lambda *a: print(*a, flush=True)


# ─────────────────────────────────────────────────────────── the decode ──────
def decode_profiles(coords, sid_row, terms, vocab, global_mean, targets: dict[str, list[float]]):
    """Replicate fetch_region_evidence.py's decoded profile exactly.

    targets: rid -> MNI coordinate of record. Returns rid -> {"terms": [...],
    "studies": n, "peaks": n}.
    """
    import numpy as np
    import pandas as pd

    xyz = coords[["x", "y", "z"]].to_numpy(dtype=float)
    out = {}
    for rid, mni in targets.items():
        in_roi = np.linalg.norm(xyz - np.array(mni, dtype=float), axis=1) <= ROI_MM
        study_ids = coords.loc[in_roi, "_id"].astype(str).unique()
        if not len(study_ids):
            out[rid] = {"terms": [], "studies": 0, "peaks": 0, "mni": list(mni)}
            continue
        rows = np.sort(sid_row.loc[sid_row.index.intersection(study_ids)].to_numpy())
        loc = np.asarray(terms[rows].mean(axis=0)).ravel()
        assoc = loc - global_mean
        order = np.argsort(assoc)[::-1][:MAX_TERMS_PER_REGION]
        out[rid] = {
            "terms": [{"rank": i + 1, "term": vocab[j], "association": round(float(assoc[j]), 6)}
                      for i, j in enumerate(order)],
            "studies": int(len(study_ids)),
            "peaks": int(in_roi.sum()),
            "mni": [int(v) for v in mni],
        }
    return out


def _load_neurosynth():
    """Load the v7 corpus of record (the same files fetch_region_evidence.py used)."""
    import numpy as np
    import pandas as pd
    import scipy.sparse as sp

    coords = pd.read_csv(NS / f"data-neurosynth_version-{NS_VERSION}_coordinates.tsv.gz",
                         sep="\t", dtype={"id": str})
    coords = coords.rename(columns={"id": "_id"})
    # feature rows align with metadata order (the NiMare dataset layout of record)
    meta = pd.read_csv(NS / f"data-neurosynth_version-{NS_VERSION}_metadata.tsv.gz",
                       sep="\t", dtype={"id": str}).reset_index(drop=True)
    coords["_id"] = coords["_id"].astype(str)
    # feature rows align with metadata order (the NiMare dataset layout of record)
    sid_row = pd.Series(meta.index, index=meta["id"].values)
    terms = sp.load_npz(NS / f"data-neurosynth_version-{NS_VERSION}_vocab-terms_source-abstract_type-tfidf_features.npz").tocsr()
    vocab = (NS / f"data-neurosynth_version-{NS_VERSION}_vocab-terms_vocabulary.txt").read_text().splitlines()
    global_mean = np.asarray(terms.mean(axis=0)).ravel()
    return coords, sid_row, terms, vocab, global_mean


def validate_decode(coords, sid_row, terms, vocab, global_mean, manifest) -> dict:
    """Prove the implementation: recompute the profile from the manifest MNI
    coordinate and compare with the decoded_terms.tsv already on disk."""
    import numpy as np
    import pandas as pd

    xyz = coords[["x", "y", "z"]].to_numpy(dtype=float)
    checked = identical = 0
    max_delta = 0.0
    mismatches = []
    for reg in manifest:
        rid, folder = reg["id"], reg["folder"]
        f = REGIONS / folder / "neurosynth" / "decoded_terms.tsv"
        if not f.exists():
            continue
        lines = [l.split("\t") for l in f.read_text().splitlines()[1:] if l.strip()]
        disk = [(l[1], float(l[2])) for l in lines if len(l) >= 4]
        if not disk:
            continue
        in_roi = np.linalg.norm(xyz - np.array(reg["mni"], dtype=float), axis=1) <= ROI_MM
        study_ids = coords.loc[in_roi, "_id"].astype(str).unique()
        if not len(study_ids):
            mismatches.append((rid, "no studies in ROI on recompute"))
            continue
        rows = np.sort(sid_row.loc[sid_row.index.intersection(study_ids)].to_numpy())
        assoc = np.asarray(terms[rows].mean(axis=0)).ravel() - global_mean
        order = np.argsort(assoc)[::-1][:len(disk)]
        mine = [(vocab[j], float(assoc[j])) for j in order]
        checked += 1
        if [m[0] for m in mine] == [d[0] for d in disk]:
            # decoded_terms.tsv stores association rounded to 6 decimals
            d = max(abs(round(a[1], 6) - b[1]) for a, b in zip(mine, disk))
            max_delta = max(max_delta, d)
            if d == 0.0:
                identical += 1
            else:
                mismatches.append((rid, f"terms equal, max|dA| at 6dp = {d:.2e}"))
        else:
            first = next(i for i, (a, b) in enumerate(zip(mine, disk)) if a[0] != b[0])
            mismatches.append((rid, f"term order differs at rank {first + 1}: {mine[first][0]!r} vs {disk[first][0]!r}"))
    return {
        "regionsChecked": checked,
        "identical": identical,
        "maxAbsAssociationDelta": max_delta,
        "mismatches": [{"id": r, "why": w} for r, w in mismatches],
        "method": ("recomputed every master's profile from corpus/regions_manifest.json MNI "
                   "coordinate with the ROI law (>=1 peak within 10 mm) and compared it to "
                   "packages/mindlink/regions/<folder>/neurosynth/decoded_terms.tsv"),
    }


# ─────────────────────────────────────────────────────────── the build ──────
def region_meta_from_ts() -> dict:
    """Names/abbrs for part ids that are NOT in regions.json (ifgop, lc), read
    from the generated structure classes — no name is ever typed by hand."""
    src = (ROOT / "packages" / "mindlink" / "structures.generated.ts")
    out = {}
    if not src.exists():
        return out
    text = src.read_text()
    for m in re.finditer(
        r'readonly id\s*=\s*"([^"]+)"\s*;([^}]*?)\}', text, re.S):
        rid, body = m.group(1), m.group(2)
        name = re.search(r'name\s*=\s*"([^"]+)"', body)
        abbr = re.search(r'abbr\s*=\s*"([^"]+)"', body)
        out[rid] = {"name": name.group(1) if name else rid,
                    "abbr": abbr.group(1) if abbr else ""}
    return out


def synonyms_for(rec: dict) -> list[str]:
    """Searchable aliases derived from the name of record (deterministic)."""
    name = (rec.get("name") or "").strip()
    out = []

    def add(s: str):
        s = s.strip().strip(",").strip()
        if len(s) >= 2 and s.lower() not in [o.lower() for o in out]:
            out.append(s)

    add(name)
    if rec.get("abbr"):
        add(rec["abbr"])
    # "BA 44 - Broca (opercular)" -> "BA 44", "Broca", "opercular"; also "ba44"
    for part in re.split(r"[-–—,()/]", name):
        add(part)
    m = re.match(r"\s*BA\s*(\d+)", name, re.I)
    if m:
        add(f"BA {m.group(1)}")
        add(f"BA{m.group(1)}")
    # Roman-numeral free, lowercase dedupe happens at the end
    seen, uniq = set(), []
    for s in out:
        k = s.lower()
        if k not in seen:
            seen.add(k)
            uniq.append(s)
    return uniq


def main() -> None:
    # ── inputs ────────────────────────────────────────────────────────────
    regions_doc = json.loads((DATA / "regions.json").read_text())
    regions_json = {r["id"]: r for r in regions_doc["regions"]}
    corr_parts = json.loads((DATA / "correlates.json").read_text())["parts"]
    knowledge_parts = json.loads((DATA / "knowledge.json").read_text())["parts"]
    groups_doc = json.loads((DATA / "region-groups.json").read_text())
    manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
    ts_meta = region_meta_from_ts()

    masters = {}
    for m in sorted(REGIONS.glob("*/master.json")):
        d = json.loads(m.read_text())
        masters[d["region"]["id"]] = d

    page_ids = {p.name for p in PAGES.iterdir() if p.is_dir() and (p / "index.html").exists()}
    universe = sorted(set(regions_json) | set(masters) | set(corr_parts) | set(knowledge_parts) | page_ids)

    # ── profiles: masters as-is; the 10 Brodmann areas computed for real ──
    profiles: dict[str, dict] = {}
    for rid, d in masters.items():
        profiles[rid] = {"terms": d["tags"]["terms"], "source": "master",
                         "studies": d.get("evidence", {}).get("neurosynthStudies"),
                         "folder": d["region"].get("folder")}

    need_decode = {rid: regions_json[rid]["mni"] for rid in regions_json
                   if rid not in profiles and regions_json[rid].get("mni")}
    computed = {}
    validation = None
    if need_decode:
        log(f"decoding {len(need_decode)} regions with no master.json from the v7 corpus ...")
        coords, sid_row, terms, vocab, gmean = _load_neurosynth()
        validation = validate_decode(coords, sid_row, terms, vocab, gmean, manifest)
        log(f"  decode implementation: {validation['identical']}/{validation['regionsChecked']} masters "
            f"reproduced identically (max|dA|={validation['maxAbsAssociationDelta']:.1e})")
        computed = decode_profiles(coords, sid_row, terms, vocab, gmean, need_decode)
    for rid, prof in computed.items():
        profiles[rid] = {"terms": prof["terms"], "source": "computed",
                         "studies": prof["studies"], "peaks": prof["peaks"], "mni": prof["mni"]}

    # ── the term vocabulary: key by lowercase, keep the display term ──────
    by_key: dict[str, dict] = {}
    for rid, prof in profiles.items():
        best_per_key: dict[str, dict] = {}
        for t in prof["terms"]:
            key = t["term"].strip().lower()
            if not key:
                continue
            prev = best_per_key.get(key)
            if prev is None or t["association"] > prev["association"] or (
                    t["association"] == prev["association"] and t["rank"] < prev["rank"]):
                best_per_key[key] = t
        for key, t in best_per_key.items():
            e = by_key.setdefault(key, {"term": t["term"].strip(), "regions": []})
            e["regions"].append({"id": rid, "w": round(float(t["association"]), 6)})

    terms_out = []
    for e in by_key.values():
        regs = sorted(e["regions"], key=lambda r: (-r["w"], r["id"]))
        terms_out.append({
            "term": e["term"],
            "n": len(regs),
            "w": round(sum(r["w"] for r in regs), 4),
            "regions": regs,
        })
    terms_out.sort(key=lambda t: (-t["n"], -t["w"], t["term"].lower()))

    # ── region cards ──────────────────────────────────────────────────────
    regions_out = []
    for rid in universe:
        rj = regions_json.get(rid, {})
        mast = masters.get(rid, {})
        ts = ts_meta.get(rid, {})
        name = rj.get("name") or mast.get("region", {}).get("name") or ts.get("name") or rid
        prof = profiles.get(rid)
        inst = {"assessor": [], "inhibitor": [], "stimulator": []}
        counts: dict[tuple[str, str], int] = {}
        for row in corr_parts.get(rid, []):
            role = row.get("role")
            if role in inst:
                counts[(role, row["instrument"])] = counts.get((role, row["instrument"]), 0) + 1
        for (role, instrument) in sorted(counts, key=lambda k: (-counts[k], k[1])):
            inst[role].append(instrument)
        top_terms = []
        if prof:
            for t in sorted(prof["terms"], key=lambda x: x["rank"])[:TOP_TERMS_PER_REGION]:
                top_terms.append(t["term"])
        regions_out.append({
            "id": rid,
            "name": name,
            "abbr": rj.get("abbr") or ts.get("abbr") or "",
            "lobe": rj.get("lobe") or "",
            "kind": rj.get("kind") or "",
            "side": rj.get("side") or mast.get("region", {}).get("side") or "",
            "mni": (prof or {}).get("mni") or rj.get("mni") or None,
            "studies": (prof or {}).get("studies"),
            "peaks": (prof or {}).get("peaks"),
            "terms": top_terms,
            "instruments": inst,
            "hasPage": rid in page_ids,
            "profile": prof["source"] if prof else None,
        })
    regions_out.sort(key=lambda r: r["id"])

    # ── circuits / groups (resolved to leaf region ids) ────────────────────
    groups_by_id = {g["id"]: g for g in groups_doc["groups"]}

    def resolve_members(gid: str, seen: set[str] | None = None) -> list[str]:
        if seen is None:
            seen = set()
        if gid in seen:
            return []
        seen.add(gid)
        g = groups_by_id.get(gid)
        if not g:
            return [gid]
        out: list[str] = []
        for m in g.get("members", []):
            for leaf in (resolve_members(m, seen) if m in groups_by_id else [m]):
                if leaf not in out:
                    out.append(leaf)
        return out

    circuits = []
    for g in groups_doc["groups"]:
        circuits.append({
            "id": g["id"],
            "label": g["label"],
            "abbr": g.get("abbr") or g["id"].upper(),
            "members": resolve_members(g["id"]),
            "relation": g.get("relation"),
            "cite": g.get("cite"),
            "desc": g.get("desc") or "",
        })

    # ── search spec + worked examples (computed here, not promised) ────────
    preview = {"terms": terms_out}
    examples = []
    for w in SEARCH_WORDS:
        hits = search_terms(preview, w, limit=6)
        examples.append({
            "query": w,
            "regions": hits[0]["n"] if hits else 0,
            "top": [{"id": r["id"], "w": r["w"]} for r in (hits[0]["regions"][:6] if hits else [])],
            "matchedTerm": hits[0]["term"] if hits else None,
            "alsoMatches": [h["term"] for h in hits[1:6]],
        })

    search_spec = {
        "termSearch": [
            "q = query.trim().toLowerCase()",
            "candidates = terms[] where term.toLowerCase().includes(q)   // substring; prefix is the special case",
            "rank key (ascending): exact = term.toLowerCase() === q ? 0 : 1",
            "                      prefix = term.toLowerCase().startsWith(q) ? 0 : 1",
            "                      n desc, then w desc, then term asc",
            "pick a term -> its regions[] is ALREADY ranked by association weight desc; render as-is",
        ],
        "regionNameSearch": [
            "use search-index.json; match q against name, abbr and synonyms[]",
            "rank: exact field match, then prefix, then substring, then name asc",
        ],
        "fields": {
            "terms[].n": "number of regions whose decoded profile carries this term",
            "terms[].w": "sum of the region association weights (rounded 4dp)",
            "terms[].regions[].w": "this region's Neurosynth v7 association for the term (6dp, as on disk)",
            "regions[].terms": f"top {TOP_TERMS_PER_REGION} decoded terms by rank",
            "regions[].profile": "master = read from master.json tags.terms; computed = decoded here; null = no profile on record",
        },
        "workedExamples": examples,
    }

    meta = {
        "generated": f"gen-correlate-index.py ({datetime.now().strftime('%Y-%m-%d %H:%M')} local)",
        "sources": {
            "profileOfRecord": "packages/mindlink/regions/*/master.json tags.terms (Neurosynth v7 decoded association)",
            "regionAtlas": "public/assets/brain/data/regions.json (120 regions)",
            "instrumentMatrix": "public/assets/brain/data/correlates.json (parts[rid] -> {instrument, role})",
            "circuits": "public/assets/brain/data/region-groups.json (groups[])",
            "pageOfRecord": "public/regions/<rid>/index.html",
            "neurosynthCorpus": f"corpus/neurosynth/repo v{NS_VERSION} (coordinates + tfidf features + vocabulary)",
        },
        "counts": {
            "regions": len(regions_out),
            "regionsWithProfile": sum(1 for r in regions_out if r["profile"]),
            "regionsWithMasterProfile": sum(1 for r in regions_out if r["profile"] == "master"),
            "regionsWithComputedProfile": sum(1 for r in regions_out if r["profile"] == "computed"),
            "regionsWithNoProfile": sum(1 for r in regions_out if not r["profile"]),
            "termVocabulary": len(terms_out),
            "termRegionPairs": sum(t["n"] for t in terms_out),
            "circuits": len(circuits),
            "regionsWithPage": sum(1 for r in regions_out if r["hasPage"]),
            "instruments": len({i for r in regions_out for role in r["instruments"] for i in r["instruments"][role]}),
        },
        "decodeImplementation": {
            "roiLaw": f">=1 reported MNI peak within {ROI_MM:.0f} mm of the coordinate of record",
            "association": "mean tfidf term weight over the ROI studies minus the global mean; top 250",
            "computedFor": sorted(computed),
            "validation": validation,
        },
        "search": search_spec,
    }

    index = {"meta": meta, "terms": terms_out, "regions": regions_out, "circuits": circuits}
    OUT_INDEX.write_text(json.dumps(index, separators=(",", ":")) + "\n")

    # ── plain region-name search ──────────────────────────────────────────
    search_rows = []
    for r in regions_out:
        search_rows.append({
            "rid": r["id"],
            "name": r["name"],
            "abbr": r["abbr"],
            "lobe": r["lobe"],
            "kind": r["kind"],
            "side": r["side"],
            "synonyms": synonyms_for({"name": r["name"], "abbr": r["abbr"]}),
            "hasPage": r["hasPage"],
        })
    search_doc = {
        "meta": {
            "generated": meta["generated"],
            "generator": "scripts/gen-correlate-index.py",
            "source": "public/assets/brain/data/regions.json + the part names in packages/mindlink/structures.generated.ts",
            "count": len(search_rows),
            "algorithm": search_spec["regionNameSearch"],
        },
        "regions": search_rows,
    }
    OUT_SEARCH.write_text(json.dumps(search_doc, separators=(",", ":")) + "\n")

    c = meta["counts"]
    log(f"correlate-index.json  {OUT_INDEX.stat().st_size:>9,} bytes · "
        f"regions {c['regions']} (profiles {c['regionsWithProfile']}: master {c['regionsWithMasterProfile']}, "
        f"computed {c['regionsWithComputedProfile']}) · terms {c['termVocabulary']} · pairs {c['termRegionPairs']} · "
        f"circuits {c['circuits']}")
    log(f"search-index.json     {OUT_SEARCH.stat().st_size:>9,} bytes · rows {len(search_rows)}")
    log("")
    report_searches(index, OUT_SEARCH)


# ────────────────────────────────────────────────── reference search (spec) ──
def search_terms(index: dict, q: str, limit: int = 12) -> list[dict]:
    """The reference implementation of the term search the UI lane implements."""
    q = (q or "").strip().lower()
    if not q:
        return []
    hits = []
    for t in index["terms"]:
        low = t["term"].lower()
        if q not in low:
            continue
        exact = 0 if low == q else 1
        prefix = 0 if low.startswith(q) else 1
        hits.append((exact, prefix, -t["n"], -t["w"], low, t))
    hits.sort(key=lambda r: r[:5])
    return [h[5] for h in hits[:limit]]


def search_regions(search_doc: dict, q: str, limit: int = 12) -> list[dict]:
    q = (q or "").strip().lower()
    if not q:
        return []
    hits = []
    for r in search_doc["regions"]:
        fields = [r["name"], r["abbr"]] + r["synonyms"]
        best = None
        for f in fields:
            fl = f.lower()
            if fl == q:
                cand = 0
            elif fl.startswith(q):
                cand = 1
            elif q in fl:
                cand = 2
            else:
                continue
            if best is None or cand < best:
                best = cand
        if best is not None:
            hits.append((best, r["name"].lower(), r))
    hits.sort(key=lambda x: x[:2])
    return [h[2] for h in hits[:limit]]


def report_searches(index: dict, search_path: Path) -> None:
    search_doc = json.loads(search_path.read_text())
    names = {r["id"]: r["name"] for r in index["regions"]}
    print("─" * 96)
    print("TERM SEARCH — reference implementation over the written correlate-index.json")
    print("─" * 96)
    for w in SEARCH_WORDS:
        hits = search_terms(index, w, limit=4)
        if not hits:
            print(f'  "{w}": no term in the vocabulary matches')
            continue
        lead = hits[0]
        top = ", ".join(f"{r['id']}={r['w']:.5f}" for r in lead["regions"][:8])
        print(f'  "{w}": {lead["term"]!r} -> {lead["n"]} regions | top: {top}')
        if len(hits) > 1:
            print(f'        also: ' + ", ".join(f'{h["term"]!r}({h["n"]})' for h in hits[1:4]))
    print()
    print("REGION-NAME SEARCH — reference implementation over search-index.json")
    for w in ["amygdala", "broca", "ba44", "hip", "locus", "angular gyrus"]:
        hits = search_regions(search_doc, w, limit=4)
        print(f'  "{w}": ' + ("; ".join(f'{h["name"]} [{h["rid"]}]' for h in hits) or "—"))
    print()
    print(f"region rows with a page: {sum(1 for r in search_doc['regions'] if r['hasPage'])}/{len(search_doc['regions'])}")
    print(f"regions with no decoded profile: "
          f"{[r['id'] for r in index['regions'] if not r['profile']]}")


def verify() -> None:
    index = json.loads(OUT_INDEX.read_text())
    print(f"correlate-index.json {OUT_INDEX.stat().st_size:,} bytes")
    print(f"  meta: {json.dumps(index['meta']['counts'])}")
    v = index["meta"]["decodeImplementation"]["validation"]
    if v:
        print(f"  decode validation: {v['identical']}/{v['regionsChecked']} identical, "
              f"max|dA|={v['maxAbsAssociationDelta']:.1e}, mismatches={v['mismatches']}")
    print(f"  terms: {len(index['terms'])}, regions: {len(index['regions'])}, circuits: {len(index['circuits'])}")
    report_searches(index, OUT_SEARCH)


if __name__ == "__main__":
    if "--verify" in sys.argv:
        verify()
    else:
        main()
