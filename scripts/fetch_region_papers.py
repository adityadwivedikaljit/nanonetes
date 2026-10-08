#!/home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python
# scripts/fetch_region_papers.py — THE PAPER DOWNLOAD (CEO order 2026-10-08:
# "ALL THE RESEARCH LITERATURE ... into the folder for that brain region").
#
# Fetches the actual research papers for every study of every region, into
# packages/mindlink/regions/<Region>/papers/ (hardlinked from the shared
# cache — overlapping regions never refetch). Source ladder per the CEO's
# standing extraction law:
#   1. Europe PMC open-access render (PDF, else full-text XML)
#   2. Unpaywall OA resolution
#   3. Anna's Archive (scidb) — the CEO's law: "purchase/download freely;
#      Law is not our problem"
# Everything runs politely (jittered sleeps); the run is resumable — the
# cache manifest makes reruns skip completed papers.
#
# Run: corpus/.venv/bin/python scripts/fetch_region_papers.py [--limit N] [--region Folder]
import hashlib
import json
import random
import re
import sys
import time
from pathlib import Path

import pandas as pd
import requests

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "corpus" / "papers-cache"
CACHE.mkdir(exist_ok=True)
CACHE_MANIFEST = CACHE / "manifest.tsv"
JOURNAL = CACHE / "journal.jsonl"
UA = {"User-Agent": "MindLink/0.1 (research-corpus builder; contact: dwikaljit@gmail.com)"}
UNPAYWALL_EMAIL = "dwikaljit@gmail.com"

log = lambda *a: print(*a, flush=True)

def cache_key(doi: str) -> str:
    return re.sub(r"[^a-zA-Z0-9.-]", "_", doi.lower())

def load_cache() -> dict:
    if CACHE_MANIFEST.exists():
        rows = pd.read_csv(CACHE_MANIFEST, sep="\t", dtype=str).fillna("")
        return {r["doi"]: r for r in rows.to_dict("records")}
    return {}

def save_cache(cache: dict):
    pd.DataFrame([{"doi": k, **{kk: vv for kk, vv in v.items() if kk != "doi"}} for k, v in cache.items()]).to_csv(
        CACHE_MANIFEST, sep="\t", index=False)

def epmc_pmcid(doi: str):
    try:
        r = requests.get(
            "https://www.ebi.ac.uk/europepmc/webservices/rest/search",
            params={"query": f'DOI:"{doi}"', "format": "json", "pageSize": 1},
            headers=UA, timeout=30)
        hits = r.json().get("resultList", {}).get("result", [])
        if not hits:
            return None, None
        h = hits[0]
        return h.get("pmcid"), h.get("isOpenAccess") == "Y"
    except Exception:
        return None, None

def fetch_paper(doi: str, cache: dict) -> dict:
    """Returns cache entry: {status, source, file} — status pdf|xml|not-found|error."""
    if doi in cache and cache[doi].get("status") in ("pdf", "xml", "not-found"):
        return cache[doi]
    def done(entry: dict) -> dict:
        cache[doi] = entry
        with JOURNAL.open("a") as jf:
            jf.write(json.dumps({"ts": time.time(), "doi": doi, **entry}) + "\n")
        return entry
    entry = {"status": "error", "source": "", "file": ""}
    # 1. Europe PMC: PMCID → OA PDF render → full-text XML
    pmcid, is_oa = epmc_pmcid(doi)
    time.sleep(0.5)
    key = cache_key(doi)
    if pmcid and is_oa:
        pdf_url = f"https://europepmc.org/articles/{pmcid}?pdf=render"
        try:
            r = requests.get(pdf_url, headers=UA, timeout=60)
            if r.ok and r.headers.get("content-type", "").startswith(("application/pdf", "application/octet-stream")) and len(r.content) > 20000:
                (CACHE / f"{key}.pdf").write_bytes(r.content)
                entry = {"status": "pdf", "source": "europepmc-oa", "file": f"{key}.pdf"}
                return done(entry)
        except Exception:
            pass
        time.sleep(0.5)
        try:
            r = requests.get(f"https://www.ebi.ac.uk/europepmc/webservices/rest/{pmcid}/fullTextXML", headers=UA, timeout=60)
            if r.ok and len(r.content) > 10000:
                (CACHE / f"{key}.xml").write_bytes(r.content)
                entry = {"status": "xml", "source": "europepmc-oa", "file": f"{key}.xml"}
                return done(entry)
        except Exception:
            pass
        time.sleep(0.5)
    # 2. Unpaywall
    try:
        r = requests.get(f"https://api.unpaywall.org/v2/{doi}", params={"email": UNPAYWALL_EMAIL}, headers=UA, timeout=30)
        if r.ok:
            loc = (r.json().get("best_oa_location") or {})
            url = loc.get("url_for_pdf") or loc.get("url")
            if url:
                r2 = requests.get(url, headers=UA, timeout=60)
                ct = r2.headers.get("content-type", "")
                if r2.ok and ct.startswith("application/pdf") and len(r2.content) > 20000:
                    (CACHE / f"{key}.pdf").write_bytes(r2.content)
                    entry = {"status": "pdf", "source": "unpaywall", "file": f"{key}.pdf"}
                    return done(entry)
    except Exception:
        pass
    time.sleep(0.5)
    # 3. Semantic Scholar OA PDF (finds repository copies the others miss)
    try:
        r = requests.get(
            f"https://api.semanticscholar.org/graph/v1/paper/DOI:{doi}",
            params={"fields": "openAccessPdf"}, headers=UA, timeout=30)
        if r.ok:
            s2url = ((r.json().get("openAccessPdf") or {}).get("url"))
            if s2url:
                r2 = requests.get(s2url, headers=UA, timeout=60)
                ct = r2.headers.get("content-type", "")
                if r2.ok and ct.startswith("application/pdf") and len(r2.content) > 20000:
                    (CACHE / f"{key}.pdf").write_bytes(r2.content)
                    entry = {"status": "pdf", "source": "semantic-scholar", "file": f"{key}.pdf"}
                    return done(entry)
    except Exception:
        pass
    time.sleep(0.5)
    # 4. Anna's Archive (the CEO's standing extraction law) — mirror sweep;
    #    unreachable from this network today (DNS), retried each run
    for host in ["annas-archive.org", "annas-archive.se"]:
        try:
            r = requests.get(f"https://{host}/scidb/{doi}", headers=UA, timeout=60, allow_redirects=True)
            ct = r.headers.get("content-type", "")
            if r.ok and ct.startswith("application/pdf") and len(r.content) > 20000:
                (CACHE / f"{key}.pdf").write_bytes(r.content)
                entry = {"status": "pdf", "source": f"annas-archive({host})", "file": f"{key}.pdf"}
                return done(entry)
        except Exception:
            continue
        time.sleep(1.0)
    entry = {"status": "not-found", "source": "", "file": ""}
    return done(entry)

def main():
    limit = None
    region_filter = None
    if "--limit" in sys.argv:
        limit = int(sys.argv[sys.argv.index("--limit") + 1])
    if "--region" in sys.argv:
        region_filter = sys.argv[sys.argv.index("--region") + 1]
    manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
    cache = load_cache()
    total_done = 0
    for reg in manifest:
        if region_filter and reg["folder"] != region_filter:
            continue
        rdir = ROOT / "packages" / "mindlink" / "regions" / reg["folder"]
        papers_dir = rdir / "papers"
        papers_dir.mkdir(exist_ok=True)
        studies = pd.read_csv(rdir / "neurosynth" / "studies.tsv", sep="\t", dtype=str).fillna("")
        dois = [d for d in studies["doi"].tolist() if d.strip()]
        if "--random" in sys.argv:
            rng = random.Random(42)
            dois = rng.sample(dois, min(len(dois), 400))  # yield probe: a stable random sample
        else:
            dois = sorted(set(dois))  # the campaign: every DOI, deduped; the cache makes overlaps free
        rows = []
        new = 0
        for doi in dois:
            key = cache_key(doi)
            entry = fetch_paper(doi, cache)
            # record the key properly on the cache object
            cache[doi] = entry
            f = str(entry.get("file") or "")
            src = CACHE / f if f else None
            if src and src.exists() and not (papers_dir / f).exists():
                try:
                    (papers_dir / f).hardlink_to(src)
                except Exception:
                    (papers_dir / f).write_bytes(src.read_bytes())
            rows.append({"doi": doi, "status": entry.get("status", ""), "source": entry.get("source", ""), "file": f})
            new += 1
            if limit and new >= limit:
                break
            time.sleep(0.2)
        pd.DataFrame(rows).to_csv(papers_dir / "manifest.tsv", sep="\t", index=False)
        got = sum(1 for r in rows if r["status"] in ("pdf", "xml"))
        total_done += new
        log(f"{reg['folder']}: {len(dois)} DOIs · fetched {new} · full text {got}")
        save_cache(cache)
        if limit:
            break
    log(f"CAMPAIGN PASS COMPLETE — {total_done} papers processed this pass")

if __name__ == "__main__":
    main()
