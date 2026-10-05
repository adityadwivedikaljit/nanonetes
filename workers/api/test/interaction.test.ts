// W2 interaction routes — per-event touchpoints with per-event notes.
// Real worker + real admin session + in-memory D1 (house pattern, crm.test.ts).
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/worker.ts";
import { mintSession } from "../src/session.ts";
import type { D1Database, KVNamespace, Env } from "../src/env.ts";
import { interactionFromRaw } from "../../../shared/models/interaction.ts";

const MIGRATIONS = ["0001_init.sql", "0002_form_links.sql", "0003_workspace.sql", "0004_profile_fields.sql", "0005_crm_edits.sql", "0006_crm_interactions.sql"].map((f) =>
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
const kv = { m: new Map<string, string>(),
  async get(k: string) { return this.m.get(k) ?? null; },
  async put(k: string, v: string) { this.m.set(k, v); },
  async delete(k: string) { this.m.delete(k); },
  async list({ prefix }: { prefix?: string }) {
    const out = { keys: [] as { name: string }[] };
    for (const k of this.m.keys()) if (k.startsWith(prefix!)) out.keys.push({ name: k }); // the worker always lists with a prefix
    return out;
  } };
const env: Env = { DB: d1 as unknown as D1Database, SESSIONS: kv as unknown as KVNamespace, FIREBASE_PROJECT_ID: "nanonetes" }; // casts: shim exposes only prepare().bind(); delete's boolean resolves into KV's void (never read) void

const call = (cookie: string | null, path = "/api/admin/crm/leads", method = "GET", body?: unknown) =>
  worker.fetch(new Request("https://api.test" + path, {
    method,
    headers: { ...(cookie ? { cookie } : {}), ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  } as RequestInit), env, {}); // cast: exactOptionalPropertyTypes — an undefined body is dropped identically by Request

const adminCookie = async () => "nn_session=" + await mintSession(kv as unknown as KVNamespace, "adm"); // shim delete resolves boolean into KV's void (never read)

before(async () => {
  sqlite = new DatabaseSync(":memory:");
  for (const m of MIGRATIONS) sqlite.exec(m);
  const t = 1790000000;
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, is_admin, created_at, updated_at) VALUES (?,?,?,?,?,?)").run("adm", "fb-adm", "admin@x.dev", 1, t, t);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, is_admin, created_at, updated_at) VALUES (?,?,?,?,?,?)").run("usr", "fb-usr", "user@x.dev", 0, t, t);
});

test("interaction routes: unauthenticated and non-admin both rejected (house convention: 403)", async () => {
  assert.equal((await call(null, "/api/admin/crm/leads/Lssc1ds/interactions")).status, 403);
  const uc = "nn_session=" + await mintSession(kv as unknown as KVNamespace, "usr");
  assert.equal((await call(uc, "/api/admin/crm/leads/Lssc1ds/interactions")).status, 403);
  assert.equal((await call(uc, "/api/admin/crm/interactions/I1234567890ab", "DELETE")).status, 403);
});

test("log → list round-trip: the parsed response satisfies the shared model", async () => {
  const ac = await adminCookie();
  const ocean = await (await call(ac)).json() as { leads: { id: string }[] };
  const lead = ocean.leads[0]!;
  const made = await call(ac, "/api/admin/crm/leads/" + lead.id + "/interactions", "POST", {
    platform: "whatsapp",
    direction: "out",
    subject: "M1 sent",
    notes: "First pitch — asked for domain preference.",
    occurredAt: "2026-10-05",
  });
  assert.equal(made.status, 201);
  const row = await made.json() as Record<string, unknown>;
  assert.equal(row.platform, "whatsapp");
  assert.equal(row.direction, "out");
  assert.equal(row.done, true, "logged touches default to done");
  assert.ok(String(row.id).startsWith("I"), "interaction ids are I-prefixed");
  // the shared model parses the API response — worker and web cannot drift
  const parsed = interactionFromRaw(row);
  assert.equal(parsed.notes, "First pitch — asked for domain preference.");
  const list = await (await call(ac, "/api/admin/crm/leads/" + lead.id + "/interactions")).json() as { interactions: { id: string }[] };
  assert.equal(list.interactions.length, 1);
  assert.equal(list.interactions[0]!.id, row.id);
});

test("planned touch: done=false persists, then flips (Pipedrive semantics)", async () => {
  const ac = await adminCookie();
  const ocean = await (await call(ac)).json() as { leads: { id: string }[] };
  const lead = ocean.leads[0]!;
  const made = await call(ac, "/api/admin/crm/leads/" + lead.id + "/interactions", "POST", {
    platform: "call", subject: "Scheduled price call", done: false, occurredAt: "2026-10-09",
  });
  const row = await made.json() as Record<string, unknown>;
  assert.equal(row.done, false);
  const patched = await call(ac, "/api/admin/crm/interactions/" + row.id, "PATCH", { done: true, notes: "Happened — wants ₹3,000 subdomain." });
  assert.equal(patched.status, 200);
  const body = await patched.json() as Record<string, unknown>;
  assert.equal(body.done, true);
  assert.equal(body.notes, "Happened — wants ₹3,000 subdomain.");
  const list = await (await call(ac, "/api/admin/crm/leads/" + lead.id + "/interactions")).json() as { interactions: { id: string }[] };
  assert.ok(list.interactions.some((x) => x.id === row.id), "still on the lead's timeline");
});

test("per-lead isolation: another lead's timeline stays empty", async () => {
  const ac = await adminCookie();
  const ocean = await (await call(ac)).json() as { leads: { id: string }[] };
  const [a, b] = ocean.leads;
  await call(ac, "/api/admin/crm/leads/" + a!.id + "/interactions", "POST", { platform: "call", subject: "a-only" });
  const listB = await (await call(ac, "/api/admin/crm/leads/" + b!.id + "/interactions")).json() as { interactions: unknown[] };
  assert.equal(listB.interactions.length, 0);
});

test("validation: unknown platform, bad date, unknown lead, unknown interaction", async () => {
  const ac = await adminCookie();
  const ocean = await (await call(ac)).json() as { leads: { id: string }[] };
  const lead = ocean.leads[0]!;
  assert.equal((await call(ac, "/api/admin/crm/leads/" + lead.id + "/interactions", "POST", { platform: "smoke-signal" })).status, 400);
  assert.equal((await call(ac, "/api/admin/crm/leads/" + lead.id + "/interactions", "POST", { platform: "call", occurredAt: "tomorrow" })).status, 400);
  assert.equal((await call(ac, "/api/admin/crm/leads/NOPE/interactions", "POST", { platform: "call" })).status, 404);
  assert.equal((await call(ac, "/api/admin/crm/interactions/I0000000000zz", "PATCH", { notes: "x" })).status, 404);
  assert.equal((await call(ac, "/api/admin/crm/interactions/I0000000000zz", "DELETE")).status, 404);
});

test("hard delete: interactions are not seed overlays — gone means gone", async () => {
  const ac = await adminCookie();
  const ocean = await (await call(ac)).json() as { leads: { id: string }[] };
  const lead = ocean.leads[0]!;
  const made = await call(ac, "/api/admin/crm/leads/" + lead.id + "/interactions", "POST", { platform: "meet", subject: "To be erased" });
  const { id } = await made.json() as { id: string };
  assert.equal((await call(ac, "/api/admin/crm/interactions/" + id, "DELETE")).status, 200);
  const list = await (await call(ac, "/api/admin/crm/leads/" + lead.id + "/interactions")).json() as { interactions: { id: string }[] };
  assert.ok(!list.interactions.some((x) => x.id === id), "deleted from the timeline");
});
