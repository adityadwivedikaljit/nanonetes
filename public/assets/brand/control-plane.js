/* Control-plane console section (B2) — talks to the LOCAL control plane on
   127.0.0.1:8788 (loopback-only, admin-token gated). Loaded by /admin/ only.
   If the plane is not running, the section stays hidden — zero impact. */
/* eslint-env browser */

(function initControlPlane() {
  const CP = "http://127.0.0.1:8788";

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  async function cpFetch(path, { method = "GET", body } = {}) {
    const token = await window.NN_AUTH.user.getIdToken();
    const res = await fetch(CP + path, {
      method,
      credentials: "omit",
      headers: {
        authorization: "Bearer " + token,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || "Control-plane request failed."), { status: res.status });
    return data;
  }

  function renderSites(sites) {
    const list = $("cp-sites-list");
    list.replaceChildren();
    for (const s of sites) {
      const row = el("li", "admin-row");
      row.append(el("span", "", s.name));
      const state = el("span", "admin-tag", s.contact === "test" ? "test contacts" : "dormant");
      state.dataset.kind = s.contact === "test" ? "test" : "live";
      row.append(state, el("span", "admin-spacer"));
      const toggle = el("button", "btn ghost", s.contact === "test" ? "Revert to dormant" : "Share for review (test)");
      toggle.type = "button";
      toggle.addEventListener("click", async () => {
        try {
          const mode = s.contact === "test" ? "dormant" : "test";
          const r = await cpFetch("/api/contact", { method: "POST", body: { site: s.slug, mode } });
          say(`${s.name}: ${mode} — ${r.changed} page(s) re-stamped.`);
          await loadSites();
        } catch (err) { say("Toggle failed: " + err.message, "error"); }
      });
      const edit = el("button", "btn ghost", "Edit page");
      edit.type = "button";
      edit.addEventListener("click", () => openEditor(s.slug));
      row.append(toggle, edit);
      list.append(row);
    }
  }

  async function loadSites() {
    const data = await cpFetch("/api/sites");
    renderSites(data.sites);
    $("cp-meta").textContent = `git: ${data.last}${data.dirty ? " · uncommitted local changes" : ""}`;
  }

  async function openEditor(slug) {
    const { content } = await cpFetch("/api/site/" + encodeURIComponent(slug));
    const dlg = $("cp-editor");
    $("cp-editor-title").textContent = "Edit — " + slug;
    $("cp-editor-text").value = content;
    $("cp-editor-save").onclick = async () => {
      try {
        await cpFetch("/api/site/" + encodeURIComponent(slug), { method: "POST", body: { content: $("cp-editor-text").value } });
        say(slug + " page saved and committed. Deploy to publish.");
        dlg.close();
      } catch (err) { say("Save failed: " + err.message, "error"); }
    };
    dlg.showModal();
  }

  function say(message, tone = "ok") {
    const out = $("cp-status");
    out.textContent = message;
    out.dataset.tone = tone;
  }

  async function probe() {
    try {
      await cpFetch("/api/status");
      return true;
    } catch (e) {
      if (e.status === 403 || e.status === 401) return true; // plane up, auth handled per call
      return false;
    }
  }

  // auth.js initializes window.NN_AUTH asynchronously — wait for it instead of
  // racing it (an unguarded access here once killed the whole module at load).
  const onAuthReady = async (user) => {
    if (!user || !window.NN_AUTH.isAdmin()) return;
    const up = await probe();
    $("cp-section").hidden = !up;
    if (!up) return;
    try {
      await loadSites();
      await loadPipeline();
    } catch (err) {
      say("Control plane reachable but listing failed: " + err.message, "error");
    }
  };
  let cpWaited = 0;
  (function waitCpAuth() {
    if (window.NN_AUTH && typeof window.NN_AUTH.onAuth === "function") return window.NN_AUTH.onAuth(onAuthReady);
    if ((cpWaited += 200) < 15000) return setTimeout(waitCpAuth, 200);
  })();

  /* ---------- slots & reassignment (B3) ---------- */

  async function loadPipeline() {
    const data = await cpFetch("/api/pipeline");
    const list = $("pipeline-log");
    list.replaceChildren();
    for (const e of data.log) {
      list.append(el("li", "admin-row", `${e.at.slice(0, 10)} — ${e.action}: ${e.slug} (${e.client || e.reason || "—"})`));
    }
    if (!data.log.length) list.append(el("li", "admin-empty", "No transitions recorded yet."));
    $("pipeline-section").hidden = false;
  }

  function wirePipeline() {
    $("retire-btn").addEventListener("click", async () => {
      const slug = $("retire-slug").value.trim();
      const reason = $("retire-reason").value.trim() || "no reason given";
      if (!slug) return say("Enter the slug to retire.", "error");
      if ($("retire-btn").dataset.armed !== "yes") {
        $("retire-btn").dataset.armed = "yes";
        $("retire-btn").textContent = "Confirm retire";
        setTimeout(() => { delete $("retire-btn").dataset.armed; $("retire-btn").textContent = "Retire slot"; }, 5000);
        return;
      }
      delete $("retire-btn").dataset.armed;
      $("retire-btn").textContent = "Retire slot";
      try {
        const r = await cpFetch("/api/pipeline/retire", { method: "POST", body: { slug, reason } });
        say(`Retired ${slug}. Subdomain goes dark at the next deploy.`);
        await loadPipeline();
        await loadSites();
      } catch (err) { say("Retire failed: " + err.message, "error"); }
    });
    $("react-btn").addEventListener("click", async () => {
      try {
        const r = await cpFetch("/api/pipeline/reactivate", { method: "POST", body: {
          slug: $("react-slot").value.trim(),
          sub: $("react-sub").value.trim(),
          name: $("react-name").value.trim(),
          tagline: $("react-tag").value.trim(),
          specialty: $("react-spec").value.trim(),
        }});
        say(`Reactivated ${r.entry.slug} for ${r.entry.name}. Deploy to publish.`);
        await loadPipeline();
        await loadSites();
      } catch (err) { say("Reactivate failed: " + err.message, "error"); }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("cp-revert-all").addEventListener("click", async () => {
      const b = $("cp-revert-all");
      if (b.dataset.armed !== "yes") {
        b.dataset.armed = "yes";
        b.textContent = "Confirm: revert fleet";
        setTimeout(() => { delete b.dataset.armed; b.textContent = "Revert all to dormant"; }, 4000);
        return;
      }
      delete b.dataset.armed;
      try {
        const r = await cpFetch("/api/revert-all", { method: "POST" });
        say("Fleet reverted to dormant baseline.");
        await loadSites();
      } catch (err) { say("Revert failed: " + err.message, "error"); }
    });
    wirePipeline();
    $("cp-deploy").addEventListener("click", async () => {
      const b = $("cp-deploy");
      b.disabled = true;
      say("Deploying — this runs the full pipeline and takes a few minutes…");
      try {
        const r = await cpFetch("/api/deploy", { method: "POST" });
        say("Deploy complete: " + (r.tail || []).join(" · "));
      } catch (err) {
        say("Deploy failed: " + err.message, "error");
      } finally {
        b.disabled = false;
      }
    });
  });
})();

// =============================================================================
// B5 — Per-section visual editor
// =============================================================================

(function initSectionEditor() {
  const CP = "http://127.0.0.1:8788";

  let imagePayload = null; // { imageData, filename } staged for the image dialog

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  // Honest API helper: non-2xx THROWS with the server's error message.
  // (A fetch that resolves is not a success — the pre-B5 UI learned this the hard way.)
  async function api(path, { method = "GET", body } = {}) {
    const token = await window.NN_AUTH.user.getIdToken();
    const res = await fetch(CP + path, {
      method,
      credentials: "omit",
      headers: {
        authorization: "Bearer " + token,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || "Control-plane request failed."), { status: res.status });
    return data;
  }

  function say(message, tone = "ok") {
    const out = $("b5-section-count");
    if (out) {
      out.textContent = message;
      out.dataset.tone = tone;
    }
  }

  async function loadSites() {
    const data = await api("/api/sites");
    const select = $("b5-site-select");
    select.replaceChildren();
    for (const s of data.sites) {
      const opt = el("option", "", `${s.name} (${s.slug})`);
      opt.value = s.slug;
      select.appendChild(opt);
    }
    $("b5-sections").hidden = false;
    if (select.value) await loadSections(select.value);
  }

  async function loadSections(slug) {
    const data = await api(`/api/sections/${slug}`);
    const list = $("b5-section-list");
    list.replaceChildren();
    const hiddenCount = data.sections.filter((s) => s.hidden).length;
    $("b5-section-count").textContent = `${data.sections.length} sections · ${hiddenCount} hidden · ${slug}`;

    for (const sec of data.sections) {
      const card = el("div", "admin-card");
      const head = el("div");
      const idLine = el("strong", null, sec.id);
      if (sec.hidden) idLine.textContent += " (hidden)";
      head.append(idLine, document.createTextNode(" · " + (sec.title || "No title")));

      const row = el("div", "admin-inline-form");

      // One-action recovery: Show acts immediately; Hide confirms first.
      const toggleBtn = sec.hidden
        ? el("button", "btn solid", "Show")
        : el("button", "btn ghost", "Hide");
      toggleBtn.type = "button";
      toggleBtn.addEventListener("click", async () => {
        if (sec.hidden) {
          try {
            await api(`/api/sections/${slug}/show`, { method: "POST", body: { sectionId: sec.id } });
            say(`Shown ${slug}#${sec.id}`, "ok");
          } catch (err) {
            say(`Show failed: ${err.message}`, "error");
          }
        } else {
          const dlg = $("b5-hide-dialog");
          $("b5-confirm-hide").onclick = async () => {
            try {
              await api(`/api/sections/${slug}/hide`, { method: "POST", body: { sectionId: sec.id } });
              say(`Hidden ${slug}#${sec.id}`, "ok");
              dlg.close();
            } catch (err) {
              say(`Hide failed: ${err.message}`, "error");
              dlg.close();
            }
            loadSections(slug);
          };
          $("b5-cancel-hide").onclick = () => dlg.close();
          dlg.showModal();
          return;
        }
        loadSections(slug);
      });

      // Edit button — the dialog owns its own inline error line
      const editBtn = el("button", "btn solid", "Edit");
      editBtn.type = "button";
      editBtn.addEventListener("click", () => {
        const dlg = $("b5-edit-dialog");
        $("b5-find-text").value = "";
        $("b5-replace-text").value = "";
        $("b5-edit-error").textContent = "";
        $("b5-save-edit").onclick = async () => {
          const findText = $("b5-find-text").value.trim();
          const replaceText = $("b5-replace-text").value.trim();
          if (!findText || !replaceText) {
            $("b5-edit-error").textContent = "Enter both find and replace text.";
            return;
          }
          try {
            await api(`/api/sections/${slug}/edit`, { method: "POST", body: { sectionId: sec.id, findText, replaceText } });
            say(`Edited ${slug}#${sec.id}`, "ok");
            dlg.close();
            loadSections(slug);
          } catch (err) {
            $("b5-edit-error").textContent = err.message;
          }
        };
        $("b5-close-edit").onclick = () => dlg.close();
        dlg.showModal();
      });

      // Image button — swaps the first <img> inside the section
      const imageBtn = el("button", "btn ghost", "Image");
      imageBtn.type = "button";
      imageBtn.addEventListener("click", () => {
        imagePayload = null;
        $("b5-image-file").value = "";
        $("b5-image-error").textContent = "";
        $("b5-save-image").disabled = true;
        const dlg = $("b5-image-dialog");
        $("b5-image-file").onchange = () => {
          const f = $("b5-image-file").files[0];
          if (!f) { imagePayload = null; $("b5-save-image").disabled = true; return; }
          const reader = new FileReader();
          reader.onload = () => {
            imagePayload = { imageData: reader.result, filename: f.name };
            $("b5-save-image").disabled = false;
          };
          reader.readAsDataURL(f);
        };
        $("b5-save-image").onclick = async () => {
          if (!imagePayload) return;
          try {
            const r = await api(`/api/sections/${slug}/image`, { method: "POST", body: { sectionId: sec.id, ...imagePayload } });
            say(`Image swapped on ${slug}#${sec.id} → ${r.asset}`, "ok");
            dlg.close();
            loadSections(slug);
          } catch (err) {
            $("b5-image-error").textContent = err.message;
          }
        };
        $("b5-close-image").onclick = () => dlg.close();
        dlg.showModal();
      });

      row.append(toggleBtn, editBtn, imageBtn);
      card.append(head, row);
      list.append(card);
    }
  }

  // Site-level "restore original" — mirrors the revert-all UX (confirm dialog first)
  $("b5-restore-site").addEventListener("click", () => {
    const slug = $("b5-site-select").value;
    if (!slug) return say("Pick a site first.", "error");
    const dlg = $("b5-restore-dialog");
    $("b5-restore-note").textContent = `This undoes every control-plane change to ${slug}'s page and returns it byte-identical to its authored state.`;
    $("b5-confirm-restore").onclick = async () => {
      try {
        const r = await api(`/api/sections/${slug}/restore`, { method: "POST" });
        say(r.restored
          ? `Restored ${slug} byte-identical (authored at ${r.authoredCommit})`
          : `${slug}: already at authored state`, "ok");
      } catch (err) {
        say(`Restore failed: ${err.message}`, "error");
      }
      dlg.close();
      loadSections(slug);
    };
    $("b5-cancel-restore").onclick = () => dlg.close();
    dlg.showModal();
  });

  let sitesLoaded = false;
  const onReady = async (user) => {
    if (!user || !window.NN_AUTH.isAdmin()) return;
    if (sitesLoaded) return;
    sitesLoaded = true;
    try {
      await loadSites();
    } catch (e) {
      sitesLoaded = false;
      say("Control plane unreachable — is `node scripts/control-plane.mjs` running?", "error");
    }
  };
  // auth.js initializes window.NN_AUTH asynchronously — it may not exist when
  // this module executes. Poll for it instead of racing it.
  let waited = 0;
  (function waitAuth() {
    if (window.NN_AUTH && typeof window.NN_AUTH.onAuth === "function") return window.NN_AUTH.onAuth(onReady);
    if ((waited += 200) < 15000) return setTimeout(waitAuth, 200);
    say("auth.js never initialized — sign-in state unknown.", "error");
  })();
})();

// =============================================================================
// B6 — Feature switchboard (per-site feature on/off, item 20)
// =============================================================================

(function initFeatureSwitchboard() {
  const CP = "http://127.0.0.1:8788";

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  // Honest API helper (B5 law): non-2xx THROWS with the server's message.
  async function api(path, { method = "GET", body } = {}) {
    const token = await window.NN_AUTH.user.getIdToken();
    const res = await fetch(CP + path, {
      method,
      credentials: "omit",
      headers: {
        authorization: "Bearer " + token,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || "Control-plane request failed."), { status: res.status });
    return data;
  }

  function say(message, tone = "ok") {
    const out = $("features-count");
    if (out) {
      out.textContent = message;
      out.dataset.tone = tone;
    }
  }

  let featureDocs = {}; // key → doc line, from GET /api/features

  async function loadSites() {
    const data = await api("/api/sites");
    const select = $("features-site-select");
    select.replaceChildren();
    for (const s of data.sites) {
      const opt = el("option", "", `${s.name} (${s.slug})`);
      opt.value = s.slug;
      select.appendChild(opt);
    }
    $("features-section").hidden = false;
    if (select.value) await loadSiteFlags(select.value);
  }

  function flagRow({ name, doc, enabled, source, onToggle }) {
    const li = el("li", "admin-row");
    const label = el("strong", null, name);
    label.title = doc || "";
    li.append(label);
    const state = el("span", "admin-tag", enabled ? "on" : "OFF");
    state.dataset.kind = enabled ? "live" : "test";
    li.append(state);
    if (source === "site") li.append(el("span", "admin-tag", "site override"));
    else li.append(el("span", "admin-tag", "global default"));
    li.append(el("span", "admin-spacer"));
    const btn = enabled ? el("button", "btn ghost", "Turn off") : el("button", "btn solid", "Turn on");
    btn.type = "button";
    btn.addEventListener("click", onToggle);
    li.append(btn);
    return li;
  }

  async function loadSiteFlags(slug) {
    const data = await api(`/api/features/${slug}`);
    const list = $("features-list");
    list.replaceChildren();
    const off = Object.entries(data.flags).filter(([, f]) => !f.enabled);
    say(`${slug}: ${Object.keys(data.flags).length - off.length} on · ${off.length} off${data.removed.length ? " · removed: " + data.removed.join(", ") : ""}`);

    for (const key of Object.keys(data.flags)) {
      const f = data.flags[key];
      list.append(flagRow({
        name: key,
        doc: featureDocs[key] || "",
        enabled: f.enabled,
        source: f.source,
        onToggle: async () => {
          if (f.enabled) {
            const dlg = $("features-off-dialog");
            $("features-off-note").textContent = `${key} on ${slug}: ${featureDocs[key] || ""} The feature's markup is removed from the page; turning it back on restores the exact bytes.`;
            $("features-confirm-off").onclick = async () => {
              try {
                await api(`/api/features/${slug}`, { method: "POST", body: { feature: key, value: false } });
                say(`${key} is OFF on ${slug} — committed. Deploy to publish.`);
              } catch (err) { say(`Flip failed: ${err.message}`, "error"); }
              dlg.close();
              loadSiteFlags(slug);
            };
            $("features-cancel-off").onclick = () => dlg.close();
            dlg.showModal();
          } else {
            try {
              await api(`/api/features/${slug}`, { method: "POST", body: { feature: key, value: true } });
              say(`${key} is back ON on ${slug} — site byte-identical to authored. Deploy to publish.`);
            } catch (err) { say(`Flip failed: ${err.message}`, "error"); }
            loadSiteFlags(slug);
          }
        },
      }));
    }
    // testContact: linked, never duplicated (one concern, one source of truth)
    const li = el("li", "admin-row");
    li.append(el("strong", null, "testContact"));
    li.append(el("span", "admin-tag", "linked"));
    li.append(el("span", "", "toggled from the “Site control plane” card above — see roster/contact-test.json"));
    list.append(li);
  }

  async function loadGlobal() {
    const data = await api("/api/features");
    featureDocs = Object.fromEntries(Object.entries(data.features).map(([k, v]) => [k, v.doc]));
    const list = $("features-global-list");
    list.replaceChildren();
    for (const [key, f] of Object.entries(data.features)) {
      list.append(flagRow({
        name: key,
        doc: f.doc,
        enabled: f.enabled,
        source: "global",
        onToggle: async () => {
          const b = $(`features-global-btn-${key}`) || null;
          // armed two-click confirm (revert-all pattern) — global flips re-stamp the fleet
          if (b && b.dataset.armed !== "yes") {
            b.dataset.armed = "yes";
            b.textContent = "Confirm fleet flip";
            setTimeout(() => { delete b.dataset.armed; b.textContent = f.enabled ? "Turn off" : "Turn on"; }, 4000);
            return;
          }
          if (b) { delete b.dataset.armed; b.textContent = f.enabled ? "Turn off" : "Turn on"; }
          try {
            await api("/api/features", { method: "POST", body: { feature: key, value: !f.enabled } });
            say(`Global default ${key} → ${!f.enabled ? "OFF" : "ON"} — fleet re-stamped. Deploy to publish.`);
          } catch (err) { say(`Global flip failed: ${err.message}`, "error"); }
          loadGlobal();
        },
      }));
      const row = list.lastChild;
      const btn = row.querySelector("button");
      btn.id = `features-global-btn-${key}`;
    }
  }

  $("features-site-select").addEventListener("change", () => loadSiteFlags($("features-site-select").value));

  let sitesLoaded = false;
  const onReady = async (user) => {
    if (!user || !window.NN_AUTH.isAdmin()) return;
    if (sitesLoaded) return;
    sitesLoaded = true;
    try {
      await loadGlobal();
      await loadSites();
    } catch (e) {
      sitesLoaded = false;
      say("Control plane unreachable — is `node scripts/control-plane.mjs` running?", "error");
    }
  };
  let waited = 0;
  (function waitAuth() {
    if (window.NN_AUTH && typeof window.NN_AUTH.onAuth === "function") return window.NN_AUTH.onAuth(onReady);
    if ((waited += 200) < 15000) return setTimeout(waitAuth, 200);
    say("auth.js never initialized — sign-in state unknown.", "error");
  })();
})();

// =============================================================================
// B7 — Tool embed picker (item 21)
// =============================================================================

(function initEmbedPicker() {
  const CP = "http://127.0.0.1:8788";

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  // Honest API helper (B5 law): non-2xx THROWS with the server's message.
  async function api(path, { method = "GET", body } = {}) {
    const token = await window.NN_AUTH.user.getIdToken();
    const res = await fetch(CP + path, {
      method,
      credentials: "omit",
      headers: {
        authorization: "Bearer " + token,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || "Control-plane request failed."), { status: res.status });
    return data;
  }

  function say(message, tone = "ok") {
    const out = $("embeds-count");
    if (out) {
      out.textContent = message;
      out.dataset.tone = tone;
    }
  }

  let catalog = { tools: {} };

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  // Same spec the server builds the committed block from — the preview must
  // never lie about what will land on the page.
  function buildPreviewEl(tool, token) {
    const spec = catalog.tools[tool];
    if (!spec) return null;
    const src = spec.srcTemplate ? spec.srcTemplate.replace("{token}", encodeURIComponent(token || "")) : spec.src;
    const div = document.createElement("div");
    div.className = "nn-embed";
    div.setAttribute("data-nn-embed", tool);
    div.setAttribute("data-nn-src", src);
    div.setAttribute("data-nn-height", spec.height || "560px");
    if (spec.sandbox) div.setAttribute("data-nn-sandbox", spec.sandbox);
    div.setAttribute("data-nn-title", `${spec.label} · Nanonetes`);
    div.textContent = `${spec.label} — a Nanonetes tool. It loads right here (JavaScript required).`;
    return div;
  }

  function currentToolNeedsToken() {
    const spec = catalog.tools[$("embeds-tool-select").value];
    return Boolean(spec && spec.srcTemplate);
  }

  async function loadCatalog() {
    catalog = await api("/api/embeds");
    const select = $("embeds-tool-select");
    select.replaceChildren();
    const groups = new Map();
    for (const [key, spec] of Object.entries(catalog.tools)) {
      if (!groups.has(spec.group)) groups.set(spec.group, []);
      groups.get(spec.group).push([key, spec.label]);
    }
    for (const [group, tools] of groups) {
      const og = document.createElement("optgroup");
      og.label = group;
      for (const [key, label] of tools) {
        const opt = el("option", "", label);
        opt.value = key;
        opt.title = catalog.tools[key]._doc || "";
        og.appendChild(opt);
      }
      select.appendChild(og);
    }
    syncTokenField();
  }

  function syncTokenField() {
    $("embeds-token").hidden = !currentToolNeedsToken();
  }

  async function loadSiteEmbeds(slug) {
    const data = await api(`/api/embeds/${slug}`);
    const list = $("embeds-list");
    list.replaceChildren();
    if (!data.embeds.length) list.append(el("li", "admin-empty", "No embeds on this site."));
    for (const e of data.embeds) {
      const li = el("li", "admin-row");
      const name = el("strong", null, catalog.tools[e.tool]?.label || e.tool);
      li.append(name, el("span", "", ` → ${e.sectionId}${e.title ? " · " + e.title : ""}`));
      if (e.sectionHidden) li.append(el("span", "admin-tag", "section hidden"));
      li.append(el("span", "admin-spacer"));
      const rm = el("button", "btn ghost", "Remove");
      rm.type = "button";
      rm.addEventListener("click", async () => {
        try {
          await api(`/api/embeds/${slug}/remove`, { method: "POST", body: { tool: e.tool, sectionId: e.sectionId } });
          say(`Removed ${e.tool} from ${e.sectionId} — page byte-identical to before the apply. Deploy to publish.`);
        } catch (err) { say(`Remove failed: ${err.message}`, "error"); }
        loadSiteEmbeds(slug);
      });
      li.append(rm);
      list.append(li);
    }
    return data.embeds.length;
  }

  async function loadSections(slug) {
    const data = await api(`/api/sections/${slug}`);
    const select = $("embeds-section-select");
    select.replaceChildren();
    for (const sec of data.sections) {
      const opt = el("option", "", `${sec.order}. ${sec.id}${sec.hidden ? " (hidden)" : ""}${sec.title ? " — " + sec.title : ""}`);
      opt.value = sec.id;
      if (sec.hidden) opt.disabled = true; // server enforces this too; the UI just explains
      select.appendChild(opt);
    }
    // the designated default place: the intro section (first in registry order)
    const firstVisible = data.sections.find((s) => !s.hidden);
    if (firstVisible) select.value = firstVisible.id;
  }

  function pickedOp() {
    const tokenRaw = $("embeds-token").value.trim();
    const token = tokenRaw.replace(/^https?:\/\/[^/]*\/f\//, ""); // accept a pasted /f/ link
    return {
      tool: $("embeds-tool-select").value,
      sectionId: $("embeds-section-select").value,
      ...(currentToolNeedsToken() ? { token } : {}),
    };
  }

  async function refreshSite(slug) {
    await loadSections(slug);
    syncTokenField();
    const n = await loadSiteEmbeds(slug);
    say(`${slug}: ${n} embed${n === 1 ? "" : "s"} on page.`);
  }

  $("embeds-site-select").addEventListener("change", () => {
    const slug = $("embeds-site-select").value;
    if (slug) refreshSite(slug).catch((err) => say(err.message, "error"));
  });
  $("embeds-tool-select").addEventListener("change", () => {
    syncTokenField();
    $("embeds-preview").replaceChildren();
  });
  $("embeds-preview-btn").addEventListener("click", () => {
    const op = pickedOp();
    if (!op.tool || !op.sectionId) return say("Pick a site, a section and a tool first.", "error");
    if (currentToolNeedsToken() && !op.token) return say("Paste the form link (…/f/<token>) for this questionnaire.", "error");
    const preview = $("embeds-preview");
    preview.replaceChildren();
    preview.appendChild(buildPreviewEl(op.tool, op.token));
    // NN_EMBED (nn-embed.js) auto-mounts it via its MutationObserver.
  });
  $("embeds-apply-btn").addEventListener("click", () => {
    const slug = $("embeds-site-select").value;
    if (!slug) return say("Pick a site first.", "error");
    const op = pickedOp();
    if (!op.sectionId || !op.tool) return say("Pick a section and a tool first.", "error");
    if (currentToolNeedsToken() && !op.token) return say("Paste the form link (…/f/<token>) for this questionnaire.", "error");
    const spec = catalog.tools[op.tool];
    const dlg = $("embeds-apply-dialog");
    $("embeds-apply-note").textContent =
      `${spec.label} goes at the end of ${op.sectionId} on ${slug}. Auto-commits as cp(embed); removing it later restores the page byte-identical.` +
      (spec._doc ? ` ${spec._doc}` : "");
    $("embeds-confirm-apply").onclick = async () => {
      try {
        await api(`/api/embeds/${slug}`, { method: "POST", body: op });
        say(`Applied ${spec.label} to ${slug}#${op.sectionId} — committed. Deploy to publish.`);
        dlg.close();
        loadSiteEmbeds(slug);
      } catch (err) {
        say(`Apply failed: ${err.message}`, "error");
        dlg.close();
      }
    };
    $("embeds-cancel-apply").onclick = () => dlg.close();
    dlg.showModal();
  });

  let sitesLoaded = false;
  const onReady = async (user) => {
    if (!user || !window.NN_AUTH.isAdmin()) return;
    if (sitesLoaded) return;
    sitesLoaded = true;
    try {
      await loadCatalog();
      const data = await api("/api/sites");
      const select = $("embeds-site-select");
      select.replaceChildren();
      for (const s of data.sites) {
        const opt = el("option", "", `${s.name} (${s.slug})`);
        opt.value = s.slug;
        select.appendChild(opt);
      }
      $("embeds-section").hidden = false;
      if (select.value) await refreshSite(select.value);
    } catch (e) {
      sitesLoaded = false;
      say("Control plane unreachable — is `node scripts/control-plane.mjs` running?", "error");
    }
  };
  // auth.js initializes asynchronously AND the admin claim can lag the first
  // onAuth emission on session-restore loads — subscribe, then poll until the
  // card actually loads (a single onAuth shot once left the card hidden).
  let waited = 0;
  (function waitAuth() {
    if (window.NN_AUTH && typeof window.NN_AUTH.onAuth === "function") {
      window.NN_AUTH.onAuth(onReady);
      (function poll() {
        if (sitesLoaded || (waited += 1000) > 30000) return;
        onReady(window.NN_AUTH.user);
        setTimeout(poll, 1000);
      })();
      return;
    }
    if ((waited += 200) < 15000) return setTimeout(waitAuth, 200);
    say("auth.js never initialized — sign-in state unknown.", "error");
  })();
})();
