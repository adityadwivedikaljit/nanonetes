#!/home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python
# scripts/harvest_epmc_regions.py — THE EPMC REGION LANE (CEO order
# 2026-10-09: "Do more"). While OpenAlex's daily budget cools, Europe PMC —
# whose budget held all night — searches every region by TITLE and hands us
# the open-access full texts: query TITLE:"<region>" AND OPEN_ACCESS:Y,
# paginate, pull fullTextXML for every hit with a PMCID.
#
# Run: corpus/.venv/bin/python scripts/harvest_epmc_regions.py [cap]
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
SEEN = CACHE / "epmc-seen.json"
FIELD = "ABSTRACT" if "--abstract" in sys.argv else "TITLE"  # second sweep: search abstracts too
BROAD = "--broad" in sys.argv
# ADJACENCY: the thin strata's last mile — when the region's own name-space is
# exhausted, its parent-structure literature carries the region inside it
# (a cerebellar tonsil paper is inside the cerebellum literature; a
# parieto-occipital sulcus paper inside the occipital/parietal literature)
ADJACENCY = {
    "cerebellar tonsil": "cerebellum",
    "transverse occipital sulcus": "occipital lobe",
    "parieto-occipital sulcus": "occipital lobe",
    "olfactory sulcus": "olfactory",
    "olfactory bulb/tract": "olfactory",
    "frontomarginal gyrus": "frontal lobe",
    "pituitary gland/infundibulum": "pituitary",
    "inferior temporal sulcus": "temporal lobe",
    "subcallosal gyrus": "cingulate",
    "paraterminal gyrus": "septal",
    "straight gyrus": "orbitofrontal",
    "ba18/19 visual association": "visual cortex",
    "superior frontal sulcus": "frontal lobe",
    "parieto-occipital": "occipital lobe",
}
ADJ_MODE = "--adjacency" in sys.argv
UA = {"User-Agent": "MindLink/0.1 (research-corpus builder; mailto:dwikaljit@gmail.com)"}
TARGET = 125
WORKERS = 3

log = lambda *a: print(time.strftime("%H:%M:%S"), *a, flush=True)
_lock = threading.Lock()
_journal = JOURNAL.open("a")
_state = {"ok": 0}
_t0 = time.time()

def journal(doi, status, source="", file=""):
    with _lock:
        _journal.write(json.dumps({"ts": time.time(), "doi": doi, "status": status, "source": source, "file": file}) + "\n")
        _journal.flush()

# anatomical synonyms of record — the Mai name is not always the literature's
# preferred phrase (e.g. "Vermis of cerebellum" vs "cerebellar vermis")
SYNONYMS = {
    "vermis of cerebellum": ["cerebellar vermis", "vermis"],
    "straight gyrus": ["gyrus rectus", "straight gyrus"],
    "frontomarginal gyrus": ["frontomarginal gyrus", "frontomarginal sulcus"],
    "olfactory bulb/tract": ["olfactory bulb", "olfactory tract"],
    "parieto-occipital sulcus": ["parieto-occipital sulcus", "parietooccipital sulcus"],
    "transverse occipital sulcus": ["transverse occipital sulcus", "TOS"],
    "cerebellar tonsil": ["cerebellar tonsil", "tonsil cerebellum"],
    "pituitary gland/infundibulum": ["pituitary gland", "pituitary stalk", "infundibulum"],
    "orbitofrontal gyri": ["orbitofrontal cortex", "orbitofrontal gyrus"],
    "inferior temporal gyrus": ["inferior temporal gyrus", "ITG"],
    "subcallosal gyrus": ["subcallosal gyrus", "paraterminal", "septal area"],
    "paraterminal gyrus": ["paraterminal gyrus", "paraterminal", "septal nuclei"],
    "pineal gland": ["pineal gland", "epiphysis cerebri"],
    "circular insular sulcus": ["insular cortex", "insula"],
    "superior occipital gyrus": ["superior occipital gyrus", "occipital gyrus"],
    "inferior temporal sulcus": ["inferior temporal sulcus", "occipitotemporal sulcus"],
}

def region_query(name: str) -> str:
    q = re.sub(r"^BA\s*\d+\s*[-–]?\s*", "", name, flags=re.I)
    q = re.sub(r"\s*\((left|right|mid)\)\s*$", "", q, flags=re.I)
    q = q.strip().lower()
    synonyms = SYNONYMS.get(q, [q])
    if ADJ_MODE:
        # adjacency: the parent-structure literature, cited inside the
        # region's dossier as its neighborhood evidence
        parent = ADJACENCY.get(q, q)
        return f'{FIELD}:"{parent}"'
    if BROAD:
        # term-based AND-matching — phrase quotes off, recall up for the
        # thin strata (noisier hits, but every hit still names the region)
        return " OR ".join(" ".join(syn.split()) for syn in synonyms)
    return " OR ".join(f'{FIELD}:"{syn}"' for syn in synonyms)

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
    page = 1
    try:
        while page <= 10:
            if already + got >= cap:
                break
            r = get("https://www.ebi.ac.uk/europepmc/webservices/rest/search",
                    params={"query": f"({query}) AND OPEN_ACCESS:Y",
                            "format": "json", "pageSize": 100, "page": page,
                            "sort": "CITED desc"})
            if r.status_code == 429:
                log(f"EPMC 429 — sleeping 120s")
                time.sleep(120)
                continue
            hits = r.json().get("resultList", {}).get("result", [])
            if not hits:
                break
            for h in hits:
                if already + got >= cap:
                    break
                pmcid = h.get("pmcid")
                pmid = h.get("pmid", "")
                if not pmcid or f"epmc:{pmcid}" in seen:
                    continue
                with _lock:
                    if f"epmc:{pmcid}" in seen:
                        continue
                    seen.add(f"epmc:{pmcid}")
                r2 = get(f"https://www.ebi.ac.uk/europepmc/webservices/rest/{pmcid}/fullTextXML", timeout=30)
                if r2.ok and len(r2.content) > 10000 and r2.content[:1] == b"<":
                    key = "epmc-" + pmcid.lower().replace(" PMC", "").replace("PMC", "")
                    (CACHE / f"{key}.xml").write_bytes(r2.content)
                    try:
                        (papers / f"{key}.xml").hardlink_to(CACHE / f"{key}.xml")
                    except Exception:
                        (papers / f"{key}.xml").write_bytes(r2.content)
                    with open(papers / "harvest-epmc.tsv", "a") as hf:
                        hf.write(f"{h.get('doi','')}\t{(h.get('title') or '')[:180]}\t{h.get('pubYear','')}\t{key}.xml\tepmc-harvest\n")
                    journal(h.get("doi") or f"pmid:{pmid}", "xml", "epmc-harvest", f"{key}.xml")
                    got += 1
                    with _lock:
                        _state["ok"] += 1
                time.sleep(0.2)
            page += 1
        return folder, already, got, "ok"
    except Exception as e:
        return folder, already, got, f"error {str(e)[:40]}"

def main():
    seen = set()
    if SEEN.exists():
        seen = set(json.loads(SEEN.read_text()))
    manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
    cap = int(sys.argv[1]) if len(sys.argv) > 1 else TARGET
    thin_only = "--thin-only" in sys.argv
    log(f"EPMC REGION LANE — cap {cap}, field {FIELD}, thin-only {thin_only}, seen {len(seen)}")
    pending = []
    if thin_only:
        manifest = [r for r in manifest if (len([f for f in (REGIONS / r['folder'] / 'papers').glob('*.p*')] if (REGIONS / r['folder'] / 'papers').exists() else [])) < TARGET]
    for r in manifest:
        pdir = REGIONS / r["folder"] / "papers"
        have = len([f for f in pdir.iterdir() if f.suffix in (".pdf", ".xml")]) if pdir.exists() else 0
        if have < cap:
            pending.append((have, r))
    pending.sort(key=lambda x: x[0])
    log(f"{len(pending)} regions below cap {cap}")
    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        futures = {ex.submit(harvest_region, r, cap, seen): r for _, r in pending}
        for fut in as_completed(futures):
            folder, already, got, status = fut.result()
            mins = (time.time() - _t0) / 60
            log(f"  {folder}: +{got} ({already + got} total, {status}) | session {_state['ok']} · {_state['ok']/max(mins,0.01):.1f}/min")
            SEEN.write_text(json.dumps(sorted(seen)))
    SEEN.write_text(json.dumps(sorted(seen)))
    log(f"EPMC LANE COMPLETE — {_state['ok']} full texts")

if __name__ == "__main__":
    main()
    # THE MIRROR-STAMP LAW (2026-10-22): a lane that adds papers without rebuilding
    # the masters leaves the public pages lying politely. Never remove this call.
    subprocess.run([sys.executable, str(Path(__file__).resolve().parent / "after_harvest.py"),
                    "EPMC lane"], check=False)
