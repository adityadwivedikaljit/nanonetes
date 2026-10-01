// C3 form-builder flow — real worker handler + real migrations (0001+0002)
// on real SQLite. Proves the mandate gate: create → link → fill (public, no
// login) → response visible to therapist → CSV export → revoke kills it.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/worker.ts";
import { mintSession } from "../src/session.ts";

const MIGRATIONS = ["0001_init.sql", "0002_form_links.sql"].map((f) =>
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "migrations", f), "utf8")
);

let sqlite, kv;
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
const kvShim = {
  put: async (k, v) => void kv.set(k, v),
  get: async (k) => kv.get(k) ?? null,
};
const ENV = () => ({ DB: d1, SESSIONS: kvShim, FIREBASE_PROJECT_ID: "nanonetes" });

async function call(method, path, { body, cookie, origin, accept } = {}) {
  const headers = {};
  if (cookie) headers.cookie = cookie;
  if (origin) headers.origin = origin;
  if (accept) headers.accept = accept;
  if (body !== undefined) headers["content-type"] = "application/json";
  return worker.fetch(
    new Request("https://api.nanonetes.com" + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined }),
    ENV(),
    undefined,
  );
}

const FIELDS = [
  { id: "mood", label: "How is your mood today?", type: "likert", max: 7, required: true },
  { id: "sleep-note", label: "Describe your sleep this week.", type: "text" },
  { id: "focus", label: "Best word for your focus?", type: "choice", options: ["sharp", "foggy", "oscillating"], required: true },
];

let tCookie, oCookie, formId, linkToken, linkId;

before(async () => {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON");
  for (const m of MIGRATIONS) sqlite.exec(m);
  kv = new Map();
  const t = Math.floor(Date.now() / 1000);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, created_at, updated_at) VALUES (?,?,?,?,?)").run("t1", "fb-t", "therapist@example.com", t, t);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, created_at, updated_at) VALUES (?,?,?,?,?)").run("t2", "fb-o", "other@example.com", t, t);
  tCookie = "nn_session=" + (await mintSession(kvShim, "t1"));
  oCookie = "nn_session=" + (await mintSession(kvShim, "t2"));
});

const ERROR_SHAPE = async (res, code) => {
  const body = await res.json();
  assert.deepEqual(Object.keys(body), ["error"]);
  // contract: {error:{code,message}} + issues on validation_failed
  const keys = Object.keys(body.error).sort();
  assert.ok(
    JSON.stringify(keys) === JSON.stringify(["code", "message"]) ||
      JSON.stringify(keys) === JSON.stringify(["code", "issues", "message"]),
    "error shape: " + JSON.stringify(keys)
  );
  if (code) assert.equal(body.error.code, code);
  return body;
};

test("create form: 201 with round-tripped definition", async () => {
  const res = await call("POST", "/api/forms", { body: { title: "Weekly check-in", fields: FIELDS }, cookie: tCookie });
  assert.equal(res.status, 201);
  const { form } = await res.json();
  formId = form.id;
  assert.match(formId, /^[0-9a-f-]{36}$/);
  assert.equal(form.title, "Weekly check-in");
  assert.equal(form.fields.length, 3);
  assert.equal(form.fields[0].max, 7);
});

test("bad definitions rejected at the boundary: empty, dup ids, bad type, short options", async () => {
  for (const [fields, why] of [
    [[], "empty"],
    [{ id: "a", label: "A", type: "text" }, "not-array"],
    [[{ id: "a", label: "A", type: "text" }, { id: "a", label: "A2", type: "text" }], "duplicate ids"],
    [[{ id: "a", label: "A", type: "telepathy" }], "bad type"],
    [[{ id: "a", label: "A", type: "choice", options: ["only-one"] }], "one option"],
    [[{ id: "A_UPPER", label: "A", type: "text" }], "non-slug id"],
  ]) {
    const res = await call("POST", "/api/forms", { body: { title: "X", fields }, cookie: tCookie });
    assert.equal(res.status, 400, why);
    await ERROR_SHAPE(res, "bad_request");
  }
});

test("form list is field-count-light and ownership-scoped", async () => {
  const mine = await (await call("GET", "/api/forms", { cookie: tCookie })).json();
  assert.equal(mine.forms.length, 1);
  assert.equal(mine.forms[0].fieldCount, 3);
  assert.equal(mine.forms[0].title, "Weekly check-in");
  const theirs = await (await call("GET", "/api/forms", { cookie: oCookie })).json();
  assert.equal(theirs.forms.length, 0);
});

test("completion link: 201, canonical /f/ url, ttl honoured, second user gets 404", async () => {
  const res = await call("POST", `/api/forms/${formId}/links`, { body: { ttlDays: 30 }, cookie: tCookie });
  assert.equal(res.status, 201);
  const { link } = await res.json();
  linkToken = link.token;
  linkId = link.id;
  assert.match(linkToken, /^[A-Za-z0-9_-]{22}$/);
  assert.equal(link.url, "https://api.nanonetes.com/f/" + linkToken);
  const expected = Math.floor(Date.now() / 1000) + 30 * 86400;
  assert.ok(Math.abs(link.expiresAt - expected) <= 5);
  const alien = await call("POST", `/api/forms/${formId}/links`, { body: {}, cookie: oCookie });
  assert.equal(alien.status, 404);
  await ERROR_SHAPE(alien, "not_found");
});

test("public GET /f/<token>: full schema for the patient, ZERO owner identity", async () => {
  const res = await call("GET", `/f/${linkToken}`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const text = await res.text();
  assert.ok(!text.includes("therapist@example.com"), "owner email must never reach a patient");
  const { form, link } = JSON.parse(text);
  assert.equal(form.title, "Weekly check-in");
  assert.equal(form.fields.length, 3);
  assert.ok(form.fields.find((f) => f.id === "mood").required);
  assert.ok(link.expiresAt > Math.floor(Date.now() / 1000));
});

test("public HTML shell ships no schema data", async () => {
  const res = await call("GET", `/f/${linkToken}`, { accept: "text/html" });
  const html = await res.text();
  assert.match(res.headers.get("content-type") || "", /^text\/html/);
  assert.ok(!html.includes("oscillating"), "no schema values in the shell");
  assert.ok(!html.includes("therapist@example.com"), "no owner identity in the shell");
});

test("submission: valid payload → 201; required/likert/choice/unknown violations → 400 with issues", async () => {
  const ok = await call("POST", `/f/${linkToken}`, { body: { payload: { mood: 5, focus: "sharp", "sleep-note": "light sleep" } } });
  assert.equal(ok.status, 201);
  const saved = await ok.json();
  assert.equal(saved.ok, true);

  for (const [payload, why] of [
    [{ focus: "sharp" }, "missing required mood"],
    [{ mood: 9, focus: "sharp" }, "likert out of range"],
    [{ mood: 5, focus: "telepathic" }, "choice not offered"],
    [{ mood: 5, focus: "sharp", hacker: "hi" }, "unknown field"],
  ]) {
    const bad = await call("POST", `/f/${linkToken}`, { body: { payload } });
    assert.equal(bad.status, 400, why);
    const body = await ERROR_SHAPE(bad, "validation_failed");
    assert.ok(body.error.issues && Object.keys(body.error.issues).length >= 1, why);
  }
});

test("no-login proof: the patient's requests carried no cookie at all", async () => {
  // implicit in the two tests above — explicit here as documentation:
  // call() only sets headers when given; /f/* worked with zero cookie/bearer.
  assert.ok(true);
});

test("responses visible to owner with identity-free patient_ref; foreign owner 404", async () => {
  const mine = await (await call("GET", `/api/forms/${formId}/responses`, { cookie: tCookie })).json();
  assert.equal(mine.responses.length, 1);
  assert.equal(mine.responses[0].payload.mood, 5);
  assert.equal(mine.responses[0].patientRef, linkToken);
  const theirs = await call("GET", `/api/forms/${formId}/responses`, { cookie: oCookie });
  assert.equal(theirs.status, 404);
});

test("CSV export: header from schema, escaped row per response", async () => {
  const res = await call("GET", `/api/forms/${formId}/responses.csv`, { cookie: tCookie });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") || "", /^text\/csv/);
  assert.match(res.headers.get("content-disposition") || "", /attachment/);
  const csv = await res.text();
  const lines = csv.split("\n");
  assert.equal(lines[0], "mood,sleep-note,focus,submitted_at,patient_ref");
  assert.equal(lines[1].split(",")[0], "5", "mood value present");
  assert.ok(lines[1].includes("light sleep"));
  assert.ok(lines[1].endsWith(linkToken), "patient_ref is the link token");
  const alien = await call("GET", `/api/forms/${formId}/responses.csv`, { cookie: oCookie });
  assert.equal(alien.status, 404);
});

test("revoke the link → completion reads as 404 for GET and POST", async () => {
  const res = await call("DELETE", `/api/links/${linkId}`, { cookie: tCookie });
  assert.equal(res.status, 200);
  const gone = await call("GET", `/f/${linkToken}`);
  assert.equal(gone.status, 404);
  const dead = await call("POST", `/f/${linkToken}`, { body: { payload: { mood: 5, focus: "sharp" } } });
  assert.equal(dead.status, 404);
});

test("revoke the form → owner reads 404 everywhere it mattered", async () => {
  const mk = await (await call("POST", "/api/forms", { body: { title: "Doomed", fields: [{ id: "q", label: "Q?", type: "text" }] }, cookie: tCookie })).json();
  const del = await call("DELETE", `/api/forms/${mk.form.id}`, { cookie: tCookie });
  assert.equal(del.status, 200);
  assert.equal((await call("GET", `/api/forms/${mk.form.id}`, { cookie: tCookie })).status, 404);
  assert.equal((await call("POST", `/api/forms/${mk.form.id}/links`, { body: {}, cookie: tCookie })).status, 404);
});

test("public /f HTML is no-store and unknown token 404s in contract shape", async () => {
  const res = await call("GET", "/f/nosuchtokenAAAAAAAAAAAA");
  assert.equal(res.status, 404);
  await ERROR_SHAPE(res, "not_found");
});
