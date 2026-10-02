// A4 profile identity fields — real worker handler + real migrations
// (0001..0004) on real SQLite: GET empty → PUT full → GET back → clear a
// field → validation rejects garbage (age range, bad date, empty name).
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
const kv = {
  map: new Map<string, string>(),
  async get(k: string) { return this.map.get(k) ?? null; },
  async put(k: string, v: string) { this.map.set(k, v); },
  async delete(k: string) { return this.map.delete(k); },
};
const env: Env = { DB: d1 as unknown as D1Database, SESSIONS: kv as unknown as KVNamespace, FIREBASE_PROJECT_ID: "nanonetes" }; // casts: shim exposes only prepare().bind(); the sessions path never lists, so the shim has no list member

let uid: string, cookie!: string, authHeaders: Record<string, string>; // cookie minted in before() — node:test runs it first
const call = (method: string, path: string, body?: unknown, extra: { headers?: Record<string, string> } = {}) =>
  worker.fetch(
    new Request("https://api.test" + path, {
      method,
      headers: { "content-type": "application/json", cookie, ...(extra.headers || {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    } as RequestInit),
    env, {}
  ); // cast: exactOptionalPropertyTypes — an undefined body is dropped identically by Request

before(async () => {
  sqlite = new DatabaseSync(":memory:");
  for (const m of MIGRATIONS) sqlite.exec(m);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, created_at, updated_at) VALUES (?,?,?,?,?)").run("u-a4", "fb-a4", "a4@test.dev", 1790000000, 1790000000);
  const token = await mintSession(kv as unknown as KVNamespace, "u-a4"); // sessions path never lists — shim has no list member
  cookie = `nn_session=${token}`;
});

test("profile starts absent; GET returns null + user meta", async () => {
  const r = await call("GET", "/api/profile");
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.profile, null);
  assert.equal(j.user.email, "a4@test.dev");
  assert.equal(j.user.isAdmin, false);
});

test("PUT stores name/age/gender/birthdate; GET returns them; member-since flows", async () => {
  const r = await call("PUT", "/api/profile", {
    displayName: "Aditya Dwivedi", role: "patient",
    age: 28, gender: "Man", birthdate: "1998-01-21",
  });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.profile.displayName, "Aditya Dwivedi");
  assert.equal(j.profile.age, 28);
  assert.equal(j.profile.gender, "Man");
  assert.equal(j.profile.birthdate, "1998-01-21");

  const g = await (await call("GET", "/api/profile")).json();
  assert.deepEqual(
    { n: g.profile.displayName, a: g.profile.age, g: g.profile.gender, b: g.profile.birthdate },
    { n: "Aditya Dwivedi", a: 28, g: "Man", b: "1998-01-21" }
  );
  assert.ok(g.user.createdAt >= 0, "user meta present for member-since");
});

test("clearing a field stores NULL (empty string / null both clear)", async () => {
  const r = await call("PUT", "/api/profile", {
    displayName: "Aditya", role: "patient",
    age: "", gender: "", birthdate: null,
  });
  const j = await r.json();
  assert.equal(j.profile.age, null);
  assert.equal(j.profile.gender, null);
  assert.equal(j.profile.birthdate, null);
});

test("validation: age out of range rejected; malformed date rejected; empty name rejected", async () => {
  const bad1 = await call("PUT", "/api/profile", { displayName: "X", role: "patient", age: 9 });
  assert.equal(bad1.status, 400);
  const bad2 = await call("PUT", "/api/profile", { displayName: "X", role: "patient", age: 121 });
  assert.equal(bad2.status, 400);
  const bad3 = await call("PUT", "/api/profile", { displayName: "X", role: "patient", birthdate: "21-01-1998" });
  assert.equal(bad3.status, 400);
  const bad4 = await call("PUT", "/api/profile", { displayName: "", role: "patient" });
  assert.equal(bad4.status, 400);
});

test("gender free-text within 24 chars is accepted (custom identity)", async () => {
  const r = await call("PUT", "/api/profile", { displayName: "X", role: "patient", gender: "Non-binary" });
  const j = await r.json();
  assert.equal(j.profile.gender, "Non-binary");
});

test("unauthenticated: no session, no bearer → 401", async () => {
  const r = await worker.fetch(new Request("https://api.test/api/profile"), env, {});
  assert.equal(r.status, 401);
});
