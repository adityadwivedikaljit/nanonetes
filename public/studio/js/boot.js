// studio/js/boot.js — the bindings and the boot paths (?slug / ?demo /
// wizard / first template). Runs LAST; everything above is loaded by then.
(() => {
  const S = window.Studio;
  const { state } = S;

  const themeSel = S.$("#theme-select");
  for (const t of S.THEMES) themeSel.append(S.el("option", { value: t }, t));
  themeSel.value = state.model.theme;
  themeSel.addEventListener("change", () => { state.model.theme = themeSel.value; state.wizard.theme = themeSel.value; S.scheduleCompose(); S.renderLibrary(); });
  for (const b of document.querySelectorAll(".top .device button")) {
    b.addEventListener("click", () => {
      for (const x of document.querySelectorAll(".top .device button")) x.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-pressed", "true");
      S.$("#canvas-frame").style.maxWidth = ""; // the drag's inline width yields to the toggle
      S.$("#canvas-frame").className = "canvas-frame" + (b.dataset.w === "100%" ? "" : " " + (b.dataset.w === "768px" ? "tablet" : "mobile"));
      // ISSUE-40: the toggles switch the EDITING CONTEXT — design edits on
      // tablet/mobile land in the instance's bp overrides, not the desktop
      // style. The chrome shows which context edits land in.
      S.state.activeBp = b.dataset.w === "768px" ? "tablet" : b.dataset.w === "390px" ? "mobile" : "desktop";
      let chip = S.$("#bp-chip");
      if (S.state.activeBp !== "desktop") {
        if (!chip) { chip = S.el("span", { id: "bp-chip", class: "bp-chip" }); S.$("#model-name")?.after(chip); }
        chip.textContent = "editing " + S.state.activeBp;
      } else chip?.remove();
      S.renderInspector();
      drawBpWh();
    });
  }
  // ISSUE-42/G3: the breakpoint bar carries the live canvas W/H (Wix Studio's
  // `Tablet | W 768 px | H 948 px` grammar)
  function drawBpWh() {
    const f = S.$("#preview");
    const el = S.$("#bp-wh");
    if (!f || !el) return;
    const tablet = S.$("#canvas-frame").classList.contains("tablet");
    const mobile = S.$("#canvas-frame").classList.contains("mobile");
    el.textContent = (tablet ? "Tablet · " : mobile ? "Mobile · " : "Desktop · ")
      + `W ${Math.round(f.clientWidth)} px · H ${Math.round(f.clientHeight)} px`;
  }
  S.drawBpWh = drawBpWh;
  // G9-editor: the View-live link — the published site at its own URL. It
  // appears when the slug is legal (the save puts the model there).
  const viewLive = S.$("#view-live");
  const syncViewLive = () => {
    const slug = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
    const on = /^[a-z0-9]+(-[a-z0-9]+)*(~[a-z0-9]+(-[a-z0-9]+)*)?$/.test(slug);
    viewLive.classList.toggle("hidden", !on);
    if (on) { viewLive.href = "/site/" + slug; viewLive.textContent = "View live ↗"; }
  };
  S.$("#slug-input")?.addEventListener("input", syncViewLive);
  syncViewLive();
  // ISSUE-40/G6-interaction: the BREAKPOINT DRAG LADDER — the canvas edge is
  // a live width control, Wix Studio's signature move. Dragging the edge
  // resizes the canvas continuously; crossing a threshold switches the
  // EDITING CONTEXT (the chip, the DESIGN group's tag, where edits land).
  // The thresholds are the emitted @media widths — the context and the
  // queries always agree.
  const frameBoxEl = S.$("#canvas-frame");
  const handle = document.createElement("div");
  handle.className = "bp-drag-handle";
  handle.title = "Drag to resize the canvas — the editing context follows the width";
  const widthLabel = document.createElement("div");
  widthLabel.className = "bp-drag-label";
  widthLabel.hidden = true;
  frameBoxEl.append(handle, widthLabel);
  let drag = null;
  // the context thresholds ARE the @media widths — the editing context and
  // the emitted queries always agree
  const ctxFor = (w) => (w <= 390 ? "mobile" : w <= 768 ? "tablet" : "desktop");
  const setCtx = (name) => {
    if (S.state.activeBp === name) return;
    S.state.activeBp = name;
    let chip = S.$("#bp-chip");
    if (name !== "desktop") {
      if (!chip) { chip = S.el("span", { id: "bp-chip", class: "bp-chip" }); S.$("#model-name")?.after(chip); }
      chip.textContent = "editing " + name;
    } else chip?.remove();
    // the device buttons follow the live width — no stale pressed state
    for (const b of document.querySelectorAll(".top .device button[data-w]")) {
      b.setAttribute("aria-pressed", String(
        (name === "tablet" && b.dataset.w === "768px") || (name === "mobile" && b.dataset.w === "390px") || (name === "desktop" && b.dataset.w === "100%")
      ));
    }
    S.renderInspector();
  };
  handle.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    drag = { sx: e.clientX, w: frameBoxEl.clientWidth };
    widthLabel.hidden = false;
  });
  handle.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const w = Math.max(342, Math.min(1160, drag.w + (e.clientX - drag.sx)));
    frameBoxEl.style.maxWidth = w + "px";
    const inner = w - 22; // the gutters
    const name = ctxFor(inner);
    setCtx(name);
    widthLabel.textContent = inner + " px · " + name;
  });
  handle.addEventListener("pointerup", () => {
    drag = null;
    widthLabel.hidden = true;
    drawBpWh();
  });
  // the layout settles after boot — draw deferred, then on every real resize
  requestAnimationFrame(() => requestAnimationFrame(drawBpWh));
  setTimeout(drawBpWh, 400);
  setTimeout(drawBpWh, 1200); // the canvas settle is slower than the CSS
  S.$("#preview")?.addEventListener("load", () => setTimeout(drawBpWh, 200));
  new ResizeObserver(drawBpWh).observe(S.$("#preview"));
  window.addEventListener("resize", drawBpWh);
  S.$("#tab-add-btn").addEventListener("click", () => setTab("add"));
  S.$("#tab-layers-btn").addEventListener("click", () => setTab("layers"));
  S.$("#tab-media-btn").addEventListener("click", () => setTab("media"));
  S.$("#tab-comments-btn").addEventListener("click", () => setTab("comments"));
  S.$("#tab-submissions-btn").addEventListener("click", () => setTab("submissions"));
  function setTab(t) {
    for (const k of ["add", "layers", "media", "comments", "submissions"]) {
      const btn = S.$("#tab-" + k + "-btn");
      if (btn) btn.setAttribute("aria-pressed", String(t === k));
      S.$("#tab-" + k)?.classList.toggle("hidden", t !== k);
    }
    if (t === "layers") S.renderLayers();
    if (t === "media") S.renderMediaLibrary?.();
    if (t === "add") S.renderLibrary();
    if (t === "comments") S.renderComments?.(); // the assets shelf reads fresh, like every other tab
    if (t === "submissions") S.renderSubmissions?.(); // the form's table reads fresh on open
  }
  S.$("#btn-save").addEventListener("click", S.saveSlug);
  // G4: the page switcher in the top bar — Wix Studio's `Home ⌄` grammar.
  // The site's pages (the registry + home) in a dropdown; the click navigates.
  const psBtn = S.$("#page-switch-btn");
  const psList = S.$("#page-switch-list");
  const psRender = () => {
    const current = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
    const site = current.includes("~") ? current.split("~")[0] : (current || "home");
    S.$("#page-switch-current").textContent = current.includes("~") ? current.split("~")[1] : "Home";
    psList.replaceChildren();
    const row = (label, target) => {
      const b = S.el("button", { class: "page-switch-row", type: "button", role: "option" }, label);
      b.addEventListener("click", () => {
        psList.classList.add("hidden");
        if (target !== null) location.href = "/?slug=" + encodeURIComponent(target);
      });
      psList.append(b);
    };
    row("Home", site);
    for (const pg of (S.knownPages ? S.knownPages() : [])) {
      if (pg === "home") continue;
      row(pg, site + "~" + pg);
    }
  };
  psBtn?.addEventListener("click", () => {
    if (psList.classList.contains("hidden")) { psRender(); psList.classList.remove("hidden"); }
    else psList.classList.add("hidden");
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#page-switch")) psList?.classList.add("hidden");
  });
  // ISSUE-42: the grid overlay's door — the toggle persists (localStorage)
  S.$("#btn-grid")?.addEventListener("click", () => S.setGridOverlay(!S.gridOverlay()));
  S.$("#revert-all").addEventListener("click", () => { state.working = {}; S.seedWorking(); S.renderInspector(); S.scheduleCompose(); S.flash("reverted to defaults"); });
  // PKG-031: the unload guard — a dirty studio asks before the tab dies.
  // Chrome shows the real dialog only with user activation; the behavior the
  // package owns (preventDefault iff dirty) is what the probe pins with a
  // synthetic cancelable beforeunload.
  addEventListener("beforeunload", (e) => {
    if (S.isDirty()) { e.preventDefault(); e.returnValue = ""; }
  });

  // ISSUE-25: the Sites affordance — the welcome gallery, one click from boot.
  const sitesBtn = document.querySelector("#btn-sites"); // static in the rail
  sitesBtn?.addEventListener("click", () => S.renderWelcomeGallery());

  const wantsWizard = !new URLSearchParams(location.search).get("slug");
  Promise.all([S.api.citizens(), S.api.templates()]).then(async ([citizens, templates]) => {
    state.citizens = citizens;
    state.templates = templates;
    S.renderLibrary();
    S.renderLayers();
    const boot = new URLSearchParams(location.search).get("slug");
    const demo = new URLSearchParams(location.search).get("demo");
    if (boot) {
      const inp = S.$("#slug-input");
      if (inp && !inp.value) inp.value = boot; // the top bar tells the truth
      await S.loadSlug(boot);
    } else if (demo) {
      const t = state.templates.find((x) => x.domain === demo) ?? state.templates[0];
      if (t) {
        state.model = JSON.parse(JSON.stringify(t.model));
        state.wizard.theme = state.model.theme ?? "beauty";
        themeSel.value = state.model.theme;
        S.seedWorking();
        S.$("#model-name").textContent = t.name;
      }
      await S.runCompose();
    } else if (state.model.slots.main.length === 0 && wantsWizard) {
      S.renderWizardModal();
    } else {
      const first = templates[0];
      if (first && state.model.slots.main.length === 0) {
        state.model = JSON.parse(JSON.stringify(first.model));
        state.wizard.theme = state.model.theme ?? "beauty";
        themeSel.value = state.model.theme;
        S.seedWorking();
        S.$("#model-name").textContent = first.name;
      }
      await S.runCompose();
    }
    // PKG-029 boot: the no-selection page editor is the inspector's ground
    // state — render it on every boot path (slug/demo/wizard/template), else
    // the panel is left on its static HTML placeholder.
    S.renderInspector();
  });
  // S round 2: the two dead helpers (thumbHtmlFor/thumbHtml2) from the old
  // monolith were deleted here — void-kept placeholders, never called.
})();

  // ---------- PKG-028: the keyboard layer + the Journal affordance ----------
  // The keys: ⌘Z/ctrl+Z undo, ⇧⌘Z/ctrl+shift+Z redo, ⌘S save (the natural
  // sibling). Guard: when typing in an input/textarea/select, the NATIVE
  // text undo wins (Wix and JetBrains both defer inside fields).
  //
  // ---------- PKG-041: the selection verbs join the layer ----------
  // Escape deselects (S.deselect — PKG-029's own wire), Delete/Backspace
  // deletes the selected instance through the Journal (S.deleteSection), ↑/↓
  // moves the selected section one neighbour (S.moveSection — the canvas
  // drop's reorder arithmetic), ⌘D duplicates it (S.duplicateSection). The
  // guard widens with them: contenteditable counts as typing too, and when
  // nothing is selected the movement/delete keys are left to the browser
  // (no preventDefault, no journal noise).
  //
  // THE FRAME BOUNDARY (found RED, by the probe): the canvas is the srcdoc
  // iframe — after a canvas click, keyboard focus lives in the FRAME's
  // document, and this parent listener never sees those keys (⌘Z from
  // PKG-028 only worked while the focus sat on the chrome). So the layer
  // speaks two documents: a tiny same-origin forwarder is injected into the
  // preview on every compose (the srcdoc swap fires "load"), and it
  // re-dispatches verb-eligible keydowns onto the parent window — the ONE
  // verb implementation stays here. The forwarder preventDefaults only when
  // the parent actually consumed the key (window.__nnKeysConsumed), so
  // arrow-scrolling and native selection inside the composed site survive
  // whenever no verb fires.
  window.addEventListener("keydown", (e) => {
    let handled = false;
    window.__nnKeysConsumed = false;
    const finish = () => { window.__nnKeysConsumed = handled; };
    const t = e.target;
    const tag = (t?.tagName ?? "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || t?.isContentEditable) { finish(); return; }
    const ST = window.Studio;
    const mod = e.metaKey || e.ctrlKey;
    if (mod) {
      const k = e.key.toLowerCase();
      if (k === "k") { e.preventDefault(); ST.toggleCmdk(); handled = true; } // ISSUE-30
      else if (k === "z" && !e.shiftKey) { e.preventDefault(); ST.undo(); handled = true; }
      else if ((k === "z" && e.shiftKey) || k === "y") { e.preventDefault(); ST.redo(); handled = true; }
      else if (k === "s") { e.preventDefault(); ST.saveSlug(); handled = true; }
      else if (k === "d") { e.preventDefault(); if (ST.state.selectedId) { ST.duplicateSection(ST.state.selectedId); handled = true; } }
      // B-10: ⌘C/⌘V copy/paste a section (Wix's ⌘C/⌘V). The clip is a detached
      // model snapshot; paste mints a fresh id and lands it just after the
      // current selection (or at the slot's end when nothing is selected).
      // B-12: ⌘⇧V is paste-ABOVE — the copy lands before the selection instead.
      else if (k === "c") {
        e.preventDefault();
        const hit = ST.state.selectedId && ST.findSection ? ST.findSection(ST.state.selectedId) : null;
        if (hit?.sec) { ST.__clip = JSON.parse(JSON.stringify(hit.sec)); delete ST.__clip.id; ST.flash?.("copied " + hit.sec.kind); handled = true; }
      }
      else if (k === "v") {
        e.preventDefault();
        if (ST.__clip) {
          const hit = ST.state.selectedId && ST.findSection ? ST.findSection(ST.state.selectedId) : null;
          const slotName = hit?.slot ?? "main";
          const arr = ST.state.model.slots[slotName] ?? (ST.state.model.slots[slotName] = []);
          const at = hit ? hit.index + (e.shiftKey ? 0 : 1) : arr.length;
          const copy = JSON.parse(JSON.stringify(ST.__clip));
          copy.id = ST.nextInstanceId(copy.kind);
          arr.splice(at, 0, copy);
          ST.state.working[copy.id] = JSON.parse(JSON.stringify(copy.props ?? {}));
          ST.state.selectedId = copy.id; ST.state.selectedKind = copy.kind;
          ST.record?.("pasted " + copy.kind);
          ST.renderLayers?.(); ST.renderInspector?.(); ST.scheduleCompose?.();
          handled = true;
        }
      }
      // B-12: ⌘A selects every section (the marquee's bulk panel opens).
      else if (k === "a") {
        e.preventDefault();
        const arr = ST.state.model.slots.main ?? [];
        ST.state.multiSel = arr.map((s) => s.id).filter(Boolean);
        ST.state.selectedId = null; ST.state.selectedKind = null;
        ST.$("#preview")?.contentWindow?.postMessage({ nnSelAll: true }, "*");
        ST.renderInspector?.();
        handled = true;
      }
      finish();
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); ST.deselect(); handled = true; }
    else if (e.key === "Delete" || e.key === "Backspace") {
      if ((ST.state.multiSel ?? []).length > 1) { e.preventDefault(); ST.deleteMulti?.(); handled = true; }
      else if (ST.state.selectedId) { e.preventDefault(); ST.deleteSection(ST.state.selectedId); handled = true; }
    }
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      if (ST.state.selectedId) {
        e.preventDefault();
        const dir = e.key === "ArrowUp" ? -1 : 1;
        // B-12: ⇧+↑/↓ jumps to the top / bottom; a bare arrow moves one
        // neighbour. The jump is ONE absolute reorder (reorderSection) — a
        // single journal entry, so one ⌘Z restores the pre-jump order, not N.
        if (e.shiftKey) {
          const hit = ST.findSection ? ST.findSection(ST.state.selectedId) : null;
          if (hit) ST.reorderSection(ST.state.selectedId, dir < 0 ? 0 : hit.arr.length - 1);
        }
        else ST.moveSection(ST.state.selectedId, dir);
        handled = true;
      }
    }
    finish();
  });
  // the frame half of the layer: one forwarder per composed preview. Injected
  // on the iframe's load (compose.js replaces srcdoc on every compose — each
  // replacement fires load), guarded against double-injection. Same-origin
  // (srcdoc), so the script can reach the parent directly.
  const previewFrame = document.querySelector("#preview"); // outside the IIFE — S is not in scope here (the PKG-028 lesson, relearned)
  const wireFrameKeys = () => {
    try {
      const doc = previewFrame?.contentDocument;
      if (!doc || !doc.documentElement || doc.querySelector("script[data-nn-keys]")) return;
      const sc = doc.createElement("script");
      sc.setAttribute("data-nn-keys", "1");
      sc.textContent =
        'document.addEventListener("keydown",function(e){' +
        'var t=e.target,tag=((t&&t.tagName)||"").toLowerCase();' +
        'if(tag==="input"||tag==="textarea"||tag==="select"||(t&&t.isContentEditable))return;' +
        'var k=e.key,mod=e.metaKey||e.ctrlKey;' +
        'var verb=(k==="Escape"||k==="Delete"||k==="Backspace"||k==="ArrowUp"||k==="ArrowDown")||' +
        '(mod&&(k==="z"||k==="Z"||k==="y"||k==="Y"||k==="s"||k==="S"||k==="d"||k==="D"||k==="a"||k==="A"||k==="c"||k==="C"||k==="v"||k==="V"));' +
        'if(!verb)return;' +
        'parent.window.__nnKeysConsumed=false;' +
        'parent.dispatchEvent(new KeyboardEvent("keydown",{key:k,code:e.code,metaKey:e.metaKey,ctrlKey:e.ctrlKey,shiftKey:e.shiftKey,altKey:e.altKey,bubbles:true,cancelable:true}));' +
        'if(parent.window.__nnKeysConsumed)e.preventDefault();' +
        "},true);";
      doc.documentElement.append(sc);
    } catch { /* the frame copy is not always reachable — keys then stay chrome-only */ }
  };
  if (previewFrame) {
    previewFrame.addEventListener("load", wireFrameKeys);
    wireFrameKeys(); // a compose may already have landed before boot.js parsed
  }
  // the Journal affordance: a status-bar button + the entries panel
  const status = document.querySelector(".status");
  if (status && !document.querySelector("#journal-btn")) {
    const btn = document.createElement("button");
    btn.id = "journal-btn";
    btn.textContent = "⟲ Journal";
    btn.style.cssText = "background:none;border:1px solid var(--line);border-radius:5px;color:var(--soft);font-size:10px;padding:2px 8px;cursor:pointer";
    const panel = document.createElement("div");
    panel.id = "journal-panel";
    panel.style.cssText = "display:none;position:absolute;bottom:32px;right:12px;background:var(--panel);border:1px solid var(--line-2);border-radius:8px;padding:8px;max-height:300px;overflow:auto;z-index:60;min-width:240px";
    status.style.position = "relative";
    btn.addEventListener("click", () => {
      panel.style.display = panel.style.display === "none" ? "block" : "none";
      if (panel.style.display === "block") window.Studio.renderJournal();
    });
    status.append(btn, panel);
  }
