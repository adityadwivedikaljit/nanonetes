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
        const defaults = c ? c.defaults : {};
        const out = {
          id: sec.id ?? S.nextInstanceId(sec.kind),
          kind: sec.kind,
          variant,
          props: { ...defaults, ...(sec.props ?? {}), ...draft },
        };
        if (sec.label) out.label = sec.label; // preserved for the layers wave
        return out;
      });
    }
    state.model.slots = slots;
    const r = await S.api.compose(state.model);
    if (r.html) {
      // the preview copy carries the selection wiring — never the saved bytes
      const wired = r.html.replace("</body>",
        '<script>document.addEventListener("click",function(e){var el=e.target.closest("[data-component]");if(!el)return;document.querySelectorAll("[data-component].nn-sel").forEach(function(x){x.classList.remove("nn-sel")});el.classList.add("nn-sel");var main=document.querySelector("[data-slot=main]");if(!main||!main.contains(el))return;var all=[].slice.call(main.querySelectorAll("[data-component]"));parent.postMessage({nnSelect:all.indexOf(el)},"*")});<\/script></body>');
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
  });

  // PKG-035: the boot sweep — the first-run wizard path never composes, so the
  // blank state is judged at load too (demo/template/slug boots re-judge in
  // runCompose on their first compose).
  S.renderInvitation();
})();
