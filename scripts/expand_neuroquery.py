#!/home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python
# scripts/expand_neuroquery.py — THE NIGHT LANE (CEO order 2026-10-09:
# "work until we have the corpora... I need PDFs").
#
# The NeuroQuery corpus holds 13,459 studies whose ids are PMIDs — a second
# corpus beyond the 12,970 already walked. This lane:
#   1. takes every NQ PMID not already in the Neurosynth corpus
#   2. asks Europe PMC for each (one call: DOI + OA flag + PMCID)
#   3. open-access ones get their full-text XML immediately
#   4. DOI-bearing ones run the full open ladder (Unpaywall → S2 → OpenAlex)
# Everything lands in the shared cache + journal (the dashboard counts it)
# and hardlinks into every region whose NeuroQuery slice cites the PMID.
#
# Run: corpus/.venv/bin/python scripts/expand_neuroquery.py [workers]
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
NQ = ROOT / "corpus" / "neuroquery" / "repo" / "data"
REGIONS = ROOT / "packages" / "mindlink" / "regions"
UA = {"User-Agent": "MindLink/0.1 (research-corpus builder; contact: dwikaljit@gmail.com)"}
WORKERS = int(sys.argv[1]) if len(sys.argv) > 1 else 8

log = lambda *a: print(time.strftime("%H:%M:%S"), *a, flush=True)
_lock = threading.Lock()
_journal = JOURNAL.open("a")
_state = {"n": 0, "full": 0}
_t0 = time.time()

def journal(pmid, status, source="", file=""):
    with _lock:
        _journal.write(json.dumps({"ts": time.time(), "doi": f"pmid:{pmid}", "status": status, "source": source, "file": file}) + "\n")
        _journal.flush()

def get(url, **kw):
    return requests.get(url, headers=UA, timeout=kw.pop("timeout", 20), **kw)

def key_for(pmid, doi=""):
    return ("pmid-" + pmid) if not doi else "".join(c if (c.isalnum() or c in ".-") else "_" for c in doi.lower())

def fetch_by_pmid(pmid):
    """Europe PMC by EXT_ID: DOI + OA + PMCID in one call, then the ladder."""
    try:
        r = get("https://www.ebi.ac.uk/europepmc/webservices/rest/search",
                params={"query": f"EXT_ID:{pmid}", "format": "json", "pageSize": 1})
        hits = r.json().get("resultList", {}).get("result", [])
        if not hits:
            return "not-found", "", ""
        h = hits[0]
        doi = (h.get("doi") or "").strip()
        pmcid = h.get("pmcid")
        is_oa = h.get("isOpenAccess") == "Y"
        key = key_for(pmid, doi)
        if is_oa and pmcid:
            r2 = get(f"https://www.ebi.ac.uk/europepmc/webservices/rest/{pmcid}/fullTextXML", timeout=30)
            if r2.ok and len(r2.content) > 10000 and r2.content[:1] == b"<":
                (CACHE / f"{key}.xml").write_bytes(r2.content)
                return "xml", "europepmc-oa-pmid", f"{key}.xml"
        if doi:
            r2 = get(f"https://api.unpaywall.org/v2/{doi}", params={"email": "dwikaljit@gmail.com"})
            if r2.ok:
                loc = (r2.json().get("best_oa_location") or {})
                url = loc.get("url_for_pdf")
                if url:
                    r3 = get(url, timeout=40)
                    if r3.ok and r3.content[:4] == b"%PDF" and len(r3.content) > 20000:
                        (CACHE / f"{key}.pdf").write_bytes(r3.content)
                        return "pdf", "unpaywall", f"{key}.pdf"
            r2 = get(f"https://api.openalex.org/works/doi:{doi}")
            if r2.ok:
                w = r2.json()
                locs = [l.get("pdf_url") for l in w.get("locations", []) if l.get("pdf_url")]
                for url in locs[:2]:
                    r3 = get(url.replace("&amp;", "&"), timeout=40)
                    if r3.ok and r3.content[:4] == b"%PDF" and len(r3.content) > 20000:
                        (CACHE / f"{key}.pdf").write_bytes(r3.content)
                        return "pdf", "openalex", f"{key}.pdf"
    except Exception:
        return "error", "", ""
    return "not-found", "", ""

def main():
    nq_meta = pd_read()
    # pmids already covered by the neurosynth corpus (ids are pmids of record)
    ns_ids = set()
    ns_meta = ROOT / "corpus" / "neurosynth" / "repo" / f"data-neurosynth_version-7_metadata.tsv.gz"
    import pandas as pd
    ns = pd.read_csv(ns_meta, sep="\t", dtype=str)
    ns_ids = set(ns["id"].astype(str))
    have = set()
    if JOURNAL.exists():
        for line in JOURNAL.read_text().splitlines():
            try:
                j = json.loads(line)
                have.add(j.get("doi", ""))
            except Exception:
                pass
    # region mapping: pmid → folders (from the per-region neuroquery slices)
    pmid_regions = {}
    for e in REGIONS.iterdir():
        f = e / "neuroquery" / "studies.tsv"
        if f.exists():
            for line in f.read_text().splitlines()[1:]:
                p = line.split("\t")
                if p and p[0].strip():
                    pmid_regions.setdefault(p[0].strip(), []).append(e.name)
    work = [pid for pid in nq_meta if pid not in ns_ids and f"pmid:{pid}" not in have]
    log(f"worklist: {len(work)} new PMIDs (NQ total {len(nq_meta)}, overlap with neurosynth {len(nq_meta)-len(work)}) — {WORKERS} workers")

    def work_one(pmid):
        status, source, file = fetch_by_pmid(pmid)
        journal(pmid, status, source, file)
        if file:
            src = CACHE / file
            for folder in pmid_regions.get(pmid, [])[:12]:
                d = REGIONS / folder / "papers"
                try:
                    d.mkdir(exist_ok=True)
                    (d / file).hardlink_to(src)
                except Exception:
                    pass
        with _lock:
            _state["n"] += 1
            n = _state["n"]
            if status in ("pdf", "xml"):
                _state["full"] += 1
                full = _state["full"]
            else:
                full = _state["full"]
        if n % 50 == 0:
            mins = (time.time() - _t0) / 60
            log(f"{n}/{len(work)} · {full} full texts · {full/max(mins,0.01):.1f} FULL/min")

    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        futures = [ex.submit(work_one, p) for p in work]
        for f in as_completed(futures):
            f.result()
    mins = (time.time() - _t0) / 60
    log(f"NIGHT LANE PASS COMPLETE — {len(work)} PMIDs, {_state['full']} full texts, {_state['full']/max(mins,0.01):.1f}/min over {mins:.0f} min")

def pd_read():
    import pandas as pd
    df = pd.read_csv(NQ / "data-neuroquery_version-1_metadata.tsv.gz", sep="\t", dtype=str)
    return [x for x in df["id"].astype(str).tolist() if x.strip()]

if __name__ == "__main__":
    main()
    # THE MIRROR-STAMP LAW (2026-10-22): a lane that adds papers without rebuilding
    # the masters leaves the public pages lying politely. Never remove this call.
    subprocess.run([sys.executable, str(Path(__file__).resolve().parent / "after_harvest.py"),
                    "NeuroQuery lane"], check=False)
