// web/apps/account/main.ts — the account page app (Phase 4b).
// Faithful port of the deleted brand account.js asset (git history keeps it):
// identical DOM ids, message strings, status tones, API paths and edge-case
// branches — only the module system and types changed.
// Identity comes from brand auth.js (window.NN_AUTH.onAuth); API calls go
// through nn-results.js's bearer-first helper (window.NN_RESULTS.api). Those
// runtimes stay plain-JS globals loaded by the page BEFORE this bundle; the
// typed surfaces live in web/shared/globals.d.ts. Response bodies are parsed
// with the shared models (shared/mod.ts) — the same contract worker.ts serves.

/// <reference path="../../shared/globals.d.ts" />
/// <reference lib="dom" />

// Browser-only bundle: the brand runtimes (auth.js, nn-results.js) publish
// their surfaces on window, so `window.NN_*` is the ported source's own idiom.
// deno-lint-ignore-file no-window

import {
  arrayOf,
  batteryResultFromApiRow,
  type BatteryResult,
  isObj,
  type Profile,
  profileFromApi,
  type ProfileRole,
  type Share,
  shareFromApi,
  shareState,
  type ShareState,
} from "../../../shared/mod.ts";

/** nn-results.js's bearer-first helper, as the page loads it as a global. */
type Api = (
  path: string,
  opts?: { method?: string; body?: unknown },
) => Promise<Record<string, unknown>>;

/** The data-edit keys authored in public/account/index.html (#identity-fields). */
type EditKey = "displayName" | "age" | "gender" | "birthdate";

/** Profile fields the UI can save (inline-edit + settings form patches). */
type ProfilePatch = {
  displayName?: string;
  age?: number | null;
  gender?: string | null;
  birthdate?: string | null;
};

let lastResults: BatteryResult[] = [];

const $ = (id: string): HTMLElement | null => document.getElementById(id);
const status = $("account-status")!;

function say(message: string, tone: "ok" | "error" = "ok"): void {
  status.textContent = message;
  status.dataset.tone = tone;
}

function fmtDate(unixSec: number): string {
  return new Date(unixSec * 1000).toLocaleString();
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* clipboard API denied (http / permission): fall back to selection */
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/* ---------- results timeline ---------- */

async function renderResults(api: Api): Promise<void> {
  const list = $("results-list")!;
  const empty = $("results-empty")!;
  const { results } = await api("/api/results?limit=100");
  const rows = arrayOf(results, "results").map(batteryResultFromApiRow);
  lastResults = rows;
  list.replaceChildren();
  empty.hidden = rows.length > 0;
  for (const r of rows) {
    const li = document.createElement("li");
    li.className = "results-row";
    const name = document.createElement("span");
    name.className = "results-instrument";
    name.textContent = r.instrument;
    const when = document.createElement("span");
    when.className = "results-when";
    when.textContent = fmtDate(r.createdAt);
    const shareBtn = document.createElement("button");
    shareBtn.type = "button";
    shareBtn.className = "btn ghost results-share-btn";
    shareBtn.textContent = "Share";
    shareBtn.addEventListener("click", () => shareResult(api, r));
    li.append(name, when, shareBtn);
    list.append(li);
  }
  $("results-section")!.hidden = false;
}

async function shareResult(api: Api, result: BatteryResult): Promise<void> {
  try {
    const { share } = await api(`/api/results/${encodeURIComponent(result.id)}/share`, {
      method: "POST",
      body: {},
    });
    const created = shareFromApi(share);
    await copyText(created.url);
    say("Share link copied — anyone with it can view this result until you revoke it.");
    await renderShares(api);
  } catch (err) {
    say("Could not create the share link: " + (err as Error).message, "error");
  }
}

/* ---------- share links ---------- */

/** The lifecycle law from shared/models/share.ts, evaluated "now" like the
    original page-local shareState() did. */
function shareStateNow(s: Share): ShareState {
  return shareState(s, Math.floor(Date.now() / 1000));
}

async function renderShares(api: Api): Promise<void> {
  const list = $("shares-list")!;
  const empty = $("shares-empty")!;
  const { shares } = await api("/api/shares");
  const rows = arrayOf(shares, "shares").map(shareFromApi);
  list.replaceChildren();
  empty.hidden = rows.length > 0;
  for (const s of rows) {
    const li = document.createElement("li");
    li.className = "share-row";

    const head = document.createElement("div");
    head.className = "share-head";
    const instrument = document.createElement("span");
    instrument.className = "share-instrument";
    instrument.textContent = s.instrument || "result";
    const state = document.createElement("span");
    state.className = "share-state";
    state.dataset.state = shareStateNow(s);
    state.textContent = shareStateNow(s);
    head.append(instrument, state);

    const url = document.createElement("code");
    url.className = "share-url";
    url.textContent = s.url;

    const actions = document.createElement("div");
    actions.className = "share-actions";
    if (shareStateNow(s) === "active") {
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "btn ghost";
      copy.textContent = "Copy link";
      copy.addEventListener("click", async () => {
        const ok = await copyText(s.url);
        say(ok ? "Link copied." : "Copy failed — select the link text manually.", ok ? "ok" : "error");
      });
      const revoke = document.createElement("button");
      revoke.type = "button";
      revoke.className = "btn ghost";
      revoke.textContent = "Revoke";
      revoke.addEventListener("click", async () => {
        try {
          await api(`/api/shares/${encodeURIComponent(s.id)}`, { method: "DELETE" });
          say("Share revoked — the link is dead everywhere, immediately.");
          await renderShares(api);
        } catch (err) {
          say("Revoke failed: " + (err as Error).message, "error");
        }
      });
      actions.append(copy, revoke);
    }
    const created = document.createElement("span");
    created.className = "share-url";
    created.textContent = "created " + fmtDate(s.createdAt) +
      (s.expiresAt ? " · expires " + fmtDate(s.expiresAt) : " · no expiry");

    li.append(head, url, actions, created);
    list.append(li);
  }
  $("shares-section")!.hidden = false;
}

/* ---------- identity (CEO A4): avatar, inline-edit fields, settings, stats ---------- */

interface ProfileState {
  displayName: string;
  age: number | null;
  gender: string | null;
  birthdate: string | null;
  role: ProfileRole;
  timezone: string;
  user: { uid: string; email: string; createdAt: number | null } | null;
}

const profileState: ProfileState = {
  displayName: "",
  age: null,
  gender: null,
  birthdate: null,
  role: "patient",
  timezone: "Asia/Kolkata",
  user: null,
};

/** Deterministic robot avatar from the uid: same user, same robot, forever.
    No storage, no upload — derived identity, generated in-page. */
function robotAvatar(seedStr: string): string {
  let h = 2166136261;
  for (const ch of seedStr) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const bits = (n: number): number => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) % n; };
  const hue = bits(360), hue2 = (hue + 40 + bits(80)) % 360;
  const c1 = `hsl(${hue} 55% 55%)`, c2 = `hsl(${hue2} 60% 42%)`;
  const antenna = [
    `<path d="M32 6v6" stroke="${c1}" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="3" fill="${c1}"/>`,
    `<path d="M26 8l4 5M38 8l-4 5" stroke="${c1}" stroke-width="3" stroke-linecap="round"/>`,
  ][bits(2)];
  const eyes = [
    '<circle cx="24" cy="30" r="4" fill="#101014"/><circle cx="40" cy="30" r="4" fill="#101014"/>',
    '<rect x="19" y="27" width="10" height="6" rx="3" fill="#101014"/><rect x="35" y="27" width="10" height="6" rx="3" fill="#101014"/>',
    '<path d="M20 30l8-3v6z M44 30l-8-3v6z" fill="#101014"/>',
  ][bits(3)];
  const mouth = [
    '<rect x="24" y="41" width="16" height="3" rx="1.5" fill="#101014"/>',
    '<path d="M25 41q7 6 14 0" stroke="#101014" stroke-width="3" fill="none" stroke-linecap="round"/>',
    '<rect x="27" y="40" width="10" height="5" rx="2.5" fill="none" stroke="#101014" stroke-width="2.5"/>',
  ][bits(3)];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-hidden="true">` +
    `<rect width="64" height="64" rx="16" fill="${c2}"/>` +
    `<rect x="12" y="16" width="40" height="34" rx="10" fill="${c1}"/>` +
    `<rect x="18" y="22" width="28" height="22" rx="7" fill="#F5F5F1"/>` +
    antenna + eyes + mouth + `</svg>`;
}

function fmtMemberSince(unixSec: number | null | undefined): string {
  if (!unixSec) return "";
  try {
    return "member since " + new Date(unixSec * 1000).toLocaleDateString(undefined, { month: "short", year: "numeric" });
  } catch { return ""; }
}

function fieldLabel(v: unknown, placeholder: string): string {
  return (v === null || v === undefined || v === "") ? placeholder : String(v);
}

function renderIdentity(): void {
  const av = $("identity-avatar");
  if (av && profileState.user) av.innerHTML = robotAvatar(profileState.user.uid || profileState.user.email || "anon");
  const nameEl = $("identity-name");
  if (nameEl) nameEl.textContent = fieldLabel(profileState.displayName, "Add your name");
  const em = $("identity-email");
  if (em) em.textContent = (profileState.user && profileState.user.email) || "";
  const meta = $("identity-meta");
  if (meta) meta.textContent = fmtMemberSince(profileState.user && profileState.user.createdAt);
  const vals: Record<EditKey, string | number | null> = {
    displayName: profileState.displayName,
    age: profileState.age,
    gender: profileState.gender,
    birthdate: profileState.birthdate,
  };
  document.querySelectorAll<HTMLElement>("#identity-fields .field-value").forEach((btn) => {
    const k = btn.dataset.edit as EditKey;
    const v = vals[k];
    if (v === null || v === undefined || v === "") {
      btn.textContent = "add " + (k === "displayName" ? "name" : k);
      btn.classList.add("field-empty");
    } else {
      btn.textContent = k === "birthdate" ? String(v) : String(v);
      btn.classList.remove("field-empty");
    }
  });
  // settings form mirrors state
  const set = (id: string, v: unknown): void => {
    const el = $(id);
    if (el) (el as HTMLInputElement).value = v === null || v === undefined ? "" : String(v);
  };
  set("set-name", profileState.displayName);
  set("set-age", profileState.age);
  set("set-birthdate", profileState.birthdate);
  const g = $("set-gender") as HTMLSelectElement | null, go = $("set-gender-other");
  if (g) {
    const known = g && [...g.options].some((o) => o.value === profileState.gender || o.textContent === profileState.gender);
    if (profileState.gender && !known) { g.value = "__other"; if (go) { go.hidden = false; (go as HTMLInputElement).value = profileState.gender; } }
    else { g.value = profileState.gender || ""; if (go) go.hidden = true; }
  }
}

async function saveProfile(patch: ProfilePatch, statusEl: HTMLElement | null): Promise<Profile> {
  const api = window.NN_RESULTS.api;
  const body = {
    displayName: profileState.displayName,
    role: profileState.role,
    timezone: profileState.timezone,
    age: patch.age !== undefined ? patch.age : profileState.age,
    gender: patch.gender !== undefined ? patch.gender : profileState.gender,
    birthdate: patch.birthdate !== undefined ? patch.birthdate : profileState.birthdate,
  };
  if (patch.displayName !== undefined) body.displayName = patch.displayName;
  const { profile } = await api("/api/profile", { method: "PUT", body });
  const parsed = profileFromApi(profile);
  Object.assign(profileState, parsed);
  renderIdentity();
  if (statusEl) statusEl.textContent = "Saved ✓";
  return parsed;
}

function wireInlineEdit(): void {
  document.querySelectorAll<HTMLElement>("#identity-fields .field-value").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.edit as EditKey;
      const cell = btn.parentElement!;
      if (cell.querySelector(".field-input")) return;
      const input = document.createElement("input");
      input.className = "field-input";
      input.type = k === "age" ? "number" : k === "birthdate" ? "date" : "text";
      if (k === "age") { input.min = "13"; input.max = "120"; }
      if (k === "displayName") input.maxLength = 80;
      input.value = profileState[k] === null || profileState[k] === undefined ? "" : String(profileState[k]);
      const note = document.createElement("span");
      note.className = "field-saving";
      note.textContent = "enter to save · esc to cancel";
      btn.replaceWith(input);
      cell.appendChild(note);
      input.focus();
      let done = false;
      const finish = (_saved: boolean): void => {
        if (done) return;
        done = true;
        input.remove();
        note.remove();
        cell.appendChild(btn);
        renderIdentity();
      };
      input.addEventListener("keydown", async (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          const v = input.value.trim();
          const patch: ProfilePatch = {};
          // key/value correlation the compiler can't see: Object.assign is the
          // same store, runtime-identical to patch[k] = …
          Object.assign(patch, { [k]: k === "age" ? (v === "" ? null : Number(v)) : (v === "" ? null : v) });
          note.textContent = "saving…";
          try { await saveProfile(patch, null); } catch (err) {
            note.textContent = "save failed: " + (err as Error).message;
            setTimeout(() => finish(true), 1600);
            return;
          }
          finish(true);
        } else if (e.key === "Escape") { finish(true); }
      });
      input.addEventListener("blur", () => setTimeout(() => finish(true), 150));
    });
  });
}

function wireSettingsForm(): void {
  const form = $("settings-form");
  if (!form) return;
  const g = $("set-gender") as HTMLSelectElement | null, go = $("set-gender-other");
  if (g) g.addEventListener("change", () => { if (go) go.hidden = g.value !== "__other"; });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("settings-status");
    const nameInput = $("set-name"), ageInput = $("set-age"), bdInput = $("set-birthdate");
    const gender = g
      ? (g.value === "__other" ? (((go as HTMLInputElement | null) && (go as HTMLInputElement).value.trim()) || null) : (g.value === "" ? null : g.value))
      : null;
    const patch: ProfilePatch = {
      displayName: (nameInput && (nameInput as HTMLInputElement).value.trim()) || profileState.displayName,
      age: ageInput && (ageInput as HTMLInputElement).value === "" ? null : Number((ageInput as HTMLInputElement).value),
      gender,
      birthdate: bdInput && (bdInput as HTMLInputElement).value === "" ? null : (bdInput as HTMLInputElement).value,
    };
    if (!patch.displayName) { if (status) status.textContent = "Name cannot be empty."; return; }
    if (status) status.textContent = "Saving…";
    try { await saveProfile(patch, status); } catch (err) {
      if (status) status.textContent = "Save failed: " + (err as Error).message;
    }
  });
}

function renderStats(results: readonly BatteryResult[]): void {
  const strip = $("stats-strip");
  if (!strip) return;
  const list = Array.isArray(results) ? results : [];
  const instruments = new Set(list.map((r) => r.instrument));
  const last = list[0];
  strip.replaceChildren();
  const add = (v: string | number, label: string): void => {
    const wrap = document.createElement("div"); wrap.className = "stat";
    const dd = document.createElement("dd"); dd.textContent = String(v);
    const dt = document.createElement("dt"); dt.textContent = label;
    wrap.append(dd, dt); strip.appendChild(wrap);
  };
  add(list.length, "kept results");
  add(instruments.size, "instruments used");
  const when = last ? last.createdAt : null;
  add(when ? fmtDate(when) : "—", "last activity");
  $("stats-section")!.hidden = false;
}

async function loadIdentity(): Promise<void> {
  const api = window.NN_RESULTS.api;
  const user = window.NN_AUTH.user!;
  profileState.user = { uid: user.uid, email: user.email, createdAt: null };
  let profile: Profile | null = null, userMeta: unknown;
  try {
    const r = await api("/api/profile");
    profile = r.profile ? profileFromApi(r.profile) : null;
    userMeta = r.user;
  } catch { /* first-time profile may not exist yet — fall through with defaults */ }
  const meta = isObj(userMeta) ? userMeta : null;
  if (meta && profileState.user) {
    const createdAt = meta["createdAt"];
    profileState.user.createdAt = typeof createdAt === "number" ? createdAt : null;
    const email = meta["email"];
    profileState.user.email = (typeof email === "string" && email) || user.email;
  }
  const googleName = (user as { displayName?: string | null }).displayName ||
    (user.email ? user.email.split("@")[0]! : "Member");
  profileState.displayName = (profile && profile.displayName) || googleName;
  profileState.role = (profile && profile.role) || "patient";
  profileState.timezone = (profile && profile.timezone) || "Asia/Kolkata";
  profileState.age = profile ? profile.age : null;
  profileState.gender = profile ? profile.gender : null;
  profileState.birthdate = profile ? profile.birthdate : null;
  // First visit: persist the Google-prefilled name so the profile exists.
  if (!profile) { try { await saveProfile({ displayName: profileState.displayName }, null); } catch { /* non-fatal */ } }
  renderIdentity();
  $("identity-section")!.hidden = false;
}

/* ---------- auth state ---------- */

function showSignedOut(): void {
  $("signin-prompt")!.hidden = false;
  $("results-section")!.hidden = true;
  $("shares-section")!.hidden = true;
  status.textContent = "";
}

$("signin-open")!.addEventListener("click", () => window.NN_AUTH.open());

window.NN_AUTH.onAuth(async (user) => {
  if (!user) {
    showSignedOut();
    $("identity-section")!.hidden = true;
    $("stats-section")!.hidden = true;
    $("settings-section")!.hidden = true;
    const qcrm = $("quicknav-crm");
    if (qcrm) qcrm.hidden = true; // CRM quicknav is admin-only, incl. on sign-out
    return;
  }
  $("signin-prompt")!.hidden = true;
  const qcrm = $("quicknav-crm");
  if (qcrm) qcrm.hidden = !((window.NN_AUTH) && window.NN_AUTH.isAdmin());
  try {
    await loadIdentity();
    wireInlineEdit();
    wireSettingsForm();
    $("settings-section")!.hidden = false;
  } catch (err) {
    say("Could not load your profile: " + (err as Error).message, "error");
  }
  try {
    await renderResults(window.NN_RESULTS.api);
    renderStats(lastResults || []);
    await renderShares(window.NN_RESULTS.api);
  } catch (err) {
    say("Could not load your data: " + (err as Error).message, "error");
  }
});
