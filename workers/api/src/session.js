/**
 * KV-backed sessions. Cookie `nn_session` = 32 random bytes (hex); KV holds
 * {uid, exp} under session:<token> with a TTL so expired sessions vanish on
 * their own. The cookie is HttpOnly + Secure + SameSite=Lax on
 * Domain=.nanonetes.com — one login, every subdomain (backend-and-auth §3).
 */

export const SESSION_COOKIE = "nn_session";
export const SESSION_TTL_SEC = 7 * 24 * 3600;
export const IMPERSONATION_TTL_SEC = 2 * 3600;

/**
 * @param {KVNamespace} kv
 * @param {string} uid
 * @param {{ ttlSec?: number }} [opts]
 * @returns {Promise<string>} the session token
 */
export async function mintSession(kv, uid, opts = {}) {
  const ttl = opts.ttlSec ?? SESSION_TTL_SEC;
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const token = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  const exp = Math.floor(Date.now() / 1000) + ttl;
  await kv.put(`session:${token}`, JSON.stringify({ uid, exp }), { expirationTtl: ttl });
  return token;
}

/**
 * @param {KVNamespace} kv
 * @param {string} token
 * @returns {Promise<{ uid: string } | null>}
 */
export async function readSession(kv, token) {
  if (!token) return null;
  const raw = await kv.get(`session:${token}`);
  if (!raw) return null;
  const s = JSON.parse(raw);
  if (s.exp < Math.floor(Date.now() / 1000)) return null;
  return { uid: s.uid };
}

/** Parse a Cookie header into a map. */
export function cookieMap(header) {
  const out = {};
  for (const part of (header || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

/** The production Set-Cookie string. */
export function sessionCookie(token, maxAge = SESSION_TTL_SEC) {
  return `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Domain=.nanonetes.com; Path=/; Max-Age=${maxAge}`;
}

// ---- impersonation sessions (C4): admin views-as a user, revocable ----
// Separate `imp:` prefix so active view-as sessions are listable/killable
// without touching real user sessions. They ride the SAME nn_session cookie —
// the admin's browser literally becomes the user until revoke/expire.

/** @param {KVNamespace} kv @param {string} uid @param {string} adminUid @returns {Promise<string>} sid */
export async function mintImpersonation(kv, uid, adminUid) {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const sid = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  const exp = Math.floor(Date.now() / 1000) + IMPERSONATION_TTL_SEC;
  await kv.put(`imp:${sid}`, JSON.stringify({ uid, adminUid, exp }), { expirationTtl: IMPERSONATION_TTL_SEC });
  return sid;
}

/** @param {KVNamespace} kv @param {string} sid @returns {Promise<{ uid: string } | null>} */
export async function readImpersonation(kv, sid) {
  if (!sid) return null;
  const raw = await kv.get(`imp:${sid}`);
  if (!raw) return null;
  const s = JSON.parse(raw);
  if (s.exp < Math.floor(Date.now() / 1000)) return null;
  return { uid: s.uid, adminUid: s.adminUid };
}

/** Active impersonations, newest first. */
export async function listImpersonations(kv) {
  const out = [];
  const list = await kv.list({ prefix: "imp:" });
  for (const key of list.keys ?? []) {
    try {
      const s = JSON.parse(await kv.get(key.name));
      out.push({ sid: key.name.slice(4), uid: s.uid, adminUid: s.adminUid, exp: s.exp });
    } catch (e) { console.warn("[imp] unparsable entry:", key.name); }
  }
  return out.sort((a, b) => b.exp - a.exp);
}

/** @param {KVNamespace} kv @param {string} sid @returns {Promise<boolean>} whether it existed */
export async function revokeImpersonation(kv, sid) {
  const existing = await kv.get(`imp:${sid}`);
  if (!existing) return false;
  await kv.delete(`imp:${sid}`);
  return true;
}
