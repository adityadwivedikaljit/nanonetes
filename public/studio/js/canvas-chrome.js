// studio/js/canvas-chrome.js — ISSUE-42: the rulers and the grid overlay.
// The rulers are the canvas's measuring tape: px ticks at the top and left,
// the selected element's extent banded, the pointer's position marked. The
// grid overlay is the 12-column weave laid OVER the page. Both are
// canvas CHROME — nothing here touches the model, the wire, or the bytes.
(() => {
  const S = window.Studio;
  if (!S) return;
  const state = S.state;
  const frame = () => S.$("#preview");
  const frameBox = () => S.$("#canvas-frame");

  // ---- the grid overlay: injected INTO the page, re-applied per compose ----
  let gridOn = false;
  try { gridOn = localStorage.getItem("nn-grid-overlay") === "1"; } catch { /* private mode */ }
  S.gridOverlay = () => gridOn;
  S.setGridOverlay = (on) => {
    gridOn = !!on;
    try { localStorage.setItem("nn-grid-overlay", on ? "1" : "0"); } catch { /* private mode */ }
    S.$("#btn-grid")?.setAttribute("aria-pressed", String(on));
    applyGrid();
  };
  const applyGrid = () => {
    const doc = frame()?.contentDocument;
    if (!doc || !doc.body) return;
    let o = doc.querySelector(".nn-grid-overlay");
    if (gridOn && !o) {
      const st = doc.createElement("style");
      st.setAttribute("data-nn-grid", "");
      st.textContent = ".nn-grid-overlay{position:fixed;inset:0;pointer-events:none;z-index:2147483000;background:repeating-linear-gradient(90deg,rgba(17,109,255,.08) 0 calc(100%/12 - 1px),transparent calc(100%/12 - 1px) calc(100%/12))}";
      doc.head.appendChild(st);
      o = doc.createElement("div");
      o.className = "nn-grid-overlay";
      doc.body.appendChild(o);
    } else if (!gridOn && o) {
      o.remove();
      doc.querySelector('style[data-nn-grid]')?.remove();
    }
  };

  // ---- the rulers: two canvases in the frame's gutters ----
  let rx = null, ry = null;
  const build = () => {
    const box = frameBox();
    if (!box || box.querySelector(".nn-ruler-x")) return;
    rx = document.createElement("canvas");
    rx.className = "nn-ruler-x";
    ry = document.createElement("canvas");
    ry.className = "nn-ruler-y";
    const corner = document.createElement("div");
    corner.className = "nn-ruler-corner";
    const chip = document.createElement("div");
    chip.className = "nn-ruler-chip";
    box.append(rx, ry, corner, chip);
  };

  const selRect = () => {
    const doc = frame()?.contentDocument;
    if (!doc || !state.selectedId) return null;
    const sec = (state.model.slots.main ?? []).find((x) => x.id === state.selectedId);
    if (!sec) return null;
    const idx = (state.model.slots.main ?? []).indexOf(sec);
    const el = doc.querySelectorAll('[data-slot="main"] [data-component]')[idx];
    if (!el) return null;
    el.scrollIntoView({ block: "nearest" });
    const r = el.getBoundingClientRect();
    return { x: r.x + window.scrollX, y: r.y + window.scrollY, w: r.width, h: r.height };
  };

  const draw = () => {
    const f = frame();
    const doc = f?.contentDocument;
    if (!f || !doc || !doc.body || !rx || !ry) return;
    const dpr = window.devicePixelRatio || 1;
    const W = f.clientWidth, H = f.clientHeight;
    if (rx.width !== W * dpr) { rx.width = W * dpr; rx.height = 22 * dpr; }
    if (ry.height !== H * dpr) { ry.width = 22 * dpr; ry.height = H * dpr; }
    const gx = rx.getContext("2d"), gy = ry.getContext("2d");
    gx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gy.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue("--soft").trim() || "rgba(0,0,0,.55)";
    const line = css.getPropertyValue("--line").trim() || "rgba(0,0,0,.12)";
    const accent = css.getPropertyValue("--accent").trim() || "#116dff";
    gx.clearRect(0, 0, W, 22);
    gy.clearRect(0, 0, 22, H);
    gx.font = gy.font = "9px system-ui, sans-serif";
    gx.fillStyle = gy.fillStyle = ink;
    gx.strokeStyle = gy.strokeStyle = line;
    // the x axis: the page's own coordinates (the iframe scrolls vertically;
    // horizontal scroll is rarer but honored)
    const sx = doc.documentElement.scrollLeft ?? 0;
    const sy = doc.documentElement.scrollTop ?? 0;
    for (let x = sx - (sx % 50); x < sx + W; x += 50) {
      const px = x - sx;
      const major = x % 100 === 0;
      gx.beginPath();
      gx.moveTo(px + 0.5, major ? 8 : 14);
      gx.lineTo(px + 0.5, 22);
      gx.stroke();
      if (major && x > 0) gx.fillText(String(x), px + 3, 8);
    }
    // the y axis: the DOCUMENT's coordinates — the labels move with the scroll
    for (let y = sy - (sy % 50); y < sy + H; y += 50) {
      const py = y - sy;
      const major = y % 100 === 0;
      gy.beginPath();
      gy.moveTo(major ? 8 : 14, py + 0.5);
      gy.lineTo(22, py + 0.5);
      gy.stroke();
      if (major && y > 0) {
        gy.save();
        gy.translate(8, py - 3);
        gy.rotate(-Math.PI / 2);
        gy.fillText(String(y), -14, 0);
        gy.restore();
      }
    }
    // the selected element's extent, banded in accent
    const r = selRect();
    const chip = frameBox()?.querySelector(".nn-ruler-chip");
    if (r) {
      gx.fillStyle = accent;
      gx.globalAlpha = 0.16;
      gx.fillRect(r.x - sx, 0, r.w, 22);
      gx.globalAlpha = 1;
      gy.fillStyle = accent;
      gy.globalAlpha = 0.16;
      gy.fillRect(0, r.y - sy, 22, r.h);
      gy.globalAlpha = 1;
      if (chip) { chip.textContent = `x ${Math.round(r.x)} · y ${Math.round(r.y)} · ${Math.round(r.w)}×${Math.round(r.h)}`; chip.hidden = false; }
    } else if (chip) chip.hidden = true;
  };

  // the pointer's crosshair + px readout (same-origin: the iframe's own events)
  const wirePointer = () => {
    const doc = frame()?.contentDocument;
    if (!doc || doc.__nnRulerWired) return;
    doc.__nnRulerWired = true;
    doc.addEventListener("mousemove", (e) => {
      draw();
      const chip = frameBox()?.querySelector(".nn-ruler-chip");
      if (chip && chip.hidden) {
        chip.hidden = false;
        chip.textContent = `x ${Math.round(e.pageX)} · y ${Math.round(e.pageY)}`;
      }
    });
    doc.addEventListener("mouseleave", () => {
      const chip = frameBox()?.querySelector(".nn-ruler-chip");
      if (chip) chip.hidden = true;
      draw();
    });
    doc.addEventListener("scroll", () => draw(), { passive: true });
  };

  // the wake-ups: boot, every compose (the iframe's load), every panel render
  // (selection rides it), the frame's size (the device toggles)
  const wake = () => { build(); applyGrid(); wirePointer(); draw(); };
  S.setGridOverlay(gridOn);
  wake();
  frame()?.addEventListener("load", wake);
  const _ri = S.renderInspector;
  S.renderInspector = (...a) => { const r = _ri?.(...a); wake(); return r; };
  new ResizeObserver(() => draw()).observe(frameBox() ?? document.body);
})();
