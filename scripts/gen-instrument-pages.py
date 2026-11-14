#!/usr/bin/env python3
"""gen-instrument-pages.py — generate /instruments/<id>/ for every instrument
in the hosted crosswalk (public/assets/brain/data/hosted-instruments.json).

Each page is the SAME bootstrap shell: it sets window.__INSTRUMENT_ID__ and
imports /assets/instruments/render.js, which renders everything from the data
of record (hosted-instruments.json, instruments-meta.json, correlates.json,
regions.json, and the battery module). Never a hand-typed count.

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
<meta name="description" content="__ID__: psychometric validity, behavioral telemetry specification, how to run it in the browser, and every graded brain region and functional territory it engages.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%2317171B'/%3E%3Cpath d='M19 47V27a13 13 0 0 1 26 0v20' stroke='%238FAFDA' stroke-width='10' fill='none' stroke-linecap='round'/%3E%3C/svg%3E">
<meta name="theme-color" content="#17171B">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Spline+Sans+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/brand/style.css?v=@@V@@">
<link rel="stylesheet" href="/assets/battery/battery.css?v=@@V@@">
<style>
  body { max-width: 1020px; margin: 0 auto; padding: 0 24px 88px; }
  .inst-crumb { font-size: 13.5px; color: var(--ink-soft, #8b8b83); margin: 20px 0 0; display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .inst-crumb a { color: inherit; text-decoration: none; }
  .inst-crumb a:hover { color: var(--ink, #1D1D1B); text-decoration: underline; text-underline-offset: 3px; }
  .inst-head h1 { font-size: clamp(32px, 4.5vw, 44px); margin: 14px 0 6px; letter-spacing: -0.02em; line-height: 1.08; }
  .inst-meta { color: var(--ink-soft, #8b8b83); font-size: 15px; margin: 0 0 18px; }
  .inst-meta strong { color: inherit; font-family: "Spline Sans Mono", ui-monospace, monospace; }
  .inst-measures { font-size: 17.5px; margin: 0 0 16px; max-width: 72ch; line-height: 1.55; }
  .inst-how-block { border-left: 2px solid var(--line, #2a2a2e); padding: 4px 0 4px 14px; margin: 0 0 22px; }
  .inst-how-block .label { font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-soft, #8b8b83); font-family: "Spline Sans Mono", ui-monospace, monospace; }
  .inst-how { font-size: 15px; margin: 6px 0 0; max-width: 74ch; line-height: 1.6; }
  .inst-how p { margin: 0 0 8px; }
  .inst-how p:last-child { margin-bottom: 0; }
  .inst-cta-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin: 20px 0 8px; }
  .inst-run { display: none; font-size: 15px; }
  .inst-brain-cta { font-size: 14px; text-decoration: none; border: 1px solid var(--line, #2a2a2e); padding: 9px 16px; border-radius: 999px; color: inherit; font-family: "Spline Sans Mono", ui-monospace, monospace; }
  .inst-brain-cta:hover { border-color: currentColor; }

  /* Dossier cards: Psychometric Validity, Telemetry Spec, and Functional Territories */
  .inst-dossier { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 18px; margin: 28px 0; }
  .inst-card { border-top: 1px solid var(--line, #2a2a2e); padding-top: 14px; }
  .inst-card h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-soft, #8b8b83); margin: 0 0 10px; font-family: "Spline Sans Mono", ui-monospace, monospace; }
  .inst-ref-line { font-size: 14px; line-height: 1.55; margin: 0 0 12px; color: var(--ink, #1D1D1B); }
  .inst-claims { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; }
  .inst-claim { border-left: 2px solid var(--line, #2a2a2e); padding-left: 11px; font-size: 13.5px; line-height: 1.5; }
  .inst-claim-kind { font: 10.5px/1 "Spline Sans Mono", ui-monospace, monospace; text-transform: uppercase; letter-spacing: 0.06em; padding: 2px 7px; border-radius: 3px; border: 1px solid currentColor; margin-right: 7px; opacity: 0.85; }
  .inst-claim-cites { display: block; font: 11.5px/1.4 "Spline Sans Mono", ui-monospace, monospace; color: var(--ink-soft, #8b8b83); margin-top: 3px; }
  .inst-telemetry-list { list-style: none; padding: 0; margin: 8px 0 0; display: flex; flex-wrap: wrap; gap: 6px; }
  .inst-telemetry-pill { font: 11.5px/1.2 "Spline Sans Mono", ui-monospace, monospace; padding: 4px 9px; border-radius: 4px; border: 1px solid var(--line, #2a2a2e); color: var(--ink-soft, #8b8b83); }

  /* Territory pills */
  .inst-territories { border-top: 1px solid var(--line, #2a2a2e); padding-top: 16px; margin: 22px 0; }
  .inst-territories h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-soft, #8b8b83); margin: 0 0 6px; font-family: "Spline Sans Mono", ui-monospace, monospace; }
  .inst-territories-note { font-size: 13px; color: var(--ink-soft, #8b8b83); margin: 0 0 12px; }
  .inst-terr-chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .inst-terr-chip { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; padding: 5px 11px; border-radius: 999px; border: 1px solid var(--line, #2a2a2e); text-decoration: none; color: inherit; }
  .inst-terr-chip:hover { border-color: currentColor; }
  .inst-terr-chip strong { font-family: "Spline Sans Mono", ui-monospace, monospace; font-size: 12px; }
  .inst-terr-chip .terr-cnt { font: 11px/1 "Spline Sans Mono", ui-monospace, monospace; color: var(--ink-soft, #8b8b83); }
  .inst-terr-3d { font: 10.5px/1 "Spline Sans Mono", ui-monospace, monospace; color: var(--ink-soft, #8b8b83); text-decoration: none; padding: 3px 6px; border-radius: 4px; border: 1px solid transparent; }
  .inst-terr-3d:hover { color: inherit; border-color: var(--line, #2a2a2e); }

  /* Correlates & filter controls */
  .inst-correlates h2 { font-size: 24px; margin: 34px 0 6px; letter-spacing: -0.01em; }
  .corr-note { color: var(--ink-soft, #8b8b83); font-size: 13.5px; margin: 0 0 14px; max-width: 72ch; }
  .inst-filter-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin: 0 0 16px; padding: 10px 12px; border: 1px solid var(--line, #2a2a2e); border-radius: 8px; }
  .inst-filter-tabs { display: inline-flex; flex-wrap: wrap; gap: 4px; }
  .inst-tab { font: 11.5px/1 "Spline Sans Mono", ui-monospace, monospace; padding: 6px 10px; border-radius: 5px; border: 1px solid transparent; background: transparent; color: var(--ink-soft, #8b8b83); cursor: pointer; }
  .inst-tab.active { border-color: currentColor; color: var(--ink, #1D1D1B); font-weight: 600; }
  .inst-search { flex: 1 1 200px; min-width: 170px; font: inherit; font-size: 13.5px; background: transparent; border: 0; outline: 0; color: inherit; padding: 4px 6px; }
  .inst-region { border-top: 1px solid var(--line, #2a2a2e); padding: 18px 0 14px; }
  .inst-region-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 6px; }
  .inst-region h3 { font-size: 19px; margin: 0; }
  .inst-region-lobe { font: 11.5px/1 "Spline Sans Mono", ui-monospace, monospace; color: var(--ink-soft, #8b8b83); }
  .inst-roles { margin: 4px 0 8px; }
  .inst-fx { font-size: 14px; color: var(--ink-soft, #9a9a90); margin: 6px 0 0; max-width: 74ch; line-height: 1.55; }
  .inst-links { margin: 12px 0 0; display: flex; flex-wrap: wrap; gap: 8px; }
  .role-link { font-size: 13px; text-decoration: none; border: 1px solid var(--line, #2a2a2e); padding: 6px 12px; border-radius: 4px; color: inherit; }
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
  <nav class="inst-crumb" aria-label="Breadcrumb">
    <a href="/instruments/">← All instruments</a>
    <span>·</span>
    <a href="/regions/">All regions &amp; territories</a>
    <span>·</span>
    <a id="inst-crumb-brain" href="/brain/">Open in 3D Brain ↗</a>
  </nav>
  <section class="inst-head">
    <h1 id="inst-name">__ID__</h1>
    <p class="inst-meta" id="inst-meta">loading from the data of record…</p>
    <p class="inst-measures" id="inst-measures"></p>
    <div class="inst-how-block" id="inst-how-block">
      <div class="label">Administration &amp; Paradigm Protocol</div>
      <div class="inst-how" id="inst-how"></div>
    </div>
    <div class="inst-cta-row">
      <a class="button primary inst-run" id="inst-run" href="#">Run this instrument in your browser</a>
      <a class="inst-brain-cta" id="inst-brain-cta" href="/brain/">Project Engaged Circuit in 3D Brain ↗</a>
    </div>
  </section>
  <section class="inst-dossier" id="inst-dossier"></section>
  <section class="inst-territories" id="inst-territories" hidden></section>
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
