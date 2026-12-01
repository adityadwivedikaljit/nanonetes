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

  // The composed DOM omits hidden sections. Translate its dense ordinals at
  // the messaging boundary, not inside the model or in individual citizens.
  const visibleSections = slot => (state.model.slots[slot] ?? []).filter(s => !s.hidden);
  const modelIndex = (slot, i) => (state.model.slots[slot] ?? []).indexOf(visibleSections(slot)[i]);
  const frameTarget = ({ slot, index }) => ({ slot, index: visibleSections(slot).indexOf(state.model.slots[slot]?.[index]) });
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
  // CATALOG BOOT + PKG-035: the canvas carries exactly one posture, chosen by
  // state.catalogStatus. While the catalog loads the invitation is shown but
  // INERT — its buttons cannot place anything until the kinds exist. If the
  // catalog fails, the canvas carries the honest error card instead. Only when
  // the catalog is ready does the invitation become a real call to action. The
  // rule the whole module obeys: the canvas must NEVER invite an action that
  // cannot succeed. Rebuilt on every settle so postures never stack.
  S.invitationCard = (inert) => {
    const inv = S.el("div", { class: "blank-invite" + (inert ? " is-loading" : "") });
    const card = S.el("div", { class: "wx-canvas-empty" });
    card.append(
      S.el("div", { class: "wx-ce-badge" }, "SECTION 1"),
      S.el("h2", { class: "wx-ce-title" }, "Start building your page"),
      S.el("p", { class: "wx-ce-sub" }, "Click any element, layout tool, button, text, or wireframe in the Add Elements panel on the left to place it onto your canvas."),
    );
    const btnRow = S.el("div", { class: "wx-ce-actions" });
    const mkBtn = (label, primary, onRun) => {
      const b = S.el("button", { type: "button", class: "wx-ce-btn" + (primary ? " primary" : "") }, label);
      if (inert) b.disabled = true;
      else b.addEventListener("click", onRun);
      return b;
    };
    btnRow.append(
      mkBtn("+ Add Elements", true, () => {
        document.querySelector(".panel#left")?.classList.remove("wx-collapsed");
        S.$("#tab-add-btn")?.click();
      }),
      mkBtn("+ Add Flexbox", false, () => S.placePreset?.("flexbox", "mosaic", { heading: "Mosaic Bento Flexbox" })),
      mkBtn("+ Add Section Grid", false, () => S.placePreset?.("grid", "tracks", { heading: "Section Grid" })),
    );
    card.append(btnRow);
    if (inert) card.append(S.el("p", { class: "wx-ce-note" }, "Loading elements…"));
    inv.append(card);
    return inv;
  };

  // The failure posture: one honest card naming what broke, with recovery that
  // does NOT cost the user their work. "Try again" re-fetches and resumes the
  // studio IN PLACE (S.retryCatalog); Reload is the last resort, offered only
  // because a wedged runtime sometimes needs it. A page builder must never make
  // Reload the only way out — a reload discards unsaved edits.
  S.catalogErrorCard = (err) => {
    const inv = S.el("div", { class: "blank-invite boot-error" });
    const card = S.el("div", { class: "wx-canvas-empty boot-error", role: "alert" });
    card.append(
      S.el("div", { class: "wx-ce-badge" }, "STUDIO"),
      S.el("h2", { class: "wx-ce-title" }, "The element catalog didn't load"),
      S.el("p", { class: "wx-ce-sub" },
        (err && err.message ? err.message : String(err)) +
          " The Add Elements panel can't place anything until it loads."),
    );
    const row = S.el("div", { class: "wx-ce-actions" });
    const tryBtn = S.el("button", { type: "button", class: "wx-ce-btn primary" }, "Try again");
    tryBtn.addEventListener("click", () => S.retryCatalog?.());
    const reloadBtn = S.el("button", { type: "button", class: "wx-ce-btn" }, "Reload the studio");
    reloadBtn.addEventListener("click", () => location.reload());
    row.append(tryBtn, reloadBtn);
    card.append(row);
    inv.append(card);
    return inv;
  };

  S.renderInvitation = () => {
    const frame = S.$("#canvas-frame");
    if (!frame) return null;
    const status = state.catalogStatus ?? "ready";
    const blank = (state.model.slots.main ?? []).length === 0 && (state.model.slots.header ?? []).length === 0;
    const want = status === "failed" ? "error" : blank ? "invite" : "none";
    frame.querySelectorAll(".blank-invite").forEach((n) => n.remove());
    if (want === "none") return { blank: false, shown: false, status };
    frame.append(want === "error" ? S.catalogErrorCard(state.catalogError) : S.invitationCard(status === "loading"));
    return { blank, shown: true, status };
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
    // Canvas gestures belong to the wrapper; visitor HTML remains interactive.
    "[data-component=canon]>iframe{pointer-events:none}" +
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
    ".nn-rs-handle.n,.nn-rs-handle.s{cursor:ns-resize}.nn-rs-handle.e,.nn-rs-handle.w{cursor:ew-resize}" +
    ".nn-focus{outline:2px solid var(--accent,currentColor)!important;outline-offset:3px;box-shadow:0 0 0 6px color-mix(in srgb,var(--accent,currentColor) 14%,transparent)!important}" +
    ".nn-focus-flash{animation:nn-flash 1.4s ease-out 1}@keyframes nn-flash{0%{box-shadow:0 0 0 10px color-mix(in srgb,var(--accent,currentColor) 26%,transparent)}100%{box-shadow:0 0 0 6px color-mix(in srgb,var(--accent,currentColor) 12%,transparent)}}"
    // B-8: the canvas context menu (Wix's element right-click) + G1 floating toolbar inside the preview iframe.
    + ".nn-ctx{position:fixed;z-index:2147483000;background:#fff;color:#1f2430;border:1px solid rgba(16,24,40,.12);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.18);padding:4px;min-width:160px}"
    + ".nn-ctx button{display:block;width:100%;text-align:left;padding:7px 10px;border:0;background:none;border-radius:6px;font:13px system-ui,sans-serif;cursor:pointer;color:inherit}"
    + ".nn-ctx button:hover{background:rgba(17,109,255,.1)}"
    + "#nn-elem-toolbar{position:absolute;z-index:2147483000;display:inline-flex;align-items:center;gap:2px;background:#1f2430;border-radius:8px;padding:3px 5px;box-shadow:0 4px 14px rgba(16,24,40,.22)}"
    + "#nn-elem-toolbar button{all:unset;cursor:pointer;color:#fff;font:12.5px/1 system-ui,sans-serif;padding:4px 7px;border-radius:5px}"
    + "#nn-elem-toolbar button:hover{background:rgba(255,255,255,.18)}";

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
    // ISSUE-38b: the freeform drag — mousedown arms a section, 6px of
    // movement starts the MOVE (the source dims, selection-suppressed), the
    // element tracks the cursor via relative left/top, and the drop posts
    // {nnMove:{slot,index,dx,dy}} → the parent writes pos offsets. Escape
    // cancels; a plain click (no threshold) never starts a drag, so
    // click-select is untouched. Reordering lives in the Layers panel.
    'var drag=null;' +
    'document.addEventListener("mousedown",function(e){if(editing||e.button!==0)return;var c=comp(e.target);if(!c)return;var slot=c.closest("[data-slot]")||document.querySelector("[data-slot=main]");if(!slot)return;var all=[].slice.call(slot.querySelectorAll("[data-component]"));var idx=all.indexOf(c);if(idx<0)return;drag={slotName:(slot.getAttribute&&slot.getAttribute("data-slot"))||"main",index:idx,x0:e.clientX,y0:e.clientY,started:false,c:c}});' +
    'document.addEventListener("mousemove",function(e){if(!drag)return;' +
    'if(!drag.started){if(Math.abs(e.clientX-drag.x0)<6&&Math.abs(e.clientY-drag.y0)<6)return;drag.started=true;e.preventDefault();document.body.classList.add("nn-dragging");try{document.getSelection().removeAllRanges()}catch(_){}if(hoverEl){hoverEl.classList.remove("nn-hover");hoverEl=null}drag.c.classList.add("nn-drag-src");drag.ox=e.clientX;drag.oy=e.clientY}' +
    'if(!drag.mode){drag.mode=(Math.abs(e.clientY-drag.y0)>Math.abs(e.clientX-drag.x0))?"v":"h"}' +
    'if(drag.mode==="v"){var vsl=drag.c.closest("[data-slot]")||document.querySelector("[data-slot=main]");var sib=[].slice.call(vsl.querySelectorAll("[data-component]")).filter(function(x){return x!==drag.c});var to=0;sib.forEach(function(x){var rr=x.getBoundingClientRect();if(e.clientY>rr.top+rr.height/2)to++});drag.to=to;var line=document.getElementById("nn-insert-line");if(!line){line=document.createElement("div");line.id="nn-insert-line";document.body.appendChild(line)}var sb=vsl.getBoundingClientRect();var ly=to<sib.length?sib[to].getBoundingClientRect().top:(sib.length?sib[sib.length-1].getBoundingClientRect().bottom:sb.top+8);line.style.cssText="position:absolute;left:"+sb.left+"px;width:"+sb.width+"px;top:"+(ly+window.scrollY)+"px;height:3px;background:var(--accent,currentColor);z-index:9998;pointer-events:none"}' +
    'else{var dx=e.clientX-drag.ox,dy=e.clientY-drag.oy;drag.c.style.position="relative";drag.c.style.left=dx+"px";drag.c.style.top=dy+"px";drag.dx=dx;drag.dy=dy;' +
    // B-7: the live column band — the tracks the drop will occupy glow while
    // dragging (Wix highlights the grid; our B-3 track-snap was invisible).
    'var pg=document.querySelector(".nn-page")||document.body;var pgr=pg.getBoundingClientRect();var pgcs=getComputedStyle(pg);var gL=parseFloat(pgcs.paddingLeft)||0,gR=parseFloat(pgcs.paddingRight)||0;var cxL=pgr.x+gL;var cW=Math.max(1,pgr.width-gL-gR);var cg=cW/12;' +
    'var band=document.getElementById("nn-colband");if(!band){band=document.createElement("div");band.id="nn-colband";document.body.appendChild(band)}' +
    'var ber=drag.c.getBoundingClientRect();var bcol=Math.max(1,Math.min(12,Math.round((ber.x-cxL)/cg)+1));var bsp=Math.max(1,Math.min(13-bcol,Math.round(ber.width/cg)));' +
    'band.style.cssText="position:absolute;pointer-events:none;z-index:9997;left:"+(cxL+(bcol-1)*cg+window.scrollX)+"px;width:"+(bsp*cg)+"px;top:"+(ber.y+window.scrollY)+"px;height:"+ber.height+"px;background:color-mix(in srgb,var(--accent,currentColor) 12%,transparent);border:1px dashed var(--accent,currentColor);border-radius:4px"}});' +
    'document.addEventListener("mouseup",function(){if(!drag)return;var d=drag;drag=null;document.body.classList.remove("nn-dragging");if(!d.started)return;' +
    // B-4: a VERTICAL drag REORDERS on the canvas (the Wix insertion line — no
    // Layers-panel detour); a HORIZONTAL drag places on the 12 tracks. `to` is
    // counted in the source-removed space — the layers-reorder contract.
    'var il=document.getElementById("nn-insert-line");if(il)il.remove();var cb=document.getElementById("nn-colband");if(cb)cb.remove();' +
    'if(d.mode==="v"){if(typeof d.to==="number")parent.postMessage({nnReorder:{slot:d.slotName,from:d.index,to:d.to}},"*");return}' +
    'var er=d.c.getBoundingClientRect();d.c.style.left="";d.c.style.top="";' +
    'var page=document.querySelector(".nn-page")||document.body;var pr=page.getBoundingClientRect();var pcs=getComputedStyle(page);var pL=parseFloat(pcs.paddingLeft)||0,pR=parseFloat(pcs.paddingRight)||0;var pl=pr.x+pL;var pw=Math.max(1,pr.width-pL-pR);var gap=pw/12;' +
    'var col=Math.max(1,Math.min(12,Math.round((er.x-pl)/gap)+1));var span=Math.max(1,Math.min(13-col,Math.round(er.width/gap)));' +
    'if(Math.abs(d.dx)>=gap/2){parent.postMessage({nnGrid:{slot:d.slotName,index:d.index,c:col,span:span}},"*")}' +
    'else if(d.dx||d.dy){parent.postMessage({nnMove:{slot:d.slotName,index:d.index,dx:Math.round(d.dx)||0,dy:Math.round(d.dy)||0}},"*")}});' +
    'document.addEventListener("keydown",function(e){if(e.key==="Escape"&&drag){document.body.classList.remove("nn-dragging");drag=null}});\nwindow.addEventListener("message",function(e){if(e.source!==parent)return;var d=e.data||{};if(d.nnFocusApply){var sl=document.querySelector("[data-slot="+d.nnFocusApply.slot+"]")||document.querySelector("[data-slot=main]");if(!sl)return;var all=[].slice.call(sl.querySelectorAll("[data-component]"));var el=all[d.nnFocusApply.index];if(!el)return;el.scrollIntoView({block:"nearest"});el.classList.remove("nn-focus","nn-focus-flash");void el.offsetWidth;el.classList.add("nn-focus","nn-focus-flash");if(window.nnToolbarFor)window.nnToolbarFor(el,d.nnFocusApply.slot,d.nnFocusApply.index);setTimeout(function(){el.classList.remove("nn-focus-flash")},1500)}if(d.nnSelAll!==undefined){var root=document.querySelector("[data-slot=main]")||document;root.querySelectorAll("[data-component]").forEach(function(x){x.classList.toggle("nn-sel",!!d.nnSelAll)})}});' +
    'document.addEventListener("contextmenu",function(e){var c=comp(e.target);if(!c)return;e.preventDefault();var sl=c.closest("[data-slot]")||document.querySelector("[data-slot=main]");var all=[].slice.call(sl.querySelectorAll("[data-component]"));var idx=all.indexOf(c);var sn=(sl.getAttribute&&sl.getAttribute("data-slot"))||"main";var old=document.getElementById("nn-ctx");if(old)old.remove();var mm=document.createElement("div");mm.id="nn-ctx";mm.className="nn-ctx";function mk(lab,msg){var bt=document.createElement("button");bt.textContent=lab;bt.addEventListener("mouseup",function(ev){ev.stopPropagation()});bt.addEventListener("click",function(ev){ev.stopPropagation();mm.remove();parent.postMessage(msg,"*")});mm.appendChild(bt)}var knd=c.getAttribute("data-component");mk("Duplicate",{nnToolbar:{verb:"duplicate",kind:knd,slot:sn,index:idx}});mk("Flow \\u21c4 Absolute",{nnToolbar:{verb:"absolute",kind:knd,slot:sn,index:idx}});mk("Save as asset",{nnToolbar:{verb:"saveAsset",kind:knd,slot:sn,index:idx}});mk("Delete",{nnToolbar:{verb:"delete",kind:knd,slot:sn,index:idx}});document.body.appendChild(mm);mm.style.left=Math.min(e.clientX+2,window.innerWidth-mm.offsetWidth-8)+"px";mm.style.top=Math.min(e.clientY+2,window.innerHeight-mm.offsetHeight-8)+"px"});' +
    'document.addEventListener("mousedown",function(e){var m=document.getElementById("nn-ctx");if(m&&!m.contains(e.target))m.remove()});\n' +
    // B-11: marquee multi-select — mousedown on EMPTY canvas starts a rubber
    // band; on release the intersecting sections join the selection. Shift-
    // click toggles one section in/out. Both post {nnMulti:{slot,ids}}.
    'document.addEventListener("mousedown",function(e){if(e.button!==0||editing)return;if(comp(e.target))return;if(e.target.closest&&e.target.closest(".nn-rs-handle,#nn-ctx,#nn-elem-toolbar"))return;var sl=e.target.closest("[data-slot]")||document.querySelector("[data-slot=main]");if(!sl)return;' +
    'document.querySelectorAll("[data-component].nn-sel").forEach(function(x){x.classList.remove("nn-sel")});' +
    'var box=document.getElementById("nn-marquee");if(!box){box=document.createElement("div");box.id="nn-marquee";document.body.appendChild(box)}' +
    'var sx=e.clientX,sy=e.clientY;box.style.cssText="position:fixed;border:1px solid var(--accent,currentColor);background:color-mix(in srgb,var(--accent,currentColor) 10%,transparent);z-index:2147482999;pointer-events:none";' +
    'function mv(ev){box.style.left=Math.min(sx,ev.clientX)+"px";box.style.top=Math.min(sy,ev.clientY)+"px";box.style.width=Math.abs(ev.clientX-sx)+"px";box.style.height=Math.abs(ev.clientY-sy)+"px"}' +
    'function up(ev){document.removeEventListener("mousemove",mv);document.removeEventListener("mouseup",up);box.remove();var x1=Math.min(sx,ev.clientX),x2=Math.max(sx,ev.clientX),y1=Math.min(sy,ev.clientY),y2=Math.max(sy,ev.clientY);var hit=[];[].slice.call(sl.querySelectorAll("[data-component]")).forEach(function(c2,ix){var r=c2.getBoundingClientRect();if(r.left<x2&&r.right>x1&&r.top<y2&&r.bottom>y1){hit.push(ix);c2.classList.add("nn-sel")}});parent.postMessage({nnMulti:{slot:(sl.getAttribute("data-slot")||"main"),ids:hit}},"*")}mv(e);' +
    'document.addEventListener("mousemove",mv);document.addEventListener("mouseup",up)});' +
    'document.addEventListener("click",function(e){if(!e.shiftKey)return;var c=comp(e.target);if(!c)return;e.preventDefault();e.stopPropagation();var sl=c.closest("[data-slot]")||document.querySelector("[data-slot=main]");var all=[].slice.call(sl.querySelectorAll("[data-component]"));var ix=all.indexOf(c);if(ix<0)return;c.classList.toggle("nn-sel");var ids=[];[].slice.call(sl.querySelectorAll("[data-component].nn-sel")).forEach(function(x){var j=all.indexOf(x);if(j>=0)ids.push(j)});parent.postMessage({nnMulti:{slot:(sl.getAttribute("data-slot")||"main"),ids:ids}},"*")},true);\n' +
    "})();";

  // ISSUE-27: the change signature — a stable digest of the model + drafts.
  // runCompose skips everything when the signature is unchanged (a redundant
  // compose costs ~0ms instead of the full compose round-trip); any mutation
  // (every edit path funnels through scheduleCompose AFTER changing state)
  // yields a different signature and composes for real.
  // The site custom-code registry rides the signature too: adding an All pages
  // snippet changes the preview bytes without touching the page model.
  S.__composeSignature = () => JSON.stringify([state.model, state.working, state.siteCustom]);
  let lastSig = null;

  // Export runs the same draft merge and site context as Publish, but returns
  // before canvas wiring. It never reads the editor iframe or a catalogue.
  S.exportHTML = () => S.runCompose(true);
  S.runCompose = async (forExport = false) => {
    const sig = S.__composeSignature();
    if (!forExport && lastSig !== null && sig === lastSig) return; // memo hit: nothing changed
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
          // §88: the props spread carries EVERY deliberate prop-driven field —
          // including the Video element's `url` ("What's the video's web
          // address?") and the Map element's `embed` (Google Maps' "Embed a
          // map" address) — through defaults ← model ← draft on each rebuild.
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
        // ISSUE-44 §88: the interactions (entrance/hover/click/reveal/loop) are
        // a deliberate model field nested in style — the writer rebuilds the
        // slots every pass, so name it here or it dies on the next compose.
        if (sec.style?.fx) out.style = { ...sec.style, fx: sec.style.fx };
        // the Loop Animation is a NEW field inside fx: named explicitly so the
        // §88 law covers it even if the fx spread is ever refactored.
        if (sec.style?.fx?.loop) out.style = { ...sec.style, fx: { ...sec.style.fx, loop: sec.style.fx.loop } };
        if (sec.size) out.size = sec.size;
        if (sec.pos) out.pos = sec.pos;
        // B-2/B-3: the grid placement is deliberate model state too — the §88
        // law, fifth strike: the writer rebuilds the slots every pass, so
        // omitting it here silently dropped a placed span on the next compose.
        if (sec.grid) out.grid = sec.grid;
        // ISSUE-40: the bp overrides ride the rebuild — the §88 law, third
        // time it has bitten: the writer carries EVERY deliberate model field.
        // The breakpoint layer travels WHOLE: per-bp design overrides, size/pos,
        // grid, and the per-bp LAYOUT fields (hidden, order). A field-by-field
        // copy here is exactly how the earlier §88 strikes dropped a field.
        if (sec.bp) out.bp = sec.bp;
        // ISSUE-46: the content bindings ride too — §88, fourth strike
        if (sec.bind) out.bind = sec.bind;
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
    // SEO (§88): the page-level block (seo) is deliberate model state like the
    // title and description. The writer composes the WHOLE model through a
    // spread — the page fields are named here so a future rebuild of the
    // payload cannot silently drop them, which is exactly how the earlier
    // field strikes died.
    const payload = {
      ...state.model,
      seo: state.model.seo,
      // ISSUE-custom §88: the author's code snippets are deliberate page state;
      // the writer names them so a future rebuild of this payload cannot drop
      // them (the strike pattern the earlier fields died from).
      custom: state.model.custom,
      // WIX-BP §88: the page's additional breakpoints are deliberate model
      // state (the device toggles write them); named here so a rebuild of this
      // payload cannot silently drop them — the same strike the other fields
      // died from.
      breakpoints: state.model.breakpoints,
      slots: state.model.slots,
    };
    // The site-wide custom code (Wix's "Add Code to Pages" list) is not page
    // state, so it rides the compose CALL rather than the payload: compose
    // merges the snippets that apply to this page and emits them with their
    // own markers. A page with no site code composes byte-identically.
    const curSlug = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
    const pageName = curSlug.includes("~") ? curSlug.split("~").slice(1).join("~") : "home";
    const siteCtx = (state.siteCustom ?? []).length ? { pageName, custom: state.siteCustom } : undefined;
    const r = await S.api.compose(payload, siteCtx);
    if (forExport) {
      if (!r.html) throw new Error(r.error || "The page could not be composed for export");
      return r.html;
    }
    if (r.html) {
      // the preview copy carries the selection wiring — never the saved bytes
      // ISSUE-8: the locked map rides the preview copy ONLY (never the saved
      // bytes) — the child refuses hover, drag and selection on locked
      // sections by slot index; the parent refuses the mutations again.
      const lockedMap = {};
      for (const [slotName, sections] of Object.entries(state.model.slots)) {
        const idx = [];
        (sections ?? []).filter(sec => !sec.hidden).forEach((sec, si) => { if (sec.locked) idx.push(si); });
        if (idx.length) lockedMap[slotName] = idx;
      }
      // the preview is a srcdoc iframe, so its relative media paths resolve
      // against the STUDIO origin — where uploads live in the media store,
      // not in the static bundle. Point those references at the public byte
      // route for THIS site. The saved bytes keep their site-relative path,
      // which the published host answers from the same store.
      const mediaSlug = curSlug.split("~")[0] ?? "";
      const previewHtml = mediaSlug
        ? r.html.replace(/(\bsrc=")(assets\/studio\/[^"]+)"/g, (_m, pre, rel) =>
            pre + "/api/studio/media?slug=" + encodeURIComponent(mediaSlug) +
            "&name=" + encodeURIComponent(rel.slice("assets/studio/".length)) + '"')
        : r.html;
      const wired = previewHtml.replace("</body>",
        '<script>window.__NN_LOCKED=' + JSON.stringify(lockedMap) + ';</script>'
        + '<script>document.addEventListener("click",function(e){var el=e.target.closest("[data-component]");document.querySelectorAll("[data-component].nn-sel").forEach(function(x){x.classList.remove("nn-sel")});var otb=document.getElementById("nn-elem-toolbar");if(otb)otb.remove();if(!el){parent.postMessage({nnSelect:null},"*");return;}var sl=el.closest("[data-slot]")||document.querySelector("[data-slot=main]");var all=[].slice.call(sl.querySelectorAll("[data-component]"));var li=((window.__NN_LOCKED||{})[sl.getAttribute("data-slot")||"main"]||[]);if(li.indexOf(all.indexOf(el))>=0){parent.postMessage({nnSelect:null},"*");return;}if(!sl.contains(el)){parent.postMessage({nnSelect:null},"*");return;}el.classList.add("nn-sel");renderHandles(el);window.nnToolbarFor(el,(sl.getAttribute("data-slot")||"main"),all.indexOf(el));parent.postMessage({nnSelect:all.indexOf(el),slot:(sl.getAttribute("data-slot")||"main")},"*")});\nwindow.renderHandles=function(el){document.querySelectorAll(".nn-rs-handle").forEach(function(h){h.remove()});if(!el)return;var r=el.getBoundingClientRect();var dirs=["nw","n","ne","e","se","s","sw","w"];var pos={nw:[r.left,r.top],n:[r.left+r.width/2,r.top],ne:[r.right,r.top],e:[r.right,r.top+r.height/2],se:[r.right,r.bottom],s:[r.left+r.width/2,r.bottom],sw:[r.left,r.bottom],w:[r.left,r.top+r.height/2]};for(var i=0;i<8;i++){var h=document.createElement("div");h.className="nn-rs-handle "+dirs[i];h.dataset.dir=dirs[i];var xy=pos[dirs[i]];h.style.left=(xy[0]+window.scrollX-5)+"px";h.style.top=(xy[1]+window.scrollY-5)+"px";document.body.appendChild(h);h.addEventListener("mousedown",function(ev){ev.stopPropagation();ev.preventDefault();startResize(el,this.dataset.dir,ev)})}};\nwindow.startResize=function(el,dir,ev){var r=el.getBoundingClientRect();var sx=ev.clientX,sy=ev.clientY,sw=r.width,sh=r.height,nw=sw,nh=sh;function onMove(e){if(dir.indexOf("e")>=0)nw=Math.max(240,sw+e.clientX-sx);if(dir.indexOf("s")>=0)nh=Math.max(160,sh+e.clientY-sy);if(dir.indexOf("w")>=0)nw=Math.max(240,sw-(e.clientX-sx));if(dir.indexOf("n")>=0)nh=Math.max(160,sh-(e.clientY-sy));el.style.width=nw+"px";el.style.height=nh+"px";window.renderHandles(el)}function onUp(){document.removeEventListener("mousemove",onMove);document.removeEventListener("mouseup",onUp);var sl=el.closest("[data-slot]")||document.querySelector("[data-slot=main]");var all=[].slice.call(sl.querySelectorAll("[data-component]"));parent.postMessage({nnResize:{slot:(sl.getAttribute("data-slot")||"main"),index:all.indexOf(el),w:Math.round(nw),h:Math.round(nh)}},"*")}document.addEventListener("mousemove",onMove);document.addEventListener("mouseup",onUp)};\nwindow.nnToolbarFor=function(el,slot,index){var tb=document.getElementById("nn-elem-toolbar");if(tb)tb.remove();if(!el||!el.dataset.component)return;tb=document.createElement("div");tb.id="nn-elem-toolbar";var mk=function(lab,msg,title){var bt=document.createElement("button");bt.textContent=lab;bt.title=title||lab;bt.addEventListener("mousedown",function(ev){ev.stopPropagation();ev.preventDefault();parent.postMessage(msg,"*")});bt.addEventListener("click",function(ev){ev.stopPropagation()});bt.addEventListener("mouseup",function(ev){ev.stopPropagation()});return bt};tb.appendChild(mk("⧉",{nnToolbar:{verb:"duplicate",kind:el.dataset.component,slot:slot,index:index}},"Duplicate"));tb.appendChild(mk("⇄",{nnToolbar:{verb:"absolute",kind:el.dataset.component,slot:slot,index:index}},"Flow ⇄ Absolute"));tb.appendChild(mk("❑",{nnToolbar:{verb:"saveAsset",kind:el.dataset.component,slot:slot,index:index}},"Save this element as an asset"));tb.appendChild(mk("🗑",{nnToolbar:{verb:"delete",kind:el.dataset.component,slot:slot,index:index}},"Delete"));document.body.appendChild(tb);var hr=el.getBoundingClientRect();tb.style.position="absolute";tb.style.zIndex="2147483000";tb.style.top=Math.max(4,hr.top+window.scrollY-34)+"px";tb.style.left=Math.max(4,hr.right+window.scrollX-tb.offsetWidth-4)+"px"};\nwindow.syncSelChrome=function(){var el=document.querySelector("[data-component].nn-sel");if(!el)return;var sl=el.closest("[data-slot]")||document.querySelector("[data-slot=main]");if(!sl)return;var all=[].slice.call(sl.querySelectorAll("[data-component]"));var idx=all.indexOf(el);if(idx<0)return;window.renderHandles(el);window.nnToolbarFor(el,(sl.getAttribute("data-slot")||"main"),idx)};\nwindow.addEventListener("resize",function(){window.syncSelChrome()});\nwindow.addEventListener("scroll",function(){window.syncSelChrome()},{passive:true});\nwindow.addEventListener("message",function(e){if(e.source!==parent)return;var d=e.data||{};if(d.nnToolbarRebuild){var sl=document.querySelector("[data-slot="+d.nnToolbarRebuild.slot+"]")||document.querySelector("[data-slot=main]");if(!sl)return;var all=[].slice.call(sl.querySelectorAll("[data-component]"));var el=all[d.nnToolbarRebuild.index];if(!el)return;el.classList.add("nn-sel");window.renderHandles(el);window.nnToolbarFor(el,d.nnToolbarRebuild.slot,d.nnToolbarRebuild.index)}});<\/script>'
        + "<style>" + NN_PREVIEW_STYLE + "</style>"
        + "<script>" + NN_CANVAS_WIRING + "<\/script>"
        + "</body>");
      const __prevFocus = state.focusTarget;
      S.$("#preview").srcdoc = wired.replace("<html lang=\"en\"", "<html lang=\"en\" data-theme=\"light\"");
      S.$("#preview").addEventListener("load", () => {
        try { S.$("#preview").contentDocument.documentElement.style.scrollbarWidth = "thin"; } catch (err) {}
        const __f = S.$("#preview"); if (__prevFocus) setTimeout(() => __f.contentWindow.postMessage({ nnFocusApply: __prevFocus }, "*"), 150);
        // G1: the toolbar rebuilds with the selection after every recompose
        if (state.selectedId) {
          const slotName2 = Object.keys(state.model.slots).find((id) => (state.model.slots[id] ?? []).some((x) => x.id === state.selectedId));
          const idx2 = (state.model.slots[slotName2] ?? []).findIndex((x) => x.id === state.selectedId);
          if (slotName2 && idx2 >= 0) setTimeout(() => S.$("#preview")?.contentWindow?.postMessage({ nnToolbarRebuild: { slot: slotName2, index: idx2 } }, "*"), 260);
        }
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

  // ISSUE-64: the focus link — a panel edit names the instance it touched;
  // the preview scrolls to it and flashes where/what changed, now and after
  // every recompose of this focus target.
  S.focusPreview = (slot, index) => {
    state.focusTarget = { slot, index };
    const f = S.$("#preview");
    f?.contentWindow?.postMessage({ nnFocusApply: { slot, index } }, "*");
  };

  // B-11: the bulk verbs behind the multi-selection panel — delete / duplicate
  // every selected section, through the one writer.
  S.deleteMulti = () => {
    const ids = state.multiSel ?? [];
    if (!ids.length) return;
    let n = 0;
    for (const [slot, arr] of Object.entries(state.model.slots)) {
      const kept = arr.filter((s) => { if (ids.includes(s.id)) { delete state.working[s.id]; n++; return false; } return true; });
      state.model.slots[slot] = kept;
    }
    state.multiSel = []; state.selectedId = null; state.selectedKind = null;
    S.record("deleted " + n + " sections");
    S.renderLayers?.(); S.renderInspector(); S.scheduleCompose();
  };
  S.duplicateMulti = () => {
    const ids = state.multiSel ?? [];
    if (!ids.length) return;
    const newer = [];
    for (const [, arr] of Object.entries(state.model.slots)) {
      for (let i = arr.length - 1; i >= 0; i--) {
        if (!ids.includes(arr[i].id)) continue;
        const cp = JSON.parse(JSON.stringify(arr[i]));
        cp.id = S.nextInstanceId(cp.kind);
        arr.splice(i + 1, 0, cp);
        state.working[cp.id] = JSON.parse(JSON.stringify(cp.props ?? {}));
        newer.push(cp.id);
      }
    }
    state.multiSel = newer; state.selectedId = newer[newer.length - 1] ?? null;
    S.record("duplicated " + newer.length + " sections");
    S.renderLayers?.(); S.renderInspector(); S.scheduleCompose();
  };

  window.addEventListener("message", (e) => {
    // A sandboxed component is an opaque-origin GRANDCHILD. It may report
    // height to its own host, but it can never issue Studio editing commands.
    const previewWindow = S.$("#preview")?.contentWindow;
    if (!previewWindow || e.source !== previewWindow || !e.data || typeof e.data !== "object") return;
    if (e.data.nnSelect === null) { S.deselect?.(); return; }
    const data = e.data;
    if (typeof data.nnSelect === "number") data.nnSelect = modelIndex(data.slot || "main", data.nnSelect);
    if (typeof data.nnText === "number") data.nnText = modelIndex(data.slot || "main", data.nnText);
    for (const k of ["nnToolbar", "nnMove", "nnGrid", "nnResize"]) {
      const cmd = data[k];
      if (cmd && typeof cmd === "object") cmd.index = modelIndex(cmd.slot || "main", cmd.index);
    }
    if (Array.isArray(data.nnMulti?.ids)) data.nnMulti.ids = data.nnMulti.ids.map(i => modelIndex(data.nnMulti.slot || "main", i));
    if (data.nnReorder && typeof data.nnReorder === "object") {
      const cmd = data.nnReorder;
      cmd.from = modelIndex(cmd.slot || "main", cmd.from); cmd.to = modelIndex(cmd.slot || "main", cmd.to);
    }
    // G1: the floating element toolbar's verbs — the same model paths the
    // layers panel uses, addressed by slot + index
    if (e.data && e.data.nnToolbar) {
      const { verb, slot: vSlot, index: vIndex } = e.data.nnToolbar;
      const list = state.model.slots[vSlot] ?? [];
      const sec = list[vIndex];
      if (!sec) return;
      if (verb === "duplicate") {
        const copy = JSON.parse(JSON.stringify(sec));
        copy.id = S.nextInstanceId(copy.kind);
        list.splice(vIndex + 1, 0, copy);
        S.record("duplicated " + copy.kind + " (toolbar)");
        state.selectedId = copy.id;
        state.working[copy.id] = JSON.parse(JSON.stringify(copy.props));
      } else if (verb === "absolute") {
        sec.style ??= {};
        if (sec.style.absolutized) { sec.style.pos ??= { x: 0, y: 0 }; delete sec.style.absolutized; }
        else { sec.pos ??= { x: 0, y: 0 }; sec.style.absolutized = true; }
        S.record(verb === "absolute" ? "flow ⇄ absolute (toolbar) → " + sec.kind : "");
      } else if (verb === "saveAsset") {
        // G5: the ASSET is a design snapshot — unlike the CMS bindings (live
        // data), an inserted asset is an independent copy that keeps its look.
        // The store rides the edge (assets.js): the KV behind the token, the
        // localStorage always.
        const site = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "site").split("~")[0] || "site";
        const libs = S.assetLibs ? S.assetLibs(site) : [];
        if (!libs.length) libs.push({ name: "Saved Assets", assets: [] });
        const snap = JSON.parse(JSON.stringify(sec));
        delete snap.id;
        // their grammar: the named libraries — "Add to" picks one, or a new
        // library is created on the spot
        const libNames = libs.map((l) => l.name);
        const libName = prompt("Save to which library?\n(" + libNames.join(" · ") + " — or type a new name)", libNames[0]);
        if (!libName) return;
        let lib = libs.find((l) => l.name === libName.trim());
        if (!lib) { lib = { name: libName.trim(), assets: [] }; libs.push(lib); }
        const name = prompt("The asset's name:", sec.kind + " asset");
        if (!name) return;
        lib.assets.push({ name, model: snap, savedAt: Date.now() });
        const ok = S.persistAssets ? S.persistAssets(site, libs) : Promise.resolve(false);
        Promise.resolve(ok).then((wentRemote) => {
          S.record("assets: saved " + name + " into " + lib.name + " (" + sec.kind + ")" + (wentRemote ? " · edge" : ""));
        });
        S.flash("saved to " + lib.name);
        return;
      } else if (verb === "delete") {
        if (sec.locked) return;
        list.splice(vIndex, 1);
        delete state.working[sec.id];
        S.record("deleted " + sec.kind + " (toolbar)");
        state.selectedId = null;
      }
      S.renderLayers?.(); S.renderInspector(); S.scheduleCompose();
      return;
    }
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
      // B-12: a plain click collapses any pending ⌘A / marquee multi-selection —
      // one section is selected now, so the inspector must leave the bulk panel
      // and the canvas highlight is already cleared by the frame's click handler.
      state.multiSel = [];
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
    // ISSUE-38b: the freeform move
    if (e.data && e.data.nnMove && typeof e.data.nnMove === "object") {
      const slotName = typeof e.data.nnMove.slot === "string" ? e.data.nnMove.slot : "main";
      const arr = state.model.slots[slotName] ?? [];
      const sec = arr[e.data.nnMove.index];
      const dx = e.data.nnMove.dx, dy = e.data.nnMove.dy;
      if (!sec || !Number.isFinite(dx) || !Number.isFinite(dy)) return;
      const prev = sec.pos ?? { x: 0, y: 0 };
      sec.pos = { x: prev.x + dx, y: prev.y + dy };
      S.record("move: " + sec.kind + " to " + sec.pos.x + "," + sec.pos.y);
      S.scheduleCompose();
    }
    // B-3: the grid drop — { nnGrid: { slot, index, c, span } }. The section
    // SNAPS to column track c spanning `span` of the slot's 12 tracks; a
    // full-width placement (c1/span12) clears the field back to the default,
    // and grid supersedes any legacy px offset.
    if (e.data && e.data.nnGrid && typeof e.data.nnGrid === "object") {
      const slotName = typeof e.data.nnGrid.slot === "string" ? e.data.nnGrid.slot : "main";
      const arr = state.model.slots[slotName] ?? [];
      const sec = arr[e.data.nnGrid.index];
      const rc = e.data.nnGrid.c, rs = e.data.nnGrid.span;
      if (!sec || sec.locked || !Number.isInteger(rc) || !Number.isInteger(rs)) return;
      const cc = Math.max(1, Math.min(12, rc));
      const ss = Math.max(1, Math.min(13 - cc, rs));
      if (cc === 1 && ss === 12) delete sec.grid;
      else sec.grid = { c: cc, span: ss };
      delete sec.pos; // the grid placement is the freeform truth now
      S.record("place: " + sec.kind + " \u2192 col " + cc + " span " + ss);
      S.scheduleCompose();
    }
    // B-11: the marquee / shift-click multi-selection — state.multiSel holds the
    // ids; a single hit behaves exactly like a normal click-select.
    if (e.data && e.data.nnMulti && typeof e.data.nnMulti === "object") {
      const slotName = typeof e.data.nnMulti.slot === "string" ? e.data.nnMulti.slot : "main";
      const ids = Array.isArray(e.data.nnMulti.ids) ? e.data.nnMulti.ids : [];
      const arr = state.model.slots[slotName] ?? [];
      state.multiSel = ids.map((i) => arr[i]?.id).filter(Boolean);
      if (ids.length === 1) {
        const s = arr[ids[0]];
        if (s) { s.id = s.id ?? S.nextInstanceId(s.kind); state.selectedId = s.id; state.selectedKind = s.kind; if (!state.working[s.id]) state.working[s.id] = JSON.parse(JSON.stringify(s.props ?? {})); }
      } else if (ids.length === 0) { state.selectedId = null; state.selectedKind = null; }
      S.renderInspector();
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
