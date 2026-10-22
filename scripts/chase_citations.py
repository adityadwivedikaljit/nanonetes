#!/home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python
# scripts/chase_citations.py — THE CITATION CHASE (CEO order 2026-10-12:
# "get me 125 papers minimum for each region, as soon as possible").
# For thin regions whose search namespaces are dry: recover the DOIs of the
# papers ALREADY on disk (from harvest/manifest TSVs, else from filenames —
# cache keys are the DOI with separators squashed to _), pull every paper
# that CITES them from Europe PMC (one hop of the adjacency law), keep the
# ones whose title names the region's anatomy, and land every open-access
# full text. The Semantic Scholar lane is parked (unauthenticated pool is
# 429-dead from this network).
#
# Run: corpus/.venv/bin/python scripts/chase_citations.py [Folder ...]
import subprocess
import json
import re
import sys
import time
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "corpus" / "papers-cache"
CACHE.mkdir(exist_ok=True)
REGIONS = ROOT / "packages" / "mindlink" / "regions"
UA = {"User-Agent": "MindLink/0.1 (research-corpus builder; contact: dwikaljit@gmail.com)"}
CAP = 125
SYNONYMS = {
    "PituitaryGlandInfundibulumMid": ["pituitary", "infundibulum"],
    "OlfactoryBulbTractLeft": ["olfactory"],
    "InferiorTemporalGyrusLeft": ["inferior temporal", "ITG"],
}

log = lambda *a: print(time.strftime("%H:%M:%S"), *a, flush=True)
SESSION = requests.Session()
SESSION.headers.update(UA)


def epmc_search(params):
    for _ in range(3):
        try:
            r = SESSION.get("https://www.ebi.ac.uk/europepmc/webservices/rest/search",
                            params=params, timeout=45)
            if r.status_code == 429:
                time.sleep(120)
                continue
            if r.ok:
                return r.json()
            time.sleep(5)
        except Exception:
            time.sleep(5)
    return {}


def count_papers(papers_dir):
    return len([f for f in papers_dir.iterdir() if f.suffix in (".pdf", ".xml")]) if papers_dir.exists() else 0


def doi_from_filename(name):
    stem = Path(name).stem
    stem = re.sub(r"^(oa|cc)-", "", stem)
    if not re.match(r"^10\.", stem):
        return None
    return stem.replace("_", "/")


def source_dois(papers_dir):
    dois = []
    for tsv, col in (("manifest.tsv", 0), ("harvest.tsv", 0)):
        p = papers_dir / tsv
        if p.exists():
            for line in p.read_text(errors="ignore").splitlines()[1 if tsv == "manifest.tsv" else 0:]:
                d = line.split("\t")[col].strip()
                if d and d.lower() != "doi":
                    dois.append(d)
    for f in papers_dir.iterdir():
        if f.suffix in (".pdf", ".xml"):
            d = doi_from_filename(f.name)
            if d:
                dois.append(d)
    return list(dict.fromkeys(dois))


def existing_dois(papers_dir):
    return {d.lower() for d in source_dois(papers_dir)}


def land(papers_dir, doi, url, tag):
    key = "cc-" + re.sub(r"[^a-zA-Z0-9.-]", "_", (doi or tag).lower())
    try:
        r = SESSION.get(url, timeout=60)
    except Exception:
        return None
    ct = r.headers.get("content-type", "")
    if not (r.ok and len(r.content) > 10000):
        return None
    if r.content[:4] == b"%PDF":
        f = f"{key}.pdf"
    elif "xml" in ct or r.content[:5] == b"<?xml":
        f = f"{key}.xml"
    else:
        return None
    (CACHE / f).write_bytes(r.content)
    dst = papers_dir / f
    try:
        dst.hardlink_to(CACHE / f)
    except Exception:
        dst.write_bytes((CACHE / f).read_bytes())
    with (papers_dir / "harvest.tsv").open("a") as hf:
        hf.write(f"{doi}\t{tag}\t\t{f}\tcitation-chase\n")
    return f


def chase(folder):
    rdir = REGIONS / folder
    papers = rdir / "papers"
    papers.mkdir(exist_ok=True)
    have = count_papers(papers)
    if have >= CAP:
        log(f"{folder}: already at {have}, skip")
        return
    known = existing_dois(papers)
    syns = SYNONYMS.get(folder, [re.sub(r"(Left|Right|Mid)$", "", folder).lower()])
    log(f"{folder}: at {have}, chasing citations of {len(known)} on-disk papers")
    got = 0
    for doi in source_dois(papers):
        if count_papers(papers) >= CAP:
            break
        j = epmc_search({"query": f'DOI:"{doi}"', "format": "json", "pageSize": 1,
                         "resultType": "core"})
        hits = j.get("resultList", {}).get("result", [])
        time.sleep(0.35)
        if not hits:
            continue
        h = hits[0]
        pmid, pmcid = h.get("pmid"), h.get("pmcid")
        if not pmid or not h.get("citedByCount"):
            continue
        page = 1
        while count_papers(papers) < CAP:
            try:
                r = SESSION.get(f"https://www.ebi.ac.uk/europepmc/webservices/rest/MED/{pmid}/citations",
                                params={"format": "json", "pageSize": 100, "page": page}, timeout=45)
                cj = r.json() if r.ok else {}
            except Exception:
                cj = {}
            cl = cj.get("citationList", {}).get("citation", [])
            if not cl:
                break
            for c in cl:
                if count_papers(papers) >= CAP:
                    break
                title = (c.get("title") or "").lower()
                if not any(s in title for s in syns):
                    continue
                src, cid = c.get("source", ""), c.get("id", "")
                if not src or not cid:
                    continue
                rj = epmc_search({"query": f"SRC:{src} AND EXT_ID:{cid}", "format": "json",
                                  "pageSize": 1, "resultType": "core"})
                ch = rj.get("resultList", {}).get("result", [])
                time.sleep(0.35)
                if not ch:
                    continue
                cdoi = (ch[0].get("doi") or "").strip()
                cpmcid = ch[0].get("pmcid", "")
                if ch[0].get("isOpenAccess") != "Y" or not cpmcid or not cdoi:
                    continue
                if cdoi.lower() in known:
                    continue
                f = land(papers, cdoi,
                         f"https://www.ebi.ac.uk/europepmc/webservices/rest/{cpmcid}/fullTextXML",
                         f"cites:{pmid}")
                if not f:
                    f = land(papers, cdoi,
                             f"https://europepmc.org/articles/{cpmcid}?pdf=render",
                             f"cites:{pmid}")
                if f:
                    known.add(cdoi.lower())
                    got += 1
            if len(cl) < 100:
                break
            page += 1
            time.sleep(0.4)
    log(f"{folder}: citation chase +{got} → {count_papers(papers)}")


def main():
    manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
    folders = sys.argv[1:]
    if not folders:
        folders = [r["folder"] for r in manifest if count_papers(REGIONS / r["folder"] / "papers") < CAP]
    for folder in folders:
        chase(folder)
    low = [(r["folder"], count_papers(REGIONS / r["folder"] / "papers"))
           for r in manifest if count_papers(REGIONS / r["folder"] / "papers") < CAP]
    log(f"CHASE PASS COMPLETE — below cap: {low if low else 'NONE'}")


if __name__ == "__main__":
    main()
    # THE MIRROR-STAMP LAW (2026-10-22): a lane that adds papers without rebuilding
    # the masters leaves the public pages lying politely. Never remove this call.
    subprocess.run([sys.executable, str(Path(__file__).resolve().parent / "after_harvest.py"),
                    "citation chase"], check=False)
