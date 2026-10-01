/**
 * Firebase ID-token verification, zero dependencies (WebCrypto only).
 *
 * Verifies RS256 signatures against Google's official service-account JWK
 * set (the JWKS form of the same keys firebase.googleapis.com publishes as
 * x509 — JWK imports natively into crypto.subtle, so no DER parsing).
 * Every claim the Firebase spec requires is checked; anything short is a
 * 401 with the contract shape.
 *
 * fetchImpl/now are injectable so tests prove the crypto path with a local
 * keypair instead of trusting the network.
 */

import { unauthorized } from "../../nn-core/errors.ts";

const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const CLOCK_SKEW_SEC = 300;

let cache: { expires: number; keys: Record<string, JsonWebKey> } = { expires: 0, keys: {} };

const b64url = (s: string) => s.replace(/-/g, "+").replace(/_/g, "/");
const enc = new TextEncoder();

interface TokenHeader {
  alg?: unknown;
  kid?: unknown;
  [k: string]: unknown;
}
interface TokenPayload {
  iss?: unknown;
  aud?: unknown;
  exp?: unknown;
  iat?: unknown;
  sub?: unknown;
  email?: unknown;
  [k: string]: unknown;
}

export function decodeSegment(seg: string): Record<string, unknown> {
  let s = b64url(seg);
  s += "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s);
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
}

interface JwksShape {
  keys?: { kid?: string; [k: string]: unknown }[];
}

async function getKeys(fetchImpl: typeof fetch): Promise<Record<string, JsonWebKey>> {
  if (Date.now() < cache.expires && Object.keys(cache.keys).length) return cache.keys;
  const res = await fetchImpl(JWKS_URL, { headers: { accept: "application/json" } });
  if (!res.ok) throw unauthorized("Cannot reach the token-key service right now.");
  const jwks = (await res.json()) as JwksShape;
  const keys: Record<string, JsonWebKey> = {};
  for (const k of jwks.keys ?? []) {
    if (k.kid) keys[k.kid] = k as JsonWebKey;
  }
  cache = { expires: Date.now() + 60 * 60 * 1000, keys }; // 1h; keys rotate ~daily
  return keys;
}

export interface VerifiedToken {
  uid: string;
  email: string | null;
  /** The FULL verified payload — custom claims (admin) live at top level. */
  claims: Record<string, unknown>;
}

export async function verifyIdToken(
  token: string,
  opts: { projectId: string; fetchImpl?: typeof fetch; now?: () => number },
): Promise<VerifiedToken> {
  const { projectId, fetchImpl = fetch, now = () => Math.floor(Date.now() / 1000) } = opts;
  const parts = typeof token === "string" ? token.split(".") : [];
  if (parts.length !== 3) throw unauthorized("Malformed bearer token.");
  // parts.length === 3 was just asserted — the tuple assertion mirrors it.
  const [hSeg, pSeg, sSeg] = parts as [string, string, string];
  let header: TokenHeader;
  let payload: TokenPayload;
  try {
    header = decodeSegment(hSeg) as TokenHeader;
    payload = decodeSegment(pSeg) as TokenPayload;
  } catch {
    throw unauthorized("Malformed bearer token.");
  }

  if (header.alg !== "RS256") throw unauthorized("Unsupported token algorithm.");
  const keys = await getKeys(fetchImpl);
  const jwk = typeof header.kid === "string" ? keys[header.kid] : undefined;
  if (!jwk) throw unauthorized("Token signing key is not recognized.");

  const sigB64 = (() => {
    let s = b64url(sSeg);
    s += "=".repeat((4 - (s.length % 4)) % 4);
    return s;
  })();
  const sigBin = Uint8Array.from(atob(sigB64), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    "jwk",
    { ...jwk, alg: "RS256", ext: true },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const okSig = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sigBin, enc.encode(`${hSeg}.${pSeg}`));
  if (!okSig) throw unauthorized("Token signature verification failed.");

  const t = now();
  const iss = `https://securetoken.google.com/${projectId}`;
  const issAlt = `securetoken.google.com/${projectId}`;
  if (payload.iss !== iss && payload.iss !== issAlt) throw unauthorized("Token issuer mismatch.");
  if (payload.aud !== projectId) throw unauthorized("Token audience mismatch.");
  if (typeof payload.exp !== "number" || payload.exp + CLOCK_SKEW_SEC < t) throw unauthorized("Token has expired.");
  if (typeof payload.iat !== "number" || payload.iat > t + CLOCK_SKEW_SEC) throw unauthorized("Token issued in the future.");
  if (typeof payload.sub !== "string" || !payload.sub || payload.sub.length > 128) {
    throw unauthorized("Token subject missing.");
  }

  // Custom claims (Admin SDK setCustomClaims) land at the TOP LEVEL of the
  // payload (e.g. payload.admin === true); return the whole verified payload
  // so callers check claims directly.
  return {
    uid: payload.sub,
    email: typeof payload.email === "string" ? payload.email : null,
    claims: payload,
  };
}
