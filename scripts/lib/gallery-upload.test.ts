import { test } from "node:test";
import assert from "node:assert/strict";
import { galleryImageKind, slugifyImageName, galleryImagePath } from "./control-plane-lib.ts";

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
const riffWebp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 1]);
const riffNotWebp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x41, 0x41, 0x41, 0x41, 1]);
const exe = new Uint8Array([0x4d, 0x5a, 0x90, 0x00]);

test("gallery upload: kind by magic bytes — jpg, png, webp; RIFF-not-webp and executables rejected", () => {
  assert.equal(galleryImageKind(jpeg), "jpg");
  assert.equal(galleryImageKind(png), "png");
  assert.equal(galleryImageKind(riffWebp), "webp");
  assert.equal(galleryImageKind(riffNotWebp), null, "RIFF container without WEBP signature is not an image we ship");
  assert.equal(galleryImageKind(exe), null);
  assert.equal(galleryImageKind(new Uint8Array([1, 2, 3])), null);
});

test("gallery upload: filename slugify keeps it URL/git-safe", () => {
  assert.equal(slugifyImageName("My Photo (final) Ähnlich.JPG"), "my-photo-final-ahnlich-jpg");
  assert.equal(slugifyImageName("   ---   "), "photo", "degenerate names collapse to 'photo'");
  assert.equal(slugifyImageName("x".repeat(200)).length <= 60, true, "length-capped");
});

test("gallery upload: destination path gets the TRUE extension and never collides", () => {
  const existing = ["assets/gallery/the-space.jpg"];
  assert.equal(galleryImagePath("The Space", jpeg, existing), "assets/gallery/the-space-2.jpg");
  assert.equal(galleryImagePath("the-space", jpeg, existing), "assets/gallery/the-space-2.jpg", "slug collision also bumps");
  assert.equal(galleryImagePath("corner", png, []), "assets/gallery/corner.png", "extension follows the BYTES, not the name");
  assert.equal(galleryImagePath("virus", exe, []), "", "non-image returns '' — the route 415s it");
});
