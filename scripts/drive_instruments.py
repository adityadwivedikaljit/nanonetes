#!/usr/bin/env python3
"""drive_instruments.py — actually USE every instrument, end to end.

Opens /instruments/run/#<slug>, presses Begin, then plays the task with the DOM
its own UI exposes (buttons, keys, scale inputs, canvases), and reports whether
the block reached the results screen — with the metrics it produced.

  python3 scripts/drive_instruments.py [base_url] [slug,slug|all] [--headed]

This is the "do they work" test: start is not enough, the block has to finish
and score.
"""
from __future__ import annotations

import base64
import json
import sys
import time
import urllib.request

sys.path.insert(0, "/home/kaljit/dev/workspace/nanonetes/scripts")
import cdp_shot as C

PORT = 9222

HELPERS = r"""
window.__drive = {
  vis(id) { const e = document.getElementById(id); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; },
  results() { return this.vis('results'); },
  progress() { const e = document.getElementById('run-progress'); return e ? e.textContent : ''; },
  metrics() {
    const g = document.getElementById('result-metrics');
    if (!g) return [];
    return [...g.children].map((c) => (c.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  },
  title() {
    for (const id of ['results-title', 'brief-title', 'run-name']) {
      const e = document.getElementById(id);
      if (e && e.textContent.trim()) return e.textContent.trim();
    }
    return '';
  },
  /*
   * One step of "playing". Returns what it did, or null when it must wait.
   * The instruments share ONE contract (the engine's): a stage of buttons with
   * data-key, keyboard hints, scale inputs, or a canvas to click.
   */
  step() {
    // 1. a paused block asks to be resumed
    const fix = document.getElementById('fix');
    if (fix && fix.textContent && /paused/i.test(fix.textContent)) {
      const b = document.querySelector('#run .test-buttons button, #run button');
      if (b) { b.click(); return 'resume'; }
    }
    // 2. the stroop-style stimulus names its own answer in the class
    const stim = document.getElementById('stim');
    if (stim && stim.className && /ink-/.test(stim.className) && stim.textContent.trim()) {
      const ink = stim.className.match(/ink-([a-z]+)/)[1];
      const btn = document.querySelector(`#run .test-buttons button[data-key="${ink}"]`)
               || document.querySelector(`#run button[data-key="${ink}"]`);
      if (btn) { btn.click(); return 'answer:' + ink; }
    }
    // 3. any visible answer button with a data-key (2AFC / go-nogo / etc.)
    const keys = [...document.querySelectorAll('#run .test-buttons button[data-key], #run button[data-key]')]
      .filter((b) => b.offsetParent !== null);
    if (keys.length) { keys[0].click(); return 'button:' + (keys[0].dataset.key || ''); }
    // 4. self-report scales: radios / option buttons
    const radios = [...document.querySelectorAll('#run input[type=radio]')].filter((r) => r.offsetParent !== null);
    if (radios.length) {
      const unanswered = radios.filter((r) => !r.checked);
      const pick = unanswered.length ? unanswered[0] : radios[0];
      pick.click();
      return 'scale';
    }
    const opts = [...document.querySelectorAll('#run .scale-option, #run .likert button, #run .choices button')]
      .filter((b) => b.offsetParent !== null);
    if (opts.length) { opts[Math.min(1, opts.length - 1)].click(); return 'option'; }
    // 4a. typed answers (arithmetic): read the problem, answer it, press Enter
    const inp = [...document.querySelectorAll('#run input[type=text], #run input[type=number]')]
      .filter((i) => i.offsetParent !== null)[0];
    if (inp) {
      const q = (document.getElementById('q') || {}).textContent || '';
      const m = q.match(/(\d+)\s*([+\u2212-])\s*(\d+)/);
      let v = 7;
      if (m) { const a = +m[1], b = +m[3]; v = m[2] === '+' ? a + b : a - b; }
      inp.value = String(v);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      return 'typed:' + v;
    }
    // 4b. plain buttons with no data-key (ANT, arithmetic, ...): a real user
    //     clicks these, so the driver must too — minus the exit controls
    const plain = [...document.querySelectorAll('#run .btn, #run button')].filter((b) => {
      if (b.offsetParent === null || b.disabled) return false;
      if (b.dataset.key) return false;
      // icon/box buttons carry only an aria-label (antisaccade's two boxes)
      const t = (b.textContent || '').trim() || (b.getAttribute('aria-label') || '');
      if (!t) return false;
      if (/back|choose another|quit|exit|full brain/i.test(t)) return false;
      return true;
    });
    if (plain.length) { plain[0].click(); return 'plain:' + (plain[0].textContent || '').trim().slice(0, 18); }
    // 5. canvases / trial stages: click the middle
    const canvas = document.querySelector('#run canvas');
    if (canvas && canvas.offsetParent !== null) {
      const r = canvas.getBoundingClientRect();
      if (r.width > 0) return 'canvas:' + Math.round(r.left + r.width / 2) + ',' + Math.round(r.top + r.height / 2);
    }
    // 6. a "continue / next" style button that finishes the block
    const cont = [...document.querySelectorAll('#run button, #run a.button, #run .btn')]
      .filter((b) => b.offsetParent !== null && /^(continue|next|done|finish|submit|see results?)$/i.test((b.textContent || '').trim()));
    if (cont.length) { cont[0].click(); return 'continue'; }
    return null;
  },
};
"""


def tabs():
    return json.loads(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json", timeout=10).read())


def new_tab():
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/new?about:blank", method="PUT")
    return json.loads(urllib.request.urlopen(req, timeout=10).read())["id"]


def drive(cdp, base, slug, budget=200.0, shot=None):
    cdp.send("Page.navigate", {"url": f"{base}/instruments/run/?cb={int(time.time())}#{slug}"})
    t0 = time.time()
    # wait for the brief
    begin = None
    while time.time() - t0 < 25:
        b = cdp.evaluate("""(() => {
          const b = document.getElementById('begin-btn');
          if (b && b.offsetParent !== null) return 'ready';
          return document.getElementById('brief-title') && document.getElementById('brief-title').textContent.trim() || 'wait';
        })()""")
        if b == "ready":
            begin = cdp.evaluate("(() => { const b=document.getElementById('begin-btn'); b.click(); return b.textContent.trim(); })()")
            break
        time.sleep(0.4)

    if begin is None:
        return {"slug": slug, "ok": False, "why": "the brief never offered Begin", "metrics": []}

    t1 = time.time()
    steps = 0
    last_progress = ""
    stalled = 0
    while time.time() - t1 < budget:
        state = cdp.evaluate("""(() => {
          const d = window.__drive;
          if (d.results()) return JSON.stringify({done:true, title:d.title(), metrics:d.metrics(), progress:d.progress()});
          const act = d.step();
          return JSON.stringify({done:false, act, progress:d.progress()});
        })()""")
        try:
            s = json.loads(state)
        except Exception:
            s = {"done": False, "act": None}
        if s.get("done"):
            el = time.time() - t1
            return {"slug": slug, "ok": True, "seconds": round(el, 1), "title": s.get("title"),
                    "metrics": s.get("metrics", []), "steps": steps,
                    "progress": s.get("progress", "")}
        act = s.get("act")
        if act:
            steps += 1
            time.sleep(0.03)   # a human-ish pace: the block needs ~48 x 2 s
            if act.startswith("canvas:"):
                try:
                    xy = act.split(":", 1)[1]
                    x, y = (int(v) for v in xy.split(","))
                except Exception:
                    x = y = None
                if x is None:
                    time.sleep(0.05)
                    continue
                cdp.send("Input.dispatchMouseEvent", {"type": "mousePressed", "x": x, "y": y, "button": "left", "clickCount": 1})
                cdp.send("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": x, "y": y, "button": "left", "clickCount": 1})
            stalled = 0
        else:
            stalled += 1
            time.sleep(0.12)
        p = s.get("progress") or ""
        if p != last_progress:
            last_progress = p
            stalled = 0
        if stalled > 400 and time.time() - t1 > 20:
            break
    shot_path = shot
    return {"slug": slug, "ok": False, "why": "the block never reached results",
            "steps": steps, "progress": last_progress, "seconds": round(time.time() - t1, 1)}


def main():
    base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8771"
    which = sys.argv[2] if len(sys.argv) > 2 else "all"

    idx = json.loads(urllib.request.urlopen(f"{base}/assets/brain/data/instruments-index.json", timeout=15).read())
    hosted = json.loads(urllib.request.urlopen(f"{base}/assets/brain/data/hosted-instruments.json", timeout=15).read())
    HOSTED = hosted.get("hosted", hosted)
    slugs = sorted({s for s in HOSTED.values() if s})
    if which != "all":
        want = which.split(",")
        slugs = [s for s in slugs if s in want]

    results = []
    # ONE tab for the whole sweep: a tab per instrument leaked tabs until Chrome
    # started resetting the devtools socket mid-run.
    tid = new_tab()
    cdp = C.CDP("127.0.0.1", PORT, tid)
    cdp.send("Runtime.enable")
    cdp.send("Page.enable")
    cdp.send("Network.enable")
    cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
    cdp.send("Emulation.setDeviceMetricsOverride", {"width": 1280, "height": 900, "deviceScaleFactor": 1, "mobile": False})
    for i, slug in enumerate(slugs, 1):
        try:
            cdp.send("Page.addScriptToEvaluateOnNewDocument", {"source": HELPERS})
        except Exception:
            pass
        try:
            r = drive(cdp, base, slug)
        except Exception as e:
            r = {"slug": slug, "ok": False, "why": f"harness error: {e}"}
            # a broken socket needs a fresh client before the next instrument
            try:
                tid = new_tab()
                cdp = C.CDP("127.0.0.1", PORT, tid)
                cdp.send("Runtime.enable"); cdp.send("Page.enable")
                cdp.send("Network.enable"); cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
                cdp.send("Emulation.setDeviceMetricsOverride", {"width": 1280, "height": 900, "deviceScaleFactor": 1, "mobile": False})
            except Exception:
                pass
        results.append(r)
        flag = "OK " if r.get("ok") else "FAIL"
        extra = (r.get("metrics") or [])[:3] if r.get("ok") else [r.get("why"), r.get("progress", "")]
        print(f"[{i}/{len(slugs)}] {flag} {slug:<24} {r.get('seconds','')}s  {extra}", flush=True)

    bad = [r for r in results if not r.get("ok")]
    print(f"\n=== {len(results) - len(bad)}/{len(results)} instruments completed and scored ===")
    for b in bad:
        print("  FAIL", b["slug"], "|", b.get("why"), "| progress:", b.get("progress", ""))
    open("/tmp/instrument-drive.json", "w").write(json.dumps(results, indent=1))


if __name__ == "__main__":
    main()