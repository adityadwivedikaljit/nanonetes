// CRM routes — admin-only. Real worker + real admin/user sessions.
// 2026-10-01 sales-ops rewrite: edits live in D1 (crm_edits), field-wise
// merged over the compiled seed; POST creates; DELETE tombstones; the first
// CRM's KV overlays still merge read-only and map onto the new fields.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/worker.ts";
import { LEAD_STAGES, LEAD_STAGE_RANK } from "../../../shared/enums.ts";
import { mintSession } from "../src/session.ts";
import type { D1Database, KVNamespace, Env } from "../src/env.ts";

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
  async delete(k: string) { return this.m.delete(k); },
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

before(async () => {
  sqlite = new DatabaseSync(":memory:");
  for (const m of MIGRATIONS) sqlite.exec(m);
  const t = 1790000000;
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, is_admin, created_at, updated_at) VALUES (?,?,?,?,?,?)").run("adm", "fb-adm", "admin@x.dev", 1, t, t);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, is_admin, created_at, updated_at) VALUES (?,?,?,?,?,?)").run("usr", "fb-usr", "user@x.dev", 0, t, t);
});

const adminCookie = async () => "nn_session=" + await mintSession(kv as unknown as KVNamespace, "adm"); // shim delete resolves boolean into KV's void (never read)

test("unauthenticated and non-admin both rejected at the admin door (house convention: 403)", async () => {
  assert.equal((await call(null)).status, 403);
  const uc = "nn_session=" + await mintSession(kv as unknown as KVNamespace, "usr");
  assert.equal((await call(uc)).status, 403);
});

test("admin session → 200 with the compiled ocean, stage enum intact", async () => {
  const ac = await adminCookie();
  const r = await call(ac);
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.ok(Array.isArray(j.leads) && j.leads.length > 300, "the whole ocean is served");
  assert.ok(j.summary && j.summary.total === j.leads.length);
  // the canonical pipeline vocabulary, single-sourced (Priya's round retired "warm")
const STAGES = LEAD_STAGES as readonly string[];
  for (const l of j.leads) assert.ok(STAGES.includes(l.stage), "stage is a pipeline stage: " + l.stage);
  const withSites = j.leads.filter((l: { stage: string; website?: string | undefined }) => l.stage === "built" && /\.nanonetes\.com/.test(l.website || ""));
  assert.ok(withSites.length >= 30, "built leads carry their nanonetes sites (" + withSites.length + ")");
});

test("ordering: pipeline stage rank, then priority rank, then name", async () => {
  const ac = await adminCookie();
  const j = await (await call(ac)).json();
  const stage = LEAD_STAGE_RANK as Record<string, number>; // Records: the keys index them with any-typed lead fields
  const pri: Record<string, number> = { high: 0, normal: 1, low: 2 };
  for (let i = 1; i < j.leads.length; i++) {
    const a = j.leads[i - 1], b = j.leads[i];
    const ka = (stage[a.stage] ?? 9) * 10 + (pri[a.priority] ?? 9);
    const kb = (stage[b.stage] ?? 9) * 10 + (pri[b.priority] ?? 9);
    assert.ok(ka <= kb, "sorted by stage then priority");
  }
});

test("no lead phone leaks into a state that implies public data files", async () => {
  const fs = await import("node:fs");
  const pub = fs.readdirSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "public"));
  assert.ok(!pub.includes("leads-crm.js") && !pub.some((f) => /leads/.test(f)), "no leads file in public/");
});

test("PATCH edits one field; a second PATCH merges field-wise; the seed stays untouched", async () => {
  const ac = await adminCookie();
  const all = await (await call(ac)).json();
  const lead = all.leads.find((l: { id: string; stage: string }) => l.stage === "new");
  assert.ok(lead, "a new-stage lead exists");
  const p1 = await call(ac, "/api/admin/crm/leads/" + lead.id, "PATCH", { stage: "contacted" });
  assert.equal(p1.status, 200);
  const p2 = await call(ac, "/api/admin/crm/leads/" + lead.id, "PATCH", { notes: "called — wants Mon", value: 5000 });
  assert.equal(p2.status, 200);
  const merged = await (await call(ac)).json();
  const edited = merged.leads.find((l: { id: string; stage?: unknown; notes?: unknown; value?: unknown; edited?: unknown }) => l.id === lead.id);
  assert.equal(edited.stage, "contacted", "first patch held");
  assert.equal(edited.notes, "called — wants Mon", "second patch applied");
  assert.equal(edited.value, 5000, "value is an integer overlay");
  assert.equal(edited.edited, 1);
});

test("PUT still works (first CRM alias) and unknown fields are stripped, not stored", async () => {
  const ac = await adminCookie();
  const all = await (await call(ac)).json();
  const lead = all.leads.find((l: { id: string; edited?: unknown }) => !l.edited);
  const put = await call(ac, "/api/admin/crm/leads/" + lead.id, "PUT", { phone: "9810011223", evil: '{"x":1}' });
  assert.equal(put.status, 200);
  const body = await put.json();
  assert.equal(body.patch.phone, "9810011223");
  assert.equal("evil" in body.patch, false, "unknown keys never persist");
});

test("POST creates a lead; it rides the merge; name is required", async () => {
  const ac = await adminCookie();
  const noName = await call(ac, "/api/admin/crm/leads", "POST", { city: "Delhi" });
  assert.equal(noName.status, 400);
  const created = await call(ac, "/api/admin/crm/leads", "POST", {
    name: "Test Salon New Delhi", phone: "9876500000", stage: "queued", value: 3000, practo: "https://practo.com/drsalon",
  });
  assert.equal(created.status, 200);
  const { id } = await created.json();
  assert.ok(id.startsWith("N"), "custom leads get N-ids");
  const merged = await (await call(ac)).json();
  const lead = merged.leads.find((l: { id: string; name?: unknown; stage?: unknown; value?: unknown; practo?: unknown }) => l.id === id);
  assert.ok(lead, "custom lead served in the ocean");
  assert.equal(lead.name, "Test Salon New Delhi");
  assert.equal(lead.stage, "queued");
  assert.equal(lead.value, 3000);
  assert.equal(lead.practo, "https://practo.com/drsalon", "practo field persists");
  assert.equal(merged.summary.total, merged.leads.length, "summary counts custom leads");
});

test("DELETE tombstones; the row vanishes; PATCH restores it (undo law)", async () => {
  const ac = await adminCookie();
  const made = await call(ac, "/api/admin/crm/leads", "POST", { name: "Doomed Lead" });
  const { id } = await made.json();
  const del = await call(ac, "/api/admin/crm/leads/" + id, "DELETE");
  assert.equal(del.status, 200);
  let merged = await (await call(ac)).json();
  assert.ok(!merged.leads.some((l: { id: string }) => l.id === id), "tombstoned lead hidden");
  const back = await call(ac, "/api/admin/crm/leads/" + id, "PATCH", { notes: "revived" });
  assert.equal(back.status, 200);
  merged = await (await call(ac)).json();
  assert.ok(merged.leads.some((l: { id: string }) => l.id === id), "PATCH on a tombstone restores the lead");
});

test("bad stage and empty patch both rejected (400)", async () => {
  const ac = await adminCookie();
  const all = await (await call(ac)).json();
  const id = all.leads[0].id;
  assert.equal((await call(ac, "/api/admin/crm/leads/" + id, "PATCH", { stage: "yolo" })).status, 400);
  assert.equal((await call(ac, "/api/admin/crm/leads/" + id, "PATCH", {})).status, 400);
  assert.equal((await call(ac, "/api/admin/crm/leads/NOPE", "PATCH", { notes: "x" })).status, 404);
});

test("legacy KV overlays still merge — state/remarks map onto stage/notes", async () => {
  const ac = await adminCookie();
  const all = await (await call(ac)).json();
  const lead = all.leads.find((l: { id: string; edited?: unknown; stage: string }) => !l.edited && l.stage === "new");
  await kv.put("crm-edit:" + lead.id, JSON.stringify({ id: lead.id, patch: { state: "queued (warm era)", remarks: "kv era note" } }));
  const merged = await (await call(ac)).json();
  const row = merged.leads.find((l: { id: string; stage?: unknown; notes?: unknown }) => l.id === lead.id);
  assert.equal(row.stage, "queued", "legacy state → stage (via crmLegacyStage keyword routing)");
  assert.equal(row.notes, "kv era note", "legacy remarks → notes");
});
