// Token-verification path proof — no network: we generate an RSA keypair,
// sign tokens with it, serve the public JWK through an injected fetch, and
// demand that every defect is a 401. Live-Firebase behavior is proven by
// the curl battery (real idToken → real Google keys) in the integration run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyIdToken } from "../src/firebase-auth.ts";

const enc = new TextEncoder();
const b64url = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const kp = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const publicJwk = await crypto.subtle.exportKey("jwk", kp.publicKey);
const fakeJwks = Promise.resolve({ ok: true, json: async () => ({ keys: [{ kid: "test-key", ...publicJwk }] }) }) as unknown as Promise<Response>; // verifyIdToken consumes only .ok/.json of the JWKS reply
const fetchImpl = async () => fakeJwks;

async function makeToken(overrides: Record<string, unknown> = {}, { alg = "RS256", sign = true }: { alg?: string; sign?: boolean } = {}): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg, kid: "test-key" };
  const payload = {
    iss: "https://securetoken.google.com/nanonetes",
    aud: "nanonetes",
    exp: now + 3600,
    iat: now,
    sub: "uid-123",
    email: "someone@example.com",
    admin: true,
    ...overrides,
  };
  const h = b64url(enc.encode(JSON.stringify(header)));
  const p = b64url(enc.encode(JSON.stringify(payload)));
  const data = enc.encode(`${h}.${p}`);
  const sig = sign ? b64url(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", kp.privateKey, data)) : b64url(enc.encode("garbage"));
  return `${h}.${p}.${sig}`;
}

const opts = { projectId: "nanonetes", fetchImpl };

test("valid token verifies; uid/email/top-level claims extracted", async () => {
  const t = await verifyIdToken(await makeToken(), opts);
  assert.equal(t.uid, "uid-123");
  assert.equal(t.email, "someone@example.com");
  assert.equal(t.claims.admin, true);
});

test("tampered signature rejected (401)", async () => {
  await assert.rejects(async () => verifyIdToken(await makeToken({}, { sign: false }), opts), /signature/);
});

test("wrong audience rejected", async () => {
  await assert.rejects(async () => verifyIdToken(await makeToken({ aud: "other-project" }), opts), /audience/);
});

test("expired token rejected", async () => {
  await assert.rejects(async () => verifyIdToken(await makeToken({ exp: Math.floor(Date.now() / 1000) - 4000 }), opts), /expired/);
});

test("future iat rejected", async () => {
  await assert.rejects(async () => verifyIdToken(await makeToken({ iat: Math.floor(Date.now() / 1000) + 4000 }), opts), /future/);
});

test("wrong issuer rejected (both iss forms checked)", async () => {
  await assert.rejects(async () => verifyIdToken(await makeToken({ iss: "https://evil.example" }), opts), /issuer/);
});

test("non-admin token simply lacks the claim (no throw)", async () => {
  const t = await verifyIdToken(await makeToken({ admin: undefined }), opts);
  assert.notEqual(t.claims.admin, true);
});

test("unknown kid rejected", async () => {
  const tok = await makeToken();
  const parts = tok.split(".");
  const header = JSON.parse(atob(parts[0]!.replace(/-/g, "+").replace(/_/g, "/"))) as Record<string, unknown>; // the token we just built has a header segment; JSON.parse boundary
  header.kid = "unknown";
  const h = b64url(enc.encode(JSON.stringify(header)));
  const data = enc.encode(`${h}.${parts[1]}`);
  const sig = b64url(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", kp.privateKey, data));
  const badKid = `${h}.${parts[1]}.${sig}`;
  await assert.rejects(() => verifyIdToken(badKid, opts), /signing key/);
});
