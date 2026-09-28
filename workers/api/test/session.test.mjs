// Session persistence (CEO rule A2): 180-day sessions, sliding refresh past
// half-life (KV re-put + caller re-issues cookie), and explicit sign-out as
// the only other ending. Mock KV; craft stale iat payloads instead of faking
// the clock.
import test from "node:test";
import assert from "node:assert/strict";
import { mintSession, readSession, revokeSession, sessionCookie, SESSION_COOKIE, SESSION_TTL_SEC } from "../src/session.js";

function mockKv() {
  const store = new Map();
  const puts = [];
  return {
    store, puts,
    async get(k) { return store.get(k) ?? null; },
    async put(k, v, opts) { store.set(k, v); puts.push({ k, v, opts }); },
    async delete(k) { return store.delete(k); },
  };
}
const now = () => Math.floor(Date.now() / 1000);

test("TTL is YouTube-grade (180 days)", () => {
  assert.equal(SESSION_TTL_SEC, 180 * 24 * 3600);
});

test("mint stores uid + exp + iat and the cookie carries the full TTL", async () => {
  const kv = mockKv();
  const tok = await mintSession(kv, "u1");
  const s = JSON.parse(kv.store.get("session:" + tok));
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
  assert.equal(r.uid, "u1");
  assert.equal(r.refreshed, false);
  assert.equal(kv.puts.length, putsBefore, "no re-put for a young session");
});

test("session past half-life slides: KV re-put with new life + refreshed flag", async () => {
  const kv = mockKv();
  const tok = "a".repeat(64);
  // crafted entry: minted 61% of a TTL ago, still inside its own exp window
  const iat = now() - Math.floor(SESSION_TTL_SEC * 0.61);
  await kv.put(`session:${tok}`, JSON.stringify({ uid: "u2", exp: iat + SESSION_TTL_SEC, iat }), {});
  const r = await readSession(kv, tok);
  assert.equal(r.uid, "u2");
  assert.equal(r.refreshed, true, "past half-life must report refreshed so the cookie slides too");
  const s2 = JSON.parse(kv.store.get("session:" + tok));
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
  assert.equal(await revokeSession(kv, null), false, "null-safe");
});

test("cookie name is stable (deployed browsers depend on it)", () => {
  assert.equal(SESSION_COOKIE, "nn_session");
});
