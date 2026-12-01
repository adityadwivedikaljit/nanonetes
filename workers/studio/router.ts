// This Worker owns Studio, not the existing Pages deployment. Only an explicit
// publication pointer may replace a public client's response; everything else
// on an installed client route falls through to the original origin.
import * as studioAuth from "../edge/studio-production/auth.ts";
import {
  createStudioAuth,
  type StudioSessionEnv,
} from "../edge/studio-production/auth.ts";
import {
  handleClientAuthoring,
  isClientAuthoringPath,
  readPublishedClient,
  type StudioBaselineBucket,
  type StudioStateBucket,
  type StudioStorage,
} from "../edge/studio-production/client-store.ts";

import approved from "./publish-targets.json" with { type: "json" };
import {member,memberLogin,memberWebsite,workspaceAPI,memberPreview,recoveryKey} from '../platform/members.ts';
import {publicPlatform} from '../platform/public.ts';
import {manageKey} from '../platform/agents.ts';
import {domains,customTarget,domainProof,type DomainEnv} from '../platform/domains.ts';
import {fail as platformFailure,type ExpiringStore} from '../platform/storage.ts';
export const STUDIO_HOST = "studio.nanonetes.com";

/** The identity checks a request is gated by. The router takes them as an input. */
export type StudioAuth = Pick<ReturnType<typeof createStudioAuth>, "requireStudioAdmin" | "handleStudioSession" | "verifyPlatformIdentity">;

/** Production identity: Firebase tokens verified against Google's signing keys. */
const productionAuth: StudioAuth = {
  requireStudioAdmin: studioAuth.requireStudioAdmin,
  handleStudioSession: studioAuth.handleStudioSession,
  verifyPlatformIdentity: studioAuth.verifyPlatformIdentity,
};
const APEX = "nanonetes.com";
const PRIVATE = "/__studio-private/client-library/";
const passive = /^[a-f0-9]{64}\.(?:png|jpe?g|gif|svg|avif|webp|ico|mp4|webm|woff2?|ttf|otf)$/;
const publicLogin = new Set([
  "/studio/login.html",
  "/studio/login.css",
  "/studio/js/login.js",
  "/assets/brand/firebase-config.js",
]);
const editorAssets = new Set([
  "/studio/projects.css",
  "/studio/client-edit.css",
  "/studio/canon-library.css",
  "/studio/canon-inspector.css",
  ...[
    "engine",
    "state",
    "client-api",
    "client-release",
    "projects",
    "session",
    "canon-library",
    "canon-inspector",
    "client-edit-runtime",
    "client-edit-source",
    "client-edit-preview",
    "client-edit",
    "private-preview",
    "private-visitor",
  ].map((name) => "/studio/js/" + name + ".js"),
]);
export interface AssetBinding {
  fetch(request: Request): Promise<Response>;
}
interface AppEnv extends StudioSessionEnv,DomainEnv {
  ASSETS: AssetBinding;
  state: StudioStateBucket;
  publicPlatformEnabled?:boolean;
  PUBLIC_LIMIT?:{limit(o:{key:string}):Promise<{success:boolean}>};
  memberPublishing?:boolean;
  expiring?:ExpiringStore;
}
const error = (status: number, message: string) =>
  Response.json({ error: message }, {
    status,
    headers: {
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
    },
  });
const noRoute = () => error(404, "Not found.");
const read = (r: Request) => r.method === "GET" || r.method === "HEAD";
const navigates = (r: Request) =>
  r.headers.get("sec-fetch-mode") === "navigate" ||
  ["document", "iframe"].includes(r.headers.get("sec-fetch-dest") || "");
function redirect(path: string, permanent = false) {
  return new Response(null, {
    status: permanent ? 308 : 303,
    headers: {
      location: `https://${STUDIO_HOST}${path}`,
      "cache-control": "private, no-store",
      "referrer-policy": "no-referrer",
    },
  });
}

const loginCSP =
  "default-src 'none'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' https://accounts.google.com/gsi/style 'sha256-88QphsXJQwxKP9xXR175ZSMzpaq6Swzj9u3QQ+G2Wig='; style-src-attr 'unsafe-inline'; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://identitytoolkit.googleapis.com https://accounts.google.com/gsi/; img-src 'self' data: https://*.gstatic.com; form-action 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
// srcdoc inherits the owner's CSP: allow inline scripts/styles in the child, but
// forbid it from navigating to privileged HTML. The child has an opaque origin.
const appCSP =
  "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-src about:; img-src 'self' data: blob:; font-src 'self' data: blob:; media-src 'self' data: blob:; object-src 'none'; form-action 'none'; base-uri 'self'; frame-ancestors 'none'";
function harden(response: Response, html = false, login = false) {
  const headers = new Headers(response.headers);
  headers.set("cache-control", "private, no-store");
  headers.set("referrer-policy", "no-referrer");
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-robots-tag", "noindex, nofollow, noarchive");
  headers.set("x-frame-options", "DENY");
  headers.delete("access-control-allow-origin");
  headers.delete("access-control-allow-credentials");
  if (html) {
    headers.set("content-security-policy", login ? loginCSP : appCSP);
    headers.set("cross-origin-opener-policy", login ? "same-origin-allow-popups" : "same-origin");
  }
  return new Response(response.body, { status: response.status, headers });
}
function internal(binding: AssetBinding, path: string, method = "GET") {
  // Build a new request: never forward Cookie, Authorization, Range, query, or host override to internal storage.
  return binding.fetch(
    new Request(new URL(path, "https://studio.nanonetes.com"), {
      method,
      redirect: "manual",
      headers: { "accept-encoding": "identity" },
    }),
  );
}
export function assetBucket(
  binding: AssetBinding,
  prefix: string,
  valid: (key: string) => boolean,
): StudioBaselineBucket {
  async function object(key: string, method: string) {
    if (!valid(key)) return null;
    const path = prefix + key.split("/").map(encodeURIComponent).join("/");
    let result = await internal(binding, path, method);
    if (result.status === 404) return null;
    if (result.status !== 200 && !(method === "HEAD" && result.status === 405)) {
      throw Error("Private asset unavailable");
    }
    const len = result.headers.get("content-length");
    if (
      result.status === 200 && len && /^[1-9]\d*$/.test(len) &&
      !result.headers.has("content-encoding")
    ) {
      return {
        size: Number(len),
        httpEtag: result.headers.get("etag") || '"immutable"',
        body: result.body,
      };
    }
    // The deployed Static Assets binding need not expose a Content-Length. Its
    // real bytes, not a guessed length, drive both the UTF-8 and binary limits.
    if (method === "HEAD") result = await internal(binding, path);
    if (result.status !== 200 || !result.body) throw Error("Missing private asset body");
    const reader = result.body.getReader(), chunks: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 25 * 1024 * 1024) {
          await reader.cancel();
          throw Error("Private asset exceeds release limit");
        }
        if (method !== "HEAD") chunks.push(new Uint8Array(value));
      }
    } finally {
      reader.releaseLock();
    }
    return {
      size,
      httpEtag: result.headers.get("etag") || '"immutable"',
      body: method === "HEAD" ? null : new Blob(chunks).stream(),
    };
  }
  return {
    get: async (k) => {
      const x = await object(k, "GET");
      return x && { ...x, body: x.body ?? new Blob([]).stream() };
    },
    head: async (k) => {
      const x = await object(k, "HEAD");
      return x && { size: x.size, httpEtag: x.httpEtag };
    },
  };
}
const baseKey = (k: string) =>
  k === "index.json" ||
  (k.startsWith("sites/") && k.length < 1700 &&
    // A site key is a path: control characters in it are refused on purpose.
    // deno-lint-ignore no-control-regex
    k.split("/").every((s) => s && !s.startsWith(".") && !/[\\:%?#\u0000-\u001f]/.test(s)));
async function meta(binding: AssetBinding, name: string) {
  const r = await internal(binding, PRIVATE + name);
  if (r.status !== 200 || Number(r.headers.get("content-length")) > 4 * 1024 * 1024) {
    throw Error("Invalid release manifest");
  }
  return await r.json();
}
interface Maps {
  hosts: Map<string, string>;
  mounts: Map<string, string>;
  baselineVersion: string;
}
function routeMaps(raw: unknown, kind: "hosts" | "mounts") {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error("Invalid release map");
  return new Map(
    Object.entries(raw).map(([k, id]) => {
      const valid = kind === "hosts"
        ? /^[a-z0-9]+(?:-[a-z0-9]+)*\.nanonetes\.com$/.test(k) && k !== STUDIO_HOST
        : /^\/(?:clients|therapists)\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(k);
      if (!valid || typeof id !== "string" || !/^[a-z0-9][a-z0-9_-]{0,79}$/.test(id)) {
        throw Error("Invalid release mapping");
      }
      return [k, id] as const;
    }),
  );
}
// Asset bindings are immutable per Worker version. Cache parsed data only, never
// an in-flight promise, request, auth result, user draft or publication pointer.
const registry = new WeakMap<AssetBinding, Maps>();
async function storage(env: AppEnv): Promise<StudioStorage> {
  let maps = registry.get(env.ASSETS);
  if (!maps) {
    const [h, p, i] = await Promise.all([
      meta(env.ASSETS, "hosts.json"),
      meta(env.ASSETS, "paths.json"),
      meta(env.ASSETS, "index.json"),
    ]);
    if (
      !i || typeof i !== "object" || !("baselineVersion" in i) ||
      typeof i.baselineVersion !== "string" || !/^[a-f0-9]{64}$/.test(i.baselineVersion)
    ) throw Error("Unversioned client snapshot");
    if (approved.baselineVersion !== i.baselineVersion) {
      throw Error("Live mapping and source baseline differ");
    }
    const verified = (raw: unknown, grants: Record<string, string>, kind: "hosts" | "mounts") =>
      new Map(
        [...routeMaps(raw, kind)].filter(([key, id]) =>
          Object.hasOwn(grants, key) && grants[key] === id
        ),
      );
    maps = {
      hosts: verified(h, approved.hosts, "hosts"),
      mounts: verified(p, approved.mounts, "mounts"),
      baselineVersion: i.baselineVersion,
    };
    registry.set(env.ASSETS, maps);
  }
  return {
    ...maps,
    state: env.state,
    baseline: assetBucket(env.ASSETS, PRIVATE, baseKey),
    canon: assetBucket(env.ASSETS, "/studio/canon-data/assets/", (k) => passive.test(k)),
  };
}
// No source data or credentials leave this read-only release check.
export async function checkReleaseBindings(env: AppEnv) {
  let phase = "route-map";
  try {
    const s = await storage(env);
    phase = "asset-metadata";
    const meta = await s.baseline.head("index.json");
    if (!meta?.size || !s.hosts.size) throw Error("Empty release metadata");
    phase = "private-read";
    const sample = await s.baseline.get("index.json");
    if (!sample || sample.size !== meta.size) throw Error("Asset size mismatch");
    await sample.body.cancel();
    phase = "state";
    await s.state.head("v1/created.json");
    return new Response(null, {
      status: 204,
      headers: { "cache-control": "no-store", "x-webnetes-bindings": "ready" },
    });
  } catch (e) {
    console.error(
      "studio-release-binding",
      phase,
      e instanceof Error ? e.message.slice(0, 180) : "unavailable",
    );
    return error(503, "Release binding unavailable: " + phase);
  }
}
async function staticFile(req: Request, env: AppEnv, path: string, html = false, login = false, memberScope = false) {
  const r = await internal(env.ASSETS, path, req.method);
  if (r.status !== 200) return noRoute();
  if (!html || login || req.method === "HEAD") return harden(r, html, login);
  if (Number(r.headers.get("content-length")) > 256 * 1024) {
    throw Error("Unexpected Studio shell size");
  }
  const content = (await r.text()).replace(
    "</head>",
    (memberScope?'<meta name="studio-scope" content="member"><script src="/member/recovery.js"></script>':'')+(env.publicPlatformEnabled&&path==='/studio/client-edit.html'?'<script defer src="/studio/js/insert-instrument.js"></script>':'')+'<meta name="studio-mode" content="production"><script type="module" src="/studio/js/session.js"></script></head>',
  );
  return harden(
    new Response(content, { headers: { "content-type": "text/html; charset=utf-8" } }),
    true,
  );
}
function isCatalog(path: string) {
  return path === "/studio/canon-data/index.json" || path === "/studio/canon-data/notices.json" ||
    /^\/studio\/canon-data\/packs\/[a-f0-9]{64}\.json$/.test(path) ||
    (path.startsWith("/studio/canon-data/assets/") &&
      passive.test(path.slice("/studio/canon-data/assets/".length)));
}
export async function routeStudio(
  req: Request,
  env: AppEnv,
  originFetch: (r: Request) => Promise<Response> = fetch,
  auth: StudioAuth = productionAuth,
): Promise<Response> {
  const u = new URL(req.url), path = u.pathname;
  if (u.protocol !== "https:" || u.port || u.username || u.password) return noRoute();
  if(env.publicPlatformEnabled){try{
    if(env.PUBLIC_LIMIT&&(path==='/platform/mcp'||path.startsWith('/platform/api/invitations/')||path==='/member/exchange')){const ip=req.headers.get('cf-connecting-ip')||'unknown';const budget=await env.PUBLIC_LIMIT.limit({key:(path==='/platform/mcp'?'agent:':'public:')+ip});if(!budget.success)return new Response('Too many requests; retry in one minute.',{status:429,headers:{'retry-after':'60','cache-control':'no-store'}});}
    if(env.expiring){const pub=await publicPlatform(req,env,env.expiring);if(pub)return pub;}
    if(u.origin!==`https://${STUDIO_HOST}`){const own=await memberWebsite(req,env);if(own)return own;
      if(!u.hostname.endsWith('.nanonetes.com')&&u.hostname!==APEX){const proof=await domainProof(req,env);if(proof)return proof;const linked=await customTarget(u.hostname,env);if(linked)return await memberWebsite(req,env,linked)??noRoute();}}
    if(u.hostname===STUDIO_HOST){const login=await memberLogin(req,env,auth.verifyPlatformIdentity);if(login)return login;
      if(path.startsWith('/member/')||path==='/member'){
        const who=await member(req,env);if(!who)return read(req)&&(navigates(req)||path==='/member/'||path==='/member')?redirect('/member/signin'+(u.searchParams.get('brand')==='www'?'?brand=www':'')):error(401,'Sign in with Nanonetes.');
        const canon=assetBucket(env.ASSETS,'/studio/canon-data/assets/',k=>passive.test(k));
        if(path.startsWith('/member/api/client-'))return workspaceAPI(req,env,who,canon);
        if(path==='/member/recovery'&&req.method==='GET')return recoveryKey(env,who);
        if(path==='/member/recovery.js'&&read(req))return staticFile(req,env,'/platform/recovery.js');
        if(path==='/member/agent-key')return manageKey(req,env,who);
        if(path==='/member/domains'||path==='/member/domains/verify'||path==='/member/domains/confirm')return domains(req,env,who);
        if(!read(req))return error(405,'Method not allowed.');
        if(path==='/member/'||path==='/member')return staticFile(req,env,'/platform/member.html',true,false,true);
        if(path==='/member/editor')return staticFile(req,env,'/studio/client-edit.html',true,false,true);
        if(path==='/member/site.css'||path==='/member/workspace.js'||path==='/member/instruments.json')return staticFile(req,env,path==='/member/instruments.json'?'/platform/data/instruments.json':path.replace('/member/','/platform/'));
        if(path.startsWith('/member/preview/')){if(navigates(req)&&(/\.html?$|\/$/.test(path)))return staticFile(req,env,'/studio/private-visitor.html',true,false,true);return await memberPreview(req,env,who,canon)??noRoute();}return noRoute();
      }
      if(read(req)&&(editorAssets.has(path)||isCatalog(path))&&await member(req,env))return staticFile(req,env,path);
      if(path==='/'&&read(req)&&(navigates(req)||req.headers.get('accept')?.includes('text/html'))){const staff=await auth.requireStudioAdmin(req,env);if(staff instanceof Response)return redirect('/member/');}
    }
  }catch(e){return platformFailure(e);}}
  if (
    [APEX, "www." + APEX].includes(u.hostname) &&
    (path === "/studio" || path.startsWith("/studio/"))
  ) {
    if (!read(req)) return error(405, "Use the Studio origin.");
    return redirect(
      (["/studio", "/studio/", "/studio/index.html"].includes(path) ? "/" : path) + u.search,
      true,
    );
  }
  if (u.hostname !== STUDIO_HOST) {
    // No second Studio origin, including preview and workers.dev aliases.
    if (u.hostname !== APEX && !/^[a-z0-9]+(?:-[a-z0-9]+)*\.nanonetes\.com$/.test(u.hostname)) {
      return noRoute();
    }
    if (
      path.startsWith("/__studio-private") || path.startsWith("/studio/") ||
      path.startsWith("/api/client-")
    ) return noRoute();
    if (read(req)) {
      try {
        const s = await storage(env);
        const published = await readPublishedClient(req, s);
        if (published && published.status < 500) {
          const headers = new Headers(published.headers);
          headers.set("x-webnetes-delivery", "published");
          return new Response(published.body, { status: published.status, headers });
        }
        if (published) console.error("studio-publication: origin fallback after storage error");
      } catch {
        console.error("studio-publication: origin fallback after binding error");
      }
    }
    // Installed only on known legacy mounts and client hostnames. Never send an
    // unknown preview host to fetch(), and never serve the private ASSETS as fallback.
    const origin = await originFetch(req);
    const headers = new Headers(origin.headers);
    headers.set("x-webnetes-delivery", "origin");
    return new Response(origin.body, {
      status: origin.status,
      statusText: origin.statusText,
      headers,
    });
  }
  try {
    if (
      path.startsWith("/__studio-private") || /%(?:2f|5c|00)/i.test(path) || path.includes("\\")
    ) return noRoute();
    if (publicLogin.has(path)) {
      if (!read(req)) return error(405, "Method not allowed.");
      return staticFile(req, env, path, path.endsWith(".html"), true);
    }
    if(env.publicPlatformEnabled && read(req) && (path==='/studio/js/insert-instrument.js'||path==='/studio/instruments.json')){
      const m=await member(req,env);if(!m&&(await auth.requireStudioAdmin(req,env)) instanceof Response)return error(401,'Sign in first.');
      return staticFile(req,env,path.endsWith('.js')?'/platform/insert.js':'/platform/data/instruments.json');
    }
    const session = await auth.handleStudioSession(req, env);
    if (session) return session;
    const admin = await auth.requireStudioAdmin(req, env);
    if (admin instanceof Response) {
      if (
        read(req) && admin.status === 401 &&
        (navigates(req) ||
          ((path === "/" || path === "/studio/") &&
            req.headers.get("accept")?.includes("text/html")))
      ) return redirect("/studio/login.html");
      return harden(admin);
    }
    if (isClientAuthoringPath(path)) {
      const s = await storage(env);
      if (read(req) && navigates(req) && path.startsWith("/client-sites/")) {
        const seg = path.slice("/client-sites/".length).split("/"),
          id = seg.shift() || "",
          page = seg.join("/");
        if (!page || /\.html?$/i.test(page)) {
          // Validate the page against the same private directory before exposing a viewer.
          const target = new URL("/api/client-page", u);
          target.searchParams.set("id", id);
          if (page) target.searchParams.set("page", decodeURIComponent(page));
          const known = await handleClientAuthoring(new Request(target), s);
          if (!known?.ok) return known ?? noRoute();
          await known.body?.cancel();
          return staticFile(req, env, "/studio/private-visitor.html", true);
        }
      }
      return await handleClientAuthoring(req, s) ?? noRoute();
    }
    if (!read(req)) return error(405, "Method not allowed.");
    if (
      path === "/" || path === "/studio/" || path === "/studio" || path === "/studio/index.html" ||
      path === "/studio/projects.html"
    ) return staticFile(req, env, "/studio/projects.html", true);
    if (path === "/studio/editor") return redirect("/?new=1");
    if (path === "/studio/client-edit" || path === "/studio/client-edit.html") {
      return staticFile(req, env, "/studio/client-edit.html", true);
    }
    if (path === "/api/citizens" || path === "/api/templates") {
      return staticFile(req, env, "/assets/studio/" + path.slice(5) + ".json");
    }
    if (editorAssets.has(path) || isCatalog(path)) return staticFile(req, env, path);
    return noRoute();
  } catch {
    console.error("studio: request could not be completed");
    return error(
      503,
      "Studio could not confirm this request. Check the saved revision before retrying.",
    );
  }
}
