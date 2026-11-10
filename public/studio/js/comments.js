// studio/js/comments.js — G8-v1: the comments panel, the author's feedback
// threads per section. The store rides the KV (the admin gate keeps the
// spam out); the localStorage fallback keeps the edge-only sessions honest.
// The threads bind to the SECTION — the comment names where it belongs.
(() => {
  const S = window.Studio;
  if (!S) return;
  const state = S.state;

  const siteKey = () =>
    (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").split("~")[0] || "site";

  // TOP BAR / Package 1: Preview — open the page as a visitor sees it. The
  // live URL the domain strip carries when the site is published; otherwise
  // the studio's own preview route (the composed page, not the editor chrome).
  S.preview = () => {
    const live = S.$("#ds-url")?.getAttribute("href") || S.$("#view-live")?.getAttribute("href");
    const slug = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
    const url = live || (slug ? "/?slug=" + encodeURIComponent(slug) + "&preview=1" : location.pathname + "?preview=1");
    window.open(url, "_blank", "noopener");
  };

  // TOP BAR / Package 1: the comments-bell count (the top bar's #bell-badge).
  // The badge shows the OPEN (unresolved) thread count; zero hides it.
  S.updateCommentsBell = (n) => {
    const b = S.$("#bell-badge");
    if (!b) return;
    const c = Number(n || 0);
    if (c > 0) { b.textContent = c > 99 ? "99+" : String(c); b.classList.remove("hidden"); }
    else b.classList.add("hidden");
  };

  const lsKey = () => "nn-comments-" + siteKey();
  const readLocal = () => {
    try { return JSON.parse(localStorage.getItem(lsKey()) ?? "[]"); } catch { return []; }
  };
  const writeLocal = (list) => {
    try { localStorage.setItem(lsKey(), JSON.stringify(list)); } catch { /* private mode */ }
  };

  // the store: the KV when the wire answers, the localStorage otherwise
  let remote = [];
  const comments = () => (remote.length ? remote : readLocal());

  // first paint: the bell shows the local truth immediately; the remote
  // refresh lands when the Comments tab opens (and re-sets the badge)
  try { S.updateCommentsBell(readLocal().filter((c) => !c.resolved).length); } catch { /* private mode */ }

  // Steer C: the ⋯ overflow menu's real actions + the shortcuts sheet. Every
  // item is wired to behaviour that exists (deselect → the Page panel; the
  // status-bar journal toggle; the clipboard; the deselect). No dead links.
  S.openShortcuts = () => {
    document.querySelector(".shortcuts")?.remove();
    const rows = [
      ["Undo", ["\u2318", "Z"]], ["Redo", ["\u21e7", "\u2318", "Z"]],
      ["Save & publish", ["\u2318", "S"]], ["Duplicate element", ["\u2318", "D"]],
      ["Command palette", ["\u2318", "K"]], ["Deselect", ["Esc"]],
      ["Move element up / down", ["\u2191", "\u2193"]], ["Delete element", ["\u232b"]],
    ];
    const ov = S.el("div", { class: "shortcuts", role: "dialog", "aria-label": "Keyboard shortcuts" });
    const sheet = S.el("div", { class: "sc-sheet" });
    const head = S.el("div", { class: "sc-head" });
    head.append(S.el("span", { class: "sc-title" }, "Keyboard shortcuts"));
    const close = S.el("button", { class: "sc-close", type: "button", title: "Close", "aria-label": "Close" }, "\u2715");
    head.append(close);
    sheet.append(head);
    const list = S.el("div", { class: "sc-list" });
    for (const [label, keys] of rows) {
      const r = S.el("div", { class: "sc-row" });
      r.append(S.el("span", { class: "sc-label" }, label));
      const k = S.el("span", { class: "sc-keys" });
      for (const key of keys) k.append(S.el("kbd", {}, key));
      r.append(k);
      list.append(r);
    }
    sheet.append(list);
    ov.append(sheet);
    const dismiss = () => { ov.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") dismiss(); };
    close.addEventListener("click", dismiss);
    ov.addEventListener("click", (e) => { if (e.target === ov) dismiss(); });
    document.addEventListener("keydown", onKey);
    document.body.append(ov);
  };

  (function wireTopMore() {
    const shut = () => document.querySelector("#top-more")?.removeAttribute("open");
    const on = (id, fn) => S.$(id)?.addEventListener("click", (e) => { e.preventDefault(); shut(); fn(); });
    on("#tm-pages", () => S.deselect?.());                       // → the Page panel
    on("#tm-history", () => S.$("#journal-btn")?.click());       // the status-bar journal
    on("#tm-shortcuts", () => S.openShortcuts());
    on("#tm-copy", async () => {
      const live = S.$("#ds-url")?.getAttribute("href") || location.href;
      try { await navigator.clipboard.writeText(live); S.flash?.("link copied"); }
      catch { S.flash?.("copy blocked — the URL is in the bar"); }
    });
  })();

  S.renderComments = async (hostArg) => {
    const host = hostArg ?? S.$("#comments-host");
    if (!host) return;
    host.replaceChildren(S.el("div", { class: "kiln-empty" }, "Opening the threads…"));
    try {
      // the reads ride the author's token when logged in — the edge gates
      // both ends; signed out, the local store is the honest truth
      const tok = await window.NN_AUTH?.user?.getIdToken?.();
      const headers = tok ? { authorization: "Bearer " + tok } : {};
      const r = await fetch("/api/comments/" + encodeURIComponent(siteKey()), { headers }).then((x) => x.json());
      if (r.ok) remote = r.comments ?? [];
    } catch { /* edge mode: the local store is the truth */ }
    draw(host);
  };

  // Package 3 (Wix thread grammar): a relative timestamp — "just now", "5m",
  // "2h", "3d", then the calendar date. Honest for both fresh and old threads.
  const relTime = (t) => {
    if (!t) return "just now";
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return "just now";
    const m = s / 60; if (m < 60) return Math.floor(m) + "m ago";
    const h = m / 60; if (h < 24) return Math.floor(h) + "h ago";
    const d = h / 24; if (d < 7) return Math.floor(d) + "d ago";
    try { return new Date(t).toLocaleDateString([], { month: "short", day: "numeric" }); } catch { return ""; }
  };

  function draw(host) {
    host.replaceChildren();
    const all = comments();
    // the bell: the open-thread count, kept in step on every render
    S.updateCommentsBell?.(all.filter((c) => !c.resolved).length);
    host.append(S.el("div", { class: "insp-sec" }, "Comments"));

    // the filter — Open / Resolved / All, each with its count (Wix's thread
    // filter over the page's feedback). `filter` is panel-local; draw reruns.
    let filter = "open";
    const seg = S.el("div", { class: "comment-filter" });
    const countOf = { open: all.filter((c) => !c.resolved).length, resolved: all.filter((c) => c.resolved).length, all: all.length };
    const drawFilter = () => {
      seg.replaceChildren();
      for (const [key, label] of [["open", "Open"], ["resolved", "Resolved"], ["all", "All"]]) {
        const b = S.el("button", { type: "button", class: "cf-chip", "aria-pressed": String(filter === key) });
        b.append(S.el("span", {}, label), S.el("span", { class: "cf-n" }, String(countOf[key])));
        b.addEventListener("click", () => { filter = key; draw(host); });
        seg.append(b);
      }
    };
    drawFilter();
    host.append(seg);

    const shown = all.filter((c) => filter === "all" ? true : filter === "open" ? !c.resolved : !!c.resolved);
    const box = S.el("div", { class: "comments-list" });
    if (!shown.length) box.append(S.el("div", { class: "kiln-empty" },
      filter === "resolved" ? "Nothing resolved yet." : filter === "open" ? "No open threads — all resolved." : "No threads yet — add the first below."));
    for (const cm of shown) {
      const idx = all.indexOf(cm);
      // resolved threads dim; client threads carry the accent left rule
      const row = S.el("div", { class: "comment-row" + (cm.client ? " from-client" : "") + (cm.resolved ? " is-resolved" : "") });
      // the thread head: avatar + author + relative time + the actions
      const who = cm.author || (cm.client ? "Visitor" : "You");
      const head = S.el("div", { class: "comment-head" });
      head.append(S.el("span", { class: "comment-av" + (cm.client ? " client" : "") }, (who[0] || "?").toUpperCase()));
      const meta = S.el("div", { class: "comment-meta" });
      meta.append(S.el("span", { class: "comment-author" }, who), S.el("span", { class: "comment-time" }, relTime(cm.at)));
      head.append(meta);
      const resolve = S.el("button", { class: "comment-resolve", type: "button", "aria-pressed": String(!!cm.resolved), title: cm.resolved ? "Reopen this thread" : "Resolve this thread" }, cm.resolved ? "✓" : "○");
      resolve.addEventListener("click", () => {
        if (cm.resolved) delete cm.resolved; else cm.resolved = true;
        writeLocal(all); remote = all; void persist(); draw(host);
      });
      const del = S.el("button", { class: "comment-del", type: "button", title: "Remove this comment" }, "\u00d7");
      del.addEventListener("click", () => {
        all.splice(idx, 1);
        writeLocal(all); remote = all; void persist(); draw(host);
      });
      head.append(resolve, del);
      row.append(head);
      row.append(S.el("div", { class: "comment-where" },
        (cm.client ? "from a visitor · " : "") + (cm.section || "the page")));
      row.append(S.el("div", { class: "comment-text" }, cm.text));
      // the replies — the thread under the comment (Wix's reply grammar)
      if (Array.isArray(cm.replies) && cm.replies.length) {
        const rl = S.el("div", { class: "comment-replies" });
        for (const rp of cm.replies) {
          const rau = rp.author || (rp.client ? "Visitor" : "You");
          const rr = S.el("div", { class: "comment-reply" });
          rr.append(S.el("span", { class: "comment-av small" + (rp.client ? " client" : "") }, (rau[0] || "?").toUpperCase()));
          const rb = S.el("div", { class: "comment-reply-body" });
          rb.append(S.el("span", { class: "comment-author" }, rau), S.el("span", { class: "comment-time" }, relTime(rp.at)), S.el("div", { class: "comment-text" }, rp.text));
          rr.append(rb);
          rl.append(rr);
        }
        row.append(rl);
      }
      // the reply box — Enter or Reply commits into the thread
      const replyRow = S.el("div", { class: "comment-reply-add" });
      const rin = S.el("input", { type: "text", class: "comment-reply-in", placeholder: "Reply\u2026", spellcheck: "false" });
      const rbtn = S.el("button", { class: "comment-reply-btn", type: "button" }, "Reply");
      const submit = () => {
        const v = rin.value.trim();
        if (!v) return;
        (cm.replies ??= []).push({ text: v, at: Date.now(), author: "You" });
        writeLocal(all); remote = all; void persist(); draw(host);
      };
      rbtn.addEventListener("click", submit);
      rin.addEventListener("keydown", (e2) => { if (e2.key === "Enter") { e2.preventDefault(); submit(); } });
      replyRow.append(rin, rbtn);
      row.append(replyRow);
      box.append(row);
    }
    host.append(box);

    // the add row: the section picker (the page's own sections) + the text
    const addWhere = S.el("select", { class: "comment-where-in" });
    for (const sec of state.model.slots.main ?? []) {
      const o = S.el("option", { value: sec.id ?? sec.kind }, (sec.label || sec.kind) + " (" + sec.kind + ")");
      addWhere.append(o);
    }
    const addText = S.el("input", { class: "comment-add-text", type: "text", placeholder: "The feedback...", spellcheck: "false" });
    const addBtn = S.el("button", { class: "comment-add-btn", type: "button" }, "+ Add");
    const addRow = S.el("div", { class: "comment-add-row" });
    addRow.append(addWhere, addText, addBtn);
    addBtn.addEventListener("click", () => {
      const text = addText.value.trim();
      if (!text) return;
      const secElId = addWhere.value;
      const sec = (state.model.slots.main ?? []).find((x) => (x.id ?? x.kind) === secElId);
      all.push({ section: sec ? (sec.label || sec.kind) : "the page", text, at: Date.now(), author: "You" });
      writeLocal(all);
      remote = all;
      addText.value = "";
      void persist();
      draw(host);
    });
    host.append(addRow);
  }

  async function persist() {
    try {
      const r = await fetch("/api/comments/" + encodeURIComponent(siteKey()), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ comments: comments() }),
      });
      if (r.ok) remote = comments();
    } catch { /* edge mode: the local store holds */ }
  }
})();
