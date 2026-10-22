#!/usr/bin/env python3
# scripts/papers_dashboard_server.py — THE DOWNLOAD GUI (CEO order 2026-10-08:
# "a GUI that shows me progress and all the data about speed, how many papers
# downloaded, which regions are how much down, and let me see them").
#
# Serves public/papers-dashboard.html at / , live stats at /api/status ,
# a region's paper list at /api/region/<folder> , and the papers themselves
# at /papers/<folder>/<file> (read-only, path-guarded to the region folders).
#
# Run: python3 scripts/papers_dashboard_server.py [port]   (default 8894)
import json
import re
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGIONS = ROOT / "packages" / "mindlink" / "regions"
CACHE = ROOT / "corpus" / "papers-cache"
JOURNAL = CACHE / "journal.jsonl"
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8894

_manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
_stats_cache = {"ts": 0.0, "payload": None}

# the unique-paper universe of record: every distinct DOI across all regions
_unique_dois = set()
for _r in _manifest:
    _st = REGIONS / _r["folder"] / "neurosynth" / "studies.tsv"
    if _st.exists():
        for _i, _line in enumerate(_st.read_text().splitlines()):
            if _i:
                _cols = _line.split("\t")
                if len(_cols) >= 6 and _cols[5].strip():
                    _unique_dois.add(_cols[5].strip().lower())

def region_stats(folder: str) -> dict:
    rdir = REGIONS / folder
    studies = rdir / "neurosynth" / "studies.tsv"
    dois = 0
    if studies.exists():
        with studies.open() as f:
            dois = sum(1 for line in f) - 1
    # the FILES ON DISK are the truth (manifests lag); not-found from the manifest
    pdf = xml = 0
    pdir = rdir / "papers"
    if pdir.exists():
        for f in pdir.iterdir():
            if f.name.endswith(".pdf"): pdf += 1
            elif f.name.endswith(".xml"): xml += 1
    nf = 0
    mfile = rdir / "papers" / "manifest.tsv"
    if mfile.exists():
        for line in mfile.read_text().splitlines()[1:]:
            parts = line.split("\t")
            if len(parts) >= 2 and parts[1] == "not-found":
                nf += 1
    full = pdf + xml
    return {"folder": folder, "dois": dois, "pdf": pdf, "xml": xml, "full": full,
            "notFound": nf, "pending": max(0, dois - pdf - xml - nf),
            "pct": round(100 * full / dois, 1) if dois else 0.0}

def status() -> dict:
    now = time.time()
    if _stats_cache["payload"] and now - _stats_cache["ts"] < 3:
        return _stats_cache["payload"]
    regions = [region_stats(r["folder"]) for r in _manifest]
    # UNIQUE-paper totals: the JOURNAL is the per-paper source of truth
    # (the cache manifest only saves at region boundaries); merge both by DOI
    states = {}
    cm = CACHE / "manifest.tsv"
    if cm.exists():
        for line in cm.read_text().splitlines()[1:]:
            parts = line.split("\t")
            if len(parts) >= 2 and parts[0].strip():
                states[parts[0].lower()] = parts[1]
    if JOURNAL.exists():
        for line in JOURNAL.open():
            try:
                j = json.loads(line)
                states[str(j.get("doi", "")).lower()] = j.get("status", "")
            except Exception:
                pass
    pdf = sum(1 for st in states.values() if st == "pdf")
    xml = sum(1 for st in states.values() if st == "xml")
    nf = sum(1 for st in states.values() if st == "not-found")
    attempted = len(states)
    totals = {
        "dois": len(_unique_dois),
        "attempted": max(attempted, pdf + xml + nf),
        "pdf": pdf, "xml": xml,
        "full": pdf + xml,
        "notFound": nf,
    }
    totals["pending"] = max(0, totals["dois"] - totals["attempted"])
    # speed: FULL TEXTS landed in the last 30 minutes per the journal —
    # attempts are not papers (the old metric counted not-found lookups and
    # reported 8.7/min while the true download rate was ~0.5/min — never again)
    speed = 0.0
    journal_alive = False
    if JOURNAL.exists():
        age = now - JOURNAL.stat().st_mtime
        journal_alive = age < 180
        cut = now - 1800
        recent = 0
        with JOURNAL.open() as jf:
            for line in jf:
                try:
                    j = json.loads(line)
                    if j.get("ts", 0) >= cut and j.get("status") in ("pdf", "xml"):
                        recent += 1
                except Exception:
                    pass
        speed = recent / 30.0
    eta_min = (totals["pending"] / speed) if speed > 0 else None
    payload = {
        "generated": time.strftime("%H:%M:%S"),
        "alive": journal_alive,
        "totals": totals,
        "yieldPct": round(100 * totals["full"] / totals["attempted"], 1) if totals["attempted"] else 0.0,
        "speedPerMin": round(speed, 1),
        "etaMinutes": round(eta_min) if eta_min else None,
        "regions": regions,
    }
    _stats_cache["ts"] = now
    _stats_cache["payload"] = payload
    return payload

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def _send(self, code, body, ctype="text/html; charset=utf-8"):
        self.send_response(code)
        self.send_header("content-type", ctype)
        self.send_header("content-length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path in ("/", "/index.html"):
            f = ROOT / "public" / "papers-dashboard.html"
            if f.exists():
                return self._send(200, f.read_bytes())
            return self._send(404, b"dashboard missing")
        if path == "/api/status":
            return self._send(200, json.dumps(status()).encode(), "application/json")
        m = re.fullmatch(r"/api/region/([A-Za-z0-9]+)", path)
        if m:
            folder = m.group(1)
            rdir = REGIONS / folder
            papers = rdir / "papers" / "manifest.tsv"
            studies = rdir / "neurosynth" / "studies.tsv"
            titles = {}
            if studies.exists():
                for i, line in enumerate(studies.read_text().splitlines()):
                    if i == 0: continue
                    p = line.split("\t")
                    if len(p) >= 6: titles[p[0]] = (p[1], p[3])
            rows = []
            if papers.exists():
                for line in papers.read_text().splitlines()[1:]:
                    p = line.split("\t")
                    if len(p) >= 4:
                        t = titles.get(p[0], (""))
                        rows.append({"doi": p[0], "status": p[1], "source": p[2], "file": p[3],
                                     "title": t[0] if isinstance(t, tuple) else "", "year": t[1] if isinstance(t, tuple) else ""})
            return self._send(200, json.dumps(rows).encode(), "application/json")
        # the brain context: region solids + shell + centroids + the viewer page
        m = re.fullmatch(r"/solids/([A-Za-z0-9_-]+)\.(bin|mesh\.json)", path)
        if m:
            f = REGIONS / m.group(1) / f"{m.group(1)}.{m.group(2)}"
            if f.exists():
                ctype = "application/octet-stream"
                return self._send(200, f.read_bytes(), ctype)
            return self._send(404, b"not found")
        m = re.fullmatch(r"/context/([A-Za-z0-9_.-]+)", path)
        if m:
            f = ROOT / "public" / "assets" / "brain" / "context" / m.group(1)
            if f.exists():
                return self._send(200, f.read_bytes(), "application/json" if f.suffix == ".json" else "application/gzip")
            return self._send(404, b"not found")
        m = re.fullmatch(r"/papers/([A-Za-z0-9]+)/([A-Za-z0-9_.-]+)", path)
        if m:
            folder, fname = m.group(1), m.group(2)
            f = REGIONS / folder / "papers" / fname
            if not str(f.resolve()).startswith(str(REGIONS.resolve())) or not f.exists():
                return self._send(404, b"not found")
            ctype = "application/pdf" if fname.endswith(".pdf") else "text/xml; charset=utf-8"
            return self._send(200, f.read_bytes(), ctype)
        return self._send(404, b"not found")

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
