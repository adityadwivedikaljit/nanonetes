// studio/js/submissions.js — the editor's Submissions tab: the owner reads the
// form's own submissions table, and manages it with the actions Wix documents
// (wix-forms-viewing-and-managing-a-submissions-table): the Inbox / Spam /
// Trash tabs, "Report as spam", "Report as not spam", "Move to trash",
// "Permanently delete", "Edit under Submission details", and "Export" to CSV.
//
// The reader rides the same token as every other studio panel (comments.js,
// assets.js) — the edge gates the table to the site's owner; a signed-out
// session is told honestly there is nothing to show rather than shown a lie.
//
// The manual is silent on the exact order of the three tabs and on the wording
// of Trash's un-delete control ("Restore" here); everything else is quoted.
(() => {
  const S = window.Studio;
  if (!S) return;
  const state = S.state;

  // The contact citizen is the product's one form; the table is keyed
  // (site, formId). Wix gives each form its own unique table — this is a list
  // of one, and the shape is the same if a second form lands.
  const FORMS = [{ id: "contact", name: "Contact form" }];

  const siteKey = () =>
    (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").split("~")[0] || "site";

  // the Wix tabs, in the order the article lists them (Inbox, then Spam, Trash)
  const TABS = [
    { key: "inbox", label: "Inbox" },
    { key: "spam", label: "Spam" },
    { key: "trash", label: "Trash" },
  ];

  const isoUtc = (at) => {
    const d = new Date(at);
    if (Number.isNaN(d.getTime())) return at || "";
    return d.toISOString().slice(0, 16).replace("T", " ") + " UTC";
  };

  const authHeaders = async (json) => {
    const tok = await window.NN_AUTH?.user?.getIdToken?.();
    return { ...(json ? { "content-type": "application/json" } : {}), ...(tok ? { authorization: "Bearer " + tok } : {}) };
  };

  let rows = [];
  let tab = "inbox";
  let filterField = "name";
  let filterValue = "";
  let selected = new Set();
  let site = siteKey();

  async function load() {
    const headers = await authHeaders(false);
    const form = FORMS[0];
    const r = await fetch(
      "/api/forms/" + encodeURIComponent(form.id) + "/submissions?site=" + encodeURIComponent(site),
      { headers },
    ).then((x) => x.json()).catch(() => ({ ok: false }));
    rows = r?.ok && Array.isArray(r.submissions) ? r.submissions : [];
  }

  async function act(id, action, edits) {
    const form = FORMS[0];
    const headers = await authHeaders(true);
    const res = await fetch(
      "/api/forms/" + encodeURIComponent(form.id) + "/submissions/" + encodeURIComponent(id),
      { method: "PATCH", headers, body: JSON.stringify({ site, action, ...(edits ? { edits } : {}) }) },
    ).then((x) => x.json()).catch(() => ({ ok: false }));
    return res;
  }

  async function bulk(action) {
    for (const id of [...selected]) await act(id, action);
    selected = new Set();
    await load();
    draw();
  }

  async function exportCsv() {
    const form = FORMS[0];
    const headers = await authHeaders(false);
    const params = new URLSearchParams({ site, status: tab });
    if (selected.size) params.set("ids", [...selected].join(","));
    const res = await fetch(
      "/api/forms/" + encodeURIComponent(form.id) + "/submissions.csv?" + params.toString(),
      { headers },
    );
    if (!res.ok) { S.flash?.("export failed — are you signed in as the owner?"); return; }
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = form.id + "-submissions.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    S.flash?.("CSV exported");
  }

  const matches = (s) => {
    if (!filterValue) return true;
    const q = filterValue.toLowerCase();
    const name = ((s.firstName || "") + " " + (s.lastName || "")).toLowerCase();
    if (filterField === "name") return name.includes(q);
    if (filterField === "email") return (s.email || "").toLowerCase().includes(q);
    if (filterField === "message") return (s.message || "").toLowerCase().includes(q);
    return true;
  };

  async function draw() {
    const host = S.$("#submissions-host");
    if (!host) return;
    site = siteKey();
    if (host.dataset.loaded !== site) {
      host.replaceChildren(S.el("div", { class: "kiln-empty" }, "Opening the submissions..."));
      await load();
      host.dataset.loaded = site;
    }
    host.replaceChildren();

    // the tab bar with live counts — Inbox / Spam / Trash (Wix's three tabs)
    const counts = { inbox: 0, spam: 0, trash: 0 };
    for (const s of rows) if (counts[s.status] !== undefined) counts[s.status]++;
    const seg = S.el("div", { class: "comment-filter subs-tabs" });
    for (const t of TABS) {
      const b = S.el("button", { type: "button", class: "cf-chip", "aria-pressed": String(tab === t.key) });
      b.append(S.el("span", {}, t.label), S.el("span", { class: "cf-n" }, String(counts[t.key])));
      b.addEventListener("click", () => { tab = t.key; selected = new Set(); draw(); });
      seg.append(b);
    }
    host.append(seg);

    // the toolbar: Filter (Wix's "Click Filter") + Export
    const bar = S.el("div", { class: "subs-bar" });
    const fld = S.el("select", { class: "subs-field", title: "Filter by" });
    for (const [k, label] of [["name", "Name"], ["email", "Email"], ["message", "Message"]]) {
      const o = S.el("option", { value: k }, label);
      if (k === filterField) o.selected = true;
      fld.append(o);
    }
    fld.addEventListener("change", () => { filterField = fld.value; draw(); });
    const fin = S.el("input", { class: "subs-filter", type: "search", placeholder: "Filter\u2026", value: filterValue, spellcheck: "false" });
    fin.addEventListener("input", () => { filterValue = fin.value; draw(); });
    const exp = S.el("button", { type: "button", class: "btn ghost subs-export", title: "Export the tab (or the checked rows) to CSV" }, "Export");
    exp.addEventListener("click", exportCsv);
    bar.append(fld, fin, exp);
    host.append(bar);

    const shown = rows.filter((s) => s.status === tab && matches(s));

    // the bulk actions for the active tab (Wix's checkbox → action grammar)
    if (shown.length) {
      const actions = S.el("div", { class: "subs-bar subs-actions" });
      const n = S.el("span", { class: "subs-count" }, selected.size + " selected");
      actions.append(n);
      const mk = (label, fn) => {
        const b = S.el("button", { type: "button", class: "btn ghost" }, label);
        b.disabled = selected.size === 0;
        b.addEventListener("click", fn);
        return b;
      };
      if (tab === "inbox") {
        actions.append(
          mk("Report as spam", () => bulk("report_spam")),
          mk("Move to trash", () => bulk("move_to_trash")),
        );
      } else if (tab === "spam") {
        actions.append(
          mk("Report as not spam", () => bulk("not_spam")),
          mk("Move to trash", () => bulk("move_to_trash")),
          mk("Permanently delete", () => bulk("delete")),
        );
      } else {
        actions.append(
          mk("Restore", () => bulk("restore")),
          mk("Permanently delete", () => bulk("delete")),
        );
      }
      host.append(actions);
    }

    // the table — the four business columns Wix documents, plus the row select
    const wrap = S.el("div", { class: "subs-tablewrap" });
    const table = S.el("table", { class: "subs-table" });
    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    const selAll = S.el("input", { type: "checkbox", class: "subs-check", title: "Select all" });
    selAll.checked = shown.length > 0 && shown.every((s) => selected.has(s.id));
    selAll.addEventListener("change", () => {
      selected = new Set(selAll.checked ? shown.map((s) => s.id) : []);
      draw();
    });
    const thSel = document.createElement("th"); thSel.append(selAll); hr.append(thSel);
    for (const label of ["Submission time", "First name", "Last name", "Email", "Message", ""]) {
      hr.append(S.el("th", {}, label));
    }
    thead.append(hr); table.append(thead);

    const tbody = document.createElement("tbody");
    if (!shown.length) {
      const tr = document.createElement("tr");
      const td = S.el("td", { class: "subs-empty", colspan: "7" },
        tab === "inbox" ? "No submissions yet — visitors' messages land here."
          : tab === "spam" ? "Nothing in Spam. Flagged submissions stay here for 30 days."
          : "Trash is empty. Deleted submissions stay here for 180 days.");
      tr.append(td); tbody.append(tr);
    }
    for (const s of shown) {
      const tr = document.createElement("tr");
      tr.className = "subs-row";
      const tdSel = document.createElement("td");
      const cb = S.el("input", { type: "checkbox", class: "subs-check" });
      cb.checked = selected.has(s.id);
      cb.addEventListener("change", () => { cb.checked ? selected.add(s.id) : selected.delete(s.id); draw(); });
      tdSel.append(cb); tr.append(tdSel);
      tr.append(S.el("td", { class: "subs-when" }, isoUtc(s.at)));
      tr.append(S.el("td", {}, s.firstName || ""));
      tr.append(S.el("td", {}, s.lastName || ""));
      tr.append(S.el("td", { class: "subs-email" }, s.email || ""));
      tr.append(S.el("td", { class: "subs-msg" }, s.message || ""));
      const tdAct = document.createElement("td");
      const edit = S.el("button", { type: "button", class: "subs-link", title: "Edit under Submission details" }, "Edit");
      edit.addEventListener("click", () => openDetail(s, tr));
      tdAct.append(edit);
      tr.append(tdAct);
      tbody.append(tr);
    }
    table.append(tbody);
    wrap.append(table);
    host.append(wrap);
  }

  // the details drawer — Wix's "Edit under Submission details"
  function openDetail(s, rowEl) {
    const open = rowEl.nextElementSibling && rowEl.nextElementSibling.classList.contains("subs-detail-row");
    if (open) { rowEl.parentElement.removeChild(rowEl.nextElementSibling); return; }
    const tr = document.createElement("tr");
    tr.className = "subs-detail-row";
    const td = S.el("td", { colspan: "7" });
    const box = S.el("div", { class: "subs-detail" });
    const field = (label, key) => {
      const lab = S.el("label", { class: "subs-detail-field" });
      lab.append(S.el("span", {}, label));
      const inp = S.el("input", { type: key === "email" ? "email" : "text", value: s[key] || "" });
      lab.append(inp);
      box.append(lab);
      return inp;
    };
    const fn = field("First name", "firstName");
    const ln = field("Last name", "lastName");
    const em = field("Email", "email");
    const msgLab = S.el("label", { class: "subs-detail-field" });
    msgLab.append(S.el("span", {}, "Message"));
    const msg = S.el("textarea", { rows: "3" }, s.message || "");
    msgLab.append(msg);
    box.append(msgLab);
    const save = S.el("button", { type: "button", class: "btn solid" }, "Save");
    save.addEventListener("click", async () => {
      const r = await act(s.id, "edit", { firstName: fn.value, lastName: ln.value, email: em.value, message: msg.value });
      if (r?.ok) { S.flash?.("saved"); await load(); draw(); }
      else S.flash?.("save refused — " + (r?.error ?? "are you signed in as the owner?"));
    });
    box.append(save);
    td.append(box);
    tr.append(td);
    rowEl.after(tr);
  }

  S.renderSubmissions = async (hostArg) => {
    if (!hostArg) await draw();
    else { const h = S.$("#submissions-host"); if (h) { h.dataset.loaded = ""; await draw(); } }
  };
  // a site switch clears the cache so the next open re-reads the right table
  S.$("#slug-input")?.addEventListener("input", () => {
    const h = S.$("#submissions-host");
    if (h) h.dataset.loaded = "";
  });
})();
