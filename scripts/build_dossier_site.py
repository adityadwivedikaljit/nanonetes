#!/usr/bin/env python3
# scripts/build_dossier_site.py — THE DOSSIER EXPLORER v2 (CEO order:
# "everything optimized for all screensizes ... tons of more data"). Every
# dossier page now surfaces ALL the data we hold: knowledge (cited), the
# FULL tagged profile, experiences, the complete coactivation map, the
# complete Neurosynth AND NeuroQuery study lists (collapsible), the papers
# on disk with read links, the graded levers, and the authored guide —
# cross-linked to the 3D atlas, the harvest chart and the papers dashboard.
# Responsive: fluid grid, media queries at 900/600px, viewport meta.
# Run: python3 scripts/build_dossier_site.py
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGIONS = ROOT / "packages" / "mindlink" / "regions"
OUT = ROOT / "public" / "brain-dossiers"
OUT.mkdir(exist_ok=True)

CSS = """
* { box-sizing: border-box; }
body { margin:0; padding:36px clamp(14px,4vw,72px); background:#0c0c0e; color:#e8e8e2;
       font:15px/1.65 system-ui,-apple-system,sans-serif; max-width:1180px; margin:0 auto; }
a { color:#9db9e8; text-decoration:none; } a:hover { text-decoration:underline; }
h1 { font-size:clamp(22px,4vw,30px); letter-spacing:-.01em; margin:0 0 4px; }
h2 { font-size:17px; margin:34px 0 8px; }
.sub, .meta { color:#8b8b83; font-size:13px; } .meta { font-family:ui-monospace,monospace; font-size:12px; }
section { border-top:1px solid rgba(255,255,255,.12); margin-top:26px; padding-top:14px; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(230px,1fr)); gap:8px; }
.card { border:1px solid rgba(255,255,255,.12); border-radius:8px; padding:11px 13px; }
.card b { font-size:13.5px; display:block; } .card div { color:#8b8b83; font-size:12px; margin-top:3px; }
.tag { display:inline-block; margin:2px 3px 2px 0; padding:2px 8px; border:1px solid rgba(255,255,255,.16);
       border-radius:20px; font-size:11.5px; color:#c9c9c2; }
.tag em { font-style:normal; color:#8b8b83; }
details { margin:6px 0; } summary { cursor:pointer; color:#9db9e8; font-size:13px; padding:4px 0; }
table { border-collapse:collapse; font-size:12.5px; width:100%; }
td, th { border-bottom:1px solid rgba(255,255,255,.1); padding:5px 8px; text-align:left; vertical-align:top; }
th { color:#8b8b83; font-weight:500; font-size:11px; text-transform:uppercase; }
.doi { font-family:ui-monospace,monospace; font-size:11px; color:#8b8b83; }
.guide h2 { border:0; font-size:15.5px; color:#c9d6ee; }
.bar { height:5px; background:#e8e8e2; border-radius:2px; }
@media (max-width:900px) {
  body { padding:22px 16px; }
  .grid { grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); }
  table { font-size:11.5px; } td, th { padding:4px 5px; }
}
@media (max-width:600px) {
  .grid { grid-template-columns:1fr 1fr; }
  h1 { font-size:20px; } h2 { font-size:15px; }
  .row { display:block; } .rname { text-align:left; margin-bottom:2px; }
}
"""

def esc(s): return html.escape(str(s))

def fmt_cite(c):
    if isinstance(c, dict):
        t = f'{c.get("source","")} — {c.get("work","")}'
        if c.get("locator"): t += f', {c["locator"]}'
        return t
    return str(c)

def wrap(body, title):
    return ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"UTF-8\">\n"
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n"
            f"<title>{esc(title)} · The Dossier Explorer</title><style>{CSS}</style></head>\n<body>\n{body}\n</body></html>")

def md_to_html(md):
    """Minimal markdown: ## headings, - lists, paragraphs, backtick code, bold."""
    out = []
    in_list = False
    for line in md.split("\n"):
        if line.startswith("## "):
            if in_list: out.append("</ul>"); in_list = False
            out.append(f"<h2>{esc(line[3:])}</h2>")
        elif line.startswith("- "):
            if not in_list: out.append("<ul>"); in_list = True
            item = line[2:]
            item = re.sub(r"`([^`]+)`", r"<code>\1</code>", html.escape(item))
            item = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", item)
            out.append(f"<li>{item}</li>")
        elif line.strip():
            if in_list: out.append("</ul>"); in_list = False
            out.append(f"<p>{esc(line)}</p>")
    if in_list: out.append("</ul>")
    return "\n".join(out)

import re

def region_page(reg, m, folder, pages_sorted):
    r, ev = m["region"], m["evidence"]
    rid = r["id"]
    page = [f"<h1>{esc(r['name'])}</h1>",
            f'<div class="meta">{esc(r["lobe"])} · MNI [{r["mni"][0]}, {r["mni"][1]}, {r["mni"][2]}] · id {rid}</div>',
            f'<div class="sub">{ev["neurosynthStudies"]:,} Neurosynth studies · {ev["neuroqueryStudies"]:,} NeuroQuery · {ev["papersOnDisk"]} papers on disk · {ev["decodedTerms"]}-term tagged profile</div>',
            *( [f'<div class="sub" style="color:#b9a06a">The floor of one hundred is not met here — the open literature on this structure appears to end near {ev["papersOnDisk"]} texts. The floor is a floor, not a uniformity, and this page says so plainly rather than padding.</div>']
               if ev["papersOnDisk"] < 100 else [] ),
            '<div class="sub" style="margin-top:6px">',
            f'<a href="index.html">← all regions</a> · <a href="../../brain/?region={rid}">open in the 3D brain</a> · '
            f'<a href="../../region-bars.html">the harvest chart</a> · <a href="http://127.0.0.1:8894/">papers dashboard</a></div>',
            f'<section><h2>In the volumetric brain</h2>'
            f'<iframe src="../../region-context.html?region={rid}" loading="lazy" '
            f'style="width:100%;height:430px;border:1px solid rgba(255,255,255,.12);border-radius:8px;background:#0c0c0e" '
            f'title="volumetric context for {esc(r["name"])}"></iframe></section>']

    # knowledge
    k = (m.get("mindlink", {}) or {}).get("knowledge")
    if k:
        page.append('<section><h2>The Territory</h2>')
        for field, label in (("anatomical", "Structure"), ("functional", "Function")):
            v = k.get(field)
            if isinstance(v, dict) and v.get("text"):
                page.append(f"<p><b>{label}.</b> {esc(v['text'])}</p>")
                for c in (v.get("citations") or [])[:3]:
                    page.append(f'<div class="doi">— {esc(fmt_cite(c))}</div>')
        page.append('</section>')

    # levers — moved UP (the product's spine)
    corr = m.get("mindlink", {}).get("correlates", [])
    try:
        hosted = json.loads((ROOT / "public" / "assets" / "brain" / "data" / "hosted-instruments.json").read_text()).get("hosted", {})
    except Exception:
        hosted = {}  # render enhancement only — a missing crosswalk renders text, never dead links
    page.append('<section><h2>The Levers — graded instruments & the levers to come</h2>')
    if corr:
        page.append('<table><tr><th>Instrument</th><th>Role</th><th>Tier</th><th>Credibility</th><th>Via</th><th>Observed effect</th></tr>')
        for c in corr:
            inst = c.get("instrument", "")
            mod = hosted.get(inst)
            inst_cell = f'<a href="/instruments/run/#{mod}" title="run the hosted instrument">{esc(inst)} ↗</a>' if mod else esc(inst)
            page.append(f'<tr><td>{inst_cell}</td><td>{esc(c.get("role",""))}</td><td>{esc(c.get("tier",""))}</td>'
                        f'<td>{esc(c.get("credibility",""))}</td><td>{esc(c.get("via",""))}</td><td>{esc((c.get("observedEffect") or "")[:110])}</td></tr>')
        page.append('</table>')
    else:
        page.append('<p class="sub">No graded instrument touches this region yet — the lever candidates below are the foundation for the thousands to come.</p>')
    exps = m.get("mindlink", {}).get("experiences", [])
    if exps:
        page.append('<p><b>Experiences of record:</b> ' + " · ".join(f'<a href="../../battery/#nback">{esc(e["name"])}</a>' if False else esc(e["name"]) for e in exps) + '</p>')
    page.append('</section>')

    # tagged profile — top 40 pills + ALL in details
    terms = m.get("tags", {}).get("terms", [])
    page.append('<section><h2>Behaviour · Action · Thought — the tagged profile</h2>')
    for t in terms[:40]:
        page.append(f'<span class="tag">{esc(t["term"])} <em>· {esc(t.get("domain",""))}</em></span>')
    if len(terms) > 40:
        page.append('<details><summary>Show all ' + str(len(terms)) + ' terms</summary>')
        for t in terms[40:]:
            page.append(f'<span class="tag">{esc(t["term"])} <em>· {esc(t.get("domain",""))}</em></span>')
        page.append('</details>')
    page.append('</section>')

    # experiences
    if exps:
        page.append('<section><h2>Modulating Experiences</h2><div class="grid">')
        for e in exps:
            page.append(f'<div class="card"><b>{esc(e["name"])}</b><div>{esc(e["format"])} · {esc(e["action"])} · {esc(e["modality"])}</div>'
                        f'<div>read by: {esc(", ".join(e.get("measurementPair", [])))}</div></div>')
        page.append('</div></section>')

    # coactivation — top 12 + all in details
    coact = sorted(m.get("coactivation", []), key=lambda c: -c.get("coactivations", 0))
    page.append('<section><h2>The Network — what fires with this region</h2><div class="grid">')
    for c in coact[:12]:
        page.append(f'<div class="card"><a href="{c["region"]}.html"><b>{esc(c["regionName"])}</b></a><div>{c["coactivations"]:,} coactivations</div></div>')
    page.append('</div>')
    if len(coact) > 12:
        page.append('<details><summary>Show all ' + str(len(coact)) + ' co-activating regions</summary><div class="grid">')
        for c in coact[12:]:
            page.append(f'<div class="card"><a href="{c["region"]}.html"><b>{esc(c["regionName"])}</b></a><div>{c["coactivations"]:,} coactivations</div></div>')
        page.append('</div></details>')
    page.append('</section>')

    # papers on disk — with read links through the papers dashboard
    papers_dir = REGIONS / folder / "papers"
    papers = []
    if papers_dir.exists():
        doi_map = {}
        mfile = papers_dir / "manifest.tsv"
        if mfile.exists():
            for line in mfile.read_text().splitlines()[1:]:
                pp = line.split("\t")
                if len(pp) >= 4 and pp[3]: doi_map[pp[3]] = pp[0]
        for f in sorted(papers_dir.iterdir()):
            if f.suffix in (".pdf", ".xml"):
                papers.append({"file": f.name, "doi": doi_map.get(f.name, ""), "fmt": f.suffix[1:]})
    page.append(f'<section><h2>Papers on disk — {len(papers)} full texts</h2>')
    if papers:
        page.append('<table><tr><th>File</th><th>DOI</th><th></th></tr>')
        for pp in papers[:15]:
            page.append(f'<tr><td class="doi">{esc(pp["file"])}</td><td class="doi">{esc(pp["doi"])}</td>'
                        f'<td><a href="http://127.0.0.1:8894/papers/{folder}/{pp["file"]}">read →</a></td></tr>')
        page.append('</table>')
        if len(papers) > 15:
            page.append(f'<details><summary>Show all {len(papers)} papers</summary><table>')
            for pp in papers[15:]:
                page.append(f'<tr><td class="doi">{esc(pp["file"])}</td><td class="doi">{esc(pp["doi"])}</td>'
                            f'<td><a href="http://127.0.0.1:8894/papers/{folder}/{pp["file"]}">read →</a></td></tr>')
            page.append('</table></details>')
    else:
        page.append('<p class="sub">No full texts on disk yet for this region.</p>')
    page.append('</section>')

    # studies — NS top 15 + details-all; NQ top 15 + details-all
    studies = m.get("neurosynth", {}).get("studies", [])
    page.append(f'<section><h2>The Evidence — Neurosynth studies ({len(studies):,})</h2><table>')
    for s in studies[:15]:
        page.append(f'<tr><td>{esc((s.get("title") or "")[:120])}<div class="doi">{esc(s.get("journal",""))} {esc(str(s.get("year","")))} · {esc(s.get("doi",""))}</div></td></tr>')
    page.append('</table>')
    if len(studies) > 15:
        page.append(f'<details><summary>Show all {len(studies):,} studies</summary><table>')
        for s in studies[15:]:
            page.append(f'<tr><td>{esc((s.get("title") or "")[:120])}<div class="doi">{esc(s.get("journal",""))} {esc(str(s.get("year","")))} · {esc(s.get("doi",""))}</div></td></tr>')
        page.append('</table></details>')
    page.append('</section>')

    nq = m.get("neuroquery", {}).get("studies", [])
    if nq:
        page.append(f'<section><h2>The Evidence — NeuroQuery studies ({len(nq):,})</h2><table>')
        for s in nq[:15]:
            page.append(f'<tr><td>{esc((s.get("title") or "")[:120])}<div class="doi">PMID {esc(s.get("pmid",""))}</div></td></tr>')
        page.append('</table>')
        if len(nq) > 15:
            page.append(f'<details><summary>Show all {len(nq):,} studies</summary><table>')
            for s in nq[15:]:
                page.append(f'<tr><td>{esc((s.get("title") or "")[:120])}<div class="doi">PMID {esc(s.get("pmid",""))}</div></td></tr>')
            page.append('</table></details>')
        page.append('</section>')

    # the authored guide
    gfile = REGIONS / folder / "guide.md"
    if gfile.exists():
        import re as _re
        gtext = gfile.read_text()
        body = _re.sub(r"^# .*\n", "", gtext)
        page.append('<section><h2>The Exploration Guide</h2>' + md_to_html(body) + '</section>')

    # prev/next navigation
    idx = pages_sorted.index(rid) if rid in pages_sorted else -1
    if idx >= 0:
        prev_r = pages_sorted[idx - 1] if idx > 0 else pages_sorted[-1]
        next_r = pages_sorted[(idx + 1) % len(pages_sorted)]
        page.append(f'<section><p><a href="{prev_r}.html">← previous region</a> · <a href="{next_r}.html">next region →</a></p>'
                    f'<p><a href="index.html">← all 110 regions</a></p></section>')
    return "\n".join(page)

manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
pages = []
for reg in manifest:
    mfile = REGIONS / reg["folder"] / "master.json"
    if not mfile.exists(): continue
    m = json.loads(mfile.read_text())
    gfile = REGIONS / reg["folder"] / "guide.md"
    pages.append({"id": m["region"]["id"], "name": m["region"]["name"], "lobe": m["region"]["lobe"],
                  "evidence": m["evidence"], "folder": reg["folder"], "hasGuide": gfile.exists()})
pages_sorted = [p["id"] for p in sorted(pages, key=lambda p: p["name"].lower())]

for p in pages:
    mfile = REGIONS / p["folder"] / "master.json"
    m = json.loads(mfile.read_text())
    (OUT / f"{p['id']}.html").write_text(wrap(region_page(m["region"], m, p["folder"], pages_sorted), p["name"]) + "\n")

pages.sort(key=lambda p: p["name"].lower())
index = [f"<h1>The Dossier Explorer</h1>",
         f'<div class="sub">{len(pages)} brain regions · every dossier: the exploration guide, the full tagged mind-profile, the complete network, both corpora\'s literature, the papers on disk, the levers. Built from the corpora of record.</div>',
         '<section><div class="grid">']
for p in pages:
    g = " · <b>guide ✓</b>" if p["hasGuide"] else ""
    index.append(f'<div class="card"><a href="{p["id"]}.html"><b>{esc(p["name"])}</b></a><div>{esc(p["lobe"])} · {p["evidence"]["papersOnDisk"]} papers{g}</div></div>')
index.append('</div></section>')
(OUT / "index.html").write_text(wrap("\n".join(index), "The Dossier Explorer") + "\n")
print(f"dossier explorer v2: {len(pages)} responsive pages + index → public/brain-dossiers/")
