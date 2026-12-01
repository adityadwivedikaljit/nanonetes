/**
 * THE ROUTER'S CHARACTERIZATION — the production Worker's gates, pinned.
 *
 * routeStudio decides what every request to studio.nanonetes.com and to each
 * published client site may reach. Until 2026-12-02 no test called it directly:
 * it was exercised by suites that need a built Wrangler bundle, and by
 * production. This battery calls it as it is, with an in-memory store, an
 * in-memory asset binding and a Firebase-shaped token verified against a
 * fixture key set, so the router's behaviour is known before its shape changes.
 *
 * The admin session is earned through the router itself: a forged admin token
 * posted to the session route. The member session is seeded the way the session
 * store holds it. Each case pins the status, the redirect target, the error
 * body and the headers that carry a promise (delivery, content-security-policy).
 *
 *   deno test workers/studio/router.test.ts
 */
import assert from "node:assert/strict";
import { createStudioAuth, type StudioSessionEnv } from "../edge/studio-production/auth.ts";
import type { StudioStateBucket } from "../edge/studio-production/client-store.ts";
import { member } from "../platform/members.ts";
import { uidKey, type ExpiringStore } from "../platform/storage.ts";
import { admit, dispatch, memberOf, READ_ONLY, type Gate, type Route, type RouteContext } from "./gates.ts";
import { routeStudio, STUDIO_HOST, type AssetBinding, type StudioAuth } from "./router.ts";

const ORIGIN = `https://${STUDIO_HOST}`;
const APEX = "https://nanonetes.com";
const CLIENT = "https://alpha-w.nanonetes.com";
const KEYS = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const TEST_TIME = 1_800_000_000;

// ---------- a Firebase-shaped admin token, verified against a fixture key set ----------
const bytes = new TextEncoder();
const b64 = (value: Uint8Array) => btoa(String.fromCharCode(...value)).replaceAll("=", "").replaceAll("+", "-").replaceAll("/", "_");
const part = (value: unknown) => b64(bytes.encode(JSON.stringify(value)));
const pair = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) },
  true,
  ["sign", "verify"],
);
const jwk = { ...await crypto.subtle.exportKey("jwk", pair.publicKey), kid: "fixture", use: "sig" };
const claims = {
  aud: "nanonetes",
  iss: "https://securetoken.google.com/nanonetes",
  sub: "admin-with-no-email",
  auth_time: TEST_TIME - 60,
  iat: TEST_TIME,
  exp: TEST_TIME + 3600,
  admin: true,
};
async function adminToken(): Promise<string> {
  const input = `${part({ alg: "RS256", kid: "fixture" })}.${part(claims)}`;
  const signature = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, bytes.encode(input)));
  return `${input}.${b64(signature)}`;
}

// ---------- in-memory doubles, typed against the real store interfaces ----------
interface Meta {
  size: number;
  httpEtag: string;
}

class Bucket implements StudioStateBucket {
  private data = new Map<string, { bytes: Uint8Array<ArrayBuffer>; etag: string }>();
  seed(key: string, text: string): void {
    this.data.set(key, { bytes: bytes.encode(text), etag: crypto.randomUUID() });
  }
  head(key: string): Promise<Meta | null> {
    const item = this.data.get(key);
    return Promise.resolve(item ? { size: item.bytes.length, httpEtag: `"${item.etag}"` } : null);
  }
  async get(key: string) {
    const meta = await this.head(key);
    const item = this.data.get(key);
    return meta && item ? { ...meta, body: new Blob([item.bytes]).stream() } : null;
  }
  put(key: string, value: string, _options: { onlyIf: Headers }): Promise<Meta | null> {
    this.seed(key, value);
    return this.head(key);
  }
}

const FILES: Record<string, string> = {
  "/studio/login.html": "<!doctype html><html><head></head><body>login</body></html>",
  "/studio/projects.html": "<!doctype html><html><head></head><body>projects</body></html>",
  "/platform/member.html": "<!doctype html><html><head></head><body>member</body></html>",
  "/studio/js/login.js": "// login",
  "/studio/js/engine.js": "// engine",
  "/assets/brand/firebase-config.js": "// config",
  "/studio/canon-data/index.json": '{"version":1}',
};

function assets(files: Record<string, string>): AssetBinding {
  return {
    fetch(request) {
      const body = files[new URL(request.url).pathname];
      return Promise.resolve(
        body === undefined
          ? new Response("not found", { status: 404 })
          : new Response(body, { headers: { "content-length": String(bytes.encode(body).length) } }),
      );
    },
  };
}

type Env = Parameters<typeof routeStudio>[1];

interface Fixture {
  /** Sends a request through the real router with the fixture's identity check. */
  call(method: string, url: string, headers?: Record<string, string>): Promise<Response>;
  /** An admin session cookie, earned through the router's own session route. */
  admin(): Promise<string>;
  /** A member session cookie, seeded the way the session store holds it. */
  member(): Promise<string>;
  readonly env: Env;
  readonly auth: StudioAuth;
}

function fixture(options: { platform?: boolean; limited?: boolean } = {}): Fixture {
  const sessions = new Map<string, string>();
  const sessionStore: StudioSessionEnv["STUDIO_SITES"] = {
    get: (key) => Promise.resolve(sessions.get(key) ?? null),
    put: (key, value) => {
      sessions.set(key, value);
      return Promise.resolve();
    },
    delete: (key) => {
      sessions.delete(key);
      return Promise.resolve();
    },
  };
  const auth = createStudioAuth({
    now: () => TEST_TIME,
    fetchImpl: ((_url: string | URL | Request) => {
      assert.equal(String(_url), KEYS, "identity is verified against Google's key set and nothing else");
      return Promise.resolve(Response.json({ keys: [jwk] }, { headers: { "cache-control": "public, max-age=300" } }));
    }) as unknown as typeof fetch,
  });
  const ttl = new Map<string, { value: string; tag: string }>();
  const expiring: ExpiringStore = {
    get: (key) => {
      const record = ttl.get(key);
      return Promise.resolve(
        record ? { size: bytes.encode(record.value).length, httpEtag: `"${record.tag}"`, body: new Blob([record.value]).stream() } : null,
      );
    },
    put: (key, value, tag, expires) => {
      if (expires <= Date.now()) return Promise.resolve(false);
      ttl.set(key, { value, tag: tag ?? crypto.randomUUID() });
      return Promise.resolve(true);
    },
    remove: (key) => {
      ttl.delete(key);
      return Promise.resolve();
    },
  };
  const env: Env = {
    ASSETS: assets(FILES),
    STUDIO_SITES: sessionStore,
    state: new Bucket(),
    expiring,
    publicPlatformEnabled: options.platform ?? false,
    memberPublishing: false,
    ...(options.limited ? { PUBLIC_LIMIT: { limit: () => Promise.resolve({ success: false }) } } : {}),
  };
  const origin = (): Promise<Response> => Promise.resolve(new Response("origin body", { headers: { "x-origin": "yes" } }));
  const identity: StudioAuth = auth;
  // A standalone function: inside an object literal of async methods, `this` is
  // inferred to include PromiseLike, and a sibling method stops typechecking.
  function call(method: string, url: string, headers: Record<string, string> = {}): Promise<Response> {
    const sameOrigin = new URL(url).origin;
    const request = new Request(url, {
      method,
      headers: { origin: sameOrigin, "sec-fetch-site": "same-origin", ...headers },
      redirect: "manual",
    });
    return routeStudio(request, env, origin, identity);
  }
  const f: Fixture = {
    call,
    env,
    auth,
    async admin() {
      const response = await call("POST", `${ORIGIN}/api/studio/session`, { authorization: "Bearer " + await adminToken() });
      assert.equal(response.status, 200, "an admin token earns a session through the router");
      const set = response.headers.get("set-cookie");
      assert(set, "the session route sets the admin cookie");
      return set.split(";")[0] ?? "";
    },
    async member() {
      const token = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");
      sessions.set("members/sessions/" + await uidKey(token), JSON.stringify({
        owner: "ab".repeat(32),
        email: "member@example.test",
        verified: true,
        expires: Date.now() + 10_000_000,
      }));
      return `__Host-webnetes-member=${token}`;
    },
  };
  return f;
}

// ---------- pinning ----------
interface Pinned {
  status: number;
  location?: string;
  error?: string;
  delivery?: string;
  csp?: "login" | "app";
}

async function assertPinned(response: Response, want: Pinned, label: string): Promise<void> {
  const headers = response.headers;
  const csp = headers.get("content-security-policy");
  const text = await response.text();
  const actual: Pinned = { status: response.status };
  const location = headers.get("location");
  if (location !== null) actual.location = location;
  const parsed: { error?: string } = text.startsWith("{") ? JSON.parse(text) : {};
  if (parsed.error !== undefined) actual.error = parsed.error;
  const delivery = headers.get("x-webnetes-delivery");
  if (delivery !== null) actual.delivery = delivery;
  if (csp !== null) actual.csp = csp.includes("accounts.google.com/gsi/client") ? "login" : "app";
  assert.deepStrictEqual(actual, want, label);
}

const NAVIGATE = { "sec-fetch-mode": "navigate", "sec-fetch-dest": "document" };
const refused = { status: 401, error: "invalid_session" };
const notFound = { status: 404, error: "Not found." };
const methodNotAllowed = { status: 405, error: "Method not allowed." };
const signIn = { status: 401, error: "Sign in with Nanonetes." };

Deno.test("router characterization: every gate on the studio host, the apex and a client host, pinned", async () => {
  const plain = fixture(), platform = fixture({ platform: true }), limited = fixture({ platform: true, limited: true });
  const admin = await plain.admin(), member = await platform.member(), staff = await platform.admin();
  const cases: Array<[label: string, f: Fixture, method: string, url: string, headers: Record<string, string>, want: Pinned]> = [
    // anonymous, platform off: the login page is the only door
    ["login page", plain, "GET", "/studio/login.html", {}, { status: 200, csp: "login" }],
    ["login script", plain, "GET", "/studio/js/login.js", {}, { status: 200 }],
    ["login page by POST", plain, "POST", "/studio/login.html", {}, methodNotAllowed],
    ["root, a browser", plain, "GET", "/", NAVIGATE, { status: 303, location: `${ORIGIN}/studio/login.html` }],
    ["root, a script", plain, "GET", "/", {}, refused],
    ["editor asset", plain, "GET", "/studio/js/engine.js", {}, refused],
    ["client authoring API", plain, "GET", "/api/client-page?id=alpha", {}, refused],
    ["client authoring API by POST", plain, "POST", "/api/client-page", {}, refused],
    ["canon catalogue", plain, "GET", "/studio/canon-data/index.json", {}, refused],
    // admin, platform off
    ["root", plain, "GET", "/", { ...NAVIGATE, cookie: admin }, { status: 200, csp: "app" }],
    ["projects page", plain, "GET", "/studio/projects.html", { cookie: admin }, { status: 200, csp: "app" }],
    ["editor asset", plain, "GET", "/studio/js/engine.js", { cookie: admin }, { status: 200 }],
    ["editor asset by POST", plain, "POST", "/studio/js/engine.js", { cookie: admin }, methodNotAllowed],
    // the apex and other hosts
    ["apex /studio", plain, "GET", `${APEX}/studio`, NAVIGATE, { status: 308, location: `${ORIGIN}/` }],
    ["apex /studio/x", plain, "GET", `${APEX}/studio/x`, {}, { status: 308, location: `${ORIGIN}/studio/x` }],
    ["client site", plain, "GET", `${CLIENT}/`, {}, { status: 200, delivery: "origin" }],
    ["client host: studio asset", plain, "GET", `${CLIENT}/studio/js/engine.js`, {}, notFound],
    ["client host: authoring API", plain, "GET", `${CLIENT}/api/client-page`, {}, notFound],
    ["client host: private prefix", plain, "GET", `${CLIENT}/__studio-private/index.json`, {}, notFound],
    // the public platform, anonymous
    ["member home, a browser", platform, "GET", "/member/", NAVIGATE, { status: 303, location: `${ORIGIN}/member/signin` }],
    ["member home, a script", platform, "GET", "/member/", {}, { status: 303, location: `${ORIGIN}/member/signin` }],
    ["member API", platform, "GET", "/member/api/client-projects", {}, signIn],
    ["member agent key", platform, "GET", "/member/agent-key", {}, signIn],
    ["root, a browser", platform, "GET", "/", NAVIGATE, { status: 303, location: `${ORIGIN}/member/` }],
    ["editor asset", platform, "GET", "/studio/js/engine.js", {}, refused],
    ["exchange, over the limit", limited, "POST", "/member/exchange", { "cf-connecting-ip": "203.0.113.9" }, { status: 429 }],
    // member
    ["member home", platform, "GET", "/member/", { ...NAVIGATE, cookie: member }, { status: 200, csp: "app" }],
    ["member home by POST", platform, "POST", "/member/", { cookie: member }, methodNotAllowed],
    ["member recovery key", platform, "GET", "/member/recovery", { cookie: member }, { status: 200 }],
    ["member agent key by GET", platform, "GET", "/member/agent-key", { cookie: member }, { status: 405, error: "POST or DELETE required." }],
    ["editor asset", platform, "GET", "/studio/js/engine.js", { cookie: member }, { status: 200 }],
    ["admin authoring API", platform, "GET", "/api/client-page?id=alpha", { cookie: member }, refused],
    ["unknown under member", platform, "GET", "/member/nope", { cookie: member }, notFound],
    // admin, platform on
    ["root", platform, "GET", "/", { ...NAVIGATE, cookie: staff }, { status: 200, csp: "app" }],
    ["editor asset", platform, "GET", "/studio/js/engine.js", { cookie: staff }, { status: 200 }],
  ];
  for (const [label, f, method, path, headers, want] of cases) {
    const url = path.startsWith("https://") ? path : `${ORIGIN}${path}`;
    await assertPinned(await f.call(method, url, headers), want, `${label}: ${method} ${path}`);
  }
});

Deno.test("router: the studio host denies by default - an unknown path is refused before it is admitted to exist", async () => {
  const f = fixture();
  await assertPinned(await f.call("GET", `${ORIGIN}/nope`), refused, "anonymous");
  await assertPinned(await f.call("GET", `${ORIGIN}/nope`, { cookie: await f.admin() }), notFound, "admin");
});

Deno.test("router: the private prefix is refused for everyone, an admin included", async () => {
  const f = fixture();
  const paths = ["/__studio-private/index.json", "/__studio-private/client-library/index.json", "/__studio-private/"];
  for (const path of paths) {
    await assertPinned(await f.call("GET", `${ORIGIN}${path}`), notFound, `anonymous ${path}`);
    await assertPinned(await f.call("GET", `${ORIGIN}${path}`, { cookie: await f.admin() }), notFound, `admin ${path}`);
  }
});

Deno.test("router: a member reads the editor's assets but never the admin authoring API", async () => {
  const f = fixture({ platform: true });
  const cookie = await f.member();
  await assertPinned(await f.call("GET", `${ORIGIN}/studio/js/state.js`), refused, "anonymous");
  for (const method of ["GET", "POST", "PUT", "DELETE"]) {
    await assertPinned(await f.call(method, `${ORIGIN}/api/client-page`, { cookie }), refused, `member ${method}`);
  }
  await assertPinned(await f.call("DELETE", `${ORIGIN}/api/client-projects`, { cookie }), refused, "member DELETE projects");
});

Deno.test("router: a host that is neither the studio, the apex nor a client is refused", async () => {
  const f = fixture();
  await assertPinned(await f.call("GET", "https://example.com/"), notFound, "stranger");
  await assertPinned(await f.call("GET", "https://example.com/", { cookie: await f.admin() }), notFound, "stranger with an admin cookie");
});

Deno.test("router: a session earned for one identity does not open another's door", async () => {
  const f = fixture({ platform: true });
  const member = await f.member();
  await assertPinned(await f.call("GET", `${ORIGIN}/api/client-page?id=alpha`, { cookie: member }), refused, "a member at the admin API");
  await assertPinned(await f.call("GET", `${ORIGIN}/member/`, { ...NAVIGATE, cookie: await f.admin() }), { status: 303, location: `${ORIGIN}/member/signin` }, "an admin at the member home");
});

// ---------- gates.ts on its own ----------
// A route's gate is data. These hold the dispatcher to its four promises: the
// gate comes before the method, a stranger never reaches a handler, an unmatched
// path meets the table's default gate, and a route out of deployment is not there.

function probe(options: { gate: Gate; methods?: readonly string[]; exists?: boolean; defaultGate: Gate }) {
  const f = fixture({ platform: true });
  let handled = 0;
  const exists = options.exists;
  const routes: Route<Env>[] = [{
    gate: options.gate,
    match: (path: string) => path === "/probe",
    handle: () => {
      handled++;
      return Promise.resolve(new Response("handled"));
    },
    ...(options.methods ? { methods: options.methods } : {}),
    ...(exists === undefined ? {} : { when: () => exists }),
  }];
  const send = (method: string, path: string, cookie = "") =>
    dispatch(
      routes,
      new Request(`${ORIGIN}${path}`, { method, headers: { origin: ORIGIN, "sec-fetch-site": "same-origin", ...(cookie ? { cookie } : {}) } }),
      new URL(`${ORIGIN}${path}`),
      f.env,
      f.auth,
      { defaultGate: options.defaultGate, failure: (e: unknown) => new Response(String(e), { status: 500 }) },
    );
  return { f, send, handled: () => handled };
}

Deno.test("gates: every gate that is not public refuses a stranger, each in its own voice", async () => {
  const f = fixture({ platform: true });
  const req = new Request(`${ORIGIN}/member/x`, { headers: { origin: ORIGIN, "sec-fetch-site": "same-origin" } });
  const url = new URL(`${ORIGIN}/member/x`);
  assert.strictEqual(await admit("public", req, url, f.env, f.auth), null, "public admits everyone as no one");
  const admin = await admit("admin", req, url, f.env, f.auth);
  assert(admin instanceof Response && admin.status === 401, "admin: a stranger is refused");
  const member = await admit("member", req, url, f.env, f.auth);
  assert(member instanceof Response && member.status === 401, "member: a stranger is refused");
  const either = await admit("member-or-admin", req, url, f.env, f.auth);
  assert(either instanceof Response && either.status === 401, "member-or-admin: a stranger is refused");
});

Deno.test("gates: a gated route's handler never runs for a stranger", async () => {
  const admin = probe({ gate: "admin", defaultGate: "public" });
  const refusedAdmin = await admin.send("GET", "/probe");
  assert.strictEqual(refusedAdmin.status, 401);
  assert.strictEqual(admin.handled(), 0, "the admin handler did not run");
  assert.strictEqual((await admin.send("GET", "/probe", await admin.f.admin())).status, 200);
  assert.strictEqual(admin.handled(), 1);
  const member = probe({ gate: "member", defaultGate: "public" });
  const refusedMember = await member.send("GET", "/probe");
  assert.strictEqual(refusedMember.status, 401);
  assert.strictEqual(member.handled(), 0, "the member handler did not run");
  assert.strictEqual((await member.send("GET", "/probe", await member.f.member())).status, 200);
  assert.strictEqual(member.handled(), 1);
});

Deno.test("gates: the gate comes before the method", async () => {
  const p = probe({ gate: "admin", methods: READ_ONLY, defaultGate: "public" });
  const stranger = await p.send("POST", "/probe");
  assert.strictEqual(stranger.status, 401, "a stranger is refused for who they are, not for their method");
  const admin = await p.send("POST", "/probe", await p.f.admin());
  assert.strictEqual(admin.status, 405, "an admin is refused for the method");
  assert.strictEqual((await admin.text()).includes("Method not allowed."), true);
  assert.strictEqual(p.handled(), 0);
});

Deno.test("gates: a path no route owns meets the table's default gate", async () => {
  const p = probe({ gate: "admin", defaultGate: "admin" });
  assert.strictEqual((await p.send("GET", "/elsewhere")).status, 401, "a stranger is refused before being told the path is absent");
  const admin = await p.send("GET", "/elsewhere", await p.f.admin());
  assert.strictEqual(admin.status, 404, "an admin is told the path is absent");
});

Deno.test("gates: a route that does not exist in this deployment is not there", async () => {
  const absent = probe({ gate: "public", exists: false, defaultGate: "admin" });
  assert.strictEqual((await absent.send("GET", "/probe")).status, 401, "the skipped route leaves the default gate to answer");
  assert.strictEqual(absent.handled(), 0);
  const present = probe({ gate: "public", exists: true, defaultGate: "admin" });
  assert.strictEqual((await present.send("GET", "/probe")).status, 200);
  assert.strictEqual(present.handled(), 1);
});

Deno.test("gates: a member route reached without a member fails loud instead of serving", async () => {
  const f = fixture({ platform: true });
  const req = new Request(`${ORIGIN}/member/x`);
  const context = (identity: RouteContext["identity"]): RouteContext => ({ req, url: new URL(req.url), path: "/member/x", env: f.env, auth: f.auth, identity });
  // Identity is read the way the router reads it: from the session cookie each gate accepts.
  const carrying = (cookie: string) => new Request(`${ORIGIN}/member/x`, { headers: { origin: ORIGIN, "sec-fetch-site": "same-origin", cookie } });
  const admin = await f.auth.requireStudioAdmin(carrying(await f.admin()), f.env);
  assert(!(admin instanceof Response), "the fixture admin session yields an admin");
  assert.throws(() => memberOf(context(admin)), Error, "gated by member but was reached without one");
  assert.throws(() => memberOf(context(null)), Error, "a public nobody is not a member either");
  const who = await member(carrying(await f.member()), f.env);
  assert(who, "the fixture member session yields a member");
  assert.strictEqual(memberOf(context(who)), who, "a member route reached with its member serves it");
});
