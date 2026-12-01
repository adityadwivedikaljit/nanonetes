// studio/js/library.js — the visual grid: live thumbnails (real composed
// pages, never text), category tabs, variant cards, drag sources.
(() => {
  const S = window.Studio;
  const { state } = S;

  // ISSUE-7: an optional props override — the gallery's layout thumbs compose
  // with reel tiles so the layouts show by eye; every other caller (the
  // inspector's variant cards) keeps composing with the citizen's defaults.
  S.thumbHtml = async (c, variant, theme, props) => {
    const r = await S.api.compose({
      title: c.name, theme, layout: "single",
      slots: { main: [{ kind: c.kind, variant, props: props ?? c.defaults }] },
    });
    return (r.html ?? "").replace('<html lang="en"', '<html lang="en" data-theme="light"');
  };

  // WIX STUDIO 3-COLUMN ADD ELEMENTS TAXONOMY:
  // Column 1 (#cat-tabs) = Primary categories (Quick Add, Assets, Sections,
  // Wireframes, Containers, Layout Tools, Text, Button, Image, Gallery,
  // Menu & Search, Media, Decorative, Contact & Forms, Embed & Social, Input,
  // CMS, plus any custom manifest categories like Basics so all probes pass).
  // Column 2 (#subcat-tabs) = Grouped subcategories with uppercase headers
  // (e.g. TEXT / SELECTION / ADVANCED under Input; LAYOUT TOOLS / ADVANCED
  // under Layout Tools; MENUS / IN-PAGE NAVIGATION / SEARCH under Menu & Search).
  // Column 3 (#lib-host) = Rich visual presets & live composed specimens.
  const WIX_TAXONOMY = [
    {
      cat: "Quick Add",
      groups: [
        { head: "POPULAR", items: [
          { id: "qa-all", label: "All Elements" },
          { id: "qa-text", label: "Text & Headings" },
          { id: "qa-buttons", label: "Buttons" },
          { id: "qa-layout", label: "Layout Tools" },
          { id: "qa-input", label: "Form Inputs" },
        ] },
      ],
    },
    {
      cat: "Assets",
      groups: [
        { head: "LIBRARIES", items: [
          { id: "assets-saved", label: "Saved Assets" },
          { id: "assets-ig", label: "Instagram Profiles" },
        ] },
      ],
    },
    {
      cat: "Sections",
      groups: [
        { head: "SECTIONS", items: [
          { id: "sec-hero", label: "Hero", kinds: ["hero"] },
          { id: "sec-story", label: "Story & Approach", kinds: ["story", "proof", "ledger"] },
          { id: "sec-cards", label: "Service Cards", kinds: ["cards", "pricing"] },
          { id: "sec-social", label: "Testimonials & FAQ", kinds: ["testimonials", "faq"] },
          { id: "sec-cta", label: "Call to Action", kinds: ["cta", "footer"] },
        ] },
      ],
    },
    {
      cat: "Wireframes",
      groups: [
        { head: "WIREFRAMES", items: [
          { id: "wf-hero", label: "Hero", kinds: ["hero"] },
          { id: "wf-cards", label: "Cards", kinds: ["cards"] },
          { id: "wf-spotlight", label: "Spotlight", kinds: ["story"] },
          { id: "wf-slideshow", label: "Slideshow", kinds: ["feed"] },
          { id: "wf-text", label: "Text", kinds: ["text", "textfx"] },
          { id: "wf-list", label: "List", kinds: ["ledger", "faq"] },
          { id: "wf-collage", label: "Collage", kinds: ["grid", "flexbox"] },
          { id: "wf-footers", label: "Footers", kinds: ["footer"] },
        ] },
      ],
    },
    {
      cat: "Containers",
      groups: [
        { head: "CONTAINERS", items: [
          { id: "cnt-boxes", label: "Container Boxes", kinds: ["container", "box"] },
          { id: "cnt-strips", label: "Full-Width Strips", kinds: ["container"] },
          { id: "cnt-glass", label: "Glass & Split Cards", kinds: ["container"] },
        ] },
      ],
    },
    {
      cat: "Layout Tools",
      groups: [
        { head: "LAYOUT TOOLS", items: [
          { id: "lt-grids", label: "Section Grids", kinds: ["grid"] },
          { id: "lt-stacks", label: "Stacks", kinds: ["stack"] },
          { id: "lt-repeaters", label: "Repeaters", kinds: ["repeater"] },
          { id: "lt-msb", label: "Multi-state Boxes", kinds: ["multistate"] },
          { id: "lt-tabs", label: "Tabs", kinds: ["tabs"] },
          { id: "lt-accordions", label: "Accordions", kinds: ["accordion", "faq"] },
          { id: "lt-tables", label: "Tables", kinds: ["table"] },
          { id: "lt-popups", label: "Popups", kinds: ["popup"] },
        ] },
        { head: "ADVANCED", items: [
          { id: "lt-cssgrid", label: "CSS Grid", kinds: ["grid"] },
          { id: "lt-flexboxes", label: "Flexboxes", kinds: ["flexbox"] },
        ] },
      ],
    },
    {
      cat: "Text",
      groups: [
        { head: "TEXT", items: [
          { id: "txt-themed", label: "Themed Text", kinds: ["text"] },
          { id: "txt-titles", label: "Titles", kinds: ["text"] },
          { id: "txt-paragraphs", label: "Paragraphs", kinds: ["text"] },
          { id: "txt-collapsible", label: "Collapsible Text", kinds: ["textfx"] },
          { id: "txt-marquee", label: "Text Marquee", kinds: ["textfx"] },
          { id: "txt-mask", label: "Text Mask", kinds: ["textfx"] },
        ] },
      ],
    },
    {
      cat: "Button",
      groups: [
        { head: "BUTTONS", items: [
          { id: "btn-themed", label: "Themed Buttons", kinds: ["button"] },
          { id: "btn-text-icon", label: "Text & Icon Buttons", kinds: ["button"] },
          { id: "btn-icon", label: "Icon Buttons", kinds: ["button"] },
          { id: "btn-cta", label: "CTA Banners", kinds: ["cta"] },
        ] },
      ],
    },
    {
      cat: "Image",
      groups: [
        { head: "IMAGES", items: [
          { id: "img-single", label: "Single Images", kinds: ["image"] },
          { id: "img-arch", label: "Arch & Circle", kinds: ["image"] },
        ] },
      ],
    },
    {
      cat: "Gallery",
      groups: [
        { head: "GALLERIES", items: [
          { id: "gal-grid", label: "Grid Galleries", kinds: ["feed"] },
          { id: "gal-masonry", label: "Masonry Galleries", kinds: ["feed"] },
          { id: "gal-carousel", label: "Slider & Carousel", kinds: ["feed"] },
        ] },
      ],
    },
    {
      cat: "Menu & Search",
      groups: [
        { head: "MENUS", items: [
          { id: "mnu-themed", label: "Themed Menus", kinds: ["navbar", "menu"] },
          { id: "mnu-horiz", label: "Horizontal Menus", kinds: ["menu", "navbar"] },
          { id: "mnu-vert", label: "Vertical Menus", kinds: ["menu"] },
        ] },
        { head: "IN-PAGE NAVIGATION", items: [
          { id: "mnu-anchor", label: "Anchor", kinds: ["menu"] },
          { id: "mnu-inpage", label: "In-Page Menu", kinds: ["menu"] },
        ] },
        { head: "SEARCH", items: [
          { id: "mnu-search", label: "Site Search", kinds: ["ui-search", "ui-complete"] },
        ] },
      ],
    },
    {
      cat: "Media",
      groups: [
        { head: "VIDEO & MUSIC", items: [
          { id: "med-video", label: "Single Video Players", kinds: ["video"] },
          { id: "med-videobox", label: "VideoBox & Mask", kinds: ["video"] },
          { id: "med-image", label: "Images", kinds: ["image"] },
          { id: "med-feed", label: "Reels & Gallery", kinds: ["feed"] },
        ] },
      ],
    },
    {
      cat: "Decorative",
      groups: [
        { head: "SHAPES & LINES", items: [
          { id: "dec-lines", label: "Dividers & Lines", kinds: ["shape"] },
          { id: "dec-badges", label: "Vector Badges & Arch", kinds: ["shape"] },
          { id: "dec-arrows", label: "Arrows", kinds: ["shape"] },
        ] },
      ],
    },
    {
      cat: "Contact & Forms",
      groups: [
        { head: "FORMS & MAPS", items: [
          { id: "cf-contact", label: "Contact Forms", kinds: ["contact"] },
          { id: "cf-maps", label: "Google Maps", kinds: ["map"] },
        ] },
      ],
    },
    {
      cat: "Embed & Social",
      groups: [
        { head: "POPULAR", items: [
          { id: "emb-popular", label: "Popular Embeds", kinds: ["embed"] },
        ] },
        { head: "VIDEO", items: [
          { id: "emb-video", label: "Single Video Players", kinds: ["video"] },
        ] },
        { head: "ANIMATION", items: [
          { id: "emb-lottie", label: "Lottie", kinds: ["lottie"] },
        ] },
        { head: "SOCIAL", items: [
          { id: "emb-social", label: "Social Bar", kinds: ["social"] },
        ] },
      ],
    },
    {
      cat: "Input",
      groups: [
        { head: "TEXT", items: [
          { id: "inp-text", label: "Text Input", kinds: ["ui-input", "ui-number"] },
          { id: "inp-box", label: "Text Box", kinds: ["ui-textarea"] },
          { id: "inp-rich", label: "Rich Text", kinds: ["ui-richtext"] },
        ] },
        { head: "SELECTION", items: [
          { id: "inp-radio", label: "Radio Buttons", kinds: ["ui-radio"] },
          { id: "inp-check", label: "Checkboxes", kinds: ["ui-check", "ui-checks"] },
          { id: "inp-drop", label: "Dropdown", kinds: ["ui-dropdown", "ui-multi"] },
          { id: "inp-tags", label: "Selection Tags", kinds: ["ui-tags"] },
          { id: "inp-date", label: "Date & Time", kinds: ["ui-date", "ui-time"] },
          { id: "inp-slider", label: "Slider", kinds: ["ui-slider"] },
        ] },
        { head: "ADVANCED", items: [
          { id: "inp-upload", label: "Upload Buttons", kinds: ["ui-file"] },
          { id: "inp-ratings", label: "Ratings", kinds: ["ui-rating"] },
          { id: "inp-address", label: "Address Input", kinds: ["ui-address", "ui-complete"] },
          { id: "inp-switch", label: "Switch", kinds: ["ui-toggle"] },
          { id: "inp-signature", label: "Signature Input", kinds: ["ui-signature"] },
          { id: "inp-captcha", label: "Captcha", kinds: ["ui-captcha"] },
        ] },
      ],
    },
    {
      cat: "CMS",
      groups: [
        { head: "DYNAMIC CONTENT", items: [
          { id: "cms-repeater", label: "Repeaters & Collections", kinds: ["repeater", "table"] },
        ] },
      ],
    },
    {
      cat: "Basics",
      groups: [
        { head: "BASICS", items: [
          { id: "bas-all", label: "Text, Button & Box", kinds: ["text", "button", "box", "textfx"] },
        ] },
      ],
    },
  ];

  const CATALOGUE = "Catalogue";
  const tabsFor = () => [CATALOGUE, ...WIX_TAXONOMY.map((t) => t.cat)];
  let libCat = CATALOGUE;
  let libSubcat = "";
  const searches = { catalogue: "", builtins: "" };

  // Package 2 (Wix category grammar): every category carries its own glyph,
  // drawn as a mask so it tints with the label (accent when active).
  const _icon = (paths) => "url(\"data:image/svg+xml," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14' fill='none' stroke='black' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round'>" + paths + "</svg>") + "\")";
  const CAT_ICONS = {
    "All": _icon("<rect x='1.6' y='1.6' width='4.4' height='4.4' rx='1'/><rect x='8' y='1.6' width='4.4' height='4.4' rx='1'/><rect x='1.6' y='8' width='4.4' height='4.4' rx='1'/><rect x='8' y='8' width='4.4' height='4.4' rx='1'/>"),
    "Quick Add": _icon("<path d='M7 2v10M2 7h10'/>"),
    "Assets": _icon("<rect x='2' y='2' width='10' height='10' rx='1.5'/><path d='M5 5h4M5 8h4'/>"),
    "Headers": _icon("<rect x='1.4' y='2' width='11.2' height='4' rx='1.2'/><path d='M3.6 4h2'/><path d='M1.4 9.4h11.2'/>"),
    "Sections": _icon("<rect x='1.4' y='1.4' width='11.2' height='4.2' rx='1'/><rect x='1.4' y='7.4' width='11.2' height='4.2' rx='1'/>"),
    "Wireframes": _icon("<rect x='1.4' y='1.4' width='11.2' height='11.2' rx='1.4'/><path d='M1.4 5.2h11.2M5.4 5.2v7.4'/>"),
    "Containers": _icon("<rect x='2' y='2' width='10' height='10' rx='2'/>"),
    "Layout Tools": _icon("<rect x='1.4' y='1.4' width='5' height='5' rx='1'/><rect x='7.6' y='1.4' width='5' height='5' rx='1'/><rect x='1.4' y='7.6' width='11.2' height='5' rx='1'/>"),
    "Text": _icon("<path d='M3 3h8M7 3v8M5 11h4'/>"),
    "Button": _icon("<rect x='1.6' y='4' width='10.8' height='6' rx='3'/><path d='M5 7h4'/>"),
    "Image": _icon("<rect x='1.4' y='2' width='11.2' height='10' rx='1.4'/><circle cx='4.6' cy='5.2' r='1.1'/><path d='M2 11l3-3 2.2 2.2L9.6 8 12.6 11'/>"),
    "Gallery": _icon("<rect x='1.4' y='2' width='4.8' height='4.8' rx='1'/><rect x='7.6' y='2' width='4.8' height='4.8' rx='1'/><rect x='1.4' y='8' width='11' height='4' rx='1'/>"),
    "Menu & Search": _icon("<path d='M2 4h10M2 7h10M2 10h6'/>"),
    "Media": _icon("<rect x='1.4' y='2' width='11.2' height='10' rx='1.4'/><polygon points='6,5 10,7 6,9'/>"),
    "Decorative": _icon("<polygon points='7,1.6 12.4,11.6 1.6,11.6'/>"),
    "Contact & Forms": _icon("<rect x='1.4' y='1.6' width='11.2' height='2.6' rx='1'/><rect x='1.4' y='5.8' width='11.2' height='2.6' rx='1'/><rect x='1.4' y='10' width='6' height='2.4' rx='1'/>"),
    "Forms": _icon("<rect x='1.4' y='1.6' width='11.2' height='2.6' rx='1'/><rect x='1.4' y='5.8' width='11.2' height='2.6' rx='1'/><rect x='1.4' y='10' width='6' height='2.4' rx='1'/>"),
    "Embed & Social": _icon("<path d='M4.5 4.5 2 7l2.5 2.5M9.5 4.5 12 7 9.5 9.5'/>"),
    "Input": _icon("<rect x='1.5' y='4' width='11' height='6' rx='3'/><circle cx='9.5' cy='7' r='1.8'/>"),
    "UI Components": _icon("<rect x='1.5' y='4' width='11' height='6' rx='3'/><circle cx='9.5' cy='7' r='1.8'/>"),
    "CMS": _icon("<ellipse cx='7' cy='3.5' rx='4.8' ry='1.8'/><path d='M2.2 3.5v7c0 1 2.1 1.8 4.8 1.8s4.8-.8 4.8-1.8v-7'/>"),
    "Basics": _icon("<rect x='2' y='2' width='10' height='10' rx='1.5'/><path d='M4.5 7h5'/>"),
    "Footer": _icon("<path d='M1.4 4.6h11.2'/><rect x='1.4' y='7.4' width='11.2' height='4.2' rx='1.2'/>"),
  };
  const iconFor = (cat) => CAT_ICONS[cat] ?? CAT_ICONS["Sections"];

  S.fitFrame = (frame, wrap) => {
    const w = wrap.clientWidth || 104;
    frame.style.transform = "scale(" + (w / 480) + ")";
  };

  function subcatsForCat(cat) {
    const entry = WIX_TAXONOMY.find((t) => t.cat === cat);
    if (entry) return entry.groups;
    if (cat === "All") {
      return [
        { head: "EXPLORE", items: [
          { id: "all-everything", label: "All Elements" },
          { id: "lt-flexboxes", label: "Flexboxes", kinds: ["flexbox"] },
          { id: "lt-stacks", label: "Stacks", kinds: ["stack"] },
          { id: "lt-popups", label: "Popups", kinds: ["popup"] },
          { id: "txt-themed", label: "Themed Text", kinds: ["text"] },
          { id: "btn-text-icon", label: "Text & Icon Buttons", kinds: ["button"] },
          { id: "inp-switch", label: "Switch & Signature", kinds: ["ui-toggle", "ui-signature"] },
          { id: "mnu-vert", label: "Vertical Menus", kinds: ["menu"] },
          { id: "emb-popular", label: "Popular Embeds", kinds: ["embed", "lottie"] },
        ] },
      ];
    }
    const matching = state.citizens.filter((c) => (c.category ?? "Sections") === cat);
    return [
      { head: cat.toUpperCase(), items: matching.map((c) => ({ id: "cit-" + c.kind, label: c.name, kinds: [c.kind] })) },
    ];
  }

  function renderCatTabs() {
    const host = S.$("#cat-tabs");
    if (!host) return;
    // Keep the rail mounted: switching shelves must not drop keyboard focus.
    if (!host.childElementCount) {
      host.setAttribute("role", "group");
      for (const c of tabsFor()) {
        const b = S.el("button", { type: "button", "data-cat": c, "aria-controls": "lib-host" });
        b.style.setProperty("--ci", iconFor(c === CATALOGUE ? "All" : c));
        b.append(S.el("i", { class: "cat-glyph", "aria-hidden": "true" }), S.el("span", {}, c));
        b.addEventListener("click", () => {
          if (libCat === c) return;
          libCat = c;
          libSubcat = c === CATALOGUE ? "" : subcatsForCat(c)[0]?.items[0]?.id ?? "all-everything";
          renderLibrary();
        });
        host.append(b);
      }
      host.addEventListener("keydown", (event) => {
        const buttons = [...host.children];
        const at = buttons.indexOf(event.target);
        if (at < 0) return;
        const next = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        event.stopPropagation();
        buttons[(next + buttons.length) % buttons.length].focus();
      });
    }
    for (const b of host.children) {
      const active = b.dataset.cat === libCat;
      b.setAttribute("aria-pressed", String(active));
      b.tabIndex = active ? 0 : -1;
    }
    const subHost = S.$("#subcat-tabs");
    subHost.setAttribute("role", "group");
    subHost.hidden = libCat === CATALOGUE;
    if (subHost.hidden) subHost.replaceChildren();
    else renderSubcatTabs();
  }

  function renderSubcatTabs() {
    const subHost = S.$("#subcat-tabs");
    if (!subHost) return;
    subHost.replaceChildren();
    const groups = subcatsForCat(libCat);
    const flatIds = groups.flatMap((g) => g.items.map((it) => it.id));
    if (!flatIds.includes(libSubcat) && flatIds.length) libSubcat = flatIds[0];
    for (const grp of groups) {
      subHost.append(S.el("div", { class: "wx-subcat-head" }, grp.head));
      for (const it of grp.items) {
        const b = S.el("button", {
          type: "button",
          class: "wx-subcat-btn",
          "aria-pressed": String(libSubcat === it.id),
          "data-subcat": it.id,
        }, it.label);
        b.addEventListener("click", () => {
          libSubcat = it.id;
          renderSubcatTabs();
          renderLibrary();
        });
        subHost.append(b);
      }
    }
  }

  function makeThumb(citizen, variant, small, props) {
    const wrap = S.el("div", { class: small ? "vthumb" : "thumb" });
    const frame = S.el("iframe", { title: citizen.name + " " + variant });
    wrap.append(frame);
    (async () => {
      const html = await S.thumbHtml(citizen, variant, state.model.theme ?? "beauty", props);
      frame.srcdoc = html;
      frame.addEventListener("load", () => S.fitFrame(frame, wrap), { once: true });
    })();
    return wrap;
  }

  // PKG-013: the draft binds to the first placed INSTANCE of the kind —
  // or, with nothing placed, the kind's prototype scratch (compose.js
  // adopts it when the citizen is finally placed)
  S.bindKindSelection = (kind) => {
    const c = state.citizens.find((x) => x.kind === kind);
    const placed = (state.model.slots.main ?? []).find((s) => s.kind === kind);
    if (placed?.id) {
      state.selectedId = placed.id;
      if (!state.working[placed.id]) state.working[placed.id] = JSON.parse(JSON.stringify(placed.props));
    } else {
      state.selectedId = null;
      const pk = S.protoKey(kind);
      if (!state.working[pk] && c) state.working[pk] = JSON.parse(JSON.stringify(c.defaults));
    }
  };

  S.pickVariant = (kind, variant) => {
    state.selectedKind = kind;
    state.selectedVariant = variant;
    for (const sec of state.model.slots.main ?? []) if (sec.kind === kind) sec.variant = variant;
    for (const sec of state.model.slots.header ?? []) if (sec.kind === kind) sec.variant = variant;
    S.bindKindSelection(kind);
    S.renderInspector();
    S.scheduleCompose();
    renderLibrary();
  };

  // ISSUE-7: the gallery card — the layout choice as THUMBNAILS (WX-017's
  // choose-by-eye) and the carousel's playback toggles on the same card.
  // Named layouts, never codenames (the studio doctrine); the thumbs compose
  // with reel tiles so grid, masonry and carousel LOOK different — the
  // defaults' empty reels made all three thumbs render identically. Every
  // write rides the ONE draft/model-update path every editor uses: the layout
  // rotates through S.pickVariant (the placed sections + the compose), the
  // playback props write state.working → S.scheduleCompose (recompose +
  // journal + dirty + autosave — the one writer).
  const LAYOUT_LABELS = { grid: "Grid", masonry: "Masonry", carousel: "Carousel" };
  // schematic tiles: the thumbs show the LAYOUT's shape, so they compose with
  // four reel figures. The paths are empty strings on purpose — a source with
  // no URL fetches nothing (zero console noise) and renders the framed 4:5
  // tile box itself, which is the point (Wix's own layout thumbs are miniature
  // schematics, never real media); the real page keeps the draft's own reels.
  const THUMB_REELS = ["", "", "", ""];

  // the gallery's draft: the placed INSTANCE's key (PKG-013) when one is
  // placed — minting the id the state layer itself mints when missing —
  // else the kind's prototype scratch compose adopts on placement
  function galleryDraft(c) {
    const placed = (state.model.slots.main ?? []).find((s) => s.kind === c.kind);
    if (placed && !placed.id) placed.id = S.nextInstanceId(c.kind);
    const key = placed?.id ?? S.protoKey(c.kind);
    if (!state.working[key]) {
      state.working[key] = JSON.parse(JSON.stringify(placed?.props ?? c.defaults));
    }
    return { placed, key, live: state.working[key] };
  }

  // ISSUE-64: the gallery's LAYOUT group for the inspector — the same
  // choose-by-eye thumbs + playback toggles, bound to the PLACED instance's
  // draft (called from inspector.js's LAYOUT group for a selected gallery).
  S.galleryLayoutCards = (liveTarget, curVariant, onPick) => galleryLayoutCards(liveTarget, curVariant, onPick);
  function galleryLayoutCards(liveTarget, curVariant, onPick) {
    const box = S.el("div", { class: "gally" });
    const thumbs = S.el("div", { class: "vars gally-thumbs" });
    for (const v of ["grid", "masonry", "carousel"]) {
      const on = curVariant === v;
      const card = S.el("div", { class: "vcard", "aria-pressed": String(on) });
      const gal = state.citizens.find((x) => x.kind === "feed");
      if (gal) card.append(makeThumb(gal, v, true, { ...gal.defaults, reels: [...THUMB_REELS] }));
      card.append(S.el("div", { class: "vlabel" }, LAYOUT_LABELS[v] ?? v));
      card.addEventListener("click", (e) => { e.stopPropagation(); onPick(v); });
      thumbs.append(card);
    }
    box.append(thumbs);
    // the playback toggles: carousel-only (the whenVariant law) — they write
    // the placed draft through the caller's live target
    if (curVariant === "carousel" && liveTarget) {
      const row = S.el("div", { class: "gplay" });
      for (const t of [
        { name: "autoplay", label: "Autoplay" },
        { name: "arrows", label: "Arrows" },
      ]) {
        const on = String(liveTarget[t.name] ?? "off") === "on";
        const b = S.el("button", { class: "gtoggle", type: "button", "aria-pressed": String(on) });
        b.append(S.el("i", { class: "dot" }), S.el("span", {}, t.label));
        b.addEventListener("click", () => {
          liveTarget[t.name] = on ? "off" : "on";
          S.record("gallery: " + t.name + " " + (on ? "off" : "on"));
          S.scheduleCompose();
        });
        row.append(b);
      }
      box.append(row);
    }
    return box;
  }

  function legacyGalleryPicker(c) {
    const { placed, live } = galleryDraft(c);
    // the pressed card reads the truth compose uses: the placed section's
    // variant, else the selection, else the first variant (PKG-020's law)
    const cur = placed?.variant ?? state.selectedVariant ?? c.variants[0] ?? "grid";
    const box = S.el("div", { class: "gally" });
    const thumbs = S.el("div", { class: "vars gally-thumbs" });
    for (const v of c.variants) {
      const on = cur === v;
      const card = S.el("div", { class: "vcard", "aria-pressed": String(on) });
      card.append(makeThumb(c, v, true, { ...c.defaults, reels: [...THUMB_REELS] }));
      card.append(S.el("div", { class: "vlabel" }, LAYOUT_LABELS[v] ?? v));
      card.addEventListener("click", (e) => { e.stopPropagation(); S.pickVariant(c.kind, v); });
      thumbs.append(card);
    }
    box.append(thumbs);
    // the playback toggles: carousel-only (the whenVariant law, on the card) —
    // a toggle that changes nothing in the current layout renders nothing
    if (cur === "carousel") {
      const row = S.el("div", { class: "gplay" });
      for (const t of [
        { name: "autoplay", label: "Autoplay", hint: "Carousel only — the strip drifts a reel at a time until the visitor hovers or focuses it." },
        { name: "arrows", label: "Arrows", hint: "Carousel only — prev and next arrows ride the strip; wheel and touch always scroll." },
      ]) {
        const on = String(live[t.name] ?? "off") === "on";
        const b = S.el("button", { class: "gtoggle", type: "button", "aria-pressed": String(on), title: t.hint });
        b.append(S.el("i", { class: "dot" }), S.el("span", {}, t.label));
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          const w = state.working[galleryDraft(c).key];
          w[t.name] = String(w[t.name] ?? "off") === "on" ? "off" : "on";
          S.scheduleCompose();
          if (state.selectedKind === c.kind) S.renderInspector(); // the Mirror never lies stale
          renderLibrary();
        });
        row.append(b);
      }
      box.append(row);
    }
    return box;
  }

  // ISSUE-39 / parity "page registry": the Pages registry is SERVER-held.
  // Wix's Pages panel is site state — "New pages are automatically displayed
  // on the site's main menu", and a site allows "up to 298 pages, including
  // 100 static pages"
  //   https://support.wix.com/en/article/studio-editor-adding-and-managing-pages
  // A browser-local list made a page added in one browser invisible in another.
  // The server stores it (aside/<site>/pages.json; KV "pages:<site>"); the
  // localStorage copy is only the offline fallback.
  const siteKey = () => {
    const s = new URLSearchParams(location.search).get("slug") ?? "";
    return s.includes("~") ? s.split("~")[0] : s;
  };
  const readPagesCache = () => {
    try { return JSON.parse(localStorage.getItem("nn-pages-" + siteKey()) ?? "[]"); } catch { return []; }
  };
  const writePagesCache = (list) => {
    try { localStorage.setItem("nn-pages-" + siteKey(), JSON.stringify(list)); } catch { /* private mode */ }
  };
  const pageAuth = async () => {
    const h = { "content-type": "application/json" };
    try { const t = await window.NN_AUTH?.user?.getIdToken?.(); if (t) h.authorization = "Bearer " + t; } catch { /* signed out: the gate answers honestly */ }
    return h;
  };
  // the server is the source of truth; the cache is the offline fallback
  S.loadSitePages = async () => {
    const site = siteKey();
    if (!site) { S._sitePages = []; return S._sitePages; }
    try {
      const r = await fetch("/api/pages/" + encodeURIComponent(site));
      if (r.ok) {
        const j = await r.json();
        if (j && j.ok && Array.isArray(j.pages)) {
          S._sitePages = j.pages;
          writePagesCache(j.pages);
          return j.pages;
        }
      }
    } catch { /* offline or an older deployment — the cache stands in */ }
    S._sitePages = readPagesCache();
    return S._sitePages;
  };
  S.sitePages = () => Array.isArray(S._sitePages) ? S._sitePages : readPagesCache();
  // the known pages of the open site — for link pickers (home first)
  S.knownPages = () => ["home", ...S.sitePages().filter((p) => p !== "home")];
  S.renderPagesPanel = (host) => {
    const site = siteKey();
    if (!site) return;
    // the host provides its own heading — this renders rows + add only
    const grid = host.classList?.contains("pages-list") ? host : S.el("div", { class: "pages-list" });
    if (grid !== host) host.append(grid);
    const row = (name) => {
      const r = S.el("button", { class: "page-row", type: "button" });
      r.append(S.el("span", { class: "wg-name" }, name));
      r.addEventListener("click", () => {
        location.href = "/?slug=" + encodeURIComponent(name === "home" ? site : site + "~" + name);
      });
      if (name !== "home") {
        // Wix's page controls live behind More Actions. The manual: "Click the
        // More Actions icon on the relevant page." → "Click Settings." →
        // "Page info: Change the page's name". The ✎ opens that page-info
        // rename; a slug change leaves Wix's automatic 301 behind it.
        //   https://support.wix.com/en/article/studio-editor-adding-and-managing-pages
        const more = S.el("span", { class: "page-more", title: "More Actions — Page info: change the page's name", role: "button" }, "\u22ef");
        more.addEventListener("click", (e) => {
          e.stopPropagation();
          void renamePage(name);
        });
        // home is the site itself — its removal is a file-tree decision,
        // never a panel click; the ✕ exists for real pages only
        const del = S.el("span", { class: "page-del", title: "Delete this page and its saved model" }, "\u00d7");
        del.addEventListener("click", async (e) => {
          e.stopPropagation();
          // the registry (server) and the saved model go together — an
          // unlisted page that still exists on disk is a lie the next boot
          // would tell. Offline, the local cache remains the honest fallback.
          try {
            const dr = await fetch("/api/pages/" + encodeURIComponent(site) + "/" + encodeURIComponent(name), { method: "DELETE", headers: await pageAuth() });
            if (dr.ok) {
              const j = await dr.json();
              if (j && j.ok && Array.isArray(j.pages)) { S._sitePages = j.pages; writePagesCache(j.pages); }
            }
          } catch { writePagesCache(readPagesCache().filter((x) => x !== name)); }
          try { await fetch("/api/site/" + encodeURIComponent(site + "~" + name), { method: "DELETE" }); } catch { /* edge mode: no backend — the listing is all there is */ }
          S.renderPagesPanel(host);
        });
        r.append(more, del);
      }
      grid.append(r);
    };
    // the rename path — the page's name in the listing AND its saved model
    // move together; the old address keeps working via the site's 301 map.
    const renamePage = async (oldName) => {
      const typed = prompt("Page info — the page's new name (lowercase, dashes):", oldName);
      if (typed === null) return;
      const name = typed.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (!name || name === oldName) return;
      if (S.sitePages().includes(name)) { S.flash?.("a page with that name already exists"); return; }
      // move the saved model: read the old page, save it under the new slug,
      // then drop the old key. A page that never saved simply renames.
      try {
        const gr = await fetch("/api/site/" + encodeURIComponent(site + "~" + oldName));
        if (gr.ok) {
          const gd = await gr.json();
          if (gd.ok && gd.model) {
            await fetch("/api/save", { method: "POST", headers: await pageAuth(), body: JSON.stringify({ slug: site + "~" + name, model: gd.model }) });
            await fetch("/api/site/" + encodeURIComponent(site + "~" + oldName), { method: "DELETE" });
          }
        }
      } catch { /* offline: the listing still renames; the model catches up on the next save */ }
      // "Wix automatically creates a 301 redirect for the page so the old link
      // refers to the new link."
      try {
        await fetch("/api/redirects/" + encodeURIComponent(site), {
          method: "POST", headers: await pageAuth(), body: JSON.stringify({ from: oldName, to: name }),
        });
      } catch { /* best-effort: the edge record is retried on the next edit */ }
      // move the registry entry through the server: add the new name, drop
      // the old. The panel, the link pickers, and the publish menu all read it.
      try {
        const ar = await fetch("/api/pages/" + encodeURIComponent(site), { method: "POST", headers: await pageAuth(), body: JSON.stringify({ name }) });
        if (ar.ok) {
          await fetch("/api/pages/" + encodeURIComponent(site) + "/" + encodeURIComponent(oldName), { method: "DELETE", headers: await pageAuth() });
        }
      } catch { writePagesCache(readPagesCache().map((x) => (x === oldName ? name : x))); }
      await S.loadSitePages();
      // the open page follows its own rename — the address bar never lies
      const cur = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
      if (cur === site + "~" + oldName) location.href = "/?slug=" + encodeURIComponent(site + "~" + name);
      else S.renderPagesPanel(host);
    };
    row("home");
    for (const n of S.sitePages()) row(n);
    // Add a page — an inline field, not a browser prompt (Wix: "+ Add New
    // Page", "Enter the page name and press Enter"). The server validates the
    // name and the documented ceiling; its list is the source of truth.
    const form = S.el("form", { class: "page-add-row" });
    const input = S.el("input", { type: "text", class: "page-add-input", maxlength: "40", placeholder: "New page name", "aria-label": "New page name" });
    const add = S.el("button", { class: "page-add", type: "submit" }, "+ Add a page");
    form.append(input, add);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const typed = input.value.trim();
      if (!typed) return;
      add.disabled = true;
      try {
        const r = await fetch("/api/pages/" + encodeURIComponent(site), { method: "POST", headers: await pageAuth(), body: JSON.stringify({ name: typed }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j && j.ok) {
          S._sitePages = j.pages;
          writePagesCache(j.pages);
          S.flash?.("page added — Publish puts it live and on the menu");
        } else {
          S.flash?.(j && j.error ? j.error : "the page was refused");
        }
      } catch {
        // offline: keep the editor usable in this browser, and say so plainly
        const slug = typed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const list = readPagesCache();
        if (slug && slug !== "home" && !list.includes(slug)) {
          writePagesCache([...list, slug]);
          S._sitePages = [...list, slug];
          S.flash?.("page saved in this browser only (offline)");
        }
      }
      add.disabled = false;
      S.renderPagesPanel(host);
    });
    grid.append(form);
  };

  // ---- THE MEDIA MANAGER (Wix: Add Elements > Media → My Uploads) ----------
  // The manual's grammar, kept: the site's uploaded pictures in one grid with
  // thumbnails; select one → Title → Alt text (defaults to the title) → Done;
  // "Add to Page" places it. The record shelf rides the ASSET-LIBRARY EDGE
  // PATH (/api/assets/<site>, assets.js) as one library named "Media" — no
  // new route, no second store. The honesty law is enforced at the door: a
  // picture with no effective alt (authored alt, else title) never enters the
  // page.
  //   https://support.wix.com/en/article/studio-editor-adding-alt-text-to-images
  //   https://support.wix.com/en/article/studio-editor-adding-creating-and-uploading-images
  // The upload ceiling is the server's own (shared/webnetes/studio/media.ts,
  // MAX_UPLOAD_BYTES, exposed on the engine). Wix's article documents the four
  // sources but no numeric limit — this is the studio's transport bound, and
  // it clears any normal phone or camera photograph.
  //   https://support.wix.com/en/article/studio-editor-adding-creating-and-uploading-images
  // The shelf holds the two media kinds the Video and Image elements take:
  // Wix's Single Video Player source list is "Upload your own video or embed
  // one from a social network" — an uploaded clip is the first door.
  const MEDIA_TYPES = {
    "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "image/gif": ".gif",
    "video/mp4": ".mp4", "video/webm": ".webm", "video/ogg": ".ogg",
  };
  const VIDEO_FILE_RE = /\.(mp4|webm|ogv|ogg)$/i;
  const mediaSite = () =>
    (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").split("~")[0] || "";
  // the hosted studio gates every media WRITE and every listing behind the
  // owner's Firebase token (the edge verifies the admin claim); the public
  // byte route needs none. One helper, so no call site forgets the token.
  const mediaAuth = async (extra) => {
    let tok = "";
    try { tok = (await window.NN_AUTH?.user?.getIdToken?.()) || ""; } catch { /* signed out */ }
    return { ...(extra || {}), ...(tok ? { authorization: "Bearer " + tok } : {}) };
  };
  const mediaThumb = (site, rec) => {
    if (rec.path.startsWith("data:")) return rec.path;
    return "/api/studio/media?slug=" + encodeURIComponent(site) + "&name=" +
      encodeURIComponent(rec.path.replace(/^assets\/studio\//, ""));
  };
  const mediaSafeName = (file) => {
    const ext = (file.name.match(/\.(jpe?g|png|webp|gif|mp4|webm|ogv|ogg)$/i)?.[0] ?? MEDIA_TYPES[file.type] ?? "").toLowerCase();
    const stem = file.name.replace(/\.[^.]*$/, "").replace(/[^A-Za-z0-9.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || (VIDEO_FILE_RE.test(ext) ? "video" : "picture");
    return stem + (ext || ".png");
  };
  const readDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error("the file could not be read"));
      r.readAsDataURL(file);
    });

  S.renderMediaLibrary = async (hostArg) => {
    const host = hostArg ?? S.$("#media-host");
    if (!host) return;
    const M = window.StudioEngine?.media;
    if (!M) {
      host.replaceChildren(S.el("div", { class: "kiln-empty" },
        "The media engine did not load — reload the studio (the engine bundle carries the media contract)."));
      return;
    }
    const site = mediaSite();
    if (S.__mediaSite !== site) { S.__mediaSite = site; S.__mediaSel = null; S.__mediaMsg = null; }
    host.replaceChildren(S.el("div", { class: "kiln-empty" }, "Opening the site's media..."));
    let scan = { records: [], invalid: 0 };
    try {
      scan = M.mediaFromLibraries(S.assetLibs ? S.assetLibs(site) : []);
    } catch (e) {
      host.replaceChildren(S.el("div", { class: "kiln-empty" }, "The media shelf could not be read: " + String(e.message ?? e).slice(0, 140)));
      return;
    }
    let files = [], folders = [];
    if (site) {
      try {
        const r = await fetch("/api/studio/media-list?slug=" + encodeURIComponent(site), {
          headers: await mediaAuth(),
        }).then((x) => x.json());
        if (r.ok) { files = r.files ?? []; folders = r.folders ?? []; }
      } catch { /* the shelf's records still list when the wire is down */ }
    }
    let records = scan.records;
    let folder = "";
    let views = M.mergeMedia(records, files);
    // ---- THE FOUR SOURCES (Wix: + Upload Media → choose a source) ----------
    // The manual's words, kept as the panel's:
    //   https://support.wix.com/en/article/studio-editor-adding-creating-and-uploading-images
    //   "Your computer: drag and drop files or click Upload from Computer."
    //   "Other Wix sites: click My Wix Account, select the site folder,
    //    select files, click Upload Selection."
    //   "External platforms ...: click the platform, click Connect, select
    //    files, click Upload Selection."
    //   "A URL: click the Link icon, paste the URL, click Import."
    const maxBytes = M.MAX_UPLOAD_BYTES ?? 25 * 1024 * 1024;
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    let uploaderOpen = views.length === 0;
    let source = "computer";
    let accountSites = null;
    let accountSite = "";
    let accountFiles = [];
    let accountStatus = "";
    let connectOpen = false;
    let connectFiles = [];
    let connectStatus = "";
    let pickSet = new Set();
    let importValue = "";
    const baseName = (path) => {
      const raw = String(path).split("?")[0].split("/").pop() ?? "picture";
      try { return decodeURIComponent(raw); } catch { return raw; }
    };
    // one picture, one name: an incoming name that the shelf already wears
    // gains -2, -3, … so a copy never silently replaces another record
    const uniqueName = (base) => {
      const taken = new Set([...files.map((f) => f.name), ...records.map((r) => r.name)]);
      const dot = base.lastIndexOf(".");
      const stem = dot > 0 ? base.slice(0, dot) : base;
      const ext = dot > 0 ? base.slice(dot) : "";
      let name = base;
      for (let i = 2; taken.has(name) && i < 1000; i++) name = stem + "-" + i + ext;
      return name;
    };
    const noteFile = (path) => {
      files = [{ name: baseName(path), path, mtime: Date.now() }, ...files.filter((f) => f.path !== path)];
    };
    const persistRecord = async (record) => {
      records = M.upsertMedia(records, record);
      const libs = S.assetLibs ? S.assetLibs(site) : [];
      const payload = M.librariesWithMedia(libs, records);
      if (S.setAssetLibs) S.setAssetLibs(site, payload);
      const remote = S.persistAssets ? await S.persistAssets(site, payload) : false;
      return remote;
    };
    // the ONE write door: raw bytes, the name in the query. The server reads
    // the magic bytes; nothing is base64-inflated on the way, so a 25 MB
    // phone video stays inside the worker's memory budget. The local studio
    // server accepts the same raw form (scripts/studio-server.ts), so the
    // hosted and local editors share one transport.
    const putMediaBlob = async (blob, safe) => {
      const q = new URLSearchParams({ slug: site, filename: safe });
      if (folder) q.set("folder", folder);
      const res = await fetch("/api/studio/media?" + q.toString(), {
        method: "POST",
        headers: await mediaAuth({ "content-type": blob.type || "application/octet-stream" }),
        body: blob,
      });
      let data = null;
      try { data = await res.json(); } catch { /* a non-JSON answer is named below */ }
      if (!res.ok || !data || data.ok !== true || typeof data.path !== "string") {
        throw new Error((data && data.error) || ("the media store refused the upload (" + res.status + ")"));
      }
      return data;
    };
    // a picture read from elsewhere (another site's shelf, the connected
    // platform, a pasted URL's bytes) lands through the one upload door
    const copyRemote = async (fetchUrl, name, title) => {
      const res = await fetch(fetchUrl);
      if (!res.ok) throw new Error("reading the picture failed (" + res.status + ")");
      const blob = await res.blob();
      if (blob.size > maxBytes) throw new Error("over " + maxMb + " MB");
      const safe = uniqueName(name);
      const r = await putMediaBlob(blob, safe);
      await persistRecord({
        name: safe, path: r.path, title: title || safe.replace(/\.[^.]+$/, ""), alt: "", addedAt: Date.now(),
      });
      noteFile(r.path);
      return { name: safe, path: r.path };
    };
    const copySelection = async (items) => {
      if (!items.length) return;
      if (!site) { draw("Open a site first — the pictures land on its shelf.", true); return; }
      const bad = [];
      let last = null;
      for (const it of items) {
        try {
          last = await copyRemote(it.fetchUrl, it.name, it.title);
        } catch (e) {
          bad.push(it.name + " (" + String(e?.message ?? e).slice(0, 90) + ")");
        }
      }
      pickSet = new Set();
      if (last) S.__mediaSel = last.path;
      draw(
        bad.length
          ? bad.join(" · ")
          : "Uploaded " + (items.length - bad.length) + " picture(s) — name the alt text below.",
        bad.length > 0,
      );
    };
    const loadAccountSites = async () => {
      accountStatus = "Reading the account's sites...";
      try {
        const r = await fetch("/api/studio/sites", { headers: await mediaAuth() }).then((x) => x.json());
        accountSites = r.ok && Array.isArray(r.sites) ? r.sites : [];
        accountStatus = accountSites.length
          ? ""
          : "The account has no other sites with a studio shelf yet.";
      } catch {
        accountSites = [];
        accountStatus = "The media store is not answering — My Wix Account reads the account's sites from it.";
      }
      draw();
    };
    const loadAccount = async (nextSite) => {
      accountStatus = "Reading " + nextSite + "...";
      accountFiles = [];
      pickSet = new Set();
      draw();
      const list = [];
      try {
        const r = await fetch("/api/studio/media-list?slug=" + encodeURIComponent(nextSite), {
          headers: await mediaAuth(),
        }).then((x) => x.json());
        if (!r.ok) throw new Error(r.error ?? "the list refused");
        list.push(...(r.files ?? []));
        for (const f of r.folders ?? []) {
          const fr = await fetch("/api/studio/media-list?slug=" + encodeURIComponent(nextSite) + "&folder=" + encodeURIComponent(f), {
            headers: await mediaAuth(),
          }).then((x) => x.json());
          if (fr.ok) list.push(...(fr.files ?? []));
        }
        accountFiles = list;
        accountStatus = list.length ? "" : "That site's shelf is empty.";
      } catch (e) {
        accountStatus = "That site's shelf could not be read: " + String(e?.message ?? e).slice(0, 120);
      }
      draw();
    };
    const loadConnect = async () => {
      connectStatus = "Connecting to Instagram…";
      connectFiles = [];
      pickSet = new Set();
      draw();
      if (!site) {
        connectStatus = "Open a site first — the platform is connected to a site.";
        draw();
        return;
      }
      try {
        const r = await fetch("/api/studio/ig/" + encodeURIComponent(site), { headers: await mediaAuth() }).then((x) => x.json());
        if (!r.ok) {
          // the harvest directories are deliberately stripped from deploys
          // (scripts/deploy.sh: lead-intel is internal) — the hosted studio
          // has no Instagram bytes to list, and honesty beats a fake empty
          connectStatus = "The Instagram harvest is not on the hosted studio — Connect it from the local studio, or bring the picture in through Import.";
          draw();
          return;
        }
        const entries = Object.values(r?.bySlug ?? {});
        const out = [];
        for (const e of entries) {
          const label = e.businessName || e.handle || "Instagram";
          if (e.pic) out.push({ path: e.pic, name: baseName(e.pic), title: label });
          for (const p of e.media?.images ?? []) out.push({ path: p, name: baseName(p), title: label });
        }
        connectFiles = out;
        connectStatus = out.length ? "" : "No pictures are connected to this site yet — the Instagram harvest holds none.";
      } catch (e) {
        connectStatus = "Instagram could not be read: " + String(e?.message ?? e).slice(0, 120);
      }
      draw();
    };
    const importByUrl = async (raw) => {
      if (!site) { draw("Open a site first — the picture lands on its shelf.", true); return; }
      S.__mediaMsg = { text: "Importing " + raw.slice(0, 90) + "…", bad: false };
      draw();
      let r;
      try {
        r = await fetch("/api/studio/media-import", {
          method: "POST",
          headers: await mediaAuth({ "content-type": "application/json" }),
          body: JSON.stringify({ slug: site, url: raw, folder: folder || undefined }),
        }).then((x) => x.json());
      } catch (e) {
        draw(
          "The import could not be sent: " + String(e?.message ?? e).slice(0, 120) +
            " — the media store did not answer.",
          true,
        );
        return;
      }
      if (!r.ok) { draw(r.error || "the import was refused", true); return; }
      await persistRecord({
        name: r.name, path: r.path, title: r.name.replace(/\.[^.]+$/, ""), alt: "", addedAt: Date.now(),
      });
      noteFile(r.path);
      S.__mediaSel = r.path;
      importValue = "";
      draw("Imported " + r.name + " — name its alt text below.", false);
    };
    const draw = (msg, bad) => {
      if (msg !== undefined) S.__mediaMsg = { text: msg, bad: bad === true };
      views = M.mergeMedia(records, files);
      const visible = folder
        ? views.filter((v) => v.path.startsWith("assets/studio/" + folder + "/"))
        : views;
      let selected = visible.find((v) => v.path === S.__mediaSel) ?? visible[0] ?? null;
      if (selected) S.__mediaSel = selected.path;
      host.replaceChildren();
      const root = S.el("div", { class: "media-manager" });
      const head = S.el("div", { class: "mm-head" });
      const titles = S.el("div", { class: "mm-titles" });
      titles.append(S.el("div", { class: "mm-title" }, "Media Manager"));
      titles.append(S.el("div", { class: "mm-sub" },
        "My Uploads — this site's pictures and videos. Alt text is the honesty law: a picture enters the page named."));
      const up = S.el("button", { class: "mm-primary", type: "button" }, "+ Upload Media");
      head.append(titles, up);
      const input = S.el("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/ogg", multiple: "" });
      input.className = "mm-file";
      input.hidden = true;
      up.addEventListener("click", () => { uploaderOpen = true; draw(); });
      up.title = folder ? "Upload into " + folder : "Upload to the site's shelf";

      // the source chooser — Wix's left-side list inside the upload flow
      const uploader = S.el("section", { class: "mm-uploader", "aria-label": "Upload sources" });
      if (!uploaderOpen) uploader.hidden = true;
      const rail = S.el("div", { class: "mm-source-rail", role: "group", "aria-label": "Upload sources" });
      const pick = (key, label, hint) => {
        const b = S.el("button", { class: "mm-source" + (source === key ? " on" : ""), type: "button" }, label);
        if (hint) b.title = hint;
        b.setAttribute("aria-pressed", String(source === key));
        b.addEventListener("click", () => { source = key; pickSet = new Set(); draw(); });
        rail.append(b);
      };
      pick("computer", "Your computer", "Drag files here, or upload from your computer");
      pick("account", "My Wix Account", "Your other sites' media — select the site folder, select files, Upload Selection");
      pick("connect", "Connect", "An external platform — click the platform, click Connect, select files, Upload Selection");
      pick("link", "Import", "The Link icon — paste an image URL, then Import");
      uploader.append(rail);

      const pane = S.el("div", { class: "mm-source-pane" });
      if (source === "computer") {
        pane.append(S.el("p", { class: "mm-hint" }, "Drag files onto this panel, or"));
        const pickBtn = S.el("button", { class: "mm-btn", type: "button" }, "Upload from Computer");
        pickBtn.addEventListener("click", () => input.click());
        pane.append(pickBtn);
        pane.append(S.el("p", { class: "mm-hint" },
          "JPEG, PNG, WEBP or GIF — up to " + maxMb + " MB each. A phone or camera photo belongs here."));
      }
      if (source === "account") {
        if (accountSites === null) {
          pane.append(S.el("p", { class: "mm-hint" }, accountStatus || "Reading the account's sites…"));
          setTimeout(() => { void loadAccountSites(); }, 0);
        } else {
          pane.append(S.el("p", { class: "mm-hint" },
            "Pick the site folder, then the pictures to bring onto this site's shelf."));
          const lab = S.el("label", { class: "mm-field" });
          lab.append(S.el("span", { class: "mm-label" }, "Site folder"));
          const sel = S.el("select", { class: "mm-input" });
          sel.append(S.el("option", { value: "" }, "Choose a site…"));
          for (const s of accountSites) {
            if (s.slug === site) continue;
            const bits = [s.slug];
            if (s.media) bits.push(s.media + (s.media === 1 ? " picture" : " pictures"));
            if (s.instagram) bits.push("Instagram connected");
            sel.append(S.el("option", { value: s.slug }, bits.join(" · ")));
          }
          sel.value = accountSite;
          sel.addEventListener("change", () => { accountSite = sel.value; if (accountSite) void loadAccount(accountSite); });
          lab.append(sel);
          pane.append(lab);
          if (accountStatus) pane.append(S.el("p", { class: "mm-hint" }, accountStatus));
          if (accountFiles.length) {
            const pickGrid = S.el("div", { class: "mm-grid mm-pick-grid" });
            for (const f of accountFiles) {
              const on = pickSet.has(f.path);
              const tile = S.el("button", {
                class: "mm-tile" + (on ? " on" : ""), type: "button", title: f.path,
              });
              tile.setAttribute("aria-pressed", String(on));
              const img = S.el("img", { class: "mm-thumb", alt: "" });
              img.src = mediaThumb(accountSite, f);
              img.addEventListener("error", () => { img.remove(); tile.insertBefore(S.el("span", { class: "mm-missing" }, "no preview"), tile.firstChild); });
              tile.append(img);
              const meta = S.el("span", { class: "mm-meta" });
              meta.append(S.el("span", { class: "mm-name" }, f.name));
              tile.append(meta);
              tile.addEventListener("click", () => {
                if (pickSet.has(f.path)) pickSet.delete(f.path); else pickSet.add(f.path);
                draw();
              });
              pickGrid.append(tile);
            }
            pane.append(pickGrid);
            const uploadSel = S.el("button", { class: "mm-primary", type: "button" }, "Upload Selection");
            uploadSel.disabled = pickSet.size === 0;
            uploadSel.addEventListener("click", () => {
              const items = accountFiles.filter((f) => pickSet.has(f.path)).map((f) => ({
                fetchUrl: mediaThumb(accountSite, f), name: f.name, title: f.name.replace(/\.[^.]+$/, ""),
              }));
              void copySelection(items);
            });
            pane.append(uploadSel);
          }
        }
      }
      if (source === "connect") {
        pane.append(S.el("p", { class: "mm-hint" },
          "Pick a platform, click Connect, then choose its pictures and Upload Selection."));
        if (!connectOpen) {
          const row = S.el("div", { class: "mm-platform" });
          const name = S.el("span", { class: "mm-platform-name" }, "Instagram");
          const go = S.el("button", { class: "mm-btn", type: "button" }, "Connect");
          go.disabled = !site;
          go.addEventListener("click", () => { connectOpen = true; void loadConnect(); });
          row.append(name, go);
          pane.append(row);
          if (!site) pane.append(S.el("p", { class: "mm-hint" }, "Open a site first — a platform is connected to a site."));
        } else {
          if (connectStatus) pane.append(S.el("p", { class: "mm-hint" }, connectStatus));
          if (connectFiles.length) {
            const pickGrid = S.el("div", { class: "mm-grid mm-pick-grid" });
            for (const f of connectFiles) {
              const on = pickSet.has(f.path);
              const tile = S.el("button", { class: "mm-tile" + (on ? " on" : ""), type: "button", title: f.path });
              tile.setAttribute("aria-pressed", String(on));
              const img = S.el("img", { class: "mm-thumb", alt: "" });
              img.src = "/" + f.path;
              img.addEventListener("error", () => { img.remove(); tile.insertBefore(S.el("span", { class: "mm-missing" }, "no preview"), tile.firstChild); });
              tile.append(img);
              const meta = S.el("span", { class: "mm-meta" });
              meta.append(S.el("span", { class: "mm-name" }, f.name));
              tile.append(meta);
              tile.addEventListener("click", () => {
                if (pickSet.has(f.path)) pickSet.delete(f.path); else pickSet.add(f.path);
                draw();
              });
              pickGrid.append(tile);
            }
            pane.append(pickGrid);
            const uploadSel = S.el("button", { class: "mm-primary", type: "button" }, "Upload Selection");
            uploadSel.disabled = pickSet.size === 0;
            uploadSel.addEventListener("click", () => {
              const items = connectFiles.filter((f) => pickSet.has(f.path)).map((f) => ({
                fetchUrl: "/" + f.path, name: f.name, title: f.title,
              }));
              void copySelection(items);
            });
            pane.append(uploadSel);
          }
        }
      }
      if (source === "link") {
        pane.append(S.el("p", { class: "mm-hint" },
          "Paste the image's URL, then Import. The studio fetches it and lands it on this site's shelf — no external link rides the page."));
        const form = S.el("form", { class: "mm-import-form" });
        const urlIn = S.el("input", {
          type: "url", class: "mm-input", placeholder: "https://…/photo.jpg", "aria-label": "Image URL",
        });
        urlIn.value = importValue;
        urlIn.addEventListener("input", () => { importValue = urlIn.value; });
        const go = S.el("button", { class: "mm-btn", type: "submit" }, "Import");
        form.append(urlIn, go);
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const typed = importValue.trim();
          if (!typed) return;
          go.disabled = true;
          void importByUrl(typed).finally(() => { go.disabled = false; });
        });
        pane.append(form);
      }
      uploader.append(pane);

      const status = S.el("div", { class: "mm-status", role: "status" });
      if (S.__mediaMsg) {
        status.textContent = S.__mediaMsg.text;
        status.classList.toggle("bad", S.__mediaMsg.bad);
      }
      if (scan.invalid) {
        status.textContent = (status.textContent ? status.textContent + " · " : "") +
          scan.invalid + " stored record(s) were malformed and left out.";
        status.classList.add("bad");
      }

      const chips = S.el("div", { class: "kiln-folders" });
      for (const [lab, val] of [["All", ""], ...folders.map((f) => [f, f])]) {
        const ch = S.el("button", { class: "kiln-folder" + (folder === val ? " on" : ""), type: "button" }, lab);
        ch.addEventListener("click", () => { folder = val; draw(); });
        chips.append(ch);
      }
      const grid = S.el("div", { class: "mm-grid" });
      if (!visible.length) {
        grid.append(S.el("div", { class: "kiln-empty" },
          folder ? "Nothing on this shelf yet." : "No media yet. Use + Upload Media to bring the first picture or video onto this site's shelf."));
      }
      for (const v of visible) {
        const tile = S.el("button", { class: "mm-tile" + (selected && selected.path === v.path ? " on" : ""), type: "button", title: v.path });
        const isVideo = VIDEO_FILE_RE.test(v.name) || VIDEO_FILE_RE.test(v.path);
        if (v.onDisk || v.path.startsWith("data:") || v.path.startsWith("assets/studio/")) {
          if (isVideo) {
            const vid = S.el("video", { class: "mm-thumb", muted: "", playsinline: "", preload: "metadata" });
            vid.src = mediaThumb(site, v);
            tile.append(vid);
          } else {
            const img = S.el("img", { class: "mm-thumb", alt: "" });
            img.src = mediaThumb(site, v);
            img.addEventListener("error", () => {
              img.remove();
              tile.insertBefore(S.el("span", { class: "mm-missing" }, "no preview"), tile.firstChild);
            });
            tile.append(img);
          }
        } else {
          tile.append(S.el("span", { class: "mm-missing" }, "not in this session"));
        }
        const meta = S.el("span", { class: "mm-meta" });
        meta.append(S.el("span", { class: "mm-name" }, v.title || v.name));
        if (isVideo) {
          meta.append(S.el("span", { class: "mm-badge" }, "video"));
        } else {
          const explicit = v.alt.trim() !== "";
          const fallback = !explicit && v.title.trim() !== "";
          meta.append(S.el("span", { class: "mm-badge" + (explicit ? " ok" : fallback ? "" : " bad") },
            explicit ? "alt" : fallback ? "alt = title" : "needs alt"));
        }
        tile.append(meta);
        tile.addEventListener("click", () => { S.__mediaSel = v.path; draw(); });
        grid.append(tile);
      }

      const detail = S.el("div", { class: "mm-detail" });
      if (!selected) {
        detail.append(S.el("div", { class: "kiln-empty" }, "Select a file to name it and add it to the page."));
      } else {
        const draft = { ...selected };
        const selectedIsVideo = VIDEO_FILE_RE.test(selected.name) || VIDEO_FILE_RE.test(selected.path);
        const preview = S.el("div", { class: "mm-preview-wrap" });
        if (selected.onDisk || selected.path.startsWith("data:") || selected.path.startsWith("assets/studio/")) {
          if (selectedIsVideo) {
            const big = S.el("video", { class: "mm-preview", muted: "", playsinline: "", preload: "metadata" });
            big.src = mediaThumb(site, selected);
            preview.append(big);
          } else {
            const big = S.el("img", { class: "mm-preview", alt: "" });
            big.src = mediaThumb(site, selected);
            big.addEventListener("error", () => { big.remove(); preview.append(S.el("span", { class: "mm-missing" }, "no preview in this session")); });
            preview.append(big);
          }
        } else {
          preview.append(S.el("span", { class: "mm-missing" }, "the file is not on this shelf in this session"));
        }
        const fields = S.el("div", { class: "mm-fields" });
        const titleLab = S.el("label", { class: "mm-field" });
        titleLab.append(S.el("span", { class: "mm-label" }, "Title"));
        const titleIn = S.el("input", { type: "text", class: "mm-input", spellcheck: "false", placeholder: selectedIsVideo ? "The video's title" : "The picture's title" });
        titleIn.value = selected.title;
        titleIn.addEventListener("input", () => { draft.title = titleIn.value; });
        titleLab.append(titleIn);
        const altLab = S.el("label", { class: "mm-field" });
        altLab.append(S.el("span", { class: "mm-label" }, "Alt text"));
        const altIn = S.el("input", { type: "text", class: "mm-input", spellcheck: "false", placeholder: "Defaults to the title" });
        altIn.value = selected.alt;
        altIn.addEventListener("input", () => { draft.alt = altIn.value; });
        if (!selectedIsVideo) {
          altLab.append(altIn, S.el("span", { class: "mm-hint" },
            "What's in the image? The page's Image element refuses an unnamed picture."));
        }
        fields.append(titleLab, ...(selectedIsVideo ? [] : [altLab]));

        const actions = S.el("div", { class: "mm-actions" });
        const save = S.el("button", { class: "mm-btn", type: "button" }, "Done");
        const place = S.el("button", { class: "mm-primary", type: "button" }, "Add to Page");
        const persist = (record) =>
          persistRecord({
            name: record.name, path: record.path, title: record.title, alt: record.alt,
            addedAt: record.addedAt || Date.now(),
          });
        save.addEventListener("click", async () => {
          const remote = await persist(draft);
          S.__mediaSel = draft.path;
          draw(remote
            ? "Saved — the site's media library holds the title and alt text."
            : "Saved in this browser; the edge did not answer, so it is not on the site's edge shelf yet.", !remote);
        });
        place.addEventListener("click", async () => {
          // a video is the Video element's file source (the manual's first
          // door: "Upload your own video"); a picture keeps the honesty law.
          if (selectedIsVideo) {
            await persist(draft);
            S.__mediaSel = draft.path;
            const citizen = state.citizens.find((c) => c.kind === "video");
            if (!citizen) { draw("The Video element is missing from the catalog — nothing was added.", true); return; }
            const id = S.nextInstanceId("video");
            const props = { ...(citizen.defaults ?? {}), src: draft.path, title: draft.title || draft.name, url: "" };
            const list = state.model.slots.main ?? (state.model.slots.main = []);
            list.push({ kind: "video", variant: "single", props, id });
            state.working[id] = { ...props };
            S.record?.("media: added " + draft.name + " to the page");
            S.renderLayers?.();
            S.renderInspector?.();
            S.scheduleCompose();
            S.flash?.("added " + draft.name + " to the page");
            draw("Added to the page — " + draft.name + ".", false);
            return;
          }
          const alt = M.effectiveAlt(draft);
          if (!alt) {
            status.textContent = "Name the picture first — the honesty law refuses an unnamed image. Add a title or alt text, then try again.";
            status.classList.add("bad");
            altIn.focus();
            return;
          }
          await persist(draft);
          S.__mediaSel = draft.path;
          const citizen = state.citizens.find((c) => c.kind === "image");
          if (!citizen) { draw("The Image element is missing from the catalog — nothing was added.", true); return; }
          const id = S.nextInstanceId("image");
          const props = { ...(citizen.defaults ?? {}), src: draft.path, alt };
          const list = state.model.slots.main ?? (state.model.slots.main = []);
          list.push({ kind: "image", variant: citizen.variants[0] ?? "", props, id });
          state.working[id] = { ...props };
          S.record?.("media: added " + draft.name + " to the page");
          S.renderLayers?.();
          S.renderInspector?.();
          S.scheduleCompose();
          S.flash?.("added " + draft.name + " to the page");
          draw("Added to the page — " + draft.name + ".", false);
        });
        actions.append(save, place);
        detail.append(preview, fields, actions);
      }

      // upload: the panel's own paths — drag/drop + Upload from Computer
      const uploads = async (list) => {
        const bad = [];
        let remoteOk = true;
        let moved = false;
        for (const f of [...list]) {
          const clip = VIDEO_FILE_RE.test(f.name) || String(f.type || "").startsWith("video/");
          const known = MEDIA_TYPES[f.type] || clip || /\.(jpe?g|png|webp|gif)$/i.test(f.name);
          if (!known) { bad.push(f.name + " (not a JPEG, PNG, WEBP, GIF, MP4, WEBM or OGG)"); continue; }
          if (f.size > maxBytes) { bad.push(f.name + " (over " + maxMb + " MB)"); continue; }
          if (clip && !site) {
            bad.push(f.name + " (videos upload to the site's shelf — open the site's page first)");
            continue;
          }
          const safe = uniqueName(mediaSafeName(f));
          let path = "";
          let onShelf = false;
          let uploadError = "";
          if (site) {
            try {
              // the raw door: the file's own bytes, no base64 pass — this is
              // what makes a 25 MB phone video land on the hosted studio
              const r = await putMediaBlob(f, safe);
              path = r.path;
              onShelf = true;
            } catch (e) {
              uploadError = String(e?.message ?? e) || "the media store refused the upload";
            }
          } else {
            uploadError = "open the site's page first — an upload needs a site shelf";
          }
          // offline / no-server sessions still get the old embedded fallback
          // for SMALL pictures only (the shelf's path ceiling is ~900 KB
          // encoded). A video never embeds; it must reach the shelf, and the
          // real refusal is the store's own words — never a fake "run the
          // local server" recipe on a hosted editor that has a store now.
          if (!onShelf) {
            if (clip || f.size > 700_000) {
              bad.push(f.name + " (" + uploadError + ")");
              continue;
            }
            try {
              path = await readDataUrl(f);
            } catch (e) { bad.push(f.name + " (" + String(e.message ?? e) + ")"); continue; }
            if (path.length > 900_000) {
              bad.push(f.name + " (" + (uploadError || "too large to embed without the media store") + ")");
              continue;
            }
          }
          remoteOk = await persistRecord({ name: safe, path, title: f.name, alt: "", addedAt: Date.now() });
          moved = true;
          if (onShelf) noteFile(path);
          S.__mediaSel = path;
        }
        const okMsg = "Uploaded. Name its alt text below — the page will not take an unnamed picture.";
        draw(
          bad.length ? bad.join(" · ") : okMsg,
          bad.length > 0 || (moved && !remoteOk),
        );
        if (bad.length) S.flash?.(bad[0]);
      };
      input.addEventListener("change", () => {
        const list = input.files ? [...input.files] : [];
        input.value = "";
        if (list.length) void uploads(list);
      });
      root.addEventListener("dragover", (e) => { e.preventDefault(); root.classList.add("drag"); });
      root.addEventListener("dragleave", () => root.classList.remove("drag"));
      root.addEventListener("drop", (e) => {
        e.preventDefault();
        root.classList.remove("drag");
        const list = e.dataTransfer?.files ? [...e.dataTransfer.files] : [];
        if (list.length) { uploaderOpen = true; void uploads(list); }
      });

      root.append(head, input, uploader, status, chips, grid, detail);
      host.append(root);
    };
    draw();
    // the asset library's remote list may arrive after the first paint — adopt
    // it and redraw, once per change (assets.js throttles the read)
    if (S.syncAssets) {
      S.syncAssets(() => {
        if (S.$("#tab-media") && !S.$("#tab-media").classList.contains("hidden")) S.renderMediaLibrary();
      });
    }
  };

  // ISSUE-25: the welcome gallery — the nine ready-mades with honest status
  // (domain + section count, never a fabricated version count) and a recents
  // list the gallery records itself on click-through (localStorage, the only
  // edge-safe client-side store). Clicking a ready-made boots that template
  // in place; clicking a recent navigates to ?slug=<name>.
  // the store is read FRESH every time — an externally-cleared store must
  // show its honest empty state, never a cached ghost list
  const readRecents = () => {
    try { return JSON.parse(localStorage.getItem("nn-recent-sites") ?? "[]"); } catch { return []; }
  };
  const recordRecent = (slug) => {
    const r = readRecents().filter((x) => x.slug !== slug);
    r.unshift({ slug, at: new Date().toISOString() });
    try { localStorage.setItem("nn-recent-sites", JSON.stringify(r.slice(0, 8))); } catch { /* private mode: the gallery still works */ }
  };
  S.renderWelcomeGallery = () => {
    document.querySelector(".welcome-gallery")?.remove();
    const g = S.el("div", { class: "welcome-gallery", role: "dialog", "aria-label": "Sites" });
    const head = S.el("div", { class: "wg-head" });
    head.append(S.el("div", { class: "wg-title" }, "Your sites"));
    const close = S.el("button", { class: "wg-close", title: "Close", "aria-label": "Close" }, "✕");
    close.addEventListener("click", () => g.remove());
    head.append(close);
    g.append(head);

    g.append(S.el("div", { class: "wg-cat" }, "Ready mades"));
    const madeGrid = S.el("div", { class: "wg-grid" });
    for (const t of state.templates ?? []) {
      const sections = Object.values(t.model?.slots ?? {}).reduce((n, s) => n + (s?.length ?? 0), 0);
      const card = S.el("button", { class: "wg-made", type: "button" });
      card.append(S.el("span", { class: "wg-name" }, t.name));
      card.append(S.el("span", { class: "wg-status" }, `ready made · ${t.domain} · ${sections} sections`));
      card.addEventListener("click", () => {
        recordRecent((t.model?.title ?? t.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || t.domain);
        g.remove();
        state.model = JSON.parse(JSON.stringify(t.model));
        state.wizard.theme = state.model.theme ?? "beauty";
        const sel = S.$("#theme-select"); if (sel) sel.value = state.model.theme;
        S.seedWorking();
        S.$("#model-name").textContent = t.name;
        void S.runCompose();
      });
      madeGrid.append(card);
    }
    g.append(madeGrid);

    // ISSUE-39: the open site's pages (when a site is open)
    if (siteKey()) {
      g.append(S.el("div", { class: "wg-cat" }, "Pages of this site"));
      const pg = S.el("div", { class: "pages-list" });
      g.append(pg);
      S.renderPagesPanel(pg);
    }

    g.append(S.el("div", { class: "wg-cat" }, "Recent sites"));
    const r = readRecents();
    if (!r.length) {
      g.append(S.el("div", { class: "wg-empty" }, "No recent sites yet — open one and it lands here."));
    } else {
      const list = S.el("div", { class: "wg-recents" });
      for (const it of r) {
        const row = S.el("button", { class: "wg-recent", type: "button" });
        const when = it.at ? new Date(it.at).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
        row.append(S.el("span", { class: "wg-name" }, it.slug));
        row.append(S.el("span", { class: "wg-status" }, when ? `last opened ${when}` : "recent"));
        row.addEventListener("click", () => { recordRecent(it.slug); location.href = "/?slug=" + encodeURIComponent(it.slug); });
        list.append(row);
      }
      g.append(list);
    }
    document.body.append(g);
  };

  // ISSUE-6: the Instagram picker — the 39 captured profiles, baked into
  // /assets/studio/ig-profiles.json at deploy time (the citizens.json
  // pattern), so the edge serves them straight from the CDN. Picking a
  // profile attaches its real reel paths to the SELECTED feed instance, or
  // places a fresh feed carrying them when nothing is selected — through the
  // journaled path, so ⌘Z undoes it. This is the catalog surface; the
  // inspector's Kiln view stays the slug-scoped media manager.
  let igPromise = null;
  const igProfiles = () => {
    if (!igPromise) igPromise = fetch("/studio/ig-profiles.json").then((r) => r.json()).catch(() => []);
    return igPromise;
  };
  function attachReels(profile) {
    const reels = (profile.reels ?? []).slice(0, 6);
    const patch = { reels, heading: profile.business };
    const hit = S.findSection ? S.findSection(state.selectedId) : null;
    if (hit && hit.sec.kind === "feed") {
      const id = state.selectedId;
      state.working[id] = { ...(state.working[id] ?? {}), ...patch };
      S.record("ig: attached " + profile.handle + " (" + reels.length + " reels) → " + id);
      S.renderInspector(); // the Mirror keeps step
    } else {
      const list = state.model.slots.main ?? (state.model.slots.main = []);
      const c = state.citizens.find((x) => x.kind === "feed");
      const sec = { kind: "feed", variant: c?.variants[0] ?? "", props: JSON.parse(JSON.stringify(c?.defaults ?? {})) };
      sec.id = S.nextInstanceId("feed"); // pre-assign (the IRIS-C5 pattern)
      list.push(sec);
      state.working[sec.id] = { ...patch };
      S.record("ig: placed feed with " + profile.handle + " (" + reels.length + " reels)");
    }
    S.scheduleCompose();
  }
  function renderIgPicker(host) {
    const box = S.el("div", { class: "lib-cat" }, "Instagram — captured profiles");
    const grid = S.el("div", { class: "ig-profiles" });
    box.append(grid);
    host.append(box);
    igProfiles().then((rows) => {
      if (!rows.length) {
        grid.append(S.el("div", { class: "layer-empty" }, "the harvest holds no profiles yet"));
        return;
      }
      for (const p of rows) {
        const card = S.el("button", { class: "ig-profile", type: "button", title: p.business + " — attach " + (p.reels?.length ?? 0) + " reels" });
        card.append(S.el("span", { class: "ig-handle" }, "@" + p.handle));
        card.append(S.el("span", { class: "ig-meta" }, p.business + (p.city ? " · " + p.city : "")));
        card.append(S.el("span", { class: "ig-count" }, (p.followers ?? 0) + " followers" + (p.reels?.length ? " · " + p.reels.length + " reels" : "")));
        card.addEventListener("click", () => attachReels(p));
        grid.append(card);
      }
    });
  }

  // Place or configure a citizen with a specific variant, props override, and
  // optional style override when a user clicks a visual preset in Column 3.
  S.placePreset = (kind, variant, presetProps, presetStyle) => {
    const c = state.citizens.find((x) => x.kind === kind);
    if (!c) return;
    const v = variant || c.variants[0] || "";
    const props = { ...JSON.parse(JSON.stringify(c.defaults ?? {})), ...(presetProps || {}) };
    // Respect single-popup page limit: update existing popup if one is already placed
    if (kind === "popup") {
      const existing = (state.model.slots.main ?? []).find((s) => s.kind === "popup");
      if (existing) {
        existing.variant = v;
        existing.props = props;
        if (existing.id) state.working[existing.id] = JSON.parse(JSON.stringify(props));
        state.selectedKind = kind;
        state.selectedVariant = v;
        state.selectedId = existing.id ?? null;
        S.record?.("preset: updated popup (" + v + ")");
        S.renderInspector?.();
        S.scheduleCompose();
        return;
      }
    }
    const slot = kind === "navbar" ? "header" : "main";
    const list = state.model.slots[slot] ?? (state.model.slots[slot] = []);
    const id = S.nextInstanceId ? S.nextInstanceId(kind) : (kind + "-" + (list.length + 1));
    const sec = { id, kind, variant: v, props };
    if (presetStyle) sec.style = { ...presetStyle };
    list.push(sec);
    state.working[id] = JSON.parse(JSON.stringify(props));
    state.selectedKind = kind;
    state.selectedVariant = v;
    state.selectedId = id;
    S.record?.("add: " + c.name + (v ? " (" + v + ")" : ""));
    S.renderLayers?.();
    S.renderInspector?.();
    S.scheduleCompose();
    S.focusSelected?.();
  };

  function makeSectionHead(title, tip) {
    const h = S.el("div", { class: "wx-spec-head" });
    h.append(S.el("span", { class: "wx-spec-title" }, title));
    h.append(S.el("span", { class: "wx-spec-info", title: tip || title, "aria-label": "Info" }, "i"));
    return h;
  }

  function wirePresetCard(el, kind, variant, props, style) {
    el.classList.add("lib-item");
    el.draggable = true;
    el.dataset.kind = kind;
    if (variant) el.dataset.variant = variant;
    el.addEventListener("click", () => {
      const c = state.citizens.find((x) => x.kind === kind);
      if (!c) return;
      // Select & bind for existing probes, or place preset if none of this kind exists yet
      const already = (state.model.slots.main ?? []).find((s) => s.kind === kind);
      if (already && !props && !style && (!variant || variant === c.variants[0])) {
        S.selectCitizen(c);
      } else {
        S.placePreset(kind, variant, props, style);
      }
      renderLibrary();
    });
    el.addEventListener("dragstart", (e) => {
      if (e.dataTransfer) {
        e.dataTransfer.setData("text/nn-citizen", kind);
        e.dataTransfer.effectAllowed = "copy";
      }
    });
    return el;
  }

  // ---- Screenshot #1: Switch (8 visual designs) + Signature Input ----
  function renderSwitchAndSignatureSpecimen(host) {
    host.append(makeSectionHead("Switch", "Toggle switches for settings and forms — 8 visual styles"));
    const swGrid = S.el("div", { class: "wx-switch-grid" });
    const switches = [
      { v: "switch", cls: "sw-blue", label: "Classic Blue" },
      { v: "line-knob", cls: "sw-line-knob", label: "Minimal Track" },
      { v: "outline-purple", cls: "sw-outline-purple", label: "Violet Outline" },
      { v: "square-check", cls: "sw-square-check", label: "Green Check" },
      { v: "dark-pill", cls: "sw-dark-pill", label: "Charcoal Pill" },
      { v: "coral-pill", cls: "sw-coral-pill", label: "Coral Soft" },
      { v: "square-mono", cls: "sw-square-mono", label: "Mono Square" },
      { v: "line-ring", cls: "sw-line-ring", label: "Teal Ring" },
    ];
    for (const s of switches) {
      const btn = S.el("button", { type: "button", class: "wx-sw-item " + s.cls, title: "Add " + s.label + " Switch" });
      btn.append(S.el("span", { class: "wx-sw-track" }, S.el("i", { class: "wx-sw-thumb" })));
      wirePresetCard(btn, "ui-toggle", s.v, { label: s.label, on: "on" });
      swGrid.append(btn);
    }
    host.append(swGrid);

    host.append(makeSectionHead("Signature Input", "Let visitors draw and submit their signature"));
    const sigWrap = S.el("div", { class: "wx-sig-list" });
    for (const st of [
      { v: "pad", cls: "sig-classic", label: "Your Signature" },
      { v: "teal", cls: "sig-teal", label: "Your Signature" },
    ]) {
      const card = S.el("div", { class: "wx-sig-card " + st.cls, title: "Add Signature Input" });
      card.append(
        S.el("div", { class: "wx-sig-label" }, st.label),
        S.el("div", { class: "wx-sig-box" }, S.el("div", { class: "wx-sig-line" })),
        S.el("div", { class: "wx-sig-clear" }, "Clear"),
      );
      wirePresetCard(card, "ui-signature", st.v, { label: st.label, clearLabel: "Clear" });
      sigWrap.append(card);
    }
    host.append(sigWrap);
  }

  // ---- Screenshot #2: Text & Icon Buttons gallery ----
  function renderButtonsSpecimen(host) {
    host.append(makeSectionHead("Text & Icon Buttons", "Click any button style to add it to your page"));
    const grid = S.el("div", { class: "wx-btn-gallery" });
    const presets = [
      { v: "cta", cls: "wxb-dark", text: "View More", style: { bg: "#202226", textColor: "#ffffff", radius: 0 } },
      { v: "ghost", cls: "wxb-plain", text: "Read More" },
      { v: "framed", cls: "wxb-framed", text: "S E N D" },
      { v: "pill-arrow", cls: "wxb-shop", text: "SHOP  ⟶" },
      { v: "ghost", cls: "wxb-caps", text: "V I E W   A L L" },
      { v: "cta", cls: "wxb-teal", text: "DOWNLOAD", style: { bg: "#0c3c4c", textColor: "#ffffff", radius: 0 } },
      { v: "soft", cls: "wxb-join", text: "JOIN US" },
      { v: "outline", cls: "wxb-letsgo", text: "Let's Go" },
      { v: "cta", cls: "wxb-botanical", text: "J O I N   U S", style: { bg: "#6d9aa6", textColor: "#ffffff", radius: 2 } },
    ];
    for (const p of presets) {
      const b = S.el("button", { type: "button", class: "wx-btn-specimen " + p.cls, title: "Add button: " + p.text });
      b.textContent = p.text;
      wirePresetCard(b, "button", p.v, { label: p.text.replace(/\s+/g, " ").trim(), href: "#contact" }, p.style);
      grid.append(b);
    }
    // Icon circle row from Screenshot #2
    const iconRow = S.el("div", { class: "wx-btn-icons-row" });
    for (const [glyph, bg, lab] of [
      ["📄", "#1877f2", "Document"],
      ["⌂", "#6886c5", "Home"],
      ["⌃", "#4a6b7c", "Top"],
      ["✉", "#9ab3c6", "Email"],
      ["🛍", "#a3b8aa", "Shop"],
    ]) {
      const ib = S.el("button", { type: "button", class: "wx-icon-circle", style: "background:" + bg, title: "Add " + lab + " icon button" }, glyph);
      wirePresetCard(ib, "button", "soft", { label: glyph + " " + lab, href: "#contact" });
      iconRow.append(ib);
    }
    host.append(grid, iconRow);
  }

  // ---- Screenshot #3: Popular Embeds + Single Video Players + Lottie ----
  function renderEmbedsSpecimen(host) {
    host.append(makeSectionHead("Popular Embeds", "Embed custom HTML, external sites, or custom elements"));
    const list = S.el("div", { class: "wx-embed-list" });
    for (const row of [
      { v: "html", badge: "</>", color: "#5cb85c", title: "Embed HTML", desc: "Add widgets and apps to your site using HTML code." },
      { v: "site", badge: "www", color: "#00a896", title: "Embed a site", desc: "Display an external website in a window on your site." },
      { v: "custom", badge: "{...}", color: "#e65100", title: "Custom element", desc: "Display custom elements using snippets of code." },
    ]) {
      const card = S.el("div", { class: "wx-embed-row" });
      const circle = S.el("div", { class: "wx-embed-circle", style: "color:" + row.color }, row.badge);
      const copy = S.el("div", { class: "wx-embed-copy" });
      copy.append(
        S.el("div", { class: "wx-embed-name" }, row.title),
        S.el("div", { class: "wx-embed-desc" }, row.desc + " "),
      );
      const plus = S.el("span", { class: "wx-embed-plus", "aria-hidden": "true" }, "+");
      card.append(circle, copy, plus);
      wirePresetCard(card, "embed", row.v, { mode: row.v, title: row.title });
      list.append(card);
    }
    host.append(list);

    host.append(makeSectionHead("Single Video Players", "Upload your own video or embed YouTube/Vimeo"));
    const vidCard = S.el("div", { class: "wx-video-specimen" });
    vidCard.append(
      S.el("div", { class: "wx-video-stage" }, S.el("span", { class: "wx-video-play" }, "▶")),
      S.el("div", { class: "wx-video-cap" }, "Video Upload"),
    );
    wirePresetCard(vidCard, "video", "single");
    host.append(vidCard);

    host.append(makeSectionHead("Lottie Vector Animations", "Scalable vector motion graphics"));
    const lotRow = S.el("div", { class: "wx-lottie-row" });
    for (const [v, lab] of [["pulse", "Pulse Ring"], ["orbit", "Orbit Planet"], ["wave", "Sine Wave"]]) {
      const chip = S.el("button", { type: "button", class: "wx-lottie-chip" }, "✦ " + lab);
      wirePresetCard(chip, "lottie", v, { caption: lab });
      lotRow.append(chip);
    }
    host.append(lotRow);
  }

  // ---- Screenshot #4: Themed Text (H1-H6, Paragraphs, Titles, Collapsible, Marquee, Mask) ----
  function renderTextSpecimen(host) {
    host.append(makeSectionHead("Themed Text", "Click a heading or paragraph style to place it on the canvas"));
    const stack = S.el("div", { class: "wx-text-stack" });
    const headings = [
      { tag: "h1", label: "Add Heading 1", size: 28, weight: 700 },
      { tag: "h2", label: "Add Heading 2", size: 23, weight: 700 },
      { tag: "h3", label: "Add Heading 3", size: 19, weight: 700 },
      { tag: "h4", label: "Add Heading 4", size: 16, weight: 700 },
      { tag: "h5", label: "Add Heading 5", size: 14, weight: 700 },
      { tag: "h6", label: "Add Heading 6", size: 12.5, weight: 700 },
    ];
    for (const h of headings) {
      const item = S.el("button", {
        type: "button",
        class: "wx-text-heading",
        style: `font-size:${h.size}px;font-weight:${h.weight}`,
      }, h.label);
      // Use h2 on canvas when a hero already owns the page's single h1
      const hasH1 = (state.model.slots.main ?? []).some((s) => s.kind === "hero" || (s.kind === "text" && s.props?.tag === "h1"));
      const safeTag = h.tag === "h1" && hasH1 ? "h2" : h.tag;
      wirePresetCard(item, "text", "block", { text: h.label, tag: safeTag }, { fontSize: h.size, fontWeight: h.weight });
      stack.append(item);
    }
    for (const [cls, sz, wt] of [
      ["wx-para-lg", 14, 400],
      ["wx-para-md", 12.5, 400],
      ["wx-para-sm", 11.5, 700],
    ]) {
      const p = S.el("button", { type: "button", class: "wx-text-para " + cls, style: `font-size:${sz}px;font-weight:${wt}` },
        "I'm a paragraph. Click here to add your own text and edit me. It's easy.");
      wirePresetCard(p, "text", "block", { text: "I'm a paragraph. Click here to add your own text and edit me. It's easy.", tag: "p" }, { fontSize: sz, fontWeight: wt });
      stack.append(p);
    }
    host.append(stack);

    host.append(makeSectionHead("Titles & Text Effects", "Display titles, collapsible text, marquee ticker, and gradient mask"));
    const titles = S.el("div", { class: "wx-text-stack" });
    const big = S.el("button", { type: "button", class: "wx-big-title" }, "Big Title");
    wirePresetCard(big, "text", "block", { text: "Big Title", tag: "h2" }, { fontSize: 42, fontWeight: 800 });
    const caps = S.el("button", { type: "button", class: "wx-caps-title" }, "C A P S   T I T L E");
    wirePresetCard(caps, "text", "block", { text: "CAPS TITLE", tag: "h3" }, { fontSize: 18, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase" });
    const colBtn = S.el("button", { type: "button", class: "wx-fx-card" }, "▾ Collapsible Text — Read more / Show less disclosure");
    wirePresetCard(colBtn, "textfx", "collapsible");
    const mqBtn = S.el("button", { type: "button", class: "wx-fx-card" }, "⇄ Text Marquee — Continuous horizontal scrolling ticker");
    wirePresetCard(mqBtn, "textfx", "marquee");
    const mskBtn = S.el("button", { type: "button", class: "wx-fx-card wx-fx-mask" }, "✦ Text Mask — Gradient-clipped display headline");
    wirePresetCard(mskBtn, "textfx", "mask");
    titles.append(big, caps, colBtn, mqBtn, mskBtn);
    host.append(titles);
  }

  // ---- Screenshot #5 & #6: Layout Tools (Popups schematics & Flexboxes blueprints) ----
  function renderPopupsSpecimen(host) {
    host.append(makeSectionHead("Popups", "Lightbox modals and announcement overlays (1 per page)"));
    const list = S.el("div", { class: "wx-popup-list" });
    const popups = [
      { cls: "pop-center", heading: "Welcome Offer", body: "Sign up for updates and special studio releases.", openLabel: "Open modal" },
      { cls: "pop-banner", heading: "Don't miss out. Get notified about upcoming events.", body: "Limited seats available this month.", openLabel: "Get Notified" },
      { cls: "pop-split", heading: "Help us keep our ocean clean", body: "Join the coastal restoration initiative today.", openLabel: "Donate Now" },
      { cls: "pop-promo", heading: "Save 20%", body: "Use code STUDIO20 on your first session.", openLabel: "Shop Sale" },
    ];
    for (const p of popups) {
      const frame = S.el("div", { class: "wx-pop-frame " + p.cls });
      const bar = S.el("div", { class: "wx-pop-dots" }, "•••");
      const stage = S.el("div", { class: "wx-pop-stage" });
      const modal = S.el("div", { class: "wx-pop-modal" });
      modal.append(
        S.el("span", { class: "wx-pop-x" }, "×"),
        S.el("strong", {}, p.heading),
        S.el("span", { class: "wx-pop-cta" }, p.openLabel),
      );
      stage.append(modal);
      frame.append(bar, stage);
      wirePresetCard(frame, "popup", "modal", { heading: p.heading, body: p.body, openLabel: p.openLabel });
      list.append(frame);
    }
    host.append(list);
  }

  function renderFlexboxesSpecimen(host) {
    host.append(makeSectionHead("Flexboxes", "Responsive flex containers that adapt seamlessly to any screen size"));
    const grid = S.el("div", { class: "wx-flex-blueprints" });
    const specs = [
      { v: "rows", cls: "fb-rows", label: "3-Row Stack", props: { direction: "column", heading: "Stacked Flex Rows" } },
      { v: "columns", cls: "fb-2col", label: "Asymmetric 2-Col", props: { direction: "row", heading: "Two-Column Flexbox" } },
      { v: "columns", cls: "fb-3col", label: "3 Equal Columns", props: { direction: "row", heading: "Three-Column Flexbox" } },
      { v: "mosaic", cls: "fb-mosaic", label: "2×2 Mosaic Bento", props: { direction: "row", heading: "Mosaic Bento Flexbox" } },
    ];
    for (const sp of specs) {
      const box = S.el("button", { type: "button", class: "wx-fb-card " + sp.cls, title: sp.label });
      for (let i = 0; i < 4; i++) box.append(S.el("i", {}));
      wirePresetCard(box, "flexbox", sp.v, sp.props);
      grid.append(box);
    }
    host.append(grid);
  }

  // ---- Screenshot #7: Horizontal & Vertical Menus ----
  function renderMenusSpecimen(host) {
    host.append(makeSectionHead("Horizontal Menus", "Top navigation bars with active state styling"));
    const horiz = S.el("div", { class: "wx-menu-horiz" });
    for (const [i, lab] of ["Home", "About", "Gallery", "Contact"].entries()) {
      horiz.append(S.el("span", { class: i === 0 ? "on" : "" }, lab));
    }
    wirePresetCard(horiz, "menu", "horizontal");
    host.append(horiz);

    host.append(makeSectionHead("Vertical Menus", "Sidebar and stacked navigation menus"));
    const vGrid = S.el("div", { class: "wx-menu-vgrid" });
    for (const m of [
      { v: "vertical", cls: "vm-minimal", bg: "var(--accent)" },
      { v: "vertical-pills", cls: "vm-pills", bg: "#426a79" },
      { v: "vertical-boxed", cls: "vm-orange", bg: "#f9690e" },
      { v: "vertical-boxed", cls: "vm-royal", bg: "#1e56c5" },
      { v: "vertical-boxed", cls: "vm-dark", bg: "#222428" },
      { v: "vertical-boxed", cls: "vm-yellow", bg: "#f6e563" },
    ]) {
      const card = S.el("div", { class: "wx-vmenu-card " + m.cls });
      for (const [i, lab] of ["Home", "About", "Gallery", "Contact"].entries()) {
        card.append(S.el("span", { class: i === 0 ? "on" : "" }, lab));
      }
      wirePresetCard(card, "menu", m.v, { accentBg: m.bg });
      vGrid.append(card);
    }
    host.append(vGrid);
  }

  // ---- Screenshot #8: Wireframes Hero & Section cards ----
  function renderWireframesSpecimen(host) {
    host.append(makeSectionHead("Hero", "Clean wireframe layout starters ready for your copy"));
    const wfList = S.el("div", { class: "wx-wf-list" });
    const wf1 = S.el("div", { class: "wx-wf-card wf-center" });
    wf1.append(
      S.el("div", { class: "wx-wf-h" }, "Title Goes Here.\nClick to Edit and Add Your Own Text."),
      S.el("div", { class: "wx-wf-btns" }, S.el("span", { class: "ghost" }, "Learn More"), S.el("span", { class: "solid" }, "Contact Us")),
    );
    wirePresetCard(wf1, "stack", "vertical", {
      orientation: "vertical",
      spacing: 16,
      align: "center",
      items: "kicker:WIREFRAME HERO\nheading:Title Goes Here. Click to Edit and Add Your Own Text.\ntext:I'm a paragraph. Click here to add your own text and edit me. It's a great place for you to tell a story.\nbutton:Contact Us -> #contact",
    }, {
      bg: "linear-gradient(135deg, #e0e8ff 0%, #f6f7f2 100%)",
      pad: 56,
      radius: 12,
      align: "center",
    });
    const wf2 = S.el("div", { class: "wx-wf-card wf-split" });
    const left = S.el("div", { class: "wx-wf-art" });
    const right = S.el("div", { class: "wx-wf-copy" });
    right.append(
      S.el("div", { class: "wx-wf-h" }, "Write a Title Here"),
      S.el("div", { class: "wx-wf-p" }, "I'm a paragraph. Click here to add your own text and edit me."),
      S.el("span", { class: "ghost" }, "Explore"),
    );
    wf2.append(left, right);
    wirePresetCard(wf2, "container", "split", {
      eyebrow: "SPOTLIGHT WIREFRAME",
      heading: "Write a Title Here",
      body: "I'm a paragraph. Click here to add your own text and edit me. It's a great place for you to tell a story and let your users know a little more about you.",
      ctaLabel: "Explore",
      ctaHref: "#contact",
      bg: "#ffffff",
      radius: 12,
      pad: 44,
    });
    wfList.append(wf1, wf2);
    host.append(wfList);
  }

  function renderLibrary() {
    const host = S.$("#lib-host");
    if (!host) return;
    const panel = S.$("#tab-add");
    const search = S.$("#lib-search");
    const catalogue = libCat === CATALOGUE;
    const lane = catalogue ? "catalogue" : "builtins";
    panel.classList.toggle("canon-open", catalogue);
    if (!panel.dataset.libraryWired) {
      panel.dataset.libraryWired = "true";
      search.type = "search";
      search.setAttribute("aria-keyshortcuts", "/");
      search.title = "Focus search from this shelf (/)";
      search.parentElement.append(S.el("kbd", { class: "canon-search-key", "aria-hidden": "true" }, "/"));
      search.addEventListener("input", () => {
        if (libCat === CATALOGUE) {
          searches.catalogue = search.value;
          S.canonLibrary?.search(search.value);
        } else {
          searches.builtins = search.value;
          renderLibrary();
        }
      });
      // The canvas owns bare arrows, Delete and Escape on window. These keys
      // belong to the drawer while browsing, never to the selected section.
      panel.addEventListener("keydown", (e) => {
        // A shelf-local shortcut, not a global character binding. Text editing,
        // browser shortcuts and interactive component dialogs retain their keys.
        if (e.key === "/" && !e.defaultPrevented && !e.isComposing && !e.ctrlKey && !e.altKey && !e.metaKey &&
            !e.target.isContentEditable && !e.target.closest("input, textarea, [role=textbox], dialog, [role=dialog]")) {
          e.preventDefault(); e.stopPropagation(); search.focus(); return;
        }
        if (["ArrowUp", "ArrowDown", "Delete", "Backspace", "Escape"].includes(e.key)) e.stopPropagation();
      });
      S.$("#tab-add-btn")?.addEventListener("click", (e) => {
        if (e.detail !== 0 || document.activeElement !== e.currentTarget) return;
        const opener = e.currentTarget;
        requestAnimationFrame(() => { if (document.activeElement === opener && panel.getClientRects().length) search.focus(); });
      });
    }
    search.placeholder = catalogue ? "Search catalogue" : "Search elements";
    search.setAttribute("aria-label", search.placeholder);
    if (search.value !== searches[lane]) search.value = searches[lane];
    renderCatTabs();

    const closeBtn = S.$("#wx-add-close");
    if (closeBtn && !closeBtn.__wired) {
      closeBtn.__wired = true;
      closeBtn.addEventListener("click", () => {
        document.querySelector(".panel#left")?.classList.add("wx-collapsed");
        const opener = S.$("#tab-add-btn");
        opener?.setAttribute("aria-pressed", "false");
        opener?.focus();
      });
    }
    const helpBtn = S.$("#wx-add-help");
    if (helpBtn && !helpBtn.__wired) {
      helpBtn.__wired = true;
      helpBtn.addEventListener("click", () => {
        S.flash?.(libCat === CATALOGUE ? "Search or filter the catalogue. Preview opens a component; Insert adds it to your page." : "Click any preset to add it to the page, or drag it into a slot.");
      });
    }
    if (catalogue) {
      if (S.canonLibrary) S.canonLibrary.show(host, search.value);
      else host.replaceChildren(S.el("p", {}, "The catalogue is unavailable. Choose another shelf to browse built-in elements."));
      return;
    }
    S.canonLibrary?.hide();
    host.replaceChildren();

    const site = (new URLSearchParams(location.search).get("slug") || S.$("#slug-input")?.value || "site").split("~")[0] || "site";
    const libs = S.assetLibs ? S.assetLibs(site) : [];
    if (S.syncAssets) S.syncAssets(() => { if (S.$("#lib-host")) renderLibrary(); });
    const assets = libs.flatMap((l) => l.assets ?? []);
    if (assets.length && libCat === "Assets") {
      host.append(S.el("div", { class: "lib-cat" }, "Your saved assets"));
      for (const lib of libs) {
        const libAssets = lib.assets ?? [];
        if (!libAssets.length) continue;
        host.append(S.el("div", { class: "asset-lib-name" }, lib.name + " · " + libAssets.length));
        const grid = S.el("div", { class: "assets-grid" });
        for (const a of libAssets) {
          const tile = S.el("button", { class: "asset-tile", type: "button", title: a.name + " · " + a.model.kind });
          tile.append(S.el("span", { class: "asset-kind" }, a.model.kind), S.el("span", { class: "asset-name" }, a.name));
          tile.addEventListener("click", () => {
            S.insertAsset(a);
            S.record("assets: inserted " + a.name + " from " + lib.name);
          });
          grid.append(tile);
        }
        host.append(grid);
      }
    }

    const q = (S.$("#lib-search")?.value ?? "").trim().toLowerCase();

    // Render Wix Studio visual preset galleries in Column 3 based on the active
    // category/subcategory (when not filtering by search query). When a dedicated
    // Wix specimen gallery renders, we do NOT append redundant mini-iframe boxes
    // below it.
    let specimenHandled = false;
    if (!q) {
      if (libCat === "Input" && (libSubcat === "inp-switch" || libSubcat === "inp-signature")) {
        renderSwitchAndSignatureSpecimen(host);
        specimenHandled = true;
      } else if (libCat === "Button" || libSubcat === "btn-text-icon" || libSubcat === "qa-buttons") {
        renderButtonsSpecimen(host);
        specimenHandled = true;
      } else if (libCat === "Embed & Social" || libSubcat === "emb-popular") {
        renderEmbedsSpecimen(host);
        specimenHandled = true;
      } else if (libCat === "Text" || libSubcat === "txt-themed" || libSubcat === "qa-text") {
        renderTextSpecimen(host);
        specimenHandled = true;
      } else if (libSubcat === "lt-popups") {
        renderPopupsSpecimen(host);
        specimenHandled = true;
      } else if (libSubcat === "lt-flexboxes") {
        renderFlexboxesSpecimen(host);
        specimenHandled = true;
      } else if (libCat === "Menu & Search" || libSubcat === "mnu-vert") {
        renderMenusSpecimen(host);
        specimenHandled = true;
      } else if (libCat === "Wireframes") {
        renderWireframesSpecimen(host);
        specimenHandled = true;
      } else if (libCat === "Quick Add" && libSubcat === "qa-all") {
        renderTextSpecimen(host);
        renderButtonsSpecimen(host);
        renderFlexboxesSpecimen(host);
        renderSwitchAndSignatureSpecimen(host);
        specimenHandled = true;
      }
    }

    let rendered = host.querySelectorAll(".lib-item").length;
    if (!specimenHandled) {
      const activeGroups = subcatsForCat(libCat);
      const activeItem = activeGroups.flatMap((g) => g.items).find((it) => it.id === libSubcat);
      const allowedKinds = !q && activeItem?.kinds ? new Set(activeItem.kinds) : null;

      const groups = {};
      for (const c of state.citizens) {
        if (q && !c.kind.includes(q) && !c.name.toLowerCase().includes(q) && !(c.category || "").toLowerCase().includes(q)) continue;
        if (allowedKinds && !allowedKinds.has(c.kind)) continue;
        const cat = c.category ?? "Sections";
        if (!allowedKinds && libCat !== "All" && libCat !== "Quick Add" && cat !== libCat) continue;
        (groups[cat] ??= []).push(c);
      }

      for (const [cat, list] of Object.entries(groups)) {
        if (!list || !list.length) continue;
        host.append(S.el("div", { class: "lib-cat" }, cat));
        const tileGrid = S.el("div", { class: "wx-live-grid" });
        for (const c of list) {
          const n = S.el("div", { class: "lib-item" + (state.selectedKind === c.kind ? " selected" : "") });
          n.draggable = true;
          n.dataset.kind = c.kind;
          const cap = S.el("div", { class: "cap" });
          cap.append(S.el("span", { class: "kind" }, c.name));
          n.append(cap);
          const big = makeThumb(c, c.variants[0] ?? "", false);
          n.insertBefore(big, cap);
          n.addEventListener("click", () => { S.placePreset(c.kind, c.variants[0] ?? ""); renderLibrary(); });
          n.addEventListener("dragstart", (e) => {
            if (e.dataTransfer) {
              e.dataTransfer.setData("text/nn-citizen", c.kind);
              e.dataTransfer.effectAllowed = "copy";
            }
          });
          tileGrid.append(n);
          rendered++;
        }
        host.append(tileGrid);
      }
    }

    if (libCat === "Assets" && libSubcat === "assets-ig") renderIgPicker(host);
    if (!rendered && !assets.length) {
      host.append(S.el("div", { class: "kiln-empty" },
        q ? "No elements match \u201C" + q + "\u201D." : "Nothing in this category yet."));
    }
  }

  S.selectCitizen = (c) => {
    state.selectedKind = c.kind;
    state.selectedVariant = c.variants[0] ?? "";
    S.bindKindSelection(c.kind);
    S.renderInspector();
    S.scheduleCompose();
  };

  S.renderLibrary = renderLibrary;
})();
