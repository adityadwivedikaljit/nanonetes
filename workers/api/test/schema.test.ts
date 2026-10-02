// D1 schema proof — the actual migration file applied to real SQLite
// (node:sqlite, zero deps), with representative inserts into all seven
// tables and constraint enforcement verified. D1 IS SQLite: if it holds
// here, it holds at the edge.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const MIGRATION = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "migrations", "0001_init.sql"),
  "utf8",
);

const freshDb = () => {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(MIGRATION);
  return db;
};

const now = () => Math.floor(Date.now() / 1000);

test("migration applies cleanly; all seven tables + indexes exist", () => {
  const db = freshDb();
  const tables = (db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
    .all() as { name: string }[]) // the SELECT names the name column
    .map((r) => r.name);
  for (const t of ["users", "profiles", "results", "shares", "appointments", "forms", "form_responses"]) {
    assert.ok(tables.includes(t), `missing table ${t}`);
  }
  const indexes = (db.prepare("SELECT name FROM sqlite_master WHERE type='index'").all() as { name: string }[]).map((r) => r.name); // the SELECT names the name column
  assert.ok(indexes.includes("idx_results_user_created"));
  assert.ok(indexes.includes("idx_shares_result"));
});

test("representative flow inserts across all seven tables", () => {
  const db = freshDb();
  const t = now();
  db.prepare("INSERT INTO users (id, firebase_uid, email, created_at, updated_at) VALUES (?,?,?,?,?)")
    .run("u1", "fb-1", "therapist@example.com", t, t);
  db.prepare("INSERT INTO users (id, email, is_admin, created_at, updated_at) VALUES (?,?,?,?,?)")
    .run("u2", "patient@example.com", 0, t, t);
  db.prepare("INSERT INTO profiles (id, user_id, display_name, role, created_at, updated_at) VALUES (?,?,?,?,?,?)")
    .run("p1", "u1", "Dr. Therapist", "therapist", t, t);
  db.prepare("INSERT INTO results (id, user_id, instrument, battery_run_id, payload, created_at) VALUES (?,?,?,?,?,?)")
    .run("r1", "u2", "stroop", "run-1", JSON.stringify({ score: 87 }), t);
  db.prepare("INSERT INTO shares (id, token, result_id, created_by, expires_at, created_at) VALUES (?,?,?,?,?,?)")
    .run("s1", "tok-abc", "r1", "u1", t + 86400, t);
  db.prepare("INSERT INTO appointments (id, user_id, therapist_id, scheduled_at, created_at) VALUES (?,?,?,?,?)")
    .run("a1", "u2", "u1", t + 3600, t);
  db.prepare("INSERT INTO forms (id, owner_id, title, schema, created_at, updated_at) VALUES (?,?,?,?,?,?)")
    .run("f1", "u1", "Intake", JSON.stringify({ fields: [] }), t, t);
  db.prepare("INSERT INTO form_responses (id, form_id, patient_ref, payload, submitted_at) VALUES (?,?,?,?,?)")
    .run("fr1", "f1", "tok-abc", JSON.stringify({ q1: "yes" }), t);
  const count = db.prepare("SELECT COUNT(*) c FROM form_responses").get() as { c: number }; // COUNT(*) always yields c
  assert.equal(count.c, 1);
});

test("FK enforcement: result for unknown user rejected", () => {
  const db = freshDb();
  assert.throws(() =>
    db.prepare("INSERT INTO results (id, user_id, instrument, payload, created_at) VALUES (?,?,?,?,?)")
      .run("r9", "ghost", "stroop", "{}", now()));
});

test("uniques: duplicate email and duplicate share token rejected", () => {
  const db = freshDb();
  const t = now();
  db.prepare("INSERT INTO users (id, email, created_at, updated_at) VALUES (?,?,?,?)").run("u1", "a@b.co", t, t);
  assert.throws(() =>
    db.prepare("INSERT INTO users (id, email, created_at, updated_at) VALUES (?,?,?,?)").run("u2", "a@b.co", t, t));
  db.prepare("INSERT INTO results (id, user_id, instrument, payload, created_at) VALUES (?,?,?,?,?)").run("r1", "u1", "stroop", "{}", t);
  db.prepare("INSERT INTO shares (id, token, result_id, created_by, created_at) VALUES (?,?,?,?,?)").run("s1", "tok", "r1", "u1", t);
  assert.throws(() =>
    db.prepare("INSERT INTO shares (id, token, result_id, created_by, created_at) VALUES (?,?,?,?,?)").run("s2", "tok", "r1", "u1", t));
});

test("CHECK constraints: bad role and bad status rejected", () => {
  const db = freshDb();
  const t = now();
  db.prepare("INSERT INTO users (id, email, created_at, updated_at) VALUES (?,?,?,?)").run("u1", "a@b.co", t, t);
  assert.throws(() =>
    db.prepare("INSERT INTO profiles (id, user_id, display_name, role, created_at, updated_at) VALUES (?,?,?,?,?,?)")
      .run("p1", "u1", "X", "wizard", t, t));
  assert.throws(() =>
    db.prepare("INSERT INTO appointments (id, user_id, therapist_id, scheduled_at, status, created_at) VALUES (?,?,?,?,?,?)")
      .run("a1", "u1", "u1", t, "teleported", t));
});

test("results timeline query pattern works (user's results newest-first)", () => {
  const db = freshDb();
  const t = now();
  db.prepare("INSERT INTO users (id, email, created_at, updated_at) VALUES (?,?,?,?)").run("u1", "a@b.co", t, t);
  db.prepare("INSERT INTO users (id, email, created_at, updated_at) VALUES (?,?,?,?)").run("u2", "d@e.co", t, t);
  const ins = db.prepare("INSERT INTO results (id, user_id, instrument, payload, created_at) VALUES (?,?,?,?,?)");
  ins.run("r1", "u1", "stroop", "{}", t - 300);
  ins.run("r2", "u1", "trail-making", "{}", t - 100);
  ins.run("r3", "u2", "stroop", "{}", t - 200);
  const rows = db.prepare(
    "SELECT id FROM results WHERE user_id=? ORDER BY created_at DESC"
  ).all("u1") as { id: string }[]; // the SELECT names the id column
  assert.deepEqual(rows.map((r) => r.id), ["r2", "r1"]);
});
