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
