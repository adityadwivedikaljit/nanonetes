// A6 CRM dataset route — admin-only. Real worker + real admin/user sessions.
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
const kv = { m: new Map(),
  async get(k) { return this.m.get(k) ?? null; },
  async put(k, v) { this.m.set(k, v); },
  async delete(k) { return this.m.delete(k); },
  async list({ prefix }) {
    const out = { keys: [] };
    for (const k of this.m.keys()) if (k.startsWith(prefix)) out.keys.push({ name: k });
    return out;
  } };
const env = { DB: d1, SESSIONS: kv, FIREBASE_PROJECT_ID: "nanonetes" };

const call = (cookie) =>
  worker.fetch(new Request("https://api.test/api/admin/crm/leads", { headers: cookie ? { cookie } : {} }), env, {});

before(async () => {
  sqlite = new DatabaseSync(":memory:");
  for (const m of MIGRATIONS) sqlite.exec(m);
  const t = 1790000000;
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, is_admin, created_at, updated_at) VALUES (?,?,?,?,?,?)").run("adm", "fb-adm", "admin@x.dev", 1, t, t);
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, is_admin, created_at, updated_at) VALUES (?,?,?,?,?,?)").run("usr", "fb-usr", "user@x.dev", 0, t, t);
});

test("unauthenticated and non-admin both rejected at the admin door (house convention: 403)", async () => {
  assert.equal((await call(null)).status, 403);
  const uc = "nn_session=" + await mintSession(kv, "usr");
  assert.equal((await call(uc)).status, 403);
});

test("admin session → 200 with the compiled ocean", async () => {
  const ac = "nn_session=" + await mintSession(kv, "adm");
  const r = await call(ac);
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.ok(Array.isArray(j.leads) && j.leads.length > 300, "the whole ocean is served");
  assert.ok(j.summary && j.summary.total === j.leads.length);
  assert.ok(j.summary.byPriority.highest >= 30, "platform-built sites are highest priority");
  const sample = j.leads.find((l) => l.priority === "highest");
  assert.equal(sample.state, "website built");
  assert.ok(sample.siteUrl && sample.siteUrl.includes(".nanonetes.com"));
});

test("priority ordering: highest rows sort before medium rows", async () => {
  const ac = "nn_session=" + await mintSession(kv, "adm");
  const j = await (await call(ac)).json();
  const order = { highest: 0, high: 1, medium: 2, low: 3 };
  for (let i = 1; i < j.leads.length; i++) {
    assert.ok((order[j.leads[i - 1].priority] ?? 9) <= (order[j.leads[i].priority] ?? 9), "sorted by priority");
  }
});

test("no lead phone leaks into a state that implies public data files", async () => {
  // the dataset ships only inside the worker bundle; assert the public tree never contains it
  const fs = await import("node:fs");
  const pub = fs.readdirSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "public"));
  assert.ok(!pub.includes("leads-crm.js") && !pub.some((f) => /leads/.test(f)), "no leads file in public/");
});

test("PUT /api/admin/crm/leads/:id edits + merged read reflects patch", async () => {
  const ac = "nn_session=" + await mintSession(kv, "adm");
  const all = await (await call(ac)).json();
  const lead = all.leads.find((l) => l.priority !== "highest");
  assert.ok(lead, "target lead exists");
  const put = await worker.fetch(new Request("https://api.test/api/admin/crm/leads/" + lead.id, {
    method: "PUT",
    headers: { cookie: ac, "content-type": "application/json" },
    body: JSON.stringify({ priority: "high", remarks: "audited by qaynat" }),
  }), env, {});
  assert.equal(put.status, 200);
  const merged = await (await call(ac)).json();
  const edited = merged.leads.find((l) => l.id === lead.id);
  assert.equal(edited.priority, "high");
  assert.equal(edited.remarks, "audited by qaynat");
  assert.equal(edited.edited, 1);
});