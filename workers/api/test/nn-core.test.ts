// nn-core framework tests — run with: deno test workers/api/test/
// The router is a pure function (Request → Response): no server, no mocks
// of our own code, no dependencies. Every failure mode must produce the
// EXACT contract shape {error:{code,message}}.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Router, withJsonBody, validate, string, integer, email, enumOf, object, required, optional, arrayOf } from "../../nn-core/index.ts";
import type { Issues } from "../../nn-core/validate.ts";

const base = () => new Router().use(withJsonBody({ limit: 1024 }));
const call = (router: Router, method: string, path: string, body?: unknown, headers: Record<string, string> = {}) =>
  router.handle(new Request(`https://api.nanonetes.com${path}`, {
    method,
    headers: body !== undefined ? { "content-type": "application/json", ...headers } : headers,
    body: body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  } as RequestInit), {}, undefined); // cast: exactOptionalPropertyTypes — an undefined body is dropped identically by Request

test("route matches exact method + path", async () => {
  const r = base();
  r.get("/api/ping", () => Response.json({ pong: true }));
  const res = await call(r, "GET", "/api/ping");
  assert.equal(res.status, 200);
  assert.equal((await res.json()).pong, true);
});

test("path params extracted and decoded; trailing slash tolerated", async () => {
  const r = base();
  r.get("/api/results/:id", (ctx) => Response.json({ id: ctx.params.id }));
  const res = await call(r, "GET", "/api/results/abc%2F123/");
  assert.equal((await res.json()).id, "abc/123");
});

test("404 miss → exact error shape", async () => {
  const res = await call(base(), "GET", "/api/nope");
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.deepEqual(Object.keys(body), ["error"]);
  assert.deepEqual(Object.keys(body.error).sort(), ["code", "message"]);
  assert.equal(body.error.code, "not_found");
});

test("405 wrong method → error shape + Allow header", async () => {
  const r = base();
  r.post("/api/results", () => Response.json({}));
  r.get("/api/results", () => Response.json({}));
  const res = await call(r, "DELETE", "/api/results");
  assert.equal(res.status, 405);
  assert.equal(res.headers.get("allow"), "GET, POST");
  assert.equal((await res.json()).error.code, "method_not_allowed");
});

test("middleware runs in declaration order, can post-process", async () => {
  const r = new Router();
  const trace: string[] = [];
  r.use(async (ctx, next) => { trace.push("a:before"); const res = await next(); trace.push("a:after"); return res; });
  r.use(async (ctx, next) => { trace.push("b:before"); return next(); });
  r.get("/x", () => { trace.push("handler"); return Response.json({ ok: 1 }); });
  const res = await call(r, "GET", "/x");
  assert.equal(res.status, 200);
  assert.deepEqual(trace, ["a:before", "b:before", "handler", "a:after"]);
});

test("invalid JSON body → 400 bad_request", async () => {
  const r = base();
  r.post("/x", () => Response.json({}));
  const res = await call(r, "POST", "/x", "{not json");
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error.code, "bad_request");
});

test("oversized body → 413 payload_too_large", async () => {
  const r = base(); // limit 1024
  r.post("/x", () => Response.json({}));
  const res = await call(r, "POST", "/x", { pad: "x".repeat(2000) });
  assert.equal(res.status, 413);
  assert.equal((await res.json()).error.code, "payload_too_large");
});

test("wrong content-type → 400", async () => {
  const r = base();
  r.post("/x", () => Response.json({}));
  const res = await call(r, "POST", "/x", "a=1", { "content-type": "application/x-www-form-urlencoded" });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error.code, "bad_request");
});

test("unexpected handler throw → 500, generic message, no internals leaked", async () => {
  const r = base();
  r.get("/boom", () => { throw new Error("secret database string"); });
  const res = await call(r, "GET", "/boom");
  assert.equal(res.status, 500);
  const body = await res.json();
  assert.equal(body.error.code, "internal_error");
  assert.ok(!JSON.stringify(body).includes("secret database string"));
});

test("every response carries x-request-id", async () => {
  const r = base();
  r.get("/x", () => Response.json({}));
  const ok = await call(r, "GET", "/x");
  const miss = await call(r, "GET", "/nope");
  assert.ok(ok.headers.get("x-request-id"));
  assert.ok(miss.headers.get("x-request-id"));
});

// ---- validator ----

const LeadSchema = object({
  name: required(string({ min: 1, max: 80 })),
  email: required(email()),
  role: enumOf("therapist", "patient"),
  slots: optional(arrayOf(integer({ min: 0, max: 23 }), { max: 5 })),
});

test("validate: good data passes, cleaned value returned", () => {
  const r = validate(LeadSchema, { name: "  Dr. A  ", email: "A@B.CO", role: "therapist", junk: "dropped" }) as { ok: boolean; value: Record<string, unknown> }; // flat view of the Validated union — assert.equal below pins the arm
  assert.equal(r.ok, true);
  assert.deepEqual(r.value, { name: "Dr. A", email: "a@b.co", role: "therapist", slots: undefined });
});

test("validate: field issues collected, unknown keys dropped", () => {
  const r = validate(LeadSchema, { email: "nope", role: "admin" }) as { ok: boolean; issues: Issues }; // flat view of the Validated union — assert.equal below pins the arm
  assert.equal(r.ok, false);
  assert.ok(r.issues.name && r.issues.email && r.issues.role);
});

test("validate: bounds enforced inside arrays", () => {
  const r = validate(LeadSchema, { name: "A", email: "a@b.co", role: "patient", slots: [3, 99] }) as { ok: boolean; issues: Issues }; // flat view of the Validated union — assert.equal below pins the arm
  assert.equal(r.ok, false);
  assert.ok(r.issues["slots[1]"]);
});
