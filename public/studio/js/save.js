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
    const input = S.$('#slug-input');
    const local = document.querySelector('meta[name="studio-mode"][content="local"]');
    let slug = (input?.value || new URLSearchParams(location.search).get('slug') || '').trim();
    if (!slug && local && input) input.value = slug = 'untitled-' + crypto.randomUUID().slice(0, 8);
    const key = "draft-" + slug;
    if (!DRAFT_LAW.test(key)) return;
    let r;
    try {
      // One client owns the wire (StudioEngine.api). A refusal carries the
      // server's own words, which is what the author reads.
      await window.StudioEngine.api.site.save(key, state.model);
      r = { ok: true };
    } catch (e) {
      if (!(e instanceof window.StudioEngine.ApiError)) throw e; // a bug is not an offline draft
      S.flash(e.status === 0 ? "draft save failed — offline?" : "draft not saved: " + e.detail);
      return;
    }
    if (r.ok) {
      if (local && input?.value.trim() === slug) {
        const url = new URL(location.href);
        if (url.searchParams.get('slug') !== slug) {
          url.searchParams.delete('demo'); url.searchParams.delete('wizard');
          url.searchParams.set('slug', slug); history.replaceState(null, '', url);
        }
      }
      S.flash("draft saved " + new Date().toTimeString().slice(0, 5));
      // Wix Studio's grammar: the autosave is a permanent top-bar word
      const a = S.$("#autosaved-state");
      if (a) a.textContent = "Autosaved " + new Date().toTimeString().slice(0, 5);
    }
    else S.flash("draft save refused: " + (r.error ?? ""));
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
    // PUBLISH is SITE-LEVEL. One client owns the wire; a publish the server ran
    // answers with its envelope whatever it said (a plan that skipped every page
    // is HTTP 200 and ok: false), and a request the server refused throws with
    // its status and its own words.
    let r;
    let fallbackNote = "";
    try {
      r = await window.StudioEngine.api.site.publish(
        site, slug, window.__studioState.model, window.__studioState.siteCustom ?? [],
      );
    } catch (e) {
      if (!(e instanceof window.StudioEngine.ApiError)) throw e;
      if (e.status === 401) {
        S.flash(e.detail || "log in as the site's owner to publish");
        return { ok: false, error: e.detail || "unauthorized" };
      }
      // An older deployment has no site-publish route: fall back to the
      // single-page save, and say so honestly rather than pretending it was
      // site-wide.
      if (e.status !== 404 && e.status !== 405) {
        S.flash("publish refused: " + (e.detail || "save unavailable on this deployment (no persistence backend)"));
        return { ok: false, error: e.detail || "save unavailable on this deployment (no persistence backend)" };
      }
      try {
        await window.StudioEngine.api.site.save(slug, window.__studioState.model);
        r = { ok: true };
        fallbackNote = " (this page only — site publish unavailable here)";
      } catch (fallback) {
        if (!(fallback instanceof window.StudioEngine.ApiError)) throw fallback;
        S.flash(fallback.status === 401 ? (fallback.detail || "log in as the site's owner to save") : "publish refused: " + (fallback.detail || "save unavailable on this deployment (no persistence backend)"));
        return { ok: false, error: fallback.status === 401 ? (fallback.detail || "unauthorized") : (fallback.detail || "save unavailable on this deployment (no persistence backend)") };
      }
    }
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
    const local = document.querySelector('meta[name="studio-mode"][content="local"]');
    const url = local ? location.origin + '/site/' + encodeURIComponent(site) + '/' : "https://" + site + ".nanonetes.com";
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

  // ---- SITE-LEVEL custom code (Wix: Settings > Custom Code) ----------------
  //
  // "Add Code to Pages": All pages (including future pages) or Choose specific
  // pages. Site state, stored beside the page registry (/api/site-custom/
  // <site>), loaded with the page list and published with the site. The
  // composer merges each page's share; the page model never absorbs it.
  //   https://support.wix.com/en/article/wix-editor-embedding-custom-code-on-your-site
  S.siteSlug = () => {
    const slug = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
    return slug.split("~")[0] || "";
  };
  S.currentPageName = () => {
    const slug = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
    return slug.includes("~") ? slug.split("~").slice(1).join("~") : "home";
  };
  S.loadSiteCustom = async () => {
    const site = S.siteSlug();
    if (!site) { state.siteCustom = []; return []; }
    try {
      const { custom } = await window.StudioEngine.api.siteCustom.pull(site);
      state.siteCustom = custom;
      return custom;
    } catch (e) {
      // offline or a deployment without the route: no site code loads. Only a
      // refusal is swallowed; a bug is not mistaken for an empty registry.
      if (!(e instanceof window.StudioEngine.ApiError)) throw e;
    }
    state.siteCustom = [];
    return [];
  };
  S.saveSiteCustom = async () => {
    const site = S.siteSlug();
    if (!site) { S.flash("type a site slug first"); return { ok: false, error: "no site" }; }
    try {
      const { custom } = await window.StudioEngine.api.siteCustom.push(site, state.siteCustom);
      state.siteCustom = custom;
      return { ok: true };
    } catch (e) {
      if (!(e instanceof window.StudioEngine.ApiError)) throw e;
      if (e.status === 0) {
        // offline: the list stays in this tab; say so plainly, never pretend
        S.flash("custom code saved in this browser only (offline)");
        return { ok: false, error: "offline" };
      }
      S.flash("custom code refused: " + (e.detail || "the server said no"));
      return { ok: false, error: e.detail || "refused" };
    }
  };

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
      r = await window.StudioEngine.api.site.working(slug);
    } catch (e) {
      // offline, or an older deployment with no working route: fall through to
      // the published copy. Only a refusal falls through; a bug does not.
      if (!(e instanceof window.StudioEngine.ApiError)) throw e;
    }
    if (!r) {
      try {
        r = await window.StudioEngine.api.site.published(slug);
        source = "published";
      } catch (e) {
        if (!(e instanceof window.StudioEngine.ApiError)) throw e;
      }
    }
    if (!r) {
      sb.textContent = "site load unavailable on this deployment (no persistence backend)";
      sb.classList.add("bad");
      return { ok: false, error: "site load unavailable on this deployment (no persistence backend)" };
    }
    source = r.source ?? source;
    state.model = r.model;
    // the site's custom-code list loads WITH the page: a page that opens with
    // a site snippet must preview the bytes a publish would write
    await S.loadSiteCustom();
    S.seedWorking();
    S.$("#model-name").textContent = state.model.title || slug;
    if (source === 'draft') S.$('#domain-strip')?.classList.add('hidden');
    else S.updateDomainStrip?.(slug);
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
