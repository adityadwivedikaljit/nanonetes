#!/usr/bin/env python3
"""gen-region-pages.py — generate /regions/<id>/ for every region of record
(the correlate matrix's parts, unioned with the knowledge corpus).

Each page is the SAME bootstrap shell: window.__REGION_ID__ +
/assets/regions/render.js renders everything from the data of record —
anatomy, what-it-does, the graded instrument story, per-lobe theme.
Run from repo root; writes into public/.

Usage: python3 scripts/gen-region-pages.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data"

TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script>
(function () {
  var k = "nanonetes-theme";
  function apply(t) { document.documentElement.setAttribute("data-theme", t); }
  var saved = null;
  try { saved = localStorage.getItem(k); } catch (e) {}
  apply(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
    var s = null; try { s = localStorage.getItem(k); } catch (err) {}
    if (!s) apply(e.matches ? "dark" : "light");
  });
})();
</script>
<title>__ID__ — Regions — Nanonetes</title>
<meta name="description" content="__ID__: what it does, where it sits, and every graded instrument that stimulates, assesses, or inhibits it — generated from the correlate matrix of record.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%2317171B'/%3E%3Cpath d='M19 47V27a13 13 0 0 1 26 0v20' stroke='%238FAFDA' stroke-width='10' fill='none' stroke-linecap='round'/%3E%3C/svg%3E">
<meta name="theme-color" content="#17171B">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Spline+Sans+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/brand/style.css?v=@@V@@">
<link rel="stylesheet" href="/assets/battery/battery.css?v=@@V@@">
<style>
  :root { --region-accent: #8FAFDA; }
  body { max-width: 980px; margin: 0 auto; padding: 0 24px 80px; }
  .region-head h1 { font-size: 40px; margin: 28px 0 4px; letter-spacing: -0.02em; }
  .region-head h1::after { content: ""; display: block; width: 64px; height: 3px; background: var(--region-accent); margin-top: 10px; border-radius: 2px; }
  .region-meta { color: var(--ink-soft, #8b8b83); font-size: 15px; margin: 10px 0 2px; }
  .region-meta strong { color: inherit; font-family: "Spline Sans Mono", ui-monospace, monospace; }
  .region-lobe { color: var(--region-accent); font-size: 13.5px; margin: 0 0 20px; }
  .region-block { display: none; margin: 0 0 22px; }
  .region-block .label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-soft, #8b8b83); }
  .region-block p { font-size: 16px; line-height: 1.55; margin: 6px 0 0; max-width: 74ch; }
  .region-story h2 { font-size: 24px; margin: 34px 0 6px; letter-spacing: -0.01em; }
  .region-note { color: var(--ink-soft, #8b8b83); font-size: 13.5px; margin: 0 0 18px; max-width: 72ch; }
  .region-inst { border-top: 1px solid var(--line, #2a2a2e); padding: 18px 0 14px; }
  .region-inst h3 { font-size: 19px; margin: 0 0 6px; }
  .region-inst h3 a { color: var(--region-accent); text-decoration: none; }
  .region-inst h3 a:hover { text-decoration: underline; }
  .region-roles .role { font-family: "Spline Sans Mono", ui-monospace, monospace; font-size: 11.5px; padding: 2px 8px; border-radius: 3px; margin-right: 8px; }
  .role-stimulates { background: rgba(143,175,218,0.14); color: #8FAFDA; }
  .role-assesses { background: rgba(143,218,167,0.12); color: #8FDAA7; }
  .role-inhibits { background: rgba(218,143,175,0.12); color: #DA8FAF; }
  .region-fx { font-size: 14px; color: var(--ink-soft, #9a9a90); margin: 6px 0 0; max-width: 74ch; }
  .region-runlink { margin: 12px 0 0; }
  .role-link { font-size: 13.5px; text-decoration: none; border: 1px solid var(--line, #2a2a2e); padding: 7px 14px; border-radius: 4px; color: var(--ink, #e8e8e3); }
  .role-link:hover { border-color: var(--region-accent); }
</style>
</head>
<body>

<header class="site-head">
  <a class="wordmark" href="/">nanonetes</a>
  <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Menu">
    <span class="lines" aria-hidden="true"></span>
  </button>
  <nav class="site-nav" id="site-nav" aria-label="Site">
    <a href="/">Home</a>
    <a href="/brain/">Brain</a>
    <a href="/instruments/">Instruments</a>
    <a href="/regions/">Regions</a>
    <a href="/#contact">Contact</a>
  </nav>
  <button class="theme-toggle" id="theme-toggle" type="button" aria-label="Switch light or dark theme">
    <svg class="ic-sun" aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.4"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7"/></svg>
    <svg class="ic-moon" aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 14.2A8.6 8.6 0 0 1 9.8 3.4a8.6 8.6 0 1 0 10.8 10.8Z"/></svg>
  </button>
  <div class="auth-slot" id="auth-slot"></div>
</header>

<main>
  <section class="region-head">
    <h1 id="region-name">__ID__</h1>
    <p class="region-meta" id="region-meta">loading from the data of record…</p>
    <p class="region-lobe" id="region-lobe"></p>
    <div class="region-block" id="region-does-block">
      <div class="label">What it does</div>
      <p id="region-does"></p>
    </div>
    <div class="region-block" id="region-sits-block">
      <div class="label">Where it sits</div>
      <p id="region-sits"></p>
    </div>
  </section>
  <section class="region-story" id="region-story"></section>
</main>

<script>window.__REGION_ID__ = "__ID__";</script>
<script type="module" src="/assets/regions/render.js?v=@@V@@"></script>
<script src="/assets/brand/firebase-config.js?v=@@V@@"></script>
<script type="module" src="/assets/brand/auth.js?v=@@V@@"></script>
</body>
</html>
"""

def main():
    corr = json.load(open(DATA / "correlates.json"))
    kn = json.load(open(DATA / "knowledge.json"))
    # EVERY part-address, not only the ones with graded rows: regions.json is
    # the atlas index of record, and a region with no correlates yet still
    # deserves its page (it says so honestly). 10 Brodmann areas were missing.
    regs = json.load(open(DATA / "regions.json"))["regions"]
    ids = sorted({r["id"] for r in regs} | set(corr["parts"].keys()) | set(kn["parts"].keys()))
    made = 0
    for rid in ids:
        d = ROOT / "public" / "regions" / rid
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(TEMPLATE.replace("__ID__", rid))
        made += 1
    print(f"generated {made} region pages into public/regions/")

if __name__ == "__main__":
    main()
