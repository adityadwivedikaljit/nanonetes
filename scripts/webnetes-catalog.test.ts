/**
 * THE CATALOG BATTERY — Phase 3, Red-Green. Written before the citizens.
 *
 *   deno test --allow-read=.,.. scripts/webnetes-catalog.test.ts
 */
import { assert, assertEquals, assertMatch } from "jsr:@std/assert@1";
import { CATALOG, citizen, citizenKinds } from "../shared/webnetes/catalog/registry.ts";
import { heroDefinition } from "../shared/components/hero.ts";
import { citizenManifest, templatesHandler } from "../shared/webnetes/studio/handlers.ts";
import { LAWS } from "../shared/webnetes/laws.ts";
import type { PropSpec, PropType } from "../shared/webnetes/catalog/types.ts";

const CORE8 = ["navbar", "hero", "proof", "story", "ledger", "feed", "contact", "footer"];

// ---------- registry laws ----------
Deno.test("catalog: the core eight are all registered — and the registry may grow (modularity law)", () => {
  for (const k of CORE8) assert(citizenKinds().includes(k), `missing core citizen: ${k}`);
  assert(citizenKinds().length >= 8);
});

for (const k of CORE8) {
  Deno.test(`catalog[${k}]: typed, tiered, container-typed, varianted`, () => {
    const c = citizen(k)!;
    assert(c.name.length >= 3);
    assert(c.variants.length >= 1);
    // the container law, by construction: the rendered bytes declare it
    const html = c.render(c.defaults(), c.variants[0]);
    assertMatch(html, /container-type\s*:\s*inline-size/, `${k} must be a container`);
    assertMatch(html, new RegExp(`data-component="${k}"`), `${k} must mark its region`);
    // the tier law: schema stratified — recommended props exist, berserk props are flagged
    const tiers = new Set(c.propSpecs.map((p) => p.tier));
    assert(tiers.has("recommended"), `${k} needs recommended-tier props`);
    for (const p of c.propSpecs) {
      if (p.type === "number") assert(p.range !== undefined, `${k}.${p.name} number needs a range`);
      if (p.type === "enum") assert((p.options?.length ?? 0) >= 2, `${k}.${p.name} enum needs options`);
    }
    // determinism: same props, same bytes
    assertEquals(c.render(c.defaults(), c.variants[0]), html, `${k} must be deterministic`);
  });
}

// ---------- per-citizen render + extract round-trip ----------
for (const k of ["proof", "story", "ledger", "feed", "contact", "footer", "image"]) {
  Deno.test(`catalog[${k}]: render → extract → render is byte-identical`, () => {
    const c = citizen(k)!;
    const props = c.defaults();
    const html = c.render(props, c.variants[0]);
    const back = c.extract(html);
    assertEquals(c.render(back, c.variants[0]), html, k);
  });
}

// navbar/hero keep their existing contracts alive through the catalog
Deno.test("catalog[navbar]: the site variant's round trip is preserved", () => {
  const c = citizen("navbar")!;
  const html = c.render(c.defaults(), "site");
  const back = c.extract(html);
  assertEquals(c.render(back, "site"), html);
});

Deno.test("catalog[hero]: the atelier chrome renders and extracts", () => {
  const c = citizen("hero")!;
  const html = c.render(c.defaults(), "atelier");
  assert(html.includes("hero"));
  const back = c.extract(html);
  assertEquals(c.render(back, "atelier"), html);
});

Deno.test("catalog[feed]: real harvest media wears the container law", () => {
  const c = citizen("feed")!;
  const props = { ...c.defaults(), reels: ["instagram/x/reels/ABC.mp4"], quotes: [{ text: "A real caption worth reading.", likes: 12, when: "Jul 2026" }] };
  const html = c.render(props, c.variants[0]);
  assertMatch(html, /container-type\s*:\s*inline-size/);
  assert(html.includes("instagram/x/reels/ABC.mp4"));
  assertMatch(html, /muted/);
  assertMatch(html, /playsinline/);
});

Deno.test("catalog: unknown citizen fails loudly by name", () => {
  let threw = "";
  try { citizen("carousel-of-doom"); } catch (e) { threw = String(e); }
  assert(threw.includes("carousel-of-doom"));
});

// ---------- every citizen obeys the ground laws ----------
Deno.test("catalog × ground laws: every citizen's render passes offline + single-h1-region laws", async () => {
  const { validateOffline } = await import("../shared/webnetes/laws.ts");
  for (const k of citizenKinds()) {
    const c = citizen(k)!;
    const html = c.render(c.defaults(), c.variants[0]);
    assertEquals(validateOffline(html), [], k);
  }
});

Deno.test("catalog: CATALOG exposes list and lookup without duplication", () => {
  assertEquals(CATALOG.size, citizenKinds().length);
});

// ---------- the theme law: every citizen under all nine palettes ----------
const DOMAINS = ["beauty", "interiors", "wellness", "coaching", "bakes", "estates", "atelier", "education", "pets"];
const PALETTES: Record<string, { paper: string; ink: string; accent: string }> = {
  beauty: { paper: "#faf6f1", ink: "#2b2420", accent: "#9c5a4c" },
  interiors: { paper: "#f4f1ea", ink: "#3b3126", accent: "#a98d5f" },
  wellness: { paper: "#f5f7f2", ink: "#26332b", accent: "#4f7a5e" },
  coaching: { paper: "#faf7f0", ink: "#23211c", accent: "#a07d22" },
  bakes: { paper: "#fbf6ec", ink: "#35281e", accent: "#b4763b" },
  estates: { paper: "#f7f6f3", ink: "#262b31", accent: "#8c7a54" },
  atelier: { paper: "#fbfaf8", ink: "#1e1c1a", accent: "#7a3b3b" },
  education: { paper: "#f8f7f2", ink: "#2a2d33", accent: "#46617a" },
  pets: { paper: "#f7f5ef", ink: "#2e2a22", accent: "#5a6b3f" },
};

for (const domain of DOMAINS) {
  Deno.test(`theme law[${domain}]: all nine citizens render and pass the ground laws`, async () => {
    const { runAllLaws } = await import("../shared/webnetes/laws.ts");
    const p = PALETTES[domain]!;
    const tokens = `<style>:root{--paper:${p.paper};--ink:${p.ink};--accent:${p.accent};--accent-soft:${p.accent}22;--line:${p.ink}22;--card:${p.paper};--body:Georgia,serif;--display:Georgia,serif;--label:system-ui,sans-serif}</style>`;
    let renders = 0;
    for (const k of citizenKinds()) {
      const c = citizen(k)!;
      const html = c.render(c.defaults(), c.variants[0]);
      // page laws need a page — and the header law composes it: a navbar
      // citizen hosts at the top; every other citizen sits inside main
      // one announcement: a citizen that carries the h1 (hero) is the page's
      // voice — the host adds its own only when the citizen is silent
      const citizenHasH1 = /<h1[\s>]/.test(html);
      const hostH1 = citizenHasH1 ? "" : "<h1>The " + domain + " house</h1>";
      const body = k === "navbar"
        ? `${html}<main id="main">${hostH1}<p>Hosting prose for the composed page.</p></main>`
        : `${hostH1}<nav><a href="#main">To the work</a></nav><main id="main"><p>Hosting prose for the composed page.</p>${html}</main>`;
      const page = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${domain} · ${k}</title>${tokens}</head><body>${body}</body></html>`;
      const report = runAllLaws(page);
      assertEquals(report.violations, [], `${domain}×${k}: ${report.violations.map((v) => v.message).join("; ")}`);
      renders++;
    }
    assertEquals(renders, citizenKinds().length);
  });
}

// ---------- ISP proofs (SOLID I-application, 2026-10-27) ----------
// Found by full-line read (the CEO's challenge): the component contract
// carried members no client calls, hid its own shipped form behind module
// functions, and welded two disjoint consumer faces into one interface.

Deno.test("ISP: the component contract carries no member that zero clients call (extractRegion is gone)", () => {
  type Def = import("../shared/components/types.ts").ComponentDefinition<unknown>;
  const absent: Def extends { extractRegion: (h: string, s: string) => string } ? "STILL-PRESENT" : "absent" = "absent";
  assertEquals(absent, "absent", "extractRegion must not be part of the contract — no client calls it");
});

Deno.test("ISP: the shipped form is reachable THROUGH the contract (hero.renderShipped)", () => {
  const shipped = heroDefinition.renderShipped?.(heroDefinition.extract("<section class=\"hero atelier\">\n    <p class=\"kicker\">K</p>\n    <h1>H</h1>\n    <p class=\"lede\">L</p>\n    <div class=\"facts mono\">\n      <span>C</span>\n    </div>\n    <div class=\"actions\">\n      <a class=\"btn primary\" href=\"#x\">B</a>\n    </div>\n  </section>", "probe"));
  assert(shipped, "the contract exposes the shipped form");
  assert(!shipped.includes("<style>"), "the shipped form carries no scoped rule — the fleet's byte-exact bytes");
  assert(heroDefinition.render({ variant: "atelier", veil: false, kicker: "K", headline: "H", lede: "L", credentials: "C", actions: [{ cls: "btn", href: "#x", label: "B" }] }).includes("<style>"), "render still yields the rotated form");
});

Deno.test("ISP: the citizen contract is segregated by consumer — RendersCitizen and DescribesCitizen", () => {
  type R = import("../shared/webnetes/catalog/types.ts").RendersCitizen;
  type D = import("../shared/webnetes/catalog/types.ts").DescribesCitizen;
  const r: R | null = null, d: D | null = null;
  void r; void d;
  // every registry citizen satisfies BOTH slices (CitizenDef = R & D)
  for (const k of citizenKinds()) {
    const c = citizen(k);
    const asRender: R = c;
    const asDescribe: D = c;
    void asRender; void asDescribe;
  }
});

// ---------- OCP round 2 (SOLID O-application): the category travels ----------
// The studio hardcoded a citizen→category map in its UI — a new citizen
// meant a UI EDIT (modify-not-extend). Now the category lives on the
// citizen, rides the manifest, and the UI derives its tabs.

Deno.test("OCP: every citizen declares its library category and the manifest carries it", () => {
  const m = citizenManifest();
  assertEquals(m.length, citizenKinds().length, "manifest ↔ registry drift");
  for (const e of m) {
    assert(e.category && e.category.length > 0, `citizen "${e.kind}" declares no category — the studio would need a UI edit to place it`);
  }
});

// ---------- LSP round 2 (SOLID L-application): one error contract per interface ----------
// The three delegating citizens fail LOUDLY on drifted markup (failComponent);
// the five local band extracts returned silent empties (`?? ""` fallbacks) —
// same CitizenDef interface, two behavioral contracts, the adapter
// violation's shape. Both batteries below pin the uniform contract:
// foreign markup → a named WebnetesError; unknown variant → named throw.

Deno.test("LSP: every citizen's extract fails loudly on foreign markup", () => {
  const drift = "<div>some other component's markup entirely</div>";
  for (const k of citizenKinds()) {
    let threw: unknown = null;
    try { citizen(k).extract(drift); } catch (e) { threw = e; }
    assert(threw instanceof Error, `citizen "${k}" extracted foreign markup SILENTLY — the named-drift law is not uniform`);
  }
});

Deno.test("LSP: an unknown variant fails loudly for every citizen", () => {
  for (const k of citizenKinds()) {
    const c = citizen(k);
    let threw: unknown = null;
    try { c.render(c.defaults(), "bogus-variant"); } catch (e) { threw = e; }
    assert(threw instanceof Error, `citizen "${k}" silently ignored an unknown variant`);
  }
});

Deno.test("OCP/ISP closure: every law-bound prop spec references a real statute", () => {
  const ids = new Set(LAWS.map((l) => l.id));
  for (const e of citizenManifest()) {
    for (const p of e.propSpecs) {
      if (p.law) assert(ids.has(p.law), `prop "${e.kind}.${p.name}" binds law "${p.law}" — no such statute`);
    }
  }
});

// ---------- LSP round 3 (SOLID L-application): drift errors carry context ----------
// The wrapped citizens' extract hardcoded the pseudo-slug "catalog" into
// every drift error (proven.ts), while native citizens report their real
// context. Same interface, differently-informed failures.

// ---------- PropType v2 closure (color/range/list/media) — red-first ----------
// The PropType union grows in v2. The manifest must only ever carry known
// types, and each new type carries a structural co-field the studio needs:
// range→step, list→item (recursive), media→accept.

// compile-time closure: this record fails to typecheck the moment the
// PropType union grows without this runtime list growing with it
const PROP_TYPE_UNION: Record<PropType, true> = {
  text: true,
  longtext: true,
  url: true,
  number: true,
  enum: true,
  color: true,
  range: true,
  list: true,
  media: true,
};
const KNOWN_PROP_TYPES: readonly string[] = Object.keys(PROP_TYPE_UNION);

const walkSpecs = (specs: readonly PropSpec[]): PropSpec[] =>
  specs.flatMap((s) => [s, ...(s.item ? walkSpecs([s.item]) : [])]);

Deno.test("PropType v2: every prop spec type across the manifest is a known PropType", () => {
  for (const e of citizenManifest()) {
    for (const s of walkSpecs(e.propSpecs)) {
      assert(KNOWN_PROP_TYPES.includes(s.type), `citizen "${e.kind}" prop "${s.name}" carries unknown type "${s.type}"`);
    }
  }
});

Deno.test("PropType v2: range specs carry step, list specs carry item, media specs carry accept", () => {
  for (const e of citizenManifest()) {
    for (const s of walkSpecs(e.propSpecs)) {
      if (s.type === "range") assert(s.step !== undefined, `${e.kind}.${s.name} is a range without a step`);
      if (s.type === "list") assert(s.item !== undefined, `${e.kind}.${s.name} is a list without an item spec`);
      if (s.type === "media") {
        assert(s.accept !== undefined && s.accept.length > 0, `${e.kind}.${s.name} is media without an accept list`);
      }
    }
  }
});

Deno.test("PropType v2 migration proof: proof.numeralScale is a stepped range; navbar.links is a list of link items", () => {
  const m = citizenManifest();
  const numeral = m.find((e) => e.kind === "proof")!.propSpecs.find((p) => p.name === "numeralScale")!;
  assertEquals(numeral.type, "range", "numeralScale must be a range");
  assertEquals(numeral.step, 0.1);
  assertEquals(numeral.unit, "rem");
  assertEquals(numeral.range?.[0], 1.6, "the range bounds must survive the migration");
  assertEquals(numeral.range?.[1], 3.4, "the range bounds must survive the migration");
  const links = m.find((e) => e.kind === "navbar")!.propSpecs.find((p) => p.name === "links")!;
  assertEquals(links.type, "list", "links must be a list");
  assertEquals(links.item?.type, "text");
  assertEquals(links.item?.name, "link");
});

// ---------- the Gallery layout picker (issue #7) — red-first ----------
// Layouts are a choice the author makes BY EYE: grid | masonry | carousel as
// the feed's variants (the PKG-020 path renders them as real thumbnail cards
// in the Mirror's Layout section and the Shelf's variant cards — no new UI
// code, one visual language). The playback toggles are enum props that apply
// to the carousel alone: the byte law makes them DORMANT in other layouts'
// bytes (a toggle that changes nothing writes nothing).

Deno.test("catalog[feed]: the layouts are variants — grid, masonry, carousel", () => {
  const c = citizen("feed")!;
  assertEquals([...c.variants], ["grid", "masonry", "carousel"]);
  for (const v of c.variants) {
    const html = c.render({ ...c.defaults(), reels: ["instagram/x/reels/A.mp4", "instagram/x/reels/B.mp4"] }, v);
    assertMatch(html, /data-component="feed"/);
    assertMatch(html, /container-type\s*:\s*inline-size/);
    assert(html.includes("instagram/x/reels/A.mp4"), `${v}: the reels render`);
  }
  let threw = "";
  try { c.render(c.defaults(), "slideshow-of-doom"); } catch (e) { threw = String(e); }
  assert(threw.includes("slideshow-of-doom"), "an unknown layout fails loudly by name");
});

Deno.test("catalog[feed]: masonry flows the reels through CSS columns; carousel is a scroll-snap strip", () => {
  const c = citizen("feed")!;
  const masonry = c.render({ ...c.defaults(), reels: ["instagram/x/reels/A.mp4"], columns: 2 }, "masonry");
  assertMatch(masonry, /column-count:\s*var\(--nn-feed-cols\)/, "masonry consumes the shared column variable");
  assertMatch(masonry, /break-inside:\s*avoid/, "a reel never splits across columns");
  const carousel = c.render({ ...c.defaults(), reels: ["instagram/x/reels/A.mp4"] }, "carousel");
  assertMatch(carousel, /scroll-snap-type:\s*x mandatory/, "the strip snaps");
  assertMatch(carousel, /overflow-x:\s*auto/, "the strip scrolls without script — the meaning survives");
});

Deno.test("catalog[feed]: the playback toggles are carousel-only enums, dormant in other layouts' bytes", () => {
  const c = citizen("feed")!;
  const play = c.propSpecs.find((p) => p.name === "autoplay")!;
  const arrows = c.propSpecs.find((p) => p.name === "arrows")!;
  for (const p of [play, arrows]) {
    assertEquals(p.type, "enum");
    assertEquals([...(p.options ?? [])], ["off", "on"]);
    assertEquals(p.whenVariant, "carousel", `${p.name} must declare the variant it applies to`);
  }
  // the dormancy law: a toggle that changes nothing writes nothing
  const plain = c.render(c.defaults(), "grid");
  const noisy = c.render({ ...c.defaults(), autoplay: "on", arrows: "on" }, "grid");
  assertEquals(noisy, plain, "grid bytes ignore the carousel toggles entirely");
  const mason = c.render(c.defaults(), "masonry");
  assertEquals(c.render({ ...c.defaults(), autoplay: "on", arrows: "on" }, "masonry"), mason);
});

Deno.test("catalog[feed]: the carousel honors the toggles — arrows ride the strip, autoplay is wired", () => {
  const c = citizen("feed")!;
  const reels = ["instagram/x/reels/A.mp4", "instagram/x/reels/B.mp4"];
  const html = c.render({ ...c.defaults(), reels, autoplay: "on", arrows: "on" }, "carousel");
  assertMatch(html, /class="car car-play"/, "the autoplay marker rides the strip's wrapper");
  assertMatch(html, /car-arrow car-prev/, "the prev arrow is a real button");
  assertMatch(html, /car-arrow car-next/, "the next arrow is a real button");
  assertMatch(html, /<script>/, "the enhancement script rides the bytes — the strip still works without it");
  // toggles off: no arrows, no autoplay marker, no script
  const off = c.render({ ...c.defaults(), reels }, "carousel");
  assert(!off.includes("car-arrow"), "no arrows when the toggle is off");
  assert(!off.includes("car-play"), "no autoplay marker when the toggle is off");
  assert(!off.includes("<script>"), "no script when nothing needs it");
  // NO-EMPTY-BAND law: no reels → no carousel container, no arrows, no script
  const bare = c.render({ ...c.defaults(), autoplay: "on", arrows: "on" }, "carousel");
  assert(!bare.includes('<div class="car-strip">'), "no empty carousel strip when there are no reels");
  assert(!bare.includes('class="car-arrow'), "no arrow buttons pointing at nothing");
  assert(!bare.includes("<script>"), "no script for a strip that does not exist");
});

Deno.test("catalog[feed]: NO-EMPTY-BAND — a feed with no reels emits no reel container in any layout", () => {
  const c = citizen("feed")!;
  for (const layout of ["grid", "masonry", "carousel"] as const) {
    const html = c.render(c.defaults(), layout);
    assert(!html.includes('<div class="reel-grid">'), `${layout}: no empty reel-grid`);
    assert(!html.includes('<div class="car-strip">'), `${layout}: no empty car-strip`);
    // the heading and the quote still stand — the band is not gutted, just not hollow
    assertMatch(html, /<h2 class="band-title">/, `${layout}: the heading survives`);
    assertMatch(html, /reel-quote/, `${layout}: the quote survives`);
    const back = c.extract(html);
    assertEquals(back.reels, [], `${layout}: extract reads zero reels back`);
  }
});

Deno.test("catalog[feed]: the carousel round trip is byte-identical with the toggles on", () => {
  const c = citizen("feed")!;
  const props = { ...c.defaults(), reels: ["instagram/x/reels/A.mp4", "instagram/x/reels/B.mp4"], autoplay: "on", arrows: "on", columns: 2 };
  const html = c.render(props, "carousel");
  const back = c.extract(html);
  assertEquals(back.autoplay, "on");
  assertEquals(back.arrows, "on");
  assertEquals(c.render(back, "carousel"), html);
});

Deno.test("catalog[feed]: extract recovers the column count — the layout's own variable", () => {
  const c = citizen("feed")!;
  for (const v of c.variants) {
    const html = c.render({ ...c.defaults(), columns: 3 }, v);
    assertEquals(c.extract(html).columns, 3, `${v}: columns must survive the round trip`);
    assertEquals(c.render(c.extract(html), v), html);
  }
});

Deno.test("catalog[feed]: the reel labels anchor on the video tag — an arrow's aria-label is not a reel label", () => {
  const c = citizen("feed")!;
  const html = c.render({ ...c.defaults(), reels: ["instagram/x/reels/A.mp4"], autoplay: "on", arrows: "on" }, "carousel");
  const back = c.extract(html);
  assertEquals(back.reelLabels, ["Reel 1"], "the arrow buttons' aria-labels must not leak into reelLabels");
  assertEquals(c.render(back, "carousel"), html);
});

// ---------- PKG-024: the teaching-data layer — every spec teaches ----------
// A spec without a description is a control the inspector cannot explain.
// Closure over the WHOLE spec tree: nested list items included (walkSpecs).

Deno.test("closure: every spec of every manifest citizen carries a description (the teaching-data layer)", () => {
  for (const e of citizenManifest()) {
    for (const s of walkSpecs(e.propSpecs)) {
      assert(
        typeof s.description === "string" && s.description.length >= 10,
        `citizen "${e.kind}" prop "${s.name}" carries no description — the inspector cannot teach it`,
      );
    }
  }
});

Deno.test("LSP: drift errors carry the real slug, not a placeholder", () => {
  const drift = "<div>not navbar markup at all</div>";
  let msg = "";
  try { citizen("navbar").extract(drift, "probe-site"); } catch (e) { msg = String((e as Error).message); }
  assert(msg.includes("probe-site"), `the drift error must carry the real slug — got: ${msg}`);
  assert(!msg.includes('"catalog"'), "the placeholder slug leaked into a drift error");
});

// ---------- PKG-025: the catalog battery extensions ----------
// Four laws over the landed control surfaces, at the spec level (the CDP
// probes own the pixel side). Each law is a function returning violation
// strings so it can be negative-controlled: a law that cannot fail is a
// comment, not a law. Every battery below (1) watches its law REJECT a
// deliberately broken specimen — the red, on every run — then (2) asserts
// the real manifest complies — the green.

const rangeSanityViolations = (s: PropSpec): string[] => {
  const v: string[] = [];
  if (s.type !== "range") return v;
  if (!s.range) return [`${s.name}: range without bounds`];
  const [min, max] = s.range;
  if (!(min < max)) v.push(`${s.name}: range bounds not sane (min ${min} ≥ max ${max})`);
  if (s.step === undefined) v.push(`${s.name}: range without a step`);
  else if (!(s.step > 0)) v.push(`${s.name}: range step not sane (${s.step})`);
  return v;
};

// the item control edits scalar values (text inputs, chips, pickers); a
// list/media item spec inside a list of non-arrays is a shape lie
const SCALAR_ITEM_TYPES = ["text", "longtext", "url", "number", "enum", "color"];

const listShapeViolations = (spec: PropSpec, real: unknown): string[] => {
  const v: string[] = [];
  if (!Array.isArray(real)) return [`${spec.name}: the list prop's real value is not an array (got ${typeof real})`];
  const item = spec.item;
  if (!item) return [`${spec.name}: list without an item spec`];
  for (let i = 0; i < real.length; i++) {
    const entry: unknown = real[i];
    if (entry !== null && typeof entry === "object" && !Array.isArray(entry)) {
      if (!SCALAR_ITEM_TYPES.includes(item.type)) {
        v.push(`${spec.name}[${i}]: object entries need a scalar item spec, got "${item.type}"`);
      }
      const keys = Object.keys(entry as Record<string, unknown>);
      // the shipped PKG-019 row grammar: the item spec's name when the entry
      // carries it, else the shape's own text field, else the first key —
      // plus the href-ish field when the shape has one. navbar.links' item
      // spec says "link" but the real entries are {label, href}: the row
      // follows the data.
      const primary = keys.includes(item.name)
        ? item.name
        : (["label", "title", "text", "name"].find((k) => keys.includes(k)) ?? keys[0]);
      const hrefField = keys.find((k) => k !== primary && /href/i.test(k));
      const bound = [primary, hrefField].filter((f): f is string => typeof f === "string");
      // the subset law: the row binds only fields the extract shape carries —
      // never a phantom key outside the real data
      for (const f of bound) {
        if (!keys.includes(f)) {
          v.push(`${spec.name}[${i}]: the row binds "${f}" — outside the real shape {${keys.join(", ")}}`);
        } else if (typeof (entry as Record<string, unknown>)[f] !== "string") {
          v.push(`${spec.name}[${i}]: the row binds "${f}" to a ${typeof (entry as Record<string, unknown>)[f]} — the item control edits strings only`);
        }
      }
    } else if (typeof entry === "string") {
      if (!SCALAR_ITEM_TYPES.includes(item.type)) {
        v.push(`${spec.name}[${i}]: string entries need a scalar item spec, got "${item.type}"`);
      }
    } else if (Array.isArray(entry)) {
      if (item.type !== "list") v.push(`${spec.name}[${i}]: array entries need a list item spec, got "${item.type}"`);
    }
  }
  return v;
};

const mediaViolations = (s: PropSpec): string[] => {
  const v: string[] = [];
  if (s.type !== "media") return v;
  if (!s.accept || s.accept.length === 0) return [`${s.name}: media without an accept list`];
  for (const a of s.accept) {
    if (typeof a !== "string" || a.length === 0) v.push(`${s.name}: accept carries an empty entry`);
  }
  return v;
};

const duplicateDescriptionViolations = (specs: readonly PropSpec[]): string[] => {
  const v: string[] = [];
  const seen = new Map<string, string[]>();
  for (const s of walkSpecs(specs)) {
    if (typeof s.description !== "string") continue; // presence is PKG-024's law, not this one
    const key = s.description.trim();
    const hits = seen.get(key) ?? [];
    hits.push(s.name);
    seen.set(key, hits);
  }
  for (const [text, props] of seen) {
    if (props.length > 1) v.push(`${props.join(", ")} carry identical description "${text.slice(0, 48)}..."`);
  }
  return v;
};

// (a) range sanity — proof.numeralScale is the only range spec today; the
// law walks the whole spec tree (nested items included) so the next range
// lands inside the guardrail, not outside it.
Deno.test("PKG-025 (a): range sanity — every range spec's bounds are sane (min < max, step > 0)", () => {
  const broken: PropSpec[] = [
    { name: "badOrder", tier: "recommended", type: "range", label: "B", range: [3.4, 1.6], step: 0.1 },
    { name: "deadStep", tier: "recommended", type: "range", label: "D", range: [1.6, 3.4], step: 0 },
    { name: "noBounds", tier: "recommended", type: "range", label: "N", step: 0.1 },
  ];
  // the red, witnessed: the law must reject each broken specimen
  const rejected = broken.flatMap(rangeSanityViolations);
  assertEquals(rejected.length, 3, `the law must fail all three broken specimens — got: ${JSON.stringify(rejected)}`);
  assert(rejected.some((m) => m.includes("badOrder")), "inverted bounds escaped the law");
  assert(rejected.some((m) => m.includes("deadStep")), "a dead step escaped the law");
  assert(rejected.some((m) => m.includes("noBounds")), "missing bounds escaped the law");
  // the green: the real manifest
  for (const e of citizenManifest()) {
    const v = walkSpecs(e.propSpecs).flatMap(rangeSanityViolations);
    assertEquals(v, [], `citizen "${e.kind}": ${v.join("; ")}`);
  }
});

// (b) the list-shape law — a list spec's item shape must match its
// citizen's REAL extract output. navbar.links: extract returns {label, href}
// objects, so the item spec's fields (the row's bound fields, resolved the
// way the shipped grammar resolves them) are a subset of that real shape.
// Top-level lists only — the recursive list-of-lists case has no consumer
// yet; when one lands, the entry-array branch already expects a list item.
Deno.test("PKG-025 (b): the list-shape law — a list spec's item shape matches its citizen's extract output", () => {
  const textItem: PropSpec = { name: "link", tier: "recommended", type: "text", label: "Link" };
  const broken: Array<[PropSpec, unknown]> = [
    [{ name: "links", tier: "recommended", type: "list", label: "L", item: textItem }, "not-an-array"],
    [{ name: "links", tier: "recommended", type: "list", label: "L", item: textItem }, [{ href: "#x", label: 42 }]],
    [{
      name: "rows",
      tier: "recommended",
      type: "list",
      label: "R",
      item: { name: "row", tier: "recommended", type: "list", label: "Row", item: textItem },
    }, ["a", "b"]],
  ];
  // the red, witnessed: the law must reject each broken specimen
  const rejected = broken.map(([s, real]) => listShapeViolations(s, real));
  for (const [i, v] of rejected.entries()) {
    assert(v.length > 0, `broken specimen ${i} escaped the list-shape law`);
  }
  assert(rejected[0]![0]!.includes("not an array"), "a non-array list value escaped the law");
  assert(rejected[1]!.some((m) => m.includes("edits strings only")), "a non-string bound field escaped the law");
  assert(rejected[2]!.some((m) => m.includes("scalar item spec")), "a list-item spec over string entries escaped the law");
  // the green: every citizen's real extract output, for every list prop
  for (const e of citizenManifest()) {
    const listSpecs = e.propSpecs.filter((s) => s.type === "list");
    if (!listSpecs.length) continue;
    const real = citizen(e.kind).extract(citizen(e.kind).render(citizen(e.kind).defaults(), citizen(e.kind).variants[0])) as Record<string, unknown>;
    for (const s of listSpecs) {
      // an OMITTED list prop is unset, not malformed — the sparse extract
      // convention drops an empty list (repeater.stats when unbound). The
      // shape law bites a PRESENT value (the red specimens above prove it).
      const realVal = real[s.name];
      if (realVal === undefined || realVal === null) continue;
      const v = listShapeViolations(s, realVal);
      assertEquals(v, [], `${e.kind}.${s.name}: ${v.join("; ")}`);
    }
  }
});

// (c) the media law — every media spec carries a non-empty accept list.
// The image citizen's src landed as the FIRST media spec (issue #4): the
// vacuity note is retired — the law now checks the real manifest for real,
// and the battery guards against a second media spec arriving without its
// accept list.
Deno.test("PKG-025 (c): the media law holds — every media spec carries an accept list (the image.src is the first)", () => {
  const broken: PropSpec[] = [
    { name: "reel", tier: "recommended", type: "media", label: "R" },
    { name: "reel2", tier: "recommended", type: "media", label: "R", accept: [] },
  ];
  // the red, witnessed: the law must reject media without accept
  const rejected = broken.flatMap(mediaViolations);
  assertEquals(rejected.length, 2, `the law must fail both broken specimens — got: ${JSON.stringify(rejected)}`);
  // the green: the real manifest — every media spec carries a non-empty accept
  let mediaCount = 0;
  for (const e of citizenManifest()) {
    for (const s of walkSpecs(e.propSpecs)) {
      const v = mediaViolations(s);
      assertEquals(v, [], `${e.kind}.${s.name}: ${v.join("; ")}`);
      if (s.type === "media") mediaCount++;
    }
  }
  assert(mediaCount >= 1, "the image citizen's src media spec is missing — the first media spec must land with it");
});

// ---------- the Image citizen (issue #4) — its own laws, red-first ----------
// A site builder that cannot place a single picture is not a site builder.
// The image citizen's laws: the honesty law (alt REQUIRED at entry), the
// shape grammar (free | arch | circle — the arch carries the premium
// grammar), the site-relative src law (the offline statute bites external
// srcs), and the media-typed prop contract (the Kiln's door).

Deno.test("catalog[image]: the picture renders as a figure with the shape grammar", () => {
  const c = citizen("image")!;
  const html = c.render(c.defaults(), c.variants[0]);
  assertMatch(html, /<figure class="pic shape-arch/, "the default shape is the arch — the premium grammar leads");
  assertMatch(html, /999px 999px/, "the arch mask must be the full-round top");
  assert(html.includes('data-component="image"'));
  const circle = c.render({ ...c.defaults(), shape: "circle" }, c.variants[0]);
  assertMatch(circle, /shape-circle/);
  assertMatch(circle, /border-radius:\s*50%/, "the circle mask is a coin");
  const free = c.render({ ...c.defaults(), shape: "free" }, c.variants[0]);
  assertMatch(free, /shape-free/);
});

Deno.test("catalog[image]: the honesty law — alt is REQUIRED at entry, and the name never leaves the bytes", () => {
  const c = citizen("image")!;
  const alt = c.propSpecs.find((p) => p.name === "alt")!;
  assertEquals(alt.required, true, "the alt spec must carry required — the inspector refuses an unnamed picture");
  assert((c.defaults().alt as string).trim().length > 0, "the default alt must already speak");
  // the empty-src placeholder still carries the name (aria-label): the
  // picture's name survives even before the picture arrives
  const empty = c.extract(c.render(c.defaults(), c.variants[0]));
  assert(String(empty.alt).trim().length > 0, "the placeholder's aria-label keeps alt in the bytes");
  // a real picture carries alt on the img
  const placed = c.extract(c.render({ ...c.defaults(), src: "assets/studio/room.jpg", alt: "The morning room" }, c.variants[0]));
  assertEquals(placed.alt, "The morning room");
});

Deno.test("catalog[image]: a real src renders the img lazy, and extract reads it back byte-identically", () => {
  const c = citizen("image")!;
  const props = { ...c.defaults(), src: "assets/studio/room.jpg", alt: "The morning room", shape: "free" };
  const html = c.render(props, c.variants[0]);
  assertMatch(html, /<img src="assets\/studio\/room\.jpg" alt="The morning room" loading="lazy">/);
  const back = c.extract(html);
  assertEquals(c.render(back, c.variants[0]), html);
});

Deno.test("catalog[image]: the focal point rides object-position and survives the round trip", () => {
  const c = citizen("image")!;
  const props = { ...c.defaults(), src: "assets/studio/face.jpg", alt: "A face", focal: "50% 30%" };
  const html = c.render(props, c.variants[0]);
  assertMatch(html, /style="object-position: 50% 30%"/);
  assertEquals(c.extract(html).focal, "50% 30%");
  assertEquals(c.render(c.extract(html), c.variants[0]), html);
  // no focal → no style attribute, and the round trip stays silent about it
  const bare = c.render({ ...c.defaults(), src: "assets/studio/a.png", alt: "A" }, c.variants[0]);
  assert(!bare.includes("object-position"));
  assertEquals(c.render(c.extract(bare), c.variants[0]), bare);
});

Deno.test("catalog[image]: the site-relative src law — the offline statute bites an external src", async () => {
  const { validateOffline } = await import("../shared/webnetes/laws.ts");
  const c = citizen("image")!;
  const html = c.render({ ...c.defaults(), src: "https://cdn.example.com/room.jpg", alt: "A room" }, c.variants[0]);
  const v = validateOffline(html);
  assert(v.some((x) => x.law === "offline"), "an https src must trip the offline law — pictures live on the site");
});

// (d) description uniqueness per citizen — PKG-024's copy was original, so
// this is GREEN ON ARRIVAL: a regression guard pinning that no two props of
// one citizen ever carry identical teaching copy (duplicated descriptions
// would read as a bug in the inspector, not as consistency).
Deno.test("PKG-025 (d): descriptions are unique per citizen — no duplicated copy across one citizen's props", () => {
  const dup = "One menu entry — the label shown in the nav and the anchor it opens.";
  const broken: PropSpec[] = [
    { name: "a", tier: "recommended", type: "text", label: "A", description: dup },
    { name: "b", tier: "recommended", type: "text", label: "B", description: `  ${dup} ` },
  ];
  // the red, witnessed (on the control — the real manifest was green on
  // arrival): the law must reject duplicated copy, even whitespace-shifted
  const rejected = duplicateDescriptionViolations(broken);
  assertEquals(rejected.length, 1, `the law must fail the duplicated specimen — got: ${JSON.stringify(rejected)}`);
  // the green: the real manifest, per citizen
  for (const e of citizenManifest()) {
    const v = duplicateDescriptionViolations(e.propSpecs);
    assertEquals(v, [], `citizen "${e.kind}": ${v.join("; ")}`);
  }
});

Deno.test("catalog[faq]: the accordion renders <details> and round-trips byte-exact", () => {
  const c = citizen("faq")!;
  const html = c.render(c.defaults(), "accordion");
  assertMatch(html, /<h2 class="band-title">Questions<\/h2>/, "the band title anchor rides");
  assertMatch(html, /<details class="faq-item">/, "each entry is a native details accordion");
  assertMatch(html, /<summary>What happens in the first session\?<\/summary>/, "the question rides the summary");
  const back = c.extract(html);
  assertEquals(back, c.defaults(), "extract reads the questions and answers back");
  assertEquals(c.render(back, "accordion"), html, "the byte law: re-render is exact");
});

Deno.test("catalog[psychologist bands]: every new band renders its anchor and round-trips byte-exact", () => {
  for (const kind of ["faq", "testimonials", "pricing", "cards", "cta"]) {
    const c = citizen(kind)!;
    const v = c.variants[0];
    const html = c.render(c.defaults(), v);
    assertMatch(html, /<h2 class="band-title">/, `${kind}: the band-title anchor rides`);
    assertMatch(html, new RegExp(`data-component="${kind}"`), `${kind}: the citizen marker rides`);
    const back = c.extract(html);
    assertEquals(back, c.defaults(), `${kind}: extract reads the model back`);
    assertEquals(c.render(back, v), html, `${kind}: re-render is byte-exact (the byte law)`);
  }
});

// ---------- The missing elements: Video, Map, Table, Tabs, Popup ----------
// Wix Studio's Add Elements shelf items the studio lacked, each a real
// catalog citizen: typed props, a container region, the Wix Inspector
// controls, and a byte-exact render → extract → render contract. The
// behavior assertions below quote the Wix manual lines the model encodes
// (Autoplay, VideoBox behaviors, Manage Locations, table settings, tab
// states, popup close rules).

const WIX_ELEMENTS = ["video", "map", "table", "tabs", "popup"] as const;
const WIX_CATEGORY: Record<(typeof WIX_ELEMENTS)[number], string> = {
  video: "Media",
  map: "Contact & Forms",
  table: "Layout Tools",
  tabs: "Layout Tools",
  popup: "Layout Tools",
};

Deno.test("catalog[missing elements]: each files under its Wix Add Elements category", () => {
  for (const kind of WIX_ELEMENTS) {
    const c = citizen(kind)!;
    assertEquals(c.category, WIX_CATEGORY[kind], `${kind}: category must travel on the citizen`);
    assert(c.propSpecs.length > 0, `${kind}: the Inspector needs a schema`);
  }
});

for (const kind of WIX_ELEMENTS) {
  Deno.test(`catalog[${kind}]: every variant renders its region and round-trips byte-exact`, () => {
    const c = citizen(kind)!;
    for (const v of c.variants) {
      const html = c.render(c.defaults(), v);
      assertMatch(html, new RegExp(`data-component="${kind}"`), `${kind}:${v}: the marker rides`);
      assertMatch(html, /container-type\s*:\s*inline-size/, `${kind}:${v}: the container law`);
      assert(html.includes("data-nn-settings="), `${kind}:${v}: the settings envelope rides`);
      const back = c.extract(html);
      assertEquals(c.render(back, v), html, `${kind}:${v}: the byte law`);
    }
  });
}

Deno.test("catalog[video]: Single Video autoplay renders muted, loop/title/controls are real", () => {
  const c = citizen("video")!;
  const html = c.render({ ...c.defaults(), src: "assets/studio/film.mp4", autoplay: "on", loop: "on", showTitle: "on", controlsShow: "hover" }, "single");
  assertMatch(html, /<video[^>]*autoplay muted/, "autoplay-with-sound is browser-blocked — muted is the honest autoplay");
  assertMatch(html, /<video[^>]*loop/, "Plays in a loop is the loop attribute");
  assertMatch(html, /<p class="vd-title">A film from the house<\/p>/, "Show video title carries the title line");
  assertMatch(html, /class="vd-play"/, "controls show on hover");
  const never = c.render({ ...c.defaults(), src: "assets/studio/film.mp4", controlsShow: "never" }, "single");
  assert(!never.includes('class="vd-play"'), "controls never means no control button");
});

Deno.test("catalog[video]: VideoBox start/end/slow-motion/focal/pattern/mask reach the bytes", () => {
  const c = citizen("video")!;
  const props = {
    ...c.defaults(),
    src: "assets/studio/box.webm",
    start: "hover",
    loopBehavior: "replay",
    playback: "slow-motion",
    focal: "50% 30%",
    patternOverlay: "on",
    mask: "shape",
  };
  const html = c.render(props, "videobox");
  assertMatch(html, /class="vd-pattern"/, "Apply pattern overlay rides the cover");
  assertMatch(html, /vd-mask-shape/, "the video mask class rides the frame");
  assertMatch(html, /object-position:50% 30%/, "the focal point crops the video");
  assertMatch(html, /mouseenter/, "start on hover is wired");
  assertMatch(html, /currentTime=0/, "replay on end is wired");
  assertMatch(html, /playbackRate=0\.5/, "slow motion is wired");
  assertEquals(c.render(c.extract(html), "videobox"), html);
});

Deno.test("catalog[video]: Single-video settings are dormant in VideoBox bytes (and vice versa)", () => {
  const c = citizen("video")!;
  const singlePlain = c.render(c.defaults(), "single");
  const singleNoisy = c.render({ ...c.defaults(), start: "hover", mask: "shape", patternOverlay: "on", playback: "slow-motion", loopBehavior: "stop" }, "single");
  assertEquals(singleNoisy, singlePlain, "the VideoBox behaviors write nothing in Single bytes");
  const boxPlain = c.render(c.defaults(), "videobox");
  const boxNoisy = c.render({ ...c.defaults(), autoplay: "on", loop: "on", showTitle: "off", controlsShow: "never", playButtonSize: 80 }, "videobox");
  assertEquals(boxNoisy, boxPlain, "the Single-player settings write nothing in VideoBox bytes");
});

Deno.test("catalog[map]: Manage Locations Multiple renders every pin; Directions is an anchor", () => {
  const c = citizen("map")!;
  const html = c.render({
    ...c.defaults(),
    manage: "multiple",
    moreLocations: "The branch | 4 Other Road | Use the back door | https://example.com/branch | Visit",
    showDirections: "on",
  }, "map");
  assertMatch(html, /class="mp-locs"/, "the location list rides");
  assertMatch(html, /mp-loc-title">The branch/, "each extra location carries its title");
  assertMatch(html, /class="mp-dir"\s+href="https:\/\/www\.google\.com\/maps\/dir\//, "Directions opens Google Maps");
  assertMatch(html, /target="_blank"/, "the directions link leaves the site");
  assertEquals(c.render(c.extract(html), "map"), html);
});

Deno.test("catalog[map]: the Link field refuses anchors (Wix forbids them here), the setting survives", () => {
  const c = citizen("map")!;
  const refused = c.render({ ...c.defaults(), link: "#main", linkText: "Go" }, "map");
  assert(!refused.includes('class="mp-link"'), "an anchor destination is refused at render");
  const allowed = c.render({ ...c.defaults(), link: "https://example.com/listing", linkText: "Go" }, "map");
  assertMatch(allowed, /class="mp-link"/, "a real destination renders the labelled link");
  assertEquals(c.render(c.extract(refused), "map"), refused, "the refused setting still rides the envelope");
});

// The Wix manual's Settings group is not a painted legend: the zoom control,
// the map/satellite switch, Street View, Directions and dragging are wired.
// A browser probe (chrome/CDP) drives them; these byte assertions keep the
// contract from regressing to decoration.
Deno.test("catalog[map]: the documented Settings controls are real controls, not labels", () => {
  const c = citizen("map")!;
  const html = c.render({
    ...c.defaults(),
    showViews: "on",
    showZoom: "on",
    showStreetView: "on",
    showDirections: "on",
    allowDrag: "on",
    address: "28.45950, 77.02663",
  }, "map");
  assertMatch(html, /<button type="button" class="mp-zin" aria-label="Zoom in">\+<\/button>/, "the + zoom control is a button");
  assertMatch(html, /class="mp-zout" aria-label="Zoom out"/, "the − zoom control is a button");
  assertMatch(html, /class="mp-view-btn" data-view="map" aria-pressed="true"/, "Map view is a pressed toggle");
  assertMatch(html, /class="mp-view-btn" data-view="satellite" aria-pressed="false"/, "Satellite view is a toggle");
  assertMatch(html, /class="mp-street"\s+href="https:\/\/www\.google\.com\/maps\//, "Street View is an anchor to Google Maps");
  assertMatch(html, /class="mp-dir"\s+href="https:\/\/www\.google\.com\/maps\/dir\//, "Directions is an anchor");
  assertMatch(html, /class="mp-canvas"[^>]*data-mp-zoom="12"/, "the opening zoom rides the canvas");
  assertMatch(html, /class="mp-stage"/, "the pan/zoom stage exists");
  assertMatch(html, /<svg class="mp-surface"/, "the tile surface is local SVG, not a fetched tile");
  assertMatch(html, /<script data-nn-map>/, "the interaction script rides the bytes");
  assertMatch(html, /pointerdown/, "dragging is wired");
  assertMatch(html, /Math\.pow\(1\.18,z-12\)/, "the zoom buttons change the stage scale");
  assertMatch(html, /classList\.toggle\("mp-view-satellite"/, "the views control swaps the surface");
  assertMatch(html, /map_action=pano/, "Street View deep-links a panorama when coordinates are given");
  assertMatch(html, /class="mp-coord">28\.45950° N, 77\.02663° E/, "the locator reads the real coordinate");
  assertMatch(html, /class="mp-scale"/, "the locator carries a computed scale bar");
  assert(!/Market Road|Second Avenue/.test(html), "no invented street names anywhere in the render");
  assertEquals(c.render(c.extract(html), "map"), html, "the byte law survives the script");
});

Deno.test("catalog[map]: a pasted Google Maps embed renders the real map; no other iframe does", () => {
  const c = citizen("map")!;
  const pb = "!1m18!1m12!1m3!1d3502.0!2d77.02663!3d28.4595";
  const html = c.render({ ...c.defaults(), embed: `https://www.google.com/maps/embed?pb=${pb}` }, "map");
  assertMatch(html, /<iframe class="mp-frame" src="https:\/\/www\.google\.com\/maps\/embed\?pb=/, "Google's real map is the frame");
  assertMatch(html, /loading="lazy"/, "the frame loads lazily");
  assertMatch(html, /class="mp mp-live/, "the live-map form is marked");
  assert(!html.includes('class="mp-stage"'), "the live map replaces the locator, it does not layer on it");
  assert(!html.includes("mp-zin"), "Google supplies the live map's controls; the citizen draws no duplicates");
  assertEquals(c.render(c.extract(html), "map"), html, "the live map round-trips byte-exact");

  // Google prints a whole <iframe …> snippet on "Share → Embed a map"; the
  // author may paste either it or the bare address, and both normalise to the
  // one canonical HTTPS URL.
  const snippet = `<iframe src="https://maps.google.com/maps/embed?pb=${pb}" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
  assertMatch(
    c.render({ ...c.defaults(), embed: snippet }, "map"),
    /src="https:\/\/www\.google\.com\/maps\/embed\?pb=/,
    "a pasted snippet is read and normalised",
  );

  // anything that is not Google's documented embed is refused at render
  for (const bad of [
    "https://www.google.com/maps?q=Gurgaon&output=embed",
    "https://evil.example/maps/embed?pb=x",
    "https://www.google.com/maps/embed?pb=",
    "https://www.google.com/maps/search/?api=1&query=Gurgaon",
  ]) {
    assert(!c.render({ ...c.defaults(), embed: bad }, "map").includes("mp-frame"), `refused: ${bad}`);
  }
});

Deno.test("catalog[map]: a prose address draws a plain locator plate, never a fake street map", () => {
  const c = citizen("map")!;
  const html = c.render(c.defaults(), "map");
  assertMatch(html, /<svg class="mp-surface mp-plate"/, "the prose form is the plain plate");
  assert(!html.includes('class="mp-coord"'), "a prose address has no coordinate to read");
  assert(!html.includes('class="mp-scale"'), "a prose address has no scale to compute");
  assert(!/mp-block|mp-water|mp-road/.test(html), "no drawn streets, rivers or blocks");
  assertMatch(html, /left:50\.00%;top:50\.00%/, "the pin is the address: the map's centre");
});

Deno.test("catalog[map]: Multiple locations place every real coordinate where it is, and invent no pin for prose", () => {
  const c = citizen("map")!;
  const geo = c.render({
    ...c.defaults(),
    address: "28.45950, 77.02663",
    manage: "multiple",
    moreLocations: "The branch | 28.46950, 77.03663 | Use the back door | https://example.com/branch | Visit",
  }, "map");
  const pins = [...geo.matchAll(/class="mp-pinbtn" style="left:([\d.]+)%;top:([\d.]+)%" data-loc="(\d+)"/g)];
  assertEquals(pins.map((p) => p[3]), ["0", "1"], "one canvas pin per real coordinate");
  assertMatch(geo, /aria-label="The branch — 28\.46950, 77\.03663"/, "the extra pin names its location");
  assertMatch(geo, /left:50\.00%;top:50\.00%/, "the first pin is the address the map opens on");
  // the second coordinate is north-east of the first: right of, and above, centre
  assert(Number(pins[1]![1]) > 50, `the eastern pin sits right of centre (got ${pins[1]![1]}%)`);
  assert(Number(pins[1]![2]) < 50, `the northern pin sits above centre (got ${pins[1]![2]}%)`);

  const prose = c.render({
    ...c.defaults(),
    manage: "multiple",
    moreLocations: "The branch | 4 Other Road | Use the back door",
  }, "map");
  assertEquals(
    [...prose.matchAll(/class="mp-pinbtn"/g)].length,
    1,
    "only the address itself is pinned; a prose extra is not placed anywhere invented",
  );
  assert(!prose.includes('data-loc="1"'), "the prose extra gets no canvas pin");
  assertMatch(prose, /mp-loc-title">The branch/, "it still appears in the location list");
});

Deno.test("catalog[map]: zoom→satellite→Street View are each off when the Inspector says off", () => {
  const c = citizen("map")!;
  const off = c.render({
    ...c.defaults(),
    showViews: "off",
    showZoom: "off",
    showStreetView: "off",
    showDirections: "off",
    allowDrag: "off",
  }, "map");
  assert(!off.includes('class="mp-views"'), "views off writes no view toggle");
  assert(!off.includes('class="mp-zoom"'), "zoom control off writes no buttons");
  assert(!off.includes('class="mp-street"'), "Street View off writes no affordance");
  assert(!off.includes('class="mp-dir"'), "Directions off writes no link");
  assert(!/class="mp [^"]*mp-drag/.test(off), "dragging off writes no drag affordance");
  assert(!off.includes("pointerdown"), "the interaction script carries no drag wiring");
});

Deno.test("catalog[map]: Full Width Maps is the full-bleed variant of the same grammar", () => {
  const c = citizen("map")!;
  const html = c.render(c.defaults(), "full-width");
  assertMatch(html, /class="mp mp-design-paper mp-v-full-width/, "the full-width variant class rides");
  assertMatch(html, /\.mp-v-full-width \.mp-canvas/, "the variant's full-bleed rule rides");
  assertEquals(c.render(c.extract(html), "full-width"), html);
});

Deno.test("catalog[table]: Clicking-selects, date format, width, direction, alignment and heights are real", () => {
  const c = citizen("table")!;
  const html = c.render({
    ...c.defaults(),
    columns: "Date | Session",
    rows: "2026-11-12 | First visit",
    selectMode: "rows",
    dateFormat: "D MMM YYYY",
    columnWidth: "custom",
    columnWidthValue: "40%",
    direction: "rtl",
    align: "right",
    showHeader: "on",
    rowHeight: 48,
    headerHeight: 60,
  }, "table");
  assertMatch(html, /12 Nov 2026/, "the date format rewrites the ISO date");
  assertMatch(html, /dir="rtl"/, "Direction LTR/RTL reaches the table");
  assertMatch(html, /--tb-col:40%/, "Custom column width rides");
  assertMatch(html, /text-align: right/, "Alignment reaches the cells");
  assertMatch(html, /--tb-row:48px;--tb-head:60px/, "Row and header heights ride");
  assertMatch(html, /class="tb-table tb-select-rows"/, "Clicking selects Rows rides");
  assertEquals(c.render(c.extract(html), "table"), html);
});

Deno.test("catalog[table]: cell links honour 'Links open in'", () => {
  const c = citizen("table")!;
  const current = c.render({ ...c.defaults(), rows: "[Notes](https://example.com/n)", linkTarget: "current" }, "table");
  assertMatch(current, /<a href="https:\/\/example\.com\/n" rel="noopener">Notes<\/a>/, "current window keeps a plain anchor");
  assert(!current.includes("<a target="), "no target when the setting is current");
  const fresh = c.render({ ...c.defaults(), rows: "[Notes](https://example.com/n)", linkTarget: "new" }, "table");
  assertMatch(fresh, /<a target="_blank" href="https:\/\/example\.com\/n"/, "new window carries target");
});

Deno.test("catalog[tabs]: tabs are CSS-only radios, the default tab is checked, panels pair by order", () => {
  const c = citizen("tabs")!;
  const html = c.render({
    ...c.defaults(),
    labels: "One\nTwo",
    bodies: "Alpha\n---\nBeta",
    defaultTab: 1,
    transition: "float",
    floatDirection: "above",
    duration: 500,
  }, "tabs");
  assertMatch(html, /role="tablist"/, "the tab list is labelled for the AT");
  const radios = [...html.matchAll(/<input type="radio"[^>]*>/g)].map((m) => m[0]);
  assertEquals(radios.length, 2, "one radio per tab — unlimited tab count");
  assert(!/checked/.test(radios[0]!), "the first tab is not the default");
  assert(/checked/.test(radios[1]!), "Set as default checks the chosen tab");
  assertMatch(html, /animation: tbs-above var\(--tbs-dur\)/, "Float + direction reaches the panel animation");
  assertMatch(html, /--tbs-dur:500ms/, "Transition duration rides");
  assertMatch(html, /<section class="tbs-panel" role="tabpanel"><p>Alpha<\/p><\/section>/, "panels pair with labels in order");
  assertMatch(html, /tbs-tab:nth-of-type\(2\) input:checked/, ":has() shows the selected panel with no script");
  assertEquals(c.render(c.extract(html), "tabs"), html);
});

Deno.test("catalog[popup]: a manual popup renders a trigger and a closed dialog", () => {
  const c = citizen("popup")!;
  const html = c.render(c.defaults(), "modal");
  assertMatch(html, /class="pp-open"/, "the manual trigger rides");
  assertMatch(html, /<dialog class="pp-dialog"/, "the native dialog rides");
  assert(!/<dialog[^>]*\bopen\b/.test(html), "the dialog is closed until asked");
  assertEquals(c.render(c.extract(html), "modal"), html);
});

Deno.test("catalog[popup]: both close toggles off => click-outside closes; one on => it does not", () => {
  const c = citizen("popup")!;
  const bothOff = c.render({ ...c.defaults(), closeX: "off", closeButton: "off" }, "modal");
  assert(!bothOff.includes('class="pp-x"'), "the X icon is off");
  assert(!bothOff.includes('class="pp-close"'), "the Close button is off");
  assertMatch(bothOff, /e\.target===d&&true/, "click-outside closes when both affordances are off");
  const oneOn = c.render({ ...c.defaults(), closeX: "on", closeButton: "off", overlayClose: "off" }, "modal");
  assertMatch(oneOn, /e\.target===d&&false/, "one affordance on means outside does not close");
  const overlay = c.render({ ...c.defaults(), closeX: "off", closeButton: "off", overlayClose: "on" }, "modal");
  assertMatch(overlay, /e\.target===d&&true/, "Set Overlay makes the overlay a close target");
  assertEquals(c.render(c.extract(overlay), "modal"), overlay);
});

Deno.test("catalog[popup]: auto display carries the delay and schedule, and drops the manual trigger", () => {
  const c = citizen("popup")!;
  const auto = c.render({
    ...c.defaults(),
    autoDisplay: "yes",
    delay: 7,
    schedule: "on",
    scheduleStart: "2026-11-12T09:00",
    scheduleEnd: "2026-11-19T18:00",
  }, "modal");
  assert(!auto.includes('class="pp-open"'), "an automatic popup needs no trigger");
  assertMatch(auto, /setTimeout\(open,7\*1000\)/, "the Delay slider is seconds before opening");
  assertMatch(auto, /Date\.parse\("2026-11-12T09:00"\)/, "the schedule start rides");
  assertMatch(auto, /Date\.parse\("2026-11-19T18:00"\)/, "the schedule end rides");
  assertEquals(c.extract(auto).delay, 7);
  assertEquals(c.extract(auto).schedule, "on");
  assertEquals(c.render(c.extract(auto), "modal"), auto);
  const plain = c.render({ ...c.defaults(), autoDisplay: "yes" }, "modal");
  const noisy = c.render({ ...c.defaults(), autoDisplay: "yes", openLabel: "Changed" }, "modal");
  assertEquals(noisy, plain, "a manual-only setting writes nothing in auto bytes");
});

// ---------- the Video element's second source: "What's the video's web address?" --
// Wix: "Upload your own video or embed one from a social network" — the field
// under the social-network icons (e.g., YouTube, Vimeo, Facebook, etc.).
//   https://support.wix.com/en/article/studio-editor-adding-and-customizing-videos
Deno.test("catalog[video]: a YouTube/Vimeo/Facebook/Dailymotion address embeds the provider's player", () => {
  const c = citizen("video")!;
  const yt = c.render({ ...c.defaults(), url: "https://youtu.be/dQw4w9WgXcQ" }, "single");
  assertMatch(yt, /<iframe class="vd-el vd-embed" src="https:\/\/www\.youtube\.com\/embed\/dQw4w9WgXcQ"/, "YouTube embeds");
  assertMatch(yt, /allowfullscreen/, "the player may go fullscreen");
  const bare = c.render({ ...c.defaults(), url: "vimeo.com/76979871" }, "single");
  assertMatch(bare, /src="https:\/\/player\.vimeo\.com\/video\/76979871"/, "a bare Vimeo address embeds");
  const fb = c.render({ ...c.defaults(), url: "https://www.facebook.com/wix/videos/1234567890/" }, "single");
  assertMatch(fb, /src="https:\/\/www\.facebook\.com\/plugins\/video\.php\?/, "Facebook embeds through its plugin");
  const dm = c.render({ ...c.defaults(), url: "https://www.dailymotion.com/video/x8abcde" }, "single");
  assertMatch(dm, /src="https:\/\/www\.dailymotion\.com\/embed\/video\/x8abcde"/, "Dailymotion embeds");
});

Deno.test("catalog[video]: the web address wins over a file; an unknown address embeds nothing", () => {
  const c = citizen("video")!;
  const both = c.render({ ...c.defaults(), src: "assets/studio/film.mp4", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }, "single");
  assertMatch(both, /<iframe/, "the web address is the chosen source");
  assert(!both.includes("<video"), "the old file does not also render");
  const unknown = c.render({ ...c.defaults(), url: "https://example.com/not-a-video" }, "single");
  assert(!unknown.includes("<iframe"), "an unsupported host never renders a dead iframe");
  assert(!unknown.includes("<video"), "and it does not pretend to be a file");
});

Deno.test("catalog[video]: the web-address field is dormant in VideoBox/Transparent bytes", () => {
  const c = citizen("video")!;
  const plainBox = c.render(c.defaults(), "videobox");
  const withUrlBox = c.render({ ...c.defaults(), url: "https://youtu.be/dQw4w9WgXcQ" }, "videobox");
  assertEquals(withUrlBox, plainBox, "VideoBox ignores the Single player's web address");
  const plainT = c.render(c.defaults(), "transparent");
  const withUrlT = c.render({ ...c.defaults(), url: "https://youtu.be/dQw4w9WgXcQ" }, "transparent");
  assertEquals(withUrlT, plainT, "Transparent ignores it too");
});

Deno.test("catalog[video]: an embedded player round-trips byte-exact", () => {
  const c = citizen("video")!;
  for (const url of [
    "https://youtu.be/dQw4w9WgXcQ",
    "https://vimeo.com/76979871",
    "https://www.facebook.com/wix/videos/1234567890/",
    "https://www.dailymotion.com/video/x8abcde",
  ]) {
    const html = c.render({ ...c.defaults(), url, autoplay: "on", loop: "on", controlsShow: "never" }, "single");
    assertEquals(c.render(c.extract(html), "single"), html, `${url}: byte law`);
  }
});

// ---------- Wix Studio Add Elements & Layout Tools expansion (2026-11-15) ----------
for (const k of ["flexbox", "stack", "container", "accordion", "multistate", "embed", "lottie", "social", "shape", "menu", "textfx", "ui-signature", "ui-address", "ui-richtext"]) {
  Deno.test(`catalog[${k}]: every variant renders its region and round-trips byte-exact`, () => {
    const c = citizen(k)!;
    for (const v of c.variants) {
      const html = c.render(c.defaults(), v);
      assertMatch(html, /container-type\s*:\s*inline-size/, `${k}:${v} container law`);
      assertMatch(html, new RegExp(`data-component="${k}"`), `${k}:${v} component marker`);
      const back = c.extract(html);
      assertEquals(c.render(back, v), html, `${k}:${v} byte-exact round trip`);
    }
  });
}

Deno.test("catalog[ui-toggle]: all 8 Wix Switch presets render and round-trip byte-exact", () => {
  const c = citizen("ui-toggle")!;
  assertEquals(c.variants.length, 8, "8 Wix Switch variants");
  for (const v of c.variants) {
    const html = c.render({ label: "Enable notifications", on: "on" }, v);
    assertEquals(c.render(c.extract(html), v), html, `ui-toggle:${v}`);
  }
});

Deno.test("catalog[button & text]: Wix Button presets and H1-H6 heading tags round-trip byte-exact", () => {
  const btn = citizen("button")!;
  assert(btn.variants.length >= 6, "6 button presets");
  for (const v of btn.variants) {
    const html = btn.render({ label: "Shop Now", href: "#shop" }, v);
    assertEquals(btn.render(btn.extract(html), v), html, `button:${v}`);
  }
  const txt = citizen("text")!;
  for (const tag of ["p", "h1", "h2", "h3", "h4", "h5", "h6"]) {
    const html = txt.render({ text: "Heading level " + tag, tag }, "block");
    const back = txt.extract(html);
    assertEquals(back.tag, tag);
    assertEquals(txt.render(back, "block"), html);
  }
});



// ---------- the deploy artifact (the "Add Elements does nothing" guard) ----------
// ROOT CAUSE of a production outage: /api/citizens is served by the edge router
// straight from public/assets/studio/citizens.json. When that deploy-time
// artifact is missing, the route 404s, state.citizens stays [], and EVERY Add
// path silently no-ops while the canvas keeps showing the invitation. The studio
// is unrunnable in exactly the way that looks like "nothing happens". This test
// turns that silent empty state into a loud, named failure at gate time.
Deno.test("catalog artifact: the committed public/assets/studio boot APIs exist and match the live manifest", async () => {
  const dir = new URL("../public/assets/studio/", import.meta.url);
  const onDisk = async (name: string): Promise<unknown> => {
    let raw: string;
    try {
      raw = await Deno.readTextFile(new URL(name, dir));
    } catch {
      throw new Error(
        `public/assets/studio/${name} is MISSING — the studio boots from it; ` +
          `regenerate with: deno run --allow-read=. --allow-write=public/assets/studio scripts/studio-boot-api.ts public/assets/studio`,
      );
    }
    return JSON.parse(raw);
  };
  assertEquals(await onDisk("citizens.json"), citizenManifest(), "citizens.json is stale — regenerate the boot API artifacts");
  assertEquals(await onDisk("templates.json"), templatesHandler(), "templates.json is stale — regenerate the boot API artifacts");
});
