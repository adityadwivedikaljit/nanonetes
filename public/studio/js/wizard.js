// studio/js/wizard.js — the first-run fork: palette → business → features →
// ready-made/blank. Present features only (the honesty rule, in copy).
(() => {
  const S = window.Studio;
  const { state } = S;

  S.THEMES = ["beauty", "interiors", "wellness", "coaching", "bakes", "estates", "atelier", "education", "pets"];
  const THEME_SWATCH = {
    beauty: ["#faf6f1", "#9c5a4c"], interiors: ["#f4f1ea", "#a98d5f"], wellness: ["#f5f7f2", "#4f7a5e"],
    coaching: ["#faf7f0", "#a07d22"], bakes: ["#fbf6ec", "#b4763b"], estates: ["#f7f6f3", "#8c7a54"],
    atelier: ["#fbfaf8", "#7a3b3b"], education: ["#f8f7f2", "#46617a"], pets: ["#f7f5ef", "#5a6b3f"],
  };
  const DOMAIN_IDEAS = ["makeup studio", "interior designer", "nutritionist", "yoga coach", "home baker", "real estate", "fashion label", "tutor", "pet grooming"];
  const FEATURES = ["booking form", "fees table", "faq", "crisis note", "testimonials"];

  S.renderWizardModal = () => {
    const ov = S.$("#wizard-overlay");
    ov.replaceChildren();
    const sheet = S.el("div", { class: "sheet" });
    sheet.append(S.el("h1", {}, "A site, in three choices."));
    sheet.append(S.el("p", { class: "sub" }, "Pick fast and refine after — everything stays editable."));
    const s1 = S.el("div", { class: "step" });
    s1.append(S.el("h3", {}, "1 · The palette"));
    const sw = S.el("div", { class: "swatches" });
    for (const t of S.THEMES) {
      const b = S.el("button", { class: "swatch", "aria-pressed": String(state.wizard.theme === t) });
      const dot = S.el("div", { class: "dot" });
      const pal = THEME_SWATCH[t] ?? ["#ddd", "#333"];
      dot.append(S.el("i", { style: "background:" + pal[0] }));
      dot.append(S.el("i", { style: "background:" + pal[1] }));
      b.append(dot, S.el("div", { class: "nm" }, t));
      b.addEventListener("click", () => { state.wizard.theme = t; state.model.theme = t; S.renderWizardModal(); });
      sw.append(b);
    }
    s1.append(sw);
    const s2 = S.el("div", { class: "step" });
    s2.append(S.el("h3", {}, "2 · The business"));
    const dr = S.el("div", { style: "display:flex;flex-wrap:wrap;gap:8px" });
    for (const c of DOMAIN_IDEAS) {
      const on = state.wizard.domain === c;
      const b = S.el("button", { "aria-pressed": String(on), style: "border:1px solid var(--line);border-radius:6px;padding:5px 10px;font-size:12.5px;color:" + (on ? "var(--accent)" : "var(--ink)") + ";background:var(--panel-2)" }, c);
      b.addEventListener("click", () => { state.wizard.domain = c; S.renderWizardModal(); });
      dr.append(b);
    }
    s2.append(dr);
    const s3 = S.el("div", { class: "step" });
    s3.append(S.el("h3", {}, "3 · Features (we ship these; the list grows)"));
    const fr = S.el("div", { style: "display:flex;flex-wrap:wrap;gap:8px" });
    for (const f of FEATURES) {
      const on = state.wizard.features.includes(f);
      const b = S.el("button", { "aria-pressed": String(on), style: "border:1px solid var(--line);border-radius:6px;padding:5px 10px;font-size:12.5px;color:" + (on ? "var(--accent)" : "var(--soft)") + ";background:var(--panel-2)" }, f);
      b.addEventListener("click", () => {
        state.wizard.features = on ? state.wizard.features.filter((x) => x !== f) : [...state.wizard.features, f];
        S.renderWizardModal();
      });
      fr.append(b);
    }
    s3.append(fr);
    const fork = S.el("div", { class: "step" });
    fork.append(S.el("h3", {}, "4 · The fork"));
    const acts = S.el("div", { class: "wiz-actions" });
    const ready = S.el("div", { class: "opt" });
    ready.append(S.el("b", {}, "Start from a ready-made site"));
    ready.append(S.el("span", {}, "Nine premium builds — pick one and own it."));
    ready.addEventListener("click", () => {
      const t = state.templates.find((x) => x.domain === state.wizard.theme) ?? state.templates[0];
      if (t) { state.model = JSON.parse(JSON.stringify(t.model)); state.model.title = t.name; }
      S.seedWorking();
      S.finishWizard();
    });
    const blank = S.el("div", { class: "opt" });
    blank.append(S.el("b", {}, "Blank canvas"));
    blank.append(S.el("span", {}, "Empty slots — drag citizens in yourself."));
    blank.addEventListener("click", () => {
      state.model.slots = { main: [] };
      S.finishWizard();
    });
    acts.append(ready, blank);
    fork.append(acts);
    sheet.append(s1, s2, s3, fork);
    ov.append(sheet);
    ov.classList.remove("hidden");
  };

  S.finishWizard = () => {
    state.wizard.done = true;
    S.$("#wizard-overlay").classList.add("hidden");
    S.$("#theme-select").value = state.model.theme;
    S.$("#model-name").textContent = state.model.title;
    S.seedWorking();
    S.renderLayers();
    S.scheduleCompose();
  };
})();
