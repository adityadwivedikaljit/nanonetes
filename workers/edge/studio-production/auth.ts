/** Host router supplies an exclusively private, strongly consistent store (NOT public site KV).
 * Gate every authoring resource before serving it. Never use these helpers on untrusted preview origins.
 * No signing credentials: Firebase ID tokens are verified with Google's securetoken signing keys,
 * exactly once, in exchange for a new, random, server-revocable handle. No refresh or sliding renewal.
 */
export interface StudioSessionEnv {
  STUDIO_SITES: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, options: { expirationTtl: number }): Promise<void>;
    delete(key: string): Promise<void>;
  };
}
export interface StudioAdmin { uid: string; expiresAt: number }
const SESSION_PATH = "/api/studio/session";
const COOKIE = "__Host-studio-session";
const SESSION_SECONDS = 15 * 60;
const RECENT_AUTH_SECONDS = 5 * 60;
const ISSUER = "https://securetoken.google.com/nanonetes";
// JWK representation of Firebase's documented securetoken@system.gserviceaccount.com x509 keys.
const JWKS = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const rsa = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
const utf8 = new TextEncoder();
const decode = new TextDecoder("utf-8", { fatal: true });
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const seconds = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v > 0;
const subject = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= 128;
const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");

class Denied extends Error {
  constructor(readonly status: number, readonly code: string) { super(code); }
}
const invalid = () => new Denied(401, "invalid_session");
function reply(status: number, data: unknown, extra?: Record<string,string>) {
  const headers = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", ...extra };
  return status === 204 ? new Response(null, { status, headers }) : Response.json(data, {status, headers});
}
function failure(err: unknown) {
  return err instanceof Denied ? reply(err.status,{error:err.code}) : reply(503,{error:"auth_unavailable"});
}
function base64url(segment: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]+$/.test(segment) || segment.length % 4 === 1) throw invalid();
  const raw = atob(segment.replaceAll("-", "+").replaceAll("_", "/"));
  // Reject multiple wire representations of the same octets (non-zero padding bits).
  if (btoa(raw).replaceAll("=", "").replaceAll("+", "-").replaceAll("/", "_") !== segment) throw invalid();
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
const unpack = (segment: string): unknown => JSON.parse(decode.decode(base64url(segment)));
const cookie = (handle: string, lifetime: number) => `${COOKIE}=${handle}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${lifetime}`;
function handleFrom(req: Request) {
  const seen = (req.headers.get("Cookie") || "").split(";").map(p=>p.trim()).filter(p=>p.startsWith(COOKIE+"="));
  if (seen.length !== 1) return null;
  const value = seen[0]!.slice(COOKIE.length+1);
  return /^[a-f0-9]{64}$/.test(value) ? value : null;
}
async function keyFor(handle: string) {
  return "studio:session:v1:" + hex(new Uint8Array(await crypto.subtle.digest("SHA-256", utf8.encode(handle))));
}
function trustedRequest(req: Request) {
  const url = new URL(req.url);
  if (url.protocol !== "https:") throw new Denied(403, "https_required");
  if (req.method !== "GET" && req.method !== "HEAD") {
    const site = req.headers.get("Sec-Fetch-Site");
    if (req.headers.get("Origin") !== url.origin || (site !== null && site !== "same-origin")) {
      throw new Denied(403, "origin_denied");
    }
  }
  return url.origin;
}
function keyLifetime(headers: Headers) {
  const control = headers.get("Cache-Control") || "";
  if (/(?:^|,)\s*(?:no-store|no-cache)\b/i.test(control)) return 0;
  const max = /(?:^|,)\s*max-age\s*=\s*"?(\d+)"?\s*(?:,|$)/i.exec(control)?.[1];
  const age = Number(headers.get("Age") || 0);
  if (!max || !Number.isFinite(age) || age < 0) return 0;
  return Math.max(0, Math.min(86400, Number(max) - age));
}

export function createStudioAuth({fetchImpl = fetch, now = () => Math.floor(Date.now()/1000)}: {
  fetchImpl?: typeof fetch; now?: () => number;
} = {}) {
  // Only public, immutable CryptoKeys and expiry metadata cross requests. Never share request-bound I/O promises.
  let cache = {until:0, keys:new Map<string,CryptoKey>()};
  let nextMissRefresh = 0;
  async function keyForKid(kid: string) {
    const t = now();
    const warm = t < cache.until;
    if (warm) {
      const hit = cache.keys.get(kid);
      if (hit) return hit;
      if (t < nextMissRefresh) throw invalid();
      nextMissRefresh = t + 30; // unknown kids can trigger rotation discovery, not unbounded Google fetches
    }
    const res = await fetchImpl(JWKS, {headers: {Accept:"application/json"}, redirect:"manual", signal:AbortSignal.timeout(5000)});
    if (!res.ok) throw new Error("key service unavailable");
    const data: unknown = await res.json(); // small, fixed Google endpoint; never a URL supplied by the JWT
    if (!object(data) || !Array.isArray(data.keys) || data.keys.length > 32) throw new Error("invalid key set");
    const keys = new Map<string,CryptoKey>();
    for (const k of data.keys) {
      if (!object(k) || typeof k.kid !== "string" || k.kty !== "RSA" || (k.alg !== undefined && k.alg !== "RS256") || (k.use !== undefined && k.use !== "sig")) continue;
      if (typeof k.n !== "string" || typeof k.e !== "string" || keys.has(k.kid)) throw new Error("invalid RSA key");
      keys.set(k.kid, await crypto.subtle.importKey("jwk", { kty:"RSA", n:k.n, e:k.e, alg:"RS256" }, rsa, false, ["verify"]));
    }
    if (!keys.size) throw new Error("empty key set");
    cache = {until:t+keyLifetime(res.headers),keys};
    const key = keys.get(kid);
    if (!key) {nextMissRefresh = t+30; throw invalid();}
    return key;
  }
  async function identity(token: string) {
    if (token.length > 16384) throw invalid();
    const parts = token.split(".");
    if (parts.length !== 3) throw invalid();
    const [h,p,s] = parts as [string,string,string];
    let header:unknown, payload:unknown, signature:Uint8Array<ArrayBuffer>;
    try { header=unpack(h); payload=unpack(p); signature=base64url(s); } catch { throw invalid(); }
    if (!object(header) || header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid || header.kid.length>256 ||
      ["crit","b64","jku","jwk","x5u"].some(k=>Object.hasOwn(header,k)) || !object(payload)) throw invalid();
    const key = await keyForKid(header.kid);
    if (!await crypto.subtle.verify(rsa.name,key,signature,utf8.encode(h+"."+p))) throw invalid();
    const {sub,exp,iat,auth_time,nbf} = payload, t = now();
    if (payload.iss !== ISSUER || payload.aud !== "nanonetes" || !subject(sub) || !seconds(exp) || !seconds(iat) ||
      !seconds(auth_time) || auth_time > iat || iat > t || exp <= t || exp <= iat ||
      (nbf !== undefined && (!seconds(nbf) || nbf > t))) throw invalid();
    // Project-level Auth is the existing identity boundary. Identity Platform tenant JWTs can otherwise share this issuer/audience.
    if (payload.firebase !== undefined && (!object(payload.firebase) || Object.hasOwn(payload.firebase, "tenant"))) throw invalid();
    return {uid:sub, exp, authTime:auth_time, admin:payload.admin===true, email:typeof payload.email==='string'?payload.email:'', emailVerified:payload.email_verified===true, anonymous:object(payload.firebase)&&payload.firebase.sign_in_provider==='anonymous'};
  }
  async function verify(token:string) {
    const user=await identity(token),t=now();
    if(t-user.authTime>RECENT_AUTH_SECONDS)throw new Denied(401,'recent_login_required');
    if(!user.admin)throw new Denied(403,'admin_required');
    return {uid:user.uid,expiresAt:Math.min(t+SESSION_SECONDS,user.exp)};
  }
  async function requireStudioAdmin(req: Request, env: StudioSessionEnv): Promise<StudioAdmin|Response> {
    try {
      const origin = trustedRequest(req), handle = handleFrom(req);
      if (!handle) throw invalid();
      const raw = await env.STUDIO_SITES.get(await keyFor(handle));
      if (!raw) throw invalid();
      const row: unknown = JSON.parse(raw);
      if (!object(row) || row.v !== 1 || row.origin !== origin || !subject(row.uid) || !seconds(row.expiresAt) ||
        row.expiresAt <= now()) throw invalid();
      return {uid:row.uid,expiresAt:row.expiresAt};
    } catch (err) {return failure(err);}
  }
  async function handleStudioSession(req: Request, env: StudioSessionEnv): Promise<Response|null> {
    const url = new URL(req.url);
    if (url.pathname !== SESSION_PATH) return null;
    try {
      const origin = trustedRequest(req);
      if (url.search) throw new Denied(400,"unexpected_query");
      if (req.method === "GET") {
        const admin = await requireStudioAdmin(req,env);
        return admin instanceof Response ? admin : reply(200,admin);
      }
      if (req.method !== "POST" && req.method !== "DELETE") return reply(405,{error:"method_not_allowed"},{Allow:"GET, POST, DELETE"});
      const old = handleFrom(req);
      if (req.method === "DELETE") {
        if (old) await env.STUDIO_SITES.delete(await keyFor(old));
        return reply(204,null,{"Set-Cookie":cookie("",0)});
      }
      const bearer = /^Bearer ([^\s,]+)$/i.exec(req.headers.get("Authorization") || "")?.[1];
      if (!bearer) throw invalid();
      const admin = await verify(bearer);
      const ttl = admin.expiresAt-now();
      if (ttl <= 0) throw invalid();
      const fresh = hex(crypto.getRandomValues(new Uint8Array(32)));
      if (old) await env.STUDIO_SITES.delete(await keyFor(old));
      await env.STUDIO_SITES.put(await keyFor(fresh),JSON.stringify({v:1,origin,...admin}),{expirationTtl:ttl});
      return reply(200,admin,{"Set-Cookie":cookie(fresh,ttl)});
    } catch (err) {return failure(err);}
  }
  return {requireStudioAdmin,handleStudioSession,verifyPlatformIdentity:identity};
}
export const {requireStudioAdmin,handleStudioSession,verifyPlatformIdentity} = createStudioAuth();
