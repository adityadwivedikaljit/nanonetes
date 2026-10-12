// web/apps/control-plane/main.ts — the admin console's local control-plane
// cards (Phase 5). Faithful port of the deleted brand control-plane.js asset
// (git history keeps it): the FOUR IIFEs keep their exact scope, init order,
// waitAuth polls (200 ms/15 s, plus B7's 1 s/30 s admin-claim poll) and
// graceful-degradation branches — only the module system and types changed.
// Type-level edits, each runtime-identical:
//   • `delete el.dataset.armed` needs an optional prop → `as Armed` cast;
//   • fetch init builds `body` via conditional spread instead of
//     `body: undefined` (exactOptionalPropertyTypes) — a fetch without the
//     property and one with it undefined are the same request;
//   • the two `const r = await cpFetch(...)` bindings the original discarded
//     (retire, revert-all) are awaited without a binding (deno lint
//     no-unused-vars) — the call and its await are unchanged;
//   • `esc` in B7 was dead in the source (never called) — kept verbatim under
//     a deno-lint-ignore so the port stays 1:1.
// Talks to the LOCAL control plane on 127.0.0.1:8788 (loopback-only,
// admin-token gated). If the plane is not running, the sections stay hidden —
// zero impact. Identity via brand auth.js (window.NN_AUTH); the embed preview
// mounts through nn-embed.js's window.NN_EMBED MutationObserver.

/// <reference path="../../shared/globals.d.ts" />
/// <reference lib="dom" />

// Browser-only bundle: the brand runtimes (auth.js, nn-embed.js) publish
// their surfaces on window, so `window.NN_*` is the ported source's own idiom.
// deno-lint-ignore-file no-window

/** auth.js's real user carries the full Firebase surface (getIdToken); the
    shared declaration narrows it to what pages read. Every control-plane call
    needs the ID token, so it is reached through one cast instead of widening
    web/shared/globals.d.ts. The NON-null cast keeps the original's
    TypeError-on-null behavior byte-for-byte. */
type IdTokenSource = { getIdToken(force?: boolean): Promise<string> };

/** The `data-armed` two-click confirm flag; `delete` needs an optional prop. */
type Armed = { armed?: string };

/** GET /api/sites rows (B2 roster, B5/B6 site selects, B7 site select). */
type CpSite = { name: string; slug: string; contact?: string };

/** GET /api/sections/<slug> rows (B5 cards, B7 section select). */
type CpSection = { id: string; order?: number; title?: string; hidden?: boolean };

/** GET /api/pipeline transition-log rows (B2). */
type CpPipelineEntry = {
  at: string;
  action: string;
  slug: string;
  client?: string;
  reason?: string;
};

/** GET /api/embeds catalog tool spec (B7). */
type EmbedSpec = {
  label: string;
  group: string;
  src?: string;
  srcTemplate?: string;
  height?: string;
  sandbox?: string;
  _doc?: string;
};

/* Control-plane console section (B2) — talks to the LOCAL control plane on
   127.0.0.1:8788 (loopback-only, admin-token gated). Loaded by /admin/ only.
   If the plane is not running, the section stays hidden — zero impact. */

(function initControlPlane() {
  const CP = "http://127.0.0.1:8788";

  const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
  const el = (tag: string, cls?: string | null, text?: string): HTMLElement => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  async function cpFetch<T = Record<string, unknown>>(
    path: string,
    { method = "GET", body }: { method?: string; body?: unknown } = {},
  ): Promise<T> {
    const token = await (window.NN_AUTH.user as unknown as IdTokenSource).getIdToken();
    const res = await fetch(CP + path, {
      method,
      credentials: "omit",
      headers: {
        authorization: "Bearer " + token,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      throw Object.assign(new Error(data.error || "Control-plane request failed."), {
        status: res.status,
      });
    }
    return data as T;
  }

  function renderSites(sites: CpSite[]): void {
    const list = $("cp-sites-list");
    list.replaceChildren();
    for (const s of sites) {
      const row = el("li", "admin-row");
      row.append(el("span", "", s.name));
      const state = el("span", "admin-tag", s.contact === "test" ? "test contacts" : "dormant");
      state.dataset.kind = s.contact === "test" ? "test" : "live";
      row.append(state, el("span", "admin-spacer"));
      const toggle = el(
        "button",
        "btn ghost",
        s.contact === "test" ? "Revert to dormant" : "Share for review (test)",
      ) as HTMLButtonElement;
      toggle.type = "button";
      toggle.addEventListener("click", async () => {
        try {
          const mode = s.contact === "test" ? "dormant" : "test";
          const r = await cpFetch<{ changed: number }>("/api/contact", {
            method: "POST",
            body: { site: s.slug, mode },
          });
          say(`${s.name}: ${mode} — ${r.changed} page(s) re-stamped.`);
          await loadSites();
        } catch (err) {
          say("Toggle failed: " + (err as Error).message, "error");
        }
      });
      const edit = el("button", "btn ghost", "Edit page") as HTMLButtonElement;
      edit.type = "button";
      edit.addEventListener("click", () => openEditor(s.slug));
      row.append(toggle, edit);
      list.append(row);
    }
  }

  async function loadSites(): Promise<void> {
    const data = await cpFetch<{ sites: CpSite[]; last: string; dirty?: boolean }>("/api/sites");
    renderSites(data.sites);
    $("cp-meta").textContent = `git: ${data.last}${
      data.dirty ? " · uncommitted local changes" : ""
    }`;
  }

  async function openEditor(slug: string): Promise<void> {
    const { content } = await cpFetch<{ content: string }>("/api/site/" + encodeURIComponent(slug));
    const dlg = $("cp-editor") as HTMLDialogElement;
    $("cp-editor-title").textContent = "Edit — " + slug;
    ($("cp-editor-text") as HTMLTextAreaElement).value = content;
    ($("cp-editor-save") as HTMLButtonElement).onclick = async () => {
      try {
        await cpFetch("/api/site/" + encodeURIComponent(slug), {
          method: "POST",
          body: { content: ($("cp-editor-text") as HTMLTextAreaElement).value },
        });
        say(slug + " page saved and committed. Deploy to publish.");
        dlg.close();
      } catch (err) {
        say("Save failed: " + (err as Error).message, "error");
      }
    };
    dlg.showModal();
  }

  function say(message: string, tone: "ok" | "error" = "ok"): void {
    const out = $("cp-status");
    out.textContent = message;
    out.dataset.tone = tone;
  }

  async function probe(): Promise<boolean> {
    try {
      await cpFetch("/api/status");
      return true;
    } catch (e) {
      if ((e as { status?: number }).status === 403 || (e as { status?: number }).status === 401) {
        return true; // plane up, auth handled per call
      }
      return false;
    }
  }

  // auth.js initializes window.NN_AUTH asynchronously — wait for it instead of
  // racing it (an unguarded access here once killed the whole module at load).
  const onAuthReady = async (user: { email: string } | null): Promise<void> => {
    if (!user || !window.NN_AUTH.isAdmin()) return;
    const up = await probe();
    $("cp-section").hidden = !up;
    if (!up) return;
    try {
      await loadSites();
      await loadPipeline();
    } catch (err) {
      say("Control plane reachable but listing failed: " + (err as Error).message, "error");
    }
  };
  let cpWaited = 0;
  (function waitCpAuth() {
    if (window.NN_AUTH && typeof window.NN_AUTH.onAuth === "function") {
      return window.NN_AUTH.onAuth(onAuthReady);
    }
    if ((cpWaited += 200) < 15000) return setTimeout(waitCpAuth, 200);
  })();

  /* ---------- slots & reassignment (B3) ---------- */

  async function loadPipeline(): Promise<void> {
    const data = await cpFetch<{ log: CpPipelineEntry[] }>("/api/pipeline");
    const list = $("pipeline-log");
    list.replaceChildren();
    for (const e of data.log) {
      list.append(
        el(
          "li",
          "admin-row",
          `${e.at.slice(0, 10)} — ${e.action}: ${e.slug} (${e.client || e.reason || "—"})`,
        ),
      );
    }
    if (!data.log.length) list.append(el("li", "admin-empty", "No transitions recorded yet."));
    $("pipeline-section").hidden = false;
  }

  function wirePipeline(): void {
    $("retire-btn").addEventListener("click", async () => {
      const slug = ($("retire-slug") as HTMLInputElement).value.trim();
      const reason = ($("retire-reason") as HTMLInputElement).value.trim() || "no reason given";
      if (!slug) return say("Enter the slug to retire.", "error");
      if (($("retire-btn").dataset as Armed).armed !== "yes") {
        ($("retire-btn").dataset as Armed).armed = "yes";
        $("retire-btn").textContent = "Confirm retire";
        setTimeout(() => {
          delete ($("retire-btn").dataset as Armed).armed;
          $("retire-btn").textContent = "Retire slot";
        }, 5000);
        return;
      }
      delete ($("retire-btn").dataset as Armed).armed;
      $("retire-btn").textContent = "Retire slot";
      try {
        await cpFetch("/api/pipeline/retire", { method: "POST", body: { slug, reason } });
        say(`Retired ${slug}. Subdomain goes dark at the next deploy.`);
        await loadPipeline();
        await loadSites();
      } catch (err) {
        say("Retire failed: " + (err as Error).message, "error");
      }
    });
    $("react-btn").addEventListener("click", async () => {
      try {
        const r = await cpFetch<{ entry: { slug: string; name: string } }>(
          "/api/pipeline/reactivate",
          {
            method: "POST",
            body: {
              slug: ($("react-slot") as HTMLInputElement).value.trim(),
              sub: ($("react-sub") as HTMLInputElement).value.trim(),
              name: ($("react-name") as HTMLInputElement).value.trim(),
              tagline: ($("react-tag") as HTMLInputElement).value.trim(),
              specialty: ($("react-spec") as HTMLInputElement).value.trim(),
            },
          },
        );
        say(`Reactivated ${r.entry.slug} for ${r.entry.name}. Deploy to publish.`);
        await loadPipeline();
        await loadSites();
      } catch (err) {
        say("Reactivate failed: " + (err as Error).message, "error");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("cp-revert-all").addEventListener("click", async () => {
      const b = $("cp-revert-all");
      if ((b.dataset as Armed).armed !== "yes") {
        (b.dataset as Armed).armed = "yes";
        b.textContent = "Confirm: revert fleet";
        setTimeout(() => {
          delete (b.dataset as Armed).armed;
          b.textContent = "Revert all to dormant";
        }, 4000);
        return;
      }
      delete (b.dataset as Armed).armed;
      try {
        await cpFetch("/api/revert-all", { method: "POST" });
        say("Fleet reverted to dormant baseline.");
        await loadSites();
      } catch (err) {
        say("Revert failed: " + (err as Error).message, "error");
      }
    });
    wirePipeline();
    $("cp-deploy").addEventListener("click", async () => {
      const b = $("cp-deploy") as HTMLButtonElement;
      b.disabled = true;
      say("Deploying — this runs the full pipeline and takes a few minutes…");
      try {
        const r = await cpFetch<{ tail?: string[] }>("/api/deploy", { method: "POST" });
        say("Deploy complete: " + (r.tail || []).join(" · "));
      } catch (err) {
        say("Deploy failed: " + (err as Error).message, "error");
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

  let imagePayload: { imageData: string | ArrayBuffer | null; filename: string } | null = null; // { imageData, filename } staged for the image dialog

  const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
  const el = (tag: string, cls?: string | null, text?: string): HTMLElement => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  // Honest API helper: non-2xx THROWS with the server's error message.
  // (A fetch that resolves is not a success — the pre-B5 UI learned this the hard way.)
  async function api<T = Record<string, unknown>>(
    path: string,
    { method = "GET", body }: { method?: string; body?: unknown } = {},
  ): Promise<T> {
    const token = await (window.NN_AUTH.user as unknown as IdTokenSource).getIdToken();
    const res = await fetch(CP + path, {
      method,
      credentials: "omit",
      headers: {
        authorization: "Bearer " + token,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      throw Object.assign(new Error(data.error || "Control-plane request failed."), {
        status: res.status,
      });
    }
    return data as T;
  }

  function say(message: string, tone: "ok" | "error" = "ok"): void {
    const out = $("b5-section-count");
    if (out) {
      out.textContent = message;
      out.dataset.tone = tone;
    }
  }

  async function loadSites(): Promise<void> {
    const data = await api<{ sites: CpSite[] }>("/api/sites");
    const select = $("b5-site-select") as HTMLSelectElement;
    select.replaceChildren();
    for (const s of data.sites) {
      const opt = el("option", "", `${s.name} (${s.slug})`) as HTMLOptionElement;
      opt.value = s.slug;
      select.appendChild(opt);
    }
    $("b5-sections").hidden = false;
    if (select.value) await loadSections(select.value);
  }

  async function loadSections(slug: string): Promise<void> {
    const data = await api<{ sections: CpSection[] }>(`/api/sections/${slug}`);
    const list = $("b5-section-list");
    list.replaceChildren();
    const hiddenCount = data.sections.filter((s) => s.hidden).length;
    $("b5-section-count").textContent =
      `${data.sections.length} sections · ${hiddenCount} hidden · ${slug}`;

    for (const sec of data.sections) {
      const card = el("div", "admin-card");
      const head = el("div");
      const idLine = el("strong", null, sec.id);
      if (sec.hidden) idLine.textContent += " (hidden)";
      head.append(idLine, document.createTextNode(" · " + (sec.title || "No title")));

      const row = el("div", "admin-inline-form");

      // One-action recovery: Show acts immediately; Hide confirms first.
      const toggleBtn = (sec.hidden
        ? el("button", "btn solid", "Show")
        : el("button", "btn ghost", "Hide")) as HTMLButtonElement;
      toggleBtn.type = "button";
      toggleBtn.addEventListener("click", async () => {
        if (sec.hidden) {
          try {
            await api(`/api/sections/${slug}/show`, {
              method: "POST",
              body: { sectionId: sec.id },
            });
            say(`Shown ${slug}#${sec.id}`, "ok");
          } catch (err) {
            say(`Show failed: ${(err as Error).message}`, "error");
          }
        } else {
          const dlg = $("b5-hide-dialog") as HTMLDialogElement;
          ($("b5-confirm-hide") as HTMLButtonElement).onclick = async () => {
            try {
              await api(`/api/sections/${slug}/hide`, {
                method: "POST",
                body: { sectionId: sec.id },
              });
              say(`Hidden ${slug}#${sec.id}`, "ok");
              dlg.close();
            } catch (err) {
              say(`Hide failed: ${(err as Error).message}`, "error");
              dlg.close();
            }
            loadSections(slug);
          };
          ($("b5-cancel-hide") as HTMLButtonElement).onclick = () =>
            dlg.close();
          dlg.showModal();
          return;
        }
        loadSections(slug);
      });

      // Edit button — the dialog owns its own inline error line
      const editBtn = el("button", "btn solid", "Edit") as HTMLButtonElement;
      editBtn.type = "button";
      editBtn.addEventListener("click", () => {
        const dlg = $("b5-edit-dialog") as HTMLDialogElement;
        ($("b5-find-text") as HTMLInputElement).value = "";
        ($("b5-replace-text") as HTMLInputElement).value = "";
        $("b5-edit-error").textContent = "";
        ($("b5-save-edit") as HTMLButtonElement).onclick = async () => {
          const findText = ($("b5-find-text") as HTMLInputElement).value.trim();
          const replaceText = ($("b5-replace-text") as HTMLInputElement).value.trim();
          if (!findText || !replaceText) {
            $("b5-edit-error").textContent = "Enter both find and replace text.";
            return;
          }
          try {
            await api(`/api/sections/${slug}/edit`, {
              method: "POST",
              body: { sectionId: sec.id, findText, replaceText },
            });
            say(`Edited ${slug}#${sec.id}`, "ok");
            dlg.close();
            loadSections(slug);
          } catch (err) {
            $("b5-edit-error").textContent = (err as Error).message;
          }
        };
        ($("b5-close-edit") as HTMLButtonElement).onclick = () => dlg.close();
        dlg.showModal();
      });

      // Image button — swaps the first <img> inside the section
      const imageBtn = el("button", "btn ghost", "Image") as HTMLButtonElement;
      imageBtn.type = "button";
      imageBtn.addEventListener("click", () => {
        imagePayload = null;
        ($("b5-image-file") as HTMLInputElement).value = "";
        $("b5-image-error").textContent = "";
        ($("b5-save-image") as HTMLButtonElement).disabled = true;
        const dlg = $("b5-image-dialog") as HTMLDialogElement;
        ($("b5-image-file") as HTMLInputElement).onchange = () => {
          const f = ($("b5-image-file") as HTMLInputElement).files![0];
          if (!f) {
            imagePayload = null;
            ($("b5-save-image") as HTMLButtonElement).disabled = true;
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            imagePayload = { imageData: reader.result, filename: f.name };
            ($("b5-save-image") as HTMLButtonElement).disabled = false;
          };
          reader.readAsDataURL(f);
        };
        ($("b5-save-image") as HTMLButtonElement).onclick = async () => {
          if (!imagePayload) return;
          try {
            const r = await api<{ asset: string }>(`/api/sections/${slug}/image`, {
              method: "POST",
              body: { sectionId: sec.id, ...imagePayload },
            });
            say(`Image swapped on ${slug}#${sec.id} → ${r.asset}`, "ok");
            dlg.close();
            loadSections(slug);
          } catch (err) {
            $("b5-image-error").textContent = (err as Error).message;
          }
        };
        ($("b5-close-image") as HTMLButtonElement).onclick = () => dlg.close();
        dlg.showModal();
      });

      row.append(toggleBtn, editBtn, imageBtn);
      card.append(head, row);
      list.append(card);
    }
  }

  // Site-level "restore original" — mirrors the revert-all UX (confirm dialog first)
  $("b5-restore-site").addEventListener("click", () => {
    const slug = ($("b5-site-select") as HTMLSelectElement).value;
    if (!slug) return say("Pick a site first.", "error");
    const dlg = $("b5-restore-dialog") as HTMLDialogElement;
    $("b5-restore-note").textContent =
      `This undoes every control-plane change to ${slug}'s page and returns it byte-identical to its authored state.`;
    ($("b5-confirm-restore") as HTMLButtonElement).onclick = async () => {
      try {
        const r = await api<{ restored: boolean; authoredCommit?: string }>(
          `/api/sections/${slug}/restore`,
          {
            method: "POST",
          },
        );
        say(
          r.restored
            ? `Restored ${slug} byte-identical (authored at ${r.authoredCommit})`
            : `${slug}: already at authored state`,
          "ok",
        );
      } catch (err) {
        say(`Restore failed: ${(err as Error).message}`, "error");
      }
      dlg.close();
      loadSections(slug);
    };
    ($("b5-cancel-restore") as HTMLButtonElement).onclick = () => dlg.close();
    dlg.showModal();
  });

  let sitesLoaded = false;
  const onReady = async (user: { email: string } | null): Promise<void> => {
    if (!user || !window.NN_AUTH.isAdmin()) return;
    if (sitesLoaded) return;
    sitesLoaded = true;
    try {
      await loadSites();
    } catch (_e) {
      sitesLoaded = false;
      say("Control plane unreachable — is `node scripts/control-plane.mjs` running?", "error");
    }
  };
  // auth.js initializes window.NN_AUTH asynchronously — it may not exist when
  // this module executes. Poll for it instead of racing it.
  let waited = 0;
  (function waitAuth() {
    if (window.NN_AUTH && typeof window.NN_AUTH.onAuth === "function") {
      return window.NN_AUTH.onAuth(onReady);
    }
    if ((waited += 200) < 15000) return setTimeout(waitAuth, 200);
    say("auth.js never initialized — sign-in state unknown.", "error");
  })();
})();

// =============================================================================
// B6 — Feature switchboard (per-site feature on/off, item 20)
// =============================================================================

(function initFeatureSwitchboard() {
  const CP = "http://127.0.0.1:8788";

  const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
  const el = (tag: string, cls?: string | null, text?: string): HTMLElement => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  // Honest API helper (B5 law): non-2xx THROWS with the server's message.
  async function api<T = Record<string, unknown>>(
    path: string,
    { method = "GET", body }: { method?: string; body?: unknown } = {},
  ): Promise<T> {
    const token = await (window.NN_AUTH.user as unknown as IdTokenSource).getIdToken();
    const res = await fetch(CP + path, {
      method,
      credentials: "omit",
      headers: {
        authorization: "Bearer " + token,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      throw Object.assign(new Error(data.error || "Control-plane request failed."), {
        status: res.status,
      });
    }
    return data as T;
  }

  function say(message: string, tone: "ok" | "error" = "ok"): void {
    const out = $("features-count");
    if (out) {
      out.textContent = message;
      out.dataset.tone = tone;
    }
  }

  let featureDocs: Record<string, string> = {}; // key → doc line, from GET /api/features

  async function loadSites(): Promise<void> {
    const data = await api<{ sites: CpSite[] }>("/api/sites");
    const select = $("features-site-select") as HTMLSelectElement;
    select.replaceChildren();
    for (const s of data.sites) {
      const opt = el("option", "", `${s.name} (${s.slug})`) as HTMLOptionElement;
      opt.value = s.slug;
      select.appendChild(opt);
    }
    $("features-section").hidden = false;
    if (select.value) await loadSiteFlags(select.value);
  }

  function flagRow(
    { name, doc, enabled, source, onToggle }: {
      name: string;
      doc: string;
      enabled: boolean;
      source: string;
      onToggle: () => void | Promise<void>;
    },
  ): HTMLElement {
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
    const btn =
      (enabled
        ? el("button", "btn ghost", "Turn off")
        : el("button", "btn solid", "Turn on")) as HTMLButtonElement;
    btn.type = "button";
    btn.addEventListener("click", onToggle);
    li.append(btn);
    return li;
  }

  async function loadSiteFlags(slug: string): Promise<void> {
    const data = await api<
      { flags: Record<string, { enabled: boolean; source: string }>; removed: string[] }
    >(
      `/api/features/${slug}`,
    );
    const list = $("features-list");
    list.replaceChildren();
    const off = Object.entries(data.flags).filter(([, f]) => !f.enabled);
    say(
      `${slug}: ${Object.keys(data.flags).length - off.length} on · ${off.length} off${
        data.removed.length ? " · removed: " + data.removed.join(", ") : ""
      }`,
    );

    for (const key of Object.keys(data.flags)) {
      const f = data.flags[key]!;
      list.append(flagRow({
        name: key,
        doc: featureDocs[key] || "",
        enabled: f.enabled,
        source: f.source,
        onToggle: async () => {
          if (f.enabled) {
            const dlg = $("features-off-dialog") as HTMLDialogElement;
            $("features-off-note").textContent = `${key} on ${slug}: ${
              featureDocs[key] || ""
            } The feature's markup is removed from the page; turning it back on restores the exact bytes.`;
            ($("features-confirm-off") as HTMLButtonElement).onclick = async () => {
              try {
                await api(`/api/features/${slug}`, {
                  method: "POST",
                  body: { feature: key, value: false },
                });
                say(`${key} is OFF on ${slug} — committed. Deploy to publish.`);
              } catch (err) {
                say(`Flip failed: ${(err as Error).message}`, "error");
              }
              dlg.close();
              loadSiteFlags(slug);
            };
            ($("features-cancel-off") as HTMLButtonElement).onclick = () => dlg.close();
            dlg.showModal();
          } else {
            try {
              await api(`/api/features/${slug}`, {
                method: "POST",
                body: { feature: key, value: true },
              });
              say(
                `${key} is back ON on ${slug} — site byte-identical to authored. Deploy to publish.`,
              );
            } catch (err) {
              say(`Flip failed: ${(err as Error).message}`, "error");
            }
            loadSiteFlags(slug);
          }
        },
      }));
    }
    // testContact: linked, never duplicated (one concern, one source of truth)
    const li = el("li", "admin-row");
    li.append(el("strong", null, "testContact"));
    li.append(el("span", "admin-tag", "linked"));
    li.append(
      el(
        "span",
        "",
        "toggled from the “Site control plane” card above — see roster/contact-test.json",
      ),
    );
    list.append(li);
  }

  async function loadGlobal(): Promise<void> {
    const data = await api<{ features: Record<string, { doc: string; enabled: boolean }> }>(
      "/api/features",
    );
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
          const b = ($(`features-global-btn-${key}`) as HTMLButtonElement) || null;
          // armed two-click confirm (revert-all pattern) — global flips re-stamp the fleet
          if (b && (b.dataset as Armed).armed !== "yes") {
            (b.dataset as Armed).armed = "yes";
            b.textContent = "Confirm fleet flip";
            setTimeout(() => {
              delete (b.dataset as Armed).armed;
              b.textContent = f.enabled ? "Turn off" : "Turn on";
            }, 4000);
            return;
          }
          if (b) {
            delete (b.dataset as Armed).armed;
            b.textContent = f.enabled ? "Turn off" : "Turn on";
          }
          try {
            await api("/api/features", {
              method: "POST",
              body: { feature: key, value: !f.enabled },
            });
            say(
              `Global default ${key} → ${
                !f.enabled ? "OFF" : "ON"
              } — fleet re-stamped. Deploy to publish.`,
            );
          } catch (err) {
            say(`Global flip failed: ${(err as Error).message}`, "error");
          }
          loadGlobal();
        },
      }));
      const row = list.lastChild as HTMLElement;
      const btn = row.querySelector("button")!;
      btn.id = `features-global-btn-${key}`;
    }
  }

  $("features-site-select").addEventListener(
    "change",
    () => loadSiteFlags(($("features-site-select") as HTMLSelectElement).value),
  );

  let sitesLoaded = false;
  const onReady = async (user: { email: string } | null): Promise<void> => {
    if (!user || !window.NN_AUTH.isAdmin()) return;
    if (sitesLoaded) return;
    sitesLoaded = true;
    try {
      await loadGlobal();
      await loadSites();
    } catch (_e) {
      sitesLoaded = false;
      say("Control plane unreachable — is `node scripts/control-plane.mjs` running?", "error");
    }
  };
  let waited = 0;
  (function waitAuth() {
    if (window.NN_AUTH && typeof window.NN_AUTH.onAuth === "function") {
      return window.NN_AUTH.onAuth(onReady);
    }
    if ((waited += 200) < 15000) return setTimeout(waitAuth, 200);
    say("auth.js never initialized — sign-in state unknown.", "error");
  })();
})();

// =============================================================================
// B7 — Tool embed picker (item 21)
// =============================================================================

(function initEmbedPicker() {
  const CP = "http://127.0.0.1:8788";

  const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
  const el = <T extends HTMLElement = HTMLElement>(
    tag: string,
    cls?: string | null,
    text?: string,
  ): T => {
    const n = document.createElement(tag) as T;
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  // Honest API helper (B5 law): non-2xx THROWS with the server's message.
  async function api<T = Record<string, unknown>>(
    path: string,
    { method = "GET", body }: { method?: string; body?: unknown } = {},
  ): Promise<T> {
    const token = await (window.NN_AUTH.user as unknown as IdTokenSource).getIdToken();
    const res = await fetch(CP + path, {
      method,
      credentials: "omit",
      headers: {
        authorization: "Bearer " + token,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      throw Object.assign(new Error(data.error || "Control-plane request failed."), {
        status: res.status,
      });
    }
    return data as T;
  }

  function say(message: string, tone: "ok" | "error" = "ok"): void {
    const out = $("embeds-count");
    if (out) {
      out.textContent = message;
      out.dataset.tone = tone;
    }
  }

  let catalog: { tools: Record<string, EmbedSpec> } = { tools: {} };

  // deno-lint-ignore no-unused-vars
  const esc = (s: unknown): string =>
    String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  // Same spec the server builds the committed block from — the preview must
  // never lie about what will land on the page.
  function buildPreviewEl(tool: string, token: string | undefined): HTMLElement | null {
    const spec = catalog.tools[tool];
    if (!spec) return null;
    const src = spec.srcTemplate
      ? spec.srcTemplate.replace("{token}", encodeURIComponent(token || ""))
      : spec.src;
    const div = document.createElement("div");
    div.className = "nn-embed";
    div.setAttribute("data-nn-embed", tool);
    div.setAttribute("data-nn-src", src as string);
    div.setAttribute("data-nn-height", spec.height || "560px");
    if (spec.sandbox) div.setAttribute("data-nn-sandbox", spec.sandbox);
    div.setAttribute("data-nn-title", `${spec.label} · Nanonetes`);
    div.textContent =
      `${spec.label} — a Nanonetes tool. It loads right here (JavaScript required).`;
    return div;
  }

  function currentToolNeedsToken(): boolean {
    const spec = catalog.tools[($("embeds-tool-select") as HTMLSelectElement).value];
    return Boolean(spec && spec.srcTemplate);
  }

  async function loadCatalog(): Promise<void> {
    catalog = await api<{ tools: Record<string, EmbedSpec> }>("/api/embeds");
    const select = $("embeds-tool-select") as HTMLSelectElement;
    select.replaceChildren();
    const groups = new Map<string, [string, string][]>();
    for (const [key, spec] of Object.entries(catalog.tools)) {
      if (!groups.has(spec.group)) groups.set(spec.group, []);
      groups.get(spec.group)!.push([key, spec.label]);
    }
    for (const [group, tools] of groups) {
      const og = document.createElement("optgroup");
      og.label = group;
      for (const [key, label] of tools) {
        const opt = el<HTMLOptionElement>("option", "", label);
        opt.value = key;
        opt.title = catalog.tools[key]!._doc || "";
        og.appendChild(opt);
      }
      select.appendChild(og);
    }
    syncTokenField();
  }

  function syncTokenField(): void {
    ($("embeds-token") as HTMLInputElement).hidden = !currentToolNeedsToken();
  }

  async function loadSiteEmbeds(slug: string): Promise<number> {
    const data = await api<
      { embeds: { tool: string; sectionId: string; title?: string; sectionHidden?: boolean }[] }
    >(
      `/api/embeds/${slug}`,
    );
    const list = $("embeds-list");
    list.replaceChildren();
    if (!data.embeds.length) list.append(el("li", "admin-empty", "No embeds on this site."));
    for (const e of data.embeds) {
      const li = el("li", "admin-row");
      const name = el("strong", null, catalog.tools[e.tool]?.label || e.tool);
      li.append(name, el("span", "", ` → ${e.sectionId}${e.title ? " · " + e.title : ""}`));
      if (e.sectionHidden) li.append(el("span", "admin-tag", "section hidden"));
      li.append(el("span", "admin-spacer"));
      const rm = el("button", "btn ghost", "Remove") as HTMLButtonElement;
      rm.type = "button";
      rm.addEventListener("click", async () => {
        try {
          await api(`/api/embeds/${slug}/remove`, {
            method: "POST",
            body: { tool: e.tool, sectionId: e.sectionId },
          });
          say(
            `Removed ${e.tool} from ${e.sectionId} — page byte-identical to before the apply. Deploy to publish.`,
          );
        } catch (err) {
          say(`Remove failed: ${(err as Error).message}`, "error");
        }
        loadSiteEmbeds(slug);
      });
      li.append(rm);
      list.append(li);
    }
    return data.embeds.length;
  }

  async function loadSections(slug: string): Promise<void> {
    const data = await api<{ sections: CpSection[] }>(`/api/sections/${slug}`);
    const select = $("embeds-section-select") as HTMLSelectElement;
    select.replaceChildren();
    for (const sec of data.sections) {
      const opt = el<HTMLOptionElement>(
        "option",
        "",
        `${sec.order}. ${sec.id}${sec.hidden ? " (hidden)" : ""}${
          sec.title ? " — " + sec.title : ""
        }`,
      );
      opt.value = sec.id;
      if (sec.hidden) opt.disabled = true; // server enforces this too; the UI just explains
      select.appendChild(opt);
    }
    // the designated default place: the intro section (first in registry order)
    const firstVisible = data.sections.find((s) => !s.hidden);
    if (firstVisible) select.value = firstVisible.id;
  }

  function pickedOp(): { tool: string; sectionId: string; token?: string } {
    const tokenRaw = ($("embeds-token") as HTMLInputElement).value.trim();
    const token = tokenRaw.replace(/^https?:\/\/[^/]*\/f\//, ""); // accept a pasted /f/ link
    return {
      tool: ($("embeds-tool-select") as HTMLSelectElement).value,
      sectionId: ($("embeds-section-select") as HTMLSelectElement).value,
      ...(currentToolNeedsToken() ? { token } : {}),
    };
  }

  async function refreshSite(slug: string): Promise<void> {
    await loadSections(slug);
    syncTokenField();
    const n = await loadSiteEmbeds(slug);
    say(`${slug}: ${n} embed${n === 1 ? "" : "s"} on page.`);
  }

  $("embeds-site-select").addEventListener("change", () => {
    const slug = ($("embeds-site-select") as HTMLSelectElement).value;
    if (slug) refreshSite(slug).catch((err) => say((err as Error).message, "error"));
  });
  $("embeds-tool-select").addEventListener("change", () => {
    syncTokenField();
    $("embeds-preview").replaceChildren();
  });
  $("embeds-preview-btn").addEventListener("click", () => {
    const op = pickedOp();
    if (!op.tool || !op.sectionId) return say("Pick a site, a section and a tool first.", "error");
    if (currentToolNeedsToken() && !op.token) {
      return say("Paste the form link (…/f/<token>) for this questionnaire.", "error");
    }
    const preview = $("embeds-preview");
    preview.replaceChildren();
    preview.appendChild(buildPreviewEl(op.tool, op.token) as HTMLElement);
    // NN_EMBED (nn-embed.js) auto-mounts it via its MutationObserver.
  });
  $("embeds-apply-btn").addEventListener("click", () => {
    const slug = ($("embeds-site-select") as HTMLSelectElement).value;
    if (!slug) return say("Pick a site first.", "error");
    const op = pickedOp();
    if (!op.sectionId || !op.tool) return say("Pick a section and a tool first.", "error");
    if (currentToolNeedsToken() && !op.token) {
      return say("Paste the form link (…/f/<token>) for this questionnaire.", "error");
    }
    const spec = catalog.tools[op.tool]!;
    const dlg = $("embeds-apply-dialog") as HTMLDialogElement;
    $("embeds-apply-note").textContent =
      `${spec.label} goes at the end of ${op.sectionId} on ${slug}. Auto-commits as cp(embed); removing it later restores the page byte-identical.` +
      (spec._doc ? ` ${spec._doc}` : "");
    ($("embeds-confirm-apply") as HTMLButtonElement).onclick = async () => {
      try {
        await api(`/api/embeds/${slug}`, { method: "POST", body: op });
        say(`Applied ${spec.label} to ${slug}#${op.sectionId} — committed. Deploy to publish.`);
        dlg.close();
        loadSiteEmbeds(slug);
      } catch (err) {
        say(`Apply failed: ${(err as Error).message}`, "error");
        dlg.close();
      }
    };
    ($("embeds-cancel-apply") as HTMLButtonElement).onclick = () => dlg.close();
    dlg.showModal();
  });

  let sitesLoaded = false;
  const onReady = async (user: { email: string } | null): Promise<void> => {
    if (!user || !window.NN_AUTH.isAdmin()) return;
    if (sitesLoaded) return;
    sitesLoaded = true;
    try {
      await loadCatalog();
      const data = await api<{ sites: CpSite[] }>("/api/sites");
      const select = $("embeds-site-select") as HTMLSelectElement;
      select.replaceChildren();
      for (const s of data.sites) {
        const opt = el<HTMLOptionElement>("option", "", `${s.name} (${s.slug})`);
        opt.value = s.slug;
        select.appendChild(opt);
      }
      $("embeds-section").hidden = false;
      if (select.value) await refreshSite(select.value);
    } catch (_e) {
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

// ---------------------------------------------------------------------------
// Webnetes — storefront content editor (site-content package, brief 016).
// Fields on the left, the REAL site live in the preview iframe — every
// keystroke re-applies the draft content in memory. "Save to site" is the
// explicit gate: it POSTs the content (plane auto-commits cp(webnetes)).
// ---------------------------------------------------------------------------
(function initWebnetes() {
  const CP = "http://127.0.0.1:8788";
  const $id = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
  const el = <T extends keyof HTMLElementTagNameMap>(tag: T, cls?: string | null, text?: string): HTMLElementTagNameMap[T] => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  interface Draft {
    identity: { name: string; craft: string; city: string; mark: string };
    channel: { routes: { kind: string; value: string; greeting?: string }[]; primary: string };
    pitch: { headline: string; lede: string };
    story: { id: string; heading: string; lines: string[] }[];
    description: string;
    gallery: WebnetesGallery;
    parts: WebnetesParts;
  }

  let originalHtml = "";
  let draft: Draft | null = null;
  let slug = "";
  let previewTimer: ReturnType<typeof setTimeout> | undefined;

  async function cpFetch<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
    const token = await (window.NN_AUTH.user as unknown as IdTokenSource).getIdToken();
    const res = await fetch("http://127.0.0.1:8788" + path, {
      method: opts.method || "GET",
      credentials: "omit",
      headers: {
        authorization: "Bearer " + token,
        ...(opts.body !== undefined ? { "content-type": "application/json" } : {}),
      },
      ...(opts.body !== undefined ? { body: JSON.stringify(opts.body) } : {}),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) throw Object.assign(new Error(data.error || "Control-plane request failed."), { status: res.status });
    return data as T;
  }

  function status(message: string, tone: "ok" | "error" = "ok"): void {
    const out = $id("wn-status");
    out.textContent = message;
    out.style.color = tone === "error" ? "var(--stim-red, #C6392E)" : "";
  }

  function field(id: string, label: string, value: string, oninput: (v: string) => void, max = 200): HTMLElement {
    const row = el("div", "wn-field");
    row.appendChild(el("label", null, label));
    const input = el("input") as HTMLInputElement;
    input.type = "text";
    input.id = id; // collectDraft reads by these ids — the two must stay in lockstep
    input.value = value;
    input.maxLength = max;
    input.addEventListener("input", () => { oninput(input.value); schedulePreview(); });
    row.appendChild(input);
    return row;
  }

  function schedulePreview(): void {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(rebuildPreview, 150);
  }

  function collectDraft(): Draft | null {
    if (!draft) return null;
    const read = (id: string): string => ($id(id) as HTMLInputElement).value;
    return {
      identity: { name: read("wn-name"), craft: read("wn-craft"), city: read("wn-city"), mark: read("wn-mark") },
      channel: draft.channel,
      pitch: { headline: read("wn-headline"), lede: read("wn-lede") },
      story: draft.story.map((s, i) => ({
        id: s.id,
        heading: read(`wn-story-h-${i}`),
        // paragraphs separate on a BLANK line (\n\n); single newlines inside a
        // paragraph are the template's source formatting and must survive —
        // splitting on \n multiplied one paragraph into three (the empty preview)
        lines: read(`wn-story-l-${i}`).split("\n\n").map((l) => l.trim()).filter((l) => l.length > 0),
      })),
      description: read("wn-description"),
      gallery: draft.gallery,
      parts: draft.parts,
    };
  }

  function rebuildPreview(): void {
    if (!draft) return;
    const frame = $id("wn-preview") as HTMLIFrameElement;
    try {
      const candidate = collectDraft();
      if (!candidate) return;
      // the DISCOVERED adapter applies — the raw family engine throws on sites
      // it declines (see the CRM drawer; the plane already routes this way)
      const adapter = discoverAdapter(originalHtml);
      if (!adapter) { status("No adapter claims this site yet.", "error"); return; }
      // parts named → the catalog orchestrates (content first, structure last);
      // bespoke sites (no parts) keep the pure adapter path
      const hasParts = Boolean(candidate.parts.navbar || candidate.parts.hero);
      const rendered = hasParts
        ? applyStorefrontWithParts(originalHtml, candidate as unknown as WebnetesStorefront, slug)
        : adapter.apply(originalHtml, candidate as unknown as WebnetesStorefront, slug);
      // relative assets resolve against the SITE, not the console (see crm drawer)
      frame.srcdoc = rendered.replace(/<head>/i, `<head><base href="https://${slug}.nanonetes.com/">`);
      status("Preview updated in memory — not saved.", "ok");
    } catch (e) {
      status((e as Error).message, "error");
    }
  }

  async function save(): Promise<void> {
    if (!draft) return;
    try {
      const candidate = collectDraft();
      if (!candidate) return;
      const r = await cpFetch<{ ok: boolean; html: string; deploying?: boolean }>(`/api/webnetes/${encodeURIComponent(slug)}/apply`, {
        method: "POST",
        body: { content: candidate },
      });
      originalHtml = r.html;
      status(r.deploying ? "Saved — shipping live now (a few minutes)." : "Saved to the site (auto-committed).");
    } catch (e) { status((e as Error).message, "error"); }
  }

  async function loadStorefront(picked: string): Promise<void> {
    status("Loading…");
    const r = await cpFetch<{ slug: string; content: Draft; html: string }>(`/api/webnetes/${encodeURIComponent(picked)}`);
    slug = r.slug;
    originalHtml = r.html;
    draft = r.content;
    $id("wn-editor")!.hidden = false;
    renderFields();
    rebuildPreview();
    status("Loaded.");
  }

  function renderFields(): void {
    if (!draft) return;
    const box = $id("wn-fields");
    box.replaceChildren();
    box.append(
      field("wn-name", "Name", draft.identity.name, (v) => { draft!.identity.name = v; }),
      field("wn-craft", "Craft", draft.identity.craft, (v) => { draft!.identity.craft = v; }),
      field("wn-city", "City", draft.identity.city, (v) => { draft!.identity.city = v; }),
      field("wn-mark", "Mark (initials)", draft.identity.mark, (v) => { draft!.identity.mark = v; }, 4),
      field("wn-whatsapp", "WhatsApp number", draft.channel.routes[0]?.value ?? "", (v) => { draft!.channel.routes[0]!.value = v; }, 16),
      field("wn-headline", "Headline", draft.pitch.headline, (v) => { draft!.pitch.headline = v; }),
    );
    const lede = el("div", "wn-field");
    lede.appendChild(el("label", null, "Lede"));
    const ledeTa = el("textarea") as HTMLTextAreaElement;
    ledeTa.id = "wn-lede";
    ledeTa.rows = 3;
    ledeTa.value = draft.pitch.lede;
    ledeTa.addEventListener("input", () => { draft!.pitch.lede = ledeTa.value; schedulePreview(); });
    lede.appendChild(ledeTa);
    box.appendChild(lede);
    const desc = el("div", "wn-field");
    desc.appendChild(el("label", null, "Description"));
    const descTa = el("textarea") as HTMLTextAreaElement;
    descTa.id = "wn-description";
    descTa.rows = 2;
    descTa.value = draft.description;
    descTa.addEventListener("input", () => { draft!.description = descTa.value; schedulePreview(); });
    desc.appendChild(descTa);
    box.appendChild(desc);
    draft.story.forEach((s, i) => {
      box.appendChild(el("div", "wn-story-id", `Section — ${s.id}`));
      const h = el("div", "wn-field");
      h.appendChild(el("label", null, "Heading"));
      const hIn = el("input") as HTMLInputElement;
      hIn.type = "text";
      hIn.id = `wn-story-h-${i}`;
      hIn.value = s.heading;
      hIn.addEventListener("input", () => { draft!.story[i]!.heading = hIn.value; schedulePreview(); });
      h.appendChild(hIn);
      box.appendChild(h);
      const lines = el("div", "wn-field");
      lines.appendChild(el("label", null, "Lines (one per paragraph)"));
      const lTa = el("textarea") as HTMLTextAreaElement;
      lTa.id = `wn-story-l-${i}`;
      lTa.rows = Math.max(2, s.lines.length);
      lTa.value = s.lines.join("\n\n"); // blank line = paragraph break (see collectDraft)
      lTa.addEventListener("input", () => {
        draft!.story[i]!.lines = lTa.value.split("\n").filter((l) => l.trim().length > 0);
        schedulePreview();
      });
      lines.appendChild(lTa);
      box.appendChild(lines);
    });

    // ---- W4: the gallery card (photos, layouts, section order) ----
    {
      const setG = (patch: Partial<WebnetesGallery>): void => {
        draft!.gallery = { ...draft!.gallery, ...patch };
        schedulePreview();
      };
      box.appendChild(el("div", "wn-story-id", "Gallery"));
      const on = el("input") as HTMLInputElement;
      on.type = "checkbox";
      on.id = "wn-gallery-on";
      on.checked = draft.gallery.enabled;
      on.addEventListener("change", () => setG({ enabled: on.checked }));
      const onRow = el("div", "wn-field");
      onRow.appendChild(el("label", null, "Show gallery"));
      onRow.appendChild(on);
      box.appendChild(onRow);
      box.appendChild(field("wn-gallery-heading", "Gallery heading", draft.gallery.heading, (v) => setG({ heading: v }), 80));
      const after = el("select") as HTMLSelectElement;
      after.id = "wn-gallery-after";
      for (const [value, label] of [["", "End of page"], ...draft.story.map((sec) => [sec.id, `After ${sec.heading}`])] as const) {
        const o = el("option", null, label) as HTMLOptionElement;
        o.value = value;
        after.appendChild(o);
      }
      after.value = draft.gallery.afterSection;
      after.addEventListener("change", () => setG({ afterSection: after.value }));
      const afterRow = el("div", "wn-field");
      afterRow.appendChild(el("label", null, "Position"));
      afterRow.appendChild(after);
      box.appendChild(afterRow);
      const layoutSel = el("select") as HTMLSelectElement;
      layoutSel.id = "wn-gallery-layout";
      for (const l of WEBNETES_GALLERY_LAYOUTS) {
        const o = el("option", null, l) as HTMLOptionElement;
        o.value = l;
        layoutSel.appendChild(o);
      }
      layoutSel.value = draft.gallery.layout;
      layoutSel.addEventListener("change", () => setG({ layout: layoutSel.value as WebnetesGallery["layout"] }));
      const layoutRow = el("div", "wn-field");
      layoutRow.appendChild(el("label", null, "Layout (grid · masonry · carousel)"));
      layoutRow.appendChild(layoutSel);
      box.appendChild(layoutRow);
      box.appendChild(field("wn-gallery-cols", "Columns (1–4)", String(draft.gallery.cols), (v) => setG({ cols: Math.min(4, Math.max(1, Math.round(+v) || 3)) }), 1));
    }

    // ---- the palette: named-part variants (the component catalog) ----
    if (draft.parts && (draft.parts.navbar || draft.parts.hero)) {
      const setPart = (patch: Partial<WebnetesParts>): void => {
        draft!.parts = { ...draft!.parts, ...patch };
        schedulePreview();
      };
      const mkSel = (id: string, label: string, variants: readonly string[], current: string, on: (v: string) => void): HTMLElement => {
        const sel = el("select") as HTMLSelectElement;
        sel.id = id;
        for (const v of variants) {
          const o = el("option", null, v) as HTMLOptionElement;
          o.value = v;
          sel.appendChild(o);
        }
        sel.value = current;
        sel.addEventListener("change", () => on(sel.value));
        const row = el("div", "wn-field");
        row.appendChild(el("label", null, label));
        row.appendChild(sel);
        return row;
      };
      box.appendChild(el("div", "wn-story-id", "Parts"));
      box.appendChild(mkSel("wn-parts-navbar", "Navbar", NAVBAR_VARIANTS, draft.parts.navbar, (v) => setPart({ navbar: v })));
      box.appendChild(mkSel("wn-parts-hero", "Hero", HERO_VARIANTS, draft.parts.hero, (v) => setPart({ hero: v })));
      box.appendChild(el("div", "wn-story-id", "Gallery images (site folder paths)"));
      const rowsBox = el("div", "wn-gallery-rows");
      const renderRows = (): void => {
        rowsBox.replaceChildren();
        draft!.gallery.images.forEach((im, gi) => {
          const row = el("div", "wn-gallery-row");
          const srcIn = el("input") as HTMLInputElement;
          srcIn.type = "text";
          srcIn.value = im.src;
          srcIn.placeholder = "assets/gallery/photo.jpg";
          srcIn.addEventListener("input", () => {
            draft!.gallery = { ...draft!.gallery, images: draft!.gallery.images.map((im, k) => (k === gi ? { ...im, src: srcIn.value } : im)) };
            schedulePreview();
          });
          const altIn = el("input") as HTMLInputElement;
          altIn.type = "text";
          altIn.value = im.alt;
          altIn.placeholder = "What it shows (also the alt text)";
          altIn.addEventListener("input", () => {
            draft!.gallery = { ...draft!.gallery, images: draft!.gallery.images.map((im, k) => (k === gi ? { ...im, alt: altIn.value } : im)) };
            schedulePreview();
          });
          const up = el("button", "wn-g-upload", "↑") as HTMLButtonElement;
          up.type = "button";
          up.title = "Upload a photo from this machine";
          up.addEventListener("click", () => {
            const pick = document.createElement("input");
            pick.type = "file";
            pick.accept = "image/jpeg,image/png,image/webp";
            pick.addEventListener("change", async () => {
              const file = pick.files?.[0];
              if (!file) return;
              up.disabled = true;
              up.textContent = "…";
              try {
                const token = await (window.NN_AUTH.user as unknown as IdTokenSource).getIdToken();
                const r = await fetch(CP + "/api/webnetes/" + encodeURIComponent(slug) + "/gallery-image?name=" + encodeURIComponent(file.name), {
                  method: "POST",
                  headers: { "content-type": "text/plain", authorization: "Bearer " + token },
                  body: file,
                });
                const j = (await r.json().catch(() => ({}))) as { path?: string; error?: string };
                if (!r.ok || !j.path) throw new Error(j.error || "HTTP " + r.status);
                draft!.gallery = { ...draft!.gallery, images: draft!.gallery.images.map((im, k) => (k === gi ? { ...im, src: j.path! } : im)) };
                renderRows();
                schedulePreview();
              } catch (e) {
                up.textContent = "✕";
                up.title = "Upload failed: " + ((e as Error).message || "the plane could not be reached");
              } finally { up.disabled = false; }
            });
            pick.click();
          });
          const rm = el("button", "wn-g-rm", "✕") as HTMLButtonElement;
          rm.type = "button";
          rm.addEventListener("click", () => {
            draft!.gallery = { ...draft!.gallery, images: draft!.gallery.images.filter((_, k) => k !== gi) };
            renderRows();
            schedulePreview();
          });
          row.append(srcIn, altIn, up, rm);
          rowsBox.appendChild(row);
        });
      };
      renderRows();
      box.appendChild(rowsBox);
      const add = el("button", "wn-g-add", "+ Add image") as HTMLButtonElement;
      add.type = "button";
      add.addEventListener("click", () => {
        draft!.gallery = { ...draft!.gallery, images: [...draft!.gallery.images, { src: "assets/gallery/", alt: "" }] };
        renderRows();
        schedulePreview();
      });
      box.appendChild(add);

    // ---- the Instagram chooser (the social-proof layer, ig-index) ----
    {
      const igBtn = el("button", "wn-ig-add", "◈ From Instagram") as HTMLButtonElement;
      igBtn.type = "button";
      igBtn.title = "The harvest for this site — choose media and facts into the page";
      const panel = el("div", "wn-ig-panel");
      panel.hidden = true;
      igBtn.addEventListener("click", async () => {
        if (!panel.hidden) { panel.hidden = true; return; }
        panel.hidden = false;
        panel.replaceChildren(el("div", "wn-ig-loading", "Loading the harvest…"));
        try {
          // local editing surface → the plane; deployed console → the worker
          const fromPlane = await cpFetch<{ slug: string; ig?: unknown }>(`/api/webnetes/ig/${encodeURIComponent(slug)}`)
            .catch(() => null);
          let payload: { ig?: unknown } | null = fromPlane;
          if (!payload) {
            const r = await fetch("https://auth.nanonetes.com/api/admin/crm/ig/" + encodeURIComponent(slug), { credentials: "include" });
            if (r.status === 404) { panel.replaceChildren(el("div", "wn-ig-loading", "No Instagram harvest for this site yet.")); return; }
            if (!r.ok) throw new Error("HTTP " + r.status);
            payload = (await r.json()) as { ig?: unknown };
          }
          if (!payload) throw new Error("both IG routes failed");
          const j = payload as {
            ig?: {
              handle?: string; followers?: number; pic?: string;
              media?: { images?: string[]; reels?: string[] };
              facts?: { caption?: string; likes?: number }[];
            };
          };
          const ig = j.ig;
          if (!ig) { panel.replaceChildren(el("div", "wn-ig-loading", "No harvest.")); return; }
          panel.replaceChildren();
          panel.append(el("div", "wn-ig-sub", "@" + (ig.handle ?? "") + " · " + String(ig.followers ?? 0) + " followers"));

          // media → gallery rows (site-relative paths, zero uploads)
          const media = ig.media ?? { images: [], reels: [] };
          if (ig.pic || (media.images?.length ?? 0) > 0) {
            panel.append(el("div", "wn-ig-sub", "Media — click to add to the gallery"));
            const strip = el("div", "wn-ig-media");
            const addImg = (src: string, alt: string): void => {
              const im = el("img", "wn-ig-thumb") as HTMLImageElement;
              im.src = "https://" + slug + ".nanonetes.com/" + src;
              im.alt = alt;
              im.title = alt + " — add to gallery";
              im.addEventListener("click", () => {
                // picking media turns the band ON — a row without an enabled
                // gallery would be a silent no-show in the preview
                draft!.gallery = { ...draft!.gallery, enabled: true, images: [...draft!.gallery.images, { src, alt }] };
                const onBox = $id("wn-gallery-on") as HTMLInputElement | null;
                if (onBox) onBox.checked = true;
                renderRows();
                schedulePreview();
              });
              strip.appendChild(im);
            };
            if (ig.pic) addImg(ig.pic, "Profile picture");
            for (const im of (media.images ?? []).slice(0, 6)) addImg(im, im.split("/").pop() ?? "Post image");
            if (media.reels?.length) panel.append(el("div", "wn-ig-reels", media.reels.length + " reels on file — the video band is not built yet"));
            panel.appendChild(strip);
          }

          // facts → lede / clipboard
          if (ig.facts?.length) {
            panel.append(el("div", "wn-ig-sub", "Facts — captions from the top posts"));
            for (const f of ig.facts.slice(0, 4)) {
              const row = el("div", "wn-ig-fact-row");
              const q = el("blockquote", "wn-ig-fact", (f.caption ?? "").replace(/\s+/g, " ").trim());
              row.appendChild(q);
              const acts = el("div", "wn-ig-fact-actions");
              const useLede = el("button", "wn-ig-use", "→ lede") as HTMLButtonElement;
              useLede.type = "button";
              useLede.addEventListener("click", () => {
                draft!.pitch.lede = q.textContent ?? "";
                ($id("wn-lede") as HTMLTextAreaElement).value = draft!.pitch.lede;
                schedulePreview();
              });
              const copy = el("button", "wn-ig-use", "copy") as HTMLButtonElement;
              copy.type = "button";
              copy.addEventListener("click", () => { void navigator.clipboard?.writeText(q.textContent ?? ""); });
              acts.append(useLede, copy);
              row.appendChild(acts);
              panel.appendChild(row);
            }
          }
        } catch (e) {
          panel.replaceChildren(el("div", "wn-ig-loading", "Instagram picker unreachable: " + ((e as Error).message || "the worker did not answer")));
        }
      });
      box.appendChild(igBtn);
      box.appendChild(panel);
    }
    }
  }

  async function loadSiteList(): Promise<void> {
    const sel = $id("wn-site-select") as HTMLSelectElement;
    const { sites } = await cpFetch<{ sites: { slug: string; claimed: boolean }[] }>("/api/webnetes/sites");
    sel.replaceChildren();
    const placeholder = el("option", null, "Pick a storefront…");
    placeholder.value = "";
    sel.appendChild(placeholder);
    for (const s of sites) {
      const o = el("option", null, s.slug + (s.claimed ? "" : "  (bespoke — preview/save unavailable)"));
      o.value = s.slug;
      if (!s.claimed) o.disabled = true;
      sel.appendChild(o);
    }
    sel.addEventListener("change", async () => {
      if (!sel.value) return;
      try { await loadStorefront(sel.value); }
      catch (e) { status((e as Error).message, "error"); }
    });
  }

  const waitAuth = (): Promise<boolean> => new Promise((resolve) => {
    let tries = 0;
    const t = setInterval(() => {
      tries++;
      if (window.NN_AUTH?.user) { clearInterval(t); resolve(true); }
      else if (tries > 40) { clearInterval(t); resolve(false); }
    }, 250);
  });

  (async function boot(): Promise<void> {
    if (!(await waitAuth())) return;
    const sectionEl = $id("webnetes-section");
    sectionEl.hidden = !window.NN_AUTH.isAdmin();
    if (!window.NN_AUTH.isAdmin()) return;
    await loadSiteList();
    const saveBtn = $id("wn-save");
    saveBtn.addEventListener("click", () => void save());
    // deep link: /admin/#webnetes-section:slug
    // deep link: the CRM drawer sets sessionStorage wn-slug, or #webnetes-section:slug
    let wanted = "";
    try { wanted = sessionStorage.getItem("wn-slug") || ""; } catch { /* private mode */ }
    const hm = location.hash.match(/webnetes-section:([a-z0-9-]+)/i);
    if (hm) wanted = hm[1]!;
    if (wanted) {
      const sel = $id("wn-site-select") as HTMLSelectElement;
      const target = [...sel.options].find((o) => o.value === wanted && !o.disabled);
      if (target) { sel.value = wanted; sel.dispatchEvent(new Event("change")); }
    }
  })();
})();
import { discoverAdapter, type WebnetesStorefront } from "../../../shared/webnetes.ts";
import { WEBNETES_GALLERY_LAYOUTS, type WebnetesGallery, type WebnetesParts } from "../../../shared/models/webnetes.ts";
import { applyStorefrontWithParts } from "../../../shared/components/parts.ts";
import { NAVBAR_VARIANTS } from "../../../shared/components/navbar.ts";
import { HERO_VARIANTS } from "../../../shared/components/hero.ts";
