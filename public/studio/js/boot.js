// studio/js/boot.js — the bindings and the boot paths (?slug / ?demo /
// wizard / first template). Runs LAST; everything above is loaded by then.
(() => {
  const S = window.Studio;
  const { state } = S;

  const themeSel = S.$("#theme-select");
  for (const t of S.THEMES) themeSel.append(S.el("option", { value: t }, t));
  themeSel.value = state.model.theme;
  themeSel.addEventListener("change", () => { state.model.theme = themeSel.value; state.wizard.theme = themeSel.value; S.scheduleCompose(); S.renderLibrary(); });
  // WIX-BP: the breakpoint model is ONE source — StudioEngine.breakpoints (the
  // same module compose emits its @media queries from). The device toggles, the
  // editing-context thresholds and the Customize Breakpoints panel all read it;
  // the chrome never re-hardcodes Wix's ranges (Desktop 1001+, Tablet 751-1000,
  // Mobile 320-750, up to 3 additional, max 6 per page).
  const BPM = (window.StudioEngine && window.StudioEngine.breakpoints) || null;
  const bpDefs = () => BPM
    ? BPM.all(state.model.breakpoints)
    : [
        { id: "desktop", label: "Desktop", max: null, editingWidth: null },
        { id: "tablet", label: "Tablet", max: 1000, editingWidth: 768 },
        { id: "mobile", label: "Mobile", max: 750, editingWidth: 390 },
      ];
  const bpById = (id) => bpDefs().find((b) => b.id === id) ?? bpDefs()[0];
  const isBuiltin = (id) => id === "desktop" || id === "tablet" || id === "mobile";
  // the editing context a canvas width falls in: the NARROWEST breakpoint whose
  // upper bound still covers it (Desktop is the fallback above the widest — the
  // Wix cascade, largest range first, made into a lookup).
  const ctxFor = (w) => {
    const nonDesktop = bpDefs().filter((b) => b.max !== null).sort((a, b) => a.max - b.max);
    for (const b of nonDesktop) if (w <= b.max) return b.id;
    return "desktop";
  };
  const frameFor = (b) => {
    const f = S.$("#canvas-frame");
    if (!f) return;
    if (b.id === "desktop") { f.style.maxWidth = ""; f.className = "canvas-frame"; }
    else {
      f.style.maxWidth = (b.editingWidth ?? b.max) + "px";
      f.className = "canvas-frame" + (b.id === "tablet" ? " tablet" : b.id === "mobile" ? " mobile" : "");
    }
  };
  const setActiveBp = (name) => {
    S.state.activeBp = name;
    let chip = S.$("#bp-chip");
    if (name !== "desktop") {
      if (!chip) { chip = S.el("span", { id: "bp-chip", class: "bp-chip" }); S.$("#model-name")?.after(chip); }
      chip.textContent = "editing " + name;
    } else chip?.remove();
    // the device buttons follow the active context — no stale pressed state
    for (const b of document.querySelectorAll(".top .device button[data-bp]")) {
      b.setAttribute("aria-pressed", String(b.dataset.bp === name));
    }
    S.renderInspector();
  };
  const deviceClick = (b) => {
    const def = bpById(b.dataset.bp);
    frameFor(def);
    setActiveBp(def.id);
    syncBpPanel();
    drawBpWh();
  };
  // the built-in three live statically in the bar; an ADDITIONAL breakpoint gets
  // a toggle of its own (the Wix breakpoint bar shows one icon per breakpoint).
  const renderBpToggles = () => {
    const group = document.querySelector(".top .device");
    if (!group) return;
    for (const el of group.querySelectorAll('button[data-custom-bp="1"]')) el.remove();
    const anchor = S.$("#bp-wh");
    for (const b of bpDefs().filter((x) => !isBuiltin(x.id))) {
      const btn = S.el("button", {
        type: "button", "data-bp": b.id, "data-w": (b.editingWidth ?? b.max) + "px", "data-custom-bp": "1",
        "aria-pressed": String(state.activeBp === b.id), title: b.label,
      }, S.el("span", { class: "dev-label" }, String(b.max)));
      btn.addEventListener("click", () => deviceClick(btn));
      group.insertBefore(btn, anchor);
    }
  };
  for (const b of document.querySelectorAll(".top .device button[data-bp]")) {
    b.addEventListener("click", () => deviceClick(b));
  }
  renderBpToggles();
  // ISSUE-42/G3: the breakpoint bar carries the live canvas W/H (Wix Studio's
  // `Tablet | W 768 px | H 948 px` grammar).
  function drawBpWh() {
    const f = S.$("#preview");
    const el = S.$("#bp-wh");
    if (!f || !el) return;
    const def = bpById(state.activeBp);
    el.textContent = def.label + " · "
      + `W ${Math.round(f.clientWidth)} px · H ${Math.round(f.clientHeight)} px`;
  }
  S.drawBpWh = drawBpWh;
  S.renderBpToggles = renderBpToggles;
  // ---- the Customize Breakpoints panel (the Wix controls, made real) ----
  // Add Breakpoint (enter the pixels) · Delete icon · Done. The manual: "You
  // can add up to 3 additional breakpoints" and "up to 6 different breakpoints
  // for each page" — the limits are read from the engine, not re-typed.
  const bpMax = () => (BPM ? BPM.maxPerPage : 6);
  const bpMaxAdd = () => (BPM ? BPM.maxAdditional : 3);
  const bpFloor = () => (BPM ? BPM.minViewport : 320);
  const bpCeil = () => (BPM ? BPM.desktopMin : 1001);
  function syncBpPanel() {
    const list = S.$("#bp-list");
    if (!list) return;
    list.replaceChildren();
    for (const b of bpDefs()) {
      const pressed = state.activeBp === b.id;
      const pick = S.el("button", { type: "button", class: "bp-row-pick", "aria-pressed": String(pressed), title: b.label }, b.label);
      pick.addEventListener("click", () => deviceClick(pick));
      const row = S.el("div", { class: "bp-row" }, pick);
      if (!isBuiltin(b.id)) {
        const del = S.el("button", { type: "button", class: "bp-del", title: "Delete breakpoint — removes its overrides too" }, "✕");
        del.addEventListener("click", () => {
          state.model.breakpoints = (state.model.breakpoints ?? []).filter((x) => x.id !== b.id);
          // the manual: deleting a breakpoint "deletes any layout and design
          // properties for the breakpoint" — drop every instance's layer for it.
          for (const sec of Object.values(state.model.slots).flat()) if (sec && sec.bp) delete sec.bp[b.id];
          if (state.activeBp === b.id) { frameFor(bpById("desktop")); setActiveBp("desktop"); }
          renderBpToggles(); syncBpPanel(); S.scheduleCompose();
        });
        row.append(del);
      }
      list.append(row);
    }
    const count = bpDefs().length;
    const countEl = S.$("#bp-count");
    if (countEl) countEl.textContent = count + " of " + bpMax() + " breakpoints";
    const addBtn = S.$("#bp-add");
    if (addBtn) addBtn.toggleAttribute("disabled", count >= bpMax());
    const noteEl = S.$("#bp-note");
    if (noteEl) noteEl.textContent = "Add a breakpoint from " + (bpFloor() + 1) + " to " + (bpCeil() - 1) + " px (" + bpMaxAdd() + " additional max).";
  }
  S.syncBpPanel = syncBpPanel;
  S.$("#bp-more")?.addEventListener("toggle", (e) => { if (e.target.open) syncBpPanel(); });
  S.$("#bp-add")?.addEventListener("click", () => {
    const input = S.$("#bp-add-max");
    const noteEl = S.$("#bp-note");
    const max = Math.round(Number(input?.value));
    const taken = (state.model.breakpoints ?? []).map((x) => x.max).concat([750, 1000]);
    if (!Number.isFinite(max) || max <= bpFloor() || max >= bpCeil() || taken.includes(max)) {
      if (noteEl) noteEl.textContent = "Enter a whole width between " + (bpFloor() + 1) + " and " + (bpCeil() - 1) + " that no other breakpoint uses.";
      return;
    }
    const existing = state.model.breakpoints ?? (state.model.breakpoints = []);
    if (bpDefs().length >= bpMax()) { if (noteEl) noteEl.textContent = bpMax() + " breakpoints is the maximum per page."; return; }
    existing.push({ id: "w" + max, max });
    if (input) input.value = "";
    renderBpToggles(); syncBpPanel(); S.scheduleCompose();
  });
  S.$("#bp-done")?.addEventListener("click", () => { const d = S.$("#bp-more"); if (d) d.open = false; });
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
  // The thresholds ARE the breakpoints' upper bounds (750 mobile, 1000 tablet,
  // and any additional breakpoint's own bound) — the editing context and the
  // emitted @media queries always agree, because both read the same model.
  const frameBoxEl = S.$("#canvas-frame");
  const handle = document.createElement("div");
  handle.className = "bp-drag-handle";
  handle.title = "Drag to resize the canvas — the editing context follows the width";
  const widthLabel = document.createElement("div");
  widthLabel.className = "bp-drag-label";
  widthLabel.hidden = true;
  frameBoxEl.append(handle, widthLabel);
  let drag = null;
  const setCtx = (name) => {
    if (S.state.activeBp === name) return;
    setActiveBp(name);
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
  S.$("#tab-add-btn").addEventListener("click", () => {
    const left = document.querySelector(".panel#left");
    const alreadyAdd = S.$("#tab-add-btn")?.getAttribute("aria-pressed") === "true" && !left?.classList.contains("wx-collapsed");
    if (alreadyAdd && window.__wxAddToggleArmed) {
      left?.classList.add("wx-collapsed");
      S.$("#tab-add-btn")?.setAttribute("aria-pressed", "false");
      return;
    }
    window.__wxAddToggleArmed = true;
    left?.classList.remove("wx-collapsed");
    setTab("add");
  });
  S.$("#tab-layers-btn").addEventListener("click", () => { document.querySelector(".panel#left")?.classList.remove("wx-collapsed"); setTab("layers"); });
  S.$("#tab-media-btn").addEventListener("click", () => { document.querySelector(".panel#left")?.classList.remove("wx-collapsed"); setTab("media"); });
  S.$("#tab-comments-btn").addEventListener("click", () => { document.querySelector(".panel#left")?.classList.remove("wx-collapsed"); setTab("comments"); });
  S.$("#tab-submissions-btn").addEventListener("click", () => { document.querySelector(".panel#left")?.classList.remove("wx-collapsed"); setTab("submissions"); });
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

  // BOOT RESILIENCE (the "Add Elements does nothing" class): the catalog is the
  // studio's floor — no citizens, no canvas. A failed /api/citizens used to kill
  // the whole .then chain below SILENTLY (state.citizens stayed []), so every
  // Add path hit its own `if (!c) return` guard and no-op'd, while the canvas
  // kept showing the invitation — an empty state inviting an impossible action.
  // showBootError is the one honest failure surface; bootCatalogFailed owns the
  // policy and is wired as the chain's catch.
  S.showBootError = (title, detail, retry) => {
    const frame = S.$("#canvas-frame");
    if (!frame) return;
    frame.querySelector(".blank-invite")?.remove();
    const card = S.el("div", { class: "wx-canvas-empty blank-invite boot-error", role: "alert" });
    card.append(
      S.el("div", { class: "wx-ce-badge" }, "STUDIO"),
      S.el("h2", { class: "wx-ce-title" }, title),
      S.el("p", { class: "wx-ce-sub" }, detail),
    );
    if (retry) {
      const row = S.el("div", { class: "wx-ce-actions" });
      const b = S.el("button", { type: "button", class: "wx-ce-btn primary" }, "Reload the studio");
      b.addEventListener("click", () => location.reload());
      row.append(b);
      card.append(row);
    }
    frame.append(card);
  };

  // ── YOUR CALL (≈ 5-10 lines) ─────────────────────────────────────────────
  // The mechanism above is ready; this function owns the STANCE for a catalog
  // that can't load. The default below is "degrade honestly": keep the shell,
  // surface the real error, offer a reload. Meaningful alternatives:
  //   • hard-block — also disable the Add Elements drawer + #tab-add-btn so the
  //     studio is obviously unusable, not just unhelpful.
  //   • auto-retry — re-fetch once with a short backoff before showing the card
  //     (cheap insurance against a transient blip; a hard 404 still surfaces).
  // Trade-off to weigh: a transient network blip vs. a real missing deploy
  // artifact. Whichever you pick, keep it honest — the canvas must never invite
  // an action that cannot succeed.
  S.bootCatalogFailed = (err) => {
    console.error("[studio] boot failed:", err);
    state.catalogFailed = true;
    S.showBootError(
      "The element catalog didn't load",
      (err && err.message ? err.message : String(err)) +
        " The Add Elements panel can't place anything until it loads.",
      true,
    );
  };

  const wantsWizard = !new URLSearchParams(location.search).get("slug");
  Promise.all([S.api.citizens(), S.api.templates()]).then(async ([citizens, templates]) => {
    state.citizens = citizens;
    state.templates = templates;
    S.renderLibrary();
    S.renderLayers();
    // the page registry is server-held now — hydrate the shared list before
    // the page switcher and the link pickers read it (offline falls back to
    // the browser cache inside loadSitePages)
    void S.loadSitePages?.();
    const boot = new URLSearchParams(location.search).get("slug");
    const demo = new URLSearchParams(location.search).get("demo");
    const wizParam = new URLSearchParams(location.search).get("wizard");
    if (boot) {
      const inp = S.$("#slug-input");
      if (inp && !inp.value) inp.value = boot; // the top bar tells the truth
      await S.loadSitePages?.();
      await S.loadSlug(boot);
    } else if (demo && demo !== "blank") {
      const t = state.templates.find((x) => x.domain === demo) ?? state.templates[0];
      if (t) {
        state.model = JSON.parse(JSON.stringify(t.model));
        state.wizard.theme = state.model.theme ?? "beauty";
        themeSel.value = state.model.theme;
        S.seedWorking();
        S.$("#model-name").textContent = t.name;
      }
      await S.runCompose();
    } else if (wizParam === "1") {
      S.renderWizardModal();
    } else {
      // Boot onto a clean Wix Studio canvas — no forced "YM Your Business Name"
      // or day-1 template boilerplate unless the user explicitly picks a template
      // from "Your sites" or passes ?demo=<world>.
      state.model = {
        title: "My Site",
        theme: "atelier",
        layout: "single",
        slots: { main: [] },
      };
      themeSel.value = state.model.theme;
      S.seedWorking();
      S.$("#model-name").textContent = "Blank Canvas";
      await S.runCompose();
    }
    // PKG-029 boot: the no-selection page editor is the inspector's ground
    // state — render it on every boot path (slug/demo/wizard/template), else
    // the panel is left on its static HTML placeholder.
    S.renderInspector();
  }).catch((err) => S.bootCatalogFailed(err));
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
