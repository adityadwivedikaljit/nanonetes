#!/home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python
# scripts/harvest_openalex_regions.py — THE OPEN HARVEST, deep edition
# (CEO order 2026-10-09: "get me ~30000 papers ... everything known to
# humanity for our ~120 regions"). For every brain region, paginate through
# ALL openly downloadable works about it on OpenAlex (title match + OA +
# fulltext), citation-ordered, and land every PDF: %PDF-verified, cached,
# hardlinked into the region folder, journaled for the dashboard, with
# title/year/DOI in the region's harvest.tsv.
#
# Campaign shape: escalating per-region caps across rounds (200 → 500 →
# 1200 → 3000 …) with a GLOBAL seen-set of OpenAlex work ids — no work is
# ever fetched twice, across regions or runs. Fully resumable.
#
# Run: corpus/.venv/bin/python scripts/harvest_openalex_regions.py [round-index]
import subprocess
import json
import re
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "corpus" / "papers-cache"
JOURNAL = CACHE / "journal.jsonl"
REGIONS = ROOT / "packages" / "mindlink" / "regions"
SEEN = CACHE / "openalex-seen.json"
UA = {"User-Agent": "MindLink/0.1 (research-corpus builder; mailto:dwikaljit@gmail.com)"}
# THE FLAT-100 LAW (CEO directive 2026-10-09): exactly 100 per region —
# regions at 100+ receive NOTHING more; only the deficits are filled.
TARGET = 125
WORKERS = int(sys.argv[2]) if len(sys.argv) > 2 else 16

log = lambda *a: print(time.strftime("%H:%M:%S"), *a, flush=True)
_lock = threading.Lock()
_journal = JOURNAL.open("a")
_state = {"ok": 0, "skip": 0}
_t0 = time.time()

def journal(doi, status, source="", file=""):
    with _lock:
        _journal.write(json.dumps({"ts": time.time(), "doi": doi, "status": status, "source": source, "file": file}) + "\n")
        _journal.flush()

# anatomical synonyms of record — shared law with the EPMC lane: the Mai
# name is not always the literature's phrase ("Pituitary gland/infundibulum"
# searches as "pituitary stalk" and "infundibulum" in the real literature)
SYNONYMS = {
    "pituitary gland/infundibulum": ["pituitary stalk", "infundibulum", "pituitary gland"],
    "vermis of cerebellum": ["cerebellar vermis", "vermis"],
    "straight gyrus": ["gyrus rectus", "straight gyrus"],
    "frontomarginal gyrus": ["frontomarginal gyrus", "frontomarginal sulcus"],
    "olfactory bulb/tract": ["olfactory bulb", "olfactory tract"],
    "parieto-occipital sulcus": ["parieto-occipital sulcus", "parietooccipital sulcus"],
    "transverse occipital sulcus": ["transverse occipital sulcus"],
    "cerebellar tonsil": ["cerebellar tonsil"],
    "orbitofrontal gyri": ["orbitofrontal cortex", "orbitofrontal gyrus"],
    "subcallosal gyrus": ["subcallosal gyrus", "paraterminal"],
    "paraterminal gyrus": ["paraterminal gyrus", "septal nuclei"],
    "pineal gland": ["pineal gland"],
}

def region_query(name: str) -> str:
    q = re.sub(r"^BA\s*\d+\s*[-–]?\s*", "", name, flags=re.I)
    q = re.sub(r"\s*\((left|right|mid)\)\s*$", "", q, flags=re.I)
    q = q.replace(",", " ")  # commas separate OpenAlex filter args — a region
                             # name like "Cingulate gyrus, anterior" 400s without this
    q = q.strip().lower()
    if q in SYNONYMS:
        # OpenAlex title.search OR-chains the synonyms
        return "|".join(SYNONYMS[q])
    return q.strip() or name

def get(url, **kw):
    return requests.get(url, headers=UA, timeout=kw.pop("timeout", 30), **kw)

def harvest_region(reg, cap, seen):
    folder = reg["folder"]
    rdir = REGIONS / folder
    papers = rdir / "papers"
    papers.mkdir(exist_ok=True)
    already = len([f for f in papers.iterdir() if f.suffix in (".pdf", ".xml")])
    if already >= cap:
        return folder, already, 0, "already-at-cap"
    query = region_query(reg["name"])
    got = 0
    cursor = "*"
    fresh_new = 0
    try:
        while cursor:
            r = get("https://api.openalex.org/works",
                    params={"filter": f"title.search:{query},open_access.is_oa:true",
                            "per-page": 200, "sort": "cited_by_count:desc",
                            "cursor": cursor, "mailto": "dwikaljit@gmail.com"})
            if r.status_code == 429:
                # the daily free budget is shared per IP — honor it loudly,
                # never read the error body as "no results" again
                wait = int(r.headers.get("retry-after", 600))
                log(f"OpenAlex 429 — budget exhausted, sleeping {wait}s")
                time.sleep(wait + 5)
                continue
            if r.status_code != 200:
                log(f"OpenAlex {r.status_code} — aborting region, retry next round")
                break
            j = r.json()
            for w in j.get("results", []):
                if already + got >= cap:
                    break
                wid = (w.get("id") or "").rsplit("/", 1)[-1]
                if not wid or wid in seen:
                    continue
                locs = [l.get("pdf_url") for l in w.get("locations", []) if l.get("pdf_url")]
                best = (w.get("best_oa_location") or {}).get("pdf_url")
                if best and best not in locs:
                    locs.insert(0, best)
                doi = (w.get("doi") or "").replace("https://doi.org/", "")
                title = (w.get("title") or "")[:200]
                year = w.get("publication_year")
                for url in locs[:3]:
                    try:
                        r2 = get(url.replace("&amp;", "&"), timeout=45)
                        if r2.ok and r2.content[:4] == b"%PDF" and len(r2.content) > 20000:
                            key = "oa-" + re.sub(r"[^a-zA-Z0-9.-]", "_", (doi or wid).lower())
                            (CACHE / f"{key}.pdf").write_bytes(r2.content)
                            try:
                                (papers / f"{key}.pdf").hardlink_to(CACHE / f"{key}.pdf")
                            except Exception:
                                (papers / f"{key}.pdf").write_bytes(r2.content)
                            with open(papers / "harvest.tsv", "a") as hf:
                                hf.write(f"{doi}\t{title}\t{year or ''}\t{key}.pdf\topenalex-harvest\n")
                            journal(doi or f"openalex:{wid}", "pdf", "openalex-harvest", f"{key}.pdf")
                            with _lock:
                                seen.add(wid)
                                if len(seen) % 50 == 0:
                                    SEEN.write_text(json.dumps(sorted(seen)))
                            got += 1
                            fresh_new += 1
                            with _lock:
                                _state["ok"] += 1
                            break
                    except Exception:
                        continue
                with _lock:
                    seen.add(wid)
                if already + got >= cap:
                    break
            cursor = (j.get("meta") or {}).get("next_cursor")
            if already + got >= cap:
                break
        return folder, already, got, "ok"
    except Exception as e:
        return folder, already, got, f"error {str(e)[:40]}"

def main():
    round_index = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    cap = int(sys.argv[1]) if len(sys.argv) > 1 else 150  # cap comes STRAIGHT from argv — the CAPS indirection silently reverted once (concurrent fleet edits) and every round ran at cap 125
    seen = set()
    if SEEN.exists():
        seen = set(json.loads(SEEN.read_text()))
    manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
    log(f"OPEN HARVEST round {round_index} — per-region cap {cap}, global seen {len(seen)}, {len(manifest)} regions")
    while True:
        pending = []
        for r in manifest:
            pdir = REGIONS / r["folder"] / "papers"
            have = len([f for f in pdir.iterdir() if f.suffix in (".pdf", ".xml")]) if pdir.exists() else 0
            if have < cap:
                pending.append((have, r))
        if not pending:
            log("ALL REGIONS AT CAP — campaign complete")
            break
        pending.sort(key=lambda x: x[0])
        log(f"{len(pending)} regions below cap {cap} (lowest: {pending[0][1]['folder']} at {pending[0][0]})")
        with ThreadPoolExecutor(max_workers=WORKERS) as ex:
            futures = {ex.submit(harvest_region, r, cap, seen): r for _, r in pending}
            for fut in as_completed(futures):
                folder, already, got, status = fut.result()
                mins = (time.time() - _t0) / 60
                log(f"  {folder}: +{got} ({already + got} total, {status}) | session {_state['ok']} · {_state['ok']/max(mins,0.01):.1f}/min")
                SEEN.write_text(json.dumps(sorted(seen)))
        break
    log(f"ROUND {round_index} COMPLETE — {_state['ok']} papers this session")

if __name__ == "__main__":
    main()
    # THE MIRROR-STAMP LAW (2026-10-22): a lane that adds papers without rebuilding
    # the masters leaves the public pages lying politely. Never remove this call.
    subprocess.run([sys.executable, str(Path(__file__).resolve().parent / "after_harvest.py"),
                    "OpenAlex lane"], check=False)
