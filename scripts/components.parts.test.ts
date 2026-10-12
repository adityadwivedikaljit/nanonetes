// The palette pipeline's laws: parts are DATA, applied content-first,
// structure-last, through ONE orchestrator (plane, editors, CLI).
//
// 1. SHIPPED PIPELINE — extract fills the shipped variants; applying them back
//    through the full pipeline is byte-identical (the fleet law, via parts).
// 2. EXTRACTION TRUTH — each site reports its own shipped chromes.
// 3. ROTATION — naming a variant in parts rotates the hero through the FULL
//    pipeline (content edit + gallery + rotation in one apply), chrome travels,
//    adapter still claims.
// 4. STABILITY — the rotated document re-extracts with the rotated variant
//    (save → load → no drift).
// 5. LOUDNESS — unknown part names fail by name.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { discoverAdapter, extractStorefront } from "../shared/webnetes.ts";
import { applyStorefrontWithParts } from "../shared/components/parts.ts";

const ROOT = join(import.meta.dirname!, "..");
const SLUG = "anushka-s-kitchen";

function familySites(): string[] {
  const out: string[] = [];
  for (const slug of readdirSync(join(ROOT, "aside")).sort()) {
    const p = join(ROOT, "aside", slug, "index.html");
    if (!existsSync(p)) continue;
    const html = readFileSync(p, "utf8");
    if (discoverAdapter(html)?.family === "anushka") out.push(slug);
  }
  return out;
}

test("the shipped pipeline is byte-identical: parts as extracted re-apply to zero bytes", () => {
  for (const slug of familySites()) {
    const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
    const content = extractStorefront(html, slug);
    assert.ok(content.parts.navbar && content.parts.hero, `${slug}: shipped parts must be named`);
    assert.equal(applyStorefrontWithParts(html, content, slug), html, `parts pipeline drifted in ${slug}`);
  }
});

test("extraction truth: each site reports its own chromes", () => {
  const anushka = extractStorefront(readFileSync(join(ROOT, "aside", SLUG, "index.html"), "utf8"), SLUG);
  assert.deepEqual(anushka.parts, { navbar: "site", hero: "atelier" });
  const bhavya = extractStorefront(readFileSync(join(ROOT, "aside", "bhavya-makeovers", "index.html"), "utf8"), "bhavya-makeovers");
  assert.equal(bhavya.parts.hero, "centered");
});

test("rotation through the full pipeline: content edit + gallery + hero chrome in one apply", () => {
  const html = readFileSync(join(ROOT, "aside", SLUG, "index.html"), "utf8");
  const content = extractStorefront(html, SLUG);
  const edited = {
    ...content,
    pitch: { ...content.pitch, headline: "One pipeline, every layer." },
    gallery: { ...content.gallery, enabled: true, heading: "The space", afterSection: "visit", images: [{ src: "assets/gallery/1.jpg", alt: "x" }] },
    parts: { navbar: "site", hero: "split" },
  };
  const out = applyStorefrontWithParts(html, edited, SLUG);
  assert.match(out, /<h1>One pipeline, every layer\.<\/h1>/);
  assert.match(out, /<section class="band gallery" id="gallery" data-webnetes-gallery/);
  assert.match(out, /<section class="hero split">/);
  assert.match(out, /section\.hero\.split\{/);
  assert.equal(discoverAdapter(out)?.family, "anushka");
});

test("stability: the rotated document re-extracts with the rotated variant", () => {
  const html = readFileSync(join(ROOT, "aside", SLUG, "index.html"), "utf8");
  const content = extractStorefront(html, SLUG);
  const rotated = applyStorefrontWithParts(html, { ...content, parts: { navbar: "site", hero: "split" } }, SLUG);
  const reread = extractStorefront(rotated, SLUG);
  assert.deepEqual(reread.parts, { navbar: "site", hero: "split" });
  assert.equal(applyStorefrontWithParts(rotated, reread, SLUG), rotated);
});

test("loudness: an unknown part name fails by name", () => {
  const html = readFileSync(join(ROOT, "aside", SLUG, "index.html"), "utf8");
  const content = extractStorefront(html, SLUG);
  assert.throws(
    () => applyStorefrontWithParts(html, { ...content, parts: { navbar: "site", hero: "bogus" } }, SLUG),
    /unknown variant "bogus"/,
  );
});
