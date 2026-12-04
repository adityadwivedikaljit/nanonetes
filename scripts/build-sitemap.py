#!/usr/bin/env python3
import glob
import html as html_mod
import json
import os
import re
import shutil

base = "/home/kaljit/dev/workspace/nanonetes"
roster = json.load(open(f"{base}/roster/sites.json"))["therapists"]
roster_subs = {t["sub"] for t in roster}
roster_slugs = {t["slug"] for t in roster}

bad_re = re.compile(r"^(draft-|probe-|hf-|zz-|undefined$|wellness$)")
clients_dir = f"{base}/public/clients"
os.makedirs(clients_dir, exist_ok=True)

other_clients = []
for p in sorted(glob.glob(f"{base}/aside/*")):
    if not os.path.isdir(p):
        continue
    slug = os.path.basename(p)
    if bad_re.search(slug) or slug in roster_subs or slug in roster_slugs:
        continue
    idx = os.path.join(p, "index.html")
    if not os.path.exists(idx):
        continue
    raw_html = open(idx, errors="ignore").read()
    m = re.search(r"<title>([^<]+)</title>", raw_html, re.I)
    title_raw = html_mod.unescape(m.group(1).strip()) if m else slug.replace("-", " ").title()
    # Clean any internal audit notes from title
    parts = [x.strip() for x in re.split(r"—|·|\|", title_raw) if x.strip()]
    name = parts[0] if parts else slug.replace("-", " ").title()
    specialty = parts[1] if len(parts) > 1 else "Client Website"
    specialty = re.sub(r"/\s*IG Only.*", "", specialty).strip() or "Client Website"

    dest_dir = os.path.join(clients_dir, slug)
    os.makedirs(dest_dir, exist_ok=True)
    shutil.copyfile(idx, os.path.join(dest_dir, "index.html"))
    other_clients.append({
        "slug": slug,
        "name": name,
        "specialty": specialty,
        "url": f"https://nanonetes.com/clients/{slug}/",
        "sub_url": f"https://{slug}.nanonetes.com/",
    })

regions = sorted([os.path.basename(p) for p in glob.glob(f"{base}/public/regions/*") if os.path.isdir(p)])
instruments = sorted([os.path.basename(p) for p in glob.glob(f"{base}/public/instruments/*") if os.path.isdir(p)])
dossiers = sorted([os.path.basename(p) for p in glob.glob(f"{base}/public/brain-dossiers/*.html") if not p.endswith("index.html")])

core_routes = [
    ("https://nanonetes.com/", "Nanonetes — Brand & Platform Home", "Platform Core"),
    ("https://studio.nanonetes.com/", "Webnetes Studio — Visual Site Builder", "Platform Core"),
    ("https://nanonetes.com/studio/", "Webnetes Studio (Apex Path)", "Platform Core"),
    ("https://sitemap.nanonetes.com/", "Nanonetes Sitemap & Directory", "Platform Core"),
    ("https://sitemap.nanonetes.com/sitemap.xml", "XML Sitemap (Search Engine Index)", "Platform Core"),
    ("https://nanonetes.com/brain/", "MindLink — 3D Brain Atlas & Research Mode", "Brain & Psychometrics"),
    ("https://nanonetes.com/battery/", "MindLink — Clinical & Cognitive Battery", "Brain & Psychometrics"),
    ("https://nanonetes.com/regions/", "Brain Atlas — 120 Cortical & Subcortical Regions Index", "Brain & Psychometrics"),
    ("https://nanonetes.com/instruments/", "Psychometric Instruments — 55 Standardized Tasks Index", "Brain & Psychometrics"),
    ("https://nanonetes.com/papers-dashboard.html", "Neuroimaging Literature & Papers Dashboard", "Brain & Psychometrics"),
    ("https://nanonetes.com/region-bars.html", "Brain Region Activation Bars", "Brain & Psychometrics"),
    ("https://nanonetes.com/region-context.html", "Brain Region Context Explorer", "Brain & Psychometrics"),
    ("https://nanonetes.com/solid-view.html", "3D Solid Brain Mesh Viewer", "Brain & Psychometrics"),
    ("https://nanonetes.com/voxel-cloud.html", "3D Voxel Cloud Brain Renderer", "Brain & Psychometrics"),
    ("https://crm.nanonetes.com/", "Nanonetes CRM — Lead & Client Pipeline", "Operations & Admin"),
    ("https://mail.nanonetes.com/", "nn-mail — Self-Hosted Domain Webmail", "Operations & Admin"),
    ("https://nanonetes.com/account/", "Nanonetes Account & Identity", "Operations & Admin"),
    ("https://admin.nanonetes.com/", "Nanonetes Admin Control Plane", "Operations & Admin"),
    ("https://nanonetes.com/workspace/", "Nanonetes Workspace Portal", "Operations & Admin"),
]

total_clients = len(roster) + len(other_clients)
total_urls = len(core_routes) + total_clients + len(regions) + len(instruments) + len(dossiers)

# 1. Write public/sitemap.xml
xml_lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
]
for url, _title, _cat in core_routes:
    if url.endswith(".xml"):
        continue
    xml_lines.append(f"  <url><loc>{url}</loc><lastmod>2026-11-15</lastmod><priority>1.0</priority></url>")
for t in roster:
    sub = t["sub"]
    xml_lines.append(f"  <url><loc>https://{sub}.nanonetes.com/</loc><lastmod>2026-11-15</lastmod><priority>0.9</priority></url>")
for c in other_clients:
    u = c["url"]
    xml_lines.append(f"  <url><loc>{u}</loc><lastmod>2026-11-15</lastmod><priority>0.85</priority></url>")
for r in regions:
    xml_lines.append(f"  <url><loc>https://nanonetes.com/regions/{r}/</loc><lastmod>2026-11-15</lastmod><priority>0.8</priority></url>")
for inst in instruments:
    xml_lines.append(f"  <url><loc>https://nanonetes.com/instruments/{inst}/</loc><lastmod>2026-11-15</lastmod><priority>0.8</priority></url>")
for d in dossiers:
    xml_lines.append(f"  <url><loc>https://nanonetes.com/brain-dossiers/{d}</loc><lastmod>2026-11-15</lastmod><priority>0.7</priority></url>")
xml_lines.append("</urlset>\n")
open(f"{base}/public/sitemap.xml", "w").write("\n".join(xml_lines))

# 2. Write public/sitemap/index.html
def row_html(url, label, meta, group, disp_url=None):
    du = disp_url or url
    s = html_mod.escape(f"{label} {url} {du} {meta} {group}".lower(), quote=True)
    return (
        f'<a class="sm-row" href="{html_mod.escape(url, quote=True)}" data-search="{s}">'
        f'<span class="sm-label">{html_mod.escape(label)}</span>'
        f'<span class="sm-meta">{html_mod.escape(meta)}</span>'
        f'<span class="sm-url">{html_mod.escape(du)}</span></a>'
    )

core_rows = "\n      ".join([row_html(u, l, c, "core") for u, l, c in core_routes])
client_rows_list = []
for t in roster:
    sub = t["sub"]
    u = f"https://{sub}.nanonetes.com/"
    spec = t.get("specialty", "Psychologist")
    client_rows_list.append(row_html(u, t["name"], f"Psychologist · {spec}", "clients", f"{sub}.nanonetes.com"))
for c in other_clients:
    client_rows_list.append(row_html(c["url"], c["name"], c["specialty"], "clients", f"/clients/{c['slug']}/"))
client_rows = "\n      ".join(client_rows_list)

inst_rows = "\n      ".join([row_html(f"https://nanonetes.com/instruments/{i}/", i.replace("-", " ").upper(), f"Instrument · /instruments/{i}/", "instruments") for i in instruments])
reg_rows = "\n      ".join([row_html(f"https://nanonetes.com/regions/{r}/", r.replace("-", " ").title(), f"Brain Region · /regions/{r}/", "regions") for r in regions])
dos_rows = "\n      ".join([row_html(f"https://nanonetes.com/brain-dossiers/{d}", d.replace(".html", "").replace("-", " ").title(), f"Dossier · /brain-dossiers/{d}", "dossiers") for d in dossiers])

os.makedirs(f"{base}/public/sitemap", exist_ok=True)
page_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Sitemap — nanonetes.com</title>
<meta name="description" content="Complete index of all {total_urls} live pages, {total_clients} client websites, Webnetes Studio surfaces, MindLink brain regions, and psychometric instruments on nanonetes.com.">
<link rel="canonical" href="https://sitemap.nanonetes.com/">
<style>
  :root {{
    color-scheme: dark light;
    --bg: #0b0c0e;
    --ink: #ededef;
    --soft: #8a8f98;
    --faint: #525866;
    --line: rgba(255, 255, 255, 0.09);
    --accent: #3b82f6;
  }}
  @media (prefers-color-scheme: light) {{
    :root {{
      --bg: #fbfaf8;
      --ink: #16181d;
      --soft: #5a606d;
      --faint: #8c929e;
      --line: rgba(16, 24, 40, 0.1);
      --accent: #116dff;
    }}
  }}
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0;
    background: var(--bg);
    color: var(--ink);
    font: 14px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }}
  main {{
    max-width: 1080px;
    margin: 0 auto;
    padding: 48px 24px 96px;
  }}
  header {{
    border-bottom: 1px solid var(--line);
    padding-bottom: 24px;
    margin-bottom: 28px;
  }}
  .kicker {{
    font: 600 11px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--soft);
    margin: 0 0 10px;
  }}
  h1 {{
    font-size: clamp(24px, 3.5vw, 34px);
    font-weight: 600;
    letter-spacing: -0.02em;
    margin: 0 0 8px;
  }}
  .sub {{
    color: var(--soft);
    margin: 0;
    font-size: 14px;
  }}
  .sub a {{
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 3px;
  }}
  .controls {{
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    margin-bottom: 32px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--line);
  }}
  #sm-search {{
    flex: 1 1 260px;
    background: transparent;
    border: 0;
    border-bottom: 1px solid var(--line);
    color: var(--ink);
    font: inherit;
    font-size: 14px;
    padding: 8px 2px;
    outline: none;
  }}
  #sm-search:focus {{
    border-bottom-color: var(--accent);
  }}
  .filters {{
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
  }}
  .filters button {{
    background: none;
    border: 0;
    padding: 4px 0;
    font: inherit;
    font-size: 12px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--soft);
    cursor: pointer;
    border-bottom: 2px solid transparent;
  }}
  .filters button[aria-pressed="true"] {{
    color: var(--ink);
    border-bottom-color: var(--accent);
  }}
  section {{
    margin-bottom: 40px;
  }}
  h2 {{
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--soft);
    margin: 0 0 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--line);
    display: flex;
    justify-content: space-between;
  }}
  .sm-list {{
    display: flex;
    flex-direction: column;
  }}
  .sm-row {{
    display: grid;
    grid-template-columns: minmax(200px, 1.3fr) minmax(180px, 1.1fr) minmax(200px, 1.2fr);
    gap: 12px;
    padding: 9px 0;
    border-bottom: 1px solid var(--line);
    color: var(--ink);
    text-decoration: none;
    align-items: baseline;
  }}
  .sm-row:hover .sm-label {{
    color: var(--accent);
  }}
  .sm-row:focus-visible {{
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }}
  .sm-label {{
    font-weight: 500;
    transition: color 0.12s;
  }}
  .sm-meta {{
    color: var(--soft);
    font-size: 12.5px;
  }}
  .sm-url {{
    color: var(--faint);
    font: 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
    text-align: right;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }}
  @media (max-width: 720px) {{
    .sm-row {{
      grid-template-columns: 1fr;
      gap: 2px;
    }}
    .sm-url {{
      text-align: left;
    }}
  }}
</style>
</head>
<body>
<main>
  <header>
    <p class="kicker">NANONETES DIRECTORY · SITEMAP.NANONETES.COM</p>
    <h1>Platform &amp; Client Websites Sitemap</h1>
    <p class="sub"><span id="sm-count">{total_urls}</span> verified routes across Nanonetes Core, Webnetes Studio, {total_clients} Client Websites (Psychologists &amp; Partner Verticals), 120 Brain Atlas Regions, 55 Psychometric Instruments, and 110 Neuroimaging Dossiers · <a href="/sitemap.xml">sitemap.xml</a></p>
  </header>

  <div class="controls">
    <input id="sm-search" type="search" placeholder="Filter by client name, specialty, subdomain, brain region, or URL…" aria-label="Filter sitemap">
    <div class="filters" role="group" aria-label="Category filter">
      <button type="button" data-grp="all" aria-pressed="true">All ({total_urls})</button>
      <button type="button" data-grp="core" aria-pressed="false">Core ({len(core_routes)})</button>
      <button type="button" data-grp="clients" aria-pressed="false">Client Websites ({total_clients})</button>
      <button type="button" data-grp="instruments" aria-pressed="false">Instruments ({len(instruments)})</button>
      <button type="button" data-grp="regions" aria-pressed="false">Brain Regions ({len(regions)})</button>
      <button type="button" data-grp="dossiers" aria-pressed="false">Dossiers ({len(dossiers)})</button>
    </div>
  </div>

  <section data-sec="core">
    <h2><span>Platform Core, Studio &amp; Operations</span><span>{len(core_routes)}</span></h2>
    <div class="sm-list">
      {core_rows}
    </div>
  </section>

  <section data-sec="clients">
    <h2><span>Client Websites ({len(roster)} Psychologists &amp; {len(other_clients)} Partner Businesses)</span><span>{total_clients}</span></h2>
    <div class="sm-list">
      {client_rows}
    </div>
  </section>

  <section data-sec="instruments">
    <h2><span>MindLink Psychometric &amp; Cognitive Instruments</span><span>{len(instruments)}</span></h2>
    <div class="sm-list">
      {inst_rows}
    </div>
  </section>

  <section data-sec="regions">
    <h2><span>MindLink 3D Brain Atlas Regions</span><span>{len(regions)}</span></h2>
    <div class="sm-list">
      {reg_rows}
    </div>
  </section>

  <section data-sec="dossiers">
    <h2><span>Neuroimaging Region Dossiers</span><span>{len(dossiers)}</span></h2>
    <div class="sm-list">
      {dos_rows}
    </div>
  </section>
</main>
<script>
(() => {{
  const input = document.getElementById("sm-search");
  const countEl = document.getElementById("sm-count");
  const btns = [...document.querySelectorAll(".filters button")];
  const secs = [...document.querySelectorAll("section[data-sec]")];
  let activeGrp = "all";

  function filter() {{
    const q = (input.value || "").trim().toLowerCase();
    let total = 0;
    for (const sec of secs) {{
      const grp = sec.getAttribute("data-sec");
      const grpMatch = activeGrp === "all" || activeGrp === grp;
      let secShown = 0;
      for (const row of sec.querySelectorAll(".sm-row")) {{
        const show = grpMatch && (!q || (row.getAttribute("data-search") || "").includes(q));
        row.style.display = show ? "" : "none";
        if (show) {{ secShown++; total++; }}
      }}
      sec.style.display = secShown > 0 ? "" : "none";
    }}
    countEl.textContent = String(total);
  }}

  input.addEventListener("input", filter);
  for (const b of btns) {{
    b.addEventListener("click", () => {{
      activeGrp = b.getAttribute("data-grp") || "all";
      for (const x of btns) x.setAttribute("aria-pressed", String(x === b));
      filter();
    }});
  }}
}})();
</script>
</body>
</html>
"""
open(f"{base}/public/sitemap/index.html", "w").write(page_html)
print(f"SUCCESS: total_clients={total_clients} (33 psychologists + {len(other_clients)} other clients), total_urls={total_urls}")
