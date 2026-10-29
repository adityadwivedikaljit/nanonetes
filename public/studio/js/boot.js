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
      S.$("#canvas-frame").className = "canvas-frame" + (b.dataset.w === "100%" ? "" : " " + (b.dataset.w === "768px" ? "tablet" : "mobile"));
    });
  }
  S.$("#tab-add-btn").addEventListener("click", () => setTab("add"));
  S.$("#tab-layers-btn").addEventListener("click", () => setTab("layers"));
  function setTab(t) {
    S.$("#tab-add-btn").setAttribute("aria-pressed", String(t === "add"));
    S.$("#tab-layers-btn").setAttribute("aria-pressed", String(t === "layers"));
    S.$("#tab-add").classList.toggle("hidden", t !== "add");
    S.$("#tab-layers").classList.toggle("hidden", t !== "layers");
    if (t === "layers") S.renderLayers();
  }
  S.$("#btn-save").addEventListener("click", S.saveSlug);
  S.$("#revert-all").addEventListener("click", () => { state.working = {}; S.seedWorking(); S.renderInspector(); S.scheduleCompose(); S.flash("reverted to defaults"); });
  // PKG-031: the unload guard — a dirty studio asks before the tab dies.
  // Chrome shows the real dialog only with user activation; the behavior the
  // package owns (preventDefault iff dirty) is what the probe pins with a
  // synthetic cancelable beforeunload.
  addEventListener("beforeunload", (e) => {
    if (S.isDirty()) { e.preventDefault(); e.returnValue = ""; }
  });

  const wantsWizard = !new URLSearchParams(location.search).get("slug");
  Promise.all([S.api.citizens(), S.api.templates()]).then(async ([citizens, templates]) => {
    state.citizens = citizens;
    state.templates = templates;
    S.renderLibrary();
    S.renderLayers();
    const boot = new URLSearchParams(location.search).get("slug");
    const demo = new URLSearchParams(location.search).get("demo");
    if (boot) {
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
  });
  // S round 2: the two dead helpers (thumbHtmlFor/thumbHtml2) from the old
  // monolith were deleted here — void-kept placeholders, never called.
})();
