import assert from "node:assert/strict";
import { createStudioAuth, type StudioSessionEnv } from "./auth.ts";

const ORIGIN = "https://studio.nanonetes.com";
const ENDPOINT = "/api/studio/session";
const KEYS = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const TEST_TIME = 1_800_000_000;
const bytes = new TextEncoder();
const encode = (v: Uint8Array) => btoa(String.fromCharCode(...v)).replaceAll("=", "").replaceAll("+", "-").replaceAll("/", "_");
const part = (v: unknown) => encode(bytes.encode(JSON.stringify(v)));
const claims = { aud: "nanonetes", iss: "https://securetoken.google.com/nanonetes", sub: "admin-with-no-email", auth_time: TEST_TIME - 60, iat: TEST_TIME, exp: TEST_TIME + 3600, admin: true };
async function signer(kid: string) {
  const pair = await crypto.subtle.generateKey({name: "RSASSA-PKCS1-v1_5", hash:"SHA-256", modulusLength:2048, publicExponent:new Uint8Array([1,0,1])}, true, ["sign","verify"]);
  return {
    key: { ...await crypto.subtle.exportKey("jwk", pair.publicKey), kid, use: "sig" },
    async jwt(overrides: Record<string,unknown> = {}, header: Record<string,unknown> = {}) {
      const input = `${part({alg:"RS256",kid,...header})}.${part({...claims,...overrides})}`;
      return input + "." + encode(new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5",pair.privateKey,bytes.encode(input))));
    },
  };
}
const [first, next] = await Promise.all([signer("first"),signer("next")]);
function fixture() {
  const records = new Map<string,string>();
  const keys = {published:[first.key], loads:0, maxAge:300, age:0, fail:false};
  const time = {now:TEST_TIME};
  const auth = createStudioAuth({now:()=>time.now, fetchImpl: (url, init) => {
    assert.equal(String(url),KEYS);
    assert.equal(init?.redirect,"manual");
    keys.loads++;
    return Promise.resolve(Response.json({ keys: keys.published }, { status: keys.fail ? 503 : 200, headers:{"cache-control":`public, max-age=${keys.maxAge}`,age:String(keys.age)} }));
  }});
  const env: StudioSessionEnv = {STUDIO_SITES:{
    get:(k)=>Promise.resolve(records.get(k)??null),
    put:(k,v,{expirationTtl})=>{ assert.ok(expirationTtl>0 && expirationTtl<=900); records.set(k,v); return Promise.resolve(); },
    delete:(k)=>{ records.delete(k); return Promise.resolve(); },
  }};
  function req(method: string, headers: Record<string,string> = {}, path=ENDPOINT) {return new Request(ORIGIN+path,{method, headers:{origin:ORIGIN,...headers}});}
  async function route(r:Request) { const out=await auth.handleStudioSession(r,env); assert.ok(out); return out; }
  function post(jwt:string, h:Record<string,string>={}) {return route(req("POST",{authorization:"Bearer "+jwt,...h}));}
  async function login(jwt?:string) {const r=await post(jwt??await first.jwt()); assert.equal(r.status,200); const set=r.headers.get("set-cookie"); assert.ok(set); return {r,set,cookie:set.split(";")[0]!};}
  return {auth,env,req,route,post,login,records,keys,time};
}

Deno.test("a signed, fresh Firebase admin without email gets only an opaque, host-only 15-minute session; sign-out revokes a copied cookie",async()=>{
  const f=fixture(), token=await first.jwt();
  const {r,set,cookie}=await f.login(token);
  assert.match(set,/^__Host-[A-Za-z0-9-]+=[A-Za-z0-9_-]+;/);
  for(const flag of ["HttpOnly","Secure","SameSite=Strict","Path=/","Max-Age=900"]) assert.ok(set.split("; ").includes(flag));
  assert.doesNotMatch(set,/domain=/i);
  assert.equal(r.headers.get("cache-control"),"no-store");
  const admin={uid:claims.sub,expiresAt:TEST_TIME+900};
  assert.deepEqual(await r.json(),admin);
  assert.deepEqual(await (await f.route(f.req("GET",{cookie}))).json(),admin);
  assert.deepEqual(await f.auth.requireStudioAdmin(f.req("POST",{cookie},"/api/protected"),f.env),admin);
  assert.equal(f.records.size,1);
  const saved=JSON.stringify([...f.records]);
  assert.ok(!saved.includes(cookie.split("=")[1]!)); assert.ok(!saved.includes(token)); assert.ok(!set.includes(token));
  const logout=await f.route(f.req("DELETE",{cookie}));
  assert.equal(logout.status,204); assert.match(logout.headers.get("set-cookie")!,/Max-Age=0/);
  assert.equal((await f.route(f.req("GET",{cookie}))).status,401);
});

Deno.test("signature, strict issuer/audience, NumericDates, freshness and subject are mandatory; no email or nested claim is authority",async()=>{
  const f=fixture();
  const cases: [Record<string,unknown>,number][] = [
    [{iss:"securetoken.google.com/nanonetes"},401],[{iss:"https://securetoken.google.com/elsewhere"},401],
    [{aud:["nanonetes"]},401],[{aud:"elsewhere"},401],[{exp:TEST_TIME},401],[{exp:"9999999999"},401],[{exp:undefined},401],
    [{iat:TEST_TIME+1},401],[{iat:1.25},401],[{iat:undefined},401],[{nbf:TEST_TIME+1},401],
    [{auth_time:undefined},401],[{auth_time:TEST_TIME+1},401],[{auth_time:TEST_TIME-301},401],
    [{sub:""},401],[{sub:"  "},401],[{sub:"x".repeat(129)},401],[{sub:42},401],
    [{admin:"true"},403],[{admin:1},403],[{admin:false,email:"owner@example.test",email_verified:true},403],
    [{admin:undefined,firebase:{admin:true}},403],[{firebase:{tenant:"another-tenant"}},401],
  ];
  for(const [change,status] of cases){const r=await f.post(await first.jwt(change)); assert.equal(r.status,status,JSON.stringify(change)); assert.equal(r.headers.has("set-cookie"),false);}
  for(const h of [{alg:"none"},{alg:"HS256"},{kid:"constructor"},{jku:"https://example.test/keys"},{crit:["unknown"]}]) assert.equal((await f.post(await first.jwt({},h))).status,401);
  assert.equal((await f.post(await next.jwt({},{kid:"first"}))).status,401);
  for(const malformed of ["a.b.c","not-jwt","e30.e30.===", "a".repeat(16385)]) assert.equal((await f.post(malformed)).status,401);
  assert.equal(f.records.size,0);
});

Deno.test("public keys rotate on a new kid and when Google's cache max-age minus Age expires; stale trust is never used on failure",async()=>{
  const f=fixture(); f.keys.age=290;
  const a=await first.jwt(), b=await next.jwt();
  await f.login(a); await f.login(a); assert.equal(f.keys.loads,1);
  f.keys.published=[first.key,next.key]; await f.login(b); assert.equal(f.keys.loads,2);
  f.time.now+=10; f.keys.published=[next.key];
  assert.equal((await f.post(a)).status,401); assert.equal(f.keys.loads,3);
  f.time.now+=10; f.keys.fail=true;
  const unavailable=await f.post(b); assert.equal(unavailable.status,503); assert.equal(unavailable.headers.has("set-cookie"),false);
});

Deno.test("mutations including login/logout require exact HTTPS Origin and cannot be made from a sibling site, sandbox, or navigational form without origin",async()=>{
  const f=fixture(), jwt=await first.jwt(), {cookie}=await f.login(jwt);
  for(const origin of ["null","https://elsewhere.test","https://preview.nanonetes.com",ORIGIN+":8443"]){
    assert.equal((await f.post(jwt,{origin})).status,403);
    assert.equal((await f.route(f.req("DELETE",{origin,cookie}))).status,403);
    for(const method of ["POST","PUT","PATCH","DELETE"]){const g=await f.auth.requireStudioAdmin(f.req(method,{origin,cookie},"/api/save"),f.env); assert.ok(g instanceof Response); assert.equal(g.status,403);}
  }
  for(const site of ["same-site","cross-site","none"]) assert.equal((await f.post(jwt,{"sec-fetch-site":site})).status,403);
  const noOrigin=new Request(ORIGIN+ENDPOINT,{method:"POST",headers:{Authorization:"Bearer "+jwt}});
  assert.equal((await f.route(noOrigin)).status,403);
  assert.equal((await f.route(new Request("http://studio.nanonetes.com"+ENDPOINT,{headers:{cookie}}))).status,403);
  assert.equal((await f.route(new Request("https://preview.nanonetes.com"+ENDPOINT,{headers:{cookie}}))).status,401);
  assert.equal((await f.route(f.req("GET",{cookie}))).status,200);
});

Deno.test("expiry is enforced at the edge without sliding even if the store retains expired records; fresh login rotates the previous session",async()=>{
  const f=fixture(); const a=await f.login(); const b=await f.post(await first.jwt({exp:TEST_TIME+20}),{cookie:a.cookie});
  assert.equal(b.status,200); assert.deepEqual(await b.json(),{uid:claims.sub,expiresAt:TEST_TIME+20});
  const cookie=b.headers.get("set-cookie")!.split(";")[0]!;
  assert.notEqual(cookie,a.cookie); assert.equal((await f.route(f.req("GET",{cookie:a.cookie}))).status,401);
  assert.equal((await f.route(f.req("GET",{cookie:cookie+"; "+cookie}))).status,401);
  f.time.now+=19; const active=await f.route(f.req("GET",{cookie})); assert.equal(active.status,200); assert.equal(active.headers.has("set-cookie"),false);
  f.time.now++; assert.equal((await f.route(f.req("GET",{cookie}))).status,401);
});

Deno.test("session route fails closed with unavailable store; does not accept bearer URLs, GET login, legacy cookies, registration or test identities",async()=>{
  const f=fixture(); assert.equal(await f.auth.handleStudioSession(f.req("GET",{},"/api/other"),f.env),null);
  const token=await first.jwt();
  assert.equal((await f.route(f.req("GET",{authorization:"Bearer "+token}))).status,401);
  assert.equal((await f.route(f.req("GET",{},ENDPOINT+"?token=fixture"))).status,400);
  assert.equal((await f.route(f.req("GET",{cookie:"nn_session=fixture","x-admin":"true"}))).status,401);
  assert.equal((await f.route(f.req("PUT"))).status,405);
  const {cookie}=await f.login(); const fail=()=>Promise.reject(new Error("test private store failure"));
  const env:StudioSessionEnv={STUDIO_SITES:{get:fail,put:fail,delete:fail}};
  for(const r of [f.req("GET",{cookie}), f.req("POST",{authorization:"Bearer "+token}), f.req("DELETE",{cookie})]) {
    const out=await f.auth.handleStudioSession(r,env); assert.equal(out?.status,503); assert.deepEqual(await out!.json(),{error:"auth_unavailable"}); assert.equal(out?.headers.has("set-cookie"),false);
  }
});

