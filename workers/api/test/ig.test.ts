// The Instagram harvest route — the social-proof layer, admin-gated,
// served from the compiled ig-index (scripts/ig-merge.ts). No network:
// the index is bundled data.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import worker from "../src/worker.ts";
import { mintSession } from "../src/session.ts";
import type { D1Database, KVNamespace, Env } from "../src/env.ts";
import igIndex from "../src/data/ig-index.json" with { type: "json" };

type SqlParam = string | number | bigint | Uint8Array | null;
let sqlite!: DatabaseSync;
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
    for (const k of this.m.keys()) if (k.startsWith(prefix!)) out.keys.push({ name: k });
    return out;
  } };
const env: Env = { DB: d1 as unknown as D1Database, SESSIONS: kv as unknown as KVNamespace, FIREBASE_PROJECT_ID: "nanonetes" };

const call = (cookie: string | null, path: string, method = "GET") =>
  worker.fetch(new Request("https://api.test" + path, { method, headers: cookie ? { cookie } : {} }), env, {});

const adminCookie = async () => "nn_session=" + await mintSession(kv as unknown as KVNamespace, "adm");

const MIGRATIONS = ["0001_init.sql", "0002_form_links.sql", "0003_workspace.sql", "0004_profile_fields.sql", "0005_crm_edits.sql", "0006_crm_interactions.sql"].map((f) =>
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "migrations", f), "utf8")
);

before(() => {
  sqlite = new DatabaseSync(":memory:");
  for (const m of MIGRATIONS) sqlite.exec(m);
  const t = 1790000000;
  sqlite.prepare("INSERT INTO users (id, firebase_uid, email, is_admin, created_at, updated_at) VALUES (?,?,?,?,?,?)").run("adm", "fb-adm", "admin@x.dev", 1, t, t);
});

test("the index holds the harvest: 39+ profiles, real media paths", () => {
  const bySlug = (igIndex as { bySlug: Record<string, Record<string, unknown>> }).bySlug;
  assert.ok(Object.keys(bySlug).length >= 39, "the harvest must index every captured profile");
  const anushka = bySlug["anushka-s-kitchen"];
  assert.ok(anushka, "anushka-s-kitchen must be indexed");
  assert.equal(anushka["handle"], "anushkas_kitchen_");
  assert.match(String(anushka["pic"]), /^instagram\/anushkas_kitchen_\/profile_pic\.jpg$/);
});

test("the route serves the harvest, admin-gated, named on misses", async () => {
  const r = await call(await adminCookie(), "/api/admin/crm/ig/anushka-s-kitchen");
  assert.equal(r.status, 200);
  const j = (await r.json()) as { slug: string; ig: { handle: string; followers: number } };
  assert.equal(j.slug, "anushka-s-kitchen");
  assert.equal(j.ig.handle, "anushkas_kitchen_");
  assert.ok(typeof j.ig.followers === "number");

  const miss = await call(await adminCookie(), "/api/admin/crm/ig/no-such-site");
  assert.equal(miss.status, 404);

  const bad = await call(await adminCookie(), "/api/admin/crm/ig/BAD_SLUG!!");
  assert.equal(bad.status, 400);

  const anon = await call(null, "/api/admin/crm/ig/anushka-s-kitchen");
  assert.ok([401, 403].includes(anon.status), "anonymous reads must be refused");
});
