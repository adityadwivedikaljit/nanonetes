/**
 * THE MEDIA BATTERY — PKG-007, red-first.
 *
 * Studio uploads as pure functions over injected hands: every refusal is a
 * named TypeError that says which lie it caught, a valid upload lands
 * exactly where the studio references it, and the instagram slice is
 * narrowed to the handles a site actually has on disk. Every hand is a
 * fake — no filesystem, no git, no HTTP.
 *
 *   deno test --allow-read=. --allow-write scripts/webnetes-media.test.ts
 */
import { assertEquals, assertThrows } from "jsr:@std/assert@1";
import {
  igForSlug,
  importNameFor,
  isPrivateHost,
  MAX_UPLOAD_BYTES,
  parseImportUrl,
  validateMediaBytes,
  validateMediaPayload,
  writeMedia,
} from "../shared/webnetes/studio/media.ts";

// ---------- helpers: bytes in, base64 out ----------
function b64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}
const bytes = (...xs: number[]): Uint8Array => Uint8Array.from(xs);
const text = (s: string): Uint8Array => new TextEncoder().encode(s);

// the four real signatures: PNG 89504E47, JPEG FFD8FF, RIFF..WEBP, GIF8
const PNG = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13);
const JPEG = bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46);
const WEBP = bytes(...text("RIFF"), 12, 0, 0, 0, ...text("WEBP"), ...text("VP8 "));
const GIF = bytes(...text("GIF89a"), 1, 0, 1, 0, 0, 0, 0);
const NOT_AN_IMAGE = text("just some text that is decidedly not an image");

// ---------- validateMediaPayload: the named gate in front of every upload ----------
Deno.test("validate: a real PNG passes and comes back with its name and decoded bytes", () => {
  const v = validateMediaPayload({ name: "n.png", dataBase64: b64(PNG) });
  assertEquals(v.name, "n.png");
  assertEquals(v.bytes, PNG);
});

Deno.test("validate: every accepted magic signature passes (JPEG, WEBP, GIF)", () => {
  assertEquals(validateMediaPayload({ name: "shot.jpg", dataBase64: b64(JPEG) }).name, "shot.jpg");
  assertEquals(validateMediaPayload({ name: "banner.webp", dataBase64: b64(WEBP) }).name, "banner.webp");
  assertEquals(validateMediaPayload({ name: "anim.gif", dataBase64: b64(GIF) }).name, "anim.gif");
});

Deno.test("validate: lying magic bytes refuse by name (text wearing a .png name)", () => {
  assertThrows(
    () => validateMediaPayload({ name: "n.png", dataBase64: b64(NOT_AN_IMAGE) }),
    TypeError,
    "magic bytes",
  );
});

Deno.test("validate: the 25 MB decoded ceiling refuses by name", () => {
  const big = new Uint8Array(MAX_UPLOAD_BYTES + 1);
  big.set(PNG.subarray(0, 8)); // real PNG magic, one byte over the line
  assertThrows(() => validateMediaBytes("big.png", big), TypeError, "too large");
});

Deno.test("validate: exactly 25 MB decoded passes — the ceiling is inclusive", () => {
  const full = new Uint8Array(MAX_UPLOAD_BYTES);
  full.set(PNG.subarray(0, 8));
  const v = validateMediaBytes("full.png", full);
  assertEquals(v.bytes.byteLength, MAX_UPLOAD_BYTES);
});

// ---------- the URL source: Wix's Link icon → paste → Import --------------
Deno.test("import: http and https URLs are accepted; every other scheme refuses", () => {
  assertEquals(parseImportUrl("https://example.com/a/b.jpg").hostname, "example.com");
  assertEquals(parseImportUrl("  http://example.com/photo.png  ").pathname, "/photo.png");
  for (const bad of ["ftp://example.com/a.jpg", "file:///etc/passwd", "data:image/png;base64,AA==", "", "not a url"]) {
    assertThrows(() => parseImportUrl(bad), TypeError, "import URL");
  }
});

Deno.test("import: this machine and its network are refused by name", () => {
  for (const host of [
    "localhost", "app.localhost", "printer.local", "intranet.internal", "0.0.0.0",
    "127.0.0.1", "10.2.3.4", "172.20.1.1", "192.168.1.10", "169.254.1.1",
    "100.64.0.1", "224.0.0.1", "[::1]", "[fd00::1]", "[fe80::1]",
  ]) {
    assertEquals(isPrivateHost(host), true, host);
  }
  assertEquals(isPrivateHost("example.com"), false);
  assertEquals(isPrivateHost("8.8.8.8"), false);
});

Deno.test("import: a URL carrying credentials refuses by name", () => {
  assertThrows(
    () => parseImportUrl("https://user:secret@example.com/a.jpg"),
    TypeError,
    "credentials",
  );
});

Deno.test("import name: the served content type decides the extension", () => {
  assertEquals(importNameFor(new URL("https://x.example/My%20Photo.jpeg?size=2"), "image/png"), "My-Photo.png");
  assertEquals(importNameFor(new URL("https://x.example/"), "image/jpeg"), "imported.jpg");
  assertEquals(importNameFor(new URL("https://x.example/a/b/../../../../etc/passwd.png"), "image/webp"), "passwd.webp");
  assertThrows(() => importNameFor(new URL("https://x.example/a.svg"), "image/svg+xml"), TypeError, "not an image");
  assertThrows(() => importNameFor(new URL("https://x.example/a.jpg"), "text/html"), TypeError, "not an image");
});

Deno.test('validate: "../" traversal in the name refuses by name', () => {
  assertThrows(
    () => validateMediaPayload({ name: "../x.png", dataBase64: b64(PNG) }),
    TypeError,
    "illegal media name",
  );
});

Deno.test("validate: names that are not bare image files refuse by name", () => {
  for (const bad of ["n.txt", "nopic", ".png", "..png"]) {
    assertThrows(
      () => validateMediaPayload({ name: bad, dataBase64: b64(PNG) }),
      TypeError,
      "illegal media name",
    );
  }
});

Deno.test("validate: a name over 80 characters refuses by name", () => {
  assertThrows(
    () => validateMediaPayload({ name: `${"a".repeat(81)}.png`, dataBase64: b64(PNG) }),
    TypeError,
    "illegal media name",
  );
});

Deno.test("validate: non-ASCII or spaced names refuse by name", () => {
  assertThrows(
    () => validateMediaPayload({ name: "phót.png", dataBase64: b64(PNG) }),
    TypeError,
    "illegal media name",
  );
  assertThrows(
    () => validateMediaPayload({ name: "my pic.png", dataBase64: b64(PNG) }),
    TypeError,
    "illegal media name",
  );
});

Deno.test("validate: payload lies — wrong types and broken base64 — refuse by name", () => {
  assertThrows(() => validateMediaPayload(null), TypeError, "payload");
  assertThrows(() => validateMediaPayload({ name: 7, dataBase64: b64(PNG) }), TypeError, "name");
  assertThrows(() => validateMediaPayload({ name: "n.png" }), TypeError, "base64");
  assertThrows(
    () => validateMediaPayload({ name: "n.png", dataBase64: "!!not-base64!!" }),
    TypeError,
    "base64",
  );
});

// ---------- writeMedia: the upload lands inside its site's own assets ----------
let writes: { path: string; data: Uint8Array }[] = [];
const recordingDeps = {
  write: (path: string, data: Uint8Array): void => {
    writes.push({ path, data });
  },
};

Deno.test("write: a valid PNG lands at aside/x/assets/studio/n.png, referenced as assets/studio/n.png", () => {
  writes = [];
  const v = validateMediaPayload({ name: "n.png", dataBase64: b64(PNG) });
  const r = writeMedia("x", v, recordingDeps);
  assertEquals(r, { path: "assets/studio/n.png" });
  assertEquals(writes, [{ path: "aside/x/assets/studio/n.png", data: PNG }]);
});

Deno.test("write: an illegal slug refuses by name with zero writes", () => {
  writes = [];
  const v = validateMediaPayload({ name: "n.png", dataBase64: b64(PNG) });
  assertThrows(() => writeMedia("Not A Slug", v, recordingDeps), TypeError, "illegal slug");
  assertThrows(() => writeMedia("../evil", v, recordingDeps), TypeError, "illegal slug");
  assertEquals(writes, [], "nothing written");
});

// ---------- igForSlug: the IG index narrowed to a site's own handles ----------
const INDEX = {
  generatedAt: "2026-10-12T22:19:58.118Z",
  sources: { reportRows: 3, profiles: 3, indexedSlugs: 3 },
  bySlug: {
    "anushka-s-kitchen": { handle: "anushkas_kitchen_", businessName: "Anushka's Kitchen" },
    "blush-blink": { handle: "blushandblink", businessName: "Blush & Blink" },
    "zz-media-twin": { handle: "anushkas_kitchen_", businessName: "a twin site sharing the handle" },
  },
};
let handleCalls: string[] = [];
let indexReads = 0;
const fakeIgDeps = {
  readIgIndex: (): unknown => {
    indexReads++;
    return INDEX;
  },
  listHandles: (slug: string): string[] => {
    handleCalls.push(slug);
    return ["anushkas_kitchen_"];
  },
};

Deno.test("ig: the index is filtered to the handles the slug actually has on disk", () => {
  handleCalls = [];
  indexReads = 0;
  const out = igForSlug("zz-media-test", fakeIgDeps) as {
    generatedAt: string;
    bySlug: Record<string, { handle: string }>;
  };
  assertEquals(handleCalls, ["zz-media-test"], "the handles are listed for exactly this slug");
  assertEquals(indexReads, 1, "the index is read exactly once");
  assertEquals(
    Object.keys(out.bySlug).sort(),
    ["anushka-s-kitchen", "zz-media-twin"],
    "both sites carrying the handle survive, the rest are cut",
  );
  assertEquals(out.bySlug["anushka-s-kitchen"]!.handle, "anushkas_kitchen_");
  assertEquals(out.generatedAt, "2026-10-12T22:19:58.118Z", "the index shape survives the slice");
});

Deno.test("ig: a slug with no handles on disk gets an empty slice, shape intact", () => {
  const out = igForSlug("zz-media-empty", {
    readIgIndex: () => INDEX,
    listHandles: () => [],
  }) as { bySlug: Record<string, unknown> };
  assertEquals(out.bySlug, {});
});

Deno.test("ig: an illegal slug refuses by name before any dep is asked", () => {
  handleCalls = [];
  indexReads = 0;
  assertThrows(() => igForSlug("../evil", fakeIgDeps), TypeError, "illegal slug");
  assertEquals(handleCalls, [], "no listing for a lying slug");
  assertEquals(indexReads, 0, "no index read for a lying slug");
});
