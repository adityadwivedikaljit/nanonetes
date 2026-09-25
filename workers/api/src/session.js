/**
 * KV-backed sessions. Cookie `nn_session` = 32 random bytes (hex); KV holds
 * {uid, exp} under session:<token> with a TTL so expired sessions vanish on
 * their own. The cookie is HttpOnly + Secure + SameSite=Lax on
 * Domain=.nanonetes.com — one login, every subdomain (backend-and-auth §3).
 */

export const SESSION_COOKIE = "nn_session";
export const SESSION_TTL_SEC = 7 * 24 * 3600;

/**
 * @param {KVNamespace} kv
 * @param {string} uid
 * @returns {Promise<string>} the session token
 */
export async function mintSession(kv, uid) {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const token = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  await kv.put(`session:${token}`, JSON.stringify({ uid, exp }), { expirationTtl: SESSION_TTL_SEC });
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
