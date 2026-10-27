// Nanonetes auth — Firebase Auth (email/password + Google), one account
// across the brand site, battery and brain. Renders into #auth-slot in the
// shared header; #auth-dialog is the <dialog> element with the email form.
// Config comes from firebase-config.js (window.NN_FIREBASE).
/* eslint-env browser */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, onAuthStateChanged, setPersistence, browserLocalPersistence,
  signInWithPopup, GoogleAuthProvider,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut,
  sendPasswordResetEmail, sendEmailVerification,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const app = initializeApp(window.NN_FIREBASE);
const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch(() => {
  /* private-window fallback: session persistence; sign-in still works */
});

const FRIENDLY = {
  "auth/invalid-credential": "That email and password combination did not match an account.",
  "auth/invalid-email": "That email address does not look valid.",
  "auth/weak-password": "Passwords need at least 8 characters.",
  "auth/email-already-in-use": "An account with this email already exists — sign in instead.",
  "auth/too-many-requests": "Too many attempts — wait a moment and try again.",
  "auth/popup-closed-by-user": "The Google window closed before finishing.",
  "auth/popup-blocked": "The browser blocked the Google window — allow popups for this site.",
  "auth/network-request-failed": "Network problem reaching the sign-in service.",
  "auth/operation-not-allowed": "This sign-in method is not enabled for the project yet.",
  "reset-sent": "Password reset link sent — check the inbox.",
};

let createMode = false;
let adminClaim = false;

function friendly(error) {
  return FRIENDLY[error && error.code] || (error && error.message) || "Sign-in failed.";
}

/* CRM lives in the site nav for admins ONLY — and the nav is NOT re-rendered
   on auth changes, so the link must be removed just as deliberately as it is
   added (otherwise it lingers after sign-out or an account switch). */
function syncNavCrm(show) {
  const nav = document.getElementById("site-nav");
  if (!nav) return;
  const existing = nav.querySelector("a[data-crm]");
  if (show && !existing) {
    const crmNav = document.createElement("a");
    crmNav.href = "https://crm.nanonetes.com/";
    crmNav.textContent = "CRM";
    crmNav.dataset.crm = "1";
    nav.appendChild(crmNav);
  } else if (!show && existing) {
    existing.remove();
  }
}

function slotRender(user) {
  const slot = document.getElementById("auth-slot");
  if (!slot) return;
  if (!user) {
    syncNavCrm(false);
    const panel = document.getElementById("auth-panel");
    if (document.body.dataset.crmOpen === "1") { location.reload(); return; }
    if (panel) { wirePanel(); panel.hidden = false; slot.innerHTML = ""; return; }
    slot.innerHTML = "";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "auth-signin";
    btn.id = "auth-open";
    btn.textContent = "Sign in";
    btn.addEventListener("click", () => {
      const dlg = document.getElementById("auth-dialog");
      if (dlg) dlg.showModal();
    });
    slot.appendChild(btn);
    return;
  }
  const panel = document.getElementById("auth-panel");
  if (panel) panel.hidden = true;
  const email = user.email || "";
  const initial = (email[0] || "n").toUpperCase();
  slot.replaceChildren();
  const account = document.createElement("details");
  account.className = "auth-account";
  const summary = document.createElement("summary");
  const monogram = document.createElement("span");
  monogram.className = "auth-monogram";
  monogram.textContent = initial;
  const label = document.createElement("span");
  label.className = "auth-label";
  label.textContent = email;
  summary.append(monogram, label);
  const menu = document.createElement("div");
  menu.className = "auth-menu";
  menu.setAttribute("role", "menu");
  // dropdown law (CEO 2026-10-01): Profile / Administration / CRM / Settings —
  // Administration and CRM exist ONLY for the admin claim, here and nowhere else
  const profile = document.createElement("a");
  profile.setAttribute("role", "menuitem");
  profile.href = "/account/";
  profile.textContent = "Your profile";
  menu.appendChild(profile);
  if (adminClaim) {
    const admin = document.createElement("a");
    admin.setAttribute("role", "menuitem");
    admin.href = "/admin/";
    admin.textContent = "Administration";
    menu.appendChild(admin);
    const crmLink = document.createElement("a");
    crmLink.setAttribute("role", "menuitem");
    crmLink.href = "https://crm.nanonetes.com/";
    crmLink.textContent = "CRM";
    menu.appendChild(crmLink);
  }
  const settingsLink = document.createElement("a");
  settingsLink.setAttribute("role", "menuitem");
  settingsLink.href = "/account/#settings-section";
  settingsLink.textContent = "Settings";
  menu.appendChild(settingsLink);
  syncNavCrm(!!adminClaim);


  const out = document.createElement("button");
  out.type = "button";
  out.setAttribute("role", "menuitem");
  out.id = "auth-signout";
  out.textContent = "Sign out";
  out.addEventListener("click", async () => {
    // Explicit sign-out is the ONLY thing that ends a session (CEO rule A2):
    // revoke the KV session + clear the cookie via the same-site auth host…
    const host = window.NN_AUTH_HOST || "https://auth.nanonetes.com";
    try {
      await fetch(host + "/auth/signout", { method: "POST", credentials: "include", keepalive: true });
    } catch (e) { console.error("session signout failed", e); }
    // …then Firebase itself.
    try { await signOut(auth); } catch (e) { console.error("signout failed", e); }
    account.removeAttribute("open");
  });
  menu.appendChild(out);
  account.append(summary, menu);
  slot.appendChild(account);
}

/* Inline sign-in panel (crm.nanonetes.com): sign-in only — Google + email.
   No signup, no forgot, no dialog; errors render into the panel itself. */
function wirePanel() {
  const panel = document.getElementById("auth-panel");
  if (!panel || panel.dataset.wired) return;
  panel.dataset.wired = "1";
  const err = () => panel.querySelector("#panel-error");
  const google = panel.querySelector("#panel-google");
  if (google) google.addEventListener("click", async () => {
    if (err()) err().textContent = "";
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);
    } catch (e) { if (err()) err().textContent = friendly(e); }
  });
  const form = panel.querySelector("#panel-form");
  if (form) form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (err()) err().textContent = "";
    const submit = panel.querySelector("#panel-submit");
    if (submit) submit.disabled = true;
    const email = (panel.querySelector("#panel-email") || {}).value || "";
    const pass = (panel.querySelector("#panel-password") || {}).value || "";
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      form.reset();
    } catch (e) { if (err()) err().textContent = friendly(e); }
    finally { if (submit) submit.disabled = false; }
  });
}

function wireDialog() {
  const dlg = document.getElementById("auth-dialog");
  if (!dlg) return;
  const form = dlg.querySelector("#auth-email-form");
  const errorOut = dlg.querySelector("#auth-error");
  const submit = dlg.querySelector("#auth-submit");
  const alt = dlg.querySelector("#auth-altmode");
  const google = dlg.querySelector("#auth-google");
  const close = dlg.querySelector("#auth-close");
  const password = dlg.querySelector("#auth-password");

  if (alt) alt.addEventListener("click", () => {
    createMode = !createMode;
    if (alt) alt.textContent = createMode ? "Sign in to an existing account" : "Create an account instead";
    if (submit) submit.textContent = createMode ? "Create account" : "Sign in";
    if (password) password.setAttribute("autocomplete", createMode ? "new-password" : "current-password");
    if (errorOut) errorOut.textContent = "";
  });

  if (close) close.addEventListener("click", () => dlg.close());

  const forgot = dlg.querySelector("#auth-forgot");
  if (forgot) forgot.addEventListener("click", async () => {
    const email = ((dlg.querySelector("#auth-email") || {}).value || "").trim();
    if (!email) { if (errorOut) errorOut.textContent = "Enter the account email above first."; return; }
    if (errorOut) errorOut.textContent = "";
    forgot.disabled = true;
    try {
      await sendPasswordResetEmail(auth, email);
      if (errorOut) errorOut.textContent = friendly({ code: "reset-sent" });
    } catch (e) {
      if (errorOut) errorOut.textContent = friendly(e);
    } finally {
      forgot.disabled = false;
    }
  });

  if (google) google.addEventListener("click", async () => {
    if (errorOut) errorOut.textContent = "";
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" }); // always let him choose
      await signInWithPopup(auth, provider);
      dlg.close();
    } catch (e) { if (errorOut) errorOut.textContent = friendly(e); }
  });

  if (form) form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (errorOut) errorOut.textContent = "";
    if (submit) submit.disabled = true;
    const email = (dlg.querySelector("#auth-email") || {}).value || "";
    const pass = (dlg.querySelector("#auth-password") || {}).value || "";
    try {
      if (createMode) {
        const cred = await createUserWithEmailAndPassword(auth, email, pass);
        try { await sendEmailVerification(cred.user); } catch (e) { /* resendable later */ }
      } else {
        await signInWithEmailAndPassword(auth, email, pass);
      }
      dlg.close();
      form.reset();
    } catch (e) {
      if (errorOut) errorOut.textContent = friendly(e);
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}

const authListeners = [];
onAuthStateChanged(auth, async (user) => {
  adminClaim = false;
  // Render FIRST: the signed-in/out chip must never wait on network
  // round-trips (the auth-e2e red of 2026-10-27 — claim read + SSO mint
  // could outrun the battery's window and leave the user signed in with
  // no chip rendered).
  slotRender(user);
  if (user) {
    try {
      const token = await user.getIdTokenResult();
      adminClaim = !!token.claims.admin;
    } catch (e) {
      /* claim read failed: render without admin affordances */
    }
    slotRender(user); // re-render with the claim known (admin affordances)
    // SSO cookie mint (backend-and-auth §3): the .nanonetes.com session cookie
    // can only be set by the same-site auth host. Mint it from the live
    // Firebase session once per sign-in, so every subdomain (crm, account,
    // workspace) inherits the session without re-authenticating.
    // Fire-and-forget: a side-effect cookie — never a gate on the chip.
    user.getIdToken().then((fresh) =>
      fetch((window.NN_AUTH_HOST || "https://auth.nanonetes.com") + "/api/me", {
        method: "POST",
        headers: { authorization: "Bearer " + fresh },
        credentials: "include",
        keepalive: true,
      })
    ).catch(() => { /* best-effort; bearer flows still work */ });
  }
  for (const cb of authListeners) {
    try { cb(user); } catch (e) { console.warn("[nn-auth] listener failed:", e); }
  }
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", wireDialog);
} else {
  wireDialog();
}

// Minimal public surface for battery/brain pages to read auth state later.
window.NN_AUTH = {
  get user() { return auth.currentUser; },
  isAdmin: () => adminClaim,
  open: () => { const d = document.getElementById("auth-dialog"); if (d) d.showModal(); },
  onAuth: (cb) => authListeners.push(cb),
};
