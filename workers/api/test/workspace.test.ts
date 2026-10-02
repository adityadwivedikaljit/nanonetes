// C3 remainder — result intakes (per-patient timeline) + appointment stubs.
// Real worker + real migrations (0001+0002+0003) on real SQLite. The
// cross-feature loop matters here: a share the PATIENT created (0001 shares)
// is intaked by the THERAPIST (0003) and survives later revocation.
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
} as KVNamespace; // cast: sessions only ever get/put here — KV's other methods are never exercised
const ENV = (): Env => ({ DB: d1 as unknown as D1Database, SESSIONS: kvShim, FIREBASE_PROJECT_ID: "nanonetes" }); // cast: shim exposes only prepare().bind()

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

const ERROR_SHAPE = async (res: Response, code?: string) => {
  const body = await res.json();
  assert.deepEqual(Object.keys(body), ["error"]);
  const keys = Object.keys(body.error).sort();
  assert.ok(JSON.stringify(keys) === JSON.stringify(["code", "message"]) || JSON.stringify(keys) === JSON.stringify(["code", "issues", "message"]));
  if (code) assert.equal(body.error.code, code);
  return body;
};

let tCookie!: string, pCookie!: string, shareToken!: string, shareId!: string; // minted in before() — node:test runs it before any test

before(async () => {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON");
  for (const m of MIGRATIONS) sqlite.exec(m);
  const t = Math.floor(Date.now() / 1000);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, created_at, updated_at) VALUES (?,?,?,?,?)").run("th", "fb-th", "dr@practice.com", t, t);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, created_at, updated_at) VALUES (?,?,?,?,?)").run("pt", "fb-pt", "patient@home.com", t, t);
  tCookie = "nn_session=" + (await mintSession(kvShim, "th"));
  pCookie = "nn_session=" + (await mintSession(kvShim, "pt"));
  sqlite.prepare("INSERT INTO results (id, user_id, instrument, battery_run_id, payload, created_at) VALUES (?,?,?,?,?,?)")
    .run("r-pt", "pt", "n-back", "run-1", JSON.stringify({ dprime: 2.4, mean_rt: 701 }), t);
  const share = await (await call("POST", "/api/results/r-pt/share", { body: {}, cookie: pCookie })).json();
  shareToken = share.share.token;
  shareId = share.share.id;
});

test("intake: patient's live share becomes a therapist-side timeline row", async () => {
  const res = await call("POST", "/api/workspace/results", { body: { token: shareToken }, cookie: tCookie });
  assert.equal(res.status, 201);
  const { intake } = await res.json();
  assert.equal(intake.instrument, "n-back");
  assert.ok(intake.resultCreatedAt > 0);
});

test("intake dedupe: same link twice → 200 duplicate, still one row", async () => {
  const res = await call("POST", "/api/workspace/results", { body: { token: shareToken }, cookie: tCookie });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).intake.duplicate, true);
  const { intakes } = await (await call("GET", "/api/workspace/results", { cookie: tCookie })).json();
  assert.equal(intakes.length, 1);
});

test("intake rejects dead or fake links with a helpful 404", async () => {
  const dead = await call("POST", "/api/workspace/results", { body: { token: "deadtokenAAAAAAAAAAAAA" }, cookie: tCookie });
  assert.equal(dead.status, 404);
  await ERROR_SHAPE(dead, "not_found");
});

test("patient revokes their link later → intake snapshot survives (clinical record)", async () => {
  const extra = await (await call("POST", "/api/results/r-pt/share", { body: {}, cookie: pCookie })).json();
  await call("POST", "/api/workspace/results", { body: { token: extra.share.token }, cookie: tCookie });
  await call("DELETE", `/api/shares/${extra.share.id}`, { cookie: pCookie });
  const { intakes } = (await (await call("GET", "/api/workspace/results", { cookie: tCookie })).json()) as { intakes: { payload: { dprime: number; mean_rt: number } }[] }; // intake row shape (JSON boundary)
  assert.equal(intakes.length, 2, "already-received copies stay");
  assert.ok(intakes.every((i) => i.payload.dprime === 2.4 || i.payload.mean_rt === 701));
});

test("appointments: book by email → list → complete; bad status/stranger 4xx", async () => {
  const when = Math.floor(Date.now() / 1000) + 86400;
  const book = await call("POST", "/api/appointments", { body: { patientEmail: "patient@home.com", scheduledAt: when, notes: "first session" }, cookie: tCookie });
  assert.equal(book.status, 201);
  const { appointment } = await book.json();
  assert.equal(appointment.status, "scheduled");

  const ghost = await call("POST", "/api/appointments", { body: { patientEmail: "ghost@nowhere.com", scheduledAt: when }, cookie: tCookie });
  assert.equal(ghost.status, 404);

  const badEmail = await call("POST", "/api/appointments", { body: { patientEmail: "not-an-email", scheduledAt: when }, cookie: tCookie });
  assert.equal(badEmail.status, 400);

  const list = await (await call("GET", "/api/appointments", { cookie: tCookie })).json();
  assert.equal(list.appointments.length, 1);
  assert.equal(list.appointments[0].patientEmail, "patient@home.com");

  const done = await call("PATCH", `/api/appointments/${appointment.id}`, { body: { status: "completed" }, cookie: tCookie });
  assert.equal(done.status, 200);
  const badStatus = await call("PATCH", `/api/appointments/${appointment.id}`, { body: { status: "teleported" }, cookie: tCookie });
  assert.equal(badStatus.status, 400);
  await ERROR_SHAPE(badStatus, "validation_failed");
});

test("therapist isolation: another therapist sees neither intakes nor appointments", async () => {
  const t = Math.floor(Date.now() / 1000);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, created_at, updated_at) VALUES (?,?,?,?,?)").run("th2", "fb-th2", "other@practice.com", t, t);
  const oCookie = "nn_session=" + (await mintSession(kvShim, "th2"));
  assert.equal((await (await call("GET", "/api/workspace/results", { cookie: oCookie })).json()).intakes.length, 0);
  assert.equal((await (await call("GET", "/api/appointments", { cookie: oCookie })).json()).appointments.length, 0);
  const foreign = await call("PATCH", "/api/appointments/nope", { body: { status: "completed" }, cookie: oCookie });
  assert.equal(foreign.status, 404);
});

test("unauthenticated intake/appointments → 401 contract shape", async () => {
  assert.equal((await call("GET", "/api/workspace/results")).status, 401);
  assert.equal((await call("GET", "/api/appointments")).status, 401);
});
