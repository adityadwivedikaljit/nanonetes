// studio/js/wizard.js — the first-run fork: palette → business → features →
// ready-made/blank. Present features only (the honesty rule, in copy).
//
// ISSUE-23 (wizard teeth): the answers now change the outcome. The business
// chip runs S.classifyDomain — a keyword classifier over the nine worlds —
// and the verdict takes the palette (swatches stay overridable). The feature
// chips name the section they select (booking→Contact Form, fees→Price /
// Services List, faq→Text Section, testimonials→Stats) and arrive pre-set to
// the sensible defaults (booking form + testimonials) — a fresh visitor never
// sees an inert chip. Both forks honor every choice: the ready-made build is
// trimmed to the hero + the feature-named sections, the blank canvas starts
// from the same sections instead of an empty page, and S.applyWizardChoices
// seeds the copy — hero kicker/headline/lede/action, the navbar brand (mark,
// name, craft line, nav links riding the surviving sections), contact
// heading/note/cta (the crisis note rewrites the contact note),
// ledger/story/proof headings, the site title and the footer mark — from the
// classified domain.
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

  // ---- ISSUE-23: the teeth ----

  // the domain classifier: business words → one of the nine worlds (null when
  // nothing matches — the palette then keeps whatever the visitor chose)
  const CLASSIFIER = [
    ["beauty", ["makeup", "beauty", "salon", "hair", "skin", "nail", "spa", "brow", "lash"]],
    ["interiors", ["interior", "decor", "architect", "furniture", "curtain"]],
    ["wellness", ["nutrition", "yoga", "diet", "wellness", "fitness", "pilates", "therapist", "therapy", "health"]],
    ["coaching", ["coach", "mentor", "consult", "career", "leadership"]],
    ["bakes", ["bake", "bakery", "cake", "pastry", "dessert", "chocolate", "cookie"]],
    ["estates", ["real estate", "estate", "property", "realtor", "broker", "rent"]],
    ["atelier", ["fashion", "label", "clothing", "apparel", "atelier", "tailor", "boutique", "jewel"]],
    ["education", ["tutor", "tuition", "teach", "education", "academy", "course", "school", "class"]],
    ["pets", ["pet", "dog", "cat", "groom", "vet"]],
  ];
  S.classifyDomain = (business) => {
    const s = String(business ?? "").toLowerCase();
    for (const [dom, keys] of CLASSIFIER) if (keys.some((k) => s.includes(k))) return dom;
    return null;
  };

  // the feature → section contract (the issue's exact mapping; the crisis
  // note is copy-only — it rewrites the contact note instead of a section)
  const FEATURE_SECTION = { "booking form": "contact", "fees table": "ledger", "faq": "story", "testimonials": "proof" };
  const SECTION_LABEL = { contact: "Contact Form", ledger: "Price / Services List", story: "Text Section", proof: "Stats" };
  const SECTION_ORDER = ["contact", "ledger", "story", "proof"];
  const DEFAULT_FEATURES = ["booking form", "testimonials"];
  const CRISIS_LINE = "In crisis? The iCall helpline is free and 24×7 — 9152987821.";
  const FAQ_HEADING = "Questions, answered.";
  const PROOF_HEADING = "What clients say";

  // the domain's seeded copy — the business answer writes the words
  const DOMAIN_COPY = {
    beauty: { kicker: "THE STUDIO", craft: "MAKEUP & SKIN", headline: "Faces worth a second look.", lede: "Makeup, hair and skin — booked by the chair.", action: "Book your chair", contactHeading: "Book a chair", contactNote: "Two lines about the look you want — the reply comes the same day.", ledgerHeading: "What a chair costs" },
    interiors: { kicker: "THE STUDIO", craft: "INTERIORS", headline: "Homes, drawn before they are bought.", lede: "One accountable team, survey to handover.", action: "Plan your rooms", contactHeading: "Plan your rooms", contactNote: "Tell us the rooms and the timeline — we reply with a plan.", ledgerHeading: "What a room takes" },
    wellness: { kicker: "THE PRACTICE", craft: "NUTRITION & CARE", headline: "Care that begins with listening.", lede: "Plans for the body, drawn with you.", action: "Book a consult", contactHeading: "Book a consult", contactNote: "Where you are now, where you want to be — two lines.", ledgerHeading: "Plans and consults" },
    coaching: { kicker: "THE PRACTICE", craft: "COACHING", headline: "Clarity, on a schedule.", lede: "One question at a time, until the path is obvious.", action: "Book a session", contactHeading: "Book a session", contactNote: "What you are weighing — say it in two lines.", ledgerHeading: "Sessions and packages" },
    bakes: { kicker: "THE KITCHEN", craft: "SMALL BATCH", headline: "Baked the morning you collect.", lede: "Small batches, honest butter, no shortcuts.", action: "Order a box", contactHeading: "Order a box", contactNote: "What to bake and for when — we confirm the same day.", ledgerHeading: "The menu, priced" },
    estates: { kicker: "THE DESK", craft: "REAL ESTATE", headline: "Addresses, argued properly.", lede: "Every listing visited before it is shown.", action: "Ask about a listing", contactHeading: "Ask about a listing", contactNote: "The area and the budget — we bring the shortlist.", ledgerHeading: "Fees, plainly" },
    atelier: { kicker: "THE ATELIER", craft: "MADE TO MEASURE", headline: "Cut, sewn, signed.", lede: "Clothes made to a measure, not a trend.", action: "Book a fitting", contactHeading: "Book a fitting", contactNote: "The occasion and the date — we hold the slot.", ledgerHeading: "What a piece takes" },
    education: { kicker: "THE CLASS", craft: "TUITION", headline: "Tuition that meets the child.", lede: "Small batches, weekly notes home.", action: "Book a trial class", contactHeading: "Book a trial class", contactNote: "The class and the subject — we suggest a slot.", ledgerHeading: "Classes and rates" },
    pets: { kicker: "THE SALON", craft: "GROOMING", headline: "Gentle hands, happy coats.", lede: "Grooming without the struggle — by appointment.", action: "Book a groom", contactHeading: "Book a groom", contactNote: "Breed and last groom — we hold a chair.", ledgerHeading: "The grooming menu" },
  };
  // the nav label a feature rides under (the nav reads like a site, not an editor)
  const FEATURE_NAV = { "booking form": "Booking", "fees table": "Fees", "faq": "FAQ", "testimonials": "Reviews" };

  // the sections the features name, in canonical order
  S.featureSections = () =>
    SECTION_ORDER.filter((k) => [...new Set(state.wizard.features.map((f) => FEATURE_SECTION[f]))].includes(k));

  // the copy seed: business + features write the model's words (hero, contact,
  // ledger/story/proof headings, title, footer mark)
  S.applyWizardChoices = (model) => {
    const dom = S.classifyDomain(state.wizard.domain);
    const copy = dom ? DOMAIN_COPY[dom] : null;
    const feats = state.wizard.features;
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    if (state.wizard.domain) model.title = cap(state.wizard.domain) + " · Gurgaon";
    const find = (kind, slot = "main") => (model.slots?.[slot] ?? []).find((s) => s.kind === kind);
    const nav = find("navbar", "header");
    if (nav && state.wizard.domain) {
      const words = state.wizard.domain.split(/\s+/).filter(Boolean);
      const p = nav.props ?? (nav.props = {});
      p.mark = words.map((w) => w.charAt(0).toUpperCase()).slice(0, 2).join("");
      p.name = cap(state.wizard.domain);
      p.craftUpper = copy ? copy.craft : "";
      p.links = feats
        .filter((f) => FEATURE_SECTION[f])
        .map((f) => ({ label: FEATURE_NAV[f], href: "#" + FEATURE_SECTION[f] }));
    }
    const hero = find("hero");
    if (copy && hero) {
      const p = hero.props ?? (hero.props = {});
      p.kicker = copy.kicker; p.headline = copy.headline; p.lede = copy.lede;
      p.actions = [{ cls: "btn primary", href: "#contact", label: copy.action }];
    }
    const ledger = find("ledger");
    if (copy && ledger) ledger.props.heading = copy.ledgerHeading;
    const story = find("story");
    if (story && feats.includes("faq")) story.props.heading = FAQ_HEADING;
    const proof = find("proof");
    if (proof && feats.includes("testimonials")) proof.props.heading = PROOF_HEADING;
    const contact = find("contact");
    if (copy && contact) {
      contact.props.heading = copy.contactHeading;
      contact.props.note = feats.includes("crisis note") ? CRISIS_LINE : copy.contactNote;
      contact.props.cta = copy.action;
    }
    const footer = find("footer", "footer");
    if (footer) footer.props.mark = model.title;
  };

  // the ready-made trim: hero + the feature-named sections ride; the rest goes
  S.trimWizardModel = (model) => {
    const cur = model.slots?.main ?? [];
    const wanted = ["hero", ...S.featureSections()];
    model.slots.main = wanted.flatMap((k) => cur.filter((s) => s.kind === k));
  };

  // a blank-fork section: cloned fresh defaults out of the template shelf
  const blankSection = (kind) => {
    for (const t of state.templates) {
      const slots = t.model?.slots ?? {};
      const hit = (slots.main ?? []).find((s) => s.kind === kind)
        ?? (slots.header ?? []).find((s) => s.kind === kind)
        ?? (slots.footer ?? []).find((s) => s.kind === kind);
      if (hit) return JSON.parse(JSON.stringify(hit));
    }
    return null;
  };

  // ---- the wizard ----

  S.renderWizardModal = () => {
    // the sensible defaults: pre-selected once per visit — the spec line the
    // issue quoted; a visitor who un-checks everything is not re-defaulted
    if (!S.wizardDefaulted) { state.wizard.features = [...DEFAULT_FEATURES]; S.wizardDefaulted = true; }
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
    s2.append(S.el("h3", {}, "2 · The business — the classifier sets the palette and seeds the copy"));
    const dr = S.el("div", { style: "display:flex;flex-wrap:wrap;gap:8px" });
    for (const c of DOMAIN_IDEAS) {
      const on = state.wizard.domain === c;
      const b = S.el("button", { class: "wiz-chip", "aria-pressed": String(on) });
      b.append(S.el("span", {}, c));
      const dom = S.classifyDomain(c);
      if (dom) b.append(S.el("span", { class: "to" }, "· " + dom));
      b.addEventListener("click", () => {
        state.wizard.domain = c;
        const verdict = S.classifyDomain(c);
        if (verdict) { state.wizard.theme = verdict; state.model.theme = verdict; }
        S.renderWizardModal();
      });
      dr.append(b);
    }
    s2.append(dr);
    const s3 = S.el("div", { class: "step" });
    s3.append(S.el("h3", {}, "3 · Features (we ship these; the list grows)"));
    const fr = S.el("div", { style: "display:flex;flex-wrap:wrap;gap:8px" });
    for (const f of FEATURES) {
      const on = state.wizard.features.includes(f);
      const b = S.el("button", { class: "wiz-chip", "aria-pressed": String(on) });
      b.append(S.el("span", {}, f));
      const sec = FEATURE_SECTION[f];
      if (sec) b.append(S.el("span", { class: "to" }, "→ " + SECTION_LABEL[sec]));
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
    ready.append(S.el("span", {}, "Nine premium builds — trimmed to your features, seeded with your copy."));
    ready.addEventListener("click", () => {
      const dom = S.classifyDomain(state.wizard.domain);
      const t = state.templates.find((x) => x.domain === (dom ?? state.wizard.theme)) ?? state.templates[0];
      if (t) state.model = JSON.parse(JSON.stringify(t.model));
      state.model.theme = state.wizard.theme;
      S.trimWizardModel(state.model);
      S.applyWizardChoices(state.model);
      S.finishWizard();
    });
    const blank = S.el("div", { class: "opt" });
    blank.append(S.el("b", {}, "Blank canvas"));
    blank.append(S.el("span", {}, "Starts from your features — hero, navbar, footer and the sections you chose."));
    blank.addEventListener("click", () => {
      state.model = {
        title: "Untitled", theme: state.wizard.theme, layout: "single",
        slots: {
          header: [blankSection("navbar")].filter(Boolean),
          main: [blankSection("hero"), ...S.featureSections().map(blankSection)].filter(Boolean),
          footer: [blankSection("footer")].filter(Boolean),
        },
      };
      S.applyWizardChoices(state.model);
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
