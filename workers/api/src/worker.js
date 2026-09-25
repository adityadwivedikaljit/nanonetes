/**
 * nanonetes-api — the platform Worker (Phase C1, Alia's mandate).
 * WS1 shipped the framework + schema; WS2 adds the endpoints:
 *
 *   POST /api/me          verify Firebase ID token (bearer) → upsert user →
 *                         mint HttpOnly Domain=.nanonetes.com session cookie
 *   GET  /api/me          session → user + profile
 *   GET/PUT /api/profile  session → profile (create on first PUT)
 *   POST /api/results     session → append a battery-run result
 *   GET  /api/results     session → results timeline (newest first)
 *   GET  /api/admin/users LIVE bearer token, claims.admin === true → all users
 *   GET  /auth/session?token=…  SSO groundwork for auth.nanonetes.com:
 *                         verify → cookie → 302 home
 */

import { Router, withRequestId, withLogger, withJsonBody, validate, validationFailed, forbidden, unauthorized } from "../../nn-core/index.js";
import { string, integer, email as emailSchema, enumOf, object, required, optional, json as jsonSchema } from "../../nn-core/validate.js";
import { verifyIdToken } from "./firebase-auth.js";
import { mintSession, readSession, cookieMap, sessionCookie, SESSION_COOKIE } from "./session.js";
import * as db from "./db.js";

const router = new Router();
router.use(withRequestId(), withLogger(), withJsonBody());

// ---- auth resolution: cookie session first, bearer token recorded for admin routes ----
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
  const sess = cookies[SESSION_COOKIE] ? await readSession(ctx.env.SESSIONS, cookies[SESSION_COOKIE]) : null;
  if (sess) ctx.state.user = await db.userById(ctx.env.DB, sess.uid);
  return next(); // middleware contract: the chain's response must flow back up
}
router.use(resolveAuth);

const requireSession = (ctx) => {
  if (!ctx.state.user) throw unauthorized("Sign in first (POST /api/me with a Firebase ID token).");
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
});
router.get("/api/profile", async (ctx) => {
  const user = requireSession(ctx);
  const p = await db.getProfile(ctx.env.DB, user.id);
  return Response.json({ profile: p ? { displayName: p.display_name, role: p.role, timezone: p.timezone } : null });
});
router.put("/api/profile", async (ctx) => {
  const user = requireSession(ctx);
  const r = validate(ProfileSchema, ctx.body);
  if (!r.ok) throw validationFailed(r.issues);
  const p = await db.upsertProfile(ctx.env.DB, user.id, r.value);
  return Response.json({ profile: { displayName: p.display_name, role: p.role, timezone: p.timezone } });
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

// ---- health (kept from WS1) ----
router.get("/api/health", (ctx) =>
  Response.json({ ok: true, service: "nanonetes-api", nnCore: "1.0", time: new Date().toISOString(), requestId: ctx.rid })
);

export default {
  /** @param {Request} request @param {Record<string, unknown>} env @param {unknown} ctx */
  fetch: (request, env, ctx) => router.handle(request, env, ctx),
};
