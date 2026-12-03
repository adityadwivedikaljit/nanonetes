/**
 * THE STUDIO API CLIENT'S BATTERY — the wire, pinned.
 *
 * shared/webnetes/studio/api.ts is the studio's one way of talking to its
 * server. These tests hand it a recorder in place of fetch and hold it to:
 *
 *   - the exact request per operation: method, path, headers, body;
 *   - the author's token offered when signed in and not invented when signed out;
 *   - every way a call can fail named as one ApiError - the server's status, the
 *     server's envelope saying no, an HTML page where JSON was promised, JSON of
 *     the wrong shape, and silence;
 *   - the boot ladder: asked again after a transient failure, given up on a
 *     permanent one.
 *
 *   deno task test-studio
 */
import { assert, assertEquals, assertStrictEquals } from "jsr:@std/assert@1";
import { ApiError, BOOT_RETRY_MS, createStudioApi, type Refusal } from "../shared/webnetes/studio/api.ts";

interface Seen {
  readonly path: string;
  readonly method: string;
  readonly headers: Record<string, string>;
  readonly body: string | null;
}

/** A transport that records what the client sent and answers from a script. */
function wire(...script: Array<Response | Error>) {
  const seen: Seen[] = [];
  const send: typeof fetch = (input, init) => {
    seen.push({
      path: typeof input === "string" ? input : input instanceof URL ? input.href : input.url,
      method: init?.method ?? "GET",
      headers: Object.fromEntries(new Headers(init?.headers).entries()),
      body: typeof init?.body === "string" ? init.body : null,
    });
    const reply = script.shift();
    if (!reply) return Promise.reject(new Error("no scripted reply left"));
    return reply instanceof Error ? Promise.reject(reply) : Promise.resolve(reply);
  };
  return { seen, send };
}

const json = (value: unknown, status = 200): Response =>
  new Response(JSON.stringify(value), { status, headers: { "content-type": "application/json" } });
const page = (status: number): Response =>
  new Response("<!doctype html><html><title>Not found</title></html>", { status, headers: { "content-type": "text/html" } });
const signedIn = (): Promise<string | null> => Promise.resolve("tok-123");
const signedOut = (): Promise<string | null> => Promise.resolve(null);

function client(send: typeof fetch, token = signedIn, pauses: number[] = []) {
  return createStudioApi({ send, token, pause: (ms) => {
    pauses.push(ms);
    return Promise.resolve();
  } });
}

/** Runs the call and returns the ApiError it must throw. */
async function refusal(run: () => Promise<unknown>): Promise<ApiError> {
  try {
    await run();
  } catch (e) {
    if (e instanceof ApiError) return e;
    throw new Error(`not an ApiError: ${String(e)}`);
  }
  throw new Error("the call succeeded where a refusal was due");
}

Deno.test("studio api: each operation sends exactly its request", async () => {
  const libraries = [{ name: "Hero set", sections: [] }];
  const threads = [{ id: "c1", text: "tighten the lede", resolved: false }];
  const cases = [
    ["boot.citizens", (api: ReturnType<typeof createStudioApi>) => api.boot.citizens(), "GET", "/api/citizens", false, false, null],
    ["boot.templates", (api: ReturnType<typeof createStudioApi>) => api.boot.templates(), "GET", "/api/templates", false, false, null],
    ["assets.pull", (api: ReturnType<typeof createStudioApi>) => api.assets.pull("my site"), "GET", "/api/assets/my%20site", true, false, null],
    ["assets.push", (api: ReturnType<typeof createStudioApi>) => api.assets.push("a", libraries), "POST", "/api/assets/a", true, true, JSON.stringify({ libraries })],
    ["comments.pull", (api: ReturnType<typeof createStudioApi>) => api.comments.pull("a~home"), "GET", "/api/comments/a~home", true, false, null],
    ["comments.push", (api: ReturnType<typeof createStudioApi>) => api.comments.push("a", threads), "POST", "/api/comments/a", true, true, JSON.stringify({ comments: threads })],
  ] as const;
  for (const [name, run, method, path, bearer, jsonBody, body] of cases) {
    const w = wire(json({ ok: true, libraries, comments: threads }));
    await run(client(w.send));
    const [sent] = w.seen;
    assertEquals(w.seen.length, 1, `${name}: one request`);
    assertEquals(sent?.method, method, `${name}: method`);
    assertEquals(sent?.path, path, `${name}: path`);
    assertEquals(sent?.headers["authorization"], bearer ? "Bearer tok-123" : undefined, `${name}: the token is offered exactly where the gate stands`);
    assertEquals(sent?.headers["content-type"], jsonBody ? "application/json" : undefined, `${name}: JSON is declared exactly when there is a body`);
    assertEquals(sent?.body, body, `${name}: body`);
  }
});

Deno.test("studio api: signed out, the server is still asked, honestly and bare", async () => {
  const w = wire(json({ ok: true, libraries: [] }));
  await client(w.send, signedOut).assets.pull("a");
  assertEquals(w.seen[0]?.headers["authorization"], undefined, "no token is invented for a signed-out author");
  assertEquals(w.seen.length, 1, "and the request is not hidden from the server either");
});

Deno.test("studio api: every way a call fails is one ApiError, and each names what happened", async () => {
  const libraries = { ok: true, libraries: [] as unknown[] };
  const pull = (reply: Response | Error) => refusal(() => client(wire(reply).send).assets.pull("a"));

  const unauthorized = await pull(json({ ok: false, error: "log in as the site's owner" }, 401));
  assertEquals([unauthorized.refusal, unauthorized.status, unauthorized.detail], ["http", 401, "log in as the site's owner"]);

  const refused = await pull(json({ ok: false, error: 'illegal slug "a"' }));
  assertEquals([refused.refusal, refused.status, refused.detail], ["refused", 200, 'illegal slug "a"']);

  const silent = await pull(json({ libraries: [] }));
  assertEquals(silent.refusal, "refused", "an envelope that does not say yes has not said yes");

  const html = await pull(page(404));
  assertEquals([html.refusal, html.status, html.detail], ["http", 404, "<!doctype html><html><title>Not found</title></html>"]);

  const wrongType = await pull(page(200));
  assertEquals([wrongType.refusal, wrongType.status, wrongType.detail], ["not-json", 200, "text/html"]);

  const malformed = await pull(json({ ok: true, libraries: "not a list" }));
  assertEquals([malformed.refusal, malformed.status, malformed.detail], ["malformed", 200, "libraries: expected a list"]);

  const down = await pull(new Error("connection refused"));
  assertEquals([down.refusal, down.status, down.detail], ["network", 0, "connection refused"]);

  assert(unauthorized.message.includes("the asset library failed (http, HTTP 401): log in as the site's owner"), unauthorized.message);
  assert(down.message.includes("the asset library failed (network): connection refused"), down.message);
  const kinds: Refusal[] = ["http", "refused", "not-json", "malformed", "network"];
  for (const kind of kinds) {
    assert([unauthorized, refused, silent, html, wrongType, malformed, down].some((e) => e.refusal === kind), `${kind} was produced`);
  }
  assertStrictEquals(libraries.ok, true);
});

Deno.test("studio api: a failed push is a refusal too, and a caller can tell it from a bug", async () => {
  const api = client(wire(json({ ok: false, error: "libraries: expected a list" }, 400)).send);
  const error = await refusal(() => api.assets.push("a", []));
  assertEquals([error.refusal, error.status, error.detail], ["http", 400, "libraries: expected a list"]);
  const bug = await refusal(() => client(wire(new TypeError("boom")).send).comments.push("a", []));
  assertEquals(bug.refusal, "network", "a transport that throws is a network failure, in the caller's words");
});

Deno.test("studio api: the comments write carries the token it never used to", async () => {
  const w = wire(json({ ok: true }));
  await client(w.send).comments.push("a", [{ text: "tighten the lede" }]);
  assertEquals(w.seen[0]?.headers["authorization"], "Bearer tok-123");
});

Deno.test("studio api: a site with no threads yet has an empty list, not a malformed one", async () => {
  assertEquals((await client(wire(json({ ok: true })).send).comments.pull("a")).comments, []);
  assertEquals((await client(wire(json({ ok: true, comments: null })).send).comments.pull("a").catch((e) => e)).detail, "comments: expected a list");
});

Deno.test("studio api: the save path sends each request as the server expects it", async () => {
  const model = { title: "A page", theme: "beauty", layout: "single", slots: { main: [] } };
  const custom = [{ name: "site script", code: "x()", placement: "body-end" }];
  const cases = [
    ["site.save", (api: ReturnType<typeof createStudioApi>) => api.site.save("draft-mysite", model), "/api/save", JSON.stringify({ slug: "draft-mysite", model })],
    ["site.publish", (api: ReturnType<typeof createStudioApi>) => api.site.publish("mysite", "mysite", model, custom), "/api/publish/mysite", JSON.stringify({ slug: "mysite", model, siteCustom: custom })],
    ["site.working", (api: ReturnType<typeof createStudioApi>) => api.site.working("mysite~home"), "/api/working/mysite~home", null],
    ["site.published", (api: ReturnType<typeof createStudioApi>) => api.site.published("mysite~home"), "/api/site/mysite~home", null],
    ["siteCustom.pull", (api: ReturnType<typeof createStudioApi>) => api.siteCustom.pull("mysite"), "/api/site-custom/mysite", null],
    ["siteCustom.push", (api: ReturnType<typeof createStudioApi>) => api.siteCustom.push("mysite", custom), "/api/site-custom/mysite", JSON.stringify({ custom })],
  ] as const;
  for (const [name, run, path, body] of cases) {
    const w = wire(json({ ok: true, model, custom, published: [], skipped: [] }));
    await run(client(w.send));
    const [sent] = w.seen;
    assertEquals(w.seen.length, 1, `${name}: one request`);
    assertEquals(sent?.path, path, `${name}: path`);
    assertEquals(sent?.method, body === null ? "GET" : "POST", `${name}: method`);
    assertEquals(sent?.headers["authorization"], "Bearer tok-123", `${name}: the author's token, every time`);
    assertEquals(sent?.headers["content-type"], body === null ? undefined : "application/json", `${name}: content-type exactly when there is a body`);
    assertEquals(sent?.body, body, `${name}: body`);
  }
});

Deno.test("studio api: a publish answers with its envelope, including the answer that published nothing", async () => {
  const ran = await client(wire(json({ ok: true, site: "mysite", published: ["mysite"], skipped: [], lawReport: { ok: true, checks: 12 } })).send)
    .site.publish("mysite", "mysite", {}, []);
  assertEquals(ran.ok, true);
  assertEquals(ran.published, ["mysite"]);
  assertEquals(ran.skipped, []);
  assertEquals(ran.lawReport, { ok: true, checks: 12 });
  // HTTP 200, ok: false, every page skipped: an answer to report, never a thrown refusal
  const nothing = await client(wire(json({ ok: false, site: "mysite", published: [], skipped: ["a", "b"], lawReport: { ok: false, checks: 0, violationsCount: 0 }, error: "the publish plan could not be built" })).send)
    .site.publish("mysite", "mysite", {}, []);
  assertEquals(nothing.ok, false);
  assertEquals(nothing.skipped, ["a", "b"]);
  assertEquals(nothing.error, "the publish plan could not be built");
});

Deno.test("studio api: the save path throws only when the request itself was refused, with the server's words and status", async () => {
  const unauthorized = await refusal(() => client(wire(json({ ok: false, error: "log in as the site's owner to save" }, 401)).send).site.save("draft-a", {}));
  assertEquals([unauthorized.refusal, unauthorized.status, unauthorized.detail], ["http", 401, "log in as the site's owner to save"]);
  // a publish the server refused is an exception; a publish that ran and skipped everything is not
  const refusedPublish = await refusal(() => client(wire(json({ ok: false, error: 'illegal slug "a~b"' }, 400)).send).site.publish("a", "a~b", {}, []));
  assertEquals([refusedPublish.status, refusedPublish.detail], [400, 'illegal slug "a~b"']);
  const missing = await refusal(() => client(wire(page(404)).send).site.working("mysite"));
  assertEquals([missing.refusal, missing.status], ["http", 404]);
  const unmodelled = await refusal(() => client(wire(json({ ok: true, source: "draft" })).send).site.working("mysite"));
  assertEquals([unmodelled.refusal, unmodelled.detail], ["malformed", "model: expected a page"]);
});

Deno.test("studio api: the page registry sends each request as the server expects it", async () => {
  const pages = ["home", "about"];
  const cases = [
    ["pages.list", (api: ReturnType<typeof createStudioApi>) => api.pages.list("mysite"), "GET", "/api/pages/mysite", null, false],
    ["pages.add", (api: ReturnType<typeof createStudioApi>) => api.pages.add("mysite", "about us"), "POST", "/api/pages/mysite", JSON.stringify({ name: "about us" }), true],
    ["pages.remove", (api: ReturnType<typeof createStudioApi>) => api.pages.remove("mysite", "about"), "DELETE", "/api/pages/mysite/about", null, true],
    ["pages.redirect", (api: ReturnType<typeof createStudioApi>) => api.pages.redirect("mysite", "about", "about-us"), "POST", "/api/redirects/mysite", JSON.stringify({ from: "about", to: "about-us" }), true],
  ] as const;
  for (const [name, run, method, path, body, bearer] of cases) {
    const w = wire(json({ ok: true, site: "mysite", pages, slug: "mysite~about", count: 1 }));
    await run(client(w.send));
    const [sent] = w.seen;
    assertEquals(w.seen.length, 1, `${name}: one request`);
    assertEquals(sent?.path, path, `${name}: path`);
    assertEquals(sent?.method, method, `${name}: method`);
    assertEquals(sent?.headers["authorization"], bearer ? "Bearer tok-123" : undefined, `${name}: the token exactly where the route gates`);
    assertEquals(sent?.headers["content-type"], body === null ? undefined : "application/json", `${name}: content-type exactly when there is a body`);
    assertEquals(sent?.body, body, `${name}: body`);
  }
});

Deno.test("studio api: the page registry answers with its lists, and a refusal is the server's own words", async () => {
  const api = client(wire(json({ ok: true, site: "mysite", pages: ["home", "about"] })).send);
  assertEquals((await api.pages.list("mysite")).pages, ["home", "about"]);
  const added = await client(wire(json({ ok: true, site: "mysite", pages: ["home", "about"], slug: "mysite~about" })).send).pages.add("mysite", "about");
  assertEquals([added.pages, added.slug], [["home", "about"], "mysite~about"]);
  const refused = await refusal(() => client(wire(json({ ok: false, error: '"about" is not a page of "mysite"' }, 400)).send).pages.remove("mysite", "about"));
  assertEquals([refused.status, refused.detail], [400, '"about" is not a page of "mysite"']);
  const malformed = await refusal(() => client(wire(json({ ok: true, site: "mysite" })).send).pages.list("mysite"));
  assertEquals([malformed.refusal, malformed.detail], ["malformed", "pages: expected a list"]);
});

Deno.test("studio api: the media shelf sends each request as the server expects it", async () => {
  const file = new File([new Uint8Array([137, 80, 78, 71])], "photo.png", { type: "image/png" });
  const cases = [
    ["media.list", (api: ReturnType<typeof createStudioApi>) => api.media.list("my site"), "GET", "/api/studio/media-list?slug=my+site", null, undefined],
    ["media.list with a folder", (api: ReturnType<typeof createStudioApi>) => api.media.list("a", "reels"), "GET", "/api/studio/media-list?slug=a&folder=reels", null, undefined],
    ["media.sites", (api: ReturnType<typeof createStudioApi>) => api.media.sites(), "GET", "/api/studio/sites", null, undefined],
    ["media.instagram", (api: ReturnType<typeof createStudioApi>) => api.media.instagram("a"), "GET", "/api/studio/ig/a", null, undefined],
    ["media.import", (api: ReturnType<typeof createStudioApi>) => api.media.import("a", "https://example.test/p.jpg", "f"), "POST", "/api/studio/media-import", JSON.stringify({ slug: "a", url: "https://example.test/p.jpg", folder: "f" }), "application/json"],
    ["media.upload", (api: ReturnType<typeof createStudioApi>) => api.media.upload("a", "photo.png", file), "POST", "/api/studio/media?slug=a&filename=photo.png", null, "image/png"],
  ] as const;
  for (const [name, run, method, path, body, contentType] of cases) {
    const w = wire(json({ ok: true, path: "assets/studio/a/photo.png", name: "photo.png", size: 4, files: [], folders: [], sites: [], profiles: [] }));
    await run(client(w.send));
    const [sent] = w.seen;
    assertEquals(w.seen.length, 1, `${name}: one request`);
    assertEquals(sent?.path, path.replace(/\+/g, "%2B").replace(/%2B/g, "+"), `${name}: path`);
    assertEquals(sent?.method, method, `${name}: method`);
    assertEquals(sent?.headers["authorization"], "Bearer tok-123", `${name}: the shelf is behind the gate`);
    assertEquals(sent?.headers["content-type"], contentType, `${name}: content-type`);
    assertEquals(sent?.body, body, `${name}: the JSON body, where there is one`);
  }
});

Deno.test("studio api: an upload puts the file\u2019s OWN bytes on the wire, never a JSON envelope", async () => {
  const bytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const file = new File([bytes], "photo.png", { type: "image/png" });
  const w = wire(json({ ok: true, path: "assets/studio/a/photo.png" }));
  await client(w.send).media.upload("a", "photo.png", file);
  const [sent] = w.seen;
  // A Recorder sees what fetch was handed: the Blob itself, not a string.
  assertEquals(sent?.headers["content-type"], "image/png", "the file's own type, not application/json");
  assertEquals(sent?.body, null, "no JSON string was sent");
  assertEquals(w.seen.length, 1);
});

Deno.test("studio api: a picture is read back as bytes, not parsed as JSON", async () => {
  const w = wire(new Response(new Uint8Array([137, 80, 78, 71]), { status: 200, headers: { "content-type": "image/png" } }));
  const blob = await client(w.send).media.read("https://example.test/p.png");
  assertEquals(blob.type, "image/png");
  assertEquals([...new Uint8Array(await blob.arrayBuffer())], [137, 80, 78, 71]);
  assertEquals(w.seen[0]?.headers["authorization"], undefined, "a copy's read is offered no token: it is not our API");
  // a refused read is a refusal with the status
  const refused = await refusal(() => client(wire(page(404)).send).media.read("https://example.test/missing.png"));
  assertEquals([refused.refusal, refused.status], ["http", 404]);
});

Deno.test("studio api: the media shelf\u2019s answers are its own shapes, and a malformed one is named", async () => {
  const list = await client(wire(json({ ok: true, files: [{ name: "a.jpg" }], folders: ["reels"] })).send).media.list("a");
  assertEquals([list.files, list.folders], [[{ name: "a.jpg" }], ["reels"]]);
  const uploaded = await client(wire(json({ ok: true, path: "assets/studio/a/p.png" })).send).media.upload("a", "p.png", new Blob(["x"], { type: "image/png" }));
  assertEquals(uploaded.path, "assets/studio/a/p.png");
  const noPath = await refusal(() => client(wire(json({ ok: true })).send).media.upload("a", "p.png", new Blob(["x"])));
  assertEquals([noPath.refusal, noPath.detail], ["malformed", "path: expected a stored file"]);
  const refusedUpload = await refusal(() => client(wire(json({ ok: false, error: "the media store refused the upload (413)" }, 413)).send).media.upload("a", "p.png", new Blob(["x"])));
  assertEquals([refusedUpload.status, refusedUpload.detail], [413, "the media store refused the upload (413)"]);
});

Deno.test("studio api: the history's three calls send exactly their requests, and keep the route's bare shapes", async () => {
  const hash = "a1b2c3d4";
  const cases = [
    ["history.list", (api: ReturnType<typeof createStudioApi>) => api.history.list("mysite~about"), "/api/history/mysite~about", "GET", null],
    ["history.read", (api: ReturnType<typeof createStudioApi>) => api.history.read("mysite~about", hash), "/api/history/mysite~about/a1b2c3d4", "GET", null],
    ["history.restore", (api: ReturnType<typeof createStudioApi>) => api.history.restore("mysite~about", hash), "/api/history/mysite~about/restore", "POST", JSON.stringify({ hash })],
  ] as const;
  for (const [name, run, path, method, body] of cases) {
    const w = wire(json(name === "history.read" ? "<html>old bytes</html>" : name === "history.list" ? [{ hash, at: "2026-12-01" }] : { ok: true }));
    await run(client(w.send));
    const [sent] = w.seen;
    assertEquals(w.seen.length, 1, `${name}: one request`);
    assertEquals(sent?.path, path, `${name}: path`);
    assertEquals(sent?.method, method, `${name}: method`);
    assertEquals(sent?.headers["content-type"], body === null ? undefined : "application/json", `${name}: content-type`);
    assertEquals(sent?.body, body, `${name}: body`);
    // the local history routes gate on nothing: the studio server is the author's own
    assertEquals(sent?.headers["authorization"], "Bearer tok-123", `${name}: the author's token rides it anyway, harmlessly`);
  }
});

Deno.test("studio api: the history keeps the route's own shapes - a bare list and a bare string", async () => {
  const versions = await client(wire(json([{ hash: "a1", at: "2026-12-01" }, { hash: "b2", at: "2026-12-02" }])).send).history.list("a");
  assertEquals(versions.length, 2);
  assertEquals(versions[0], { hash: "a1", at: "2026-12-01" });
  const bytes = await client(wire(json("<main><h1>Old</h1></main>")).send).history.read("a", "a1");
  assertEquals(bytes, "<main><h1>Old</h1></main>");
  // a deployment without the route is a refusal the caller reports, never an invented history
  const absent = await refusal(() => client(wire(page(404)).send).history.list("a"));
  assertEquals([absent.refusal, absent.status], ["http", 404]);
  const notAList = await refusal(() => client(wire(json({ ok: false })).send).history.list("a"));
  assertEquals([notAList.refusal, notAList.detail], ["malformed", "versions: expected a list"]);
  const notBytes = await refusal(() => client(wire(json({ ok: false })).send).history.read("a", "a1"));
  assertEquals([notBytes.refusal, notBytes.detail], ["malformed", "the version's bytes: expected a string"]);
});

Deno.test("studio api: a boot API is asked again after a transient failure, with the ladder's pauses", async () => {
  const pauses: number[] = [];
  const w = wire(json({ ok: false }, 503), json({ ok: false }, 503), json([{ kind: "hero" }]));
  assertEquals(await client(w.send, signedIn, pauses).boot.citizens(), [{ kind: "hero" }]);
  assertEquals(w.seen.length, 3);
  assertEquals(pauses, [400, 1200]);
  assertEquals(BOOT_RETRY_MS, [400, 1200, 2500]);
  assertEquals(w.seen[0]?.headers["authorization"], undefined, "the boot APIs are public");
});

Deno.test("studio api: a boot API that is not there is not coming back", async () => {
  const pauses: number[] = [];
  const w = wire(page(404));
  const error = await refusal(() => client(w.send, signedIn, pauses).boot.citizens());
  assertEquals([error.refusal, error.status, error.label], ["http", 404, "the element catalog"]);
  assertEquals(w.seen.length, 1, "a 4xx is permanent: asked once");
  assertEquals(pauses, []);
});

Deno.test("studio api: a boot API that answers a page where JSON was promised is asked again", async () => {
  const pauses: number[] = [];
  const w = wire(page(200), json([]));
  assertEquals(await client(w.send, signedIn, pauses).boot.templates(), []);
  assertEquals([w.seen.length, pauses], [2, [400]]);
});

Deno.test("studio api: the ladder ends", async () => {
  const pauses: number[] = [];
  const w = wire(json({ ok: false }, 503), json({ ok: false }, 503), json({ ok: false }, 503), json({ ok: false }, 503));
  const error = await refusal(() => client(w.send, signedIn, pauses).boot.citizens());
  assertEquals([error.refusal, error.status, w.seen.length, pauses], ["http", 503, 4, [400, 1200, 2500]]);
});
