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
    // the builder law: canvas text is NEVER selectable by drag — a drag moves
    // sections, it never highlights words. Editing is explicit (double-click
    // → contenteditable, which re-enables selection for itself).
    "[data-component]{user-select:none}" +
    "[data-component] [contenteditable=\"true\"]{user-select:text}" +
    "[data-component].nn-hover{outline:1px dashed color-mix(in srgb,var(--accent,currentColor) 40%,transparent);outline-offset:2px}" +
    '[data-component] [contenteditable="true"]{outline:1px solid var(--accent,currentColor);outline-offset:2px;caret-color:var(--accent,currentColor);cursor:text}' +
    // PKG-037: the drag pipeline — the ghost is the section lifted (40%, the
    // source dims in place), the insertion line is a 2px accent bar at the
    // drop index. The Wix reference: pick up, the element follows, a line
    // shows where it will land.
    ".nn-ghost{position:fixed!important;z-index:9999;pointer-events:none;opacity:.4;outline:2px solid var(--accent,currentColor);box-sizing:border-box}" +
    ".nn-drag-src{opacity:.35}" +
    ".nn-insert.nn-snap{height:3px}" +
    ".nn-drop-target{outline:2px solid var(--accent,currentColor);outline-offset:-2px}" +
    "body.nn-dragging{user-select:none}" +
    ".nn-insert{position:absolute;height:2px;background:var(--accent,currentColor);z-index:9998;pointer-events:none}" +
    ".nn-rs-handle{position:absolute;width:10px;height:10px;background:#fff;border:2px solid var(--accent,currentColor);border-radius:50%;z-index:9999}" +
    ".nn-rs-handle.n,.nn-rs-handle.s{cursor:ns-resize}.nn-rs-handle.e,.nn-rs-handle.w{cursor:ew-resize}";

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
    // ISSUE-8: a locked section gives no affordance — hover, drag and
    // selection all refuse (the parent refuses the mutations again).
    "function lockedAt(el){var sl=el.closest('[data-slot]')||document.querySelector('[data-slot=main]');" +
    "var all=[].slice.call(sl.querySelectorAll('[data-component]'));var li=(window.__NN_LOCKED||{})[sl.getAttribute('data-slot')||'main']||[];return li.indexOf(all.indexOf(el))>=0}" +
    "document.addEventListener('mouseover',function(e){var el=comp(e.target);" +
    "if(el!==hoverEl){if(hoverEl)hoverEl.classList.remove('nn-hover');" +
    "if(el&&!editing&&!lockedAt(el))el.classList.add('nn-hover');" +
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
    // PKG-037: the drag pipeline — mousedown arms a section, 6px of movement
    // starts the drag (the ghost lifts, the source dims, the insertion line
    // appears), the line tracks the drop index (others' midpoints), and the
    // drop posts {nnReorder:{slot,from,to}} — `to` counted in the
    // source-removed space so the parent's splice is exact. Escape cancels;
    // a drop outside the slot is a no-op; a plain click (no threshold) never
    // starts a drag, so click-select is untouched.
    "var drag=null;" +
    "function sectionsIn(slot){return [].slice.call(slot.querySelectorAll('[data-component]'))}" +
    "document.addEventListener('mousedown',function(e){" +
    "if(editing||e.button!==0)return;var c=comp(e.target);if(!c)return;" +
    "if(lockedAt(c))return;" +
    "var slot=c.closest('[data-slot]')||document.querySelector('[data-slot=main]');if(!slot)return;" +
    "var from=sectionsIn(slot).indexOf(c);if(from<0)return;" +
    "drag={from:from,slot:slot,slotName:(slot.getAttribute&&slot.getAttribute('data-slot'))||'main'," +
    "x0:e.clientX,y0:e.clientY,dy:e.clientY-c.getBoundingClientRect().top,started:false,c:c}});" +
    "document.addEventListener('mousemove',function(e){" +
    "if(!drag)return;" +
    "if(!drag.started){" +
    "if(Math.abs(e.clientX-drag.x0)<6&&Math.abs(e.clientY-drag.y0)<6)return;" +
    "drag.started=true;e.preventDefault();" +
    // the Wix reference: a drag never paints a text selection — suppress it
    // from drag start (NOT on mousedown: the frame must keep focus so Escape
    // reaches this document)
    "document.body.classList.add('nn-dragging');" +
    "try{document.getSelection().removeAllRanges()}catch(_){}" +
    "var g=drag.c.cloneNode(true);g.className+=' nn-ghost';" +
    "g.style.width=drag.c.getBoundingClientRect().width+'px';document.body.appendChild(g);drag.ghost=g;" +
    "var l=document.createElement('div');l.className='nn-insert';document.body.appendChild(l);drag.line=l;" +
    "if(hoverEl){hoverEl.classList.remove('nn-hover');hoverEl=null}" +
    "drag.c.classList.add('nn-drag-src')}" +
    "drag.ghost.style.left=(e.clientX-24)+'px';drag.ghost.style.top=(e.clientY-drag.dy)+'px';" +
    "var others=[];var all=sectionsIn(drag.slot);" +
    "for(var i=0;i<all.length;i++){if(all[i]!==drag.c)others.push(all[i])}" +
    "var sr=drag.slot.getBoundingClientRect();var to=0;" +
    "for(var j=0;j<others.length;j++){var r=others[j].getBoundingClientRect();" +
    "if(e.clientY>r.top+r.height/2)to=j+1}" +
    "drag.to=to;var lineY;" +
    "if(to===0)lineY=others.length?others[0].getBoundingClientRect().top:drag.c.getBoundingClientRect().top;" +
    "else lineY=others[to-1].getBoundingClientRect().bottom;" +
    // PKG-038: nearest edge within 12px snaps — the line thickens onto the
    // edge and the target section highlights; the drop uses the snapped index
    "var prevT=document.querySelector('.nn-drop-target');if(prevT)prevT.classList.remove('nn-drop-target');" +
    "var best=null,bd=1e9;" +
    "for(var k=0;k<others.length;k++){var rr=others[k].getBoundingClientRect();" +
    "var dt=Math.abs(e.clientY-rr.top),db=Math.abs(e.clientY-rr.bottom);" +
    "if(dt<12&&dt<bd){bd=dt;best={el:others[k],y:rr.top,idx:k}}" +
    "if(db<12&&db<bd){bd=db;best={el:others[k],y:rr.bottom,idx:k+1}}}" +
    "if(best){lineY=best.y;drag.to=best.idx;drag.line.classList.add('nn-snap');best.el.classList.add('nn-drop-target')}" +
    "else drag.line.classList.remove('nn-snap');" +
    "drag.inside=e.clientY>=sr.top&&e.clientY<=sr.bottom;" +
    "drag.line.style.display=drag.inside?'block':'none';" +
    "drag.line.style.top=(lineY+(window.scrollY||0))+'px';" +
    "drag.line.style.left=sr.left+'px';drag.line.style.width=sr.width+'px'});" +
    "document.addEventListener('mouseup',function(e){" +
    "if(!drag)return;var d=drag;drag=null;" +
    "document.body.classList.remove('nn-dragging');" +
    "var t1=document.querySelector('.nn-drop-target');if(t1)t1.classList.remove('nn-drop-target');" +
    "if(d.ghost)d.ghost.remove();if(d.line)d.line.remove();if(d.c)d.c.classList.remove('nn-drag-src');" +
    "if(!d.started)return;" +
    "if(d.inside&&typeof d.to==='number'&&d.to!==d.from)" +
    "parent.postMessage({nnReorder:{slot:d.slotName,from:d.from,to:d.to}},'*')});" +
    "document.addEventListener('keydown',function(e){" +
    "if(e.key==='Escape'&&drag){document.body.classList.remove('nn-dragging');" +
    "var t2=document.querySelector('.nn-drop-target');if(t2)t2.classList.remove('nn-drop-target');" +
    "if(drag.ghost)drag.ghost.remove();" +
    "if(drag.line)drag.line.remove();if(drag.c)drag.c.classList.remove('nn-drag-src');drag=null}});" +
    "})();";

  // ISSUE-27: the change signature — a stable digest of the model + drafts.
  // runCompose skips everything when the signature is unchanged (a redundant
  // compose costs ~0ms instead of the full compose round-trip); any mutation
  // (every edit path funnels through scheduleCompose AFTER changing state)
  // yields a different signature and composes for real.
  S.__composeSignature = () => JSON.stringify([state.model, state.working]);
  let lastSig = null;

  S.runCompose = async () => {
    const sig = S.__composeSignature();
    if (lastSig !== null && sig === lastSig) return; // memo hit: nothing changed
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
        // ISSUE-8: the editor flags ride the compose — hidden and locked are
        // MODEL state, and the one writer rebuilds the slots every pass, so
        // dropping them here would silently unhide/unlock on every edit.
        // ISSUE-48: the DESIGN style and the freeform size ride the same way —
        // the §88 law: the writer carries EVERY deliberate model field.
        if (sec.hidden) out.hidden = true;
        if (sec.locked) out.locked = true;
        if (sec.style) out.style = sec.style;
        if (sec.size) out.size = sec.size;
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
      // ISSUE-8: the locked map rides the preview copy ONLY (never the saved
      // bytes) — the child refuses hover, drag and selection on locked
      // sections by slot index; the parent refuses the mutations again.
      const lockedMap = {};
      for (const [slotName, sections] of Object.entries(state.model.slots)) {
        const idx = [];
        (sections ?? []).forEach((sec, si) => { if (sec.locked) idx.push(si); });
        if (idx.length) lockedMap[slotName] = idx;
      }
      const wired = r.html.replace("</body>",
        '<script>window.__NN_LOCKED=' + JSON.stringify(lockedMap) + ';</script>'
        + '<script>document.addEventListener("click",function(e){var el=e.target.closest("[data-component]");document.querySelectorAll("[data-component].nn-sel").forEach(function(x){x.classList.remove("nn-sel")});if(!el){parent.postMessage({nnSelect:null},"*");return;}var sl=el.closest("[data-slot]")||document.querySelector("[data-slot=main]");var all=[].slice.call(sl.querySelectorAll("[data-component]"));var li=((window.__NN_LOCKED||{})[sl.getAttribute("data-slot")||"main"]||[]);if(li.indexOf(all.indexOf(el))>=0){parent.postMessage({nnSelect:null},"*");return;}if(!sl.contains(el)){parent.postMessage({nnSelect:null},"*");return;}el.classList.add("nn-sel");renderHandles(el);parent.postMessage({nnSelect:all.indexOf(el),slot:(sl.getAttribute("data-slot")||"main")},"*")});\nwindow.renderHandles=function(el){document.querySelectorAll(".nn-rs-handle").forEach(function(h){h.remove()});if(!el)return;var r=el.getBoundingClientRect();var dirs=["nw","n","ne","e","se","s","sw","w"];var pos={nw:[r.left,r.top],n:[r.left+r.width/2,r.top],ne:[r.right,r.top],e:[r.right,r.top+r.height/2],se:[r.right,r.bottom],s:[r.left+r.width/2,r.bottom],sw:[r.left,r.bottom],w:[r.left,r.top+r.height/2]};for(var i=0;i<8;i++){var h=document.createElement("div");h.className="nn-rs-handle "+dirs[i];h.dataset.dir=dirs[i];var xy=pos[dirs[i]];h.style.left=(xy[0]+window.scrollX-5)+"px";h.style.top=(xy[1]+window.scrollY-5)+"px";document.body.appendChild(h);h.addEventListener("mousedown",function(ev){ev.stopPropagation();ev.preventDefault();startResize(el,this.dataset.dir,ev)})}};\nwindow.startResize=function(el,dir,ev){var r=el.getBoundingClientRect();var sx=ev.clientX,sy=ev.clientY,sw=r.width,sh=r.height,nw=sw,nh=sh;function onMove(e){if(dir.indexOf("e")>=0)nw=Math.max(240,sw+e.clientX-sx);if(dir.indexOf("s")>=0)nh=Math.max(160,sh+e.clientY-sy);if(dir.indexOf("w")>=0)nw=Math.max(240,sw-(e.clientX-sx));if(dir.indexOf("n")>=0)nh=Math.max(160,sh-(e.clientY-sy));el.style.width=nw+"px";el.style.height=nh+"px";window.renderHandles(el)}function onUp(){document.removeEventListener("mousemove",onMove);document.removeEventListener("mouseup",onUp);var sl=el.closest("[data-slot]")||document.querySelector("[data-slot=main]");var all=[].slice.call(sl.querySelectorAll("[data-component]"));parent.postMessage({nnResize:{slot:(sl.getAttribute("data-slot")||"main"),index:all.indexOf(el),w:Math.round(nw),h:Math.round(nh)}},"*")}document.addEventListener("mousemove",onMove);document.addEventListener("mouseup",onUp)};<\/script>'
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
    lastSig = sig; // the baseline: only a real compose updates it
  };

  window.addEventListener("message", (e) => {
    if (e.data && typeof e.data.nnSelect === "number") {
      // ISSUE-29: the slot rides the message — header/footer citizens take
      // selection with identical dignity to main (the click handler already
      // scoped `all` to the click's own slot)
      const slotName = typeof e.data.slot === "string" ? e.data.slot : "main";
      const main = state.model.slots[slotName] ?? [];
      const sec = main[e.data.nnSelect];
      if (!sec) return;
      // PKG-013: the canvas selection binds the INSTANCE — the marker index
      // resolves to the section's stable id (assigned here if a placement
      // slipped through uncomposed), and the working entry re-seeds from the
      // placed props so the inspector edits that section and only that one.
      if (sec.locked) return; // ISSUE-8: a locked section never takes the selection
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
    // PKG-037: the drop — { nnReorder: { slot, from, to } }. `to` is counted
    // in the source-removed space (the child counts others' midpoints), so
    // remove-then-insert is the exact inverse of what the line showed. The
    // reorder goes through the one writer — the journal snapshots it like
    // every other mutation.
    if (e.data && e.data.nnResize && typeof e.data.nnResize === "object") {
      const slotName = typeof e.data.nnResize.slot === "string" ? e.data.nnResize.slot : "main";
      const arr = state.model.slots[slotName] ?? [];
      const sec = arr[e.data.nnResize.index];
      const w = e.data.nnResize.w, h = e.data.nnResize.h;
      if (!sec || !Number.isFinite(w) || !Number.isFinite(h)) return;
      sec.size = { w, h };
      S.record("resize: " + sec.kind + " \u2192 " + w + "x" + h);
      S.scheduleCompose();
    }
    if (e.data && e.data.nnReorder && typeof e.data.nnReorder === "object") {
      const slotName = typeof e.data.nnReorder.slot === "string" ? e.data.nnReorder.slot : "main";
      const arr = state.model.slots[slotName];
      const from = e.data.nnReorder.from;
      const to = e.data.nnReorder.to;
      if (!Array.isArray(arr) || !Number.isInteger(from) || !Number.isInteger(to)) return;
      if (from < 0 || to < 0 || from >= arr.length || to > arr.length - 1 || from === to) return;
      if (arr[from]?.locked) return; // ISSUE-8: a locked section never moves
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      S.scheduleCompose(); // recompose + journal + dirty + autosave
    }
  });

  // PKG-035: the boot sweep — the first-run wizard path never composes, so the
  // blank state is judged at load too (demo/template/slug boots re-judge in
  // runCompose on their first compose).
  S.renderInvitation();
})();
