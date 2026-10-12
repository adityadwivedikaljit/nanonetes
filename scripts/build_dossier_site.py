#!/usr/bin/env python3
# scripts/build_dossier_site.py — THE DOSSIER EXPLORER (the surface of the
# war order): renders public/brain-dossiers/ — an index page plus one deep
# page per region: the authored guide, the tagged behaviour/action/thought
# profile, the coactivation map (cross-linked to the other dossiers — the
# exploration graph), the key literature, and the lever statuses (graded
# correlates + candidates, honestly labeled). Typography-only per the UI law.
# Run: python3 scripts/build_dossier_site.py
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGIONS = ROOT / "packages" / "mindlink" / "regions"
OUT = ROOT / "public" / "brain-dossiers"
OUT.mkdir(exist_ok=True)

CSS = """
body { margin:0; padding:40px clamp(16px,5vw,72px); background:#0c0c0e; color:#e8e8e2;
       font:15px/1.65 system-ui,-apple-system,sans-serif; max-width:1100px; }
a { color:#9db9e8; text-decoration:none; } a:hover { text-decoration:underline; }
h1 { font-size:26px; letter-spacing:-.01em; margin:0 0 4px; } h2 { font-size:17px; margin:34px 0 8px; color:#e8e8e2; }
.sub, .meta { color:#8b8b83; font-size:13px; } .meta { font-family:ui-monospace,monospace; font-size:12px; }
section { border-top:1px solid rgba(255,255,255,.12); margin-top:26px; padding-top:14px; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:8px; }
.card { border:1px solid rgba(255,255,255,.12); border-radius:8px; padding:12px 14px; }
.card b { font-size:13.5px; } .card div { color:#8b8b83; font-size:12px; margin-top:3px; }
.tag { display:inline-block; margin:2px 3px 2px 0; padding:2px 8px; border:1px solid rgba(255,255,255,.16);
       border-radius:20px; font-size:11.5px; color:#c9c9c2; }
.bar { height:5px; background:#e8e8e2; border-radius:2px; }
li { margin:5px 0; } .doi { font-family:ui-monospace,monospace; font-size:11px; color:#8b8b83; }
.guide h2 { border:0; } table { border-collapse:collapse; font-size:12.5px; width:100%; }
td, th { border-bottom:1px solid rgba(255,255,255,.1); padding:5px 8px; text-align:left; }
th { color:#8b8b83; font-weight:500; font-size:11px; text-transform:uppercase; }
"""

def wrap(body: str, title: str) -> str:
    return ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"UTF-8\">\n"
            f"<title>{title}</title><style>{CSS}</style></head>\n<body>\n{body}\n</body></html>")

def region_page(reg, m, folder):
    ev = m["evidence"]
    terms = m.get("tags", {}).get("terms", [])[:40]
    coact = sorted(m.get("coactivation", []), key=lambda c: -c.get("coactivations", 0))[:20]
    studies = m.get("neurosynth", {}).get("studies", [])[:20]
    corr = m.get("mindlink", {}).get("correlates", [])
    exps = m.get("mindlink", {}).get("experiences", [])
    guide = (REGIONS / folder / "guide.md")
    rname = html.escape(m["region"]["name"])
    page = [f"<h1>{rname}</h1>",
            f'<div class="meta">{m["region"]["lobe"]} · MNI [{m["region"]["mni"][0]}, {m["region"]["mni"][1]}, {m["region"]["mni"][2]}] · id {m["region"]["id"]}</div>',
            f'<div class="sub">{ev["neurosynthStudies"]} studies · {ev["neuroqueryStudies"]} NeuroQuery · {ev["papersOnDisk"]} papers on disk · {len(terms)}-term tagged profile</div>']
    k = m.get("mindlink", {}).get("knowledge")
    if k:
        page.append('<section><h2>The Territory</h2>')
        for field in ("anatomical", "functional"):
            v = k.get(field) if isinstance(k, dict) else None
            if v:
                page.append(f"<p>{html.escape(str(v.get('text', v))[:900])}</p>")
                for c in (v.get("citations") or [])[:3]:
                    if isinstance(c, dict):
                        cite = f'{c.get("source","")} — {c.get("work","")}' + (f', {c.get("locator","")}' if c.get("locator") else "")
                    else:
                        cite = str(c)
                    page.append(f'<div class="doi">— {html.escape(cite)}</div>')
        page.append('</section>')
    page.append('<section><h2>Behaviour · Action · Thought — the tagged profile</h2>')
    for t in terms:
        dom = t.get("domain", "")
        sub = t.get("subcategory", "")
        page.append(f'<span class="tag" title="{html.escape(dom)}">{html.escape(t["term"])} <span style="color:#8b8b83">· {html.escape(dom)}</span></span>')
    page.append('</section>')
    page.append('<section><h2>The Network — what fires with this region</h2><div class="grid">')
    for c in coact:
        page.append(f'<div class="card"><a href="{c["region"]}.html"><b>{html.escape(c["regionName"])}</b></a><div>{c["coactivations"]} coactivations in the literature</div></div>')
    page.append('</div></section>')
    page.append('<section><h2>The Evidence — key studies of record</h2><table>')
    for s in studies:
        page.append(f'<tr><td>{html.escape((s.get("title") or "")[:110])}<div class="doi">{html.escape(s.get("journal",""))} {html.escape(str(s.get("year","")))} · {html.escape(s.get("doi",""))}</div></td></tr>')
    page.append('</table></section>')
    page.append('<section><h2>The Levers — graded instruments & the levers to come</h2>')
    if corr:
        page.append('<table><tr><th>Instrument</th><th>Role</th><th>Tier</th><th>Credibility</th><th>Observed effect</th></tr>')
        for c in corr[:12]:
            page.append(f'<tr><td>{html.escape(c.get("instrument",""))}</td><td>{html.escape(c.get("role",""))}</td><td>{html.escape(c.get("tier",""))}</td><td>{html.escape(c.get("credibility",""))}</td><td>{html.escape((c.get("observedEffect") or "")[:90])}</td></tr>')
        page.append('</table>')
    else:
        page.append('<p class="sub">No graded instrument touches this region yet — its lever candidates are named below; the grading is the campaign to come.</p>')
    if exps:
        page.append('<p><b>Experiences of record:</b> ' + ", ".join(html.escape(e["name"]) for e in exps) + '</p>')
    page.append(f'<p class="sub">Candidate levers (Neurosynth-decoded, ungraded — the foundation for the thousands to come): see the dossier folder.</p>')
    page.append('</section>')
    page.append('<section><h2>Explore Further</h2><p><a href="index.html">← All regions</a> · <a href="../../region-bars.html">The harvest chart</a></p></section>')
    return "\n".join(page)

manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
pages = []
for reg in manifest:
    folder = reg["folder"]
    rdir = REGIONS / folder
    mfile = rdir / "master.json"
    if not mfile.exists():
        continue
    m = json.loads(mfile.read_text())
    gfile = rdir / "guide.md"
    guide_body = ""
    if gfile.exists():
        text = gfile.read_text()
        import re as _re
        body = _re.sub(r"^# .*\n", "", text)
        body = _re.sub(r"\n## ", "\n\n## ", body)
        body = html.escape(body).replace("\n\n## ", "\n<section><h2>").replace("\n## ", "</section>\n<section><h2>")
        guide_body = f'<div class="guide">{body}</div></section>'
        if "</section>" not in guide_body[-40:]:
            guide_body += "</section>"
    page = region_page(reg, m, folder)
    if guide_body:
        page += f'\n<section><h2>The Exploration Guide</h2>\n{guide_body}'
    (OUT / f"{m['region']['id']}.html").write_text(wrap(page, m["region"]["name"]) + "\n")
    pages.append({"id": m["region"]["id"], "name": m["region"]["name"], "lobe": m["region"]["lobe"],
                  "evidence": m["evidence"], "folder": folder, "hasGuide": bool(guide_body)})

pages.sort(key=lambda p: p["name"].lower())
index = [f"<h1>The Dossier Explorer</h1>",
         f'<div class="sub">{len(pages)} brain regions · every dossier: the exploration guide, the tagged mind-profile, the network, the literature, the levers. Built from the corpora of record.</div>',
         '<section><div class="grid">']
for p in pages:
    g = " · guide ✓" if p["hasGuide"] else ""
    index.append(f'<div class="card"><a href="{p["id"]}.html"><b>{html.escape(p["name"])}</b></a><div>{html.escape(p["lobe"])} · {p["evidence"]["papersOnDisk"]} papers{g}</div></div>')
index.append('</div></section>')
(OUT / "index.html").write_text(wrap("\n".join(index), "The Dossier Explorer") + "\n")
print(f"dossier explorer built: {len(pages)} region pages + index → public/brain-dossiers/")
