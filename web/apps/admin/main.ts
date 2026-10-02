// web/apps/admin/main.ts — the administration console app (Phase 5).
// Faithful port of the deleted brand admin.js asset (git history keeps it):
// identical DOM ids, message strings, armed-confirm two-click flows, API
// paths and edge-case branches — only the module system and types changed.
// Identity via brand auth.js (window.NN_AUTH.onAuth); API via nn-results.js's
// bearer helper (window.NN_RESULTS.api). Those runtimes stay shared plain-JS
// globals loaded by the page BEFORE this bundle (never imported); the typed
// surfaces live in web/shared/globals.d.ts. The impersonate call goes to the
// auth host WITH credentials so the view-as session cookie lands on
// .nanonetes.com — same-site, so SameSite=Lax permits it.

/// <reference path="../../shared/globals.d.ts" />
/// <reference lib="dom" />

// Browser-only bundle: the brand runtimes (auth.js, nn-results.js) publish
// their surfaces on window, so `window.NN_*` is the ported source's own idiom.
// deno-lint-ignore-file no-window

const AUTH_HOST = "https://auth.nanonetes.com"; // serves the same worker; cookie lands on the company domain

/** The nn-results.js bridge, as passed around the render pipeline. */
type Api = typeof window.NN_RESULTS.api;

/** A row of GET /api/admin/impersonations. */
type ImpersonationRow = { sid: string; uid: string | number; exp: number };

/** The mint response's impersonation (sid + absolute expiry, unix seconds). */
type Impersonation = ImpersonationRow & { expiresAt: number };

/** A row of GET /api/admin/users. */
type UserRow = { id: string; email: string; isAdmin?: boolean; isTest?: boolean };

/** The `data-armed` two-click confirm flag; `delete` needs an optional prop. */
type Armed = { armed?: string };

/** auth.js's real user carries the full Firebase surface (getIdToken); the
    shared declaration narrows it to what pages read. Only the impersonate
    mint needs the ID token, so it is reached through one local cast instead
    of widening web/shared/globals.d.ts. The NON-null cast keeps the original's
    TypeError-on-null behavior byte-for-byte. */
type IdTokenSource = { getIdToken(): Promise<string> };

const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;

function say(message: string, tone: "ok" | "error" = "ok"): void {
  $("admin-status").textContent = message;
  $("admin-status").dataset.tone = tone;
}

function el(tag: string, cls?: string | null, text?: string): HTMLElement {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/* ---------- view-as state (C4) ---------- */

function enterViewAs(imp: Impersonation): void {
  try {
    localStorage.setItem(
      window.NN_RESULTS.VIEWAS_KEY,
      JSON.stringify({ sid: imp.sid, exp: imp.expiresAt }),
    );
  } catch (e) {
    console.warn("[admin] could not persist view-as flag:", e);
  }
  showViewAs();
}

function showViewAs(): void {
  // administration pauses while viewing: every admin call would otherwise
  // authenticate as the VIEWED user (cookie beats bearer server-side).
  for (const id of ["identity-section", "impersonation-section", "bots-section", "users-section"]) {
    $(id).hidden = true;
  }
  $("viewas-banner").hidden = false;
}

async function exitViewAs(): Promise<void> {
  const raw = (() => {
    try {
      return localStorage.getItem(window.NN_RESULTS.VIEWAS_KEY);
    } catch {
      return null;
    }
  })();
  const sid = raw ? ((JSON.parse(raw) as { sid?: string }).sid || null) : null;
  window.NN_RESULTS.clearViewAsFlag();
  if (sid) {
    try {
      await window.NN_RESULTS.api(`/api/admin/impersonations/${encodeURIComponent(sid)}`, {
        method: "DELETE",
      });
    } catch (err) {
      if ((err as { code?: string }).code !== "not_found") {
        say("Revoke failed: " + (err as Error).message, "error");
        return;
      }
    }
  }
  // clear the view-as cookie locally (server side is already revoked)
  document.cookie = "nn_session=; Max-Age=0; domain=.nanonetes.com; path=/";
  $("viewas-banner").hidden = true;
  say("View-as ended — you are yourself again.");
  await renderAll();
}

function fmtExpiry(unixSec: number): string {
  const mins = Math.max(0, Math.round((unixSec * 1000 - Date.now()) / 60000));
  return mins > 60 ? Math.round(mins / 60) + " h left" : mins + " min left";
}

/* ---------- impersonation console ---------- */

async function mintImpersonation(userId: string): Promise<Impersonation> {
  // credentials:include — the response Set-Cookie (Domain=.nanonetes.com)
  // must reach the browser, so this call is NOT the plain bearer helper.
  const token = await (window.NN_AUTH.user as unknown as IdTokenSource).getIdToken();
  const res = await fetch(AUTH_HOST + "/api/admin/impersonate", {
    method: "POST",
    credentials: "include",
    headers: { authorization: "Bearer " + token, "content-type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    impersonation?: Impersonation;
    error?: { message?: string; code?: string };
  };
  if (!res.ok) {
    throw Object.assign(new Error(data.error?.message || "Impersonation failed."), {
      code: data.error?.code,
    });
  }
  return data.impersonation as Impersonation;
}

async function renderImpersonations(api: Api): Promise<void> {
  const list = $("impersonations-list");
  const empty = $("impersonations-empty");
  const { impersonations } = (await api("/api/admin/impersonations")) as {
    impersonations: ImpersonationRow[];
  };
  list.replaceChildren();
  empty.hidden = impersonations.length > 0;
  for (const imp of impersonations) {
    const row = el("li", "admin-row");
    row.append(
      el("code", "admin-ref", imp.sid.slice(0, 12) + "…"),
      el("span", "admin-tag", "user " + String(imp.uid).slice(0, 10) + "…"),
      el("span", "admin-spacer"),
      el("span", "", fmtExpiry(imp.exp)),
    );
    const actions = el("span", "admin-actions");
    const revoke = el("button", "btn ghost", "Revoke") as HTMLButtonElement;
    revoke.type = "button";
    revoke.addEventListener("click", async () => {
      try {
        await api(`/api/admin/impersonations/${encodeURIComponent(imp.sid)}`, { method: "DELETE" });
        say("Impersonation revoked.");
        await renderImpersonations(api);
      } catch (err) {
        say("Revoke failed: " + (err as Error).message, "error");
      }
    });
    actions.append(revoke);
    row.append(actions);
    list.append(row);
  }
  $("impersonation-section").hidden = false;
}

$("impersonate-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const userId = ($("impersonate-user") as HTMLInputElement).value.trim();
  if (!userId) return say("Enter a user id first.", "error");
  try {
    const imp = await mintImpersonation(userId);
    ($("impersonate-user") as HTMLInputElement).value = "";
    say(
      `View-as session open (${
        fmtExpiry(imp.expiresAt)
      }). This browser now shows that user's data on every platform page.`,
    );
    enterViewAs(imp);
  } catch (err) {
    say((err as Error).message, "error");
  }
});

/* ---------- seed bots ---------- */

$("bots-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body: { count: number; seed?: number } = {
    count: Number(($("bots-count") as HTMLInputElement).value) || 10,
  };
  const seed = ($("bots-seed") as HTMLInputElement).value.trim();
  if (seed) body.seed = Number(seed);
  try {
    const { seeded } =
      (await window.NN_RESULTS.api("/api/admin/seed-bots", { method: "POST", body })) as {
        seeded: number;
      };
    say(`${seeded} demonstration accounts seeded (test-flagged, never billable).`);
    await renderUsers(window.NN_RESULTS.api);
  } catch (err) {
    say(
      (err as { code?: string }).code === "conflict"
        ? "Test bots already exist — wipe them first."
        : "Seeding failed: " + (err as Error).message,
      "error",
    );
  }
});

$("bots-wipe").addEventListener("click", async () => {
  if (($("bots-wipe").dataset as Armed).armed !== "yes") {
    ($("bots-wipe").dataset as Armed).armed = "yes";
    $("bots-wipe").textContent = "Confirm wipe";
    setTimeout(() => {
      delete ($("bots-wipe").dataset as Armed).armed;
      $("bots-wipe").textContent = "Wipe all test data";
    }, 4000);
    return;
  }
  delete ($("bots-wipe").dataset as Armed).armed;
  $("bots-wipe").textContent = "Wipe all test data";
  try {
    const { wiped } =
      (await window.NN_RESULTS.api("/api/admin/test-bots", { method: "DELETE" })) as {
        wiped: { users: number; results: number; forms: number; appointments: number };
      };
    say(
      `Wiped: ${wiped.users} accounts, ${wiped.results} results, ${wiped.forms} forms, ${wiped.appointments} appointments.`,
    );
    await renderUsers(window.NN_RESULTS.api);
  } catch (err) {
    say("Wipe failed: " + (err as Error).message, "error");
  }
});

/* ---------- users ---------- */

let loadedUsers: UserRow[] = [];
let userFilter = "";

function paintUsers(users: UserRow[]): void {
  const list = $("users-list");
  const empty = $("users-empty");
  const q = userFilter.toLowerCase();
  const visible = q ? users.filter((u) => u.email.toLowerCase().includes(q)) : users;
  list.replaceChildren();
  empty.hidden = visible.length > 0;
  for (const u of visible) {
    const row = el("li", "admin-row");
    row.append(el("span", "", u.email));
    if (u.isAdmin) {
      const t = el("span", "admin-tag", "admin");
      t.dataset.kind = "admin";
      row.append(t);
    }
    if (u.isTest) {
      const t = el("span", "admin-tag", "test");
      t.dataset.kind = "test";
      row.append(t);
    }
    const spacer = el("span", "admin-spacer");
    row.append(spacer);
    const viewBtn = el("button", "btn ghost", "View as") as HTMLButtonElement;
    viewBtn.type = "button";
    viewBtn.addEventListener("click", () => {
      ($("impersonate-user") as HTMLInputElement).value = u.id;
      $("impersonation-section").scrollIntoView({ behavior: "smooth", block: "start" });
      say('Press "View as user" to open the session for ' + u.email + ".");
    });
    row.append(viewBtn);
    list.append(row);
  }
}

async function renderUsers(api: Api): Promise<void> {
  const { users } = (await api("/api/admin/users?limit=50")) as { users: UserRow[] };
  loadedUsers = users;
  paintUsers(loadedUsers);
}

/* ---------- access gate ---------- */

function closed(message: string): void {
  $("signin-prompt").hidden = message !== "signed-out";
  $("not-admin").hidden = message !== "forbidden";
  for (const id of ["identity-section", "impersonation-section", "bots-section", "users-section"]) {
    $(id).hidden = true;
  }
}

async function renderAll(): Promise<void> {
  await renderImpersonations(window.NN_RESULTS.api);
  await renderUsers(window.NN_RESULTS.api);
  $("impersonation-section").hidden = false;
  $("bots-section").hidden = false;
}

$("users-search").addEventListener("input", () => {
  userFilter = ($("users-search") as HTMLInputElement).value.trim();
  paintUsers(loadedUsers);
});

$("signin-open").addEventListener("click", () => window.NN_AUTH.open());

$("viewas-exit").addEventListener("click", () => exitViewAs());

window.NN_AUTH.onAuth(async (user) => {
  if (!user) {
    closed("signed-out");
    return;
  }
  if (!window.NN_AUTH.isAdmin()) {
    closed("forbidden");
    return;
  }
  $("signin-prompt").hidden = true;
  $("not-admin").hidden = true;
  $("admin-identity").textContent = user.email +
    " — administrator claim verified server-side on every call.";
  $("identity-section").hidden = false;
  if (window.NN_RESULTS.viewAsActive()) {
    showViewAs();
    return;
  }
  try {
    await renderImpersonations(window.NN_RESULTS.api);
    await renderUsers(window.NN_RESULTS.api);
    $("impersonation-section").hidden = false;
    $("bots-section").hidden = false;
  } catch (err) {
    say("Could not load the console: " + (err as Error).message, "error");
  }
});
