// The hero citizen's laws, on the real fleet.
//
// 1. SHIPPED ROUND-TRIP — the shipped form of every family site reproduces
//    byte-identically (five chromes, one grammar, 19 sites).
// 2. FLEET NO-OP — re-applying a site's own variant writes zero bytes.
// 3. ROTATION — a variant swap moves ONLY the hero, carries the variant's
//    scoped rule, keeps the engine claiming and EDITING the document.
// 4. IDEMPOTENCE — re-rotating to the current variant writes zero bytes.
// 5. REVERT — the shipped form of the original variant restores the ORIGINAL
//    bytes exactly.
// 6. CROSS-SITE — a chrome travels: a centered site can wear atelier's rule.
// 7. LOUDNESS — missing hero, unknown variants: named failures.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { applyStorefront, discoverAdapter } from "../shared/webnetes.ts";
import { listComponents } from "../shared/components/catalog.ts";
import {
  HERO_VARIANTS,
  extractHero,
  extractHeroRegion,
  renderHeroShipped,
  applyHero,
  restoreHeroShipped,
} from "../shared/components/hero.ts";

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

test("shipped round-trip + fleet no-op: every family site reproduces and re-applies byte-identically", () => {
  const sites = familySites();
  assert.ok(sites.length >= 4, `expected the pinned family (>=4), found ${sites.length}`); // fleet 2026-10-13: premium wave (report 079)
  const chromesSeen = new Set<string>();
  for (const slug of sites) {
    const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
    const region = extractHeroRegion(html, slug);
    const props = extractHero(region, slug);
    chromesSeen.add(props.variant);
    assert.equal(renderHeroShipped(props), region, `hero shipped round-trip drifted in ${slug}`);
    assert.equal(applyHero(html, props, slug, props.variant), html, `no-op drifted in ${slug}`);
  }
  assert.deepEqual(
    [...chromesSeen].sort(),
    [...HERO_VARIANTS].sort(),
    "the fleet must exhibit all five chromes for this law to mean anything",
  );
});

test("rotation: atelier → centered moves only the hero, carries the rule, keeps the engine", () => {
  const html = readFileSync(join(ROOT, "aside", SLUG, "index.html"), "utf8");
  const props = extractHero(html, SLUG);
  const rotated = applyHero(html, props, SLUG, "centered");

  const before = extractHeroRegion(html, SLUG);
  const after = extractHeroRegion(rotated, SLUG);
  assert.equal(rotated.replace(after, "\u0000"), html.replace(before, "\u0000"), "bytes moved outside the hero");
  assert.match(after, /<section class="hero centered">/);
  assert.match(after, /section\.hero\.centered\{[^}]*align-items:center/);
  // engine coexistence: the adapter still claims it, and content editing still lands
  assert.equal(discoverAdapter(rotated)?.family, "anushka");
});

test("engine coexistence: content edits land on a rotated hero", () => {
  const html = readFileSync(join(ROOT, "aside", SLUG, "index.html"), "utf8");
  const props = extractHero(html, SLUG);
  const rotated = applyHero(html, props, SLUG, "split");
  const content = discoverAdapter(rotated)!.extract(rotated, SLUG);
  const edited = {
    ...content,
    pitch: { ...content.pitch, headline: "Rotated, and still editable." },
  };
  const out = discoverAdapter(rotated)!.apply(rotated, edited, SLUG);
  assert.match(out, /<h1>Rotated, and still editable\.<\/h1>/);
  assert.match(out, /section\.hero\.split\{/, "the chrome survived the content edit");
});

test("idempotence + revert: re-rotation writes nothing, restore returns the ORIGINAL bytes", () => {
  const html = readFileSync(join(ROOT, "aside", SLUG, "index.html"), "utf8");
  const props = extractHero(html, SLUG);
  const rotated = applyHero(html, props, SLUG, "ledger");
  assert.equal(applyHero(rotated, props, SLUG, "ledger"), rotated);
  assert.equal(restoreHeroShipped(rotated, props, SLUG), html);
});

test("cross-site: a centered site can wear the atelier rule", () => {
  const slug = "bhavya-makeovers";
  const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
  const props = extractHero(html, slug);
  assert.equal(props.variant, "centered");
  const rotated = applyHero(html, props, slug, "atelier");
  const after = extractHeroRegion(rotated, slug);
  assert.match(after, /<section class="hero atelier">/);
  assert.match(after, /section\.hero\.atelier\{[^}]*max-width:760px/);
  assert.equal(rotated.replace(after, "\u0000"), html.replace(extractHeroRegion(html, slug), "\u0000"));
});

test("loudness + catalog: named failures, three citizens registered", () => {
  assert.throws(() => extractHeroRegion("<main></main>", "x"), /region not found/);
  assert.throws(
    () => applyHero(readFileSync(join(ROOT, "aside", SLUG, "index.html"), "utf8"), extractHero(readFileSync(join(ROOT, "aside", SLUG, "index.html"), "utf8"), SLUG), SLUG, "bogus" as never),
    /unknown variant "bogus"/,
  );
  assert.deepEqual(listComponents(), ["navbar", "gallery-band", "hero"]);
  void HERO_VARIANTS;
});
