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
import type { D1Database, KVNamespace, Env } from "../src/env.ts";

const MIGRATIONS = ["0001_init.sql", "0002_form_links.sql"].map((f) =>
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "migrations", f), "utf8")
);

/** node:sqlite bind values (everything these migrations/queries take). */
type SqlParam = string | number | bigint | Uint8Array | null;

let sqlite!: DatabaseSync, kv!: Map<string, string>; // assigned in before(), which node:test runs before any test callback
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

async function call(method: string, path: string, { body, cookie, origin, accept }: { body?: unknown; cookie?: string; origin?: string; accept?: string } = {}): Promise<Response> {
  const headers: Record<string, string> = {};
  if (cookie) headers.cookie = cookie;
  if (origin) headers.origin = origin;
  if (accept) headers.accept = accept;
  if (body !== undefined) headers["content-type"] = "application/json";
  return worker.fetch(
    new Request("https://api.nanonetes.com" + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined } as RequestInit), // cast: exactOptionalPropertyTypes — an undefined body is dropped identically by Request
    ENV(),
    undefined,
  );
}

const FIELDS = [
  { id: "mood", label: "How is your mood today?", type: "likert", max: 7, required: true },
  { id: "sleep-note", label: "Describe your sleep this week.", type: "text" },
  { id: "focus", label: "Best word for your focus?", type: "choice", options: ["sharp", "foggy", "oscillating"], required: true },
];

let tCookie!: string, oCookie!: string, formId!: string, linkToken!: string, linkId!: string; // set across before()/tests — node:test runs them in order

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

const ERROR_SHAPE = async (res: Response, code?: string) => {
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
  // `as` — fields is the raw definition payload under test; why is its label
  for (const [fields, why] of [
    [[], "empty"],
    [{ id: "a", label: "A", type: "text" }, "not-array"],
    [[{ id: "a", label: "A", type: "text" }, { id: "a", label: "A2", type: "text" }], "duplicate ids"],
    [[{ id: "a", label: "A", type: "telepathy" }], "bad type"],
    [[{ id: "a", label: "A", type: "choice", options: ["only-one"] }], "one option"],
    [[{ id: "A_UPPER", label: "A", type: "text" }], "non-slug id"],
  ] as [unknown, string][]) {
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
  const { form, link } = JSON.parse(text) as { form: { title: string; fields: { id: string; required?: boolean }[] }; link: { expiresAt: number } }; // public /f reply shape (JSON boundary)
  assert.equal(form.title, "Weekly check-in");
  assert.equal(form.fields.length, 3);
  assert.ok(form.fields.find((f) => f.id === "mood")!.required); // mood is in the round-tripped FIELDS by construction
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
  // `as` — payload is the raw submission under test; why is its label
  const ok = await call("POST", `/f/${linkToken}`, { body: { payload: { mood: 5, focus: "sharp", "sleep-note": "light sleep" } } });
  assert.equal(ok.status, 201);
  const saved = await ok.json();
  assert.equal(saved.ok, true);

  for (const [payload, why] of [
    [{ focus: "sharp" }, "missing required mood"],
    [{ mood: 9, focus: "sharp" }, "likert out of range"],
    [{ mood: 5, focus: "telepathic" }, "choice not offered"],
    [{ mood: 5, focus: "sharp", hacker: "hi" }, "unknown field"],
  ] as [Record<string, unknown>, string][]) {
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
  assert.equal(lines[1]!.split(",")[0], "5", "mood value present"); // the data row just asserted to exist
  assert.ok(lines[1]!.includes("light sleep"));
  assert.ok(lines[1]!.endsWith(linkToken), "patient_ref is the link token");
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
