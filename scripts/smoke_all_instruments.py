#!/usr/bin/env python3
"""smoke_all_instruments.py — every hosted instrument, opened and started.

For each slug in the instruments index: open /instruments/run/#<slug>, click the
brief's primary button, wait, and record what the run screen says. Flags:
  - no begin/start button found
  - the run section never appeared
  - page errors

Usage: python3 smoke_all_instruments.py [base_url] [limit]
"""
import base64
import json
import sys
import time
import urllib.request

sys.path.insert(0, "/home/kaljit/dev/workspace/nanonetes/scripts")
import cdp_shot as C

PORT = 9222
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8771"
LIMIT = int(sys.argv[2]) if len(sys.argv) > 2 else 999

COLLECT = """window.__errs = window.__errs || [];
window.addEventListener('error', (e) => { window.__errs.push(String(e.message || e)); });
window.addEventListener('unhandledrejection', (e) => { window.__errs.push('rejection: ' + String(e.reason && e.reason.message || e.reason)); });
"""


def tabs():
    return json.loads(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json", timeout=10).read())


def main():
    idx = json.loads(urllib.request.urlopen(f"{BASE}/assets/brain/data/instruments-index.json", timeout=15).read())
    hosted = json.loads(urllib.request.urlopen(f"{BASE}/assets/brain/data/hosted-instruments.json", timeout=15).read())
    HOSTED = hosted.get("hosted", hosted)
    slugs = sorted({s for s in HOSTED.values() if s})[:LIMIT]

    results = []
    for i, slug in enumerate(slugs, 1):
        # a FRESH tab per instrument: reusing one tab across 51 navigations
        # produced phantom failures (state from the previous run leaking in)
        req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/new?about:blank", method="PUT")
        tid = json.loads(urllib.request.urlopen(req, timeout=10).read())["id"]
        cdp = C.CDP("127.0.0.1", PORT, tid)
        cdp.send("Runtime.enable")
        cdp.send("Page.enable")
        cdp.send("Emulation.setDeviceMetricsOverride", {"width": 1200, "height": 800, "deviceScaleFactor": 1, "mobile": False})
        cdp.send("Page.addScriptToEvaluateOnNewDocument", {"source": COLLECT})
        cdp.send("Page.navigate", {"url": f"{BASE}/instruments/run/#{slug}"})
        time.sleep(4.2)
        begin = cdp.evaluate("""(() => {
          const b = [...document.querySelectorAll('button, a.button, .btn')]
            .find(x => /^(begin|start|begin test|start test|continue|next)$/i.test((x.textContent||'').trim()));
          if (!b) return 'no-button';
          b.click();
          return (b.textContent||'').trim().slice(0, 20);
        })()""")
        time.sleep(3.0)
        state = cdp.evaluate("""(() => {
          const vis = [...document.querySelectorAll('section')].filter(s => getComputedStyle(s).display !== 'none').map(s => s.id);
          const canvas = document.querySelectorAll('canvas').length;
          const text = (document.querySelector('section#run, section#results') || document.body).innerText || '';
          return JSON.stringify({
            shown: vis,
            canvas,
            errs: (window.__errs || []).slice(0, 2),
            head: text.replace(/\\s+/g, ' ').slice(0, 70),
          });
        })()""")
        try:
            d = json.loads(state)
        except Exception:
            d = {"raw": state}
        ok = begin != "no-button" and ("run" in (d.get("shown") or []) or "results" in (d.get("shown") or [])) and not d.get("errs")
        results.append({"slug": slug, "begin": begin, "ok": ok, **d})
        print(f"[{i}/{len(slugs)}] {slug:24s} {'OK ' if ok else 'FAIL'} begin={begin!r} shown={d.get('shown')} errs={d.get('errs')}", flush=True)
        try:
            urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json/close/{tid}", timeout=5).read()
        except Exception:
            pass

    bad = [r for r in results if not r["ok"]]
    print(f"\n=== {len(results) - len(bad)}/{len(results)} started cleanly ===")
    for r in bad:
        print(" FAIL:", r["slug"], "| begin:", r["begin"], "| shown:", r.get("shown"), "| errs:", r.get("errs"))
    open("/tmp/smoke-results.json", "w").write(json.dumps(results, indent=1))


if __name__ == "__main__":
    main()
