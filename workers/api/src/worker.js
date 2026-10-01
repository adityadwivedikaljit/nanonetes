/**
 * nanonetes-api — the platform Worker.
 * C1 (Alia): auth, profiles, results timeline, admin.
 * C2 (Tamannah WS1): per-result share tokens (/s/<token>), owner-revocable.
 *
 *   POST /api/me          verify Firebase ID token (bearer) → upsert user →
 *                         mint HttpOnly Domain=.nanonetes.com session cookie
 *   GET  /api/me          session → user + profile
 *   GET/PUT /api/profile  session → profile (create on first PUT)
 *   POST /api/results     session/bearer → append a battery-run result
 *   GET  /api/results     session/bearer → results timeline (newest first)
 *   POST /api/results/:id/share   owner → {token,url,expiresAt} capability link
 *   GET  /api/shares              owner → their shares (newest first)
 *   DELETE /api/shares/:id        owner → revoke (instant, cache-busting)
 *   GET  /s/:token        PUBLIC capability read — JSON, or the HTML shell
 *                         when the client asks for text/html (a person)
 *   GET  /api/admin/users LIVE bearer token, claims.admin === true → all users
 *   GET  /auth/session?token=…  SSO groundwork for auth.nanonetes.com
 *
 * Auth transports: the .nanonetes.com cookie can never reach this
 * workers.dev origin from the browser (different site, SameSite=Lax), so
 * browser clients authenticate with a fresh Bearer ID token per request —
 * resolveAuth upserts the user on a valid bearer. Sessions stay for SSO.
 */

import { Router, withRequestId, withLogger, withJsonBody, validate, validationFailed, forbidden, unauthorized, notFound, conflict, badRequest } from "../../nn-core/index.js";
import { string, integer, isoDate, email as emailSchema, enumOf, object, required, optional, json as jsonSchema } from "../../nn-core/validate.js";
import { verifyIdToken } from "./firebase-auth.js";
import { mintSession, readSession, revokeSession, cookieMap, sessionCookie, SESSION_COOKIE, IMPERSONATION_TTL_SEC, mintImpersonation, readImpersonation, listImpersonations, revokeImpersonation } from "./session.js";
import { CRM_LEADS } from "./data/leads-crm.js";
import { seedBots, } from "./seed.js";
import * as db from "./db.js";

const router = new Router();

// ---- CORS: allowlisted browser origins only (bearer-first, no credentials) ----
const CORS_DEFAULT_ORIGINS = ["https://nanonetes.com", "https://www.nanonetes.com", "https://crm.nanonetes.com", "https://auth.nanonetes.com", "http://localhost:8770", "http://127.0.0.1:8770"];
function corsOrigins(env) {
  return new Set([...CORS_DEFAULT_ORIGINS, ...String(env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean)]);
}
const withCors = () => async (ctx, next) => {
  const allowed = corsOrigins(ctx.env);
  const origin = ctx.req.headers.get("origin");
    const ok = origin && allowed.has(origin) ? origin : null;
    if (ctx.req.method === "OPTIONS") {
      const preflight = ok
        ? {
            "access-control-allow-origin": ok,
            "access-control-allow-methods": "GET, POST, PUT, DELETE, OPTIONS",
            "access-control-allow-headers": "authorization, content-type",
            // credentials stay enabled ONLY with an exact allowlisted origin —
            // the admin console holds the view-as session cookie cross-host.
            "access-control-allow-credentials": "true",
            "access-control-max-age": "86400",
            vary: "Origin",
          }
        : { vary: "Origin" };
      return new Response(null, { status: 204, headers: preflight });
    }
    const res = await next();
    if (ok) {
      const headers = new Headers(res.headers);
      headers.set("access-control-allow-origin", ok);
      headers.set("access-control-allow-credentials", "true");
      headers.append("vary", "Origin");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    }
    return res;
};
router.use(withCors(), withRequestId(), withLogger(), withJsonBody());
// The router matches before middleware runs, so preflights need a routable
// target — this handler is unreachable in practice: withCors short-circuits
// every OPTIONS above it. Without it, OPTIONS to a known path dies as 405.
router.on("OPTIONS", "*", () => new Response(null, { status: 204 }));

// ---- auth resolution: cookie session first; a valid bearer upserts-and-uses ----
async function resolveAuth(ctx, next) {
  ctx.state = { user: null, bearer: null };
  const auth = ctx.req.headers.get("authorization") || "";
  if (auth.startsWith("Bearer ")) {
    try {
      ctx.state.bearer = await verifyIdToken(auth.slice(7), { projectId: ctx.env.FIREBASE_PROJECT_ID });
    } catch {
      /* stale/invalid bearer: not fatal for session-authed routes */
    }
  }
  const cookies = cookieMap(ctx.req.headers.get("cookie"));
  const v = cookies[SESSION_COOKIE];
  let slideCookie = null;
  if (v) {
    // first: a real session; else: an admin impersonation riding the same cookie
    const sess = await readSession(ctx.env.SESSIONS, v);
    if (sess?.refreshed) slideCookie = sessionCookie(v); // both halves slide together
    const uid = sess ? sess.uid : (await readImpersonation(ctx.env.SESSIONS, v))?.uid;
    if (uid) ctx.state.user = await db.userById(ctx.env.DB, uid);
  }
  if (!ctx.state.user && ctx.state.bearer) {
    // Browser clients on nanonetes.com cannot carry the .nanonetes.com cookie
    // to this workers.dev origin — a verified bearer IS the session.
    const t = ctx.state.bearer;
    ctx.state.user = await db.upsertUser(ctx.env.DB, { uid: t.uid, email: t.email, isAdmin: t.claims.admin === true });
  }
  const res = await next(); // middleware contract: the chain's response must flow back up
  if (slideCookie && res instanceof Response) {
    const headers = new Headers(res.headers);
    headers.append("set-cookie", slideCookie);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  }
  return res;
}
router.use(resolveAuth);

const requireSession = (ctx) => {
  if (!ctx.state.user) throw unauthorized("Sign in first (POST /api/me with a Firebase ID token).");
  return ctx.state.user;
};

// C4: two admin doors, both server-side — a live bearer with the admin claim
// (machine/CLI path) or a session of a user whose row is is_admin = 1
// (dashboard path). Never the email, never the client's word.
const requireAdmin = (ctx) => {
  const byClaim = ctx.state.bearer && ctx.state.bearer.claims.admin === true;
  const bySession = ctx.state.user && ctx.state.user.is_admin === 1;
  if (!byClaim && !bySession) throw forbidden("Admin access required.");
  return ctx.state.user;
};

const publicUser = (u) => ({ id: u.id, email: u.email, isAdmin: u.is_admin === 1, isTest: u.is_test === 1, createdAt: u.created_at });

// ---- POST /api/me : token → user + session cookie ----
const MeSchema = object({ email: optional(emailSchema()) });
router.post("/api/me", async (ctx) => {
  if (!ctx.state.bearer) throw unauthorized("Authorization: Bearer <Firebase ID token> required.");
  const body = validate(MeSchema, ctx.body);
  const t = ctx.state.bearer;
  const user = await db.upsertUser(ctx.env.DB, { uid: t.uid, email: t.email ?? body.value.email, isAdmin: t.claims.admin === true });
  const token = await mintSession(ctx.env.SESSIONS, user.id);
  return new Response(JSON.stringify({ user: publicUser(user) }), {
    status: 201,
    headers: { "content-type": "application/json; charset=utf-8", "set-cookie": sessionCookie(token) },
  });
});

// ---- GET /api/me ----
router.get("/api/me", (ctx) => {
  const user = requireSession(ctx);
  return db.getProfile(ctx.env.DB, user.id).then((profile) =>
    Response.json({ user: publicUser(user), profile: profile ? { displayName: profile.display_name, role: profile.role, timezone: profile.timezone } : null })
  );
});

// ---- profile ----
const ProfileSchema = object({
  displayName: required(string({ min: 1, max: 80 })),
  role: required(enumOf("therapist", "patient", "researcher", "admin")),
  timezone: optional(string({ min: 1, max: 64 })),
  age: optional(integer({ min: 13, max: 120 })),           // CEO A4: editable, starts empty
  gender: optional(string({ min: 1, max: 24 })),           // free text; UI offers a select
  birthdate: optional(isoDate()),                           // YYYY-MM-DD or cleared
});
router.get("/api/profile", async (ctx) => {
  const user = requireSession(ctx);
  const p = await db.getProfile(ctx.env.DB, user.id);
  return Response.json({ profile: p ? {
    displayName: p.display_name, role: p.role, timezone: p.timezone,
    age: p.age ?? null, gender: p.gender ?? null, birthdate: p.birthdate ?? null,
  } : null, user: { email: user.email, isAdmin: user.is_admin === 1, createdAt: user.created_at } });
});
router.put("/api/profile", async (ctx) => {
  const user = requireSession(ctx);
  const r = validate(ProfileSchema, ctx.body);
  if (!r.ok) throw validationFailed(r.issues);
  const p = await db.upsertProfile(ctx.env.DB, user.id, r.value);
  return Response.json({ profile: {
    displayName: p.display_name, role: p.role, timezone: p.timezone,
    age: p.age ?? null, gender: p.gender ?? null, birthdate: p.birthdate ?? null,
  } });
});

// ---- results ----
const ResultSchema = object({
  instrument: required(string({ min: 1, max: 64, pattern: /^[a-z0-9-]+$/, patternMsg: "must be a slug (lowercase letters, digits, dashes)." })),
  batteryRunId: optional(string({ min: 1, max: 64 })),
  payload: required(jsonSchema()),
});
router.post("/api/results", async (ctx) => {
  const user = requireSession(ctx);
  const r = validate(ResultSchema, ctx.body);
  if (!r.ok) throw validationFailed(r.issues);
  const { id, createdAt } = await db.insertResult(ctx.env.DB, user.id, r.value);
  return Response.json({ id, createdAt }, { status: 201 });
});
const ListQuery = object({ limit: optional(integer({ min: 1, max: 100 })), instrument: optional(string({ min: 1, max: 64 })) });
router.get("/api/results", async (ctx) => {
  const user = requireSession(ctx);
  const q = validate(ListQuery, { limit: ctx.query.limit, instrument: ctx.query.instrument });
  if (!q.ok) throw validationFailed(q.issues);
  const results = await db.listResults(ctx.env.DB, user.id, { limit: q.value.limit ?? 20, instrument: q.value.instrument });
  return Response.json({ results });
});

// ---- shares (C2): capability links over results ----
const shareUrl = (ctx, token) => new URL(ctx.req.url).origin + "/s/" + token;
const publicShare = (ctx, s) => ({
  id: s.id,
  token: s.token,
  url: shareUrl(ctx, s.token),
  instrument: s.instrument,
  resultId: s.result_id,
  expiresAt: s.expires_at,
  revokedAt: s.revoked_at,
  createdAt: s.created_at,
});

const ShareSchema = object({ ttlDays: optional(integer({ min: 1, max: 365 })) });
router.post("/api/results/:id/share", async (ctx) => {
  const user = requireSession(ctx);
  const r = validate(ShareSchema, ctx.body ?? {});
  if (!r.ok) throw validationFailed(r.issues);
  const created = await db.createShare(ctx.env.DB, user.id, {
    resultId: ctx.params.id,
    ttlSec: r.value.ttlDays ? r.value.ttlDays * 86400 : null,
  });
  if (!created) throw notFound("No result with that id belongs to you.");
  return Response.json({ share: publicShare(ctx, created) }, { status: 201 });
});

router.get("/api/shares", async (ctx) => {
  const user = requireSession(ctx);
  const rows = await db.listSharesByOwner(ctx.env.DB, user.id);
  return Response.json({ shares: rows.map((s) => publicShare(ctx, s)) });
});

router.del("/api/shares/:id", async (ctx) => {
  const user = requireSession(ctx);
  const revoked = await db.revokeShare(ctx.env.DB, user.id, ctx.params.id);
  if (!revoked) throw notFound("No revocable share with that id belongs to you.");
  return Response.json({ share: revoked });
});

// ---- PUBLIC capability read: /s/<token> — JSON for programs, HTML for people ----
router.get("/s/:token", async (ctx) => {
  const live = await db.liveShareByToken(ctx.env.DB, ctx.params.token);
  if (!live) throw notFound("This link is no longer valid.");
  const body = {
    result: { instrument: live.instrument, batteryRunId: live.batteryRunId, createdAt: live.createdAt, payload: live.payload },
    share: { expiresAt: live.expiresAt },
  };
  const wantsHtml = (ctx.req.headers.get("accept") || "").includes("text/html");
  if (!wantsHtml) {
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
  // The shell ships NO result data: the page fetches its own JSON (same
  // origin) and builds DOM via textContent — no server-side escaping to get
  // wrong, nothing user-controlled ever inside the HTML.
  return new Response(SHARE_SHELL, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
});

const SHARE_SHELL = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Shared result — Nanonetes</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#ECECE8">
<style>
@layer base, components;
@layer base {
  :root { color-scheme: light dark; --ink: #1c1c22; --paper: #f7f7f4; --line: #d9d9d2; --accent: #3d5a45; }
  @media (prefers-color-scheme: dark) { :root { --ink: #eceae4; --paper: #17171b; --line: #33333b; --accent: #8fbf9f; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font: 16px/1.6 system-ui, sans-serif; }
  main { max-width: 640px; margin: 0 auto; padding: 48px 20px 80px; }
  h1 { font-size: 1.4rem; margin: 0 0 4px; }
  .share-note { color: color-mix(in srgb, var(--ink) 62%, transparent); margin: 0 0 28px; }
}
@layer components {
  .share-card { border: 1px solid var(--line); border-radius: 12px; padding: 20px; }
  .share-instrument { font-weight: 650; font-size: 1.05rem; }
  .share-meta { color: color-mix(in srgb, var(--ink) 62%, transparent); font-size: 0.9rem; margin: 4px 0 16px; }
  .share-fields dt { font-weight: 600; margin-top: 10px; }
  .share-fields dd { margin: 2px 0 0; overflow-wrap: anywhere; }
  .share-json { background: color-mix(in srgb, var(--ink) 6%, transparent); border-radius: 8px; padding: 12px; font: 0.85rem/1.5 ui-monospace, monospace; overflow-x: auto; white-space: pre-wrap; }
  .share-gone { border: 1px dashed var(--line); border-radius: 12px; padding: 32px 20px; text-align: center; }
}
</style>
</head>
<body>
<main>
  <section aria-labelledby="share-title" class="share-section">
    <h1 id="share-title">Shared result</h1>
    <p class="share-note">A read-only view of one measurement. Anyone with this link can see it; the owner can revoke it at any time.</p>
    <div id="share-body"><p class="share-loading" role="status">Loading…</p></div>
    <noscript><p class="share-gone">This view needs JavaScript to render.</p></noscript>
  </section>
</main>
<script type="module">
  const body = document.getElementById("share-body");
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  try {
    const res = await fetch(location.pathname, { headers: { accept: "application/json" } });
    if (res.status === 404) throw new Error("gone");
    if (!res.ok) throw new Error("retry");
    const { result, share } = await res.json();
    const card = el("article", "share-card");
    card.append(el("p", "share-instrument", result.instrument));
    const when = new Date(result.createdAt * 1000);
    card.append(el("p", "share-meta", when.toLocaleString() + (share.expiresAt ? " · link expires " + new Date(share.expiresAt * 1000).toLocaleDateString() : "")));
    const fields = el("dl", "share-fields");
    let plain = true;
    for (const [k, v] of Object.entries(result.payload ?? {})) {
      if (v === null || ["string", "number", "boolean"].includes(typeof v)) {
        fields.append(el("dt", "", k), el("dd", "", String(v)));
      } else plain = false;
    }
    card.append(fields);
    if (!plain) card.append(el("pre", "share-json", JSON.stringify(result.payload, null, 2)));
    body.replaceChildren(card);
  } catch (err) {
    const gone = err && err.message === "gone";
    body.replaceChildren(el("p", "share-gone", gone ? "This link is no longer valid. Ask the owner for a fresh one." : "This result could not be loaded right now — try again in a moment."));
  }
</script>
</body>
</html>`;

// ---- forms (C3): builder schemas, completion links, responses, CSV ----
// The form definition is user-authored JSON, so it gets its own explicit
// validator — a shape the generic combinators can't express (per-type rules).
function validateFormDef(fields) {
  if (!Array.isArray(fields) || fields.length === 0 || fields.length > 40) return "1–40 fields required.";
  const seen = new Set();
  for (const f of fields) {
    if (!f || typeof f !== "object" || Array.isArray(f)) return "each field must be an object.";
    if (!/^[a-z0-9-]{1,32}$/.test(String(f.id ?? ""))) return "field ids must be slugs (a-z, 0-9, dash, ≤32).";
    if (seen.has(f.id)) return `duplicate field id "${f.id}".`;
    seen.add(f.id);
    if (typeof f.label !== "string" || !f.label.trim() || f.label.length > 200) return "each field needs a label of 1–200 characters.";
    if (!["text", "likert", "choice"].includes(f.type)) return 'field type must be "text", "likert" or "choice".';
    if (f.type === "choice" && (!Array.isArray(f.options) || f.options.length < 2 || f.options.length > 12 || !f.options.every((o) => typeof o === "string" && o.trim() && o.length <= 100)))
      return "choice fields need 2–12 options of 1–100 characters each.";
    if (f.type === "likert" && f.max !== undefined && (!Number.isInteger(f.max) || f.max < 2 || f.max > 10)) return "likert max must be an integer 2–10.";
    if (f.required !== undefined && typeof f.required !== "boolean") return "required must be a boolean.";
  }
  return null;
}

/** Submission validation against the owning schema. Returns issues or null. */
function validateSubmission(fields, payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return ["payload object required."];
  const issues = [];
  const known = new Set(fields.map((f) => f.id));
  for (const f of fields) {
    const v = payload[f.id];
    if (v === undefined || v === null || v === "") {
      if (f.required) issues.push(`${f.id} is required.`);
      continue;
    }
    if (f.type === "text" && (typeof v !== "string" || v.length > 2000)) issues.push(`${f.id} must be text of at most 2000 characters.`);
    if (f.type === "likert") {
      const max = f.max ?? 5;
      if (!Number.isInteger(v) || v < 1 || v > max) issues.push(`${f.id} must be an integer from 1 to ${max}.`);
    }
    if (f.type === "choice" && !f.options.includes(v)) issues.push(`${f.id} must be one of the offered options.`);
  }
  for (const k of Object.keys(payload)) if (!known.has(k)) issues.push(`unknown field "${k}".`);
  return issues.length ? issues : null;
}

const FormSchema = object({
  title: required(string({ min: 1, max: 120 })),
  fields: required(jsonSchema()),
});
const publicForm = (f) => ({ id: f.id, title: f.title, fields: f.fields, createdAt: f.createdAt });

router.post("/api/forms", async (ctx) => {
  const user = requireSession(ctx);
  const r = validate(FormSchema, ctx.body);
  if (!r.ok) throw validationFailed(r.issues);
  const problem = validateFormDef(r.value.fields);
  if (problem) throw badRequest(problem);
  const form = await db.createForm(ctx.env.DB, user.id, { title: r.value.title, fields: r.value.fields });
  return Response.json({ form: publicForm(form) }, { status: 201 });
});

router.get("/api/forms", async (ctx) => {
  const user = requireSession(ctx);
  const forms = await db.listFormsByOwner(ctx.env.DB, user.id);
  return Response.json({ forms });
});

router.get("/api/forms/:id", async (ctx) => {
  const user = requireSession(ctx);
  const form = await db.ownedFormById(ctx.env.DB, user.id, ctx.params.id);
  if (!form) throw notFound("No form with that id belongs to you.");
  return Response.json({ form: publicForm(form) });
});

router.del("/api/forms/:id", async (ctx) => {
  const user = requireSession(ctx);
  const revoked = await db.revokeForm(ctx.env.DB, user.id, ctx.params.id);
  if (!revoked) throw notFound("No form with that id belongs to you.");
  return Response.json({ form: revoked });
});

const linkUrl = (ctx, token) => new URL(ctx.req.url).origin + "/f/" + token;
const publicLink = (ctx, l) => ({ id: l.id, token: l.token, url: linkUrl(ctx, l.token), formId: l.form_id, expiresAt: l.expires_at, revokedAt: l.revoked_at, createdAt: l.created_at });

router.post("/api/forms/:id/links", async (ctx) => {
  const user = requireSession(ctx);
  const r = validate(ShareSchema, ctx.body ?? {}); // same ttlDays grammar
  if (!r.ok) throw validationFailed(r.issues);
  const created = await db.createFormLink(ctx.env.DB, user.id, ctx.params.id, { ttlSec: r.value.ttlDays ? r.value.ttlDays * 86400 : null });
  if (!created) throw notFound("No form with that id belongs to you.");
  return Response.json({ link: publicLink(ctx, created) }, { status: 201 });
});

router.get("/api/forms/:id/links", async (ctx) => {
  const user = requireSession(ctx);
  const form = await db.ownedFormById(ctx.env.DB, user.id, ctx.params.id);
  if (!form) throw notFound("No form with that id belongs to you.");
  const links = await db.listFormLinksByOwner(ctx.env.DB, user.id, ctx.params.id);
  return Response.json({ links: links.map((l) => publicLink(ctx, l)) });
});

router.del("/api/links/:id", async (ctx) => {
  const user = requireSession(ctx);
  const revoked = await db.revokeFormLink(ctx.env.DB, user.id, ctx.params.id);
  if (!revoked) throw notFound("No revocable link with that id belongs to you.");
  return Response.json({ link: revoked });
});

router.get("/api/forms/:id/responses", async (ctx) => {
  const user = requireSession(ctx);
  const rows = await db.listFormResponses(ctx.env.DB, user.id, ctx.params.id);
  if (!rows) throw notFound("No form with that id belongs to you.");
  return Response.json({ responses: rows });
});

router.get("/api/forms/:id/responses.csv", async (ctx) => {
  const user = requireSession(ctx);
  const form = await db.ownedFormById(ctx.env.DB, user.id, ctx.params.id);
  if (!form) throw notFound("No form with that id belongs to you.");
  const rows = await db.listFormResponses(ctx.env.DB, user.id, ctx.params.id);
  const cols = [...form.fields.map((f) => f.id), "submitted_at", "patient_ref"];
  const esc = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const line = (arr) => arr.map(esc).join(",");
  const csv = [line(cols), ...(rows ?? []).map((r) => line([...form.fields.map((f) => r.payload[f.id] ?? ""), new Date(r.submittedAt * 1000).toISOString(), r.patientRef ?? ""]))].join("\n");
  return new Response(csv, {
    status: 200,
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="form-${ctx.params.id}.csv"`, "cache-control": "no-store" },
  });
});

// ---- PUBLIC form completion: /f/<token> — GET schema, POST response ----
router.get("/f/:token", async (ctx) => {
  const live = await db.liveFormByToken(ctx.env.DB, ctx.params.token);
  if (!live) throw notFound("This link is no longer valid.");
  const body = { form: { title: live.title, fields: live.fields }, link: { expiresAt: live.expiresAt } };
  const wantsHtml = (ctx.req.headers.get("accept") || "").includes("text/html");
  if (!wantsHtml) {
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return new Response(FORM_SHELL, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
});

router.post("/f/:token", async (ctx) => {
  const live = await db.liveFormByToken(ctx.env.DB, ctx.params.token);
  if (!live) throw notFound("This link is no longer valid.");
  const payload = ctx.body?.payload;
  const issues = validateSubmission(live.fields, payload);
  if (issues) throw validationFailed(Object.fromEntries(issues.map((m) => [m.replace(/^unknown field "([^"]+)".*/, "$1").split(" ")[0], m])));
  const saved = await db.insertFormResponse(ctx.env.DB, ctx.params.token, { formId: live.formId, payload });
  return Response.json({ ok: true, id: saved.id, submittedAt: saved.submittedAt }, { status: 201 });
});

const FORM_SHELL = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Questionnaire — Nanonetes</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#ECECE8">
<style>
@layer base, components;
@layer base {
  :root { color-scheme: light dark; --ink: #1c1c22; --paper: #f7f7f4; --line: #d9d9d2; --accent: #3d5a45; }
  @media (prefers-color-scheme: dark) { :root { --ink: #eceae4; --paper: #17171b; --line: #33333b; --accent: #8fbf9f; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font: 16px/1.6 system-ui, sans-serif; }
  main { max-width: 640px; margin: 0 auto; padding: 48px 20px 80px; }
  h1 { font-size: 1.4rem; margin: 0 0 4px; }
  .form-note { color: color-mix(in srgb, var(--ink) 62%, transparent); margin: 0 0 28px; }
}
@layer components {
  .form-card { border: 1px solid var(--line); border-radius: 12px; padding: 20px; display: grid; gap: 22px; }
  .form-field { display: grid; gap: 6px; }
  .form-field > span { font-weight: 600; }
  .form-field .req { color: #a33327; }
  .form-field input[type="text"] { font: inherit; padding: 9px 12px; border: 1px solid var(--line); border-radius: 8px; background: transparent; color: inherit; }
  .form-scale { display: flex; flex-wrap: wrap; gap: 8px; }
  .form-scale label { border: 1px solid var(--line); border-radius: 999px; padding: 6px 14px; cursor: pointer; }
  .form-scale label:has(input:checked) { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 16%, transparent); }
  .form-scale input { position: absolute; opacity: 0; pointer-events: none; }
  .form-scale label:has(input:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }
  .form-scale .scale-num { font-weight: 650; margin-inline-end: 6px; }
  .form-submit { justify-self: start; font: inherit; font-weight: 650; padding: 10px 22px; border-radius: 999px; border: 0; background: var(--accent); color: var(--paper); cursor: pointer; }
  .form-status { min-height: 1.4em; }
  .form-status[data-tone="error"] { color: #a33327; }
  .form-done { border: 1px solid var(--line); border-radius: 12px; padding: 32px 20px; text-align: center; }
}
</style>
</head>
<body>
<main>
  <section aria-labelledby="form-title" class="form-section">
    <h1 id="form-title">Questionnaire</h1>
    <p class="form-note" id="form-note">Your therapist sent this. Answer honestly — only they see it.</p>
    <div id="form-body"><p class="form-loading" role="status">Loading…</p></div>
    <noscript><p class="form-done">This questionnaire needs JavaScript to render.</p></noscript>
  </section>
</main>
<script type="module">
  const body = document.getElementById("form-body");
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const path = location.pathname;
  try {
    const res = await fetch(path, { headers: { accept: "application/json" } });
    if (res.status === 404) throw new Error("gone");
    if (!res.ok) throw new Error("retry");
    const { form } = await res.json();
    document.getElementById("form-title").textContent = form.title;

    const card = el("form", "form-card");
    const controls = new Map();
    for (const f of form.fields) {
      const wrap = el("div", "form-field");
      const label = el("span", "", f.label);
      if (f.required) label.append(el("span", "req", " *"));
      wrap.append(label);
      if (f.type === "text") {
        const input = el("input");
        input.type = "text"; input.id = "fld-" + f.id; input.maxLength = 2000;
        wrap.append(input); controls.set(f.id, () => input.value.trim() || undefined);
      } else {
        const group = el("div", "form-scale");
        group.setAttribute("role", "radiogroup");
        const opts = f.type === "likert" ? Array.from({ length: f.max ?? 5 }, (_, i) => String(i + 1)) : f.options;
        for (const o of opts) {
          const lab = el("label");
          const radio = el("input");
          radio.type = "radio"; radio.name = "fld-" + f.id; radio.value = o;
          lab.append(radio, el("span", "scale-num", f.type === "likert" ? o : ""), el("span", "", f.type === "likert" ? "" : o));
          if (f.type === "likert") lab.title = o;
          group.append(lab);
        }
        wrap.append(group);
        controls.set(f.id, () => {
          const picked = group.querySelector("input:checked");
          if (!picked) return undefined;
          return f.type === "likert" ? Number(picked.value) : picked.value;
        });
      }
      card.append(wrap);
    }
    const status = el("p", "form-status");
    const submit = el("button", "form-submit", "Submit");
    submit.type = "submit";
    card.append(status, submit);
    card.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {};
      for (const [id, get] of controls) { const v = get(); if (v !== undefined) payload[id] = v; }
      submit.disabled = true;
      status.textContent = "Sending…"; status.removeAttribute("data-tone");
      try {
        const res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ payload }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error?.issues ? Object.values(data.error.issues).join(" ") : data.error?.message || "Send failed.");
        body.replaceChildren(el("p", "form-done", "Received — thank you. Your therapist can see this now."));
      } catch (err) {
        status.textContent = err.message || "Send failed — try again.";
        status.setAttribute("data-tone", "error");
        submit.disabled = false;
      }
    });
    body.replaceChildren(card);
  } catch (err) {
    const gone = err && err.message === "gone";
    body.replaceChildren(el("p", "form-done", gone ? "This link is no longer valid. Ask your therapist for a fresh one." : "This questionnaire could not be loaded — try again in a moment."));
  }
</script>
</body>
</html>`;

// ---- workspace remainder: result intakes + appointment stubs ----
router.post("/api/workspace/results", async (ctx) => {
  const user = requireSession(ctx);
  const r = validate(object({ token: required(string({ min: 22, max: 22, pattern: /^[A-Za-z0-9_-]{22}$/, patternMsg: "share tokens are 22-char links' last path segment." })) }), ctx.body);
  if (!r.ok) throw validationFailed(r.issues);
  const intake = await db.intakeSharedResult(ctx.env.DB, user.id, r.value.token);
  if (intake === null) throw notFound("That is not a live share link — ask the patient for a fresh one.");
  if (intake === "dup") return Response.json({ intake: { duplicate: true, instrument: undefined, resultCreatedAt: undefined } }, { status: 200 });
  return Response.json({ intake: { duplicate: false, instrument: intake.instrument, resultCreatedAt: intake.resultCreatedAt } }, { status: 201 });
});

router.get("/api/workspace/results", async (ctx) => {
  const user = requireSession(ctx);
  const rows = await db.listResultIntakes(ctx.env.DB, user.id);
  return Response.json({ intakes: rows });
});

router.del("/api/workspace/results/:id", async (ctx) => {
  const user = requireSession(ctx);
  const removed = await db.removeResultIntake(ctx.env.DB, user.id, ctx.params.id);
  if (!removed) throw notFound("No intake with that id belongs to you.");
  return Response.json({ intake: removed });
});

const AppointmentSchema = object({
  patientEmail: required(emailSchema()),
  scheduledAt: required(integer({ min: 0 })),
  notes: optional(string({ min: 1, max: 2000 })),
});
router.post("/api/appointments", async (ctx) => {
  const user = requireSession(ctx);
  const r = validate(AppointmentSchema, ctx.body);
  if (!r.ok) throw validationFailed(r.issues);
  const appt = await db.createAppointment(ctx.env.DB, user.id, r.value);
  if (!appt) throw notFound("No nanonetes user with that email yet — ask them to sign in first.");
  return Response.json({ appointment: appt }, { status: 201 });
});

router.get("/api/appointments", async (ctx) => {
  const user = requireSession(ctx);
  const rows = await db.listAppointmentsByTherapist(ctx.env.DB, user.id);
  return Response.json({ appointments: rows });
});

router.patch("/api/appointments/:id", async (ctx) => {
  const user = requireSession(ctx);
  const r = validate(object({ status: required(enumOf("scheduled", "completed", "cancelled", "no_show")) }), ctx.body);
  if (!r.ok) throw validationFailed(r.issues);
  const updated = await db.updateAppointmentStatus(ctx.env.DB, user.id, ctx.params.id, r.value.status);
  if (!updated) throw notFound("No appointment with that id belongs to you.");
  return Response.json({ appointment: updated });
});

// ---- C4 master admin: impersonation + seed bots ----
const ImpersonateSchema = object({ userId: required(string({ min: 1, max: 64 })) });

router.post("/api/admin/impersonate", async (ctx) => {
  const admin = requireAdmin(ctx);
  const r = validate(ImpersonateSchema, ctx.body);
  if (!r.ok) throw validationFailed(r.issues);
  const target = await db.userById(ctx.env.DB, r.value.userId);
  if (!target) throw notFound("No user with that id.");
  if (target.is_admin === 1) throw forbidden("Impersonating an admin is not allowed.");
  const sid = await mintImpersonation(ctx.env.SESSIONS, target.id, admin.id);
  return new Response(
    JSON.stringify({ impersonation: { sid, userId: target.id, expiresAt: Math.floor(Date.now() / 1000) + IMPERSONATION_TTL_SEC } }),
    { status: 201, headers: { "content-type": "application/json; charset=utf-8", "set-cookie": sessionCookie(sid, IMPERSONATION_TTL_SEC) } }
  );
});

router.get("/api/admin/impersonations", async (ctx) => {
  requireAdmin(ctx);
  return Response.json({ impersonations: await listImpersonations(ctx.env.SESSIONS) });
});

router.del("/api/admin/impersonations/:sid", async (ctx) => {
  requireAdmin(ctx);
  const existed = await revokeImpersonation(ctx.env.SESSIONS, ctx.params.sid);
  if (!existed) throw notFound("No active impersonation with that sid.");
  return Response.json({ revoked: true, sid: ctx.params.sid });
});

router.post("/api/admin/seed-bots", async (ctx) => {
  requireAdmin(ctx);
  const r = validate(object({ seed: optional(integer({ min: 1 })), count: optional(integer({ min: 1, max: 25 })) }), ctx.body ?? {});
  if (!r.ok) throw validationFailed(r.issues);
  if ((await db.countTestBots(ctx.env.DB)) > 0) throw conflict("Test bots already exist — wipe them first.");
  const { bots } = await seedBots(ctx.env.DB, { seed: r.value.seed, count: r.value.count });
  return Response.json({ seeded: bots.length, bots }, { status: 201 });
});

router.del("/api/admin/test-bots", async (ctx) => {
  requireAdmin(ctx);
  return Response.json({ wiped: await db.wipeTestBots(ctx.env.DB) });
});

// ---- CRM (CEO E4/A6 → sales-ops rewrite, 2026-10-01): the lead ocean,
// admin-only. Seed = the compiled dataset (regenerable, phones never public);
// human edits = D1 overlays in crm_edits merged field-wise by id; tombstones
// hide rows; ids unknown to the seed are leads created inside the CRM. The
// first CRM's KV overlays (priority/state/remarks/phone) still merge, mapped
// forward onto the new fields.
const CRM_EDIT_PREFIX = "crm-edit:";
const CRM_STAGES = ["new", "contacted", "warm", "negotiating", "built", "paying", "lost"];

const CrmEditSchema = object({
  name: optional(string({ min: 1, max: 140 })),
  business: optional(string({ max: 140 })),
  profession: optional(string({ max: 120 })),
  city: optional(string({ max: 120 })),
  rating: optional(string({ max: 8 })),
  phone: optional(string({ max: 24 })),
  instagram: optional(string({ max: 300 })),
  website: optional(string({ max: 300 })),
  facebook: optional(string({ max: 300 })),
  linkedin: optional(string({ max: 300 })),
  practo: optional(string({ max: 300 })),
  email: optional(string({ max: 160 })),
  digitalGap: optional(string({ max: 200 })),
  pitch: optional(string({ max: 500 })),
  stage: optional(enumOf(...CRM_STAGES)),
  priority: optional(enumOf("high", "normal", "low")),
  notes: optional(string({ max: 4000 })),
  nextFollowUp: optional(string({ max: 10 })),
  lastContact: optional(string({ max: 10 })),
  value: optional(integer({ min: 0, max: 2000000000 })),
});

// legacy free-text stage → pipeline enum (KV overlays from the first CRM)
function crmLegacyStage(s) {
  const v = String(s || "").toLowerCase();
  if (/built/.test(v)) return "built";
  if (/warm/.test(v)) return "warm";
  if (/pitch|contact/.test(v)) return "contacted";
  if (/pay/.test(v)) return "paying";
  if (/lost|dead/.test(v)) return "lost";
  return "new";
}

async function crmLoadOverlays(env) {
  const overlays = new Map();
  const dead = new Set();
  // legacy KV overlays — lowest precedence, read-only
  try {
    const list = await env.SESSIONS.list({ prefix: CRM_EDIT_PREFIX });
    for (const k of list.keys ?? []) {
      try {
        const v = JSON.parse(await env.SESSIONS.get(k.name));
        overlays.set(v.id, { ...(overlays.get(v.id) || {}), ...v.patch });
      } catch (e) { /* skip unparsable overlays */ }
    }
  } catch (e) { /* KV without the legacy keys */ }
  // D1 overlays — the law now
  const { results } = await env.DB.prepare("SELECT id, patch, deleted FROM crm_edits").bind().all();
  for (const r of results ?? []) {
    if (r.deleted) { dead.add(r.id); continue; }
    try {
      overlays.set(r.id, { ...(overlays.get(r.id) || {}), ...JSON.parse(r.patch) });
    } catch (e) { /* skip unparsable patches */ }
  }
  return { overlays, dead };
}

// optional() materializes every declared key as undefined — strip those so a
// partial patch never clobbers a field it didn't touch (assign keeps undefined).
const definedOnly = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

async function crmMerged(env) {
  const { overlays, dead } = await crmLoadOverlays(env);
  const byId = new Map(CRM_LEADS.leads.map((l) => [l.id, { ...l }]));
  const custom = [];
  for (const [id, patch] of overlays) {
    if (dead.has(id)) { byId.delete(id); continue; }
    const mapped = { ...patch };
    if (mapped.state !== undefined) { mapped.stage = crmLegacyStage(mapped.state); delete mapped.state; }
    if (mapped.remarks !== undefined) { mapped.notes = mapped.remarks; delete mapped.remarks; }
    const base = byId.get(id);
    if (base) Object.assign(base, definedOnly(mapped), { edited: 1 });
    else custom.push({ stage: "new", priority: "normal", ...definedOnly(mapped), id, edited: 1 });
  }
  const leads = [...byId.values(), ...custom];
  const byStage = {}, byPriority = {};
  for (const l of leads) {
    byStage[l.stage] = (byStage[l.stage] || 0) + 1;
    byPriority[l.priority] = (byPriority[l.priority] || 0) + 1;
  }
  return { generatedAt: CRM_LEADS.generatedAt, summary: { total: leads.length, byStage, byPriority }, leads };
}

router.get("/api/admin/crm/leads", async (ctx) => {
  requireAdmin(ctx);
  return Response.json(await crmMerged(ctx.env));
});

// Shared write: merge the validated patch into this lead's crm_edits row.
async function crmUpsert(ctx, id, patch) {
  const now = Math.floor(Date.now() / 1000);
  const prev = await ctx.env.DB.prepare("SELECT patch FROM crm_edits WHERE id = ?1").bind(id).first();
  const merged = { ...(prev ? JSON.parse(prev.patch) : {}), ...patch };
  await ctx.env.DB.prepare(
    `INSERT INTO crm_edits (id, patch, deleted, updated_by, created_at, updated_at)
     VALUES (?1, ?2, 0, ?3, ?4, ?4)
     ON CONFLICT(id) DO UPDATE SET patch = ?2, deleted = 0, updated_by = ?3, updated_at = ?4`
  ).bind(id, JSON.stringify(merged), ctx.state.user?.id || "admin", now).run();
  return Response.json({ ok: true, id, patch: merged, updatedAt: now });
}

async function crmKnown(ctx, id) {
  if (CRM_LEADS.leads.some((l) => l.id === id)) return true;
  return !!(await ctx.env.DB.prepare("SELECT id FROM crm_edits WHERE id = ?1").bind(id).first());
}

// Edit one lead (admin). PUT is the first CRM's verb — kept as an alias.
async function crmEdit(ctx) {
  requireAdmin(ctx);
  const r = validate(CrmEditSchema, ctx.body);
  if (!r.ok) throw validationFailed(r.issues);
  const patch = definedOnly(r.value);
  const id = ctx.params.id;
  if (!(await crmKnown(ctx, id))) throw notFound("No such lead.");
  if (Object.keys(patch).length === 0) throw badRequest("Empty patch.");
  return crmUpsert(ctx, id, patch);
}
router.put("/api/admin/crm/leads/:id", crmEdit);
router.patch("/api/admin/crm/leads/:id", crmEdit);

// Create a lead inside the CRM (admin): stored whole in crm_edits.
router.post("/api/admin/crm/leads", async (ctx) => {
  requireAdmin(ctx);
  const r = validate(CrmEditSchema, ctx.body);
  if (!r.ok) throw validationFailed(r.issues);
  if (!r.value.name) throw validationFailed(["name is required."]);
  const id = "N" + crypto.randomUUID().replaceAll("-", "").slice(0, 12);
  return crmUpsert(ctx, id, { stage: "new", priority: "normal", ...definedOnly(r.value) });
});

// Delete one lead (admin): tombstone — the seed row disappears from merges.
router.del("/api/admin/crm/leads/:id", async (ctx) => {
  requireAdmin(ctx);
  const id = ctx.params.id;
  if (!(await crmKnown(ctx, id))) throw notFound("No such lead.");
  const now = Math.floor(Date.now() / 1000);
  await ctx.env.DB.prepare(
    `INSERT INTO crm_edits (id, patch, deleted, updated_by, created_at, updated_at)
     VALUES (?1, '{}', 1, ?2, ?3, ?3)
     ON CONFLICT(id) DO UPDATE SET deleted = 1, updated_by = ?2, updated_at = ?3`
  ).bind(id, ctx.state.user?.id || "admin", now).run();
  return Response.json({ ok: true, id, deleted: true });
});

// ---- admin (LIVE token claim, never the session, never the email) ----
router.get("/api/admin/users", async (ctx) => {
  if (!ctx.state.bearer) throw unauthorized("Admin routes require a fresh Bearer ID token.");
  if (ctx.state.bearer.claims.admin !== true) throw forbidden("Admin claim required.");
  const q = validate(ListQuery, { limit: ctx.query.limit });
  if (!q.ok) throw validationFailed(q.issues);
  const users = await db.listUsers(ctx.env.DB, q.value.limit ?? 100);
  return Response.json({ users: users.map(publicUser) });
});

// ---- SSO groundwork: auth.nanonetes.com/session?token=… ----
router.get("/auth/session", async (ctx) => {
  const token = ctx.query.token;
  const t = token ? await verifyIdToken(token, { projectId: ctx.env.FIREBASE_PROJECT_ID }) : null;
  if (!t) throw unauthorized("Valid ?token= (Firebase ID token) required.");
  const user = await db.upsertUser(ctx.env.DB, { uid: t.uid, email: t.email, isAdmin: t.claims.admin === true });
  const session = await mintSession(ctx.env.SESSIONS, user.id);
  const home = ctx.query.next && ctx.query.next.startsWith("/") ? ctx.query.next : "/";
  return new Response(null, { status: 302, headers: { "set-cookie": sessionCookie(session), location: home } });
});

// ---- explicit sign-out (CEO rule A2: only this — or revoke — ends a session) ----
// Credentialed cross-origin POST needs its own preflight; the generic CORS
// catch-all answers with wildcard origins, which credentialed fetch rejects.
router.on("OPTIONS", "/auth/signout", (ctx) => {
  const origin = ctx.req.headers.get("origin") || "https://nanonetes.com";
  return new Response(null, { status: 204, headers: {
    "access-control-allow-origin": origin,
    "access-control-allow-credentials": "true",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
    "vary": "origin",
  } });
});
// Same-site auth host carries the Lax cookie; credentialed CORS lets the brand
// page call it silently. Idempotent: dead cookie is still a 204.
router.post("/auth/signout", async (ctx) => {
  const token = cookieMap(ctx.req.headers.get("cookie"))[SESSION_COOKIE];
  await revokeSession(ctx.env.SESSIONS, token);
  const clear = `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Domain=.nanonetes.com; Path=/; Max-Age=0`;
  return new Response(null, { status: 204, headers: {
    "set-cookie": clear,
    "access-control-allow-origin": ctx.req.headers.get("origin") || "https://nanonetes.com",
    "access-control-allow-credentials": "true",
    "vary": "origin",
  } });
});

// ---- health (kept from WS1) ----
router.get("/api/health", (ctx) =>
  Response.json({ ok: true, service: "nanonetes-api", nnCore: "1.0", time: new Date().toISOString(), requestId: ctx.rid })
);

export default {
  /** @param {Request} request @param {Record<string, unknown>} env @param {unknown} ctx */
  fetch: (request, env, ctx) => router.handle(request, env, ctx),
};
