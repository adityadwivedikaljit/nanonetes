#!/home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python
# scripts/fetch_open_tier_parallel.py — THE PARALLEL OPEN TIER (CEO order
# 2026-10-08: "get it done and not lie about whats going on"). The serial
# fetcher burned 60-90s per paywalled DOI and delivered ~0.5 downloads/min.
# This lane: a 10-worker thread pool over the remaining unique-DOI worklist;
# ladder = Europe PMC OA full-text XML → Unpaywall PDF → Semantic Scholar PDF
# (Anna's belongs to the Chrome lane). Bytes are written to the shared cache
# and hardlinked into every region citing the DOI; the journal is per-paper
# and thread-safe; the dashboard counts FULL TEXTS ONLY.
#
# Run: corpus/.venv/bin/python scripts/fetch_open_tier_parallel.py [workers]
import subprocess
import sys
import json
import re
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "corpus" / "papers-cache"
JOURNAL = CACHE / "journal.jsonl"
CACHE_MANIFEST = CACHE / "manifest.tsv"
REGIONS = ROOT / "packages" / "mindlink" / "regions"
UA = {"User-Agent": "MindLink/0.1 (research-corpus builder; contact: dwikaljit@gmail.com)"}
WORKERS = int(sys_argv[1]) if (sys_argv := __import__("sys").argv)[1:] else 10

log = lambda *a: print(time.strftime("%H:%M:%S"), *a, flush=True)

_lock = threading.Lock()
_journal = JOURNAL.open("a")
_state = {"n": 0, "full": 0}
_t0 = time.time()

def cache_key(doi: str) -> str:
    return "".join(c if (c.isalnum() or c in ".-") else "_" for c in doi.lower())

def journal(doi, status, source="", file=""):
    with _lock:
        _journal.write(json.dumps({"ts": time.time(), "doi": doi, "status": status, "source": source, "file": file}) + "\n")
        _journal.flush()

def get(url, **kw):
    return requests.get(url, headers=UA, timeout=kw.pop("timeout", 20), **kw)

def fetch_paper(doi: str):
    """The ladder, with bytes written to the cache. Returns (status, source, file)."""
    key = cache_key(doi)
    try:
        # 1. Europe PMC open access: full-text XML (the workhorse)
        r = get("https://www.ebi.ac.uk/europepmc/webservices/rest/search",
                params={"query": f'DOI:"{doi}"', "format": "json", "pageSize": 1})
        hits = r.json().get("resultList", {}).get("result", [])
        if hits and hits[0].get("isOpenAccess") == "Y" and hits[0].get("pmcid"):
            pmcid = hits[0]["pmcid"]
            r2 = get(f"https://www.ebi.ac.uk/europepmc/webservices/rest/{pmcid}/fullTextXML", timeout=30)
            if r2.ok and len(r2.content) > 10000 and r2.content[:1] == b"<":
                (CACHE / f"{key}.xml").write_bytes(r2.content)
                return "xml", "europepmc-oa", f"{key}.xml"
        # 2. Unpaywall PDF
        r = get(f"https://api.unpaywall.org/v2/{doi}", params={"email": "dwikaljit@gmail.com"})
        if r.ok:
            loc = (r.json().get("best_oa_location") or {})
            url = loc.get("url_for_pdf")
            if url:
                r2 = get(url, timeout=40)
                if r2.ok and r2.content[:4] == b"%PDF" and len(r2.content) > 20000:
                    (CACHE / f"{key}.pdf").write_bytes(r2.content)
                    return "pdf", "unpaywall", f"{key}.pdf"
        # 3. Semantic Scholar OA PDF
        r = get(f"https://api.semanticscholar.org/graph/v1/paper/DOI:{doi}", params={"fields": "openAccessPdf"})
        if r.ok:
            url = (r.json().get("openAccessPdf") or {}).get("url")
            if url:
                r2 = get(url, timeout=40)
                if r2.ok and r2.content[:4] == b"%PDF" and len(r2.content) > 20000:
                    (CACHE / f"{key}.pdf").write_bytes(r2.content)
                    return "pdf", "semantic-scholar", f"{key}.pdf"
        # 4. OpenAlex — every known location of the work (repository copies
        #    Unpaywall misses), no captcha, no key
        r = get(f"https://api.openalex.org/works/doi:{doi}")
        if r.ok:
            w = r.json()
            locs = [loc.get("pdf_url") for loc in w.get("locations", []) if loc.get("pdf_url")]
            best = (w.get("best_oa_location") or {}).get("pdf_url")
            if best and best not in locs:
                locs.insert(0, best)
            for url in locs[:3]:
                r2 = get(url.replace("&amp;", "&"), timeout=40)
                if r2.ok and r2.content[:4] == b"%PDF" and len(r2.content) > 20000:
                    (CACHE / f"{key}.pdf").write_bytes(r2.content)
                    return "pdf", "openalex", f"{key}.pdf"
        # 5. citation_pdf_url — the publisher's own declared PDF (Nature/PLoS/
        #    Frontiers/MDPI expose it on the landing page)
        try:
            r = get(f"https://doi.org/{doi}", timeout=30)
            if r.ok:
                metas = re.findall(r'<meta[^>]*(?:name|property)="citation_pdf_url"[^>]*content="([^"]+)"', r.text) + \
                        re.findall(r'<meta[^>]*content="([^"]+)"[^>]*(?:name|property)="citation_pdf_url"', r.text)
                if metas:
                    r2 = get(metas[0].replace("&amp;", "&"), timeout=40)
                    if r2.ok and r2.content[:4] == b"%PDF" and len(r2.content) > 20000:
                        (CACHE / f"{key}.pdf").write_bytes(r2.content)
                        return "pdf", "citation-pdf-url", f"{key}.pdf"
        except Exception:
            pass
    except Exception:
        return "error", "", ""
    return "not-found", "", ""

def link_regions(doi: str, file: str, doi_regions: dict):
    src = CACHE / file
    for folder in doi_regions.get(doi.lower(), []):
        d = REGIONS / folder / "papers"
        d.mkdir(exist_ok=True)
        try:
            (d / file).hardlink_to(src)
        except Exception:
            try:
                (d / file).write_bytes(src.read_bytes())
            except Exception:
                pass

def main():
    have = set()
    if CACHE_MANIFEST.exists():
        for line in CACHE_MANIFEST.read_text().splitlines()[1:]:
            p = line.split("\t")
            if len(p) >= 2 and p[0] and p[1] in ("pdf", "xml"):
                have.add(p[0].lower())
    if JOURNAL.exists():
        for line in JOURNAL.read_text().splitlines():
            try:
                j = json.loads(line)
                if j.get("status") in ("pdf", "xml"):
                    have.add(j["doi"].lower())
            except Exception:
                pass
    manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
    doi_regions = {}
    dois = set()
    for r in manifest:
        st = REGIONS / r["folder"] / "neurosynth" / "studies.tsv"
        if st.exists():
            for line in st.read_text().splitlines()[1:]:
                p = line.split("\t")
                if len(p) >= 6 and p[5].strip():
                    doi = p[5].strip().lower()
                    dois.add(doi)
                    doi_regions.setdefault(doi, []).append(r["folder"])
    # round-robin by region: every region climbs together (the per-region
    # target is 100, not alphabetical exhaustion)
    by_region = []
    for r in manifest:
        st = REGIONS / r["folder"] / "neurosynth" / "studies.tsv"
        if st.exists():
            rl = []
            for line in st.read_text().splitlines()[1:]:
                p2 = line.split("\t")
                if len(p2) >= 6 and p2[5].strip():
                    d = p2[5].strip().lower()
                    if d not in have:
                        rl.append(d)
            by_region.append(rl)
    work = []
    i = 0
    while True:
        added = False
        for rl in by_region:
            if i < len(rl):
                work.append(rl[i])
                added = True
        if not added:
            break
        i += 1
    dedup = list(dict.fromkeys(work))
    work = dedup
    # --errors-only: retry the DOIs whose latest journal status is "error" —
    # rate-limit collateral from over-parallel passes is not absence
    if "--errors-only" in sys_argv:
        last = {}
        for line in JOURNAL.read_text().splitlines():
            try:
                j = json.loads(line)
                last[j["doi"].lower()] = j.get("status", "")
            except Exception:
                pass
        work = sorted(d for d, st in last.items() if st == "error" and d in dois)
        log(f"errors-only retry: {len(work)} DOI attempts ended in error")
    log(f"worklist: {len(work)} of {len(dois)} unique DOIs (fetched {len(have)}) — {WORKERS} workers")
    if not work:
        return

    def work_one(doi):
        status, source, file = fetch_paper(doi)
        journal(doi, status, source, file)
        if file:
            link_regions(doi, file, doi_regions)
        with _lock:
            _state["n"] += 1
            n = _state["n"]
            if status in ("pdf", "xml"):
                _state["full"] += 1
                full = _state["full"]
            else:
                full = _state["full"]
        if n % 25 == 0:
            mins = (time.time() - _t0) / 60
            log(f"{n}/{len(work)} attempted · {full} full texts · {full/max(mins,0.01):.1f} FULL TEXTS/min")

    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        futures = [ex.submit(work_one, d) for d in work]
        for f in as_completed(futures):
            f.result()
    mins = (time.time() - _t0) / 60
    log(f"PASS COMPLETE — {len(work)} attempted, {_state['full']} full texts, {_state['full']/max(mins,0.01):.1f} full texts/min over {mins:.0f} min")

if __name__ == "__main__":
    main()
    # THE MIRROR-STAMP LAW (2026-10-22): a lane that adds papers without rebuilding
    # the masters leaves the public pages lying politely. Never remove this call.
    subprocess.run([sys.executable, str(Path(__file__).resolve().parent / "after_harvest.py"),
                    "open-tier ladder"], check=False)
