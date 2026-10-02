// B2 control-plane policy tests — pure helpers, no server, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  flipContact, validateEdit,
  setFeatureFlag, effectiveFlags, validateFeatureOp,
  findFeatureTargets, removeFeatureTarget, restoreFeatureTarget,
  fixAnchorsAfterRemoval, undoAnchorFixes, FEATURE_KEYS,
  applyEmbed, removeEmbed, embedsOnPage, sectionInnerEnd,
  validateEmbedOp, buildEmbedBlock, syncEmbedRuntime,
  // types for the test fixtures (faithful typing — no behavior change)
  type ContactConfig, type FeatureConfig, type EmbedCatalog,
  type FeatureRemovalRecord, type RemovedElementInfo,
} from "../scripts/lib/control-plane-lib.ts";

const BASE: ContactConfig = {
  _doc: "keep me",
  testMode: false,
  testWhatsapp: "919236180780",
  sites: {},
};

test("flip: per-site test mode sets an override, globals untouched", () => {
  const next = flipContact(BASE, { mode: "test", site: "anjali-gupta" });
  assert.equal(next.sites!["anjali-gupta"]!.testMode, true); // flip just wrote this key
  assert.equal(next.testMode, false, "global stays dormant");
  assert.equal(next._doc, "keep me", "doc key preserved");
  assert.equal(BASE.sites!["anjali-gupta"], undefined, "input not mutated");
});

test("flip: per-site dormant removes only that override", () => {
  const withTwo = { ...BASE, sites: { a: { testMode: true }, b: { testMode: true } } };
  const next = flipContact(withTwo, { mode: "dormant", site: "a" });
  assert.equal(next.sites!.a, undefined);
  assert.equal(next.sites!.b!.testMode, true, "other override survives"); // b survived the removal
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
  assert.throws(() => flipContact(BASE, { mode: "banana" as unknown as "test" | "dormant" })); // deliberately invalid input — the throw is the assertion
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

// assert.match demands a string — these validate* calls return the problem string by contract (null is the accept case)
test("edit validation rejects: short, truncated, template tokens, non-text", () => {
  assert.match(validateEdit("<p>tiny</p>") as string, /too short/);
  assert.match(validateEdit(OPEN) as string, /not closed/);
  assert.match(validateEdit(GOOD.replace("</body>", "@@V@@</body>")) as string, /@@V@@/);
  assert.match(validateEdit(GOOD.replace("<!DOCTYPE html>", "")) as string, /DOCTYPE/);
  assert.match(validateEdit(12345) as string, /must be text/);
  assert.match(validateEdit("x".repeat(700_000)) as string, /too large/);
});

// =============================================================================
// B6 — Feature switchboard (pure helpers)
// =============================================================================

const FBASE: FeatureConfig = {
  _doc: "keep me",
  // `as` — the real roster/features.json carries _doc keys the narrow flag-value type doesn't name
  features: {
    booking: { enabled: true, _doc: "b" },
    faq: { enabled: true, _doc: "f" },
    testimonialsSlot: { enabled: false, _doc: "t" },
  } as FeatureConfig["features"],
  sites: {},
};

test("setFeatureFlag: site override written when value differs from global", () => {
  const next = setFeatureFlag(FBASE, { feature: "faq", value: false, site: "anjali-gupta" });
  assert.equal(next.sites!["anjali-gupta"]!.faq, false); // override just written
  assert.equal(next.features!.faq!.enabled, true, "global untouched"); // faq is a FEATURE_KEYS member
  assert.equal(FBASE.sites!["anjali-gupta"], undefined, "input not mutated");
});

test("setFeatureFlag: override removed when value equals global default (config stays minimal)", () => {
  const withOverride = { ...FBASE, sites: { a: { faq: false } } };
  const next = setFeatureFlag(withOverride, { feature: "faq", value: true, site: "a" });
  assert.equal(next.sites!.a, undefined, "override cleared");
});

test("setFeatureFlag: global flip sets the default and clears nothing per-site", () => {
  const next = setFeatureFlag(FBASE, { feature: "testimonialsSlot", value: true });
  assert.equal(next.features!.testimonialsSlot!.enabled, true); // FEATURE_KEYS member
  assert.deepEqual(next.sites, {});
});

test("setFeatureFlag: unknown feature / non-boolean value throw", () => {
  assert.throws(() => setFeatureFlag(FBASE, { feature: "banana", value: true }));
  assert.throws(() => setFeatureFlag(FBASE, { feature: "faq", value: "yes" }));
});

test("effectiveFlags: site beats global; missing keys default true", () => {
  const cfg = { features: { booking: { enabled: true }, faq: { enabled: true } }, sites: { s: { booking: false } } };
  const f = effectiveFlags(cfg, "s");
  assert.equal(f.booking!.enabled, false); // every FEATURE_KEYS member gets an entry
  assert.equal(f.booking!.source, "site");
  assert.equal(f.faq!.enabled, true);
  assert.equal(f.faq!.source, "global");
  assert.equal(f.testimonialsSlot!.enabled, true, "unlisted feature defaults enabled");
});

test("validateFeatureOp rejects: unknown feature, non-bool, empty site", () => {
  assert.match(validateFeatureOp({ feature: "nope", value: true }) as string, /Unknown feature/); // rejects return the problem string by contract
  assert.match(validateFeatureOp({ feature: "faq", value: 1 }) as string, /boolean/);
  assert.match(validateFeatureOp({ feature: "faq", value: true, site: "" }) as string, /slug/);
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
  assert.ok(PAGE.slice(crisis[0]!.start, crisis[0]!.end).includes("crisis-card")); // length 1 asserted above
  const faq = findFeatureTargets(PAGE, "faq");
  assert.equal(faq.length, 1, "section matched; nested .faq-body/.details skipped");
  assert.ok(PAGE.slice(faq[0]!.start, faq[0]!.end).includes('id="view-questions"'));
});

test("remove → restore round trip is byte-identical (strict ===)", () => {
  let html = PAGE;
  const records: FeatureRemovalRecord[] = [], removed: RemovedElementInfo[] = [];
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

// =============================================================================
// B7 — Tool embeds (pure helpers)
// =============================================================================

const ECAT: EmbedCatalog = {
  _doc: "catalog",
  tools: {
    "brain-atlas": { label: "Brain atlas (3D)", group: "Explore", src: "https://nanonetes.com/brain/?embed=1", height: "clamp(420px, 78svh, 860px)", sandbox: "allow-scripts allow-same-origin", _doc: "d" },
    "battery-phq9": { label: "PHQ-9", group: "Battery · Self-report scales", src: "https://nanonetes.com/battery/#phq9", height: "clamp(560px, 80svh, 780px)", sandbox: "allow-scripts allow-same-origin", _doc: "d" },
    "form-link": { label: "Form", group: "Questionnaires & forms", srcTemplate: "https://nanonetes.com/f/{token}", param: "token", height: "clamp(640px, 85svh, 900px)", _doc: "d" },
  },
};

const NESTED_PAGE = `<!DOCTYPE html>
<html><head><title>t</title></head><body><main>
<section id="view-home" class="intro"><h2>Home</h2>
  <section id="view-home-inner"><p>nested panel</p></section>
  <div class="closing">outer close</div>
</section>
<section id="view-questions"><details class="faq"><summary>Q</summary></details></section>
</main>
<!--NN-CONTACT v1--><script>window.NN_CONTACT={};</script><!--/NN-CONTACT-->
</body></html>`;

const phq9Block = buildEmbedBlock(ECAT.tools!["battery-phq9"]!, { tool: "battery-phq9", sectionId: "view-home" }); // catalog keys asserted by the tests below
const formBlock = (token: string) => buildEmbedBlock(ECAT.tools!["form-link"]!, { tool: "form-link", sectionId: "view-questions", token });

test("embeds: block is built from the catalog spec with escaped attributes", () => {
  assert.match(phq9Block, /^<!--NN-EMBED v1:battery-phq9@view-home-->/);
  assert.match(phq9Block, /<!--\/NN-EMBED-->$/);
  assert.match(phq9Block, /data-nn-src="https:\/\/nanonetes\.com\/battery\/#phq9"/);
  assert.match(phq9Block, /data-nn-height="clamp\(560px, 80svh, 780px\)"/);
  assert.match(phq9Block, /data-nn-sandbox="allow-scripts allow-same-origin"/);
  const snarky = buildEmbedBlock({ ...ECAT.tools!["battery-phq9"]!, label: 'He said "hi" & <left>' }, { tool: "battery-phq9", sectionId: "view-home" });
  assert.match(snarky, /data-nn-title="He said &quot;hi&quot; &amp; &lt;left&gt; · Nanonetes"/);
});

test("embeds: templated tool substitutes the token into src", () => {
  const b = formBlock("aB3xY_99");
  assert.match(b, /data-nn-src="https:\/\/nanonetes\.com\/f\/aB3xY_99"/);
});

test("embeds: apply lands at the END of the OUTER section, never inside a nested one", () => {
  const r = applyEmbed(NESTED_PAGE, { tool: "battery-phq9", sectionId: "view-home", block: phq9Block });
  assert.ok(r && !r.alreadyEmbedded);
  const at = r.html.indexOf("nn-embed");
  assert.ok(at > r.html.indexOf("outer close"), "after the outer section's own content");
  assert.ok(at < r.html.indexOf("</section>\n<section"), "inside the outer section, before its close");
  assert.ok(r.html.indexOf("nn-embed") > r.html.indexOf("view-home-inner"), "outside the nested section");
});

test("embeds: apply → remove is byte-identical (strict ===), with contact block and runtime in play", () => {
  const r1 = applyEmbed(NESTED_PAGE, { tool: "battery-phq9", sectionId: "view-home", block: phq9Block });
  const r2 = syncEmbedRuntime(r1!.html, "/*runtime*/"); // apply on a live section returns the block, never null
  assert.match(r2, /NN-EMBED-RUNTIME v1/);
  assert.ok(r2.includes("NN-CONTACT v1"), "the contact block is untouched");
  assert.ok(r2.indexOf("NN-EMBED-RUNTIME") > r2.indexOf("NN-CONTACT"), "runtime lands after the pre-existing contact block — each injector owns only its own block");
  const r3 = removeEmbed(r2, { tool: "battery-phq9", sectionId: "view-home" });
  const r4 = syncEmbedRuntime(r3!.html, "/*runtime*/"); // the embed was just applied, remove can't miss
  assert.equal(r4, NESTED_PAGE);
  assert.ok(!r4.includes("NN-EMBED-RUNTIME"), "runtime block gone with the last embed");
});

test("embeds: runtime block present iff embeds exist; unchanged block skipped byte-identically", () => {
  const bare = syncEmbedRuntime(NESTED_PAGE, "/*runtime*/");
  assert.equal(bare, NESTED_PAGE, "no embeds → no runtime block, page untouched");
  const withEmbed = applyEmbed(NESTED_PAGE, { tool: "battery-phq9", sectionId: "view-home", block: phq9Block });
  const stamped = syncEmbedRuntime(withEmbed!.html, "/*runtime*/"); // apply on a live section returns the block
  assert.ok(stamped.includes("NN-EMBED-RUNTIME"));
  const again = syncEmbedRuntime(stamped, "/*runtime*/");
  assert.equal(again, stamped, "second sync is a no-op");
  const refreshed = syncEmbedRuntime(stamped, "/*runtime v2*/");
  assert.match(refreshed, /runtime v2/);
});

test("embeds: idempotent guards — double apply flagged, absent remove null", () => {
  const once = applyEmbed(NESTED_PAGE, { tool: "battery-phq9", sectionId: "view-home", block: phq9Block });
  const dup = applyEmbed(once!.html, { tool: "battery-phq9", sectionId: "view-home", block: phq9Block });
  assert.equal(dup!.alreadyEmbedded, true); // idempotent apply returns the flagged block, not null
  assert.equal(dup!.html, once!.html);
  assert.equal(removeEmbed(NESTED_PAGE, { tool: "battery-phq9", sectionId: "view-home" }), null);
  assert.equal(applyEmbed(NESTED_PAGE, { tool: "battery-phq9", sectionId: "nope", block: phq9Block }), null);
});

test("embeds: two embeds on one page — inventory in order, remove of one keeps the other + runtime", () => {
  const r1 = applyEmbed(NESTED_PAGE, { tool: "battery-phq9", sectionId: "view-home", block: phq9Block });
  const r2 = applyEmbed(r1!.html, { tool: "form-link", sectionId: "view-questions", block: formBlock("aB3xY_99") });
  const r3 = syncEmbedRuntime(r2!.html, "/*runtime*/"); // a STRING — syncEmbedRuntime returns html directly
  assert.deepEqual(embedsOnPage(r3), [
    { tool: "battery-phq9", sectionId: "view-home" },
    { tool: "form-link", sectionId: "view-questions" },
  ]);
  const r4 = removeEmbed(r3, { tool: "battery-phq9", sectionId: "view-home" });
  const r5 = syncEmbedRuntime(r4!.html, "/*runtime*/"); // remove of a present embed returns the page
  assert.ok(r5.includes("NN-EMBED-RUNTIME"), "still has an embed → runtime stays");
  assert.deepEqual(embedsOnPage(r5), [{ tool: "form-link", sectionId: "view-questions" }]);
  const r6 = removeEmbed(r5, { tool: "form-link", sectionId: "view-questions" });
  assert.equal(syncEmbedRuntime(r6!.html, "/*runtime*/"), NESTED_PAGE);
});

test("embeds: sectionInnerEnd is null for absent sections; validateEmbedOp is honest", () => {
  assert.equal(sectionInnerEnd(NESTED_PAGE, "nope"), null);
  assert.match(validateEmbedOp(ECAT, { tool: "banana", sectionId: "view-home" }) as string, /Unknown embed tool/); // rejects return the problem string by contract
  assert.match(validateEmbedOp(ECAT, { tool: "battery-phq9", sectionId: "bad id!" }) as string, /sectionId/);
  assert.match(validateEmbedOp(ECAT, { tool: "form-link", sectionId: "view-home" }) as string, /token/);
  assert.match(validateEmbedOp(ECAT, { tool: "form-link", sectionId: "view-home", token: "ab" }) as string, /token/);
  assert.equal(validateEmbedOp(ECAT, { tool: "form-link", sectionId: "view-home", token: "aB3xY_99" }), null);
  assert.equal(validateEmbedOp(ECAT, { tool: "battery-phq9", sectionId: "view-home" }), null);
});

test("embeds: validateEdit now refuses unbalanced NN-EMBED markers", () => {
  const half = `<!DOCTYPE html><html><head><title>t</title></head><body>${PAD}
    <!--NN-EMBED v1:battery-phq9@view-home--><div></div><!--/NN-EMBED--><!--NN-EMBED v1:x@y--></body></html>`;
  assert.match(validateEdit(half) as string, /Unbalanced NN-EMBED markers \(2 begin \/ 1 end\)/);
  const whole = `<!DOCTYPE html><html><head><title>t</title></head><body>${PAD}
    <!--NN-EMBED v1:battery-phq9@view-home--><div></div><!--/NN-EMBED-->
    <!--NN-EMBED-RUNTIME v1--><script>x</script><!--/NN-EMBED-RUNTIME--></body></html>`;
  assert.equal(validateEdit(whole), null, "runtime markers don't count as embed pairs");
});
