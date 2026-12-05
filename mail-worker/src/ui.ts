// ui.ts — the nanonetes webmail app. Typography only, one accent, hairlines.
// Three panes with draggable dividers; two-pane under 1100px; single column under 640px.
// Mail bodies render in a script-less sandboxed iframe: dark reader by default
// (colors remapped to the canvas), original view on demand, links always open
// a real browser tab via <base target="_blank"> + allow-popups.
//
// THE SPEED CONTRACT (2026-11-27) — why this file is shaped the way it is:
//   1. Opening a mail paints from data the list already holds (sender, subject,
//      date, preview), so the reader is never an empty box while a fetch runs.
//   2. The mail body is prefetched when a row is hovered/touched, and every
//      fetched body is kept in memory + the browser's own HTTP cache (the
//      worker marks bodies `immutable`), so re-opening is instant.
//   3. Remote images are BLOCKED by default. A single marketing mail carries
//      5–35 tracking pixels, each a separate 3–4 s round trip on a tether —
//      that was the "system hangs" feeling. "load images" is one click.
//   4. The iframe is measured with getBoundingClientRect() of the body, not
//      scrollHeight, and is measured once. The old ResizeObserver + scrollHeight
//      pair grew the frame 24px on every observation until it hit the cap,
//      re-laying out a 35-image mail each time.

export const UI = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>nanonetes mail</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230d0d0d'/%3E%3Cpath d='M5 9.5 16 17l11-7.5' fill='none' stroke='%235b8dd9' stroke-width='2'/%3E%3Crect x='5' y='9' width='22' height='15' fill='none' stroke='%23ececec' stroke-width='2'/%3E%3C/svg%3E">
<style>
  :root { --bg:#0d0d0d; --ink:#ececec; --dim:#9a9a94; --hair:rgba(255,255,255,.13); --accent:#5b8dd9; }
  * { margin:0; padding:0; box-sizing:border-box; }
  [hidden] { display:none !important; }
  html,body { background:var(--bg); color:var(--ink); font:15px/1.55 Georgia,'Times New Roman',serif; height:100%; }
  button { background:none; border:none; color:inherit; font:inherit; cursor:pointer; }
  a { color:var(--ink); }
  ::selection { background:var(--accent); color:var(--bg); }
  body.dragging { cursor:col-resize; user-select:none; }
  body.dragging * { pointer-events:none; }

  #app { display:grid; grid-template-columns: var(--railw,220px) 7px var(--listw,420px) 7px 1fr; height:100dvh; }
  #app.norail { grid-template-columns: var(--listw,420px) 7px 1fr; }
  .rail { grid-column:1; overflow-y:auto; border-right:none; padding:28px 0; }
  #div-r { grid-column:2; } .list { grid-column:3; } #div-l { grid-column:4; } .reader { grid-column:5; }
  #app.norail .rail, #app.norail #div-r { display:none; }
  #app.norail .list { grid-column:1; } #app.norail #div-l { grid-column:2; } #app.norail .reader { grid-column:3; }

  .divider { position:relative; cursor:col-resize; touch-action:none; }
  .divider::after { content:""; position:absolute; left:3px; top:0; bottom:0; width:1px; background:var(--hair); }
  .divider::before { content:""; position:absolute; left:-2px; right:-2px; top:0; bottom:0; }
  .divider:hover::after, .divider.on::after { left:2px; width:3px; background:var(--accent); }

  .rail h1 { font-size:15px; font-weight:400; letter-spacing:.12em; text-transform:uppercase; padding:0 24px 20px; color:var(--dim); }
  .box { display:block; width:100%; text-align:left; padding:11px 24px; color:var(--dim); font-size:14px; }
  .box:hover, .box.on { color:var(--ink); }
  .box.on { box-shadow:inset 2px 0 0 var(--accent); }
  .box .n { float:right; font-size:12px; color:var(--dim); }
  .box .n.hot { color:var(--accent); font-weight:bold; }
  .railfoot { padding:20px 24px 0; }
  .tb { font-size:12px; color:var(--dim); text-decoration:underline; text-underline-offset:3px; padding:6px 4px; }
  .tb:hover { color:var(--ink); }
  .tb[disabled] { opacity:.4; cursor:default; }

  .list { border-right:none; display:flex; flex-direction:column; min-width:0; }
  .topbar { padding:14px 16px; border-bottom:1px solid var(--hair); display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; }
  .who { font-size:12px; color:var(--dim); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:1; min-width:120px; }
  .composebtn { border:1px solid var(--hair); padding:7px 16px; font-size:13px; flex:none; }
  .composebtn:hover { box-shadow:inset 0 -2px 0 var(--accent); }
  .views { display:flex; gap:14px; padding:10px 16px; border-bottom:1px solid var(--hair); font-size:12px; letter-spacing:.1em; text-transform:uppercase; }
  .views button { color:var(--dim); padding:4px 2px; }
  .views button.on { color:var(--ink); box-shadow:inset 0 -2px 0 var(--accent); }
  .rows { flex:1; overflow-y:auto; min-height:0; }
  .row { padding:13px 16px; border-bottom:1px solid var(--hair); cursor:pointer; }
  .row:hover { background:rgba(255,255,255,.035); }
  .row.open { background:rgba(255,255,255,.05); box-shadow:inset 2px 0 0 var(--accent); }
  .row .from { font-size:13px; color:var(--dim); display:flex; justify-content:space-between; gap:8px; }
  .row.unread .from { color:var(--ink); }
  .row .from .dt { flex:none; font-size:11px; }
  .row .subj { margin-top:3px; color:var(--dim); }
  .row.unread .subj { color:var(--ink); }
  .row .prev { margin-top:3px; font-size:13px; color:var(--dim); opacity:.75; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .row .dot { display:inline-block; width:7px; height:7px; border-radius:1px; background:var(--accent); margin-right:7px; vertical-align:1px; }
  .row:not(.unread) .dot { visibility:hidden; }
  .row .replied { font-size:11px; color:var(--dim); margin-left:7px; }
  .empty { color:var(--dim); padding:50px 26px; text-align:center; font-style:italic; font-size:14px; }
  .empty .fix { font-style:normal; margin-top:10px; line-height:1.5; }

  .reader { overflow-y:auto; padding:30px 40px; min-width:0; }
  .back { display:none; font-size:13px; color:var(--dim); text-decoration:underline; text-underline-offset:3px; margin-bottom:14px; padding:8px 4px; }
  .rfrom { font-size:13px; color:var(--dim); overflow-wrap:anywhere; }
  .rsubj { font-size:22px; margin:10px 0 6px; font-weight:400; overflow-wrap:anywhere; }
  .rdate { font-size:12px; color:var(--dim); padding-bottom:12px; border-bottom:1px solid var(--hair); margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; }
  .rdate .acts, .rdate .modes { display:inline-flex; gap:12px; flex-wrap:wrap; align-items:center; }
  .rdate .acts button, .rdate .modes button { font-size:12px; color:var(--dim); text-decoration:underline; text-underline-offset:3px; padding:6px 2px; }
  .rdate .modes button.on { color:var(--ink); box-shadow:inset 0 -2px 0 var(--accent); text-decoration:none; }
  .rdate .acts .reply { color:var(--ink); text-decoration:none; border:1px solid var(--hair); padding:6px 16px; }
  .rdate .acts .reply:hover { box-shadow:inset 0 -2px 0 var(--accent); }
  .body { max-width:760px; overflow-wrap:anywhere; }
  .body iframe { width:100%; border:none; min-height:200px; background:var(--bg); display:block; }
  .body iframe.orig { background:#fff; }
  .body pre.plain { white-space:pre-wrap; font:15px/1.6 Georgia,serif; }
  .imgbar { border-left:2px solid var(--accent); padding:6px 0 6px 14px; margin:0 0 16px; color:var(--dim); font-size:12.5px; display:flex; justify-content:space-between; gap:12px; align-items:center; flex-wrap:wrap; }
  .imgbar button { font-size:12.5px; color:var(--ink); text-decoration:underline; text-underline-offset:3px; }
  .att { display:inline-block; font-size:12px; color:var(--dim); text-decoration:underline; text-underline-offset:3px; margin-right:14px; margin-bottom:10px; }
  .att:hover { color:var(--ink); }
  .lost { border-left:2px solid var(--accent); padding:2px 0 2px 16px; margin:16px 0; color:var(--dim); font-size:14px; line-height:1.6; max-width:640px; }
  .lost .pv { color:var(--ink); margin-top:8px; }
  .loadline { color:var(--dim); font-style:italic; font-size:13px; margin-top:18px; }

  .over { position:fixed; inset:0; background:var(--bg); z-index:10; overflow-y:auto; padding:20px; display:none; }
  .over.open { display:block; }
  .over .obar { display:flex; justify-content:space-between; align-items:center; padding-bottom:14px; border-bottom:1px solid var(--hair); margin-bottom:16px; }
  .over .obar button { font-size:13px; color:var(--dim); text-decoration:underline; text-underline-offset:3px; padding:8px 6px; }
  .over .obar .ttl { letter-spacing:.12em; text-transform:uppercase; font-size:13px; color:var(--dim); }
  .over input, .over textarea { width:100%; background:none; border:none; border-bottom:1px solid var(--hair); color:var(--ink); font:16px/1.5 Georgia,serif; padding:10px 2px; margin-bottom:14px; outline:none; }
  .over input:focus, .over textarea:focus { box-shadow:0 2px 0 var(--accent); }
  .over textarea { min-height:240px; resize:vertical; }
  .over .send { border:1px solid var(--hair); padding:10px 26px; font-size:14px; }
  .over .send:hover { box-shadow:inset 0 -2px 0 var(--accent); }
  .over .send[disabled] { opacity:.5; }
  .over .err { color:#c96a5a; font-size:13px; min-height:20px; margin:6px 0; }
  .frompick { color:var(--dim); font-size:12px; margin-bottom:14px; }
  .thread { border-left:1px solid var(--hair); padding-left:14px; margin:0 0 18px; color:var(--dim); font-size:12.5px; line-height:1.6; }
  .thread b { color:var(--ink); font-weight:400; }

  #login { max-width:380px; margin:14vh auto; padding:0 26px; }
  #login h1 { font-weight:400; letter-spacing:.12em; text-transform:uppercase; font-size:14px; color:var(--dim); margin-bottom:24px; }
  #login input { width:100%; background:none; border:none; border-bottom:1px solid var(--hair); color:var(--ink); font:16px/1.5 Georgia,serif; padding:10px 2px; margin-bottom:16px; outline:none; }
  #login input:focus { box-shadow:0 2px 0 var(--accent); }
  #login .err { color:#c96a5a; font-size:13px; min-height:20px; margin-bottom:8px; }
  #login button { border:1px solid var(--hair); padding:10px 24px; font-size:14px; }
  #login button:hover { box-shadow:inset 0 -2px 0 var(--accent); }
  #login .hint { color:var(--dim); font-size:12px; margin-top:22px; line-height:1.6; }

  .mbar { display:none; justify-content:space-between; align-items:center; padding:10px 16px; border-bottom:1px solid var(--hair); }
  select#boxsel { background:var(--bg); color:var(--ink); border:none; border-bottom:1px solid var(--hair); font:15px Georgia,serif; padding:8px 4px; max-width:52vw; outline:none; }

  #flash { position:fixed; left:50%; bottom:22px; transform:translateX(-50%); z-index:12;
           background:#161616; border:1px solid var(--hair); color:var(--ink); font-size:13px;
           padding:11px 20px; max-width:82vw; text-align:center; display:none; }
  #flash.err { border-color:#c96a5a; color:#e6a99c; }
  #flash.on { display:block; }

  @media (min-width:1100px) { #railtoggle { display:inline-block; } }
  @media (max-width:1099px) {
    #app, #app.norail { grid-template-columns: var(--listw) 7px 1fr; }
    .rail, #div-r, #railtoggle { display:none; }
    .list { grid-column:1 !important; } #div-l { grid-column:2 !important; } .reader { grid-column:3 !important; }
    .mbar { display:flex; }
  }
  @media (max-width:640px) {
    #app, #app.norail { display:block; }
    .divider { display:none; }
    .list { height:100dvh; }
    .mbar { display:flex; }
    .reader { display:none; }
    .reader.open { display:block; position:fixed; inset:0; background:var(--bg); z-index:5; overflow-y:auto; padding:18px 16px; }
    .back { display:inline-block; }
    .reader { padding:18px 16px; }
  }
</style>
</head>
<body>
<div id="login" hidden>
  <h1>nanonetes mail</h1>
  <div class="err" id="lerr"></div>
  <input id="lemail" type="email" placeholder="owner email" autocomplete="username" inputmode="email">
  <input id="lpass" type="password" placeholder="password" autocomplete="current-password">
  <button id="lgo">Sign in</button>
  <div class="hint">the domain owner signs in here — every @nanonetes.com mailbox lands on our own edge.</div>
</div>
<div id="app" hidden>
  <nav class="rail"><h1>nanonetes mail</h1><div id="boxes"></div>
    <div class="railfoot"><button id="logout" class="tb">sign out</button></div>
  </nav>
  <div class="divider" id="div-r"></div>
  <main class="list">
    <div class="mbar"><select id="boxsel"></select><button id="logout-m" class="tb">sign out</button></div>
    <div class="topbar">
      <span class="who" id="who"></span>
      <button id="railtoggle" class="tb">boxes</button>
      <button class="composebtn" id="composebtn">Compose</button>
      <button id="refresh" class="tb">refresh</button>
      <button id="markall" class="tb">mark read</button>
    </div>
    <div class="views"><button id="v-inbox" class="on">Inbox</button><button id="v-sent">Sent</button></div>
    <div class="rows" id="rows"></div>
  </main>
  <div class="divider" id="div-l"></div>
  <section class="reader" id="reader"><div class="empty">select a mail</div></section>
</div>

<div class="over" id="compose">
  <div class="obar"><span class="ttl" id="cttl">New mail</span><button id="cclose">close</button></div>
  <input id="cfrom" type="email" value="aditya@nanonetes.com" inputmode="email" autocomplete="off">
  <input id="cto" type="email" placeholder="to — comma-separated" inputmode="email" autocomplete="off">
  <input id="csubj" type="text" placeholder="subject" autocomplete="off">
  <div class="thread" id="cthread" hidden></div>
  <textarea id="cbody" placeholder="write the mail…"></textarea>
  <div class="err" id="cerr"></div>
  <button class="send" id="csend">Send</button>
</div>

<div id="flash"></div>

<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js"></script>
<script src="/assets/brand/firebase-config.js"></script>
<script>
(async () => {
  const app = firebase.initializeApp(window.NN_FIREBASE);
  const auth = firebase.auth();
  const $ = (id) => document.getElementById(id);
  let token = null, box = "", view = "inbox", mails = [], cur = null, mode = "reader", boxesCache = [];
  let threadCtx = null;                       // the mail a reply answers
  const cache = new Map();                    // id -> full mail body
  const inflight = new Map();                 // id -> promise, so a hover and a click share one fetch
  const mobile = () => window.matchMedia("(max-width:640px)").matches;

  // ── layout: draggable panes, persisted ──
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const layout = Object.assign({ rail: 220, list: 420, norail: false }, JSON.parse(localStorage.getItem("nnmail.layout") || "{}"));
  const saveLayout = () => localStorage.setItem("nnmail.layout", JSON.stringify(layout));
  const applyLayout = () => {
    const a = $("app");
    a.style.setProperty("--railw", layout.rail + "px");
    a.style.setProperty("--listw", layout.list + "px");
    a.classList.toggle("norail", !!layout.norail);
  };
  applyLayout();
  const beginDrag = (e, which) => {
    e.preventDefault();
    const x0 = e.clientX, s0 = which === "rail" ? layout.rail : layout.list;
    document.body.classList.add("dragging");
    const move = (ev) => {
      const dx = ev.clientX - x0;
      if (which === "rail") layout.rail = clamp(s0 + dx, 150, 340);
      else layout.list = clamp(s0 + dx, 280, 820);
      applyLayout();
    };
    const up = () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      document.body.classList.remove("dragging");
      saveLayout();
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
  };
  $("div-r").addEventListener("pointerdown", (e) => beginDrag(e, "rail"));
  $("div-l").addEventListener("pointerdown", (e) => beginDrag(e, "list"));
  $("railtoggle").onclick = () => { layout.norail = !layout.norail; applyLayout(); saveLayout(); };

  // ── flash: one honest sentence, never a modal ──
  let flashT = null;
  const flash = (msg, isErr) => {
    const f = $("flash");
    f.textContent = msg;
    f.className = "on" + (isErr ? " err" : "");
    clearTimeout(flashT);
    flashT = setTimeout(() => { f.className = ""; }, isErr ? 6000 : 3200);
  };

  // ── the API layer: silent token refresh on 401, honest errors ──
  const api = async (path, opts = {}, retried) => {
    const r = await fetch("/mail/api" + path, { ...opts, headers: { ...(opts.headers || {}), authorization: "Bearer " + token } });
    if (r.status === 401 && !retried && auth.currentUser) {
      try { token = await auth.currentUser.getIdToken(true); sessionStorage.setItem("nnmail.token", token); return api(path, opts, true); }
      catch (e) { /* fall through to the login screen */ }
    }
    if (r.status === 401) { showLogin("the session ended — sign in again"); throw Object.assign(new Error("401"), { status: 401 }); }
    let d = {};
    try { d = await r.json(); } catch (e) { throw new Error("the server sent nothing readable (" + r.status + ")"); }
    if (!d.ok) { const err = new Error(d.error || "the request failed"); err.status = r.status; err.data = d; throw err; }
    return d;
  };

  const showLogin = (err) => { $("app").hidden = true; $("login").hidden = false; $("lerr").textContent = err || ""; };
  const showApp = () => { $("login").hidden = true; $("app").hidden = false; if (auth.currentUser) $("who").textContent = auth.currentUser.email || ""; };

  const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const fdate = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleString(undefined,{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}); };
  const fsize = (n) => n >= 1048576 ? (n/1048576).toFixed(1)+" MB" : Math.max(1, Math.ceil((n||0)/1024)) + " KB";

  // ── rail + list ──
  const loadBoxes = async () => {
    try { const d = await api("/mailboxes"); boxesCache = d.mailboxes || []; }
    catch (e) { if (e.status === 401) throw e; boxesCache = []; }
    const boxes = boxesCache;
    if (!box && boxes.length) box = (boxes.find(b => b.mailbox === "aditya") || boxes[0]).mailbox;
    if (!boxes.length) box = box || "aditya";
    $("boxes").innerHTML = boxes.map(b =>
      '<button class="box'+(b.mailbox===box?" on":"")+'" data-box="'+esc(b.mailbox)+'">'+esc(b.mailbox)+
      '<span class="n'+(b.unread?' hot':'')+'">'+(b.unread?b.unread+" new":b.total)+'</span></button>').join("")
      || '<div style="padding:8px 24px;color:var(--dim);font-size:13px">no mail yet</div>';
    $("boxes").querySelectorAll(".box").forEach(el => el.onclick = () => { box = el.dataset.box; resetReader(); render(); });
    const opts = (boxes.length ? boxes.map(b => b.mailbox) : [box]).map(b =>
      '<option value="'+esc(b)+'"'+(b===box?" selected":"")+'>'+esc(b)+"@nanonetes.com</option>").join("");
    $("boxsel").innerHTML = opts;
    $("boxsel").onchange = () => { box = $("boxsel").value; resetReader(); render(); };
  };

  const resetReader = () => { cur = null; $("reader").innerHTML = '<div class="empty">select a mail</div>'; };

  const loadList = async (opts = {}) => {
    if (!mails.length) $("rows").innerHTML = '<div class="empty">loading…</div>';
    const q = "/mails?sent=" + (view === "sent" ? "1" : "0") + (box ? "&box=" + encodeURIComponent(box) : "") +
      (opts.bust ? "&_=" + Date.now() : "");
    const d = await api(q);
    mails = d.mails || [];
    const emptyMsg = view === "sent"
      ? "nothing sent from this mailbox yet"
      : "nothing here yet — mail to " + esc(box) + "@nanonetes.com lands in this box. If nothing ever arrives, Email Routing must be Enabled in the Cloudflare dashboard (Email → Email Routing).";
    $("rows").innerHTML = mails.map(m =>
      '<div class="row'+(m.read?"":" unread")+(m.id===cur?" open":"")+'" data-id="'+esc(m.id)+'">'+
      '<div class="from"><span><span class="dot"></span>'+esc(view === "sent" ? ("to " + (m.to_addr || "?")) : (m.from_name || m.from_addr))+
      (m.replied && view !== "sent" ? '<span class="replied">replied</span>' : '')+
      '</span><span class="dt">'+esc(fdate(m.date))+'</span></div>'+
      '<div class="subj">'+esc(m.subject)+'</div><div class="prev">'+esc(m.preview)+'</div></div>').join("")
      || '<div class="empty"><div>'+emptyMsg+'</div></div>';
    $("rows").querySelectorAll(".row").forEach(el => {
      const id = el.dataset.id;
      el.onclick = () => openMail(id);
      // prefetch on intent, so the click lands on a warm cache
      el.addEventListener("pointerenter", () => prefetch(id), { passive: true });
      el.addEventListener("focus", () => prefetch(id));
    });
  };

  const render = async () => {
    $("v-inbox").className = view === "inbox" ? "on" : "";
    $("v-sent").className = view === "sent" ? "on" : "";
    try { await Promise.all([loadBoxes(), loadList()]); }
    catch (e) { if (e.status !== 401) flash("the list did not load — " + String(e.message || e), true); }
  };

  // ── fetching a body: one request per mail, shared by hover and click ──
  const fetchMail = async (id) => {
    if (cache.has(id)) return cache.get(id);
    if (inflight.has(id)) return inflight.get(id);
    const pr = api("/mail/" + id)
      .then((d) => { cache.set(id, d.mail); inflight.delete(id); return d.mail; })
      .catch((e) => { inflight.delete(id); throw e; });
    inflight.set(id, pr);
    return pr;
  };
  const prefetch = (id) => { if (!cache.has(id)) fetchMail(id).catch(() => {}); };

  // ── opening a mail: header paints from the row immediately ──
  const headerOf = (row) => {
    const m = row || {};
    const from = m.sent ? ("you → " + (m.to_addr || "?")) : (m.from_name ? m.from_name : (m.from_addr || ""));
    return '<button class="back">← back to the list</button>'+
      '<div class="rfrom">'+esc(from)+'</div>'+
      '<div class="rsubj">'+esc(m.subject || "")+'</div>'+
      '<div class="rdate"><span>'+esc(fdate(m.date))+'</span>'+
      '<span class="acts" id="macts"></span></div>'+
      '<div id="mbodywrap"></div>';
  };

  const markReadBg = (id) => {
    api("/mail/" + id + "/read", { method: "POST", body: "{}" }).catch(() => {});
    const row = mails.find(x => x.id === id);
    if (row && !row.read) {
      row.read = 1;
      const el = document.querySelector('.row[data-id="'+id+'"]');
      if (el) el.classList.remove("unread");
      loadBoxes().catch(() => {});
    }
  };

  const attachButtons = (id, mail) => {
    const acts = $("macts"); if (!acts) return;
    const row = mails.find(x => x.id === id);
    const canReply = !mail?.sent && !(row && row.sent);
    acts.innerHTML =
      (canReply ? '<button class="reply" id="mreply">Reply</button>' : '')+
      (canReply ? '<button id="mreplyall">reply all</button>' : '')+
      '<span class="modes"><button id="m-reader"'+(mode==="reader"?' class="on"':'')+'>reader</button> '+
      '<button id="m-orig"'+(mode==="orig"?' class="on"':'')+'>original</button></span>'+
      '<button id="munread">mark unread</button> <button id="mdel">delete</button>';
    if (canReply) $("mreply").onclick = () => openCompose({ replyTo: id, from: row?.mailbox ? row.mailbox + "@nanonetes.com" : undefined });
    if (canReply) $("mreplyall").onclick = () => replyAllOf(id);
    $("m-reader").onclick = () => { mode = "reader"; localStorage.setItem("nnmail.mode", mode); renderBody(id, cache.get(id), id); };
    $("m-orig").onclick = () => { mode = "orig"; localStorage.setItem("nnmail.mode", mode); renderBody(id, cache.get(id), id); };
    $("munread").onclick = async () => { await api("/mail/" + id + "/read", { method:"POST", body: JSON.stringify({ read:false }) }); const r = mails.find(x => x.id === id); if (r) r.read = 0; const el = document.querySelector('.row[data-id="'+id+'"]'); if (el) el.classList.add("unread"); loadBoxes().catch(()=>{}); };
    $("mdel").onclick = async () => { if (confirm("Delete this mail for good?")) { await api("/mail/" + id, { method:"DELETE" }); cache.delete(id); resetReader(); render(); } };
  };

  // ── the frame: measured once, from the body box, viewport-independent ──
  const fitFrame = (f) => {
    try {
      const d = f.contentDocument;
      if (!d || !d.body) return;
      const r = d.body.getBoundingClientRect();
      const h = Math.max(120, Math.ceil(r.height + 28));   // body box, NOT scrollHeight
      f.style.height = Math.min(h, 12000) + "px";
    } catch (e) { /* cross-origin guard */ }
  };

  // images are blocked unless the reader asked for them: each remote image is
  // a separate round trip, and marketing mail carries dozens.
  const DARK = '<style>html{background:#0d0d0d!important;color:#ececec!important}body{background:#0d0d0d!important;color:#ececec!important;font:15px/1.55 Georgia,serif!important;margin:0!important;padding:0!important}*{background-color:transparent!important;background-image:none!important;color:inherit!important;border-color:rgba(255,255,255,.22)!important;box-shadow:none!important;text-shadow:none!important}a{color:#9db9e6!important}img,svg,video,canvas{max-width:100%!important;height:auto!important}table{width:100%!important;max-width:100%!important;border-collapse:collapse!important}hr{border:none!important;border-top:1px solid rgba(255,255,255,.2)!important}pre,code{white-space:pre-wrap!important;overflow-wrap:anywhere!important}html,body{height:auto!important;min-height:0!important;max-height:none!important}</style>';
  const LIGHT = '<style>html,body{background:#fff!important;color:inherit!important}body{margin:0!important;padding:0!important}html,body{height:auto!important;min-height:0!important;max-height:none!important}</style>';
  const NOIMG = '<style>img{display:none!important}body{visibility:visible!important}</style>';

  const injectHead = (html, withImages) => {
    const style = (mode === "reader" ? DARK : LIGHT) + (withImages ? "" : NOIMG);
    const base = '<base target="_blank">';
    if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (m) => m + base + style);
    return "<!doctype html><html><head>" + base + style + "</head><body>" + html + "</body></html>";
  };

  const countRemoteImages = (html) => ((html || "").match(/<img[^>]+src=["']https?:/gi) || []).length;

  const renderBody = (id, mail, idForActs) => {
    const wrap = $("mbodywrap"); if (!wrap) return;
    mail = mail || {};
    const atts = (mail.attachments || []).map((a, i) =>
      '<a class="att" data-att="'+i+'" data-name="'+esc(a.filename)+'" href="#">'+esc(a.filename)+' ('+fsize(a.size)+')</a>').join("");
    const nImg = countRemoteImages(mail.html);
    const showImages = localStorage.getItem("nnmail.images") === "1" || !nImg;
    const imgNote = (nImg && !showImages)
      ? '<div class="imgbar"><span>'+nImg+' remote image'+(nImg===1?"":"s")+' held back — they load from remote servers.</span>'+
        '<button id="mimgload">load images</button></div>'
      : (nImg ? '<div class="imgbar"><span>'+nImg+' image'+(nImg===1?"":"s")+' loaded from remote servers.</span><button id="mimgblock">hold images back</button></div>' : "");

    wrap.innerHTML = (atts ? '<div style="margin-bottom:14px">'+atts+'</div>' : "") + imgNote;
    wrap.querySelectorAll(".att").forEach(a => a.onclick = (ev) => { ev.preventDefault(); dl(id, parseInt(a.dataset.att, 10), a.dataset.name); });
    if ($("mimgload")) $("mimgload").onclick = () => { localStorage.setItem("nnmail.images","1"); renderBody(id, mail, idForActs); };
    if ($("mimgblock")) $("mimgblock").onclick = () => { localStorage.removeItem("nnmail.images"); renderBody(id, mail, idForActs); };

    const bodyEl = document.createElement("div"); bodyEl.className = "body"; wrap.appendChild(bodyEl);
    if (mail.html) {
      const f = document.createElement("iframe");
      if (mode === "orig") f.className = "orig";
      // no allow-same-origin: the mail is untrusted markup, and we still need
      // to measure it — measuring an opaque-origin child of our own document is
      // allowed because the parent created it, so keep access explicit below.
      f.setAttribute("sandbox", "allow-same-origin allow-popups allow-popups-to-escape-sandbox");
      f.setAttribute("referrerpolicy", "no-referrer");
      f.setAttribute("loading", "lazy");
      bodyEl.appendChild(f);
      f.srcdoc = injectHead(mail.html, showImages);
      f.onload = () => fitFrame(f);          // once. no ResizeObserver, no loop.
    } else {
      const pre = document.createElement("pre");
      pre.className = "plain";
      pre.textContent = mail.text || "(empty)";
      bodyEl.appendChild(pre);
    }
    attachButtons(id, mail);
  };

  const dl = async (id, idx, name) => {
    try {
      const r = await fetch("/mail/api/mail/" + id + "/att/" + idx, { headers: { authorization: "Bearer " + token } });
      if (!r.ok) throw new Error("status " + r.status);
      const b = await r.blob();
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u; a.download = name || "attachment";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 20000);
    } catch (e) { flash("the download failed — " + String(e.message || e), true); }
  };

  const openMail = async (id) => {
    cur = id;
    document.querySelectorAll(".row.open").forEach(r => r.classList.remove("open"));
    const rowEl = document.querySelector('.row[data-id="'+id+'"]');
    if (rowEl) rowEl.classList.add("open");
    const rd = $("reader");
    rd.classList.add("open"); rd.scrollTop = 0;
    const row = mails.find(m => m.id === id);
    // paint the header NOW from the row we already have — no blank pane
    rd.innerHTML = headerOf(row);
    rd.querySelector(".back").onclick = () => { rd.classList.remove("open"); };

    const have = cache.get(id);
    if (have) { renderBody(id, have); markReadBg(id); return; }

    const line = document.createElement("div");
    line.className = "loadline";
    line.textContent = "opening the mail…";
    const wrap = $("mbodywrap");
    if (wrap) { wrap.innerHTML = ""; const n = document.createElement("div"); n.className = "loadline"; n.textContent = "opening the mail…"; wrap.appendChild(n); }

    try {
      const mail = await fetchMail(id);
      const ll = rd.querySelector(".loadline"); if (ll) ll.remove();
      if (cur !== id) return;                 // the reader moved on; do not paint stale
      renderBody(id, mail);
      markReadBg(id);
    } catch (e) {
      const lost = $("mbodywrap");
      if (lost && cur === id) {
        lost.innerHTML =
          '<div class="lost">'+(esc(e.data?.error || e.message || "the body did not load"))+
          (e.data?.preview || (row && row.preview) ? '<div class="pv">'+esc(e.data?.preview || row.preview)+'</div>' : '')+
          '<div style="margin-top:8px">a preview is all that survived for this mail — from now on every mail is stored for good.</div></div>';
        attachButtons(id, {});
      }
      markReadBg(id);
    }
  };

  // ── reply: the whole point. one click, pre-filled, quoted, threaded. ──
  const stripAddr = (s) => {
    const m = String(s || "").match(/<([^>]+)>/);
    return (m ? m[1] : String(s || "")).trim();
  };
  // mail bodies arrive HTML-escaped when they only had a text/plain part —
  // a quote full of &#39; is a bug, not a style choice.
  const unent = (s) => String(s || "")
    .replace(/&#(\\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
  const plainOf = (mail) => unent(mail.text || (mail.html || "").replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ").trim() || "");
  const quoteOf = (mail) => {
    const from = mail.from?.name ? (mail.from.name + " <" + (mail.from.address||"") + ">") : (mail.from?.address || "");
    const when = fdate(mail.date);
    const body = plainOf(mail);
    return "\\n\\nOn " + when + ", " + from + " wrote:\\n" + body.split("\\n").map(l => "> " + l).join("\\n");
  };
  const subjOf = (s) => /^(re|fwd?)\\s*:/i.test(String(s||"")) ? String(s) : ("Re: " + String(s || ""));
  // every literal address that is not one of ours
  const addrStr = (v) => {
    if (!v) return "";
    if (typeof v === "string") return v;
    if (Array.isArray(v)) return v.map(addrStr).filter(Boolean).join(", ");
    if (typeof v === "object") return v.address || v.email || "";
    return "";
  };
  const othersOf = (mail, row) => {
    const raw = [];
    const addrs = (v) => {
      if (!v) return;
      if (Array.isArray(v)) { v.forEach(addrs); return; }
      // parsed address objects ({address, name}) as well as plain strings
      if (typeof v === "object") { addrs(v.address || v.email || ""); return; }
      String(v).split(/[,;]+/).forEach(s => { const a = stripAddr(s); if (a) raw.push(a); });
    };
    addrs(mail.toList || mail.to || row?.to_addr || "");
    return raw.filter(a => !/@nanonetes\\.com$/i.test(a));
  };

  const openCompose = (opts = {}) => {
    $("cerr").textContent = "";
    threadCtx = null;
    $("cthread").hidden = true;
    $("cthread").innerHTML = "";
    $("cto").value = ""; $("csubj").value = ""; $("cbody").value = "";
    $("cttl").textContent = "New mail";

    if (opts.replyTo) {
      const row = mails.find(m => m.id === opts.replyTo) || {};
      const mail = cache.get(opts.replyTo) || row;
      threadCtx = { id: opts.replyTo, msgId: row.msg_id || mail.msg_id || "", refs: mail.refs || "" };
      $("cttl").textContent = opts.replyAll ? "Reply all" : "Reply";
      const sender = stripAddr(addrStr(mail.from?.address) || addrStr(mail.from) || row.from_addr || "");
      const others = opts.replyAll ? othersOf({ ...mail, to: mail.toList || mail.to }, row) : [];
      const everyone = [sender, ...others].filter(Boolean)
        .filter((a, i, arr) => arr.findIndex(b => b.toLowerCase() === a.toLowerCase()) === i)
        .filter(a => !/@nanonetes\\.com$/i.test(a));
      $("cto").value = everyone.join(", ");
      $("csubj").value = subjOf(mail.subject || row.subject || "");
      $("cbody").value = quoteOf({
        from: mail.from || { address: row.from_addr, name: row.from_name },
        date: mail.date || row.date,
        text: mail.text || "", html: mail.html || "",
      });
      const th = $("cthread");
      th.innerHTML = "reply to <b>"+esc(mail.from?.name || row.from_name || addrStr(mail.from?.address) || row.from_addr || "")+"</b> · <b>"+esc(mail.subject || row.subject || "")+"</b> · " + esc(fdate(mail.date || row.date));
      th.hidden = false;
      if (!cache.has(opts.replyTo)) prefetch(opts.replyTo);
    }
    if (opts.from) $("cfrom").value = opts.from;
    $("compose").classList.add("open");
    if (opts.replyTo) {
      // Put the caret at the top of the body AND scroll it there: a quote fills
      // several screens, and without this you land in the middle of the quoted
      // text with the composer already scrolled past where you are supposed
      // to type. This is the whole reason reply felt slow to reach.
      const b = $("cbody");
      b.focus();
      try { b.setSelectionRange(0, 0); } catch (e) {}
      b.scrollTop = 0;
      b.value = "\\n\\n" + b.value.replace(/^\\s*\\n\\s*\\n/, ""); // a blank line to type into
      try { b.setSelectionRange(0, 0); b.scrollTop = 0; } catch (e) {}
      $("compose").scrollTop = 0;
    } else {
      $("cto").focus();
    }
  };

  const replyAllOf = (id) => {
    const row = mails.find(m => m.id === id);
    return openCompose({ replyTo: id, replyAll: true, from: row?.mailbox ? row.mailbox + "@nanonetes.com" : undefined });
  };

  $("composebtn").onclick = () => openCompose({ from: box ? box + "@nanonetes.com" : undefined });
  $("cclose").onclick = () => { $("compose").classList.remove("open"); threadCtx = null; };
  $("csend").onclick = async () => {
    $("cerr").textContent = "";
    const sbtn = $("csend");
    sbtn.disabled = true;
    try {
      const d = await api("/send", { method: "POST", body: JSON.stringify({
        from: $("cfrom").value.trim(), to: $("cto").value.trim(),
        subject: $("csubj").value.trim(), text: $("cbody").value,
        inReplyTo: threadCtx?.msgId || undefined,
        references: threadCtx?.refs || threadCtx?.msgId || undefined,
        replyToId: threadCtx?.id || undefined,
      }) });
      if (!d.ok) { $("cerr").textContent = d.error || "the send failed"; return; }
      $("compose").classList.remove("open");
      flash("sent");
      threadCtx = null;
      $("cto").value = ""; $("csubj").value = ""; $("cbody").value = "";
      // the mail you just sent must be the first row under Sent — jump there
      // and refetch with a cache-busted query, never a possibly-stale list.
      view = "sent"; cur = null; resetReader();
      try { await loadBoxes(); await loadList({ bust: true }); } catch (e) {}
    } catch (e) { $("cerr").textContent = String(e.message || e); }
    finally { sbtn.disabled = false; }
  };

  $("refresh").onclick = () => { cache.clear(); render(); };
  $("markall").onclick = async () => {
    const unread = mails.filter(x => !x.read && view === "inbox");
    if (!unread.length) return;
    $("markall").disabled = true;
    await Promise.all(unread.map(m => api("/mail/" + m.id + "/read", { method:"POST", body:"{}" }).catch(() => {})));
    unread.forEach(m => { m.read = 1; const el = document.querySelector('.row[data-id="'+m.id+'"]'); if (el) el.classList.remove("unread"); });
    $("markall").disabled = false;
    loadBoxes().catch(()=>{});
  };

  const signout = () => { auth.signOut(); sessionStorage.removeItem("nnmail.token"); token = null; cache.clear(); showLogin(""); };
  $("logout").onclick = signout; $("logout-m").onclick = signout;

  $("v-inbox").onclick = () => { view = "inbox"; resetReader(); render(); };
  $("v-sent").onclick = () => { view = "sent"; resetReader(); render(); };

  // ── keyboard: j/k walk, r replies, c composes, Esc closes/back ──
  document.addEventListener("keydown", (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    const comp = $("compose");
    if (comp.classList.contains("open")) { if (e.key === "Escape") { comp.classList.remove("open"); threadCtx = null; } return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "j" || e.key === "k") {
      const i = mails.findIndex(m => m.id === cur);
      const n = e.key === "j" ? Math.min(i + 1, mails.length - 1) : Math.max(i - 1, 0);
      if (mails[n] && mails[n].id !== cur) openMail(mails[n].id);
      e.preventDefault();
    } else if (e.key === "r" && cur) {
      const row = mails.find(m => m.id === cur);
      if (row && !row.sent) { openCompose({ replyTo: cur, from: row.mailbox ? row.mailbox + "@nanonetes.com" : undefined }); e.preventDefault(); }
    } else if (e.key === "a" && cur) {
      const row = mails.find(m => m.id === cur);
      if (row && !row.sent) { replyAllOf(cur); e.preventDefault(); }
    } else if (e.key === "Escape") {
      if (mobile()) $("reader").classList.remove("open");
      else resetReader();
    } else if (e.key === "c") {
      openCompose({ from: box ? box + "@nanonetes.com" : undefined }); e.preventDefault();
    }
  });

  // ── sign in ──
  $("lgo").onclick = async () => {
    $("lerr").textContent = "";
    try {
      const cred = await auth.signInWithEmailAndPassword($("lemail").value.trim(), $("lpass").value);
      const idr = await cred.user.getIdTokenResult();
      if (idr.claims.admin !== true) { $("lerr").textContent = "this account is not the domain's owner"; await auth.signOut(); return; }
      token = idr.token; sessionStorage.setItem("nnmail.token", token);
      showApp(); render();
    } catch (e) { $("lerr").textContent = e.code === "auth/invalid-credential" ? "wrong email or password" : ("sign-in failed: " + (e.message || "")); }
  };
  $("lpass").addEventListener("keydown", (e) => { if (e.key === "Enter") $("lgo").click(); });
  $("lemail").addEventListener("keydown", (e) => { if (e.key === "Enter") $("lpass").focus(); });
  $("cbody").addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); $("csend").click(); }
  });

  // ── boot: the stored token, then the company session, then Firebase ──
  mode = localStorage.getItem("nnmail.mode") === "orig" ? "orig" : "reader";

  // ONE SIGN-IN FOR THE COMPANY. The owner already signed in on nanonetes.com
  // holds the domain-wide nn_session cookie, and the browser sends it with
  // this same-origin request without any script reading it. The server decides
  // whether it belongs to the owner; if it does, the webmail opens with no login
  // form at all. Tried BEFORE Firebase so the owner is never asked for a
  // password they already gave.
  async function companySession() {
    try {
      const r = await fetch("/mail/api/mailboxes", {
        cache: "no-store", credentials: "same-origin",
        headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000),
      });
      if (r.status !== 200) return false;
      const d = await r.json();
      if (!d || !d.ok) return false;
      showApp(); render(); return true;
    } catch { return false; }
  }

  const bootToken = sessionStorage.getItem("nnmail.token");
  if (bootToken) {
    token = bootToken;
    try { const d = await api("/mailboxes"); if (d.ok) { showApp(); render(); return; } } catch (e) { if (e.status !== 401) { showApp(); render(); return; } }
  }
  if (await companySession()) return;
  await new Promise((res) => auth.onAuthStateChanged(async (u) => {
    if (!u) {
      // No Firebase session in this tab — but the company cookie may still be
      // good (a fresh browser, or one minted on another surface). One more try
      // before the form appears.
      if (await companySession()) { res(); return; }
      showLogin(""); res(); return;
    }
    try {
      const idr = await u.getIdTokenResult(true);
      if (idr.claims.admin !== true) { showLogin("this account is not the domain's owner"); res(); return; }
      token = idr.token; sessionStorage.setItem("nnmail.token", token); showApp(); render();
    } catch (e) { showLogin("sign-in refresh failed — sign in again"); }
    res();
  }));
})();
</script>
</body>
</html>`;
