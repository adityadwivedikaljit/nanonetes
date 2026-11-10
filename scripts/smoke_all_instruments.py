#!/usr/bin/env python3
"""smoke_all_instruments.py — drive EVERY hosted instrument from brief to results.

This is the "do they actually work" test, not the "does the page load" test.
For each slug in the hosted crosswalk it opens /instruments/run/#<slug> in a
FRESH browser tab, presses Begin, plays the task through its own UI (buttons,
keyboard, scales, trail targets, canvases), and only passes when all of these
hold:

  * the brief renders and Begin is visible,
  * the run section is on screen (hidden == false AND computed opacity == 1 —
    a live DOM behind opacity:0 is a blank page to the person using it),
  * the block reaches the results screen, same visibility rule,
  * the results screen carries at least one metric with a real rendered value,
  * the trial table (or its summary-only caption) rendered,
  * ZERO page errors, ZERO unhandled rejections, ZERO console.error — collected
    from before navigation to the end of the block.

Screenshots are taken mid-run and at results for every instrument.

It then verifies the two other doors into each instrument: the catalog
/instruments/ RUN button and the instrument's own page /instruments/<slug>/.

Usage:
  python3 scripts/smoke_all_instruments.py [base_url] [slug,slug|all] [--quick]
     base_url   default http://127.0.0.1:8800   (python3 -m http.server 8800 in public/)
     slugs      default all hosted
     --quick    skip the catalog/per-instrument page phase and screenshots

Output: reports/instrument-smoke/<date>.json + reports/instrument-smoke/shots/
"""
from __future__ import annotations

import base64
import json
import os
import re
import sys
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import cdp_shot as C  # noqa: E402

PORT = int(os.environ.get("CDP_PORT", "9222"))
BASE = "http://127.0.0.1:8800"
QUICK = "--quick" in sys.argv
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
if len(ARGS) > 0:
    BASE = ARGS[0]
WHICH = ARGS[1] if len(ARGS) > 1 else "all"

REPORT_DIR = os.path.join(REPO, "reports", "instrument-smoke")
SHOT_DIR = os.path.join(REPORT_DIR, "shots")
DATE = os.environ.get("SMOKE_DATE") or time.strftime("%Y-%m-%d")

# ---------------------------------------------------------------- page hooks

COLLECT = r"""
window.__errs = [];
window.__warns = [];
(function () {
  const push = (kind) => (...a) => {
    try { window.__errs.push(kind + ': ' + a.map(x => {
      if (x && x.stack) return String(x.stack).split('\n').slice(0,2).join(' | ');
      return String(x);
    }).join(' ')); } catch (e) {}
  };
  const ce = console.error, cw = console.warn;
  console.error = function () { push('console.error')(...arguments); return ce.apply(console, arguments); };
  console.warn = function () { window.__warns.push('console.warn: ' + [...arguments].map(String).join(' ')); return cw.apply(console, arguments); };
  window.addEventListener('error', (e) => {
    window.__errs.push('pageerror: ' + String(e.message || e) + ' @ ' + String(e.filename || '') + ':' + String(e.lineno || ''));
  });
  window.addEventListener('unhandledrejection', (e) => {
    const r = e.reason;
    window.__errs.push('unhandledrejection: ' + String((r && r.stack) || (r && r.message) || r));
  });
})();
"""

# The playbook. One step of "playing the instrument" through the DOM the module
# itself publishes. Returns a JSON string; the Python side dispatches real
# browser input for anything that needs a genuine key/touch event.
STEP = r"""
window.__smoke = window.__smoke || { tap: null };
window.__smoke.step = function () {
  const S = window.__smoke;
  const run = document.getElementById('run');
  if (!run) return JSON.stringify({ act: null });
  const vis = (e) => !!e && e.offsetParent !== null && !e.disabled;
  const prog = (document.getElementById('run-progress') || {}).textContent || '';
  const stim = document.getElementById('stim');

  // 1. a paused block asks to be resumed
  const fix = document.getElementById('fix');
  if (fix && /paused/i.test(fix.textContent || '')) {
    const b = document.querySelector('#run .test-buttons button, #run button');
    if (b) { b.click(); return JSON.stringify({ act: 'resume' }); }
  }

  // 2. a numeric keypad (digitspan): tap a digit, then OK.
  //    Its buttons carry no data-key, so the generic button rules would tap
  //    the same digit forever and the answer could never be submitted.
  const pad = document.getElementById('pad');
  if (pad) {
    const btns = [...pad.querySelectorAll('button')].filter(vis);
    const ok = btns.find((b) => (b.textContent || '').trim().toUpperCase() === 'OK');
    const digits = btns.filter((b) => /^[0-9]$/.test((b.textContent || '').trim()));
    const echo = document.getElementById('echo');
    const entry = (echo && echo.textContent || '').replace(/\s+/g, '');
    if (ok && entry.length) { ok.click(); return JSON.stringify({ act: 'keypad-ok' }); }
    if (digits.length) {
      const d = digits[(S.rot = ((S.rot || 0) + 1)) % 10];
      d.click(); return JSON.stringify({ act: 'keypad-digit' });
    }
  }

  // 2b. Tower of London: the task is a puzzle, not a response — read the target
  //     off the DOM and make one solved move per step (top ball, then peg).
  //     Between problems the board is briefly re-rendered; never poke it then,
  //     or a stray click leaves a selection pending and corrupts the next board.
  const st0 = document.getElementById('st');
  const tolBoard = run.querySelector('.block-grid');
  if (tolBoard && st0 && tolBoard.querySelector('[data-peg]')) {
    // the status line is NOT a state indicator: after a successful move the
    // module leaves the previous "Ball from peg N" text in place. The board
    // itself is read every step, and a board already equal to its target
    // means the problem resolved — wait out the 1.1 s before the next board.
    const pegsBox = tolBoard.firstElementChild;
    const cols = pegsBox ? [...pegsBox.children].filter((c) => c.dataset && c.dataset.peg !== undefined) : [];
    const matched = [...run.querySelectorAll('div')].filter((d) =>
      !d.dataset.peg && d.children.length &&
      [...d.children].every((c) => !c.dataset.peg && c.children.length === 0 && /^[^\s]$/.test((c.textContent || '').trim())));
    const tBox = matched.length ? matched[0].parentElement : null;
    const targetCols = tBox ? [...tBox.children] : [];
    if (cols.length === 3 && targetCols.length === 3 && pegsBox !== tBox) {
      const cap = [3, 2, 1];
      // a board peg is [stack, base] and its balls live in the stack; a target
      // peg holds its balls directly and may be empty (no children at all)
      const readBoard = (c) => c.firstElementChild ? [...c.firstElementChild.children].map((b) => (b.textContent || '').trim()) : [];
      const readGoal = (c) => [...c.children].map((b) => (b.textContent || '').trim());
      const start = cols.map(readBoard);
      const goal = targetCols.map(readGoal);
      const stateKey = (s) => s.map((p) => p.join(',')).join('|');
      if (stateKey(start) === stateKey(goal)) return JSON.stringify({ act: null });
      if (stateKey(start) !== stateKey(goal)) {
        const seen = new Set([stateKey(start)]);
        const queue = [[start, []]];
        let solution = null;
        while (queue.length && !solution) {
          const [s, path] = queue.shift();
          if (path.length >= 12) continue;
          for (let from = 0; from < 3 && !solution; from++) {
            if (!s[from].length) continue;
            for (let to = 0; to < 3; to++) {
              if (to === from || s[to].length >= cap[to]) continue;
              const n = s.map((p) => p.slice());
              n[to] = n[to].concat([n[from][n[from].length - 1]]);
              n[from] = n[from].slice(0, -1);
              const k = stateKey(n);
              if (seen.has(k)) continue;
              seen.add(k);
              const np = path.concat([[from, to]]);
              if (k === stateKey(goal)) { solution = np; break; }
              queue.push([n, np]);
            }
          }
        }
        if (solution && solution.length) {
          const [from, to] = solution[0];
          const now = [...tolBoard.firstElementChild.children];
          if (now[from] && now[to]) {
            now[from].click();
            const now2 = [...tolBoard.firstElementChild.children];
            if (now2[to]) now2[to].click();
            return JSON.stringify({ act: 'tol-move:' + from + '>' + to });
          }
        }
      }
    }
    return JSON.stringify({ act: null });
  }

  // 2c. trail / block targets (trailmaking, corsi): tap them in index order.
  //    The tap set resets whenever the progress line changes, because the
  //    module builds a fresh round of targets for each part/sequence.
  const taps = [...document.querySelectorAll('#run [data-idx]')].filter(vis);
  if (taps.length) {
    if (!S.tap || S.tap.prog !== prog || S.tap.n !== taps.length) {
      S.tap = { prog: prog, n: taps.length, done: new Set() };
    }
    taps.sort((a, b) => Number(a.dataset.idx) - Number(b.dataset.idx));
    const next = taps.find((t) => !S.tap.done.has(t.dataset.idx));
    if (next) { S.tap.done.add(next.dataset.idx); next.click(); return JSON.stringify({ act: 'tap:' + next.dataset.idx }); }
  }

  // 2c. a stimulus that names its own answer in its class (stroop, estroop)
  if (stim && stim.className && /ink-/.test(stim.className) && (stim.textContent || '').trim()) {
    const ink = stim.className.match(/ink-([a-z]+)/)[1];
    const btn = document.querySelector('#run .test-buttons button[data-key="' + ink + '"]')
             || document.querySelector('#run button[data-key="' + ink + '"]');
    if (btn) { btn.click(); return JSON.stringify({ act: 'answer:' + ink }); }
  }

  // 2d. TIMED tasks: never answer into an empty screen. The response window
  //    opens when the stimulus appears and closes when it clears; clicking a
  //    button or sending a key during the blank interval is swallowed, which
  //    is how SART came back with zero responses and "Mean RT —".
  const stimTxt = ((stim && stim.textContent) || '').trim();
  if (stimTxt) S.sawStim = true;
  if (S.sawStim && stim && !stimTxt) return JSON.stringify({ act: null });

  // 4. any visible answer button with a data-key (2AFC / go-nogo / scales)
  const keys = [...document.querySelectorAll('#run .test-buttons button[data-key], #run button[data-key]')].filter(vis);
  if (keys.length) { keys[0].click(); return JSON.stringify({ act: 'button:' + (keys[0].dataset.key || '') }); }

  // 5. self-report scales: radios, then option buttons
  const radios = [...document.querySelectorAll('#run input[type=radio]')].filter(vis);
  if (radios.length) {
    const unanswered = radios.filter((r) => !r.checked);
    (unanswered.length ? unanswered[0] : radios[0]).click();
    return JSON.stringify({ act: 'scale' });
  }
  const opts = [...document.querySelectorAll('#run .scale-opt, #run .scale-option, #run .likert button, #run .choices button')].filter(vis);
  if (opts.length) { opts[Math.min(1, opts.length - 1)].click(); return JSON.stringify({ act: 'option' }); }

  // 6. typed answers. sdmt ships type-less <input>s (type defaults to text,
  //    so [type=text] does not select them) and its key row maps each symbol
  //    to the digit to type; arithmetic ships one text input and a prompt.
  const inputs = [...document.querySelectorAll('#run input')].filter(vis);
  if (inputs.length) {
    let inp = inputs.filter((i) => i === document.activeElement)[0]
           || inputs.filter((i) => !i.value)[0] || inputs[0];
    if (inp.maxLength === 1) {
      const item = inp.closest('.sdmt-item');
      let v = String(1 + Math.floor(Math.random() * 9));
      if (item) {
        const sym = ((item.firstChild && item.firstChild.textContent) || '').trim();
        const cell = [...document.querySelectorAll('.sdmt-cell')]
          .find((c) => (((c.firstChild || {}).textContent) || '').trim() === sym);
        if (cell) v = (cell.querySelector('small').textContent || '').trim();
      }
      inp.value = v;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      return JSON.stringify({ act: 'typed:' + v });
    }
    const q = (document.getElementById('q') || {}).textContent || '';
    const m = q.match(/(\d+)\s*([+\u2212-])\s*(\d+)/);
    let v = 7;
    if (m) { const a = +m[1], b = +m[3]; v = m[2] === '+' ? a + b : a - b; }
    inp.value = String(v);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    return JSON.stringify({ act: 'typed:' + v });
  }

  // 7. plain buttons with no data-key (ANT, arithmetic, ...) — never the exits
  const plain = [...document.querySelectorAll('#run .btn, #run button')].filter((b) => {
    if (!vis(b)) return false;
    if (b.dataset.key) return false;
    const t = (b.textContent || '').trim() || (b.getAttribute('aria-label') || '');
    if (!t) return false;
    if (/back|choose another|quit|exit|full brain|pause/i.test(t)) return false;
    return true;
  });
  if (plain.length) { plain[0].click(); return JSON.stringify({ act: 'plain:' + (plain[0].textContent || '').trim().slice(0, 18) }); }

  // 8. instrument-made click targets: divs/spans that set cursor:pointer and
  //    carry a click handler — ravens' matrix options, visual search's bars,
  //    tower-of-London's balls and pegs. Rotate through them so a puzzle that
  //    needs a sequence of taps is not stuck on the same element.
  const divs = [...document.querySelectorAll('#run div, #run span, #run li')]
    .filter((n) => vis(n) && getComputedStyle(n).cursor === 'pointer' && !n.closest('button'));
  if (divs.length) {
    S.rot2 = ((S.rot2 || 0) + 1) % divs.length;
    const t = divs[S.rot2];
    const r = t.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      t.click();
      return JSON.stringify({ act: 'target:' + Math.round(r.left + r.width / 2) + ',' + Math.round(r.top + r.height / 2) });
    }
  }

  // 9. canvases / trial stages: click the middle
  const canvas = [...document.querySelectorAll('#run canvas')].filter(vis)[0];
  if (canvas) {
    const r = canvas.getBoundingClientRect();
    if (r.width > 0) return JSON.stringify({ act: 'click:' + Math.round(r.left + r.width / 2) + ',' + Math.round(r.top + r.height / 2) });
  }

  // 10. a "continue / next" style button that finishes the block
  const cont = [...document.querySelectorAll('#run button, #run a.button, #run .btn')]
    .filter((b) => vis(b) && /^(continue|next|done|finish|submit|see results?)$/i.test((b.textContent || '').trim()));
  if (cont.length) { cont[0].click(); return JSON.stringify({ act: 'continue' }); }

  // 11. keyboard-only tasks (rt, gonogo, sart, iat): pick the key the stimulus
  //     implies, else rotate through the plausible keys. awaitChoice ignores
  //     non-matching keys, so rotation is safe — it just costs a step.
  const txt = ((stim && stim.textContent) || '').trim();
  const dirKey = { '\u25c4': 'f', '\u2190': 'f', 'left': 'f', '\u25ba': 'j', '\u2192': 'j', 'right': 'j' }[txt.toLowerCase()];
  if (dirKey) return JSON.stringify({ act: 'key:' + dirKey });
  if (/^[1-9]$/.test(txt)) return JSON.stringify({ act: 'key: ' });
  const pool = [' ', 'f', 'j', 'e', 'i', 'a', 'l', 'r', 'd', 'k'];
  if (txt) {
    S.rot = ((S.rot || 0) + 1) % pool.length;
    return JSON.stringify({ act: 'key:' + pool[S.rot] });
  }
  return JSON.stringify({ act: null });
};
window.__smoke.read = function () {
  const g = (id) => document.getElementById(id);
  const op = (id) => { const e = g(id); return e ? getComputedStyle(e).opacity : null; };
  const shown = (id) => { const e = g(id); return !!e && !e.hidden && e.offsetParent !== null; };
  const metrics = [...(g('result-metrics') || { children: [] }).children]
    .map((c) => (c.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const table = g('trial-table');
  return JSON.stringify({
    hidden: { choose: g('choose') ? g('choose').hidden : null, brief: g('brief') ? g('brief').hidden : null,
              run: g('run') ? g('run').hidden : null, results: g('results') ? g('results').hidden : null },
    op: { choose: op('choose'), brief: op('brief'), run: op('run'), results: op('results') },
    shown: { brief: shown('brief'), run: shown('run'), results: shown('results') },
    title: (g('results-title') || {}).textContent || '',
    metrics: metrics,
    metricValues: [...(g('result-metrics') || { children: [] }).children].map((c) => {
      const dd = c.querySelector('dd'); return dd ? (dd.textContent || '').trim() : '';
    }),
    tableRows: table ? table.querySelectorAll('tbody tr').length : 0,
    tableCaption: table && table.querySelector('caption') ? table.querySelector('caption').textContent : '',
    progress: (g('run-progress') || {}).textContent || '',
    errors: (window.__errs || []).slice(0, 12),
    warns: (window.__warns || []).slice(0, 6),
  });
};
"""

# ---------------------------------------------------------------- cdp plumbing


def new_tab():
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/new?about:blank", method="PUT")
    return json.loads(urllib.request.urlopen(req, timeout=10).read())["id"]


def close_tab(tid):
    try:
        urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json/close/{tid}", timeout=5).read()
    except Exception:
        pass


VK = {" ": 32, "f": 70, "j": 74, "e": 69, "i": 73, "a": 65, "l": 76, "r": 82, "d": 68, "k": 75}
CODE = {" ": "Space", "f": "KeyF", "j": "KeyJ", "e": "KeyE", "i": "KeyI",
        "a": "KeyA", "l": "KeyL", "r": "KeyR", "d": "KeyD", "k": "KeyK"}


def dispatch_key(cdp, k):
    vk = VK.get(k, ord(k.upper()) if len(k) == 1 else 0)
    code = CODE.get(k)
    down = {"type": "keyDown", "key": k, "windowsVirtualKeyCode": vk, "nativeVirtualKeyCode": vk}
    if code:
        down["code"] = code
    if len(k) == 1 and k != " ":
        down["text"] = k
    cdp.send("Input.dispatchKeyEvent", down)
    up = {"type": "keyUp", "key": k, "windowsVirtualKeyCode": vk, "nativeVirtualKeyCode": vk}
    if code:
        up["code"] = code
    cdp.send("Input.dispatchKeyEvent", up)


def shot(cdp, path):
    try:
        data = cdp.send("Page.captureScreenshot", {"format": "png"})["result"]["data"]
        with open(path, "wb") as fh:
            fh.write(base64.b64decode(data))
        return os.path.relpath(path, REPO)
    except Exception:
        return None


def new_client(url=None, mobile=False):
    """A fresh tab with error capture armed before anything loads."""
    tid = new_tab()
    cdp = C.CDP("127.0.0.1", PORT, tid)
    cdp.send("Runtime.enable")
    cdp.send("Page.enable")
    cdp.send("Network.enable")
    cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
    cdp.send("Emulation.setDeviceMetricsOverride",
             {"width": 1280, "height": 900, "deviceScaleFactor": 1, "mobile": mobile})
    cdp.send("Page.addScriptToEvaluateOnNewDocument", {"source": COLLECT})
    cdp.send("Page.addScriptToEvaluateOnNewDocument", {"source": STEP})
    if url:
        cdp.send("Page.navigate", {"url": url})
    return tid, cdp


def jread(cdp):
    raw = cdp.evaluate("window.__smoke && window.__smoke.read ? window.__smoke.read() : null")
    try:
        return json.loads(raw)
    except Exception:
        return {}


# ---------------------------------------------------------------- one instrument


def drive_one(slug, budget=300.0, do_shots=True, keep_open=False):
    """brief -> run -> results for one instrument, with the strict pass test."""
    rec = {"slug": slug, "ok": False, "phase": "open", "why": None, "errors": [],
           "seconds": None, "steps": 0, "metrics": [], "metricValues": [],
           "visibility": {}, "screenshots": {}}
    t0 = time.time()
    tid = cdp = None
    try:
        tid, cdp = new_client(f"{BASE}/instruments/run/?t={int(time.time()*1000)}#{slug}")

        # --- brief
        deadline = time.time() + 25
        ready = False
        while time.time() < deadline:
            st = jread(cdp)
            if st.get("shown", {}).get("brief") and st.get("op", {}).get("brief") not in (None, "0"):
                ready = True
                break
            time.sleep(0.25)
        if not ready:
            st = jread(cdp)
            rec.update(phase="brief", why="the brief never rendered on screen",
                       visibility=st.get("op") or {}, errors=st.get("errors") or [])
            return rec
        rec["brief_title"] = cdp.evaluate("(document.getElementById('brief-title')||{}).textContent || ''")

        if do_shots:
            rec["screenshots"]["brief"] = shot(cdp, os.path.join(SHOT_DIR, f"{slug}-1-brief.png"))

        # --- begin
        began = cdp.evaluate("""(() => { const b = document.getElementById('begin-btn');
            if (!b || b.offsetParent === null) return 'no-button'; b.click(); return b.textContent.trim(); })()""")
        if began == "no-button":
            st = jread(cdp)
            rec.update(phase="brief", why="no visible Begin button", errors=st.get("errors") or [])
            return rec
        rec["begin"] = began
        time.sleep(1.0)

        st = jread(cdp)
        if not st.get("shown", {}).get("run"):
            rec.update(phase="run", why="the run section never appeared after Begin",
                       visibility=st.get("op") or {}, errors=st.get("errors") or [])
            return rec
        if str(st.get("op", {}).get("run")) in ("0", "0.0"):
            rec.update(phase="run", why="the run section is on screen but at opacity 0 (invisible)",
                       visibility=st.get("op") or {}, errors=st.get("errors") or [])
            return rec
        rec["visibility"]["run"] = st.get("op", {}).get("run")
        if do_shots:
            rec["screenshots"]["midrun"] = shot(cdp, os.path.join(SHOT_DIR, f"{slug}-2-midrun.png"))

        # --- play it to the results screen
        t1 = time.time()
        last_prog = st.get("progress") or ""
        last_change = t1
        while time.time() - t1 < budget:
            out = cdp.evaluate("window.__smoke.step()")
            try:
                act = json.loads(out).get("act")
            except Exception:
                act = None
            if act:
                rec["steps"] += 1
                if act.startswith("key:"):
                    dispatch_key(cdp, act.split(":", 1)[1])
                elif act.startswith("click:"):
                    try:
                        x, y = (int(v) for v in act.split(":", 1)[1].split(","))
                        for typ in ("mousePressed", "mouseReleased"):
                            cdp.send("Input.dispatchMouseEvent",
                                     {"type": typ, "x": x, "y": y, "button": "left", "clickCount": 1})
                    except Exception:
                        pass
                time.sleep(0.04)

            st = jread(cdp)
            if st.get("shown", {}).get("results") or (st.get("hidden", {}).get("results") is False):
                break
            prog = st.get("progress") or ""
            if prog != last_prog:
                last_prog = prog
                last_change = time.time()
            else:
                # A silent stretch is normal — a 90 s timed task prints nothing
                # between start and score. Only a 150 s dead stop is a hang.
                if time.time() - last_change > 150:
                    rec["t_hang"] = round(time.time() - last_change, 1)
                    break
            time.sleep(0.02 if act else 0.08)

        st = jread(cdp)
        rec["seconds"] = round(time.time() - t1, 1)
        rec["progress"] = st.get("progress")
        rec["errors"] = st.get("errors") or []
        rec["warns"] = st.get("warns") or []
        rec["visibility"] = st.get("op") or {}
        rec["metrics"] = st.get("metrics") or []
        rec["metricValues"] = st.get("metricValues") or []
        rec["tableRows"] = st.get("tableRows")
        rec["tableCaption"] = st.get("tableCaption")

        if rec["errors"]:
            rec.update(phase="errors", why="page errors during the run: " + " | ".join(rec["errors"][:3]))
            if do_shots:
                rec["screenshots"]["results"] = shot(cdp, os.path.join(SHOT_DIR, f"{slug}-3-results.png"))
            return rec

        if not st.get("shown", {}).get("results"):
            rec.update(phase="run", why="the block never reached the results screen")
            if do_shots:
                rec["screenshots"]["results"] = shot(cdp, os.path.join(SHOT_DIR, f"{slug}-3-stuck.png"))
            return rec

        if str(st.get("op", {}).get("results")) in ("0", "0.0"):
            rec.update(phase="results", why="the results screen is on screen but at opacity 0 (invisible)")
            return rec

        # a metric must carry a rendered value, not an em dash
        values = [v for v in rec["metricValues"] if v and v not in ("—", "-", "null", "undefined")]
        if not rec["metrics"] or not values:
            rec.update(phase="results", why="the results screen rendered no metric value",
                       metrics=rec["metrics"])
            return rec
        if not (rec["tableRows"] or rec["tableCaption"]):
            rec.update(phase="results", why="neither trial rows nor the summary-only caption rendered")
            return rec

        # CSV export must not throw
        csv_err = cdp.evaluate("""(() => { try { document.getElementById('csv-btn').click(); return null; }
            catch (e) { return String(e); } })()""")
        if csv_err:
            rec.update(phase="results", why="CSV export threw: " + str(csv_err))
            return rec

        if do_shots:
            rec["screenshots"]["results"] = shot(cdp, os.path.join(SHOT_DIR, f"{slug}-3-results.png"))
        rec.update(ok=True, phase="done", why=None)
        return rec
    except Exception as exc:  # a dead socket must not kill the sweep
        rec.update(phase="harness", why=f"harness error: {exc}")
        return rec
    finally:
        rec["wall"] = round(time.time() - t0, 1)
        if tid and not keep_open:
            close_tab(tid)


# ---------------------------------------------------------------- extra doors


def http_status(path):
    try:
        req = urllib.request.Request(BASE + path, method="HEAD")
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception:
        return None


def check_instrument_page(page_href, slug, do_shots=False):
    """The page the CATALOG links to: 200, data renders, the Run door works."""
    rec = {"slug": slug, "page": page_href, "ok": False, "why": None, "errors": []}
    code = http_status(page_href)
    rec["http"] = code
    if code != 200:
        rec["why"] = f"the catalog links this instrument to {page_href}, which answers HTTP {code}"
        return rec
    tid = cdp = None
    try:
        tid, cdp = new_client(f"{BASE}{page_href}?t={int(time.time()*1000)}")
        deadline = time.time() + 20
        state = None
        while time.time() < deadline:
            state = cdp.evaluate("""(() => {
              const name = (document.getElementById('inst-name')||{}).textContent || '';
              const run = document.getElementById('inst-run');
              const meta = (document.getElementById('inst-meta')||{}).textContent || '';
              return JSON.stringify({
                name: name.trim(), meta: meta.trim(),
                moduleError: window.__MOD_ERR__ || null,
                runVisible: !!run && run.offsetParent !== null && getComputedStyle(run).display !== 'none',
                runHref: run ? run.getAttribute('href') : null,
                pairs: (meta.match(/(\\d+)\\s+graded pairs/) || [])[1] || null,
                errors: (window.__errs || []).slice(0, 8),
              }); })()""")
            try:
                state = json.loads(state)
            except Exception:
                state = None
            # #inst-name ships with the slug already in it, #inst-run ships with
            # href="#", and #inst-meta ships with "loading from the data of
            # record..." — the page is only done when render.js has pointed the
            # Run door at the runner
            if state and (state.get("runHref") or "").endswith("#" + slug):
                break
            time.sleep(0.25)
        if not state:
            rec["why"] = "instrument page never rendered"
            return rec
        rec.update(**state)
        want = f"/instruments/run/#{slug}"
        if state.get("moduleError"):
            rec["why"] = "test module failed to load on its own page: " + str(state["moduleError"])
            return rec
        if not state.get("runVisible"):
            rec["why"] = "the 'Run this instrument' door is not visible"
            return rec
        if not (state.get("runHref") or "").endswith("#" + slug):
            rec["why"] = f"the Run door points at {state.get('runHref')!r}, not #/instruments/run/#{slug}"
            return rec
        if state.get("errors"):
            rec["why"] = "page errors: " + " | ".join(state["errors"][:3])
            rec["errors"] = state["errors"]
            return rec
        rec["ok"] = True
        return rec
    except Exception as exc:
        rec["why"] = f"harness error: {exc}"
        return rec
    finally:
        if tid:
            close_tab(tid)


def check_catalog(slugs):
    """The catalog's RUN button for every hosted slug, plus the whole page's errors."""
    out = {"ok": False, "why": None, "missing": [], "wrong_href": [], "errors": [], "cards": 0}
    tid = cdp = None
    try:
        tid, cdp = new_client(f"{BASE}/instruments/?t={int(time.time()*1000)}")
        deadline = time.time() + 30
        state = None
        while time.time() < deadline:
            state = cdp.evaluate("""(() => {
              const rows = [...document.querySelectorAll('.test-row')];
              const cards = [...document.querySelectorAll('a.run')];
              return JSON.stringify({
                n: cards.length,
                items: cards.map((a) => [a.getAttribute('href'), a.offsetParent !== null]),
                rows: rows.map((row) => {
                  const name = row.querySelector('a.test-name');
                  const run = row.querySelector('a.run');
                  return [name ? name.textContent.trim() : null,
                          name ? name.getAttribute('href') : null,
                          run ? run.getAttribute('href') : null];
                }),
                errors: (window.__errs || []).slice(0, 8),
              }); })()""")
            try:
                state = json.loads(state)
            except Exception:
                state = None
            if state and state.get("n"):
                break
            time.sleep(0.3)
        if not state:
            out["why"] = "the catalog never rendered its RUN buttons"
            return out
        out["cards"] = state.get("n")
        out["errors"] = state.get("errors") or []
        have = {}
        for href, visible in state.get("items") or []:
            if href and "#" in href:
                have[href.split("#", 1)[1]] = (href, visible)
        for s in slugs:
            if s not in have:
                out["missing"].append(s)
            elif not have[s][1]:
                out["wrong_href"].append(f"{s}: RUN button not visible")
            elif have[s][0] != f"/instruments/run/#{s}":
                out["wrong_href"].append(f"{s}: {have[s][0]}")
        # the catalog's instrument NAME link is a door too — map canonical slug to
        # the page the catalogue actually links to (row order matches the RUN cards)
        page_for = {}
        for name, page_href, run_href in state.get("rows") or []:
            if run_href and "#" in run_href:
                page_for[run_href.split("#", 1)[1]] = page_href
        out["page_for"] = page_for
        out["rows_checked"] = len(page_for)
        out["ok"] = not out["missing"] and not out["wrong_href"] and not out["errors"]
        if not out["ok"] and not out["why"]:
            out["why"] = ("missing RUN buttons: " + ",".join(out["missing"])) if out["missing"] else \
                         ("; ".join(out["wrong_href"]) if out["wrong_href"] else "page errors: " + " | ".join(out["errors"][:2]))
        return out
    except Exception as exc:
        out["why"] = f"harness error: {exc}"
        return out
    finally:
        if tid:
            close_tab(tid)


def check_deeplink_switch():
    """#stroop -> #nback in the same tab must switch instruments without a reload."""
    tid = cdp = None
    try:
        tid, cdp = new_client(f"{BASE}/instruments/run/#stroop")
        time.sleep(3)
        first = cdp.evaluate("(document.getElementById('brief-title')||{}).textContent || ''")
        cdp.evaluate("location.hash = '#nback'")
        time.sleep(2.5)
        second = cdp.evaluate("(document.getElementById('brief-title')||{}).textContent || ''")
        shown = cdp.evaluate("(() => { const e=document.getElementById('brief'); return !!e && !e.hidden && getComputedStyle(e).opacity !== '0'; })()")
        errs = jread(cdp).get("errors") or []
        ok = first != second and "n-back" in (second or "").lower() and shown and not errs
        return {"ok": bool(ok), "first": first, "second": second, "brief_visible": shown,
                "why": None if ok else f"#stroop -> #nback did not switch cleanly (first={first!r}, second={second!r}, visible={shown}, errors={errs[:2]})"}
    except Exception as exc:
        return {"ok": False, "why": f"harness error: {exc}"}
    finally:
        if tid:
            close_tab(tid)


def check_touch_path(slug="stroop"):
    """The mobile/touch pointer path on one short instrument."""
    tid = cdp = None
    try:
        tid, cdp = new_client(f"{BASE}/instruments/run/?t={int(time.time()*1000)}#{slug}", mobile=True)
        cdp.send("Emulation.setTouchEmulationEnabled", {"enabled": True, "maxTouchPoints": 5})
        time.sleep(3)
        cdp.evaluate("document.getElementById('begin-btn').click()")
        time.sleep(1.5)
        # tap every choice button through the touch pipeline, then finish.
        # 48 stroop trials hold each stimulus ~1.6 s, so the whole block needs
        # ~80 s — the old 60 s cap called a working touch path a failure.
        t0 = time.time()
        taps = 0
        while time.time() - t0 < 200:
            st = jread(cdp)
            if st.get("shown", {}).get("results"):
                break
            box = cdp.evaluate("""(() => {
              const b = [...document.querySelectorAll('#run .test-buttons button[data-key], #run button[data-key]')]
                .filter((x) => x.offsetParent !== null)[0];
              if (!b) return null;
              // a touch lands in viewport coordinates: the mobile layout puts
              // the answer row below the fold, so bring it on screen first
              b.scrollIntoView({ block: 'center' });
              const r = b.getBoundingClientRect();
              if (r.top < 0 || r.bottom > innerHeight) return null;
              return JSON.stringify([Math.round(r.left + r.width/2), Math.round(r.top + r.height/2)]); })()""")
            if not box:
                time.sleep(0.15)
                continue
            x, y = json.loads(box)
            # a real touch sequence (touchStart with a point id, then touchEnd)
            # is what lands as a click on the button; a tap gesture alone does
            # not synthesise the click on this DOM
            cdp.send("Input.dispatchTouchEvent",
                     {"type": "touchStart",
                      "touchPoints": [{"x": x, "y": y, "id": 1, "radiusX": 2, "radiusY": 2, "force": 1}]})
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            taps += 1
            time.sleep(0.05)
        st = jread(cdp)
        results_visible = bool(st.get("shown", {}).get("results")) and str(st.get("op", {}).get("results")) not in ("0", "0.0")
        errs = st.get("errors") or []
        return {"ok": bool(results_visible and not errs), "taps": taps, "results_title": st.get("title"),
                "metrics": st.get("metrics"), "errors": errs,
                "why": None if (results_visible and not errs) else
                       f"touch path did not reach visible results (taps={taps}, visible={results_visible}, errors={errs[:2]})"}
    except Exception as exc:
        return {"ok": False, "why": f"harness error: {exc}"}
    finally:
        if tid:
            close_tab(tid)


def check_hand_drive(slug="flanker"):
    """A hand-driven run: real key events only, the way a person plays it —
    no DOM .click() on the answer buttons at all."""
    tid = cdp = None
    try:
        tid, cdp = new_client(f"{BASE}/instruments/run/?t={int(time.time()*1000)}#{slug}")
        deadline = time.time() + 20
        began = False
        while time.time() < deadline:
            if cdp.evaluate("(() => { const b = document.getElementById('begin-btn'); return !!b && b.offsetParent !== null; })()"):
                cdp.evaluate("document.getElementById('begin-btn').click()")
                began = True
                break
            time.sleep(0.25)
        if not began:
            return {"ok": False, "why": "the brief never offered Begin to the hand-driven run"}
        t0 = time.time()
        sent = 0
        while time.time() - t0 < 180:
            st = jread(cdp)
            if st.get("shown", {}).get("results"):
                break
            # a person answers what is on screen: send the key only while the
            # stimulus is up (into the blank ITI the response would be swallowed)
            txt = cdp.evaluate("((document.getElementById('stim')||{}).textContent||'').trim()")
            if not txt:
                time.sleep(0.05)
                continue
            middle = txt[2] if len(txt) >= 3 else txt   # flanker: <<><< -> target '<'
            k = "j" if ">" in middle else "f"
            dispatch_key(cdp, k)
            sent += 1
            time.sleep(0.18)
        st = jread(cdp)
        vis = bool(st.get("shown", {}).get("results")) and str(st.get("op", {}).get("results")) not in ("0", "0.0")
        errs = st.get("errors") or []
        return {"ok": bool(vis and not errs), "keys_sent": sent, "title": st.get("title"),
                "metrics": st.get("metrics"), "tableRows": st.get("tableRows"), "errors": errs,
                "why": None if (vis and not errs) else f"hand-driven run did not reach visible results (keys={sent}, visible={vis}, errors={errs[:2]})"}
    except Exception as exc:
        return {"ok": False, "why": f"harness error: {exc}"}
    finally:
        if tid:
            close_tab(tid)


# ---------------------------------------------------------------- main


def hosted_slugs():
    try:
        doc = json.loads(urllib.request.urlopen(f"{BASE}/assets/brain/data/hosted-instruments.json", timeout=15).read())
    except Exception as exc:
        sys.exit(f"cannot reach {BASE} ({exc}).\nServe the site first:  cd public && python3 -m http.server 8800 --bind 127.0.0.1")
    hosted = doc.get("hosted", doc)
    return sorted({s for s in hosted.values() if s})


def main():
    global SHOT_DIR
    os.makedirs(SHOT_DIR, exist_ok=True)
    slugs = hosted_slugs()
    if WHICH != "all":
        want = set(WHICH.split(","))
        slugs = [s for s in slugs if s in want]
    budget = 300.0

    started = time.strftime("%Y-%m-%dT%H:%M:%S%z")
    print(f"=== instrument smoke: {len(slugs)} hosted instruments @ {BASE} ===", flush=True)

    rows = []
    for i, slug in enumerate(slugs, 1):
        r = drive_one(slug, budget=budget, do_shots=not QUICK)
        rows.append(r)
        flag = "PASS" if r["ok"] else "FAIL"
        detail = (r.get("metrics") or [])[:2] if r["ok"] else [r.get("why")]
        print(f"[{i}/{len(slugs)}] {flag} {slug:<22} {r.get('seconds')}s  {detail}", flush=True)

    # the other two doors
    catalog = {"ok": False, "why": "skipped"}
    pages = []
    if not QUICK:
        catalog = check_catalog([r["slug"] for r in rows])
        print(f"\n=== catalog RUN buttons: {'OK' if catalog['ok'] else 'FAIL'} — {catalog.get('why') or str(catalog['cards']) + ' buttons'} ===", flush=True)
        page_for = catalog.get("page_for") or {}
        for i, r in enumerate(rows, 1):
            page_href = page_for.get(r["slug"]) or f"/instruments/{r['slug']}/"
            p = check_instrument_page(page_href, r["slug"])
            pages.append(p)
            if not p["ok"]:
                print(f"  page FAIL {p['slug']} ({page_href}): {p['why']}", flush=True)
        bad_pages = [p for p in pages if not p["ok"]]
        print(f"=== instrument pages: {len(pages) - len(bad_pages)}/{len(pages)} clean ===", flush=True)

    extra = {
        "deeplink_switch": check_deeplink_switch(),
        "touch_path_stroop": check_touch_path("stroop"),
        "hand_driven_flanker": check_hand_drive("flanker"),
    }
    for k, v in extra.items():
        print(f"=== {k}: {'OK' if v.get('ok') else 'FAIL'} — {v.get('why') or ''} ===", flush=True)

    passed = [r for r in rows if r["ok"]]
    failed = [r for r in rows if not r["ok"]]
    summary = {
        "generated": started,
        "base": BASE,
        "engine_sha256": None,
        "total": len(rows),
        "passed": len(passed),
        "failed": len(failed),
        "pass_rate": f"{len(passed)}/{len(rows)}",
        "catalog": catalog,
        "instrument_pages": {"total": len(pages), "passed": sum(1 for p in pages if p["ok"]),
                             "failures": [p for p in pages if not p["ok"]]},
        "extra": extra,
        "instruments": rows,
    }
    try:
        import hashlib
        with open(os.path.join(REPO, "public", "assets", "battery", "engine.js"), "rb") as fh:
            summary["engine_sha256"] = hashlib.sha256(fh.read()).hexdigest()
    except Exception:
        pass

    out = os.path.join(REPORT_DIR, f"{DATE}.json")
    with open(out, "w") as fh:
        json.dump(summary, fh, indent=1)
    print(f"\n=== {len(passed)}/{len(rows)} instruments reached results with real metrics and zero page errors ===")
    for r in failed:
        print(f"  FAIL {r['slug']:<22} {r.get('phase')}: {r.get('why')}  (progress: {r.get('progress')})")
        for e in (r.get("errors") or [])[:2]:
            print(f"        {e}")
    print(f"\nwrote {os.path.relpath(out, REPO)}")
    return summary


if __name__ == "__main__":
    s = main()
    sys.exit(0 if not s["failed"] else 1)
