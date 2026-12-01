// studio/js/state.js — the shared state, the API client, the DOM helpers,
// and the working-draft seeder (S round 2: one file per responsibility;
// cross-file calls go through the Studio namespace).
//
// PKG-013: working drafts re-key from per-KIND to per-INSTANCE. Every placed
// section carries a stable client-side id ("hero-3" — kind-based counter,
// max-scanned so add/remove cycles never collide), the working map keys by
// that id, and the selection carries it — two heroes can now hold two
// different headlines.
window.Studio = window.Studio || {};
(() => {
  const S = window.Studio;
  S.$ = (s) => document.querySelector(s);
  S.state = {
    citizens: [], templates: [], selectedKind: null, selectedId: null, selectedVariant: null, activeBp: "desktop",
    // the element catalog is the studio's floor: every Add path resolves a kind
    // against state.citizens. "loading" | "ready" | "failed" drives the canvas
    // posture (compose.js renderInvitation) so the studio never shows an empty
    // state that invites an action the catalog cannot satisfy.
    catalogStatus: "loading",
    catalogError: null,
    focusTarget: null,
    working: {},
    model: { title: "Untitled", theme: "beauty", layout: "single", slots: { main: [] } },
    // SITE-LEVEL custom code (Wix: Settings > Custom Code) — the "All pages /
    // Choose specific pages" list. Site state, never a page-model field; the
    // composer merges the page's share at compose time. Loaded beside the page
    // registry (save.js loadSiteCustom) and published with the site.
    siteCustom: [],
    wizard: { theme: "beauty", domain: null, features: [], fork: null, done: false },
    // PKG-027: the in-session command journal — one entry per committed
    // mutation (snapshot-on-compose; the engine below, the compose-time
    // wire in compose.js runCompose)
    journal: [], journalIndex: -1,
  };
  window.__studioState = S.state;

  // A boot API that 404s (a deploy missing assets/studio/*.json) answers with
  // the HTML 404 page, so r.json() throws "Unexpected token '<'" — a message
  // that names neither the URL nor the cause. expectJson turns that into a
  // named, actionable error at the fetch boundary, and marks a hard 4xx
  // `permanent` so the retry loop below fails fast on a genuinely missing
  // artifact while still riding out a transient blip.
  const expectJson = (label, url) => async (r) => {
    const type = r.headers.get("content-type") ?? "";
    if (!r.ok || !type.includes("json")) {
      const err = new Error(label + " failed to load (" + url + " → HTTP " + r.status + (type ? ", " + type : "") +
        ") — the deploy is missing the generated assets/studio/*.json boot APIs");
      err.permanent = r.status >= 400 && r.status < 500 && r.status !== 408 && r.status !== 429;
      throw err;
    }
    return r.json();
  };
  // The boot APIs are the studio's floor, so a transient network blip must not
  // brick the builder: revalidate (no-cache, so a fresh deploy is seen at once)
  // and retry with backoff. A permanent 4xx (a missing artifact) fails fast —
  // retrying a file that isn't there only wastes the user's time.
  const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
  const fetchJson = async (label, url, delays = [400, 1200, 2500]) => {
    for (let i = 0; ; i++) {
      try {
        return await expectJson(label, url)(await fetch(url, { cache: "no-cache" }));
      } catch (e) {
        if (e && e.permanent) throw e;
        if (i >= delays.length) throw e;
        await sleepMs(delays[i]);
      }
    }
  };
  S.api = {
    citizens: () => fetchJson("the element catalog", "/api/citizens"),
    templates: () => fetchJson("the template gallery", "/api/templates"),
    // the composer is in the browser (js/engine.js = the server's own
    // composeHandler bundled): one composer, two runtimes — the edge has no
    // server to POST to, and the local server keeps the route for the CLI.
    // The second argument is the site custom-code context (pageName + the
    // site registry) so the preview shows the same bytes a publish writes.
    compose: (model, site) => Promise.resolve(window.StudioEngine.composeHandler(model, site)),
  };

  S.el = (tag, attrs = {}, ...children) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
    for (const c of children) {
      if (c === undefined || c === null || c === "") continue;
      if (c instanceof Node) n.append(c);
      else n.append(String(c));
    }
    return n;
  };

  // the kind-scoped prototype scratch: a library pick with nothing placed yet
  // drafts here, and the section's first compose adopts it (compose.js)
  S.protoKey = (kind) => "@proto:" + kind;

  S.nextInstanceId = (kind) => {
    let max = 0;
    for (const sections of Object.values(S.state.model.slots)) {
      for (const sec of sections ?? []) {
        const n = typeof sec?.id === "string" && sec.id.startsWith(kind + "-")
          ? Number(sec.id.slice(kind.length + 1))
          : NaN;
        if (n > max) max = n;
      }
    }
    return kind + "-" + (max + 1);
  };

  S.ensureSectionIds = () => {
    for (const sections of Object.values(S.state.model.slots)) {
      for (const sec of sections ?? []) if (sec && !sec.id) sec.id = S.nextInstanceId(sec.kind);
    }
  };

  S.seedWorking = () => {
    S.ensureSectionIds();
    S.state.working = {};
    for (const sec of S.state.model.slots.main ?? []) {
      if (sec?.id) S.state.working[sec.id] = JSON.parse(JSON.stringify(sec.props));
    }
  };

  // ---- PKG-027: the in-session command journal (the undo/redo core) ----
  //
  // Rhythm: SNAPSHOT-ON-COMPOSE (the brief's escape hatch, taken). The compose
  // funnel is the one writer every mutation already rides — addToSlot, remove,
  // reorder, rename, variant pick, prop-edit bursts, theme change, reset all
  // end in scheduleCompose → runCompose — so one entry per drifted compose
  // journals every site without patching their files. The label is a shallow
  // slot diff ("edit: main +1/-0/~0 (hero), drafts ~1"). Per-site
  // S.record(label) stays the integrator's upgrade path for semantic labels:
  // call it AFTER the mutation commits, and the compose-time drift guard
  // records nothing twice (the derived fields are comparison-stripped, see
  // journalBare).
  //
  // Entry shape: { label, before, after } — full editor-state snapshots
  // { model, working }. The brief sketched model-only snapshots, but the
  // per-instance drafts live OUTSIDE the model (state.working, PKG-013) and
  // merge into the composed bytes at compose time — a model-only snapshot
  // cannot undo a headline edit. working is JSON too; snapshotting both is
  // the same cost, and undo/redo restore the editor whole.
  //
  // Bounds: undo at index 0 (the base) is a no-op; redo at the end (or on an
  // empty journal) is a no-op. A new entry after an undo truncates the redo
  // chain — the standard branch rule.

  // the full editor state in one deep snapshot (model + per-instance drafts)
  S.journalSnap = () => ({
    model: JSON.parse(JSON.stringify(S.state.model)),
    working: JSON.parse(JSON.stringify(S.state.working)),
  });

  // the SIGNIFICANT state for drift comparison: sec.props and sec.id are
  // DERIVED data — props re-merge from defaults ⊕ working at every compose,
  // and ids re-derive deterministically (nextInstanceId is max-scanned).
  // Stripping them from the comparison keeps real edits visible (kinds,
  // variants, labels, order, theme/layout/title, working) while compose
  // normalization noise (a placement's id materializing, the props merge)
  // never journals a phantom entry.
  S.journalBare = (snap) => {
    const model = JSON.parse(JSON.stringify(snap.model));
    for (const sections of Object.values(model.slots ?? {}))
      for (const sec of sections ?? []) { delete sec.props; delete sec.id; }
    return { model, working: snap.working };
  };

  S.sameSnap = (a, b) => JSON.stringify(S.journalBare(a)) === JSON.stringify(S.journalBare(b));

  // the human label: a shallow positional slot diff (added/removed/changed
  // counts, added kinds named), plus title/theme/layout and draft churn
  S.editLabel = (prev, next) => {
    const a = S.journalBare(prev), b = S.journalBare(next);
    const parts = [];
    const names = [...new Set([...Object.keys(a.model.slots ?? {}), ...Object.keys(b.model.slots ?? {})])];
    for (const name of names) {
      const p = a.model.slots?.[name] ?? [], q = b.model.slots?.[name] ?? [];
      let added = 0, removed = 0, changed = 0;
      const kinds = [];
      for (let i = 0; i < Math.max(p.length, q.length); i++) {
        const x = p[i], y = q[i];
        if (x && !y) removed++;
        else if (!x && y) { added++; kinds.push(y.kind); }
        else if (x && y && JSON.stringify(x) !== JSON.stringify(y)) changed++;
      }
      if (added || removed || changed) {
        let bit = name + " +" + added + "/-" + removed + "/~" + changed;
        if (kinds.length) bit += " (" + [...new Set(kinds)].join(", ") + ")";
        parts.push(bit);
      }
    }
    const pm = a.model, nm = b.model;
    if ((pm.title ?? "") !== (nm.title ?? "")) parts.push('title "' + (pm.title ?? "") + '"→"' + (nm.title ?? "") + '"');
    if ((pm.theme ?? "") !== (nm.theme ?? "")) parts.push("theme " + (pm.theme ?? "") + "→" + (nm.theme ?? ""));
    if ((pm.layout ?? "") !== (nm.layout ?? "")) parts.push("layout " + (pm.layout ?? "") + "→" + (nm.layout ?? ""));
    const pw = a.working ?? {}, nw = b.working ?? {};
    let drafts = 0;
    for (const k of new Set([...Object.keys(pw), ...Object.keys(nw)]))
      if (JSON.stringify(pw[k] ?? null) !== JSON.stringify(nw[k] ?? null)) drafts++;
    if (drafts) parts.push("drafts ~" + drafts);
    return parts.join(", ") || "touched";
  };

  // the push itself — the one writer behind BOTH S.record and recordCompose.
  // No-drift guard: if the editor state equals the current entry's after,
  // nothing happened — no entry. The branch rule truncates any abandoned redo
  // chain first.
  const pushEntry = (label) => {
    const st = S.state;
    const after = S.journalSnap();
    const prev = st.journalIndex >= 0 ? st.journal[st.journalIndex].after : null;
    if (prev && S.sameSnap(prev, after)) return false;
    if (st.journalIndex < st.journal.length - 1) st.journal.length = st.journalIndex + 1;
    st.journal.push({
      label,
      // the first entry ever is the base: its before IS its after, so undo
      // at index 0 (blocked anyway) would restore the same state
      before: prev ? JSON.parse(JSON.stringify(prev)) : JSON.parse(JSON.stringify(after)),
      after,
    });
    st.journalIndex = st.journal.length - 1;
    return true;
  };

  // a gesture's SEMANTIC record. It flags the entry as awaiting its compose:
  // runCompose normalises the slots AFTER this record (draft merges, id
  // minting), which used to drift the guard and push a SECOND generic entry —
  // one gesture, TWO ⌘Z. The flag lets recordCompose FOLD that normalisation
  // into this same entry. One gesture, one undo.
  let pendingSemantic = false;
  S.record = (label) => {
    const ok = pushEntry(label);
    pendingSemantic = ok; // only arm the fold when an entry was actually written
    return ok;
  };

  // the compose-time driver (compose.js calls it once per compose, after the
  // slots normalize and before the bytes compose — literally "before
  // composing"). The first entry ever is the base; every later one is an
  // "edit:" with the shallow diff as its label.
  S.recordCompose = () => {
    const st = S.state;
    const prev = st.journalIndex >= 0 ? st.journal[st.journalIndex].after : null;
    const now = S.journalSnap();
    if (prev && S.sameSnap(prev, now)) { pendingSemantic = false; return false; }
    // FOLD: this compose IS the gesture's own — re-snapshot the SAME entry's
    // after to the settled (normalised) state instead of pushing a second row
    if (pendingSemantic && st.journalIndex >= 0) {
      st.journal[st.journalIndex].after = now;
      pendingSemantic = false;
      return true;
    }
    pendingSemantic = false;
    return pushEntry(prev == null
      ? "base: " + (st.model.title || "untitled")
      : "edit: " + S.editLabel(prev, now));
  };

  S.canUndo = () => S.state.journalIndex > 0;
  S.canRedo = () => S.state.journalIndex < S.state.journal.length - 1;

  // the shared restore tail: recompose FIRST — the drift guard runs while the
  // state exactly equals the restored snapshot, so a jump never journals —
  // then the panels that read state outside the composed bytes. The panels
  // are other packages' files: called, never edited (the inspector refresh is
  // best-effort — a selection whose instance the jump removed is its domain).
  S.jumpRestore = (snap) => {
    const st = S.state;
    st.model = JSON.parse(JSON.stringify(snap.model));
    st.working = JSON.parse(JSON.stringify(snap.working));
    if (typeof S.runCompose === "function") void S.runCompose();
    if (typeof S.renderLibrary === "function") S.renderLibrary();
    try { if (typeof S.renderInspector === "function") S.renderInspector(); } catch { /* the inspector owns selection edge cases */ }
  };

  // undo: step back one entry, restore its before, recompose. At the base
  // (index 0, or an empty journal) it is a no-op by definition.
  S.undo = () => {
    const st = S.state;
    if (st.journalIndex <= 0) return false;
    const snap = st.journal[st.journalIndex].before;
    st.journalIndex -= 1;
    S.jumpRestore(snap);
    return true;
  };

  // redo: step forward one entry, restore its after, recompose. At the end
  // it is a no-op — a chain the branch rule truncated stays gone.
  S.redo = () => {
    const st = S.state;
    if (st.journalIndex >= st.journal.length - 1) return false;
    st.journalIndex += 1;
    S.jumpRestore(st.journal[st.journalIndex].after);
    return true;
  };
  // ---------- PKG-028: the Journal panel (jump-to-entry) ----------
  S.renderJournal = () => {
    const panel = document.querySelector("#journal-panel");
    if (!panel) return;
    panel.replaceChildren();
    const st = S.state;
    if (!st.journal.length) {
      panel.append(S.el("p", { style: "color:var(--faint);font-size:11px;margin:4px" }, "The Journal is empty — every edit lands here, undoable."));
    }
    // newest first, the current entry highlighted
    for (let i = st.journal.length - 1; i >= 0; i--) {
      const entry = st.journal[i];
      const row = S.el("button", {
        style: "display:flex;gap:8px;width:100%;text-align:left;padding:5px 6px;border-radius:5px;font-size:11.5px;color:" +
          (i === st.journalIndex ? "var(--accent)" : "var(--soft)") +
          ";background:" + (i === st.journalIndex ? "var(--bg)" : "transparent"),
      }, (i + 1) + " · " + (entry.label || "edit"));
      row.addEventListener("click", () => { S.jumpTo(i); panel.style.display = "none"; });
      panel.append(row);
    }
    // NIA (issue #22): the notarized past rides below the session journal —
    // two memories in one panel: the undo chain (this session) and git (forever)
    panel.append(S.renderHistorySection());
  };

  // ---------- NIA (issue #22): the HISTORY surface ----------
  // The session journal above is memory; this is the git notarization the
  // server already keeps (every save is a commit — PKG-004). The History
  // toggle lists a site's versions newest-first (hash · date · msg), one
  // click previews the exact bytes, and Restore puts them back — the
  // reversal notarized as its own moment, never a rewrite. A lying slug or
  // hash comes back named from the server and is shown named, inline.
  S.historySlug = () =>
    (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();

  S.renderHistorySection = () => {
    const FAINT = "color:var(--faint);font-size:11px;margin:4px 0";
    const ERR = "color:var(--accent);font-size:11px;margin:4px 0;word-break:break-word";
    // the save slug law, mirrored client-side (save.js's own convention): a
    // doomed request never leaves the browser — the refusal is named inline,
    // and the server's law stays the backstop
    const SLUG_LAW = /^[a-z0-9]+(-[a-z0-9]+)*(~[a-z0-9]+(-[a-z0-9]+)*)?$/; // slug.ts, mirrored
    const wrap = S.el("div", { style: "margin-top:8px;border-top:1px solid var(--line);padding-top:6px" });
    const toggle = S.el("button", {
      class: "hist-toggle",
      style: "display:block;width:100%;text-align:left;padding:4px 6px;border-radius:5px;font-size:11.5px;color:var(--soft)",
    }, "History ▸");
    const box = S.el("div", { class: "hist-box", style: "display:none;margin-top:4px" });
    // the preview sub-panel always rides last in the box: a version row's
    // bytes + the restore button, without ever displacing the list
    const preview = S.el("div", { class: "hist-preview" });
    const status = (msg, style) => {
      box.replaceChildren(S.el("p", { style }, msg), preview);
      preview.replaceChildren();
    };
    // the site's notarized moments, newest first (the server owns the order)
    const list = async () => {
      const slug = S.historySlug();
      if (!slug) { status("type a slug first", FAINT); return; }
      if (!SLUG_LAW.test(slug)) { status("history refused: illegal slug \"" + slug + "\"", ERR); return; }
      status("loading history…", FAINT);
      let r;
      try {
        const hr = await fetch("/api/history/" + encodeURIComponent(slug));
        if (!hr.ok) throw new Error("history unavailable on this deployment (no persistence backend)");
        r = await hr.json();
      } catch {
        if (box.isConnected) status("history fetch failed — offline?", ERR);
        return;
      }
      if (!box.isConnected) return; // the panel re-rendered under us — the stale answer is dropped
      if (!Array.isArray(r)) { status("history refused: " + (r.error ?? "unknown error"), ERR); return; }
      if (!r.length) { status("No versions yet — save first.", FAINT); return; }
      box.replaceChildren();
      for (const v of r) {
        const row = S.el("button", {
          class: "hist-row",
          "data-hash": v.hash,
          style: "display:block;width:100%;text-align:left;padding:4px 6px;border-radius:5px;font-size:11px;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis",
        }, v.hash.slice(0, 7) + " · " + String(v.date ?? "").replace("T", " ").slice(0, 16) + " · " + (v.msg || ""));
        row.addEventListener("click", () => void read(v));
        box.append(row);
      }
      box.append(preview);
      preview.replaceChildren();
    };
    // one version's exact bytes: the preview sub-panel + the restore button
    const read = async (v) => {
      const slug = S.historySlug();
      if (!SLUG_LAW.test(slug)) {
        preview.replaceChildren(S.el("p", { style: ERR }, "preview refused: illegal slug \"" + slug + "\""));
        return;
      }
      preview.replaceChildren(S.el("p", { style: FAINT }, "loading preview…"));
      let html;
      try {
        const pr = await fetch("/api/history/" + encodeURIComponent(slug) + "/" + encodeURIComponent(v.hash));
        if (!pr.ok) throw new Error("version preview unavailable on this deployment");
        html = await pr.json();
      } catch {
        if (box.isConnected) preview.replaceChildren(S.el("p", { style: ERR }, "preview fetch failed — offline?"));
        return;
      }
      if (!box.isConnected) return;
      if (typeof html !== "string") {
        preview.replaceChildren(S.el("p", { style: ERR }, "preview refused: " + (html.error ?? "unknown error")));
        return;
      }
      preview.replaceChildren(
        S.el("p", { class: "hist-bytes", style: "font-size:11px;color:var(--soft);margin:6px 0 2px" },
          v.hash.slice(0, 7) + " · " + html.length + " chars"),
        S.el("pre", {
          class: "hist-excerpt",
          style: "font-size:10px;color:var(--faint);white-space:pre-wrap;word-break:break-all;margin:2px 0;max-height:80px;overflow:auto",
        }, html.slice(0, 200)),
      );
      const restore = S.el("button", {
        class: "hist-restore",
        style: "display:block;width:100%;margin-top:4px;padding:5px 6px;border-radius:5px;font-size:11.5px;color:var(--accent);text-align:left",
      }, "Restore this version");
      restore.addEventListener("click", () => void restoreTo(v.hash));
      preview.append(restore);
    };
    // time travel: old bytes from git, written where save writes, the
    // reversal its own commit — then the studio reopens on the restored site
    const restoreTo = async (hash) => {
      const slug = S.historySlug();
      if (!SLUG_LAW.test(slug)) {
        preview.replaceChildren(S.el("p", { style: ERR }, "restore refused: illegal slug \"" + slug + "\""));
        return;
      }
      preview.replaceChildren(S.el("p", { style: FAINT }, "restoring…"));
      let r;
      try {
        r = await fetch("/api/history/" + encodeURIComponent(slug) + "/restore", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ hash }),
        }).then((x) => x.json());
      } catch {
        if (box.isConnected) preview.replaceChildren(S.el("p", { style: ERR }, "restore failed — offline?"));
        return;
      }
      if (!box.isConnected) return;
      if (r && r.ok) {
        location.href = location.pathname + "?slug=" + encodeURIComponent(slug);
        return; // the reload is the feedback
      }
      preview.replaceChildren(S.el("p", { style: ERR }, "restore refused: " + (r?.error ?? "unknown error")));
    };
    toggle.addEventListener("click", () => {
      const open = box.style.display === "none";
      box.style.display = open ? "block" : "none";
      toggle.textContent = open ? "History ▾" : "History ▸";
      if (open) void list();
    });
    wrap.append(toggle, box);
    return wrap;
  };

  S.jumpTo = (index) => {
    const st = S.state;
    if (index < 0 || index >= st.journal.length) return false;
    st.journalIndex = index;
    S.jumpRestore(st.journal[index].after);
    return true;
  };

  // ---------- PKG-041: the keyboard verbs (Delete / arrows / ⌘D) ----------
  // Escape stays in inspector.js (S.deselect — the selection's own domain).
  // Every verb resolves the selection to a REAL section (kind + id, any
  // slot), mutates the model, then journals through S.record — the semantic
  // label path the journal header documents: called AFTER the mutation
  // commits, with the compose-time drift guard recording nothing twice. The
  // entry's `before` is the previous entry's `after`, i.e. the pre-mutation
  // editor state — the snapshot lands before the delete by construction, so
  // undo restores it. scheduleCompose is the one writer: recompose + dirty +
  // autosave ride the same funnel as every canvas and library gesture.

  // the selection resolved to its living section — { slot, index, arr, sec }
  S.findSection = (id) => {
    for (const [slot, sections] of Object.entries(S.state.model.slots ?? {})) {
      const arr = sections ?? [];
      const index = arr.findIndex((sec) => sec?.id === id);
      if (index >= 0) return { slot, index, arr, sec: arr[index] };
    }
    return null;
  };

  // Canon lives on a native section. Its catalogue ID is not a placement ID:
  // selecting, duplicating and removing sections use the normal Studio IDs.
  const selectedCanonSection = () => {
    const st = S.state;
    if (!st.selectedId || st.selectedKind !== "canon" || st.multiSel?.length > 1) return null;
    const sec = S.findSection(st.selectedId)?.sec;
    return sec?.kind === "canon" ? sec : null;
  };
  S.selectedCanon = () => {
    const instance = selectedCanonSection()?.props.instance;
    return instance ? structuredClone(instance) : null;
  };
  const ownCanon = value => structuredClone(window.StudioEngine.canonInstanceFromRaw(value));
  S.insertCanon = value => {
    const instance = ownCanon(value);
    const st = S.state, id = S.nextInstanceId("canon");
    // A first insertion on a blank wizard canvas must also be undoable.
    if (st.journalIndex < 0) S.recordCompose();
    S.dirtyCheck?.();
    (st.model.slots.main ??= []).push({ id, kind: "canon", variant: "component", label: instance.name, props: { instance } });
    st.working[id] = { instance };
    st.selectedKind = "canon"; st.selectedId = id; st.selectedVariant = "component"; st.multiSel = [];
    S.record("add: " + instance.name);
    S.dirtyCheck?.(); S.renderLayers?.(); S.renderInspector?.(); S.scheduleCompose(); S.focusSelected?.();
    return id;
  };
  S.updateCanon = value => {
    const sec = selectedCanonSection();
    if (!sec || sec.locked || sec.props.instance.id !== value?.id) return false;
    const instance = ownCanon(value);
    if (JSON.stringify(sec.props.instance) === JSON.stringify(instance)) return true;
    if (sec.label === sec.props.instance.name) sec.label = instance.name;
    sec.props = { ...sec.props, instance };
    S.state.working[sec.id] = { ...S.state.working[sec.id], instance };
    S.record("edit: " + instance.name);
    S.dirtyCheck?.(); S.renderInspector?.(); S.scheduleCompose();
    return true;
  };

  // Delete/Backspace: the instance and its draft die together; the journal
  // entry keeps the pre-delete state as `before`. The selection goes with it
  // — a selected instance that no longer exists is not a state.
  S.deleteSection = (id) => {
    const hit = S.findSection(id);
    if (!hit) return false;
    if (hit.sec.locked) return false; // ISSUE-8: locked refuses every mutation
    hit.arr.splice(hit.index, 1);
    delete S.state.working[id];
    S.record("delete: " + hit.sec.kind + " (" + id + ")");
    if (typeof S.deselect === "function") S.deselect();
    S.scheduleCompose();
    return true;
  };

  // ArrowUp/ArrowDown: the selected section swaps one position with its
  // neighbour in its own slot — remove-then-insert, the same arithmetic the
  // canvas drop uses (compose.js nnReorder), so the composed order is exactly
  // what the line showed. A boundary is a no-op with no journal entry.
  // ISSUE-9: the absolute reorder — the ONE path every reorder gesture calls
  // (the canvas drop, the keyboard arrows via moveSection, the layers row
  // drag). `to` is counted in the source-removed space, the same arithmetic
  // the canvas drop uses, so every surface shows the same final order. One
  // journal entry; scheduleCompose is the one writer.
  S.reorderSection = (id, to) => {
    const hit = S.findSection(id);
    if (!hit) return false;
    if (hit.sec.locked) return false; // ISSUE-8: locked refuses every mutation
    if (!Number.isInteger(to) || to < 0 || to > hit.arr.length - 1 || to === hit.index) return false;
    const [moved] = hit.arr.splice(hit.index, 1);
    hit.arr.splice(to, 0, moved);
    S.record("move: " + hit.sec.kind + " (" + id + ") → " + to);
    S.scheduleCompose();
    return true;
  };

  S.moveSection = (id, dir) => {
    const hit = S.findSection(id);
    if (!hit) return false;
    const to = hit.index + dir;
    if (to < 0 || to >= hit.arr.length) return false;
    const [moved] = hit.arr.splice(hit.index, 1);
    hit.arr.splice(to, 0, moved);
    S.record("move: " + hit.sec.kind + " (" + id + ") " + (dir < 0 ? "↑" : "↓"));
    S.scheduleCompose();
    return true;
  };

  // ⌘D: a full copy right after the source — a fresh max-scanned id
  // (nextInstanceId never collides with add/remove cycles), the source's
  // composed props as the clone's draft (a duplicate is a copy, not a reset —
  // Wix's ⌘D), and the selection moves to the clone so the next key
  // (Delete, arrows) acts on the thing the user is looking at.
  S.duplicateSection = (id) => {
    const hit = S.findSection(id);
    if (!hit) return null;
    const fresh = S.nextInstanceId(hit.sec.kind);
    const clone = JSON.parse(JSON.stringify(hit.sec));
    clone.id = fresh;
    hit.arr.splice(hit.index + 1, 0, clone);
    S.state.working[fresh] = JSON.parse(JSON.stringify(hit.sec.props ?? {}));
    S.record("duplicate: " + hit.sec.kind + " (" + id + ") → " + fresh);
    S.state.selectedKind = hit.sec.kind;
    S.state.selectedId = fresh;
    S.state.selectedVariant = null;
    if (typeof S.renderInspector === "function") S.renderInspector();
    S.scheduleCompose();
    return fresh;
  };
})();

