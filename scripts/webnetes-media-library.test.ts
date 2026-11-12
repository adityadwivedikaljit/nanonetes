/**
 * THE MEDIA-MANAGER BATTERY — the site's uploaded pictures as records riding
 * the ASSET-LIBRARY EDGE PATH (/api/assets/<site>), plus the round trip an
 * author actually makes: list → name the alt text → add the picture to the
 * page → compose → extract.
 *
 *   deno test --allow-read=.,.. scripts/webnetes-media-library.test.ts
 *
 * Wix grammar under test (the manual's own labels):
 *   https://support.wix.com/en/article/studio-editor-adding-alt-text-to-images
 *   "Select an image." · "Enter a title for the image in the field." ·
 *   "Edit the alt text ... if you want it to be different from the image's
 *   title." · "Click Done."
 */
import { assert, assertEquals, assertThrows } from "jsr:@std/assert@1";
import {
  effectiveAlt,
  librariesWithMedia,
  MEDIA_LIBRARY,
  mediaFromLibraries,
  mergeMedia,
  parseMediaRecord,
  parseMediaRecords,
  removeMedia,
  upsertMedia,
  type MediaRecord,
} from "../shared/webnetes/studio/media-library.ts";
import { composePage, extractPage } from "../shared/webnetes/layout/page-model.ts";
import { pageModelFromRaw } from "../shared/webnetes/layout/validate.ts";
import { citizen } from "../shared/webnetes/catalog/registry.ts";

const REC: MediaRecord = {
  name: "shot.png",
  path: "assets/studio/shot.png",
  title: "Studio wall",
  alt: "A cream studio wall with a framed print",
  addedAt: 42,
};

// ---------- the record gate: every lie a named TypeError ----------
Deno.test("record: a studio path, title and alt round-trip exactly", () => {
  assertEquals(parseMediaRecord({ ...REC }), REC);
});

Deno.test("record: a title is optional and an absent addedAt reads as 0 (old shelves stay readable)", () => {
  const r = parseMediaRecord({ name: "n.png", path: "assets/studio/shots/n.png" });
  assertEquals(r.title, "");
  assertEquals(r.alt, "");
  assertEquals(r.addedAt, 0);
});

Deno.test("record: a shelf path (one lowercase-kebab folder) is accepted", () => {
  const r = parseMediaRecord({ name: "n.png", path: "assets/studio/shots/n.png" });
  assertEquals(r.path, "assets/studio/shots/n.png");
});

Deno.test("record: an embedded raster data URL is accepted — the edge upload's own form", () => {
  const r = parseMediaRecord({ name: "n.png", path: "data:image/png;base64,iVBORw0KGgo=" });
  assertEquals(r.path, "data:image/png;base64,iVBORw0KGgo=");
});

Deno.test("record: SVG, https, traversal and bare names are refused by name", () => {
  assertThrows(() => parseMediaRecord({ name: "n.svg", path: "data:image/svg+xml;base64,PHN2Zz4=" }), TypeError, "media.path");
  assertThrows(() => parseMediaRecord({ name: "n.png", path: "https://evil.example/n.png" }), TypeError, "media.path");
  assertThrows(() => parseMediaRecord({ name: "n.png", path: "assets/studio/../../n.png" }), TypeError, "media.path");
  assertThrows(() => parseMediaRecord({ name: "../n.png", path: "assets/studio/n.png" }), TypeError, "bare file name");
});

Deno.test("record: over-long name/title/alt refuse by name", () => {
  assertThrows(() => parseMediaRecord({ name: "a".repeat(121) + ".png", path: "assets/studio/n.png" }), TypeError, "media.name");
  assertThrows(() => parseMediaRecord({ name: "n.png", path: "assets/studio/n.png", title: "t".repeat(121) }), TypeError, "media.title");
  assertThrows(() => parseMediaRecord({ name: "n.png", path: "assets/studio/n.png", alt: "a".repeat(501) }), TypeError, "media.alt");
});

Deno.test("shelf: a non-list refuses by name; >200 records refuse by name", () => {
  assertThrows(() => parseMediaRecords({}), TypeError, "expected a list");
  const many = Array.from({ length: 201 }, (_, i) => ({
    name: `n${i}.png`, path: `assets/studio/n${i}.png`, title: "", alt: "", addedAt: i,
  }));
  assertThrows(() => parseMediaRecords(many), TypeError, "over 200 records");
});

Deno.test("the honesty law's reader: authored alt, else the Wix title, else the file name", () => {
  assertEquals(effectiveAlt({ alt: "A wall", title: "Wall", name: "w.png" }), "A wall");
  assertEquals(effectiveAlt({ alt: "   ", title: "Wall", name: "w.png" }), "Wall");
  assertEquals(effectiveAlt({ alt: "", title: "", name: "w.png" }), "w.png");
});

// ---------- upsert / remove: one picture, one record ----------
Deno.test("upsert: a new path appends; the same path edits in place (no duplicate)", () => {
  const first = upsertMedia([], { path: "assets/studio/a.png", name: "a.png", title: "A" });
  assertEquals(first.length, 1);
  const second = upsertMedia(first, { path: "assets/studio/a.png", alt: "An A" });
  assertEquals(second.length, 1);
  assertEquals(second[0]!.alt, "An A");
  assertEquals(second[0]!.title, "A", "an omitted field keeps the stored value");
  const third = upsertMedia(second, { path: "assets/studio/b.png", name: "b.png" });
  assertEquals(third.length, 2);
});

Deno.test("upsert: a full shelf refuses the 201st picture by name", () => {
  const full = Array.from({ length: 200 }, (_, i) => ({
    name: `n${i}.png`, path: `assets/studio/n${i}.png`, title: "", alt: "", addedAt: i,
  }));
  assertThrows(() => upsertMedia(full, { path: "assets/studio/one-too-many.png", name: "one-too-many.png" }), TypeError, "full");
});

Deno.test("remove: one path leaves; a missing path is idempotent", () => {
  const two = [REC, { ...REC, name: "b.png", path: "assets/studio/b.png" }];
  assertEquals(removeMedia(two, REC.path).map((r) => r.name), ["b.png"]);
  assertEquals(removeMedia(two, "assets/studio/nope.png").length, 2);
});

// ---------- the list: stored records joined with the disk truth ----------
Deno.test("merge: a disk file the shelf has never seen appears as a record (title = file, alt empty)", () => {
  const views = mergeMedia([], [{ name: "fresh.png", path: "assets/studio/fresh.png", mtime: 7 }]);
  assertEquals(views.length, 1);
  assertEquals(views[0], {
    name: "fresh.png", path: "assets/studio/fresh.png", title: "fresh.png", alt: "", addedAt: 7, onDisk: true,
  });
});

Deno.test("merge: an authored title/alt survives the disk listing; newest first", () => {
  const views = mergeMedia([REC], [{ name: "shot.png", path: "assets/studio/shot.png", mtime: 42 }]);
  assertEquals(views[0]!.title, REC.title);
  assertEquals(views[0]!.alt, REC.alt);
  assertEquals(views[0]!.onDisk, true);
  const two = mergeMedia([REC, { ...REC, path: "assets/studio/newer.png", addedAt: 99 }], []);
  assertEquals(two.map((r) => r.path), ["assets/studio/newer.png", "assets/studio/shot.png"]);
});

Deno.test("merge: an edge-only data URL stays listed with onDisk false", () => {
  const edge = { ...REC, path: "data:image/png;base64,iVBORw0KGgo=" };
  const views = mergeMedia([edge], []);
  assertEquals(views[0]!.onDisk, false);
});

// ---------- the shelf inside the asset-library payload ----------
Deno.test("shelf: absent means empty; a malformed record is counted and never rendered", () => {
  assertEquals(mediaFromLibraries(undefined), { records: [], invalid: 0 });
  const scan = mediaFromLibraries([
    { name: "Saved Assets", assets: [{ name: "hero" }] },
    { name: MEDIA_LIBRARY, assets: [], media: [REC, { name: "bad.svg", path: "data:image/svg+xml;base64,PHN2Zz4=" }] },
  ]);
  assertEquals(scan.records, [REC]);
  assertEquals(scan.invalid, 1);
});

Deno.test("shelf write: the Media shelf is added without touching saved-section libraries", () => {
  const libs = [{ name: "Saved Assets", assets: [{ name: "hero" }] }];
  const out = librariesWithMedia(libs, [REC]);
  assertEquals(out[0]!.name, "Saved Assets");
  assertEquals(out[0]!.assets, [{ name: "hero" }]);
  assertEquals(out[1]!.name, MEDIA_LIBRARY);
  assertEquals(out[1]!.assets, []);
  assertEquals(out[1]!.media, [REC]);
});

Deno.test("shelf write: an existing Media shelf keeps its assets list and takes the new records", () => {
  const libs = [{ name: MEDIA_LIBRARY, assets: [{ name: "keep" }], media: [] }];
  const out = librariesWithMedia(libs, [REC]);
  assertEquals(out.length, 1);
  assertEquals(out[0]!.assets, [{ name: "keep" }]);
  assertEquals(out[0]!.media, [REC]);
});

// ---------- THE ROUND TRIP: list → alt → insert → compose → extract ----------
Deno.test("round trip: the shelf rides /api/assets as JSON, the record survives, the page carries its alt", () => {
  // 1. the write the panel makes: Media shelf inside the asset-library payload
  const libs = librariesWithMedia([{ name: "Saved Assets", assets: [{ name: "hero" }] }], [REC]);
  // 2. the wire (the edge route's own JSON value), parsed back on read
  const wire = JSON.parse(JSON.stringify({ slug: "zz-media", libraries: libs, savedAt: 1 })) as {
    libraries: unknown;
  };
  const scan = mediaFromLibraries(wire.libraries);
  assertEquals(scan.invalid, 0);
  assertEquals(scan.records, [REC]);
  // 3. the list joins the disk truth (the uploaded bytes are on the shelf)
  const views = mergeMedia(scan.records, [{ name: "shot.png", path: REC.path, mtime: 42 }]);
  const chosen = views[0]!;
  assert(chosen.onDisk);
  // 4. "Add to Page" builds the Image element with the honesty law's alt
  const alt = effectiveAlt(chosen);
  assertEquals(alt, REC.alt);
  const model = pageModelFromRaw({
    title: "Media round trip",
    theme: "beauty",
    layout: "single",
    slots: {
      main: [{ kind: "image", variant: "frame", props: { src: chosen.path, alt, shape: "arch", focal: "" } }],
    },
  });
  const html = composePage(model, citizen);
  assert(html.includes('src="assets/studio/shot.png"'), "the composed page carries the shelf path");
  assert(html.includes(`alt="${REC.alt}"`), "the composed page carries the authored alt");
  // 5. extract recovers the same picture and the same name
  const back = extractPage(html, citizen, "zz-media");
  const section = back.slots.main?.[0];
  assertEquals(section?.kind, "image");
  assertEquals(section?.props["src"], REC.path);
  assertEquals(section?.props["alt"], REC.alt);
  // 6. and the shelf re-reads as the same record (byte-exact JSON value)
  const again = mediaFromLibraries(JSON.parse(JSON.stringify({ libraries: librariesWithMedia([], scan.records) })).libraries);
  assertEquals(again.records, [REC]);
});
