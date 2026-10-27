// The Webnetes round-trip law (brief 016 site round): apply(extract(html))
// reproduces every claimed aside byte-for-byte; a no-op apply never drifts;
// a clone re-identities fully and never touches its source (the freeze law).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { composePage } from "../shared/webnetes/layout/page-model.ts";
import { buildCloneContent } from "../shared/webnetes/clone.ts";
import { APPLY_FIELDS } from "../shared/webnetes/storefront.ts";
import {
  IDENTITY_FIELDS,
  WebnetesError,
  applyStorefront,
  discoverAdapter,
  discoverAdapterWith,
  extractStorefront,
  reidentifyPremium,
  type WebnetesStorefront,
} from "../shared/webnetes.ts";

const ROOT = join(import.meta.dirname!, "..");
const MANIFEST = join(ROOT, "aside", "aside-subs.json");
const manifest = JSON.parse(readFileSync(MANIFEST, "utf8")) as { sites: { slug: string }[] };

const claimed = manifest.sites
  .map((s) => s.slug as string)
  .filter((slug) => {
    const f = join(ROOT, "aside", slug!, "index.html");
    if (!existsSync(f)) return false;
    const a = discoverAdapter(readFileSync(f, "utf8"));
    // the raw-engine tests below drive extractStorefront/applyStorefront — the
    // anushka-family engine. Universal-text claims bespoke templates with its
    // own walk; they belong to the fleet law test, not these.
    return a !== null && a.family !== "universal-text";
  });

test("the round-trip law: apply(extract(html)) is byte-identical on every claimed aside", () => {
  assert.ok(claimed.length >= 4, `the anushka-family adapter must claim its pinned structural demo sites (claimed: ${claimed.length})`); // fleet 2026-10-13: premium wave moved the uniform sites to the catalog family (report 079)
  for (const slug of claimed) {
    const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
    const adapter = discoverAdapter(html)!;
    const content = adapter.extract(html, slug);
    const round = adapter.apply(html, content, slug);
    assert.equal(round, html, `${slug}: round-trip broke byte-identity`);
  }
});

test("extraction returns business-truthful content", () => {
  const html = readFileSync(join(ROOT, "aside", "the-cake-boutique", "index.html"), "utf8");
  const c = extractStorefront(html, "the-cake-boutique");
  assert.equal(c.identity.name, "The Cake Boutique");
  assert.ok(c.story.length >= 2, "story sections present");
  for (const s of c.story) assert.ok(s.lines.every((l: string) => typeof l === "string"), "story lines are strings");
});

test("the freeze law: a no-op apply never drifts, not even twice", () => {
  for (const slug of claimed.slice(0, 5)) {
    const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
    const adapter = discoverAdapter(html)!;
    const once = adapter.apply(html, adapter.extract(html, slug), slug);
    const twice = adapter.apply(once, adapter.extract(once, slug), slug);
    assert.equal(once, html, `${slug}: first no-op apply drifted`);
    assert.equal(twice, once, `${slug}: second no-op apply drifted`);
  }
});

test("clone isolation: full re-identity, source frozen, manifest restored", () => {
  const TEMPLATE = "anushka-s-kitchen";
  const NEW = "zz-test-person";
  const sourceBefore = readFileSync(join(ROOT, "aside", TEMPLATE, "index.html"), "utf8");
  const manifestBefore = readFileSync(MANIFEST, "utf8");
  try {
    // the engine, applied the way cliClone applies it — but into a temp copy of
    // the manifest: the test never registers a site into the real manifest
    const html = sourceBefore;
    const adapter = discoverAdapter(html)!;
    const content = adapter.extract(html, TEMPLATE);
    // simulate the clone substitution on the template bytes
    const cloneContent: WebnetesStorefront = {
      ...content,
      slug: NEW,
      identity: { ...content.identity, name: "Meera Kaur", craft: "Clinical Psychologist", city: "Gurgaon", mark: "MK" },
      channel: { routes: [{ kind: "whatsapp", value: "919876543210" }], primary: "whatsapp" },
      // the clone derives the pitch lede from the new identity (cliClone law) —
      // the template's lede embeds the OLD name in authored prose
      pitch: { ...content.pitch, lede: "Meera Kaur practises in Gurgaon — book a direct hour on WhatsApp, no forms, no waiting rooms." },
      // and re-identifies the description the same way (cliClone law): apply
      // now honors authored meta descriptions verbatim, so a clone that kept
      // the template's description would leak the old name into the meta tag
      description: content.description
        .replace(content.identity.name, "Meera Kaur")
        .replace(content.identity.craft, "Clinical Psychologist")
        .replace(content.identity.city, "Gurgaon"),
    };
    // the CLI's real clone path: apply, then the premium footer re-identity
    const rewritten = reidentifyPremium(adapter.apply(html, cloneContent, NEW), cloneContent);
    // full re-identity
    assert.ok(rewritten.includes("Meera Kaur"), "new name present");
    assert.ok(rewritten.includes("919876543210"), "new number present");
    assert.ok(!rewritten.includes("Anushka"), "zero old-name references");
    assert.ok(!rewritten.includes("9969642686"), "zero old-number references");
    // the extraction of the clone re-parses to the new identity
    const rec = extractStorefront(rewritten, NEW);
    assert.equal(rec.identity.name, "Meera Kaur");
    assert.equal(rec.channel.routes[0]!.value, "919876543210");
    // the source is untouched (the freeze law)
    assert.equal(readFileSync(join(ROOT, "aside", TEMPLATE, "index.html"), "utf8"), sourceBefore);
    assert.equal(readFileSync(MANIFEST, "utf8"), manifestBefore, "the manifest was never touched");
  } finally {
    // belt and suspenders: the test writes no files at all — nothing to restore
  }
});


// ---- W4: the gallery (brief 016) -------------------------------------------
const GALLERY_SITE = "the-burrow-interior";

test("gallery: OFF + absent is byte-identical (the law extends to every gallery-less site)", () => {
  for (const slug of claimed) {
    const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
    const sf = extractStorefront(html, slug);
    assert.equal(sf.gallery.enabled, false, `${slug}: no gallery expected`);
    assert.equal(applyStorefront(html, sf, slug), html, `${slug}: gallery-off apply must be byte-identical`);
  }
});

test("gallery: ON renders one deterministic section at its named position", () => {
  const html = readFileSync(join(ROOT, "aside", GALLERY_SITE, "index.html"), "utf8");
  const sf = extractStorefront(html, GALLERY_SITE);
  const withGallery = {
    ...sf,
    gallery: {
      enabled: true, heading: "The space", afterSection: "approach", layout: "grid" as const, cols: 2,
      images: [{ src: "assets/gallery/1.jpg", alt: "The reading corner" }],
    },
  };
  const out1 = applyStorefront(html, withGallery, GALLERY_SITE);
  const out2 = applyStorefront(html, withGallery, GALLERY_SITE);
  assert.equal(out1, out2, "apply is deterministic");
  assert.ok(out1 !== html, "the gallery changes the page");
  // one gallery section, after the approach section, before visit
  const gal = out1.indexOf('data-webnetes-gallery');
  const approachEnd = out1.indexOf('</section>', out1.indexOf('<section class="band" id="approach"'));
  const visitStart = out1.indexOf('<section class="band" id="visit"');
  assert.ok(gal > approachEnd && gal < visitStart, "gallery sits between approach and visit");
  assert.equal((out1.match(/data-webnetes-gallery/g) ?? []).length, 1, "exactly one gallery");
  assert.ok(out1.includes('data-layout="grid"') && out1.includes('data-cols="2"'), "layout vocabulary carried");
  assert.ok(out1.includes('alt="The reading corner"'), "image + alt carried");
  // the story extractor stays blind to the gallery (figure/figcaption, never <p>)
  const reExtracted = extractStorefront(out1, GALLERY_SITE);
  assert.deepEqual(reExtracted.story.map((s) => s.lines), sf.story.map((s) => s.lines), "story lines untouched by the gallery");
});

test("gallery: idempotent round-trip WITH a gallery (extract → apply → same bytes)", () => {
  const html = readFileSync(join(ROOT, "aside", GALLERY_SITE, "index.html"), "utf8");
  const sf = extractStorefront(html, GALLERY_SITE);
  const withGallery = {
    ...sf,
    gallery: {
      enabled: true, heading: "The space", afterSection: "visit", layout: "masonry" as const, cols: 3,
      images: [
        { src: "assets/gallery/1.jpg", alt: "The reading corner" },
        { src: "assets/gallery/2.jpg", alt: "Textiles on the wall" },
      ],
    },
  };
  const once = applyStorefront(html, withGallery, GALLERY_SITE);
  const re = extractStorefront(once, GALLERY_SITE);
  assert.equal(re.gallery.enabled, true, "gallery survives the round-trip");
  assert.equal(re.gallery.layout, "masonry");
  assert.equal(re.gallery.images.length, 2);
  assert.equal(re.gallery.heading, "The space");
  assert.equal(re.gallery.afterSection, "visit");
  const twice = applyStorefront(once, re, GALLERY_SITE);
  assert.equal(twice, once, "second apply is byte-identical (idempotence)");
});

test("gallery: disabling removes the section deterministically", () => {
  const html = readFileSync(join(ROOT, "aside", GALLERY_SITE, "index.html"), "utf8");
  const sf = extractStorefront(html, GALLERY_SITE);
  const withGallery = {
    ...sf,
    gallery: { enabled: true, heading: "G", afterSection: "", layout: "carousel" as const, cols: 3, images: [{ src: "assets/gallery/1.jpg", alt: "x" }] },
  };
  const on = applyStorefront(html, withGallery, GALLERY_SITE);
  const off = { ...withGallery, gallery: { ...withGallery.gallery, enabled: false } };
  const out = applyStorefront(on, off, GALLERY_SITE);
  assert.ok(!out.includes("data-webnetes-gallery"), "gallery removed");
  assert.equal(applyStorefront(out, sf, GALLERY_SITE), out, "back to the byte-identical baseline");
});

// ---- THE ALL-SITES LAW (CEO, 2026-10-10: "if we have a website, all sites
// need to be editable") — EVERY site in the fleet claims an adapter and
// round-trips byte-identically. New sites join via their family adapter or
// the universal-text claim; a site that fails here blocks the build. ----
test("fleet law: all 80 sites claim an adapter and round-trip byte-identically", () => {
  const sites: { slug: string; file: string }[] = [];
  for (const s of JSON.parse(readFileSync(join(ROOT, "aside", "aside-subs.json"), "utf8")).sites) {
    const file = join(ROOT, "aside", s.slug, "index.html");
    if (existsSync(file)) sites.push({ slug: s.slug, file });
  }
  const roster = JSON.parse(readFileSync(join(ROOT, "roster", "sites.json"), "utf8")) as { therapists: { slug: string }[] };
  for (const t of roster.therapists) {
    const file = join(ROOT, "public", "therapists", t.slug, "index.html");
    if (existsSync(file)) sites.push({ slug: t.slug, file });
  }
  assert.ok(sites.length >= 80, `expected the full fleet (≥80), found ${sites.length}`);
  const failures: string[] = [];
  for (const { slug, file } of sites) {
    const html = readFileSync(file, "utf8");
    const adapter = discoverAdapter(html);
    if (!adapter) { failures.push(`${slug}: UNCLAIMED`); continue; }
    try {
      const out = adapter.apply(html, adapter.extract(html, slug), slug);
      if (out !== html) failures.push(`${slug}: not byte-identical`);
    } catch (e) { failures.push(`${slug}: ${(e as Error).message.slice(0, 100)}`); }
  }
  assert.deepEqual(failures, [], `fleet law violated:\n  ${failures.join("\n  ")}`);
});

test("universal adapter: a word edit lands and inline markup survives on a bespoke site", () => {
  const slug = "ask-your-diet";
  const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
  const adapter = discoverAdapter(html)!;
  assert.equal(adapter.family, "universal-text", "the bespoke site is claimed by universal-text");
  const sf = adapter.extract(html, slug);
  const flat = sf.story.flatMap((s) => s.lines);
  if (!flat.length) return; // nothing editable on this page — the law still holds via the fleet test
  const edited = structuredClone(sf);
  const i = edited.story.findIndex((s) => s.lines.length > 0); if (i < 0) return; const sec0 = edited.story[i]!;
  const oldLine = sec0.lines[0]!;
  const story = [...sf.story.slice(0, i), { ...sec0, lines: [oldLine + " EDITED-MARKER", ...sec0.lines.slice(1)] }, ...sf.story.slice(i + 1)];
  const out = adapter.apply(html, { ...edited, story }, slug);
  assert.ok(out.includes("EDITED-MARKER"), "the edit landed");
  assert.ok(!adapter.apply(out, sf, slug).includes("EDITED-MARKER"), "re-applying the original content removes it");
});

// ---------- the facade contract (S-refinement regression net) ----------
// The engine is split into single-responsibility modules (S of SOLID);
// shared/webnetes.ts remains THE public facade. This test pins the surface:
// runtime symbols are checked live; type-only exports are pinned by the
// type-checked import below (deno check fails if any type leaves the facade).
test("facade parity: the public engine surface is complete and stable", async () => {
  const runtimeSymbols = [
    "decode", "encode", "minimalHrefEncode", "waGreeting", "WebnetesError",
    "IDENTITY_FIELDS", "matchOnce", "extractSections",
    "derive", "extractStorefront", "applyStorefront",
    "shippedNavbarVariant", "shippedHeroVariant",
    "extractGallery", "galleryHtml", "applyGallery",
    "reidentifyPremium", "buildCloneContent", "discoverAdapter", "webnetesStorefrontFromRaw",
  ];
  const typeOnly: Array<
    import("../shared/webnetes.ts").Field |
    import("../shared/webnetes.ts").SectionSpan |
    import("../shared/webnetes.ts").WebnetesAdapter |
    import("../shared/webnetes.ts").WebnetesStorefront
  > = [];
  void typeOnly;
  const mod = await import("../shared/webnetes.ts");
  for (const name of runtimeSymbols) {
    assert.ok(name in mod, `facade no longer exports "${name}" — the public surface broke`);
  }
});


// ---------- OCP proof (SOLID O-application): adapter dispatch is order-independent ----------
// The old trapdoor: one ADAPTERS array where the universal fallback had to
// stay LAST or it shadowed every family forever. The new contract: families
// and fallback are separate, and discovery is a pure function whose result
// cannot depend on family registration order.
test("adapter dispatch: families are tried before the fallback, regardless of order", () => {
  const mk = (family: string, claim: boolean): import("../shared/webnetes.ts").WebnetesAdapter => ({
    family,
    scope: "text",
    claims: () => claim,
    extract: (() => { throw new Error("unused"); }) as never,
    apply: (() => { throw new Error("unused"); }) as never,
  });
  const a = mk("family-a", false), b = mk("family-b", true), fb = mk("fallback", true);
  const html = "<html></html>";
  // fallback never consulted when a family claims — even with the fallback FIRST in any list
  assert.equal(discoverAdapterWith([a, b], fb, html)?.family, "family-b");
  assert.equal(discoverAdapterWith([b, a], fb, html)?.family, "family-b");
  // no family claims → the fallback, whoever it is
  assert.equal(discoverAdapterWith([a], fb, html)?.family, "fallback");
  assert.equal(discoverAdapterWith([a], null, html), null, "no family, no fallback → null");
});

// ---------- LSP contract (SOLID L-application, 2026-10-27) ----------
// One interface, one behavioral contract: apply honors the content the
// adapter's own extract returns, and a change the adapter CANNOT render is a
// NAMED failure — never a silent drop. The universal adapter historically
// violated this (live-proven on ask-your-diet: gallery.enabled=true applied
// successfully and rendered nothing). These tests hold every adapter to it.
// (The model is deeply readonly — mutations REBUILD via spreads, per suite idiom.)

const BESPOKE = "ask-your-diet";

test("LSP: adapter scope is declared in the type — structural vs text", () => {
  const family = discoverAdapter(readFileSync(join(ROOT, "aside", "anushka-s-kitchen", "index.html"), "utf8"))!;
  assert.equal(family.scope, "structural", "the anushka family carries full structural scope");
  const text = discoverAdapter(readFileSync(join(ROOT, "aside", BESPOKE, "index.html"), "utf8"))!;
  assert.equal(text.scope, "text", "the universal adapter declares words-only scope");
});

test("LSP: a text adapter never silently drops a change it cannot render", () => {
  const html = readFileSync(join(ROOT, "aside", BESPOKE, "index.html"), "utf8");
  const adapter = discoverAdapter(html)!;
  const base = adapter.extract(html, BESPOKE);

  const expectNamedThrow = (label: string, rebuild: (c: WebnetesStorefront) => WebnetesStorefront) => {
    let threw: unknown = null;
    try { adapter.apply(html, rebuild(base), BESPOKE); } catch (e) { threw = e; }
    assert.ok(threw instanceof WebnetesError, `${label}: must fail as a WebnetesError (got ${threw ? "a foreign throw" : "a SILENT success — the Liskov violation"})`);
    assert.ok(String((threw as Error).message).includes(label), `${label}: the error must name what was dropped`);
  };

  expectNamedThrow("gallery", (c) => ({ ...c, gallery: { ...c.gallery, enabled: true, images: [{ src: "assets/x.jpg", alt: "x" }] } }));
  expectNamedThrow("channel", (c) => ({ ...c, channel: { ...c.channel, routes: [{ kind: "whatsapp", value: "910000000000" }] } }));
  expectNamedThrow("parts", (c) => ({ ...c, parts: { ...c.parts, navbar: "stack" } }));
  expectNamedThrow("identity", (c) => ({ ...c, identity: { ...c.identity, craft: "Changed Craft" } }));
  // discovered by this battery: ask-your-diet's h1 is attributed AND empty —
  // headline edits were silently dropped there; now refused by name
  expectNamedThrow("pitch.headline", (c) => ({ ...c, pitch: { ...c.pitch, headline: c.pitch.headline + " NOPE" } }));
});

test("LSP: the honored set still works — word edits land, no-op round-trips, as-shipped parts pass", () => {
  const html = readFileSync(join(ROOT, "aside", BESPOKE, "index.html"), "utf8");
  const adapter = discoverAdapter(html)!;
  const base = adapter.extract(html, BESPOKE);
  // no-op: byte-identical
  assert.equal(adapter.apply(html, base, BESPOKE), html);
  // "" parts = as-shipped by the model's own semantics — must NOT throw
  adapter.apply(html, { ...base, parts: { navbar: "", hero: "" } }, BESPOKE);
  // a word edit still lands — story lines are the guaranteed honored set
  const story = base.story.map((sec, i) => i === 0 ? { ...sec, lines: sec.lines.map((l, j) => j === 0 ? l + " LSP-PROBE" : l) } : sec);
  const out = adapter.apply(html, { ...base, story }, BESPOKE);
  assert.ok(out.includes("LSP-PROBE"));
});

test("LSP theorem across the registry: a gallery change renders OR throws — never a silent pass", () => {
  for (const slug of [manifest.sites[0]!.slug, BESPOKE]) {
    const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
    const adapter = discoverAdapter(html)!;
    const c = adapter.extract(html, slug);
    const mutated = { ...c, gallery: { ...c.gallery, enabled: true, images: [{ src: "assets/g.jpg", alt: "g" }] } };
    let out: string | null = null;
    try { out = adapter.apply(html, mutated, slug); } catch { /* the text contract */ }
    if (out !== null) {
      assert.ok(out.includes("data-webnetes-gallery"), `${slug}: ${adapter.family} rendered the gallery change`);
    }
    // either path is lawful; a silent unchanged pass would fail the assert above
  }
});

// ---------- D proofs (SOLID D-application, 2026-10-27) ----------
// Dependency direction is a LAW the type system alone cannot hold here, so
// the battery reads the sources and asserts the arrows. Red-first: every
// assertion below failed against the pre-D tree.

const srcOf = (p: string) => readFileSync(join(ROOT, p), "utf8");

test("D: the component contract depends only on the kernel — never the engine facade", () => {
  const src = srcOf("shared/components/types.ts");
  assert.ok(!src.includes('from "../webnetes.ts"'), "the contract must not import the engine facade (whole-engine pull-through)");
});

test("D: component implementations import specific engine modules, never the whole facade", () => {
  for (const f of ["navbar.ts", "hero.ts", "gallery-band.ts"]) {
    const src = srcOf(`shared/components/${f}`);
    assert.ok(!src.includes('from "../webnetes.ts"'), `${f} imports the whole facade — bind the specific module instead`);
  }
});

test("D: the layout engine depends on the citizen ABSTRACTION, not the registry", () => {
  const src = srcOf("shared/webnetes/layout/page-model.ts");
  assert.ok(!src.includes("catalog/registry"), "page-model must not import the concrete registry — inject the lookup");
  // the capability the inversion buys: a page composes through an injected fake
  const fake = {
    kind: "proof",
    variants: ["rows"],
    render: () => '<section data-component="proof"><h2 class="band-title">Fake</h2><p>injected</p></section>',
    extract: () => ({}),
  };
  const page = composePage({ title: "probe", theme: "wellness", layout: "single", slots: { main: [{ kind: "proof", variant: "rows", props: {} }] } }, () => fake);
  assert.ok(page.includes("injected"), "composePage renders through the injected lookup, not the registry");
});

test("D: the five tiers have ONE home", () => {
  for (const p of ["shared/webnetes/layout/page-model.ts", "shared/webnetes/catalog/registry.ts"]) {
    const src = srcOf(p);
    assert.ok(!src.includes("const MEDIA_TIERS = {"), `${p} still defines MEDIA_TIERS locally — the tiers live in tiers.ts`);
  }
});

// ---------- S round 2 (S-B): the clone's content-building is DOMAIN logic ----------
// The CLI shell parses args and touches the filesystem; building a clone's
// storefront from its template is the engine's business and lives in shared,
// where the battery can gate it. Red-first: buildCloneContent didn't exist.

test("clone content-builder: inherits template truth, applies the clone's own facts", () => {
  const html = readFileSync(join(ROOT, "aside", "anushka-s-kitchen", "index.html"), "utf8");
  const tpl = discoverAdapter(html)!.extract(html, "anushka-s-kitchen");
  const content = buildCloneContent(tpl, {
    newSlug: "clone-probe",
    name: "Probe Studio",
    city: "Noida",
    whatsapp: "9876512345",
    craft: "Fine Furniture",
  });
  assert.equal(content.slug, "clone-probe");
  assert.equal(content.identity.name, "Probe Studio");
  assert.equal(content.identity.craft, "Fine Furniture");
  assert.equal(content.identity.city, "Noida");
  assert.equal(content.identity.mark, "PS", "the mark derives from the name's initials");
  assert.equal(content.channel.routes[0]?.kind, "whatsapp");
  assert.equal(content.channel.routes[0]?.value, "919876512345", "the number gets its 91 prefix");
  // the greeting is the CLI's static one, carried verbatim (zero-behavior-change
  // refactor); the name-personalized greeting remains apply's derive-time default
  assert.equal(content.channel.routes[0]?.greeting, "Namaste! I found your page and would like to book a time.");
  assert.equal(content.pitch.headline, tpl.pitch.headline, "the headline inherits when no override");
  assert.deepEqual(content.story, tpl.story.map((s) => ({ ...s })), "story inherits 1:1");
  assert.ok(content.description.includes("Probe Studio"), "the description re-derives for the clone");
  // headline override path
  const overridden = buildCloneContent(tpl, { newSlug: "c2", name: "N", city: "C", whatsapp: "9876512345", headline: "Custom" });
  assert.equal(overridden.pitch.headline, "Custom");
});

// ---------- OCP round 2 (SOLID O-application): the apply pipeline is a table ----------
// The extract side is data-driven (IDENTITY_FIELDS) but the apply side was
// NINE hand-written replaceOnce blocks — a new field meant editing the grammar
// AND the pipeline (modify-not-extend, the laws-dispatcher pattern again).

test("OCP: the apply field table covers every extracted identity field — closure both ways", () => {
  const applyNames = APPLY_FIELDS.map((f) => f.name);
  for (const f of IDENTITY_FIELDS) {
    assert.ok(applyNames.includes(f.name), `field "${f.name}" is extracted but has no apply entry — the pipeline is half-open`);
  }
});

// ---------- dependency law (SOLID D round 2): the components family's allowlist ----------
// shared/components/ may import the KERNEL leaves (errors/encoding), the models,
// and the one documented promotion leaf (webnetes/gallery.ts) — never the
// engine's orchestration modules (storefront/adapters/clone/grammar) or the
// facade. The orchestrator (parts) belongs to the engine family, above both.
test("dependency law: components import kernel leaves and promotions only — never engine orchestration", () => {
  const banned = ["../webnetes.ts", "../webnetes/storefront.ts", "../webnetes/adapters.ts", "../webnetes/clone.ts", "../webnetes/grammar.ts"];
  for (const f of ["navbar.ts", "hero.ts", "gallery-band.ts", "types.ts", "catalog.ts"]) {
    const src = readFileSync(join(ROOT, "shared/components", f), "utf8");
    for (const b of banned) {
      assert.ok(!src.includes(`from "${b}"`), `shared/components/${f} imports ${b} — orchestration must live above the components family`);
    }
  }
});

// ---------- OCP round 3 (SOLID O-application): the channel table ----------
// The latent silent-drop: an anushka apply with an instagram/call route
// succeeded while silently omitting it. The table makes every channel an
// entry — rendered where the template has anchors, refused loudly where it
// cannot.

test("OCP: a route the template cannot render refuses LOUDLY — never a silent drop", () => {
  const html = readFileSync(join(ROOT, "aside", "anushka-s-kitchen", "index.html"), "utf8");
  const adapter = discoverAdapter(html)!;
  const c = adapter.extract(html, "anushka-s-kitchen");
  const withIg = { ...c, channel: { ...c.channel, routes: [...c.channel.routes, { kind: "instagram" as const, value: "@probe" }] } };
  let threw: unknown = null;
  try { adapter.apply(html, withIg as WebnetesStorefront, "anushka-s-kitchen"); } catch (e) { threw = e; }
  assert.ok(threw instanceof WebnetesError, `must refuse loudly (got ${threw ? "a foreign throw" : "a SILENT success"})`);
  assert.ok(String((threw as Error).message).includes("instagram"), "the refusal must name the unrenderable route kind");
});

test("OCP: the universal adapter's honored set is pinned data, carried in refusals", () => {
  const src = readFileSync(join(ROOT, "shared/webnetes/universal-adapter.ts"), "utf8");
  assert.ok(src.includes("UNIVERSAL_HONORED"), "the honored set must be declared as data");
  // the refusal message carries the set (a drifted refusal would omit it)
  const html = readFileSync(join(ROOT, "aside", "ask-your-diet", "index.html"), "utf8");
  const adapter = discoverAdapter(html)!;
  const c = adapter.extract(html, "ask-your-diet");
  const mutated = { ...c, gallery: { ...c.gallery, enabled: true, images: [{ src: "assets/x.jpg", alt: "x" }] } };
  try {
    adapter.apply(html, mutated, "ask-your-diet");
    throw new Error("expected the refusal");
  } catch (e) {
    const msg = String((e as Error).message);
    assert.ok(msg.includes("honored set is ["), "the refusal must carry the honored set");
  }
});
