/**
 * THE COMPANY'S HOSTS AT THE EDGE — the one address family.
 *
 * nanonetes.com used to answer for its owner-only doors at apex paths
 * (/admin, /mail, /crm) while crm alone also had a subdomain. The company
 * decided they are subdomains, full stop: admin.nanonetes.com,
 * crm.nanonetes.com, mail.nanonetes.com. An apex path that used to serve them
 * now sends the browser onward, so nothing is reachable two ways.
 *
 * This battery drives the real Pages edge router with an in-memory KV and a
 * stub asset server, the way scripts/edge-seo.test.ts does.
 *
 *   deno test --allow-read=. scripts/edge-hosts.test.ts
 */
import { assertEquals } from "jsr:@std/assert@1";
import worker from "../workers/edge/worker.ts";

type WorkerEnv = Parameters<typeof worker.fetch>[1];

class MemoryKV {
  private readonly store = new Map<string, string>();
  get(key: string): Promise<string | null> {
    return Promise.resolve(this.store.get(key) ?? null);
  }
  put(key: string, value: string): Promise<void> {
    this.store.set(key, value);
    return Promise.resolve();
  }
  delete(key: string): Promise<void> {
    this.store.delete(key);
    return Promise.resolve();
  }
}

/** An asset server that answers exactly what a host branch asked for, and says so. */
const assets = (): WorkerEnv["ASSETS"] => ({
  fetch(request: Request): Promise<Response> {
    const path = new URL(request.url).pathname;
    return Promise.resolve(new Response(`asset:${path}`, { status: 200, headers: { "x-asset": path } }));
  },
});

const makeEnv = (kv: MemoryKV): WorkerEnv => ({ ASSETS: assets(), STUDIO_SITES: kv }) as WorkerEnv;

const get = (host: string, path: string): Request =>
  new Request(`https://${host}${path}`, { headers: { host } });

Deno.test("hosts: an apex path that moved to a subdomain answers 301 to that host", async () => {
  const env = makeEnv(new MemoryKV());
  const moved: Array<[path: string, location: string]> = [
    ["/admin", "https://admin.nanonetes.com/"],
    ["/admin/", "https://admin.nanonetes.com/"],
    ["/admin/index.html", "https://admin.nanonetes.com/index.html"],
    ["/mail", "https://mail.nanonetes.com/"],
    ["/mail/", "https://mail.nanonetes.com/"],
    ["/crm", "https://crm.nanonetes.com/"],
    ["/crm/", "https://crm.nanonetes.com/"],
  ];
  for (const [path, location] of moved) {
    const response = await worker.fetch(get("nanonetes.com", path), env);
    assertEquals(response.status, 301, `${path} must redirect`);
    assertEquals(response.headers.get("location"), location, `${path} target`);
  }
});

Deno.test("hosts: a moved apex path keeps its query and its sub-path", async () => {
  const env = makeEnv(new MemoryKV());
  const response = await worker.fetch(get("nanonetes.com", "/mail/inbox?q=unread"), env);
  assertEquals(response.status, 301);
  assertEquals(response.headers.get("location"), "https://mail.nanonetes.com/inbox?q=unread");
});

Deno.test("hosts: www answers the same 301 as the apex", async () => {
  const env = makeEnv(new MemoryKV());
  const response = await worker.fetch(get("www.nanonetes.com", "/admin"), env);
  assertEquals(response.status, 301);
  assertEquals(response.headers.get("location"), "https://admin.nanonetes.com/");
});

Deno.test("hosts: the homepage keeps the owner's slot empty for a visitor and filled for an admin", async () => {
  // A real page, so the slot exists and the fill can be observed. This is the
  // exact asset the apex serves.
  const page = await Deno.readTextFile(new URL("../public/index.html", import.meta.url));
  if (!page.includes("<!--admin-nav--><!--/admin-nav-->")) throw new Error("public/index.html lost its owner slot");

  const withPage = (): WorkerEnv => ({
    ASSETS: {
      fetch: (req: Request) =>
        Promise.resolve(new Response(req.method === "HEAD" ? null : page, { status: 200, headers: { "content-type": "text/html" } })),
    },
    STUDIO_SITES: new MemoryKV(),
  } as WorkerEnv);

  const realFetch = globalThis.fetch;

  // Anonymous: the page must come back byte-identical — slot present, row absent.
  globalThis.fetch = ((() => Promise.reject(new Error("no claim lookup for an anonymous visit"))) as unknown) as typeof fetch;
  try {
    const anon = await worker.fetch(get("nanonetes.com", "/"), withPage());
    const body = await anon.text();
    assertEquals(body, page, "an anonymous homepage was modified");
    for (const name of ["admin.nanonetes.com", "crm.nanonetes.com", "mail.nanonetes.com"]) {
      if (body.includes(name)) throw new Error(`an anonymous homepage names ${name}`);
    }
  } finally {
    globalThis.fetch = realFetch;
  }

  // A proved admin: the row replaces the slot, and nothing else changes.
  globalThis.fetch = (() =>
    Promise.resolve(
      new Response(JSON.stringify({ user: { id: "uid-owner", isAdmin: true } }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    )) as unknown as typeof fetch;
  try {
    const admin = await worker.fetch(
      new Request("https://nanonetes.com/", { headers: { host: "nanonetes.com", cookie: "nn_session=" + "a".repeat(64) } }),
      withPage(),
    );
    const body = await admin.text();
    if (!body.includes('data-admin="1"')) throw new Error("a proved admin did not receive the row");
    if (body.includes("<!--admin-nav-->")) throw new Error("the slot survived the fill");
    const restored = body.replace(/<div class="nn-admin" data-admin="1">[\s\S]*?<\/div>/, "<!--admin-nav--><!--/admin-nav-->");
    assertEquals(restored, page, "an admin homepage differs beyond the row");
  } finally {
    globalThis.fetch = realFetch;
  }
});

Deno.test("hosts: admin and crm each serve their own asset tree; a path that merely looks similar does not", async () => {
  const env = makeEnv(new MemoryKV());
  // A proved operator sees the console itself.
  const realFetch = globalThis.fetch;
  globalThis.fetch = (() =>
    Promise.resolve(
      new Response(JSON.stringify({ user: { id: "uid-owner", isAdmin: true } }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    )) as unknown as typeof fetch;
  try {
    const owner = await worker.fetch(
      new Request("https://admin.nanonetes.com/", { headers: { host: "admin.nanonetes.com", cookie: "nn_session=" + "a".repeat(64) } }),
      env,
    );
    assertEquals(await owner.text(), "asset:/admin/", "the proved operator receives the console");
  } finally {
    globalThis.fetch = realFetch;
  }

  // Everyone else is sent to the company sign-in and never receives the page.
  const anonymous = await worker.fetch(get("admin.nanonetes.com", "/"), env);
  assertEquals(anonymous.status, 302, "an anonymous visitor must not receive the console");
  assertEquals(anonymous.headers.get("location"), "https://nanonetes.com/account/");
  assertEquals(await anonymous.text(), "");
  const forged = await worker.fetch(
    new Request("https://admin.nanonetes.com/", { headers: { host: "admin.nanonetes.com", cookie: "nn_session=" + "b".repeat(64) } }),
    env,
  );
  assertEquals(forged.status, 302, "a forged cookie must not receive the console");

  // The console's own client modules still pass through, or a signed-in
  // operator would get a page whose script never loads.
  const asset = await worker.fetch(get("admin.nanonetes.com", "/assets/app/admin.js"), env);
  assertEquals(asset.status, 200);
  assertEquals(await asset.text(), "asset:/assets/app/admin.js");

  for (const [host, page] of [["crm.nanonetes.com", "/crm/"]] as const) {
    const root = await worker.fetch(get(host, "/"), env);
    assertEquals(await root.text(), `asset:${page}`, `${host}/ serves ${page}`);
  }
  // An apex path that only starts with a shifted name is not a door.
  const notADoor = await worker.fetch(get("nanonetes.com", "/administrator"), env);
  assertEquals(notADoor.status, 200, "/administrator is an ordinary path, not a redirect");
  assertEquals(await notADoor.text(), "asset:/administrator");
});
