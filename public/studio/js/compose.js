// studio/js/compose.js — the single writer: debounce → compose through the
// API → the laws badge → the truthful preview, with the click-select wiring
// injected into the PREVIEW COPY ONLY.
//
// THE FOUND BUG (S round 2): scheduleCompose was CALLED 14 times and defined
// NOWHERE — every interaction path died at a ReferenceError; only the initial
// boot composed. The debounce below is the fix (the name's contract: batch
// bursts, compose once).
(() => {
  const S = window.Studio;
  const { state } = S;

  let composeTimer = 0;
  S.scheduleCompose = () => {
    clearTimeout(composeTimer);
    composeTimer = setTimeout(() => { void S.runCompose(); }, 120);
  };

  // PKG-035: the blank invitation — studio chrome over the iframe, never in
  // the composed bytes. While model.slots.main is empty the canvas carries the
  // invitation (the page's serif on the world's paper); the first placed
  // section hides it. Every state change funnels through runCompose, so the
  // toggle rides it.
  S.renderInvitation = () => {
    const frame = S.$("#canvas-frame");
    if (!frame) return null;
    const blank = (state.model.slots.main ?? []).length === 0;
    const inv = frame.querySelector(".blank-invite");
    if (blank && !inv) frame.append(S.el("div", { class: "blank-invite" }, "This page is yours. Drag the first section from the Shelf."));
    else if (!blank && inv) inv.remove();
    return { blank, shown: !!frame.querySelector(".blank-invite") };
  };

  // PKG-036/PKG-040: the canvas affordances are styled INSIDE the preview's
  // bytes — the preview is a srcdoc iframe, and studio.css cannot reach into
  // it. Hover: a 1px dashed outline at 40% accent (issue #11: "at 40% accent
  // before click"). In-place edit: the element under the caret carries a solid
  // accent outline, and the caret itself takes the accent.
  const NN_PREVIEW_STYLE =
    "[data-component].nn-hover{outline:1px dashed color-mix(in srgb,var(--accent,currentColor) 40%,transparent);outline-offset:2px}" +
    '[data-component] [contenteditable="true"]{outline:1px solid var(--accent,currentColor);outline-offset:2px;caret-color:var(--accent,currentColor);cursor:text}';

  // PKG-036/PKG-040: the canvas wiring injected beside the selection script —
  // the hover pair (class on the closest [data-component], cleared on leaving
  // it; silent while an edit session is open) and the in-place editor
  // (double-click a direct-text element the citizen's mapping knows →
  // contenteditable → Enter/blur commits, Escape reverts). The child knows
  // only DOM positions; the prop-shape whitelist lives in the parent handler.
  const NN_CANVAS_WIRING =
    "(function(){" +
    "var hoverEl=null,editing=false;" +
    "function comp(t){return t&&t.closest?t.closest('[data-component]'):null}" +
    "function prevCount(el,tag,stop){var n=0,x=el.previousElementSibling;" +
    "while(x){if(stop&&x.tagName===stop)break;if(x.tagName===tag)n++;x=x.previousElementSibling}return n}" +
    // the citizen's real prop shape, read off the render's own grammar:
    // h1 = the hero headline; h2 = a band title; h3 = a story chapter; a
    // story p is the line after the last h3; dt/dd are the ledger items; the
    // contact p under the title is the note; the footer mark is .foot-mark; a
    // feed p in a figure is a quote. Everything else (proof stat rows, nav
    // links, buttons, the form) is structure — the mapping returns null and
    // the element never becomes editable.
    "function fieldFor(el,kind){" +
    "var tag=el.tagName,cls=' '+(el.className||'')+' ';" +
    "if(kind==='hero'){if(tag==='H1')return 'headline';" +
    "if(tag==='P'&&cls.indexOf(' lede ')>=0)return 'lede';" +
    "if(tag==='P'&&cls.indexOf(' kicker ')>=0)return 'kicker'}" +
    "else if(kind==='story'){if(tag==='H2')return 'heading';" +
    "if(tag==='H3')return 'chapters.'+prevCount(el,'H3')+'.heading';" +
    // the chapter index is the h3s BEFORE the p, minus the p's own heading —
    // an h3 at index 0 heads chapter 0
    "if(tag==='P'){var ch=prevCount(el,'H3')-1;if(ch<0)return null;" +
    "return 'chapters.'+ch+'.lines.'+prevCount(el,'P','H3')}}" +
    "else if(kind==='ledger'){if(tag==='H2')return 'heading';" +
    "if(tag==='DT')return 'items.'+prevCount(el,'DT')+'.name';" +
    "if(tag==='DD')return 'items.'+prevCount(el,'DD')+'.line'}" +
    "else if(kind==='contact'){if(tag==='H2')return 'heading';if(tag==='P')return 'note'}" +
    "else if(kind==='footer'){if(cls.indexOf(' foot-mark ')>=0)return 'mark'}" +
    "else if(kind==='feed'){if(tag==='H2')return 'heading';" +
    "if(tag==='P'){var fig=el.closest('figure');if(fig)return 'quotes.'+prevCount(fig,'FIGURE')+'.text'}}" +
    "else if(kind==='proof'){if(tag==='H2')return 'heading'}" +
    "return null}" +
    // PKG-036: hover affordance — one .nn-hover at a time, moved by the
    // pointer, never flickering while it travels inside one section
    "document.addEventListener('mouseover',function(e){var el=comp(e.target);" +
    "if(el!==hoverEl){if(hoverEl)hoverEl.classList.remove('nn-hover');" +
    "if(el&&!editing)el.classList.add('nn-hover');" +
    "hoverEl=el}});" +
    "document.addEventListener('mouseout',function(e){var to=comp(e.relatedTarget);" +
    "if(hoverEl&&to!==hoverEl){hoverEl.classList.remove('nn-hover');hoverEl=null}});" +
    // PKG-040: in-place text editing — double-click enters, Enter/blur
    // commits, Escape cancels back to the pre-edit bytes
    "document.addEventListener('dblclick',function(e){" +
    "var el=e.target&&e.target.closest?e.target.closest('h1,h2,h3,p,dt,dd'):null;" +
    "if(!el||el.children.length||!(el.textContent||'').trim())return;" +
    "var c=comp(el);if(!c)return;" +
    "var field=fieldFor(el,c.getAttribute('data-component'));if(!field)return;" +
    "e.preventDefault();" +
    "if(hoverEl){hoverEl.classList.remove('nn-hover');hoverEl=null}" +
    "var orig=el.textContent;" +
    "el.setAttribute('contenteditable','true');el.focus();editing=true;" +
    "parent.postMessage({nnEditing:true},'*');" +
    "var done=false;" +
    "function finish(cancel){if(done)return;done=true;" +
    "var text=(el.textContent||'').trim();" +
    "el.setAttribute('contenteditable','false');" +
    "if(cancel||!text||text===orig)el.textContent=orig;" +
    "editing=false;parent.postMessage({nnEditing:false},'*');" +
    "el.removeEventListener('keydown',onKey);el.removeEventListener('blur',onBlur);" +
    "if(!cancel&&text&&text!==orig){" +
    "var slot=c.closest('[data-slot]');" +
    "var scope=slot||document;" +
    "var all=scope.querySelectorAll('[data-component]');" +
    "parent.postMessage({nnText:[].indexOf.call(all,c),slot:(slot?slot.getAttribute('data-slot'):'main'),field:field,text:text},'*')}}" +
    "function onKey(ev){if(ev.key==='Enter'){ev.preventDefault();finish(false)}" +
    "else if(ev.key==='Escape'){ev.preventDefault();finish(true)}}" +
    "function onBlur(){finish(false)}" +
    "el.addEventListener('keydown',onKey);el.addEventListener('blur',onBlur)});" +
    "})();";

  S.runCompose = async () => {
    const slots = {};
    for (const [slot, sections] of Object.entries(state.model.slots)) {
      slots[slot] = (sections ?? []).map((sec) => {
        const c = state.citizens.find((x) => x.kind === sec.kind);
        const variant = sec.variant ?? (c ? c.variants[0] : "");
        // PKG-013: the draft key is the INSTANCE id, not the kind. A section
        // missing an id is a fresh placement — it adopts the kind's prototype
        // draft (the pre-place edit) once, then owns its deterministic id.
        // PKG-095: slot-agnostic — the per-slot guard died. The instance id is
        // the only key, so a navbar (header slot) or footer draft composes
        // exactly like a main-slot one (the J2 finding's remaining half).
        let draft = {};
        if (sec.id) draft = state.working[sec.id] ?? {};
        else draft = state.working[S.protoKey(sec.kind)] ?? {};
        // IRIS-C5: assign the id INTO the model section before building the
        // output — same-pass assignments must be visible to the next
        // nextInstanceId scan, or two fresh heroes collide on one id.
        if (!sec.id) sec.id = S.nextInstanceId(sec.kind);
        const defaults = c ? c.defaults : {};
        const out = {
          id: sec.id,
          kind: sec.kind,
          variant,
          props: { ...defaults, ...(sec.props ?? {}), ...draft },
        };
        if (sec.label) out.label = sec.label; // preserved for the layers wave
        return out;
      });
    }
    state.model.slots = slots;
    // PKG-027: the journal's rhythm — snapshot-on-compose. One entry per
    // compose whose significant editor state (model + drafts) drifted since
    // the last snapshot; the engine, the drift guard and the diff label live
    // in state.js. Every mutation site already funnels here through
    // scheduleCompose — addToSlot, remove, reorder, rename, variant pick,
    // prop-edit bursts, theme change, reset — so the journal rides the one
    // writer instead of patching every file. The first entry ever is the
    // boot base; a per-site S.record(label) (the integrator's semantic-label
    // path) pre-empts the generic diff label without double-entry.
    S.recordCompose();
    const r = await S.api.compose(state.model);
    if (r.html) {
      // the preview copy carries the selection wiring — never the saved bytes
      const wired = r.html.replace("</body>",
        '<script>document.addEventListener("click",function(e){var el=e.target.closest("[data-component]");document.querySelectorAll("[data-component].nn-sel").forEach(function(x){x.classList.remove("nn-sel")});if(!el){parent.postMessage({nnSelect:null},"*");return;}el.classList.add("nn-sel");var main=document.querySelector("[data-slot=main]");if(!main||!main.contains(el)){parent.postMessage({nnSelect:null},"*");return;}var all=[].slice.call(main.querySelectorAll("[data-component]"));parent.postMessage({nnSelect:all.indexOf(el)},"*")});<\/script>'
        + "<style>" + NN_PREVIEW_STYLE + "</style>"
        + "<script>" + NN_CANVAS_WIRING + "<\/script>"
        + "</body>");
      S.$("#preview").srcdoc = wired.replace("<html lang=\"en\"", "<html lang=\"en\" data-theme=\"light\"");
      S.$("#preview").addEventListener("load", () => {
        try { S.$("#preview").contentDocument.documentElement.style.scrollbarWidth = "thin"; } catch (err) {}
      }, { once: true });
    }
    const badge = S.$("#laws-status");
    badge.textContent = r.ok ? "laws · clean · " + r.checks : "laws · " + (r.violations ?? []).length + " violations";
    badge.classList.toggle("bad", !r.ok);
    // PKG-035: the invitation tracks slots.main through this one funnel —
    // shown while main is empty, hidden the moment a section exists.
    S.renderInvitation();
    S.renderLayers();
    // PKG-031/032: the dirty state and the draft autosave ride the one writer
    // — compare + re-arm per compose, after the model is canonical (the drafts
    // have merged into slots[*].props), so a headline edit reads as dirty
    // exactly like a placement does.
    S.dirtyCheck();
    S.scheduleDraftSave();
  };

  window.addEventListener("message", (e) => {
    if (e.data && typeof e.data.nnSelect === "number") {
      const main = state.model.slots.main ?? [];
      const sec = main[e.data.nnSelect];
      if (!sec) return;
      // PKG-013: the canvas selection binds the INSTANCE — the marker index
      // resolves to the section's stable id (assigned here if a placement
      // slipped through uncomposed), and the working entry re-seeds from the
      // placed props so the inspector edits that section and only that one.
      const id = sec.id ?? S.nextInstanceId(sec.kind);
      sec.id = id;
      state.selectedKind = sec.kind;
      state.selectedId = id;
      const c = state.citizens.find((x) => x.kind === sec.kind);
      if (c) { state.working[id] = JSON.parse(JSON.stringify(sec.props)); S.renderInspector(); }
    }
    // PKG-040: the in-place edit session signal — the status strip teaches
    // while the canvas is being typed into (Blender's strip: the interface
    // says what it is doing).
    if (e.data && typeof e.data.nnEditing === "boolean") {
      const hint = S.$("#status-edit-hint");
      if (e.data.nnEditing && !hint) S.$(".status")?.append(S.el("span", { id: "status-edit-hint" }, "editing in place · Enter commits · Escape cancels"));
      else if (!e.data.nnEditing && hint) hint.remove();
    }
    // PKG-040: the commit — { nnText: marker index, slot, field: prop path,
    // text }. The marker resolves to the section within its own slot (the
    // nnSelect convention, one slot wider: the footer edits too). The
    // whitelist is the mapping table — only a citizen's real, text-shaped
    // prop paths are writable, so the canvas can never scribble on structure
    // (proof stats, nav links, the form). The path is then walked against the
    // working draft AS IT ACTUALLY IS: a path pointing outside the real shape
    // (a chapter that does not exist) is refused, not created.
    if (e.data && typeof e.data.nnText === "number") {
      const slotName = typeof e.data.slot === "string" ? e.data.slot : "main";
      const sections = state.model.slots[slotName] ?? [];
      const sec = sections[e.data.nnText];
      const field = typeof e.data.field === "string" ? e.data.field : "";
      if (!sec || typeof e.data.text !== "string") return;
      const writable = {
        hero: /^headline$|^lede$|^kicker$/,
        story: /^heading$|^chapters\.\d+\.heading$|^chapters\.\d+\.lines\.\d+$/,
        ledger: /^heading$|^items\.\d+\.name$|^items\.\d+\.line$/,
        contact: /^heading$|^note$/,
        footer: /^mark$/,
        feed: /^heading$|^quotes\.\d+\.text$/,
        proof: /^heading$/,
      }[sec.kind];
      if (!writable || !writable.test(field)) return;
      const id = sec.id ?? S.nextInstanceId(sec.kind);
      sec.id = id;
      if (!state.working[id]) state.working[id] = JSON.parse(JSON.stringify(sec.props ?? {}));
      const parts = field.split(".");
      let node = state.working[id];
      for (let i = 0; i < parts.length - 1; i++) {
        const k = parts[i];
        if (!node || typeof node[k] !== "object" || node[k] === null) return;
        node = node[k];
      }
      const leaf = parts[parts.length - 1];
      if (!node || typeof node !== "object" || !(leaf in node)) return;
      node[leaf] = e.data.text;
      // the Mirror keeps step: if this instance is the selected one, its
      // inspector inputs re-read the draft the canvas just moved
      if (state.selectedId === id) S.renderInspector();
      S.scheduleCompose(); // the one writer: recompose + journal + dirty + autosave
    }
  });

  // PKG-035: the boot sweep — the first-run wizard path never composes, so the
  // blank state is judged at load too (demo/template/slug boots re-judge in
  // runCompose on their first compose).
  S.renderInvitation();
})();
