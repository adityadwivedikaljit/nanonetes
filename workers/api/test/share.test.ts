// C2 share-link flow — end to end against the REAL worker handler and the
// REAL migration on real SQLite (node:sqlite). Shims exist only for the two
// platform bindings we can't have in-node (D1 connection shape, KV), never
// for our own code. Proves the mandate gate: create → view → revoke.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/worker.ts";
import { mintSession } from "../src/session.ts";
import type { D1Database, KVNamespace, Env } from "../src/env.ts";

const MIGRATION = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "migrations", "0001_init.sql"), "utf8");

/** node:sqlite bind values (everything these migrations/queries take). */
type SqlParam = string | number | bigint | Uint8Array | null;

let sqlite!: DatabaseSync, d1!: D1Database, kv!: Map<string, string>, now0: unknown; // assigned in before(), which node:test runs before any test callback

const d1Shim = {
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
} as KVNamespace; // cast: sessions only ever get/put here — KV's other methods are never exercised

const ENV = (): Env => ({ DB: d1, SESSIONS: kvShim, FIREBASE_PROJECT_ID: "nanonetes" });

async function call(method: string, path: string, { body, cookie, origin, accept }: { body?: unknown; cookie?: string; origin?: string; accept?: string | undefined } = {}): Promise<Response> { // accept takes undefined: the revoke loop passes it explicitly
  const headers: Record<string, string> = {};
  if (cookie) headers.cookie = cookie;
  if (origin) headers.origin = origin;
  if (accept) headers.accept = accept;
  if (body !== undefined) headers["content-type"] = "application/json";
  return worker.fetch(
    new Request("https://api.nanonetes.com" + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    } as RequestInit), // cast: exactOptionalPropertyTypes — an undefined body is dropped identically by Request
    ENV(),
    undefined,
  );
}

let u1cookie!: string, u2cookie!: string, rid!: string; // minted in before() — node:test runs it before any test

before(async () => {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON");
  sqlite.exec(MIGRATION);
  d1 = d1Shim as unknown as D1Database; // cast: shim exposes only prepare().bind() — D1's other statement methods are never called here
  kv = new Map();
  const t = Math.floor(Date.now() / 1000);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, created_at, updated_at) VALUES (?,?,?,?,?)").run("u1", "fb-1", "owner@example.com", t, t);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, created_at, updated_at) VALUES (?,?,?,?,?)").run("u2", "fb-2", "other@example.com", t, t);
  sqlite.prepare("INSERT INTO results (id, user_id, instrument, battery_run_id, payload, created_at) VALUES (?,?,?,?,?,?)")
    .run("r1", "u1", "stroop", "run-9", JSON.stringify({ mean_rt: 512, accuracy: 0.96, note: "morning run" }), t);
  rid = "r1";
  u1cookie = "nn_session=" + (await mintSession(kvShim, "u1"));
  u2cookie = "nn_session=" + (await mintSession(kvShim, "u2"));
});

const ERROR_SHAPE = (body: { error: Record<string, unknown> }) => {
  assert.deepEqual(Object.keys(body), ["error"]);
  assert.deepEqual(Object.keys(body.error).sort(), ["code", "message"]);
};

test("create share: 201, 128-bit url-safe token, canonical url", async () => {
  const res = await call("POST", `/api/results/${rid}/share`, { body: {}, cookie: u1cookie });
  assert.equal(res.status, 201);
  assert.ok(res.headers.get("x-request-id"));
  const { share } = await res.json();
  assert.match(share.token, /^[A-Za-z0-9_-]{22}$/); // 16 bytes → 22 chars base64url
  assert.equal(share.url, "https://api.nanonetes.com/s/" + share.token);
  assert.equal(share.instrument, "stroop");
  assert.equal(share.expiresAt, null);
  assert.equal(share.revokedAt, null);
});

test("public JSON read: payload round-trips, no owner identity leaks, no-store", async () => {
  const token = (await (await call("POST", `/api/results/${rid}/share`, { body: {}, cookie: u1cookie })).json()).share.token;
  const res = await call("GET", `/s/${token}`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const text = await res.text();
  assert.ok(!text.includes("owner@example.com"), "owner email must never appear in a public share");
  const body = JSON.parse(text);
  assert.equal(body.result.instrument, "stroop");
  assert.equal(body.result.batteryRunId, "run-9");
  assert.equal(body.result.payload.mean_rt, 512);
  assert.equal(body.result.payload.accuracy, 0.96);
});

test("public HTML read: shell only — the payload never ships in the HTML", async () => {
  const token = (await (await call("POST", `/api/results/${rid}/share`, { body: {}, cookie: u1cookie })).json()).share.token;
  const res = await call("GET", `/s/${token}`, { accept: "text/html" });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") || "", /^text\/html/);
  const html = await res.text();
  assert.ok(!html.includes("512"), "no payload values in the shell");
  assert.ok(!html.includes("owner@example.com"), "no owner identity in the shell");
  assert.ok(html.includes('id="share-body"'));
});

test("second user cannot share a result they do not own (404, not 403)", async () => {
  const res = await call("POST", `/api/results/${rid}/share`, { body: {}, cookie: u2cookie });
  assert.equal(res.status, 404);
  ERROR_SHAPE(await res.json());
});

test("unauthenticated share creation → 401 with contract shape", async () => {
  const res = await call("POST", `/api/results/${rid}/share`, { body: {} });
  assert.equal(res.status, 401);
  ERROR_SHAPE(await res.json());
});

test("ttlDays is honoured (7 days ≈ 604800s)", async () => {
  const res = await call("POST", `/api/results/${rid}/share`, { body: { ttlDays: 7 }, cookie: u1cookie });
  const { share } = await res.json();
  const expected = Math.floor(Date.now() / 1000) + 7 * 86400;
  assert.ok(Math.abs(share.expiresAt - expected) <= 5, `expiresAt ${share.expiresAt} ≈ now+7d ${expected}`);
});

test("revoke: only by the owner; dead everywhere immediately", async () => {
  const { share } = await (await call("POST", `/api/results/${rid}/share`, { body: {}, cookie: u1cookie })).json();
  const id = share.id;

  const wrongOwner = await call("DELETE", `/api/shares/${id}`, { cookie: u2cookie });
  assert.equal(wrongOwner.status, 404);

  const res = await call("DELETE", `/api/shares/${id}`, { cookie: u1cookie });
  assert.equal(res.status, 200);
  const { share: revoked } = await res.json();
  assert.ok(revoked.revokedAt > 0);

  for (const accept of [undefined, "text/html"]) {
    const dead = await call("GET", `/s/${share.token}`, { accept });
    assert.equal(dead.status, 404, "revoked share must 404 for " + (accept ?? "json"));
  }
  const goneBody = await (await call("GET", `/s/${share.token}`)).json();
  assert.equal(goneBody.error.code, "not_found");
});

test("expired share reads as 404 — same as revoked, same as never existed", async () => {
  const t = Math.floor(Date.now() / 1000);
  sqlite.prepare("INSERT INTO shares (id, token, result_id, created_by, expires_at, created_at) VALUES (?,?,?,?,?,?)")
    .run("s-exp", "expiredtokenABCDEF123456", rid, "u1", t - 10, t - 100);
  const res = await call("GET", "/s/expiredtokenABCDEF123456");
  assert.equal(res.status, 404);
  ERROR_SHAPE(await res.json());
});

test("unknown token → 404 contract shape", async () => {
  const res = await call("GET", "/s/nosuchtokenAAAAAAAAAAAA");
  assert.equal(res.status, 404);
  ERROR_SHAPE(await res.json());
});

test("owner's share list shows instrument + revocation state, newest first", async () => {
  const res = await call("GET", "/api/shares", { cookie: u1cookie });
  assert.equal(res.status, 200);
  const { shares } = (await res.json()) as { shares: { instrument: string | null; revokedAt: number | null; expiresAt: number | null; createdAt: number }[] }; // share-list row shape (JSON boundary)
  assert.ok(shares.length >= 4);
  assert.ok(shares.every((s) => s.instrument === "stroop" || s.instrument === null));
  assert.ok(shares.some((s) => s.revokedAt));
  assert.ok(shares.some((s) => s.expiresAt && s.expiresAt > Math.floor(Date.now() / 1000)));
  const times = shares.map((s) => s.createdAt);
  assert.deepEqual(times, [...times].sort((a, b) => b - a));
});

test("CORS: allowlisted origin echoed, foreign origin refused, preflight answered", async () => {
  const ok = await call("OPTIONS", "/api/shares", { origin: "https://nanonetes.com" });
  assert.equal(ok.status, 204);
  assert.equal(ok.headers.get("access-control-allow-origin"), "https://nanonetes.com");
  assert.ok((ok.headers.get("access-control-allow-headers") || "").includes("authorization"));

  const evil = await call("OPTIONS", "/api/shares", { origin: "https://evil.example" });
  assert.equal(evil.headers.get("access-control-allow-origin"), null);

  const get = await call("GET", "/api/shares", { cookie: u1cookie, origin: "https://nanonetes.com" });
  assert.equal(get.headers.get("access-control-allow-origin"), "https://nanonetes.com");
});
