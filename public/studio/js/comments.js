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

  S.renderComments = async (hostArg) => {
    const host = hostArg ?? S.$("#comments-host");
    if (!host) return;
    host.replaceChildren(S.el("div", { class: "kiln-empty" }, "Opening the threads…"));
    try {
      const r = await fetch("/api/comments/" + encodeURIComponent(siteKey())).then((x) => x.json());
      if (r.ok) remote = r.comments ?? [];
    } catch { /* edge mode: the local store is the truth */ }
    draw(host);
  };

  function draw(host) {
    host.replaceChildren();
    const list = comments();
    host.append(S.el("div", { class: "insp-sec" }, "Comments"));
    host.append(S.el("div", { class: "kiln-empty" }, "The feedback threads, per section. The author's notes — the clients' own form comes later."));

    const box = S.el("div", { class: "comments-list" });
    if (!list.length) box.append(S.el("div", { class: "kiln-empty" }, "No threads yet — add the first below."));
    for (const [i, cm] of list.entries()) {
      const row = S.el("div", { class: "comment-row" + (cm.client ? " from-client" : "") });
      row.append(
        S.el("div", { class: "comment-where" }, (cm.client ? "from a visitor · " : "") + (cm.section || "the page")),
        S.el("div", { class: "comment-text" }, cm.text),
      );
      const del = S.el("span", { class: "page-del", title: "Remove this comment" }, "\u00d7");
      del.addEventListener("click", () => {
        list.splice(i, 1);
        writeLocal(list);
        remote = list;
        void persist();
        S.renderComments(host);
      });
      row.append(del);
      box.append(row);
    }
    host.append(box);

    // the add row: the section picker (the page's own sections) + the text
    const addWhere = S.el("select", { class: "comment-where-in" });
    for (const sec of state.model.slots.main ?? []) {
      const o = S.el("option", { value: sec.id ?? sec.kind }, (sec.label || sec.kind) + " (" + sec.kind + ")");
      addWhere.append(o);
    }
    const addText = S.el("input", { class: "comment-add-text", type: "text", placeholder: "The feedback…", spellcheck: "false" });
    const addBtn = S.el("button", { class: "comment-add-btn", type: "button" }, "+ Add");
    const addRow = S.el("div", { class: "comment-add-row" });
    addRow.append(addWhere, addText, addBtn);
    addBtn.addEventListener("click", () => {
      const text = addText.value.trim();
      if (!text) return;
      const secElId = addWhere.value;
      const sec = (state.model.slots.main ?? []).find((x) => (x.id ?? x.kind) === secElId);
      list.push({ section: sec ? (sec.label || sec.kind) : "the page", text, at: Date.now() });
      writeLocal(list);
      remote = list;
      addText.value = "";
      void persist();
      S.renderComments(host);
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
