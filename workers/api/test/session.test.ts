// Session persistence (CEO rule A2): 180-day sessions, sliding refresh past
// half-life (KV re-put + caller re-issues cookie), and explicit sign-out as
// the only other ending. Mock KV; craft stale iat payloads instead of faking
// the clock.
import test from "node:test";
import assert from "node:assert/strict";
import { mintSession, readSession, revokeSession, sessionCookie, SESSION_COOKIE, SESSION_TTL_SEC } from "../src/session.ts";
import type { KVNamespace } from "../src/env.ts";

/** Mock KV plus the spy surface (store/puts). delete's boolean is narrower than KV's void — hence the cast below. */
interface MockKv extends KVNamespace {
  store: Map<string, string>;
  puts: { k: string; v: string; opts?: { expirationTtl?: number } | undefined }[];
}

function mockKv(): MockKv {
  const store = new Map<string, string>();
  const puts: { k: string; v: string; opts?: { expirationTtl?: number } | undefined }[] = [];
  return {
    store, puts,
    async get(k: string) { return store.get(k) ?? null; },
    async put(k: string, v: string, opts?: { expirationTtl?: number }) { store.set(k, v); puts.push({ k, v, opts }); },
    async delete(k: string) { return store.delete(k); },
  } as unknown as MockKv; // cast: the sessions path never lists, so the mock has no list member; the spy surface rides along
}
const now = () => Math.floor(Date.now() / 1000);

test("TTL is YouTube-grade (180 days)", () => {
  assert.equal(SESSION_TTL_SEC, 180 * 24 * 3600);
});

test("mint stores uid + exp + iat and the cookie carries the full TTL", async () => {
  const kv = mockKv();
  const tok = await mintSession(kv, "u1");
  const s = JSON.parse(kv.store.get("session:" + tok)!) as { uid: string; exp: number; iat: number }; // the entry was just stored; JSON.parse boundary
  assert.equal(s.uid, "u1");
  assert.ok(s.exp - s.iat >= SESSION_TTL_SEC - 5, "exp-iat spans the full TTL");
  const c = sessionCookie(tok);
  assert.match(c, /Max-Age=15552000/);
  assert.match(c, /HttpOnly/);
  assert.match(c, /Domain=\.nanonetes\.com/);
});

test("fresh session reads WITHOUT refresh", async () => {
  const kv = mockKv();
  const tok = await mintSession(kv, "u1");
  const putsBefore = kv.puts.length;
  const r = await readSession(kv, tok);
  assert.equal(r!.uid, "u1"); // the session was just minted
  assert.equal(r!.refreshed, false);
  assert.equal(kv.puts.length, putsBefore, "no re-put for a young session");
});

test("session past half-life slides: KV re-put with new life + refreshed flag", async () => {
  const kv = mockKv();
  const tok = "a".repeat(64);
  // crafted entry: minted 61% of a TTL ago, still inside its own exp window
  const iat = now() - Math.floor(SESSION_TTL_SEC * 0.61);
  await kv.put(`session:${tok}`, JSON.stringify({ uid: "u2", exp: iat + SESSION_TTL_SEC, iat }), {});
  const r = await readSession(kv, tok);
  assert.equal(r!.uid, "u2"); // the entry above is live inside its exp window
  assert.equal(r!.refreshed, true, "past half-life must report refreshed so the cookie slides too");
  const s2 = JSON.parse(kv.store.get("session:" + tok)!) as { uid: string; exp: number; iat: number }; // the entry was just re-put; JSON.parse boundary
  assert.ok(s2.exp > now() + SESSION_TTL_SEC - 10, "KV entry re-armed with a full new TTL");
  assert.ok(s2.iat > iat, "iat advanced — next refresh is another half-life away");
});

test("expired session is dead (no refresh, no user)", async () => {
  const kv = mockKv();
  const tok = "b".repeat(64);
  await kv.put(`session:${tok}`, JSON.stringify({ uid: "u3", exp: now() - 10, iat: now() - 100 }), {});
  assert.equal(await readSession(kv, tok), null);
});

test("legacy session without iat reads clean, no churn", async () => {
  const kv = mockKv();
  const tok = "c".repeat(64);
  await kv.put(`session:${tok}`, JSON.stringify({ uid: "u4", exp: now() + 1000 }), {});
  const r = await readSession(kv, tok);
  assert.deepEqual(r, { uid: "u4", refreshed: false });
});

test("explicit sign-out revokes: revokeSession deletes, second read is null", async () => {
  const kv = mockKv();
  const tok = await mintSession(kv, "u5");
  assert.equal(await revokeSession(kv, tok), true);
  assert.equal(await readSession(kv, tok), null);
  assert.equal(await revokeSession(kv, tok), false, "idempotent");
  assert.equal(await revokeSession(kv, null as unknown as string), false, "null-safe"); // null exercises the null-safe token branch at runtime
});

test("cookie name is stable (deployed browsers depend on it)", () => {
  assert.equal(SESSION_COOKIE, "nn_session");
});
