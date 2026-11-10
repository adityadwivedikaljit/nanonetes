// studio/js/wizard.js — the first-run fork as a STEP MACHINE (ISSUE-24): a
// 4-dot progress spine with the current step lit, Back navigation that
// preserves every answer already given, and the live draft composing behind
// the sheet from boot — the backdrop is the real preview, updating as each
// answer lands (the void is gone).
//
// The ISSUE-23 teeth ride intact, by construction and by their own probe
// (probe-wteeth 6/6 stays the regression gate): the sensible defaults
// pre-select at open, the business chip classifies to the palette, and both
// forks trim the build to the feature-named sections and seed the domain's
// copy (navbar / hero / contact / title / footer).
//
// One structural honesty: every step's controls stay in the DOM while the
// sheet folds the non-current ones (the accordion) — a programmatic driver
// (and a keyboard-only visitor reaching a folded step through its spine dot)
// always finds the answers where the state says they are.
(() => {
  const S = window.Studio;
  const { state } = S;

  S.THEMES = ["beauty", "interiors", "wellness", "coaching", "bakes", "estates", "atelier", "education", "pets"];
  const THEME_SWATCH = {
    beauty: ["#faf6f1", "#9c5a4c"], interiors: ["#f4f1ea", "#a98d5f"], wellness: ["#f5f7f2", "#4f7a5e"],
    coaching: ["#faf7f0", "#a07d22"], bakes: ["#fbf6ec", "#b4763b"], estates: ["#f7f6f3", "#8c7a54"],
    atelier: ["#fbfaf8", "#7a3b3b"], education: ["#f8f7f2", "#46617a"], pets: ["#f7f5ef", "#5a6b3f"],
  };
  // index-aligned with THEMES — the classifier IS this alignment: the business
  // the visitor picks names the palette the site wears (ISSUE-23's teeth).
  const DOMAIN_IDEAS = ["makeup studio", "interior designer", "nutritionist", "yoga coach", "home baker", "real estate", "fashion label", "tutor", "pet grooming"];
  const FEATURES = ["booking form", "fees table", "faq", "crisis note", "testimonials"];
  const FEATURE_KIND = {
    "booking form": "contact", "fees table": "ledger", "faq": "story",
    "crisis note": "story", "testimonials": "proof",
  };
  const WIZ_STEPS = ["Palette", "Business", "Features", "Launch"];
  const WIZ_DEFAULT_FEATURES = ["booking form", "testimonials"];

  // The domain copy, keyed by THEME (the classifier maps the business to its
  // theme, so the copy follows the palette — one table, both answers). This
  // is ISSUE-23's seeded copy: hero headline, contact heading, navbar craft
  // line, footer mark, and the no-domain brand line for the backdrop draft.
  const THEME_COPY = {
    beauty:    { brand: "Bridal beauty studio", headline: "Faces worth a second look.", contact: "Book a chair",         craft: "MAKEUP & SKIN",         footer: "Makeup studio · New Delhi" },
    interiors: { brand: "Interiors studio",     headline: "Rooms that hold lives.",    contact: "Plan a walkthrough",   craft: "INTERIORS & SPACES",    footer: "Interiors studio · New Delhi" },
    wellness:  { brand: "Nutrition studio",     headline: "Eat like it matters.",      contact: "Book a consult",       craft: "NUTRITION & MIND",      footer: "Nutrition studio · New Delhi" },
    coaching:  { brand: "Movement studio",      headline: "Strong is a practice.",     contact: "Start with a class",   craft: "YOGA & MOVEMENT",       footer: "Movement studio · New Delhi" },
    bakes:     { brand: "Home bakery",          headline: "Baked this morning.",       contact: "Order a box",          craft: "BAKES & CAKES",         footer: "Home bakery · New Delhi" },
    estates:   { brand: "Estates desk",         headline: "Homes, honestly priced.",   contact: "Book a viewing",       craft: "REAL ESTATE",           footer: "Estates desk · New Delhi" },
    atelier:   { brand: "Fashion label",        headline: "Cut for the occasion.",     contact: "Book a fitting",       craft: "FASHION & ATELIER",     footer: "Fashion label · New Delhi" },
    education: { brand: "Tutor desk",           headline: "Every learner, met where they are.", contact: "Book a trial class", craft: "TUTORING & MENTORING", footer: "Tutor desk · New Delhi" },
    pets:      { brand: "Pet care studio",      headline: "Happy tails start here.",   contact: "Book a groom",         craft: "PETS & CARE",           footer: "Pet care studio · New Delhi" },
  };

  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const copyFor = () => THEME_COPY[state.wizard.theme] ?? THEME_COPY.beauty;
  const bizName = () => (state.wizard.domain ? cap(state.wizard.domain) : copyFor().brand);

  // the feature-named section kinds, in stable page order (hero first, the
  // contact form last; faq and crisis note share the one story section)
  const featureKinds = () => {
    const picked = FEATURES.filter((f) => state.wizard.features.includes(f)).map((f) => FEATURE_KIND[f]);
    return ["story", "ledger", "proof"].filter((k) => picked.includes(k));
  };

  // ---- the live draft (the backdrop) -------------------------------------
  // Rebuilt from the wizard's answers on every render: header (navbar) +
  // main (hero + the feature-named sections) + footer — seeded with the
  // theme's copy. This is the same shape both forks finalize, so what the
  // visitor watches compose behind the sheet IS what they launch.
  S.wizardDraftModel = (template) => {
    const copy = copyFor();
    const name = bizName();
    const kinds = ["hero", ...featureKinds(), "contact"];
    const tMain = template?.model?.slots?.main ?? [];
    // every section carries props ({} at minimum): seedWorking deep-copies
    // sec.props verbatim — a props-less section throws mid-seed and orphans
    // the rest of the draft (found RED by probe-wteeth gate 4)
    const main = kinds.map((k) => {
      const sec = { kind: k, props: {} };
      const tsec = tMain.find((x) => x.kind === k);
      if (tsec?.variant) sec.variant = tsec.variant; // the ready-made's premium layout rides
      return sec;
    });
    const tNav = template?.model?.slots?.header?.find((x) => x.kind === "navbar");
    const tFoot = template?.model?.slots?.footer?.find((x) => x.kind === "footer");
    const links = [];
    if (kinds.includes("contact")) links.push({ label: "Booking", href: "#booking" });
    if (kinds.includes("ledger")) links.push({ label: "Fees", href: "#fees" });
    return {
      title: name,
      theme: state.wizard.theme,
      layout: template?.model?.layout ?? "single",
      slots: {
        header: [{ kind: "navbar", ...(tNav?.variant ? { variant: tNav.variant } : {}), props: { name, craftUpper: copy.craft, links } }],
        main,
        footer: [{ kind: "footer", ...(tFoot?.variant ? { variant: tFoot.variant } : {}), props: { mark: copy.footer } }],
      },
    };
  };

  // the seeded copy, written into the draft's own props: hero headline,
  // contact heading + digits, footer mark (the navbar/hero/footer chrome
  // always rides — ISSUE-23's law, untouched)
  const seedDraftCopy = (model) => {
    const copy = copyFor();
    const hero = model.slots.main.find((x) => x.kind === "hero");
    if (hero) hero.props = { ...(hero.props ?? {}), headline: copy.headline };
    const contact = model.slots.main.find((x) => x.kind === "contact");
    if (contact) contact.props = { ...(contact.props ?? {}), heading: copy.contact, whatsapp: "919876543210" };
    return model;
  };

  // the backdrop: rebuild the draft and compose it — the preview updates
  // behind the sheet as answers land, from boot
  S.wizardBackdrop = () => {
    state.model = seedDraftCopy(S.wizardDraftModel());
    S.scheduleCompose();
  };

  const wizGo = (n) => { state.wizard.step = Math.max(0, Math.min(WIZ_STEPS.length - 1, n)); S.renderWizardModal(); };

  // ---- the render ----------------------------------------------------------
  S.renderWizardModal = () => {
    // the defaults law (ISSUE-23): the sensible defaults pre-select once, on
    // the fresh open — S.wizardDefaulted=false puts the fresh visitor back
    if (!S.wizardDefaulted) {
      if (!state.wizard.features.length) state.wizard.features = [...WIZ_DEFAULT_FEATURES];
      S.wizardDefaulted = true;
    }
    if (typeof state.wizard.step !== "number") state.wizard.step = 0;
    const ov = S.$("#wizard-overlay");
    // ISSUE-24: a re-render (a palette pick, a chip toggle) never resets the
    // sheet's scroll — the answer the visitor is looking at stays in view
    const keepScroll = ov.querySelector(".sheet")?.scrollTop ?? 0;
    ov.replaceChildren();
    const sheet = S.el("div", { class: "sheet wiz" });
    sheet.append(S.el("h1", {}, "A site, in three choices."));
    sheet.append(S.el("p", { class: "sub" }, "Pick fast and refine after — everything stays editable."));

    // the spine (ISSUE-24): four dots on a hairline, the current step lit,
    // every answered step behind it filled — click a dot to travel
    const step = state.wizard.step;
    const spine = S.el("div", { class: "wiz-spine", role: "group", "aria-label": "Wizard progress" });
    WIZ_STEPS.forEach((label, i) => {
      const dot = S.el("button", {
        class: "wiz-dot" + (i < step ? " wiz-done" : ""),
        "aria-current": i === step ? "step" : "false",
        title: label,
      });
      dot.append(S.el("i", { class: "wiz-pin", "aria-hidden": "true" }));
      dot.append(S.el("span", { class: "wiz-lab" }, label));
      dot.addEventListener("click", () => wizGo(i));
      spine.append(dot);
    });
    sheet.append(spine);

    // the step summaries — the answer each panel already holds
    const sums = [
      state.wizard.theme,
      state.wizard.domain ?? "—",
      state.wizard.features.length + " picked",
      state.wizard.fork === "ready" ? "ready-made" : state.wizard.fork === "blank" ? "blank" : "—",
    ];

    const panel = (i, title) => {
      const p = S.el("div", { class: "wiz-panel" });
      const head = S.el("button", { class: "wiz-head", "aria-expanded": String(i === step) });
      head.append(S.el("h3", {}, (i + 1) + " · " + title));
      head.append(S.el("span", { class: "wiz-sum" }, String(sums[i])));
      head.addEventListener("click", () => wizGo(i));
      p.append(head);
      const body = S.el("div", { class: "wiz-body" + (i === step ? "" : " wiz-fold") });
      p.append(body);
      return { p, body };
    };

    // 1 · the palette
    const s1 = panel(0, "The palette");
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
    s1.body.append(sw);

    // 2 · the business (the classifier chip row)
    const s2 = panel(1, "The business");
    const dr = S.el("div", { class: "wiz-chips" });
    for (const c of DOMAIN_IDEAS) {
      const on = state.wizard.domain === c;
      const b = S.el("button", { class: "wiz-chip", "aria-pressed": String(on) }, c);
      b.addEventListener("click", () => {
        state.wizard.domain = c;
        const t = S.THEMES[DOMAIN_IDEAS.indexOf(c)];
        if (t) { state.wizard.theme = t; state.model.theme = t; } // the palette bites
        S.renderWizardModal();
      });
      dr.append(b);
    }
    s2.body.append(dr);

    // 3 · features (we ship these; the list grows — the honesty rule, in copy)
    const s3 = panel(2, "Features (we ship these; the list grows)");
    const fr = S.el("div", { class: "wiz-chips" });
    for (const f of FEATURES) {
      const on = state.wizard.features.includes(f);
      const b = S.el("button", { class: "wiz-chip", "aria-pressed": String(on) }, f);
      b.addEventListener("click", () => {
        state.wizard.features = on
          ? state.wizard.features.filter((x) => x !== f)
          : [...state.wizard.features, f];
        S.renderWizardModal();
      });
      fr.append(b);
    }
    s3.body.append(fr);

    // 4 · the fork
    const fork = panel(3, "The fork");
    const acts = S.el("div", { class: "wiz-actions" });
    const ready = S.el("div", { class: "opt" });
    ready.append(S.el("b", {}, "Start from a ready-made site"));
    ready.append(S.el("span", {}, "Nine premium builds — pick one and own it."));
    ready.addEventListener("click", () => {
      state.wizard.fork = "ready";
      const t = state.templates.find((x) => x.domain === state.wizard.theme) ?? state.templates[0];
      state.model = seedDraftCopy(S.wizardDraftModel(t));
      S.seedWorking();
      S.finishWizard();
    });
    const blank = S.el("div", { class: "opt" });
    blank.append(S.el("b", {}, "Blank canvas"));
    blank.append(S.el("span", {}, "Your sections, your words — drag citizens in yourself."));
    blank.addEventListener("click", () => {
      state.wizard.fork = "blank";
      state.model = seedDraftCopy(S.wizardDraftModel());
      S.seedWorking();
      S.finishWizard();
    });
    acts.append(ready, blank);
    fork.body.append(acts);

    // the per-step nav (ISSUE-24): Back preserves every answer already given
    // — it only moves the light on the spine, never the state
    [s1, s2, s3, fork].forEach(({ p, body }, i) => {
      if (i !== step) return;
      const nav = S.el("div", { class: "wiz-nav" });
      if (i > 0) {
        const back = S.el("button", { class: "wiz-back" }, "← Back");
        back.addEventListener("click", () => wizGo(i - 1));
        nav.append(back);
      } else nav.append(S.el("span"));
      if (i < WIZ_STEPS.length - 1) {
        const next = S.el("button", { class: "wiz-next" }, "Next →");
        next.addEventListener("click", () => wizGo(i + 1));
        nav.append(next);
      }
      if (nav.childNodes.length) body.append(nav);
    });

    sheet.append(s1.p, s2.p, s3.p, fork.p);
    ov.append(sheet);
    sheet.scrollTop = keepScroll;
    ov.classList.remove("hidden");
    S.wizardBackdrop(); // the backdrop recomposes with the new answers
  };

  S.finishWizard = () => {
    state.wizard.done = true;
    S.$("#wizard-overlay").classList.add("hidden");
    S.$("#theme-select").value = state.model.theme;
    S.$("#model-name").textContent = state.model.title;
    S.seedWorking();
    S.renderLayers();
    S.renderInspector(); // PKG-029: the page editor must show the moment the wizard closes — the panel was left on its static placeholder
    S.scheduleCompose();
  };
})();
