// C4 master admin — impersonation lifecycle + seed bots, against the REAL
// worker handler + real migrations on node:sqlite. Proves: two admin doors
// (claim OR admin session, never email), view-as works and is revocable,
// bots are deterministic, isolated, and wiped with one command.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/worker.ts";
import { mintSession } from "../src/session.ts";
import type { D1Database, KVNamespace, Env } from "../src/env.ts";

const MIGRATIONS = ["0001_init.sql", "0002_form_links.sql", "0003_workspace.sql", "0004_profile_fields.sql"].map((f) =>
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "migrations", f), "utf8")
);

/** node:sqlite bind values (everything these migrations/queries take). */
type SqlParam = string | number | bigint | Uint8Array | null;

let sqlite!: DatabaseSync; // assigned in before(), which node:test runs before any test callback
const kv = new Map<string, string>();
const d1 = {
  prepare(sql: string) {
    const stmt = sqlite.prepare(sql);
    return {
      bind: (...params: SqlParam[]) => ({
        run: async () => ({ success: true, meta: stmt.run(...params) }),
        first: async () => stmt.get(...params) ?? null,
        all: async () => ({ results: stmt.all(...params) }),
      }),
    };
  },
};
const kvShim = {
  put: async (k: string, v: string) => void kv.set(k, v),
  get: async (k: string) => kv.get(k) ?? null,
  delete: async (k: string) => void kv.delete(k),
  list: async ({ prefix }: { prefix?: string }) => ({ keys: [...kv.keys()].filter((k) => k.startsWith(prefix!)).map((name) => ({ name })) }), // the worker always lists with a prefix
} as KVNamespace; // cast: the shim mirrors the exact binding surface the worker exercises
const ENV = (): Env => ({ DB: d1 as unknown as D1Database, SESSIONS: kvShim, FIREBASE_PROJECT_ID: "nanonetes" }); // cast: shim exposes only prepare().bind() — D1's other statement methods are never called here

async function call(method: string, path: string, { body, cookie }: { body?: unknown; cookie?: string } = {}): Promise<Response> {
  const headers: Record<string, string> = {};
  if (cookie) headers.cookie = cookie;
  if (body !== undefined) headers["content-type"] = "application/json";
  return worker.fetch(
    new Request("https://api.nanonetes.com" + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined } as RequestInit), // cast: exactOptionalPropertyTypes — an undefined body is dropped identically by Request
    ENV(),
    undefined,
  );
}

let adminCookie!: string, plainCookie!: string, plainId!: string, botIds!: string[]; // minted in before() — node:test runs it before any test

before(async () => {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON");
  for (const m of MIGRATIONS) sqlite.exec(m);
  const t = Math.floor(Date.now() / 1000);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, is_admin, created_at, updated_at) VALUES (?,?,?,?,?,?)")
    .run("adm", "fb-adm", "admin@nanonetes.com", 1, t, t);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, created_at, updated_at) VALUES (?,?,?,?,?)")
    .run("plain", "fb-pl", "plain@user.com", t, t);
  adminCookie = "nn_session=" + (await mintSession(kvShim, "adm"));
  plainCookie = "nn_session=" + (await mintSession(kvShim, "plain"));
  plainId = "plain";
});

test("admin doors: session-admin passes, plain session 403, unauthenticated 401/403", async () => {
  const ok = await call("GET", "/api/admin/impersonations", { cookie: adminCookie });
  assert.equal(ok.status, 200);
  const forbiddenRes = await call("GET", "/api/admin/impersonations", { cookie: plainCookie });
  assert.equal(forbiddenRes.status, 403);
  const body = await forbiddenRes.json();
  assert.equal(body.error.code, "forbidden");
  const anon = await call("POST", "/api/admin/impersonate", { body: { userId: "plain" } });
  assert.equal(anon.status, 403); // resolveAuth: no cookie, no bearer → requireAdmin 403
});

test("impersonate: mint → view-as the user → list → revoke → dead", async () => {
  const mint = await call("POST", "/api/admin/impersonate", { body: { userId: plainId }, cookie: adminCookie });
  assert.equal(mint.status, 201);
  const { impersonation } = await mint.json();
  assert.match(impersonation.sid, /^[0-9a-f]{64}$/);
  assert.ok(mint.headers.get("set-cookie")!.includes("nn_session=" + impersonation.sid)); // the impersonate door always sets the session cookie

  // the admin's browser now IS the user: same cookie, their identity
  const viewAs = await call("GET", "/api/me", { cookie: "nn_session=" + impersonation.sid });
  assert.equal(viewAs.status, 200);
  assert.equal((await viewAs.json()).user.email, "plain@user.com");

  const listed = await (await call("GET", "/api/admin/impersonations", { cookie: adminCookie })).json();
  assert.equal(listed.impersonations.length, 1);
  assert.equal(listed.impersonations[0].uid, plainId);
  assert.equal(listed.impersonations[0].adminUid, "adm");

  const kill = await call("DELETE", `/api/admin/impersonations/${impersonation.sid}`, { cookie: adminCookie });
  assert.equal(kill.status, 200);
  const dead = await call("GET", "/api/me", { cookie: "nn_session=" + impersonation.sid });
  assert.equal(dead.status, 401);

  const reKill = await call("DELETE", `/api/admin/impersonations/${impersonation.sid}`, { cookie: adminCookie });
  assert.equal(reKill.status, 404);
});

test("impersonate: missing user 404, admin target refused, bad body 400", async () => {
  assert.equal((await call("POST", "/api/admin/impersonate", { body: { userId: "ghost" }, cookie: adminCookie })).status, 404);
  const adminTarget = await call("POST", "/api/admin/impersonate", { body: { userId: "adm" }, cookie: adminCookie });
  assert.equal(adminTarget.status, 403);
  const bad = await call("POST", "/api/admin/impersonate", { body: {}, cookie: adminCookie });
  assert.equal(bad.status, 400);
});

test("seed bots: 10 deterministic bots + clients, all is_test, isolated from real users", async () => {
  const res = await call("POST", "/api/admin/seed-bots", { body: { seed: 42 }, cookie: adminCookie });
  assert.equal(res.status, 201);
  const { seeded, bots } = (await res.json()) as { seeded: number; bots: { id: string; results: number }[] }; // seed-bots reply shape (JSON boundary)
  assert.equal(seeded, 10);
  assert.equal(bots.length, 10);
  assert.ok(bots.every((b) => /^testbot-\d{2}$/.test(b.id)));
  assert.ok(bots.some((b) => b.results >= 4));
  botIds = bots.map((b) => b.id);

  const rows = sqlite.prepare("SELECT COUNT(*) c FROM users WHERE is_test = 1").get() as { c: number }; // COUNT(*) always yields c
  assert.ok(rows.c >= 20, "bot therapists + bot clients all flagged is_test");
  const real = (sqlite.prepare("SELECT email FROM users WHERE is_test = 0").all() as { email: string }[]).map((r) => r.email); // the SELECT names the email column
  assert.deepEqual(real.sort(), ["admin@nanonetes.com", "plain@user.com"], "real users untouched");
});

test("seed bots refuse to double-seed (409 conflict)", async () => {
  const res = await call("POST", "/api/admin/seed-bots", { body: {}, cookie: adminCookie });
  assert.equal(res.status, 409);
  assert.equal((await res.json()).error.code, "conflict");
});

test("wipe: one command removes every bot AND their data, real users survive", async () => {
  // prove there IS dependent data before wiping
  const before = sqlite.prepare("SELECT COUNT(*) c FROM results WHERE user_id LIKE 'testbot-%'").get() as { c: number }; // COUNT(*) always yields c
  assert.ok(before.c > 0);

  const res = await call("DELETE", "/api/admin/test-bots", { cookie: adminCookie });
  assert.equal(res.status, 200);
  const { wiped } = await res.json();
  assert.ok(wiped.users >= 20);
  assert.equal(wiped.results, before.c);

  assert.equal((sqlite.prepare("SELECT COUNT(*) c FROM users WHERE is_test = 1").get() as { c: number }).c, 0);
  assert.equal((sqlite.prepare("SELECT COUNT(*) c FROM results WHERE user_id LIKE 'testbot-%'").get() as { c: number }).c, 0);
  assert.equal((sqlite.prepare("SELECT COUNT(*) c FROM forms WHERE owner_id LIKE 'testbot-%'").get() as { c: number }).c, 0);
  assert.equal((sqlite.prepare("SELECT COUNT(*) c FROM appointments WHERE user_id LIKE 'testclient-%'").get() as { c: number }).c, 0);
  assert.equal((sqlite.prepare("SELECT COUNT(*) c FROM users WHERE is_test = 0").get() as { c: number }).c, 2, "real users survive");
});

test("determinism: same seed grows the same shapes", async () => {
  const a = (await (await call("POST", "/api/admin/seed-bots", { body: { seed: 777 }, cookie: adminCookie })).json()) as { bots: { results: number; forms: number; responses: number; appointments: number }[] }; // JSON boundary
  await call("DELETE", "/api/admin/test-bots", { cookie: adminCookie });
  const b = (await (await call("POST", "/api/admin/seed-bots", { body: { seed: 777 }, cookie: adminCookie })).json()) as { bots: { results: number; forms: number; responses: number; appointments: number }[] };
  assert.deepEqual(a.bots.map((x) => [x.results, x.forms, x.responses, x.appointments]),
                   b.bots.map((x) => [x.results, x.forms, x.responses, x.appointments]));
  await call("DELETE", "/api/admin/test-bots", { cookie: adminCookie }); // leave clean
});

test("unknown path stays 404 (catch-all preflight must not mask it as 405)", async () => {
  const res = await call("GET", "/api/definitely-not-a-route");
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error.code, "not_found");
});
