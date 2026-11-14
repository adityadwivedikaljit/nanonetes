#!/usr/bin/env python3
"""gen-region-index.py — /regions/ : the browsable, searchable index of every
functional territory, canonical network, and 3D anatomical region page.

Run from the repo root after gen-region-pages.py:  python3 scripts/gen-region-index.py
"""
from __future__ import annotations

import html as htmllib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data"
OUT = ROOT / "public" / "regions" / "index.html"

regions = json.loads((DATA / "regions.json").read_text())["regions"]
correlates = json.loads((DATA / "correlates.json").read_text()).get("parts", {})
kn = json.loads((DATA / "knowledge.json").read_text()) if (DATA / "knowledge.json").exists() else {}
circuits = kn.get("circuits") or {}

LOBE_LABEL = {
    "frontal": "Frontal lobe",
    "parietal": "Parietal lobe",
    "temporal": "Temporal lobe",
    "occipital": "Occipital lobe",
    "limbic": "Limbic & medial surfaces",
    "insula": "Insula & claustrum",
    "cerebellum": "Cerebellum & brainstem",
    "brainstem": "Cerebellum & brainstem",
}
LOBE_ORDER = ["frontal", "parietal", "temporal", "occipital", "limbic", "insula", "cerebellum", "brainstem"]

ROLE_MAP = {"stimulator": "stimulates", "assessor": "assesses", "inhibitor": "inhibits",
            "stimulates": "stimulates", "assesses": "assesses", "inhibits": "inhibits"}


def counts(rid: str) -> tuple[int, set[str]]:
    rows = correlates.get(rid, [])
    roles: set[str] = set()
    for r in rows:
        role = ROLE_MAP.get((r.get("role") or "").lower(), "")
        if role:
            roles.add(role)
    return len(rows), roles


def territory_counts(members: list[str]) -> tuple[int, set[str]]:
    seen = set()
    roles: set[str] = set()
    for m in members:
        for r in correlates.get(m, []):
            k = (r.get("instrument"), r.get("role"), r.get("observedEffect"))
            seen.add(k)
            role = ROLE_MAP.get((r.get("role") or "").lower(), "")
            if role:
                roles.add(role)
    return len(seen), roles


# Curated functional territories & canonical networks
TERRITORY_ORDER = [
    "dlpfc", "vlpfc", "vmpfc", "dmpfc", "ofc", "apfc", "mpfc", "pfc",
    "dacc", "sgacc", "pcc", "cingulate",
    "tpj", "ipl", "ppc",
    "fef", "sma-complex", "pmc", "m1", "s1",
    "v1", "mt-v5", "ffa", "ppa", "a1",
    "broca", "wernicke", "language",
    "mtl", "dorsal-striatum", "basal-ganglia", "diencephalon-endocrine",
    "dmn", "cen", "salience", "dan", "van", "papez", "reward-circuit",
]

territory_items: list[dict] = []
for cid in TERRITORY_ORDER:
    c = circuits.get(cid)
    if not c:
        continue
    if not (ROOT / "public" / "regions" / cid / "index.html").exists():
        continue
    members = c.get("members") or []
    pairs, roles = territory_counts(members)
    territory_items.append({
        "id": cid,
        "name": c.get("label", cid),
        "abbr": c.get("abbr") or cid.upper(),
        "relation": c.get("relation") or "functional",
        "members": len(members),
        "pairs": pairs,
        "roles": roles,
        "desc": c.get("desc") or "",
    })

by_lobe: dict[str, list[dict]] = {}
for r in regions:
    if not (ROOT / "public" / "regions" / r["id"] / "index.html").exists():
        continue
    lobe = r.get("lobe") or "other"
    key = "cerebellum" if lobe in ("cerebellum", "brainstem") else lobe
    pairs, roles = counts(r["id"])
    partonomy_tags = " ".join(p.get("abbr", "") + " " + p.get("label", "") for p in kn.get("parts", {}).get(r["id"], {}).get("partonomy", []))
    by_lobe.setdefault(key, []).append({
        "id": r["id"],
        "name": r["name"],
        "abbr": r.get("abbr", ""),
        "side": r.get("side", ""),
        "pairs": pairs,
        "roles": roles,
        "tags": partonomy_tags,
    })

total_pairs = sum(len(v) for v in correlates.values())
rows: list[str] = []

if territory_items:
    rows.append(
        f'<section class="lobe" data-sec="territories">'
        f'<h2>Functional territories, prefrontal divisions &amp; canonical networks <span class="n">{len(territory_items)}</span></h2>'
        f'<p class="sec-note">Composite neuroanatomical territories (dlPFC, vlPFC, vmPFC, dmPFC, OFC, TPJ, dACC, sgACC, PCC, Broca, Wernicke, MTL, Basal ganglia) and intrinsic cognitive networks (DMN, CEN/FPCN, Salience, DAN, VAN) resolved to their constituent 3D parcels.</p>'
        f'<ul>'
    )
    for it in territory_items:
        roles_html = "".join(
            f'<span class="role {role}">{role}</span>'
            for role in ("stimulates", "assesses", "inhibits") if role in it["roles"]
        )
        hay = htmllib.escape(f"{it['id']} {it['abbr']} {it['name']} {it['relation']} {it['desc']}".lower())
        roles_attr = " ".join(sorted(it["roles"]))
        rows.append(
            f'<li data-hay="{hay}" data-roles="{roles_attr}">'
            f'<a href="/regions/{it["id"]}/"><span class="ab">{htmllib.escape(it["abbr"])}</span>'
            f'<span class="nm">{htmllib.escape(it["name"])}</span></a>'
            f'<span class="meta">{it["members"]} regions · {it["pairs"]} pairs</span>{roles_html}'
            f'<a class="atlas-pill" href="/brain/?circuit={it["id"]}">3D ↗</a></li>'
        )
    rows.append("</ul></section>")

seen_lobe_keys = set()
for lobe in LOBE_ORDER:
    key = "cerebellum" if lobe in ("cerebellum", "brainstem") else lobe
    if key in seen_lobe_keys:
        continue
    seen_lobe_keys.add(key)
    items = sorted(by_lobe.get(key, []), key=lambda x: (-x["pairs"], x["name"]))
    if not items:
        continue
    rows.append(f'<section class="lobe" data-sec="{key}"><h2>{LOBE_LABEL[lobe]} <span class="n">{len(items)}</span></h2><ul>')
    for it in items:
        roles_html = "".join(
            f'<span class="role {role}">{role}</span>'
            for role in ("stimulates", "assesses", "inhibits") if role in it["roles"]
        )
        side_badge = f' <span class="side">({it["side"]})</span>' if it.get("side") in ("L", "R") else ""
        hay = htmllib.escape(f"{it['id']} {it['abbr']} {it['name']} {LOBE_LABEL[lobe]} {it['tags']}".lower())
        roles_attr = " ".join(sorted(it["roles"]))
        rows.append(
            f'<li data-hay="{hay}" data-roles="{roles_attr}">'
            f'<a href="/regions/{it["id"]}/"><span class="ab">{htmllib.escape(it["abbr"])}</span>'
            f'<span class="nm">{htmllib.escape(it["name"])}{side_badge}</span></a>'
            f'<span class="meta">{it["pairs"]} pairs</span>{roles_html}'
            f'<a class="atlas-pill" href="/brain/?region={it["id"]}">3D ↗</a></li>'
        )
    rows.append("</ul></section>")

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script>
(function () {{
  var k = "nanonetes-theme";
  function apply(t) {{ document.documentElement.setAttribute("data-theme", t); }}
  var saved = null; try {{ saved = localStorage.getItem(k); }} catch (e) {{}}
  apply(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {{
    var s = null; try {{ s = localStorage.getItem(k); }} catch (err) {{}}
    if (!s) apply(e.matches ? "dark" : "light");
  }});
}})();
</script>
<title>Regions &amp; Functional Territories — Nanonetes</title>
<meta name="description" content="Every region, prefrontal subdivision (dlPFC, vlPFC, vmPFC, dmPFC, OFC), functional territory (TPJ, dACC, sgACC, PCC, Broca, Wernicke, MTL), and canonical network (DMN, CEN, Salience) of the human brain atlas.">
<meta name="theme-color" content="#17171B">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Spline+Sans+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/brand/style.css?v=@@V@@">
<style>
  body {{ max-width: 1040px; margin: 0 auto; padding: 0 24px 90px; }}
  h1 {{ font-size: 40px; margin: 30px 0 6px; letter-spacing: -0.02em; }}
  .lede {{ color: var(--ink-soft, #8b8b83); font-size: 16px; max-width: 74ch; margin: 0 0 22px; line-height: 1.5; }}
  .filter-bar {{ display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin: 0 0 30px; padding: 12px 14px; border: 1px solid var(--line, #2a2a2e); border-radius: 10px; }}
  .filter-bar input {{ flex: 1; min-width: 220px; background: transparent; border: 1px solid var(--line, #2a2a2e); color: inherit; padding: 8px 12px; border-radius: 6px; font-family: inherit; font-size: 14px; }}
  .filter-chip {{ appearance: none; background: transparent; border: 1px solid var(--line, #2a2a2e); color: inherit; padding: 6px 12px; border-radius: 6px; font-family: "Spline Sans Mono", ui-monospace, monospace; font-size: 11.5px; cursor: pointer; }}
  .filter-chip.on {{ border-color: #7fb2d9; background: rgba(127, 178, 217, 0.14); }}
  .lobe {{ margin: 0 0 34px; }}
  .lobe h2 {{ font-size: 15px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-soft, #8b8b83); border-top: 1px solid var(--line, #2a2a2e); padding-top: 12px; margin: 0 0 6px; }}
  .lobe h2 .n {{ color: var(--ink, inherit); font-family: "Spline Sans Mono", ui-monospace, monospace; margin-left: 6px; }}
  .sec-note {{ color: var(--ink-soft, #8b8b83); font-size: 13.5px; margin: 0 0 10px; max-width: 78ch; }}
  .lobe ul {{ list-style: none; margin: 0; padding: 0; }}
  .lobe li {{ display: flex; align-items: baseline; gap: 10px; padding: 9px 0; border-bottom: 1px solid color-mix(in srgb, var(--line, #2a2a2e) 60%, transparent); flex-wrap: wrap; }}
  .lobe li a:first-child {{ color: var(--ink, inherit); text-decoration: none; display: flex; gap: 10px; align-items: baseline; flex: 1; min-width: 240px; }}
  .lobe li a:first-child:hover .nm {{ text-decoration: underline; text-underline-offset: 3px; }}
  .lobe .ab {{ font-family: "Spline Sans Mono", ui-monospace, monospace; font-size: 11.5px; color: #7fb2d9; min-width: 68px; font-weight: 500; }}
  .lobe .side {{ font-family: "Spline Sans Mono", ui-monospace, monospace; font-size: 11px; color: var(--ink-soft, #8b8b83); }}
  .lobe .meta {{ font-family: "Spline Sans Mono", ui-monospace, monospace; font-size: 11px; color: var(--ink-soft, #8b8b83); }}
  .role {{ font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; padding: 1px 7px; border-radius: 20px; border: 1px solid currentColor; opacity: 0.8; }}
  .role.stimulates {{ color: #7fb2d9; }}
  .role.assesses {{ color: #9ad4b0; }}
  .role.inhibits {{ color: #d9a07f; }}
  .atlas-pill {{ font-family: "Spline Sans Mono", ui-monospace, monospace; font-size: 11px; text-decoration: none; color: var(--ink-soft, #8b8b83); border: 1px solid var(--line, #2a2a2e); padding: 2px 8px; border-radius: 4px; }}
  .atlas-pill:hover {{ color: var(--ink, inherit); border-color: #7fb2d9; }}
  .foot {{ margin-top: 40px; color: var(--ink-soft, #8b8b83); font-size: 13px; }}
</style>
</head>
<body>
<header class="site-head">
  <a class="wordmark" href="/">nanonetes</a>
  <nav class="site-nav" id="site-nav" aria-label="Site">
    <a href="/">Home</a>
    <a href="/brain/">Brain</a>
    <a href="/instruments/">Instruments</a>
    <a href="/regions/" aria-current="page">Regions</a>
    <a href="/#contact">Contact</a>
  </nav>
  <button class="theme-toggle" id="theme-toggle" type="button" aria-label="Switch light or dark theme">◐</button>
</header>
<h1>Regions &amp; Functional Territories</h1>
<p class="lede">{len(territory_items)} functional territories &amp; networks (dlPFC, vlPFC, vmPFC, dmPFC, OFC, TPJ, dACC, sgACC, PCC, Broca, Wernicke, MTL, DMN, CEN, Salience…) and {sum(len(v) for v in by_lobe.values())} 3D anatomical regions of record — every one carries its own volumetric geometry, decoded cognitive profile, and graded instruments ({total_pairs:,} graded pairs in total).</p>
<div class="filter-bar">
  <input type="search" id="reg-q" placeholder="Search dlPFC, vmPFC, OFC, TPJ, DMN, hippocampus, BA44, superior frontal…" aria-label="Search regions and territories">
  <button type="button" class="filter-chip on" data-role="all">All</button>
  <button type="button" class="filter-chip" data-role="territories">Territories &amp; Networks</button>
  <button type="button" class="filter-chip" data-role="stimulates">Stimulates</button>
  <button type="button" class="filter-chip" data-role="assesses">Assesses</button>
  <button type="button" class="filter-chip" data-role="inhibits">Inhibits</button>
</div>
{''.join(rows)}
<p class="foot">Counts are computed directly from the graded correlate matrix and the 256³ FreeSurfer aparc.a2009s+aseg volumetric atlas.</p>
<script>
(function () {{
  var q = document.getElementById("reg-q");
  var chips = Array.from(document.querySelectorAll(".filter-chip"));
  var secs = Array.from(document.querySelectorAll("section.lobe"));
  var role = "all";
  function apply() {{
    var term = (q.value || "").trim().toLowerCase();
    secs.forEach(function (sec) {{
      var isTerr = sec.getAttribute("data-sec") === "territories";
      if (role === "territories" && !isTerr) {{ sec.hidden = true; return; }}
      var lis = Array.from(sec.querySelectorAll("li"));
      var vis = 0;
      lis.forEach(function (li) {{
        var hay = li.getAttribute("data-hay") || "";
        var r = li.getAttribute("data-roles") || "";
        var okQ = !term || hay.indexOf(term) !== -1;
        var okR = role === "all" || role === "territories" || r.indexOf(role) !== -1;
        li.hidden = !(okQ && okR);
        if (!li.hidden) vis++;
      }});
      sec.hidden = vis === 0;
    }});
  }}
  q.addEventListener("input", apply);
  chips.forEach(function (c) {{
    c.addEventListener("click", function () {{
      role = c.getAttribute("data-role") || "all";
      chips.forEach(function (x) {{ x.classList.toggle("on", x === c); }});
      apply();
    }});
  }});
}})();
</script>
</body>
</html>
"""
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(html)
manifest = sorted(
    {x["id"] for v in by_lobe.values() for x in v} |
    {x["id"] for x in territory_items}
)
(ROOT / "public" / "regions" / "manifest.json").write_text(json.dumps({"regions": manifest}, indent=0) + "\n")
listed = sum(len(v) for v in by_lobe.values())
print(f"regions index: {len(territory_items)} territories + {listed} anatomical regions -> {OUT}")
