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

Deno.test("hosts: admin and crm each serve their own asset tree; a path that merely looks similar does not", async () => {
  const env = makeEnv(new MemoryKV());
  for (const [host, page] of [["admin.nanonetes.com", "/admin/"], ["crm.nanonetes.com", "/crm/"]] as const) {
    const root = await worker.fetch(get(host, "/"), env);
    assertEquals(await root.text(), `asset:${page}`, `${host}/ serves ${page}`);
  }
  // An apex path that only starts with a shifted name is not a door.
  const notADoor = await worker.fetch(get("nanonetes.com", "/administrator"), env);
  assertEquals(notADoor.status, 200, "/administrator is an ordinary path, not a redirect");
  assertEquals(await notADoor.text(), "asset:/administrator");
});
