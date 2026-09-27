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

  window.NN_AUTH.onAuth(async (user) => {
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
  });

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
