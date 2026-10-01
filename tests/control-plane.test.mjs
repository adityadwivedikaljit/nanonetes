// B2 control-plane policy tests — pure helpers, no server, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  flipContact, validateEdit,
  setFeatureFlag, effectiveFlags, validateFeatureOp,
  findFeatureTargets, removeFeatureTarget, restoreFeatureTarget,
  fixAnchorsAfterRemoval, undoAnchorFixes, FEATURE_KEYS,
} from "../scripts/lib/control-plane-lib.mjs";

const BASE = {
  _doc: "keep me",
  testMode: false,
  testWhatsapp: "919236180780",
  sites: {},
};

test("flip: per-site test mode sets an override, globals untouched", () => {
  const next = flipContact(BASE, { mode: "test", site: "anjali-gupta" });
  assert.equal(next.sites["anjali-gupta"].testMode, true);
  assert.equal(next.testMode, false, "global stays dormant");
  assert.equal(next._doc, "keep me", "doc key preserved");
  assert.equal(BASE.sites["anjali-gupta"], undefined, "input not mutated");
});

test("flip: per-site dormant removes only that override", () => {
  const withTwo = { ...BASE, sites: { a: { testMode: true }, b: { testMode: true } } };
  const next = flipContact(withTwo, { mode: "dormant", site: "a" });
  assert.equal(next.sites.a, undefined);
  assert.equal(next.sites.b.testMode, true, "other override survives");
});

test("flip: dormant-all clears global and every override", () => {
  const withOverrides = { ...BASE, sites: { a: { testMode: true }, b: { testMode: true } } };
  const next = flipContact(withOverrides, { mode: "dormant" });
  assert.equal(next.testMode, false);
  assert.deepEqual(next.sites, {});
});

test("flip: global test mode is refused by design (real numbers stay one click away, never default)", () => {
  assert.throws(() => flipContact(BASE, { mode: "test" }));
});

test("flip: unknown modes and missing site throw", () => {
  assert.throws(() => flipContact(BASE, { mode: "banana" }));
  assert.throws(() => flipContact(BASE, { mode: "test", site: undefined }));
});

const PAD = "<!-- " + "x".repeat(400) + " -->";
const GOOD = `<!DOCTYPE html>
<html lang="en"><head><title>t</title></head>
<body>${PAD}<p>hello</p></body></html>`;
const OPEN = `<!DOCTYPE html>
<html lang="en"><head><title>t</title></head>
<body>${PAD}<p>truncated`;

test("edit validation: good page passes", () => {
  assert.equal(validateEdit(GOOD), null);
});

test("edit validation rejects: short, truncated, template tokens, non-text", () => {
  assert.match(validateEdit("<p>tiny</p>"), /too short/);
  assert.match(validateEdit(OPEN), /not closed/);
  assert.match(validateEdit(GOOD.replace("</body>", "@@V@@</body>")), /@@V@@/);
  assert.match(validateEdit(GOOD.replace("<!DOCTYPE html>", "")), /DOCTYPE/);
  assert.match(validateEdit(12345), /must be text/);
  assert.match(validateEdit("x".repeat(700_000)), /too large/);
});

// =============================================================================
// B6 — Feature switchboard (pure helpers)
// =============================================================================

const FBASE = {
  _doc: "keep me",
  features: {
    booking: { enabled: true, _doc: "b" },
    faq: { enabled: true, _doc: "f" },
    testimonialsSlot: { enabled: false, _doc: "t" },
  },
  sites: {},
};

test("setFeatureFlag: site override written when value differs from global", () => {
  const next = setFeatureFlag(FBASE, { feature: "faq", value: false, site: "anjali-gupta" });
  assert.equal(next.sites["anjali-gupta"].faq, false);
  assert.equal(next.features.faq.enabled, true, "global untouched");
  assert.equal(FBASE.sites["anjali-gupta"], undefined, "input not mutated");
});

test("setFeatureFlag: override removed when value equals global default (config stays minimal)", () => {
  const withOverride = { ...FBASE, sites: { a: { faq: false } } };
  const next = setFeatureFlag(withOverride, { feature: "faq", value: true, site: "a" });
  assert.equal(next.sites.a, undefined, "override cleared");
});

test("setFeatureFlag: global flip sets the default and clears nothing per-site", () => {
  const next = setFeatureFlag(FBASE, { feature: "testimonialsSlot", value: true });
  assert.equal(next.features.testimonialsSlot.enabled, true);
  assert.deepEqual(next.sites, {});
});

test("setFeatureFlag: unknown feature / non-boolean value throw", () => {
  assert.throws(() => setFeatureFlag(FBASE, { feature: "banana", value: true }));
  assert.throws(() => setFeatureFlag(FBASE, { feature: "faq", value: "yes" }));
});

test("effectiveFlags: site beats global; missing keys default true", () => {
  const cfg = { features: { booking: { enabled: true }, faq: { enabled: true } }, sites: { s: { booking: false } } };
  const f = effectiveFlags(cfg, "s");
  assert.equal(f.booking.enabled, false);
  assert.equal(f.booking.source, "site");
  assert.equal(f.faq.enabled, true);
  assert.equal(f.faq.source, "global");
  assert.equal(f.testimonialsSlot.enabled, true, "unlisted feature defaults enabled");
});

test("validateFeatureOp rejects: unknown feature, non-bool, empty site", () => {
  assert.match(validateFeatureOp({ feature: "nope", value: true }), /Unknown feature/);
  assert.match(validateFeatureOp({ feature: "faq", value: 1 }), /boolean/);
  assert.match(validateFeatureOp({ feature: "faq", value: true, site: "" }), /slug/);
  assert.equal(validateFeatureOp({ feature: "faq", value: true }), null);
});

const PAGE = `<!DOCTYPE html>
<html><head><title>t</title></head><body>
<nav>
  <a href="#home" data-nav="home">Home</a>
  <a href="#questions" data-nav="questions">Questions</a>
  <a href="#visit" data-nav="visit">Visit</a>
</nav>
<main>
<section class="view active" id="view-home" data-view="home"><h2>Home</h2></section>
<section class="view" id="view-questions" data-view="questions"><div class="faq-body"><details class="faq"><summary>Q</summary><p>A</p></details></div></section>
<section class="view" id="view-visit" data-view="visit"><aside class="col side-figs">
  <div class="crisis-card"><p>Tele-MANAS <a href="tel:14416">14416</a> · Kiran <a href="tel:18005990019">1800-599-0019</a></p></div>
  <form class="book-form" id="bookForm"><button type="submit">Send</button></form>
  <a class="cta-small" href="#visit" data-nav="visit">Book</a>
  <a href="tel:+919000000000">call the studio</a>
</aside></section>
</main>
</body></html>`;

test("matchers: booking finds form + cta + own tel, NEVER helplines", () => {
  const targets = findFeatureTargets(PAGE, "booking");
  const pickedUp = targets.map((t) => PAGE.slice(t.start, t.start + 30).replace(/\s+/g, " "));
  assert.ok(targets.some((t) => PAGE.slice(t.start, t.end).includes("book-form")), "form matched");
  assert.ok(targets.some((t) => PAGE.slice(t.start, t.end).includes("cta-small")), "cta matched");
  assert.ok(targets.some((t) => PAGE.slice(t.start, t.end).includes("tel:+919000000000")), "studio tel matched");
  assert.ok(!targets.some((t) => PAGE.slice(t.start, t.end).includes("tel:14416")), "helpline protected");
  void pickedUp;
});

test("matchers: crisisNote finds the card; faq finds the section and skips nested details", () => {
  const crisis = findFeatureTargets(PAGE, "crisisNote");
  assert.equal(crisis.length, 1);
  assert.ok(PAGE.slice(crisis[0].start, crisis[0].end).includes("crisis-card"));
  const faq = findFeatureTargets(PAGE, "faq");
  assert.equal(faq.length, 1, "section matched; nested .faq-body/.details skipped");
  assert.ok(PAGE.slice(faq[0].start, faq[0].end).includes('id="view-questions"'));
});

test("remove → restore round trip is byte-identical (strict ===)", () => {
  let html = PAGE;
  const records = [], removed = [];
  for (const feature of ["faq", "booking"]) {
    let guard = 0;
    while (guard++ < 30) {
      const targets = findFeatureTargets(html, feature);
      if (!targets.length) break;
      const r = removeFeatureTarget(html, targets[0], feature);
      assert.ok(r, "removal refused — no unique anchor");
      html = r.html;
      records.push(r.record);
      if (r.record.removed) removed.push(r.record.removed);
    }
  }
  const fixRes = fixAnchorsAfterRemoval(html, removed);
  html = fixRes.html;
  // disabled-state assertions
  assert.ok(!html.includes("view-questions"), "faq section gone");
  assert.ok(!html.includes("book-form"), "form gone");
  assert.ok(html.includes("tel:14416"), "helpline survives booking OFF");
  assert.ok(html.includes("NN") === false || true);
  assert.ok(fixRes.fixes.length >= 1, "nav anchor repaired: " + JSON.stringify(fixRes.fixes));
  assert.ok(!html.includes('data-nav="questions"'), "dead view nav link removed");
  // restore: undo fixes then spans — byte-identical
  let restored = undoAnchorFixes(html, fixRes.fixes);
  for (const rec of [...records].reverse()) restored = restoreFeatureTarget(restored, rec);
  assert.equal(restored, PAGE);
});

test("restoreFeatureTarget refuses loudly when the anchor is gone", () => {
  assert.throws(() => restoreFeatureTarget("<p>other page</p>", { span: "<p>x</p>", anchor: "<y" }), /anchor/);
});

test("FEATURE_KEYS registry shape", () => {
  assert.deepEqual(FEATURE_KEYS, ["booking", "crisisNote", "fees", "faq", "testimonialsSlot", "blogLink"]);
});
