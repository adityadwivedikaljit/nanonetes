// The gallery-band citizen's laws, on a real family site.
//
// 1. INSERT-EQUALS-ENGINE — the catalog's apply produces the SAME bytes the
//    engine's own storefront pass produces (one writer, proven twice).
// 2. ROUND-TRIP — render(extract(region)) is byte-identical on the inserted band.
// 3. REVERT — gallery on → off restores the ORIGINAL document byte-for-byte.
// 4. NO-OP — re-applying identical props writes zero bytes.
// 5. LOUDNESS — an unknown layout and a missing anchor section fail by name.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { applyStorefront, extractStorefront } from "../shared/webnetes.ts";
import { parseGallery } from "../shared/models/webnetes.ts";
import { listComponents } from "../shared/components/catalog.ts";
import {
  GALLERY_BAND_OFF,
  extractGalleryRegion,
  galleryBandDefinition,
} from "../shared/components/gallery-band.ts";

const ROOT = join(import.meta.dirname!, "..");
const SLUG = "anushka-s-kitchen";

function baseHtml(): string {
  return readFileSync(join(ROOT, "aside", SLUG, "index.html"), "utf8");
}

function galleryOn(afterSection: string) {
  return {
    enabled: true,
    heading: "The space",
    afterSection,
    layout: "grid" as const,
    cols: 3,
    images: [{ src: "assets/gallery/1.jpg", alt: "The worktable" }],
  };
}

test("insert-equals-engine: the catalog apply and the engine pass produce identical bytes", () => {
  const html = baseHtml();
  const content = { ...extractStorefront(html, SLUG), gallery: galleryOn("visit") };
  const viaEngine = applyStorefront(html, content, SLUG);
  const props = galleryOn("visit");
  const viaCatalog = galleryBandDefinition.apply(html, props, SLUG);
  assert.equal(viaCatalog, viaEngine);
});

test("round-trip + no-op: the inserted band reproduces itself byte-identically", () => {
  const html = baseHtml();
  const doc1 = galleryBandDefinition.apply(html, galleryOn("visit"), SLUG);
  const region = extractGalleryRegion(doc1, SLUG);
  const props = galleryBandDefinition.extract(doc1, SLUG);
  assert.equal(props.heading, "The space");
  assert.equal(props.afterSection, "visit");
  assert.deepEqual(props.images, [{ src: "assets/gallery/1.jpg", alt: "The worktable" }]);
  assert.equal(galleryBandDefinition.render(props), region);
  assert.equal(galleryBandDefinition.apply(doc1, props, SLUG), doc1);
});

test("revert: gallery on → off restores the ORIGINAL document byte-for-byte", () => {
  const html = baseHtml();
  const doc1 = galleryBandDefinition.apply(html, galleryOn("visit"), SLUG);
  assert.notEqual(doc1, html, "the insertion wrote nothing — the test proves nothing");
  assert.equal(galleryBandDefinition.apply(doc1, GALLERY_BAND_OFF, SLUG), html);
});

test("loudness: the strict content boundary and missing anchors fail by name", () => {
  const html = baseHtml();
  const doc1 = galleryBandDefinition.apply(html, galleryOn("visit"), SLUG);
  // NOTE (doctrine, recorded): the engine's READ path is deliberately lenient —
  // a tampered data-layout coerces to grid (hand-edited HTML still renders).
  // The STRICT boundary is content parsing (what editors and the plane write):
  assert.throws(() => parseGallery({ enabled: true, layout: "bogus" }), /not a known layout/);
  assert.throws(
    () => galleryBandDefinition.apply(html, galleryOn("no-such-section"), SLUG),
    /anchor section "no-such-section" not found/,
  );
});

test("the catalog lists the citizens", () => {
  assert.deepEqual(listComponents(), ["navbar", "gallery-band", "hero"]);
});
