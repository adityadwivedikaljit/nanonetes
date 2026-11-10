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

  // the category travels WITH the citizen (manifest) — the tabs derive
  // (O of SOLID round 2): a new citizen files itself, no UI edit.
  const tabsFor = () => ["All", ...[...new Set(state.citizens.map((c) => c.category ?? "Sections"))]];
  let libCat = "All";

  // Package 2 (Wix category grammar): every category carries its own glyph,
  // drawn as a mask so it tints with the label (accent when active). The map
  // is keyed by the citizen manifest's category; an unknown category falls to
  // the neutral square — never a blank chip.
  const _icon = (paths) => "url(\"data:image/svg+xml," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14' fill='none' stroke='black' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round'>" + paths + "</svg>") + "\")";
  const CAT_ICONS = {
    "All": _icon("<rect x='1.6' y='1.6' width='4.4' height='4.4' rx='1'/><rect x='8' y='1.6' width='4.4' height='4.4' rx='1'/><rect x='1.6' y='8' width='4.4' height='4.4' rx='1'/><rect x='8' y='8' width='4.4' height='4.4' rx='1'/>"),
    "Headers": _icon("<rect x='1.4' y='2' width='11.2' height='4' rx='1.2'/><path d='M3.6 4h2'/><path d='M1.4 9.4h11.2'/>"),
    "Sections": _icon("<rect x='1.4' y='1.4' width='11.2' height='4.2' rx='1'/><rect x='1.4' y='7.4' width='11.2' height='4.2' rx='1'/>"),
    "Media": _icon("<rect x='1.4' y='2' width='11.2' height='10' rx='1.4'/><circle cx='4.6' cy='5.2' r='1.1'/><path d='M2 11l3-3 2.2 2.2L9.6 8 12.6 11'/>"),
    "Forms": _icon("<rect x='1.4' y='1.6' width='11.2' height='2.6' rx='1'/><rect x='1.4' y='5.8' width='11.2' height='2.6' rx='1'/><rect x='1.4' y='10' width='6' height='2.4' rx='1'/>"),
    "Footer": _icon("<path d='M1.4 4.6h11.2'/><rect x='1.4' y='7.4' width='11.2' height='4.2' rx='1.2'/>"),
  };
  const iconFor = (cat) => CAT_ICONS[cat] ?? CAT_ICONS["Sections"];

  S.fitFrame = (frame, wrap) => {
    const w = wrap.clientWidth || 104;
    frame.style.transform = "scale(" + (w / 480) + ")";
  };

  function renderCatTabs() {
    const host = S.$("#cat-tabs");
    if (!host) return;
    host.replaceChildren();
    for (const c of tabsFor()) {
      const b = S.el("button", { "aria-pressed": String(libCat === c), "data-cat": c });
      b.style.setProperty("--ci", iconFor(c));
      b.append(S.el("span", {}, c));
      b.addEventListener("click", () => { libCat = c; renderCatTabs(); renderLibrary(); });
      host.append(b);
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

  // ISSUE-39 ground: the Pages registry — a per-site list of page names in
  // localStorage (nn-pages-<site>), honest and edge-safe like the recents.
  // The site's home page is the slug itself; further pages live as
  // <site>~<name> slugs. The store epic (#39's server slice) will lift these
  // into the saved artifact; the editor UX stands on this registry today.
  const siteKey = () => {
    const s = new URLSearchParams(location.search).get("slug") ?? "";
    return s.includes("~") ? s.split("~")[0] : s;
  };
  // ISSUE-64: the known pages of the open site — for link pickers
    // the registry's canonical shape is STRINGS (the panel pushes slugs);
  // tolerate object shapes defensively — a mapped-null page lies in pickers
  S.knownPages = () => ["home", ...readPages().map((x) => typeof x === "string" ? x : (x?.slug ?? null)).filter(Boolean)];
  const readPages = () => {
    try { return JSON.parse(localStorage.getItem("nn-pages-" + siteKey()) ?? "[]"); } catch { return []; }
  };
  const writePages = (list) => {
    try { localStorage.setItem("nn-pages-" + siteKey(), JSON.stringify(list)); } catch { /* private mode */ }
  };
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
        // home is the site itself — its removal is a file-tree decision,
        // never a panel click; the × exists for real pages only
        const del = S.el("span", { class: "page-del", title: "Delete this page and its saved model" }, "\u00d7");
        del.addEventListener("click", async (e) => {
          e.stopPropagation();
          // the saved model goes with the listing — an unlisted page that
          // still exists on disk is a lie the next boot would tell
          try { await fetch("/api/site/" + encodeURIComponent(site + "~" + name), { method: "DELETE" }); } catch { /* edge mode: no backend — the listing is all there is */ }
          writePages(readPages().filter((x) => x !== name));
          S.renderPagesPanel(host);
        });
        r.append(del);
      }
      grid.append(r);
    };
    row("home");
    for (const n of readPages()) row(n);
    const add = S.el("button", { class: "page-add", type: "button" }, "+ Add a page");
    add.addEventListener("click", () => {
      const name = prompt("The new page's name (lowercase, dashes):");
      if (!name) return;
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (!slug) return;
      const list = readPages();
      if (!list.includes(slug)) { list.push(slug); writePages(list); }
      S.renderPagesPanel(host);
    });
    grid.append(add);
  };

  // ISSUE-45: the media library — the site's shelves in one view: the
  // folder chips, the tiles with their usage truth (N× on the page), the
  // upload into the selected shelf, and the replace click (a selected
  // section with a picture takes the tile's path).
  S.renderMediaLibrary = async (hostArg) => {
    const host = hostArg ?? S.$("#media-host");
    if (!host) return;
    const slug = new URLSearchParams(location.search).get("slug") ?? S.$("#slug-input")?.value ?? "";
    host.replaceChildren(S.el("div", { class: "kiln-empty" }, "Opening the shelves…"));
    let files = [], folders = [];
    try {
      const r = await fetch("/api/studio/media-list?slug=" + encodeURIComponent(slug)).then((x) => x.json());
      if (r.ok) { files = r.files ?? []; folders = r.folders ?? []; }
    } catch { /* edge mode: the honest empty state below */ }
    // the usage truth: which paths the page actually carries
    const used = {};
    for (const arr of Object.values(state.model.slots)) {
      for (const sec of arr ?? []) {
        for (const v of Object.values(sec.props ?? {})) {
          if (typeof v === "string" && v.startsWith("assets/studio/")) used[v] = (used[v] ?? 0) + 1;
        }
      }
    }
    const selHasPicture = (() => {
      const sec = (state.model.slots.main ?? []).find((x) => x.id === state.selectedId);
      return !!(sec && Object.values(sec.props ?? {}).some((v) => typeof v === "string" && (v.startsWith("assets/studio/") || v.startsWith("data:image/"))));
    })();
    host.replaceChildren();
    host.append(S.el("div", { class: "insp-sec" }, "Media library"));
    const hint = S.el("div", { class: "kiln-empty" }, selHasPicture
      ? "Click a tile to swap it into the selected element."
      : "Select a section with a picture, then click a tile to swap it.");
    hint.style.marginBottom = "6px";
    host.append(hint);
    let folder = "";
    const chips = S.el("div", { class: "kiln-folders" });
    const grid = S.el("div", { class: "kiln-grid" });
    const draw = async () => {
      chips.replaceChildren();
      for (const [lab, val] of [["All", ""], ...folders.map((f) => [f, f])]) {
        const ch = S.el("button", { class: "kiln-folder" + (folder === val ? " on" : ""), type: "button" }, lab);
        ch.addEventListener("click", () => { folder = val; void draw(); });
        chips.append(ch);
      }
      grid.replaceChildren();
      // the shelf's own read: the list endpoint filters server-side
      try {
        const q = "/api/studio/media-list?slug=" + encodeURIComponent(slug) + (folder ? "&folder=" + encodeURIComponent(folder) : "");
        const r = await fetch(q).then((x) => x.json());
        if (r.ok) { files = r.files ?? []; folders = r.folders ?? []; }
      } catch { /* the honest empty state below */ }
      const shown = files;
      if (!shown.length) { grid.append(S.el("div", { class: "kiln-empty" }, "Nothing on this shelf yet.")); return; }
      for (const f of shown) {
        const n = used[f.path] ?? 0;
        const tile = S.el("button", { class: "kiln-tile", type: "button", title: f.path });
        const img = S.el("img", { alt: f.name });
        img.src = "/api/studio/media?slug=" + encodeURIComponent(slug) + "&name=" + encodeURIComponent(f.path.replace("assets/studio/", ""));
        tile.append(img, S.el("span", { class: "kiln-name" }, f.name + (n ? ` · ${n}×` : "")));
        tile.addEventListener("click", () => {
          const sec = (state.model.slots.main ?? []).find((x) => x.id === state.selectedId);
          if (!sec) return;
          // the media-typed props (the citizen's own spec) — a fresh picture
          // (src "") is as replaceable as a filled one
          const c = state.citizens.find((x) => x.kind === sec.kind);
          const mediaKeys = (c?.propSpecs ?? []).filter((p) => p.type === "media").map((p) => p.name);
          const filled = mediaKeys.find((k) => typeof sec.props?.[k] === "string" && sec.props[k]);
          const key = filled ?? mediaKeys[0];
          if (!key) return;
          // THE DRAFT IS THE WRITER'S INPUT: the rebuild merges
          // {...defaults, ...props, ...draft} — a model-only write loses to
          // the selection-seeded draft on the very next compose. Write both.
          sec.props[key] = f.path;
          state.working[sec.id] = { ...state.working[sec.id], [key]: f.path };
          S.record("media: replaced " + key + " with " + f.path);
          S.scheduleCompose(); S.renderInspector();
          void S.renderMediaLibrary();
        });
        grid.append(tile);
      }
    };
    draw();
    host.append(chips, grid);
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

  function renderLibrary() {
    const host = S.$("#lib-host");
    host.replaceChildren();
    renderCatTabs();
    // G5: the site's saved assets — the design snapshots, the click inserts
    // an independent copy (unlike the CMS bindings, which move together)
    const site = (new URLSearchParams(location.search).get("slug") || S.$("#slug-input")?.value || "site").split("~")[0] || "site";
    // the store rides the edge (assets.js): render the current truth, then
    // pull the KV list in the background — entries there re-render the tiles
    const libs = S.assetLibs ? S.assetLibs(site) : [];
    if (S.syncAssets) S.syncAssets(() => { if (S.$("#lib-host")) renderLibrary(); });
    const assets = libs.flatMap((l) => l.assets ?? []); // any asset at all?
    if (assets.length) {
      host.append(S.el("div", { class: "lib-cat" }, "Your saved assets"));
      // grouped by library — the named shelves their editor carries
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
    const q = (S.$("#lib-search")?.value ?? "").toLowerCase();
    const groups = {};
    let rendered = 0;
    for (const c of state.citizens) {
      if (q && !c.kind.includes(q) && !c.name.toLowerCase().includes(q)) continue;
      const cat = c.category ?? "Sections";
      if (libCat !== "All" && cat !== libCat) continue;
      (groups[cat] ??= []).push(c);
    }
    for (const cat of tabsFor().slice(1)) {
      const list = groups[cat];
      if (!list) continue;
      host.append(S.el("div", { class: "lib-cat" }, cat));
      for (const c of list) {
        const n = S.el("div", { class: "lib-item" + (state.selectedKind === c.kind ? " selected" : "") });
        n.draggable = true;
        const cap = S.el("div", { class: "cap" });
        cap.append(S.el("span", { class: "kind" }, c.name));
        n.append(cap);
        if (c.kind === "feed") {
          // ISSUE-64: the tile is uniform like every element — the layout
          // thumbs + playback toggles live in the INSPECTOR's LAYOUT group
          // for the placed gallery (one configuration surface, no clutter)
          const big = makeThumb(c, c.variants[0] ?? "", false);
          n.insertBefore(big, cap);
        } else if (c.variants.length <= 1) {
          const big = makeThumb(c, c.variants[0] ?? "", false);
          n.insertBefore(big, cap);
        } else {
          // ISSUE-48: ONE card per element — the variants live in the right
          // panel's LAYOUT group (the Wix grammar: one hero, its layout is a
          // property). The shelf is an ingredient shelf, not a menu of dishes.
          const big = makeThumb(c, c.variants[0] ?? "", false);
          n.insertBefore(big, cap);
        }
        n.addEventListener("click", () => { S.selectCitizen(c); renderLibrary(); });
        n.addEventListener("dragstart", (e) => {
          if (e.dataTransfer) {
            e.dataTransfer.setData("text/nn-citizen", c.kind);
            e.dataTransfer.effectAllowed = "copy";
          }
        });
        host.append(n);
        rendered++;
      }
    }
    // ISSUE-6/48: the picker sits BELOW the elements — the shelf is an
    // ingredient shelf first; the harvest connections live underneath.
    if ((libCat === "All" || libCat === "Media")) renderIgPicker(host);
    // Package 5: the honest empty state — a search that matches nothing (or a
    // category with no citizens) says so, instead of a blank panel.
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
