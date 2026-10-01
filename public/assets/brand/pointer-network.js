/* pointer-network — the sampled-point constellation that follows the cursor
   and touch (Aditya's order, 2026-10-01; look revised same day: a MINIMAL
   open-ended fragment — as if cut out of a larger network — rooted at the
   pointer, branching outward, outer edges left dangling. Slow, faint, few.)
   House laws it keeps: zero external requests, one accent (--signal),
   div-as-last-resort (one canvas, aria-hidden, pointer-events:none),
   prefers-reduced-motion honored, rAF parked when there is nothing to draw. */
(function () {
  "use strict";
  var canvas = document.getElementById("pointer-net");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  /* UI surface: the constellation stands down over chrome and controls. */
  var UI = "a, button, input, select, textarea, label, summary, nav, header, footer, dialog, [role='button']";

  var IDLE_MS = 1300;  // pointer stillness / UI hover before the fragment dissolves
  var TOUCH_MS = 1500; // touch: fragment lingers this long after the last touch

  var dpr = 1, W = 0, H = 0;
  var nodes = [];   // [0] is the root — it rides the pointer itself
  var edges = [];   // [parent, child, stub] — stub: edge runs past the leaf, open-ended
  var raf = 0;
  var ptr = { x: -9999, y: -9999, alive: false, until: 0 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* One accent: --signal, re-read when the theme flips. */
  var rgb = [45, 93, 168];
  function readColor() {
    var v = getComputedStyle(document.documentElement).getPropertyValue("--signal").trim();
    var m = /^#([0-9a-f]{6})$/i.exec(v);
    if (m) rgb = [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)];
  }
  new MutationObserver(readColor).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  function seed() {
    nodes = [{ par: 0, px: 0, py: 0, x: ptr.x, y: ptr.y, vx: 0, vy: 0, life: 0, size: 1.7, sway: 0, phase: 0 }];
    edges = [];
    var base = Math.random() * Math.PI * 2;
    var dirs = [0, 2.1, 4.2]; // three branches, ~120° apart, jittered below
    for (var b = 0; b < 3; b++) {
      var a1 = base + dirs[b] + (Math.random() - 0.5) * 0.7;
      var r1 = 20 + Math.random() * 12;
      var c1 = { par: 0, px: a1, py: r1, x: ptr.x, y: ptr.y, vx: 0, vy: 0, life: 0,
                 size: 1.3 + Math.random() * 0.5, sway: 0.10 + Math.random() * 0.10, phase: Math.random() * 6.28 };
      var i1 = nodes.length;
      nodes.push(c1); edges.push([0, i1, false]);
      /* two of the three branches continue one more hop, then end open */
      if (b < 2) {
        var a2 = a1 + (Math.random() - 0.5) * 0.8;
        var r2 = r1 + 16 + Math.random() * 10;
        var c2 = { par: i1, px: a2, py: r2, x: ptr.x, y: ptr.y, vx: 0, vy: 0, life: 0,
                   size: 1.1 + Math.random() * 0.4, sway: 0.14 + Math.random() * 0.10, phase: Math.random() * 6.28 };
        var i2 = nodes.length;
        nodes.push(c2); edges.push([i1, i2, true]); // stub: the cut edge runs past the node
      }
    }
  }

  function step(t) {
    raf = 0;
    var now = performance.now();
    var live = ptr.alive && now < ptr.until;
    var spin = now * 0.00012;          // the whole fragment slowly turns
    var i, e, n;
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i];
      if (i === 0) {
        n.vx = (n.vx + (ptr.x - n.x) * 0.06) * 0.80;  // root chases the pointer
        n.vy = (n.vy + (ptr.y - n.y) * 0.06) * 0.80;
      } else {
        var par = nodes[n.par];
        var ang = n.px + Math.sin(now * 0.0006 + n.phase) * n.sway + spin;
        var tx = par.x + Math.cos(ang) * n.py;
        var ty = par.y + Math.sin(ang) * n.py;
        n.vx = (n.vx + (tx - n.x) * 0.018) * 0.90;    // lazy spring — slow drift
        n.vy = (n.vy + (ty - n.y) * 0.018) * 0.90;
      }
      n.x += n.vx; n.y += n.vy;
      n.life += (live ? 1 : -1) * 0.04;
      if (n.life < 0) n.life = 0; else if (n.life > 1) n.life = 1;
    }
    ctx.clearRect(0, 0, W, H);
    for (i = 0; i < edges.length; i++) {
      e = edges[i];
      var from = nodes[e[0]], to = nodes[e[1]];
      var la = 0.20 * Math.min(from.life, to.life);
      if (la <= 0.004) continue;
      var ex = to.x, ey = to.y;
      if (e[2]) { // open end: continue past the leaf as if the net was cut here
        var dx = to.x - from.x, dy = to.y - from.y, dl = Math.sqrt(dx * dx + dy * dy) || 1;
        ex = to.x + dx / dl * 13; ey = to.y + dy / dl * 13;
      }
      ctx.strokeStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + la.toFixed(3) + ")";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(ex, ey); ctx.stroke();
    }
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i];
      if (n.life <= 0.01) continue;
      ctx.fillStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (0.5 * n.life).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2); ctx.fill();
    }
    var any = false;
    for (i = 0; i < nodes.length; i++) if (nodes[i].life > 0) { any = true; break; }
    if (any || live) raf = requestAnimationFrame(step); // parked when the fragment is gone
  }

  function wake() { if (!raf) raf = requestAnimationFrame(step); }

  function pointFromEvent(e) {
    if (e.touches && e.touches.length) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    return { x: e.clientX, y: e.clientY };
  }

  function track(x, y, ttl, target) {
    if (target && target.closest && target.closest(UI)) { ptr.until = 0; wake(); return; }
    ptr.x = x; ptr.y = y; ptr.alive = true; ptr.until = performance.now() + ttl;
    if (nodes.length === 0 || nodes.every(function (n) { return n.life <= 0; })) seed();
    wake();
  }

  window.addEventListener("pointermove", function (e) {
    var p = pointFromEvent(e);
    track(p.x, p.y, IDLE_MS, e.target);
  }, { passive: true });

  window.addEventListener("touchstart", function (e) {
    var p = pointFromEvent(e);
    track(p.x, p.y, TOUCH_MS, e.target);
  }, { passive: true });
  window.addEventListener("touchmove", function (e) {
    var p = pointFromEvent(e);
    track(p.x, p.y, TOUCH_MS, e.target);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", function () { ptr.until = 0; wake(); });

  window.addEventListener("resize", resize);
  readColor();
  resize();
})();
