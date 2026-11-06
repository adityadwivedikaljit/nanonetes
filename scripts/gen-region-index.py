#!/usr/bin/env python3
"""gen-region-index.py — /regions/ : the browsable index of every region page.

112 region pages existed with no door into them. This writes the door: a
static, crawlable list grouped by lobe, with the same counts the pages use
(graded pairs, instruments that stimulate / assess / inhibit).

Run from the repo root after gen-region-pages.py:  python3 scripts/gen-region-index.py
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data"
OUT = ROOT / "public" / "regions" / "index.html"

regions = json.loads((DATA / "regions.json").read_text())["regions"]
correlates = json.loads((DATA / "correlates.json").read_text()).get("parts", {})
groups = json.loads((DATA / "region-groups.json").read_text())

LOBE_LABEL = {
    "frontal": "Frontal lobe",
    "parietal": "Parietal lobe",
    "temporal": "Temporal lobe",
    "occipital": "Occipital lobe",
    "limbic": "Limbic & medial surfaces",
    "insula": "Insula & opercula",
    "cerebellum": "Cerebellum & brainstem",
    "brainstem": "Cerebellum & brainstem",
}
LOBE_ORDER = ["frontal", "parietal", "temporal", "occipital", "limbic", "insula", "cerebellum", "brainstem"]


def counts(rid: str) -> tuple[int, set[str]]:
    rows = correlates.get(rid, [])
    roles: set[str] = set()
    for r in rows:
        role = (r.get("role") or "").lower()
        if role:
            roles.add(role)
    return len(rows), roles


by_lobe: dict[str, list[dict]] = {}
missing = 0
for r in regions:
    if not (ROOT / "public" / "regions" / r["id"] / "index.html").exists():
        missing += 1
        continue
    lobe = r.get("lobe") or "other"
    key = "cerebellum" if lobe in ("cerebellum", "brainstem") else lobe
    pairs, roles = counts(r["id"])
    by_lobe.setdefault(key, []).append({"id": r["id"], "name": r["name"], "abbr": r.get("abbr", ""),
                                        "pairs": pairs, "roles": roles})

total_pairs = sum(len(v) for v in correlates.values())
rows: list[str] = []
for lobe in LOBE_ORDER:
    items = sorted(by_lobe.get(lobe, []), key=lambda x: (-x["pairs"], x["name"]))
    if not items:
        continue
    rows.append(f'<section class="lobe"><h2>{LOBE_LABEL[lobe]} <span class="n">{len(items)}</span></h2><ul>')
    for it in items:
        roles = "".join(
            f'<span class="role {role}">{role}</span>'
            for role in ("stimulates", "assesses", "inhibits") if role in it["roles"]
        )
        rows.append(
            f'<li><a href="/regions/{it["id"]}/"><span class="nm">{it["name"]}</span>'
            f'<span class="ab">{it["abbr"]}</span></a>'
            f'<span class="meta">{it["pairs"]} pairs</span>{roles}</li>'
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
<title>Regions — Nanonetes</title>
<meta name="description" content="Every region of the atlas: what it does, where it sits, and the instruments that stimulate, assess or inhibit it — generated from the correlate matrix of record.">
<meta name="theme-color" content="#17171B">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Spline+Sans+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/brand/style.css?v=@@V@@">
<style>
  body {{ max-width: 1040px; margin: 0 auto; padding: 0 24px 90px; }}
  h1 {{ font-size: 40px; margin: 30px 0 6px; letter-spacing: -0.02em; }}
  .lede {{ color: var(--ink-soft, #8b8b83); font-size: 16px; max-width: 70ch; margin: 0 0 34px; }}
  .lobe {{ margin: 0 0 34px; }}
  .lobe h2 {{ font-size: 15px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-soft, #8b8b83); border-top: 1px solid var(--line, #2a2a2e); padding-top: 12px; margin: 0 0 6px; }}
  .lobe h2 .n {{ color: var(--ink, inherit); font-family: "Spline Sans Mono", ui-monospace, monospace; margin-left: 6px; }}
  .lobe ul {{ list-style: none; margin: 0; padding: 0; }}
  .lobe li {{ display: flex; align-items: baseline; gap: 12px; padding: 9px 0; border-bottom: 1px solid color-mix(in srgb, var(--line, #2a2a2e) 60%, transparent); }}
  .lobe li a {{ color: var(--ink, inherit); text-decoration: none; display: flex; gap: 10px; align-items: baseline; flex: 1; }}
  .lobe li a:hover .nm {{ text-decoration: underline; text-underline-offset: 3px; }}
  .lobe .ab {{ font-family: "Spline Sans Mono", ui-monospace, monospace; font-size: 11px; color: var(--ink-soft, #8b8b83); min-width: 44px; }}
  .lobe .meta {{ font-family: "Spline Sans Mono", ui-monospace, monospace; font-size: 11px; color: var(--ink-soft, #8b8b83); }}
  .role {{ font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; padding: 1px 7px; border-radius: 20px; border: 1px solid currentColor; opacity: 0.75; }}
  .role.stimulates {{ color: #7fb2d9; }}
  .role.assesses {{ color: #9ad4b0; }}
  .role.inhibits {{ color: #d9a07f; }}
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
<h1>Regions</h1>
<p class="lede">{sum(len(v) for v in by_lobe.values())} regions of record — every one has its own page: what it does, where it sits,
and the graded instruments that stimulate, assess or inhibit it. {total_pairs:,} graded pairs in total.</p>
{''.join(rows)}
<p class="foot">Counts are the data's counts: the graded correlate matrix, not an editorial hand.</p>
</body>
</html>
"""
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(html)
manifest = sorted(x["id"] for v in by_lobe.values() for x in v)
(ROOT / "public" / "regions" / "manifest.json").write_text(json.dumps({"regions": manifest}, indent=0) + "\n")
listed = sum(len(v) for v in by_lobe.values())
print(f"regions index: {listed} regions with pages, {len(regions)-listed} without -> {OUT}")
