// B5 section helpers — unit tests (node:test, house style).
// The byte-identity law: hide∘show is strict === (no normalization, no trimming).
// Run: deno test tests/section-lib.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  findSectionSpan, hiddenSectionIds, hideSection, showSection, editSectionText,
  swapSectionImage, validateSectionText, validateImageUpload, decodeImageData, MAX_IMAGE_BYTES,
} from "../scripts/lib/control-plane-lib.ts";

const site = (slug: string) => readFileSync(`public/therapists/${slug}/index.html`, "utf8");

test("hide→show round trip is BYTE-identical (anjali, flat site)", () => {
  const html = site("anjali-gupta");
  const hid = hideSection(html, "view-home");
  assert.ok(hid && !hid.alreadyHidden);
  assert.ok(hid.html.includes("NN_SECTION_HIDDEN_START:view-home"));
  const shw = showSection(hid.html, "view-home");
  assert.notEqual(shw, null);
  assert.equal(shw!.html, html); // show of a hidden section returns the restore — notEqual(null) above
});

test("hide→show round trip is BYTE-identical (aprajita, NESTED sections)", () => {
  const html = site("aprajita-khanna");
  for (const id of ["ages", "view-home"]) {
    const hid = hideSection(html, id);
    assert.ok(hid && !hid.alreadyHidden, `hide ${id}`);
    const shw = showSection(hid.html, id);
    assert.notEqual(shw, null);
    assert.equal(shw!.html, html, `round trip ${id}`);
  }
});

test("findSectionSpan honors nesting: span tags are balanced", () => {
  const html = site("aprajita-khanna");
  const span = findSectionSpan(html, "ages");
  assert.ok(span);
  const seg = html.slice(span.start, span.end);
  const opens = (seg.match(/<section\b/gi) || []).length;
  const closes = (seg.match(/<\/section/gi) || []).length;
  assert.equal(opens, closes);
  assert.ok(opens >= 1);
});

test("hide is idempotent-guarded: second hide reports alreadyHidden, HTML untouched", () => {
  const html = site("anjali-gupta");
  const first = hideSection(html, "view-words");
  assert.ok(first && !first.alreadyHidden);
  const second = hideSection(first.html, "view-words");
  assert.ok(second!.alreadyHidden); // idempotent hide returns the alreadyHidden report, never null here
  assert.equal(second!.html, first.html);
});

test("show on a non-hidden section → null; hide on a missing id → null", () => {
  const html = site("anjali-gupta");
  assert.equal(showSection(html, "view-home"), null);
  assert.equal(hideSection(html, "no-such-section"), null);
});

test("editSectionText works on a VISIBLE section and stays section-scoped", () => {
  const html = site("anjali-gupta");
  const marker = "zz-outside-marker";
  const seeded = html.replace("</main>", `<p>${marker}</p></main>`);
  // a string that exists inside view-home — verified live from the section itself
  const span = findSectionSpan(seeded, "view-home");
  const inner = seeded.slice(span!.start, span!.end); // assert-worthy section, always present on the site
  const findText = (inner.match(/<h[1-6][^>]*>([^<]+)</i) || [])[1];
  assert.ok(findText, "view-home has a heading");
  const out = editSectionText(seeded, "view-home", findText, findText + " Edited");
  assert.ok(out!.changed); // the findText was just pulled from this section — edit can't miss
  assert.ok(out!.html.includes(findText + " Edited"));
  assert.ok(out!.html.includes(marker), "content outside the section is untouched");
  assert.equal(editSectionText(seeded, "view-home", "not-present-anywhere", "x")!.changed, false); // section exists — null is only for absent sections
});

test("editSectionText works on a HIDDEN section", () => {
  const html = site("anjali-gupta");
  const hid = hideSection(html, "view-home");
  const out = editSectionText(hid!.html, "view-home", "The Practice", "The Practice, Edited"); // hid non-null (asserted pattern above)
  assert.ok(out && out.changed);
  assert.ok(out.html.includes("The Practice, Edited"));
});

test("swapSectionImage replaces the first img src inside the section only", () => {
  const html = site("anjali-gupta");
  const span = findSectionSpan(html, "view-home");
  assert.ok(/<img\b/.test(html.slice(span!.start, span!.end)), "view-home contains an img");
  const out = swapSectionImage(html, "view-home", "assets/test-swap.jpg");
  assert.ok(out && out.oldSrc);
  assert.ok(out.html.includes(`src="assets/test-swap.jpg"`));
  assert.equal((out.html.match(/test-swap\.jpg/g) || []).length, 1);
  // outside images untouched
  assert.ok(out.html.includes(html.match(/assets\/clinic-sign\.jpg/)![0] as string)); // the fixture always carries this asset
});

// assert.match demands a string — these validate* calls return the problem string by contract (null is the accept case)
test("validateSectionText rejects the dishonest payloads", () => {
  assert.match(validateSectionText("", "x") as string, /empty/);
  assert.match(validateSectionText("   ", "x") as string, /empty/);
  assert.match(validateSectionText(42, "x") as string, /must be strings/);
  assert.match(validateSectionText("a".repeat(501), "x") as string, /too long/);
  assert.match(validateSectionText("a", "x".repeat(5001)) as string, /too long/);
  assert.match(validateSectionText("a", "@@V@@") as string, /@@V@@/);
  assert.equal(validateSectionText("hello", "world"), null);
});

// Synthetic buffers carry the REAL format signatures; the validator's contract
// is magic-vs-extension agreement, not decodability.
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const GIF = Buffer.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0, 0, 0, 0]), Buffer.from("WEBP")]);
const NOT_JPEG = Buffer.from("definitely not an image, just text");
const b64 = (b: Buffer) => `data:application/octet-stream;base64,${b.toString("base64")}`;

test("validateImageUpload accepts real signatures per extension", () => {
  assert.equal(validateImageUpload({ imageData: b64(JPEG), filename: "a.jpg" }), null);
  assert.equal(validateImageUpload({ imageData: b64(JPEG), filename: "a.jpeg" }), null);
  assert.equal(validateImageUpload({ imageData: b64(PNG), filename: "a.png" }), null);
  assert.equal(validateImageUpload({ imageData: b64(GIF), filename: "a.gif" }), null);
  assert.equal(validateImageUpload({ imageData: b64(WEBP), filename: "a.webp" }), null);
  assert.equal(decodeImageData(b64(PNG)).equals(PNG), true);
});

test("validateImageUpload rejects extension/content lies and oversize", () => {
  assert.match(validateImageUpload({ imageData: b64(NOT_JPEG), filename: "a.jpg" }) as string, /magic-byte/);
  assert.match(validateImageUpload({ imageData: b64(PNG), filename: "a.svg" }) as string, /not allowed/);
  assert.match(validateImageUpload({ imageData: b64(PNG), filename: "../evil.png" }) as string, /simple file name/);
  assert.match(validateImageUpload({ imageData: "data:text/plain;base64,", filename: "a.png" }) as string, /empty/);
  assert.match(validateImageUpload({ imageData: "no-comma", filename: "a.png" }) as string, /data: URL/);
  const big = Buffer.alloc(MAX_IMAGE_BYTES + 1, 0x89);
  assert.match(validateImageUpload({ imageData: b64(big), filename: "a.png" }) as string, /limit/);
});
