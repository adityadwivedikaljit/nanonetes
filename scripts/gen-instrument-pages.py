#!/usr/bin/env python3
"""gen-instrument-pages.py — generate /instruments/<id>/ for every instrument
in the hosted crosswalk (public/assets/brain/data/hosted-instruments.json).

Each page is the SAME bootstrap shell: it sets window.__INSTRUMENT_ID__ and
imports /assets/instruments/render.js, which renders everything from the data
of record. Never a hand-typed count. Run from repo root; writes into public/.

Usage: python3 scripts/gen-instrument-pages.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
XW = ROOT / "public" / "assets" / "brain" / "data" / "hosted-instruments.json"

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
<title>__ID__ — Instruments — Nanonetes</title>
<meta name="description" content="__ID__: what it measures, how to play it in the browser, and every graded brain region it engages — generated from the correlate matrix of record.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%2317171B'/%3E%3Cpath d='M19 47V27a13 13 0 0 1 26 0v20' stroke='%238FAFDA' stroke-width='10' fill='none' stroke-linecap='round'/%3E%3C/svg%3E">
<meta name="theme-color" content="#17171B">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Spline+Sans+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/brand/style.css?v=@@V@@">
<link rel="stylesheet" href="/assets/battery/battery.css?v=@@V@@">
<style>
  body { max-width: 980px; margin: 0 auto; padding: 0 24px 80px; }
  .inst-head h1 { font-size: 40px; margin: 28px 0 4px; letter-spacing: -0.02em; }
  .inst-meta { color: var(--ink-soft, #8b8b83); font-size: 15px; margin: 0 0 18px; }
  .inst-meta strong { color: inherit; font-family: "Spline Sans Mono", ui-monospace, monospace; }
  .inst-measures { font-size: 17px; margin: 0 0 14px; max-width: 70ch; }
  .inst-how-block { border-left: 2px solid var(--line, #2a2a2e); padding: 4px 0 4px 14px; margin: 0 0 22px; }
  .inst-how-block .label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-soft, #8b8b83); }
  .inst-how { font-size: 15px; margin: 4px 0 0; max-width: 72ch; }
  .inst-run { display: none; font-size: 15px; }
  .inst-correlates h2 { font-size: 24px; margin: 34px 0 6px; letter-spacing: -0.01em; }
  .corr-note { color: var(--ink-soft, #8b8b83); font-size: 13.5px; margin: 0 0 18px; max-width: 72ch; }
  .inst-region { border-top: 1px solid var(--line, #2a2a2e); padding: 18px 0 14px; }
  .inst-region h3 { font-size: 19px; margin: 0 0 6px; }
  .inst-roles .role { font-family: "Spline Sans Mono", ui-monospace, monospace; font-size: 11.5px; padding: 2px 8px; border-radius: 3px; margin-right: 8px; }
  .role-stimulates { background: rgba(143,175,218,0.14); color: #8FAFDA; }
  .role-assesses { background: rgba(143,218,167,0.12); color: #8FDAA7; }
  .role-inhibits { background: rgba(218,143,175,0.12); color: #DA8FAF; }
  .inst-fx { font-size: 14px; color: var(--ink-soft, #9a9a90); margin: 6px 0 0; max-width: 74ch; }
  .inst-links { margin: 12px 0 0; display: flex; flex-wrap: wrap; gap: 8px; }
  .role-link { font-size: 13.5px; text-decoration: none; border: 1px solid var(--line, #2a2a2e); padding: 7px 14px; border-radius: 4px; color: var(--ink, #e8e8e3); }
  .role-link:hover { border-color: var(--ink-soft, #8b8b83); }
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
  <section class="inst-head">
    <h1 id="inst-name">__ID__</h1>
    <p class="inst-meta" id="inst-meta">loading from the data of record…</p>
    <p class="inst-measures" id="inst-measures"></p>
    <div class="inst-how-block" id="inst-how-block">
      <div class="label">How to play</div>
      <p class="inst-how" id="inst-how"></p>
    </div>
    <a class="button primary inst-run" id="inst-run" href="#">Run this instrument in your browser</a>
  </section>
  <section class="inst-correlates" id="inst-correlates"></section>
</main>

<script>window.__INSTRUMENT_ID__ = "__ID__";</script>
<script type="module" src="/assets/instruments/render.js?v=@@V@@"></script>
<script src="/assets/brand/firebase-config.js?v=@@V@@"></script>
<script type="module" src="/assets/brand/auth.js?v=@@V@@"></script>
</body>
</html>
"""

def main():
    xw = json.load(open(XW))
    hosted = xw.get("hosted") or xw
    ids = sorted(set(hosted.keys()) | set(v for v in hosted.values() if isinstance(v, str) and v))
    made = 0
    for iid in ids:
        d = ROOT / "public" / "instruments" / iid
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(TEMPLATE.replace("__ID__", iid))
        made += 1
    print(f"generated {made} instrument pages into public/instruments/")

if __name__ == "__main__":
    main()
