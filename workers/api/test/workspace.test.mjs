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
import worker from "../src/worker.js";
import { mintSession } from "../src/session.js";

const MIGRATIONS = ["0001_init.sql", "0002_form_links.sql", "0003_workspace.sql", "0004_profile_fields.sql"].map((f) =>
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "migrations", f), "utf8")
);

let sqlite;
const kv = new Map();
const d1 = {
  prepare(sql) {
    const stmt = sqlite.prepare(sql);
    return {
      bind: (...params) => ({
        run: async () => ({ success: true, meta: stmt.run(...params) }),
        first: async () => stmt.get(...params) ?? null,
        all: async () => ({ results: stmt.all(...params) }),
      }),
    };
  },
};
const kvShim = { put: async (k, v) => void kv.set(k, v), get: async (k) => kv.get(k) ?? null };
const ENV = () => ({ DB: d1, SESSIONS: kvShim, FIREBASE_PROJECT_ID: "nanonetes" });

async function call(method, path, { body, cookie } = {}) {
  const headers = {};
  if (cookie) headers.cookie = cookie;
  if (body !== undefined) headers["content-type"] = "application/json";
  return worker.fetch(
    new Request("https://api.nanonetes.com" + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined }),
    ENV(),
    undefined,
  );
}

const ERROR_SHAPE = async (res, code) => {
  const body = await res.json();
  assert.deepEqual(Object.keys(body), ["error"]);
  const keys = Object.keys(body.error).sort();
  assert.ok(JSON.stringify(keys) === JSON.stringify(["code", "message"]) || JSON.stringify(keys) === JSON.stringify(["code", "issues", "message"]));
  if (code) assert.equal(body.error.code, code);
  return body;
};

let tCookie, pCookie, shareToken, shareId;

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
  const { intakes } = await (await call("GET", "/api/workspace/results", { cookie: tCookie })).json();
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
