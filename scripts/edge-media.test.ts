/**
 * THE EDGE MEDIA BATTERY — the deployed studio's upload path, proven at the
 * worker's own fetch and at the KV store underneath it.
 *
 * The gap this closes: every media route existed only in the local
 * `deno task studio` server, so on studio.nanonetes.com a POST 404'd and the
 * panel fell back to embedding a data URL. These laws hold now:
 *   - a validated upload is stored durably (KV), chunked under the value cap;
 *   - the grid lists it, the byte route serves it, a Range seeks a video;
 *   - a published page's `assets/studio/...` resolves from the same store;
 *   - every write and listing is owner-gated (401 without a token);
 *   - names that carry a traversal are refused before any key is built.
 *
 *   deno test --allow-read=. scripts/edge-media.test.ts
 */
import { assert, assertEquals, assertThrows } from "jsr:@std/assert@1";
import worker from "../workers/edge/worker.ts";
import {
  bytesToBase64,
  listAccountSites,
  listMedia,
  MEDIA_CHUNK_BYTES,
  mediaResponse,
  MediaStoreError,
  parseMediaName,
  parseRange,
  readMedia,
  saveMedia,
} from "../workers/edge/media-store.ts";

type WorkerEnv = Parameters<typeof worker.fetch>[1];

/** The real KV surface the store uses, in memory (get / put / list). */
class MemoryKV {
  readonly store = new Map<string, string>();
  get(key: string): Promise<string | null> {
    return Promise.resolve(this.store.get(key) ?? null);
  }
  put(key: string, value: string): Promise<void> {
    this.store.set(key, value);
    return Promise.resolve();
  }
  list(opts: { prefix?: string; limit?: number; cursor?: string } = {}): Promise<{
    keys: Array<{ name: string }>;
    list_complete: boolean;
    cursor?: string;
  }> {
    const prefix = opts.prefix ?? "";
    const limit = opts.limit ?? 1000;
    const names = [...this.store.keys()].filter((k) => k.startsWith(prefix)).sort();
    const start = opts.cursor ? Number(opts.cursor) : 0;
    const slice = names.slice(start, start + limit);
    const done = start + limit >= names.length;
    return Promise.resolve({
      keys: slice.map((name) => ({ name })),
      list_complete: done,
      ...(done ? {} : { cursor: String(start + limit) }),
    });
  }
}

const makeEnv = (kv: MemoryKV): WorkerEnv => ({
  ASSETS: { fetch: (_r: Request) => Promise.resolve(new Response("", { status: 404 })) },
  STUDIO_SITES: kv,
});

// a real PNG signature; the store's caller owns the magic-byte gate, so the
// store is proved on any bytes and the route tests reuse this fixture
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);

const upload = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request("https://studio.nanonetes.com" + path, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

// ---------- the store: chunk, manifest, list, read ----------

Deno.test("store: a small upload round-trips byte-exact and lists newest first", async () => {
  const kv = new MemoryKV();
  const saved = await saveMedia(kv, "atelier", "photo.png", "", PNG, 1000);
  assertEquals(saved.path, "assets/studio/photo.png");
  assertEquals(saved.type, "image/png");

  const back = await readMedia(kv, "atelier", "photo.png");
  assertEquals(back?.bytes, PNG);
  assertEquals(back?.manifest.size, PNG.byteLength);

  await saveMedia(kv, "atelier", "later.png", "", PNG, 2000);
  const grid = await listMedia(kv, "atelier");
  assertEquals(grid.files.map((f) => f.name), ["later.png", "photo.png"]);
});

Deno.test("store: a file over one chunk is split, then reassembled exactly", async () => {
  const kv = new MemoryKV();
  const big = new Uint8Array(MEDIA_CHUNK_BYTES + 3);
  for (let i = 0; i < big.length; i += 4096) big[i] = i % 251;
  big[big.length - 1] = 0x7f;
  await saveMedia(kv, "atelier", "clip.mp4", "", big, 3000);
  const manifest = JSON.parse(kv.store.get("media-meta:atelier:assets/studio/clip.mp4") ?? "{}");
  assert(manifest.chunks >= 2, "a file larger than one chunk must be split");
  const back = await readMedia(kv, "atelier", "clip.mp4");
  assertEquals(back?.bytes.byteLength, big.byteLength);
  assertEquals(back?.bytes[big.byteLength - 1], 0x7f);
  assertEquals(bytesToBase64(back!.bytes.subarray(0, 8)), bytesToBase64(big.subarray(0, 8)));
});

Deno.test("store: folders ride the list, and the folder filter reads that shelf only", async () => {
  const kv = new MemoryKV();
  await saveMedia(kv, "atelier", "root.png", "", PNG, 1000);
  await saveMedia(kv, "atelier", "in.png", "heroes", PNG, 2000);
  const all = await listMedia(kv, "atelier");
  assertEquals(all.folders, ["heroes"]);
  assertEquals(all.files.map((f) => f.path).sort(), [
    "assets/studio/heroes/in.png",
    "assets/studio/root.png",
  ]);
  const heroes = await listMedia(kv, "atelier", "heroes");
  assertEquals(heroes.files.map((f) => f.name), ["in.png"]);
});

Deno.test("store: a missing chunk is a named integrity failure, never half a picture", async () => {
  const kv = new MemoryKV();
  await saveMedia(kv, "atelier", "photo.png", "", PNG, 1000);
  kv.store.delete("media-chunk:atelier:assets/studio/photo.png:0");
  let caught: unknown;
  try {
    await readMedia(kv, "atelier", "photo.png");
  } catch (e) {
    caught = e;
  }
  assert(caught instanceof MediaStoreError, "a torn object must raise MediaStoreError");
});

Deno.test("store: traversal and multi-slash names refuse before any key is built", () => {
  for (const bad of ["../x.png", "a/../x.png", "a/b/x.png", "x/", "/x.png", "x\\y.png", ""]) {
    assertThrows(() => parseMediaName(bad), TypeError, "", `expected refusal for ${JSON.stringify(bad)}`);
  }
  assertEquals(parseMediaName("heroes/photo.png"), {
    name: "photo.png",
    folder: "heroes",
    path: "assets/studio/heroes/photo.png",
  });
});

Deno.test("store: the account's sites are the saved site keys, drafts and pages excluded", async () => {
  const kv = new MemoryKV();
  kv.store.set("site:atelier", "{}");
  kv.store.set("site:atelier~about", "{}");
  kv.store.set("site:draft-atelier", "{}");
  kv.store.set("site:studio-two", "{}");
  kv.store.set("pages:atelier", "{}");
  await saveMedia(kv, "atelier", "photo.png", "", PNG, 1000);
  const sites = await listAccountSites(kv);
  assertEquals(sites.map((s) => s.slug), ["atelier", "studio-two"]);
  assertEquals(sites[0]?.media, 1);
});

// ---------- the routes: gate, bytes, listing, published asset ----------

Deno.test("route: uploads and listings are owner-gated (401 without a token)", async () => {
  const env = makeEnv(new MemoryKV());
  const post = await worker.fetch(upload("/api/studio/media", { slug: "atelier", filename: "a.png", dataBase64: "" }), env);
  assertEquals(post.status, 401);
  const list = await worker.fetch(new Request("https://studio.nanonetes.com/api/studio/media-list?slug=atelier"), env);
  assertEquals(list.status, 401);
  const sites = await worker.fetch(new Request("https://studio.nanonetes.com/api/studio/sites"), env);
  assertEquals(sites.status, 401);
});

Deno.test("route: the byte route serves a stored upload with its type, and a Range seeks it", async () => {
  const kv = new MemoryKV();
  const env = makeEnv(kv);
  await saveMedia(kv, "atelier", "photo.png", "", PNG, 1000);

  const full = await worker.fetch(
    new Request("https://studio.nanonetes.com/api/studio/media?slug=atelier&name=photo.png"),
    env,
  );
  assertEquals(full.status, 200);
  assertEquals(full.headers.get("content-type"), "image/png");
  assertEquals(full.headers.get("accept-ranges"), "bytes");
  assertEquals(new Uint8Array(await full.arrayBuffer()), PNG);

  const ranged = await worker.fetch(
    new Request("https://studio.nanonetes.com/api/studio/media?slug=atelier&name=photo.png", {
      headers: { range: "bytes=0-3" },
    }),
    env,
  );
  assertEquals(ranged.status, 206);
  assertEquals(ranged.headers.get("content-range"), `bytes 0-3/${PNG.byteLength}`);
  assertEquals(new Uint8Array(await ranged.arrayBuffer()), PNG.subarray(0, 4));

  const missing = await worker.fetch(
    new Request("https://studio.nanonetes.com/api/studio/media?slug=atelier&name=nope.png"),
    env,
  );
  assertEquals(missing.status, 404);
});

Deno.test("route: a traversal in the name is a named 400, not a read", async () => {
  const env = makeEnv(new MemoryKV());
  const res = await worker.fetch(
    new Request("https://studio.nanonetes.com/api/studio/media?slug=atelier&name=..%2Fsecret.png"),
    env,
  );
  assertEquals(res.status, 400);
});

Deno.test("route: a published site's assets/studio path resolves from the same store", async () => {
  const kv = new MemoryKV();
  const env = makeEnv(kv);
  await saveMedia(kv, "atelier", "photo.png", "", PNG, 1000);
  // a plain Deno Request derives no Host header — the worker reads the host
  // header, exactly as a browser-proxied request carries it at the edge
  const req = new Request("https://atelier.nanonetes.com/assets/studio/photo.png", {
    headers: { host: "atelier.nanonetes.com" },
  });
  const res = await worker.fetch(req, env);
  assertEquals(res.status, 200);
  assertEquals(res.headers.get("content-type"), "image/png");
  assertEquals(new Uint8Array(await res.arrayBuffer()), PNG);

  // a name the store does not hold falls through to the asset server (404)
  const gone = await worker.fetch(
    new Request("https://atelier.nanonetes.com/assets/studio/nope.png", {
      headers: { host: "atelier.nanonetes.com" },
    }),
    env,
  );
  assertEquals(gone.status, 404);
});

// ---------- the response wrapper ----------

Deno.test("bytes: the ETag answers a matching If-None-Match with 304", async () => {
  const kv = new MemoryKV();
  await saveMedia(kv, "atelier", "photo.png", "", PNG, 1000);
  const stored = await readMedia(kv, "atelier", "photo.png");
  const first = mediaResponse(stored!, new Request("https://x/api/studio/media"));
  const etag = first.headers.get("etag") ?? "";
  assert(etag.length > 2);
  const second = mediaResponse(stored!, new Request("https://x/api/studio/media", { headers: { "if-none-match": etag } }));
  assertEquals(second.status, 304);
});

Deno.test("bytes: Range parsing handles open, suffix and invalid forms", () => {
  assertEquals(parseRange("bytes=2-4", 10), { start: 2, end: 4 });
  assertEquals(parseRange("bytes=5-", 10), { start: 5, end: 9 });
  assertEquals(parseRange("bytes=-3", 10), { start: 7, end: 9 });
  assertEquals(parseRange("bytes=20-30", 10), null);
  assertEquals(parseRange("bytes=4-2", 10), null);
  assertEquals(parseRange(null, 10), null);
});
