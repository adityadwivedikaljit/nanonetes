// studio/js/save.js — save/load: the MODEL walks the plane route and the
// server composes the bytes (the preview's wiring script never crosses);
// the server refuses malformed models and illegal slugs by name.
(() => {
  const S = window.Studio;
  const { state } = S;

  S.flash = (msg) => { S.$("#saved-state").textContent = msg; };

  // ---- PKG-031: the dirty state — lastSavedModel vs the composed model ----
  //
  // The compare point is the compose funnel: runCompose merges the drafts into
  // slots[*].props and rewrites state.model, so one JSON equality per compose
  // catches structural edits AND prop edits. The first compose ever seeds the
  // baseline (the same "first entry is the base" rhythm as the journal), a
  // successful real save re-baselines, and a draft save never does — a draft
  // is not a save.
  let lastSavedModel = null;
  // Package 2 (Wix parity gate): the top-bar word is NEVER blank. Wix shows a
  // permanent status; ours reads "Autosaved" when the composed model equals the
  // last save (or the seeded baseline) and "unsaved" the moment it drifts.
  const setAutosaveWord = (dirty) => {
    const a = S.$("#autosaved-state");
    if (a) a.textContent = dirty ? "unsaved" : "Autosaved";
  };
  const markSaved = () => {
    lastSavedModel = JSON.stringify(state.model);
    state.dirty = false;
    S.$("#dirty-state").classList.add("hidden");
    setAutosaveWord(false);
  };
  S.isDirty = () => !!state.dirty;
  S.dirtyCheck = () => {
    const cur = JSON.stringify(state.model);
    if (lastSavedModel === null) { lastSavedModel = cur; state.dirty = false; setAutosaveWord(false); return false; }
    state.dirty = cur !== lastSavedModel;
    S.$("#dirty-state").classList.toggle("hidden", !state.dirty);
    setAutosaveWord(state.dirty);
    return state.dirty;
  };

  // ---- PKG-032: the draft autosave — a 2s-debounced shadow save ----
  //
  // Armed from the same compose funnel (bursts keep pushing the timer). The
  // draft key is "draft-" + the slug, NEVER the real slug — an autosave can
  // never overwrite a published site. The save slug law is mirrored client-
  // side so a doomed post (no slug, or an illegal one) is skipped silently —
  // the real Save button is where refusals surface. Stateful only in time:
  // nothing here touches the model.
  const DRAFT_LAW = /^[a-z0-9]+(-[a-z0-9]+)*(~[a-z0-9]+(-[a-z0-9]+)*)?$/; // slug.ts, mirrored
  let draftTimer = 0;
  S.scheduleDraftSave = () => {
    clearTimeout(draftTimer);
    if (!S.isDirty()) return;
    draftTimer = setTimeout(() => { void S.saveDraft(); }, 2000);
  };
  S.saveDraft = async () => {
    if (!S.isDirty()) return;
    const slug = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
    const key = "draft-" + slug;
    if (!DRAFT_LAW.test(key)) return;
    let r;
    try {
      const dr = await fetch("/api/save", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ slug: key, model: state.model }) });
      if (!dr.ok) return; // edge mode: no persistence backend — the draft lives in this tab only
      r = await dr.json();
    } catch {
      S.flash("draft save failed — offline?");
      return;
    }
    if (r.ok) {
      S.flash("draft saved " + new Date().toTimeString().slice(0, 5));
      // Wix Studio's grammar: the autosave is a permanent top-bar word
      const a = S.$("#autosaved-state");
      if (a) a.textContent = "Autosaved " + new Date().toTimeString().slice(0, 5);
    }
    else S.flash("draft save refused: " + (r.error ?? ""));
  };

  // the auth header: the edge save gate verifies the owner's Firebase token —
  // an anonymous save is refused by name, not silently
  const authHeaders = async () => {
    const headers = { "content-type": "application/json" };
    try {
      const tok = await window.NN_AUTH?.user?.getIdToken?.();
      if (tok) headers.authorization = "Bearer " + tok;
    } catch { /* signed out: the save posts bare and the gate answers honestly */ }
    return headers;
  };

  S.saveSlug = async () => {
    const slug = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
    if (!slug) { S.flash("type a slug first"); return; }
    await S.runCompose();
    const site = slug.split("~")[0] || slug;
    // PUBLISH is SITE-LEVEL — Wix: "Click Publish at the top right of the
    // editor to make your changes live." The current page's live model plus
    // every page in the site registry (with the site menu applied) are written
    // in one act. Before this, Publish saved only the open page, so a new page
    // never reached the other pages' menus.
    //   https://support.wix.com/en/article/studio-editor-saving-previewing-and-publishing-your-site
    let sr = await fetch("/api/publish/" + encodeURIComponent(site), {
      method: "POST", headers: await authHeaders(),
      body: JSON.stringify({ slug, model: window.__studioState.model }),
    });
    if (sr.status === 401) {
      const e = await sr.json().catch(() => ({}));
      S.flash(e.error ?? "log in as the site's owner to publish");
      return { ok: false, error: e.error ?? "unauthorized" };
    }
    // An older deployment has no site-publish route: fall back to the
    // single-page save, and say so honestly rather than pretending it was
    // site-wide.
    let fallbackNote = "";
    if (!sr.ok && (sr.status === 404 || sr.status === 405)) {
      sr = await fetch("/api/save", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ slug, model: window.__studioState.model }) });
      fallbackNote = " (this page only — site publish unavailable here)";
      if (sr.status === 401) {
        const e = await sr.json().catch(() => ({}));
        S.flash(e.error ?? "log in as the site's owner to save");
        return { ok: false, error: e.error ?? "unauthorized" };
      }
    }
    if (!sr.ok) return { ok: false, error: "save unavailable on this deployment (no persistence backend)" };
    const r = await sr.json();
    if (r.ok) {
      const badge = S.$("#laws-status");
      const lr = r.lawReport;
      if (lr) {
        badge.textContent = lr.ok ? "laws · clean · " + lr.checks : "laws · " + lr.violationsCount + " violations";
        badge.classList.toggle("bad", !lr.ok);
      }
      if (Array.isArray(r.published)) {
        const failed = Array.isArray(r.skipped) && r.skipped.length;
        S.flash(lr && lr.ok
          ? "published " + r.published.length + " page" + (r.published.length === 1 ? "" : "s") + " · laws clean·" + lr.checks + (failed ? " · " + r.skipped.length + " skipped" : "")
          : "published " + r.published.length + " page" + (r.published.length === 1 ? "" : "s") + " · " + (lr ? lr.violationsCount + " violations" : "laws not run") + (failed ? " · " + r.skipped.length + " skipped" : ""));
      } else if (lr) {
        S.flash(lr.ok ? "saved · laws clean·" + lr.checks + fallbackNote : "saved · " + lr.violationsCount + " violations" + fallbackNote);
      } else {
        // the edge runs no law battery — the badge says where the save lives
        badge.textContent = "saved · edge";
        badge.classList.remove("bad");
        S.flash("saved · edge (the laws judge on the full deployment)" + fallbackNote);
      }
      markSaved(); // PKG-031: the real save is the re-baseline — dirty clears here and only here
      S.updateDomainStrip?.(site); // G9: the site's live URL, only after a real save
    } else {
      S.flash("publish refused: " + (r.error ?? ""));
    }
  };

  // G9 author-facing half: the domain strip — the site's live subdomain,
  // inline above the canvas, shown ONLY when the site actually saved (a
  // retyped slug hides it until the next save — an unsaved URL is a lie)
  S.updateDomainStrip = (slugArg) => {
    const strip = S.$("#domain-strip");
    if (!strip) return;
    const slug = String(slugArg ?? S.$("#slug-input")?.value ?? "").trim();
    const site = slug.split("~")[0] || "";
    if (!site) { strip.classList.add("hidden"); return; }
    const url = "https://" + site + ".nanonetes.com";
    const a = S.$("#ds-url");
    a.textContent = url;
    a.href = url;
    strip.classList.remove("hidden");
  };
  S.$("#slug-input")?.addEventListener("input", () => S.updateDomainStrip(""));
  S.$("#ds-copy")?.addEventListener("click", async () => {
    const url = S.$("#ds-url")?.textContent ?? "";
    if (!url) return;
    try { await navigator.clipboard.writeText(url); S.flash("link copied — " + url); }
    catch { S.flash(url); } // private mode: the URL itself is the message
  });

  // Package 4: the Connect-domain CTA — a real action, not a dead link. The
  // studio has no self-serve DNS API, so the popover names the site's live URL
  // and opens a prefilled message to the studio (the same address the brand's
  // contact section uses). Honest: it does exactly what it says.
  S.$("#ds-connect")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const strip = S.$("#domain-strip");
    if (!strip) return;
    const open = strip.querySelector(".ds-pop");
    if (open) { open.remove(); return; }
    const url = S.$("#ds-url")?.textContent || "";
    const site = url.replace(/^https?:\/\//, "").replace(/\.nanonetes\.com$/, "");
    const pop = S.el("div", { class: "ds-pop", role: "dialog", "aria-label": "Connect a custom domain" });
    pop.append(S.el("div", { class: "ds-pop-title" }, "Connect a custom domain"));
    pop.append(S.el("div", { class: "ds-pop-note" },
      "Your site lives at " + url + ". To point your own domain at it, write to the studio — we set up the DNS with you."));
    const subject = "Connect a domain — " + site;
    const body = "Please connect my domain to " + url + ".";
    const mail = S.el("a", { class: "ds-pop-mail", href: "mailto:dwikaljit@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body) }, "Write to the studio");
    pop.append(mail);
    strip.append(pop);
    const onDoc = (ev) => { if (!pop.contains(ev.target) && ev.target !== S.$("#ds-connect")) { pop.remove(); document.removeEventListener("click", onDoc); } };
    document.addEventListener("click", onDoc);
  });

  // Package 2: seed the top-bar word at boot — never blank. The first compose
  // refines it (dirtyCheck), and a real Publish pins it to "Autosaved".
  setAutosaveWord(!!state.dirty);

  S.loadSlug = async (slug) => {
    const sb = S.$("#laws-status");
    // The working copy's READ path — Wix's editor reopens onto the autosaved
    // working copy ("Studio Editor sites are saved automatically, after every
    // change you make", support.wix.com/en/article/studio-editor-saving-
    // previewing-and-publishing-your-site). Our 2s autosave writes the shadow
    // record "draft-<slug>"; the server resolves draft-over-published
    // (handlers.loadWorkingCopy). The /api/site fallback keeps an older edge
    // honest (it has no /api/working) — it reads the published model only.
    let r = null;
    let source = "published";
    try {
      const wr = await fetch("/api/working/" + encodeURIComponent(slug), { headers: await authHeaders() });
      if (wr.ok) r = await wr.json();
    } catch { /* offline or an older deployment — fall through to the published route */ }
    if (!r || !r.ok || !r.model) {
      try {
        const lr = await fetch("/api/site/" + encodeURIComponent(slug));
        if (lr.ok) { const j = await lr.json(); if (j && j.ok && j.model) { r = j; source = "published"; } }
      } catch { /* no persistence backend at all */ }
    }
    if (!r || !r.ok || !r.model) {
      sb.textContent = "site load unavailable on this deployment (no persistence backend)";
      sb.classList.add("bad");
      return { ok: false, error: "site load unavailable on this deployment (no persistence backend)" };
    }
    source = r.source ?? source;
    state.model = r.model;
    S.seedWorking();
    S.$("#model-name").textContent = state.model.title || slug;
    S.updateDomainStrip?.(slug); // G9: a loaded site lives at its subdomain
    await S.runCompose();
    S.renderLayers();
    if (source === "draft") {
      // the autosave restored the working copy — say so, and where it stands:
      // the draft is NOT live until Publish writes the published slug
      sb.textContent = "restored your autosaved draft — Publish makes it live";
      sb.classList.remove("bad");
      S.flash("restored your autosaved draft");
    } else {
      sb.textContent = "loaded " + slug;
      sb.classList.remove("bad");
    }
    return { ok: true, source };
  };
})();
