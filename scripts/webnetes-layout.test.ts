/**
 * THE LAYOUT ENGINE BATTERY — Phase 4, Red-Green. Written before the engine.
 *
 * A page is a typed model: named slots (header, optional sidebars, main,
 * footer), each holding ordered section instances (citizen + variant + props).
 * compose turns a model into a document; extractPage turns a document back
 * into a model; and the page-level byte law says the round trip is exact.
 *
 *   deno test --allow-read=.,.. scripts/webnetes-layout.test.ts
 */
import { assert, assertEquals, assertMatch } from "jsr:@std/assert@1";
import {
  composePage,
  extractPage,
  MEDIA_TIERS,
  pageNameOfSlug,
  siteCustomId,
  type PageModel,
  type SectionInstance,
  type SiteCustomCode,
  SLOT_IDS,
} from "../shared/webnetes/layout/page-model.ts";
import { pageModelFromRaw, siteCustomFromRaw } from "../shared/webnetes/layout/validate.ts";
import { rebuildSection } from "../shared/webnetes/studio/section-rebuild.ts";
import { citizen as byKind } from "../shared/webnetes/catalog/registry.ts";
const L = byKind;
import { runAllLaws } from "../shared/webnetes/laws.ts";
import { citizenKinds } from "../shared/webnetes/catalog/registry.ts";
// issue #3: the studio's own save→load hands (the same pure handlers the
// server routes stand on) — the instance-bound ground rides them
import { composeHandler, loadSite, readSiteCustom, saveSite, saveSiteCustom } from "../shared/webnetes/studio/handlers.ts";
// the SEO workstream: the sitemap/robots files are pure functions (the edge
// binds the URL + KV record, these tests bind the same arguments)
import { pagesSitemap, robotsTxt, siteSeoFiles, siteSeoFilesFor, sitemapIndex, withDefaultCanonical } from "../shared/webnetes/seo.ts";

const model: PageModel = {
  title: "The Catalog House",
  theme: "beauty",
  layout: "single",
  slots: {
    header: [{ kind: "navbar", variant: "site", props: { brandHref: "#top", mark: "CH", name: "The Catalog House", craftUpper: "NINE WORLDS", navLabel: "Site", links: [{ label: "Work", href: "#main" }] } }],
    main: [
      { kind: "hero", variant: "atelier", props: { variant: "atelier", veil: false, kicker: "THE HOUSE", headline: "Rooms that hold lives.", lede: "Measured, made, handed over.", credentials: "SINCE 2012", actions: [{ cls: "btn primary", href: "#main", label: "Begin" }] } },
      { kind: "proof", variant: "rows", props: { heading: "The practice", stats: [{ value: "8,145", label: "followers" }] } },
      { kind: "contact", variant: "form", props: { heading: "Say hello", note: "Two lines.", cta: "Say hello", whatsapp: "919876543210" } },
    ],
    footer: [{ kind: "footer", variant: "closing", props: { mark: "The Catalog House · Gurgaon", phone: "+91 98765 43210", igHandle: "cataloghouse" } }],
  },
};

// ---------- model laws ----------
Deno.test("model laws: the five slots are named and finite", () => {
  assertEquals(SLOT_IDS.length, 5);
  assertEquals(new Set(SLOT_IDS).size, 5);
  assert(SLOT_IDS.includes("sidebar-left"));
  assert(SLOT_IDS.includes("sidebar-right"));
});

// ---------- compose laws ----------
Deno.test("compose: deterministic — the same model, the same bytes, twice", () => {
  assertEquals(composePage(model, L), composePage(model, L));
});

Deno.test("compose: the header slot stands first; footer last", () => {
  const html = composePage(model, L);
  const body = html.slice(html.indexOf("<body"));
  const headerAt = body.indexOf('data-slot="header"');
  const footerAt = body.indexOf('data-slot="footer"');
  assert(headerAt > -1 && footerAt > headerAt);
  // nothing visible before the header (the ground law, composed-in)
  assertEquals(runAllLaws(html).violations.filter((v) => v.law === "header"), []);
});

Deno.test("compose: theme tokens ride the named domain", () => {
  const html = composePage(model, L);
  assertMatch(html, /--paper:#faf6f1/); // beauty paper
  assertMatch(html, /data-theme-domain="beauty"/);
});

Deno.test("compose: the five media tiers are the page's own vocabulary", () => {
  const html = composePage(model, L);
  for (const px of Object.values(MEDIA_TIERS)) {
    assertMatch(html, new RegExp(`max-width:\\s*${px}px`));
  }
});

Deno.test("compose: sidebars become asides beside the main", () => {
  const withSidebar: PageModel = {
    ...model,
    layout: "with-left-sidebar",
    slots: { ...model.slots, "sidebar-left": [{ kind: "proof", variant: "rows", props: { heading: "Also", stats: [{ value: "7", label: "days" }] } }] },
  };
  const html = composePage(withSidebar, L);
  const asideAt = html.indexOf('<aside class="nn-slot" data-slot="sidebar-left"');
  const mainAt = html.indexOf('<main class="nn-slot" data-slot="main"');
  assert(asideAt > -1 && mainAt > asideAt, "left sidebar precedes main");
  assertMatch(html, /grid-template-columns:\s*minmax\(0,\s*280px\)\s+minmax\(0,\s*1fr\)/);
});

// ---------- the page-level notary ----------
Deno.test("page byte law: composePage(extractPage(html, L)) === html", () => {
  const html = composePage(model, L);
  assertEquals(composePage(extractPage(html, L), L), html);
});

Deno.test("page byte law: with sidebars, the round trip is still exact", () => {
  const withBoth: PageModel = {
    ...model,
    layout: "both-sidebars",
    slots: {
      ...model.slots,
      "sidebar-left": [{ kind: "proof", variant: "rows", props: { heading: "Left", stats: [{ value: "1", label: "side" }] } }],
      "sidebar-right": [{ kind: "story", variant: "chapters", props: { heading: "Right", chapters: [{ heading: "Note", lines: ["A right-hand note."] }] } }],
    },
  };
  const html = composePage(withBoth, L);
  assertEquals(composePage(extractPage(html, L), L), html);
});

// ---------- extraction truth ----------
Deno.test("extract: the model survives — title, theme, layout, slots, props", () => {
  const back = extractPage(composePage(model, L), L);
  assertEquals(back.title, model.title);
  assertEquals(back.theme, model.theme);
  assertEquals(back.layout, model.layout);
  assertEquals(back.slots.header?.[0]?.kind, "navbar");
  assertEquals(back.slots.main?.length ?? 0, 3);
  const proof = back.slots.main?.[1];
  assertEquals(proof?.kind, "proof");
  assertEquals((proof?.props as { stats: Array<{ value: string }> }).stats[0]?.value, "8,145");
  assertEquals(back.slots.footer?.[0]?.kind, "footer");
});

// ---------- PKG-029: the page's own identity — title, description, palette ----------
Deno.test("page identity: composePage emits <meta name=description> when the model carries one", () => {
  const described: PageModel = { ...model, description: "Rooms that hold lives — measured, made, handed over." };
  const html = composePage(described, L);
  assertMatch(html, /<meta name="description" content="Rooms that hold lives — measured, made, handed over\.">/);
});

Deno.test("page identity: no description in the model, no meta in the bytes", () => {
  const html = composePage(model, L); // the fixture carries no description
  assert(!/<meta name="description"/.test(html), "the meta must be absent when no description is set");
});

Deno.test("page identity: extract recovers the description and the byte law holds with one", () => {
  const described: PageModel = { ...model, description: 'Measured & "handed over" <always>' };
  const html = composePage(described, L);
  const back = extractPage(html, L);
  assertEquals(back.description, 'Measured & "handed over" <always>');
  assertEquals(composePage(back, L), html);
});

// ---------- PKG-030: the Role editor's palette override ----------
Deno.test("palette override: composePage merges it after the world vars in :root", () => {
  // the fixture's world is beauty — its light accent is #9c5a4c
  const recolored: PageModel = { ...model, palette: { accent: "#B7C7A9" } };
  const html = composePage(recolored, L);
  const root = html.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";
  assertMatch(root, /--accent:#9c5a4c/, "the world's own accent still stands");
  assertMatch(root, /--accent:#B7C7A9/, "the override lands in :root");
  assert(
    root.indexOf("--accent:#9c5a4c") < root.indexOf("--accent:#B7C7A9"),
    "the override is merged AFTER the world vars — last write wins",
  );
});

Deno.test("palette override: an entry equal to the world's own value is no override at all", () => {
  const same: PageModel = { ...model, palette: { accent: "#9c5a4c" } };
  assertEquals(composePage(same, L), composePage(model, L));
});

Deno.test("palette override: no palette in the model, the world vars appear exactly once", () => {
  const html = composePage(model, L); // the fixture carries no palette
  const root = html.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";
  assertEquals([...root.matchAll(/--accent:/g)].length, 1);
});

Deno.test("palette override: extract recovers the override", () => {
  const recolored: PageModel = { ...model, palette: { accent: "#B7C7A9", ink: "#101010" } };
  const back = extractPage(composePage(recolored, L), L);
  assertEquals(back.palette, { accent: "#B7C7A9", ink: "#101010" });
});

Deno.test("palette override: the byte law holds with one", () => {
  const recolored: PageModel = { ...model, palette: { accent: "#B7C7A9", soft: "rgba(30,30,30,.2)" } };
  const html = composePage(recolored, L);
  assertEquals(composePage(extractPage(html, L), L), html);
});

// ---------- marker v2: deterministic ids + studio labels ----------
Deno.test("marker v2: two hero instances in main get distinct ids (hero-1, hero-2)", () => {
  const hero = model.slots.main?.[0];
  assert(hero, "fixture has a hero");
  const twins: PageModel = { ...model, slots: { ...model.slots, main: [hero, { ...hero }] } };
  const html = composePage(twins, L);
  // the id segment is always present and unlabeled markers end right after it
  const markers = [...html.matchAll(/<!--nn-section:hero:[a-z-]*:id="hero-\d+"-->/g)].map((m) => m[0]);
  assertEquals(markers.length, 2, "both heroes carry a v2 marker with an id");
  assert(markers[0] !== markers[1], "the two hero markers differ");
  const ids = [...html.matchAll(/<!--nn-section:hero:[a-z-]*:id="([^"]+)"/g)].map((m) => m[1]);
  assertEquals(ids, ["hero-1", "hero-2"]);
});

Deno.test("marker v2: a labeled hero rides the marker and survives the round trip", () => {
  const hero = model.slots.main?.[0];
  assert(hero, "fixture has a hero");
  const labeled: PageModel = {
    ...model,
    slots: { ...model.slots, main: [{ ...hero, label: "My Hero" }] },
  };
  const html = composePage(labeled, L);
  assertMatch(html, /<!--nn-section:hero:[a-z-]*:id="hero-1" label="My%20Hero"-->/);
  const back = extractPage(html, L);
  assertEquals(back.slots.main?.[0]?.id, "hero-1");
  assertEquals(back.slots.main?.[0]?.label, "My Hero");
  // studio metadata must not disturb the page byte law
  assertEquals(composePage(back, L), html);
});

Deno.test("marker v2: legacy 3-part markers still extract (no throw, no id/label)", () => {
  const html = composePage(model, L);
  const legacy = html.replace(
    /<!--nn-section:([a-z-]+):([a-z-]*)(?::id="[^"]*")?(?: label="[^"]*")?-->/g,
    "<!--nn-section:$1:$2-->",
  );
  const back = extractPage(legacy, L); // must not throw
  assertEquals(back.slots.header?.[0]?.kind, "navbar");
  assertEquals(back.slots.main?.length ?? 0, 3);
  const hero = back.slots.main?.[0];
  assertEquals(hero?.kind, "hero");
  assertEquals(hero?.id, undefined);
  assertEquals(hero?.label, undefined);
});

// ---------- instance-bound end-to-end (issue #3): two heroes are two full citizens ----------
// The labeled two-hero fixture — distinct ids, distinct labels, distinct props:
// exactly the shape a labeled save produces and a load must hand back whole.
const heroPrime = {
  kind: "hero", variant: "atelier", id: "hero-1", label: "Hero Prime",
  props: { variant: "atelier", veil: false, kicker: "PRIME", headline: "Rooms that hold lives.", lede: "Measured, made, handed over.", credentials: "SINCE 2012", actions: [{ cls: "btn primary", href: "#main", label: "Begin" }] },
};
const heroSecond = {
  kind: "hero", variant: "centered", id: "hero-2", label: "Hero Second",
  props: { variant: "centered", veil: false, kicker: "SECOND", headline: "The second voice.", lede: "Two heroes, two stories.", credentials: "ALSO HERE", actions: [{ cls: "btn", href: "#main", label: "Hear" }] },
};
const twins: PageModel = {
  ...model,
  slots: {
    ...model.slots,
    main: [heroPrime, model.slots.main![1]!, heroSecond],
  },
};

Deno.test("instance-bound: two heroes with distinct labels and props compose to distinct labeled markers", () => {
  const html = composePage(twins, L);
  assertMatch(html, /<!--nn-section:hero:atelier:id="hero-1" label="Hero%20Prime"-->/);
  assertMatch(html, /<!--nn-section:hero:centered:id="hero-2" label="Hero%20Second"-->/);
  assert(html.includes("Rooms that hold lives."), "hero-1's own headline is in the bytes");
  assert(html.includes("The second voice."), "hero-2's own headline is in the bytes");
});

Deno.test("instance-bound: the studio's save→load path hands back ids, labels, and both props whole", () => {
  const captured: { path: string; data: string }[] = [];
  const deps = { write: (path: string, data: string) => { captured.push({ path, data }); }, commit: (_msg: string) => {} };
  const saved = saveSite("zz-instance-test", JSON.parse(JSON.stringify(twins)), deps);
  assert(saved.ok, JSON.stringify(saved));
  assertEquals(captured.length, 1);
  const back = loadSite("zz-instance-test", () => captured[0]!.data);
  assert(back.ok && back.model, JSON.stringify(back));
  const m = back.model!;
  const first = m.slots.main?.[0];
  const last = m.slots.main?.[2];
  assertEquals(first?.id, "hero-1");
  assertEquals(first?.label, "Hero Prime");
  assertEquals((first?.props as { headline: string }).headline, "Rooms that hold lives.");
  assertEquals(last?.id, "hero-2");
  assertEquals(last?.label, "Hero Second");
  assertEquals((last?.props as { headline: string }).headline, "The second voice.");
});

Deno.test("instance-bound: the loaded two-hero model recomposes byte-identical (the load→compose leg)", () => {
  const html = composePage(twins, L);
  const captured: { path: string; data: string }[] = [];
  const deps = { write: (path: string, data: string) => { captured.push({ path, data }); }, commit: (_msg: string) => {} };
  const saved = saveSite("zz-instance-test", JSON.parse(JSON.stringify(twins)), deps);
  assert(saved.ok, JSON.stringify(saved));
  const back = loadSite("zz-instance-test", () => captured[0]!.data);
  assert(back.ok && back.model);
  assertEquals(composePage(back.model!, L), html);
});

// ---------- ground laws on composed pages ----------
Deno.test("ground laws: a hero-bearing composed page passes them all", () => {
  const html = composePage(model, L);
  const report = runAllLaws(html);
  assertEquals(report.violations, [], report.violations.map((v) => v.message).join("; "));
});

Deno.test("ground laws: every core citizen composes lawfully somewhere", () => {
  for (const kind of citizenKinds()) {
    // a lawful page announces itself: the hero carries the h1 (except when
    // the hero is the subject), the navbar stands in the header slot
    const hero = citizenModel("hero");
    const slots: PageModel["slots"] = kind === "navbar"
      ? { header: [citizenModel("navbar")], main: [hero] }
      : kind === "hero"
      ? { main: [hero] }
      : { main: [citizenModel(kind), hero] };
    const html = composePage({ title: "All citizens", theme: "pets", layout: "single", slots }, L);
    const report = runAllLaws(html);
    assertEquals(report.violations, [], `${kind}: ${report.violations.map((v) => v.message).join("; ")}`);
    if (!html.includes("<h1")) throw new Error(`${kind}: composed page has no announcement`);
  }
});

function citizenModel(kind: string): { kind: string; variant: string; props: Record<string, unknown> } {
  const table: Record<string, { variant: string; props: Record<string, unknown> }> = {
    navbar: { variant: "site", props: { brandHref: "#top", mark: "AL", name: "All Citizens", craftUpper: "THE EIGHT", navLabel: "Site", links: [{ label: "Main", href: "#main" }] } },
    hero: { variant: "centered", props: { variant: "centered", veil: false, kicker: "ALL", headline: "Every citizen, one page.", lede: "The whole catalog, composed.", credentials: "NOW", actions: [{ cls: "btn", href: "#main", label: "See" }] } },
    proof: { variant: "rows", props: { heading: "The count", stats: [{ value: "8", label: "citizens" }] } },
    story: { variant: "chapters", props: { heading: "The story", chapters: [{ heading: "One", lines: ["A line."] }] } },
    ledger: { variant: "ledger", props: { heading: "The ledger", items: [{ name: "Entry", line: "A line." }] } },
    feed: { variant: "grid", props: { heading: "The feed", quotes: [{ text: "A real caption.", likes: 5, when: "Jul 2026" }] } },
    contact: { variant: "form", props: { heading: "Say hello", note: "Two lines.", cta: "Go", whatsapp: "919876543210" } },
    footer: { variant: "closing", props: { mark: "All Citizens · Now", phone: "+91 98765 43210" } },
    image: { variant: "frame", props: { src: "", alt: "The work, named.", shape: "arch", focal: "" } },
  };
  return { kind, ...table[kind]! };
}

// ---------- ISSUE-8: the eye (hidden) and the lock ----------
// The eye parks an instance out of the composed bytes while the model keeps
// it; the lock is pure editor state and never touches the bytes. These are
// the ENGINE laws — the studio half (payload filter, lock map, rendered-index
// remap, the row toggles) is gated live by browser/cdp/probe-eye.mjs.

Deno.test("hide: a hidden instance contributes no bytes — the model keeps it", () => {
  const hero = model.slots.main?.[0];
  assert(hero, "fixture has a hero");
  const parked: PageModel = {
    ...model,
    slots: {
      ...model.slots,
      main: [{ ...hero, hidden: true }, ...(model.slots.main ?? []).slice(1)],
    },
  };
  const html = composePage(parked, L);
  assert(!html.includes("nn-section:hero"), "the hero's marker must be absent from the bytes");
  assert(html.includes("nn-section:proof"), "the sections after it still render");
  assertEquals(parked.slots.main?.length, 3, "the model retains the hidden instance");
});

Deno.test("hide: hidden instances consume no ordinals — rendered marker ids stay dense", () => {
  const hero = model.slots.main?.[0];
  assert(hero, "fixture has a hero");
  const parked: PageModel = {
    ...model,
    slots: { ...model.slots, main: [hero, { ...hero, hidden: true }, { ...hero }] },
  };
  const html = composePage(parked, L);
  const ids = [...html.matchAll(/<!--nn-section:hero:[a-z-]*:id="([^"]+)"/g)].map((m) => m[1]);
  assertEquals(ids, ["hero-1", "hero-2"], "the two RENDERED heroes are hero-1, hero-2 — the parked one consumed no ordinal");
});

Deno.test("hide: the page byte law survives a hidden instance", () => {
  const hero = model.slots.main?.[0];
  assert(hero, "fixture has a hero");
  const parked: PageModel = {
    ...model,
    slots: {
      ...model.slots,
      main: [{ ...hero, hidden: true }, ...(model.slots.main ?? []).slice(1)],
    },
  };
  const html = composePage(parked, L);
  assertEquals(composePage(extractPage(html, L), L), html);
});

Deno.test("hide: extract never recovers a hidden instance — it was never in the bytes", () => {
  const hero = model.slots.main?.[0];
  assert(hero, "fixture has a hero");
  const parked: PageModel = {
    ...model,
    slots: {
      ...model.slots,
      main: [{ ...hero, hidden: true }, ...(model.slots.main ?? []).slice(1)],
    },
  };
  const back = extractPage(composePage(parked, L), L);
  assertEquals(back.slots.main?.length, 2);
  for (const sec of back.slots.main ?? []) {
    assertEquals(sec.hidden, undefined, "extract cannot invent hidden state");
    assertEquals(sec.locked, undefined, "extract cannot invent lock state");
  }
});

Deno.test("lock: a locked instance composes byte-identical — the lock is editor-side", () => {
  const locked: PageModel = {
    ...model,
    slots: {
      ...model.slots,
      main: (model.slots.main ?? []).map((s, i) => (i === 0 ? { ...s, locked: true } : s)),
    },
  };
  assertEquals(composePage(locked, L), composePage(model, L));
});

// ---------- the Wix-grade property vocabulary (studio parity) ----------
const heroProps = { variant: "atelier", veil: false, kicker: "K", headline: "H", lede: "L", credentials: "C", actions: [{ cls: "btn primary", href: "#main", label: "Go" }] };

Deno.test("style vocabulary: the new fields emit, and the byte law round-trips", () => {
  const styled: PageModel = {
    title: "Styled", theme: "beauty", layout: "single",
    slots: {
      header: [],
      main: [{
        kind: "hero", variant: "atelier",
        style: {
          lineHeight: 1.25, letterSpacing: 2, textTransform: "uppercase",
          radiusCorners: { tl: 8, tr: 8, br: 0, bl: 0 },
          borderSides: { t: 1, r: 0, b: 1, l: 0 }, borderStyle: "dashed", borderColor: "#333",
          shadow: { x: 0, y: 4, blur: 12, spread: 2, color: "rgba(0,0,0,.2)" },
          marginSides: { t: 0, r: 0, b: 24, l: 0 },
        },
        props: heroProps,
      }],
      footer: [],
    },
  };
  const html = composePage(styled, L);
  assertMatch(html, /line-height:1\.25/, "line-height emits");
  assertMatch(html, /letter-spacing:2px/, "letter-spacing emits");
  assertMatch(html, /text-transform:uppercase/, "text-transform emits");
  assertMatch(html, /border-radius:8px 8px 0px 0px/, "per-corner radius emits, TL/TR/BR/BL");
  assertMatch(html, /border-width:1px 0px 1px 0px/, "per-side border widths emit");
  assertMatch(html, /border-style:dashed/, "border style emits");
  assertMatch(html, /box-shadow:0px 4px 12px 2px rgba\(0,0,0,\.2\)/, "full shadow emits x/y/blur/spread/colour");
  assertMatch(html, /margin:0px 0px 24px 0px/, "per-side margin emits");
  // the byte law: extract → compose is exact (the style JSON rides the marker)
  assertEquals(composePage(extractPage(html, L), L), html, "the style vocabulary round-trips byte-exact");
});

Deno.test("style vocabulary: a per-bp override emits in its @media block and round-trips", () => {
  const m: PageModel = {
    title: "Bp", theme: "beauty", layout: "single",
    slots: {
      header: [],
      main: [{
        kind: "hero", variant: "atelier",
        bp: { mobile: { lineHeight: 1.5, radiusCorners: { tl: 4 }, shadow: { y: 6, blur: 10 } } },
        props: heroProps,
      }],
      footer: [],
    },
  };
  const html = composePage(m, L);
  assertMatch(html, /@media[^{]*\{/, "the bp override rides an @media block");
  assertMatch(html, /line-height:1\.5/, "bp line-height emits");
  assertMatch(html, /border-radius:4px 0px 0px 0px/, "bp per-corner radius emits");
  assertMatch(html, /box-shadow:0px 6px 10px 0px rgba\(0,0,0,\.16\)/, "bp shadow emits with defaults filled");
  assertEquals(composePage(extractPage(html, L), L), html, "the bp vocabulary round-trips byte-exact");
});

// ---------- ISSUE-40/Wix per-breakpoint LAYOUT: hide + visual order ----------
// The Wix manual splits breakpoint-scoped layout from structural change:
//   * "You can hide elements from specific breakpoints. Go to the relevant
//     breakpoint, right-click the element and select Hide."
//     (studio-editor-designing-across-breakpoints)
//   * layout overrides = "position and size, as long as it does not move to a
//     different parent element" — per breakpoint; DOM order is structural and
//     "reflected across all breakpoints"
//     (studio-editor-designing-across-breakpoints,
//      studio-editor-reorganizing-elements-by-dom-order)
// The engine therefore emits Hide as display:none and re-order as the CSS
// `order` property, both inside the scoped max-width @media block.
const bpLayoutModel: PageModel = {
  title: "Bp layout", theme: "beauty", layout: "single",
  slots: {
    header: [],
    main: [
      { kind: "hero", variant: "atelier", bp: { tablet: { hidden: true }, mobile: { order: 2 } }, props: heroProps },
      { kind: "proof", variant: "rows", bp: { mobile: { order: -1 } }, props: { heading: "The count", stats: [{ value: "8", label: "citizens" }] } },
    ],
    footer: [],
  },
};

Deno.test("per-bp layout: Hide emits display:none in the scoped @media and targets a real root id", () => {
  const html = composePage(bpLayoutModel, L);
  // Wix's Tablet range "751px - 1000px" → the override scopes to max-width:1000
  assertMatch(html, /@media \(max-width:1000px\)\{#main-hero-1\{display:none\}\}/, "the tablet Hide is scoped CSS");
  // the scope must name an element that exists — the old `#hero-1` selector
  // matched only the HTML comment marker and was inert
  assertMatch(html, /<[a-z]+[^>]*\sid="main-hero-1"[^>]*data-component="hero"/, "the section root carries the scope id");
});

Deno.test("per-bp layout: Hide on tablet covers mobile by the cascade (a max-width query)", () => {
  const html = composePage(bpLayoutModel, L);
  // the tablet block is max-width:1000px, so a 390px viewport still matches it;
  // the mobile block never re-shows the hero. This is the manual's "changes on
  // larger breakpoints trickle down to smaller breakpoints" as CSS.
  assertMatch(html, /@media \(max-width:1000px\)\{#main-hero-1\{display:none\}\}/);
  assert(!/@media \(max-width:750px\)\{#main-hero-1\{[^}]*display:(?!none)/.test(html), "mobile never re-shows the hero");
});

Deno.test("per-bp layout: re-order emits CSS order within the same slot, per breakpoint", () => {
  const html = composePage(bpLayoutModel, L);
  // Wix's Mobile range "320px - 750px" → the override scopes to max-width:750
  assertMatch(html, /@media \(max-width:750px\)\{#main-hero-1\{order:2\}\}/, "the hero moves to order 2 on mobile");
  assertMatch(html, /@media \(max-width:750px\)\{#main-proof-1\{order:-1\}\}/, "the proof moves to order -1 on mobile");
});

Deno.test("per-bp layout: DOM order stays structural — the marker order is untouched", () => {
  const html = composePage(bpLayoutModel, L);
  const heroAt = html.indexOf("<!--nn-section:hero:");
  const proofAt = html.indexOf("<!--nn-section:proof:");
  assert(heroAt > -1 && proofAt > heroAt, "the bytes keep hero before proof at every breakpoint; only CSS order differs");
});

Deno.test("per-bp layout: the hide/order vocabulary round-trips byte-exact", () => {
  const html = composePage(bpLayoutModel, L);
  const back = extractPage(html, L);
  assertEquals(composePage(back, L), html, "compose(extract(html)) is byte-identical");
  assertEquals(back.slots.main?.[0]?.bp?.tablet, { hidden: true });
  assertEquals(back.slots.main?.[0]?.bp?.mobile, { order: 2 });
  assertEquals(back.slots.main?.[1]?.bp?.mobile, { order: -1 });
});

Deno.test("per-bp layout validation: the door carries hidden and order", () => {
  const parsed = pageModelFromRaw({
    title: "Validated", layout: "single",
    slots: { main: [{ kind: "hero", props: {}, bp: { mobile: { hidden: true, order: -1 } } }] },
  });
  assertEquals(parsed.slots.main?.[0]?.bp?.mobile, { hidden: true, order: -1 });
});

Deno.test("per-bp layout validation: hidden:false and a non-integer order are refused by name", () => {
  let hiddenErr = "";
  try {
    pageModelFromRaw({ title: "Bad", layout: "single", slots: { main: [{ kind: "hero", props: {}, bp: { mobile: { hidden: false } } }] } });
  } catch (e) { hiddenErr = (e as Error).message; }
  assertMatch(hiddenErr, /bp\.mobile\.hidden/);
  let fracErr = "";
  try {
    pageModelFromRaw({ title: "Bad", layout: "single", slots: { main: [{ kind: "hero", props: {}, bp: { mobile: { order: 1.5 } } }] } });
  } catch (e) { fracErr = (e as Error).message; }
  assertMatch(fracErr, /bp\.mobile\.order/);
  let rangeErr = "";
  try {
    pageModelFromRaw({ title: "Bad", layout: "single", slots: { main: [{ kind: "hero", props: {}, bp: { tablet: { order: 500 } } }] } });
  } catch (e) { rangeErr = (e as Error).message; }
  assertMatch(rangeErr, /bp\.tablet\.order/);
});

Deno.test("per-bp layout §§88: the writer's rebuild carries the breakpoint layer whole; the inspector exposes both rows", () => {
  // The strike: a field-by-field copy dropped the bp object. The copy is now
  // driven by one declaration (shared/webnetes/studio/section-rebuild.ts), so
  // the proof is behaviour - the layer survives the rebuild - where it used to
  // be a check that a line naming `out.bp` existed in compose.js.
  const layer = { tablet: { hidden: true, order: 2 } } as const;
  const section = { kind: "hero", variant: "atelier", id: "hero-1", props: {}, bp: layer } as SectionInstance;
  const rebuilt = rebuildSection(section, { variant: "atelier", id: "hero-1", draft: {}, defaults: {} });
  assertEquals(rebuilt.bp, layer, "the whole bp object rides the rebuild — nested hidden/order included");
  // WIX-BP §88: the page's additional breakpoints are deliberate model state —
  // the writer names them so a payload rebuild cannot silently drop them
  const writer = Deno.readTextFileSync(new URL("../public/studio/js/compose.js", new URL(".", import.meta.url)));
  assertMatch(writer, /breakpoints: state\.model\.breakpoints/, "the writer carries the page breakpoints field");
  const insp = Deno.readTextFileSync(new URL("../public/studio/js/inspector.js", new URL(".", import.meta.url)));
  assertMatch(insp, /st\.hidden = true/, "the inspector writes the per-bp Hide");
  assertMatch(insp, /numRow\("ORDER", "order", st/, "the inspector writes the per-bp visual order");
});

// ---------- WIX-BP: the Wix breakpoint ranges (parity repair) ----------
// The manual: Desktop "1001px and up", Tablet "751px - 1000px", Mobile
// "320px - 750px"; "up to 3 additional breakpoints", "up to 6 ... per page".
// (studio-editor-designing-across-breakpoints, studio-editor-managing-breakpoints)
// The engine must scope each override to its breakpoint's OWN upper bound, so
// a mobile edit reaches every phone (320-750) and a tablet edit every tablet
// (751-1000) — the old 768/390 preview widths left 391-750 and 769-1000 bare.

Deno.test("WIX-BP: override queries use the manual's ranges, not the preview widths", () => {
  const html = composePage(bpLayoutModel, L);
  assertMatch(html, /@media \(max-width:1000px\)/, "tablet scopes to 1000 (751-1000)");
  assertMatch(html, /@media \(max-width:750px\)/, "mobile scopes to 750 (320-750)");
  // the SECTION override rules (scoped to the section root id) never use the
  // old preview widths — the page shell's own macro tiers (a separate
  // vocabulary, tiers.ts) are not breakpoint overrides and are not asserted here
  assert(!/@media \(max-width:768px\)\{#main-/.test(html), "no section override uses the old tablet preview width");
  assert(!/@media \(max-width:390px\)/.test(html), "no section override uses the old mobile preview width");
  // the mobile block must come AFTER the tablet block (largest bound first) so
  // the narrower override wins inside its range — the Wix cascade as source order
  const tabletAt = html.indexOf("@media (max-width:1000px)");
  const mobileAt = html.indexOf("@media (max-width:750px)");
  assert(tabletAt > -1 && mobileAt > tabletAt, "largest bound first: the mobile rule follows the tablet rule");
});

Deno.test("WIX-BP: a tablet hide covers 769-1000 (the range the old 768 query missed)", () => {
  const html = composePage(bpLayoutModel, L);
  // a 900px viewport is inside Wix's Tablet range: the max-width:1000 rule matches
  const rule = html.match(/@media \(max-width:1000px\)\{#main-hero-1\{([^}]*)\}\}/)?.[1] ?? "";
  assert(rule.includes("display:none"), "at 900px the tablet rule applies (it would not have under max-width:768)");
});

Deno.test("WIX-BP: additional breakpoints emit their own scoped query and round-trip", () => {
  const m: PageModel = {
    title: "Bp custom", theme: "beauty", layout: "single",
    breakpoints: [{ id: "w600", max: 600 }, { id: "w900", max: 900 }],
    slots: {
      header: [],
      main: [{
        kind: "hero", variant: "atelier",
        bp: { w900: { fontSize: 30 }, w600: { fontSize: 24 }, mobile: { fontSize: 20 } },
        props: heroProps,
      }],
      footer: [],
    },
  };
  const html = composePage(m, L);
  assertMatch(html, / data-breakpoints="[^"]*w600[^"]*"/, "the page's breakpoints ride the html tag");
  assert(!/@media \(max-width:1000px\)\{#main-hero-1/.test(html), "no tablet override → no 1000px section rule");
  assertMatch(html, /@media \(max-width:900px\)\{#main-hero-1\{font-size:30px\}\}/, "the 900px breakpoint scopes to 900");
  assertMatch(html, /@media \(max-width:750px\)\{#main-hero-1\{font-size:20px\}\}/, "built-in mobile scopes to 750");
  assertMatch(html, /@media \(max-width:600px\)\{#main-hero-1\{font-size:24px\}\}/, "the 600px breakpoint scopes to 600");
  // cascade order: 900 > 750 > 600, largest bound first
  const order = ["900", "750", "600"].map((px) => html.indexOf(`@media (max-width:${px}px)`));
  assert(order.every((v, i) => v > -1 && (i === 0 || v > order[i - 1]!)), "rules are emitted largest-bound-first");
  assertEquals(composePage(extractPage(html, L), L), html, "the additional breakpoints round-trip byte-exact");
  assertEquals(extractPage(html, L).breakpoints, [{ id: "w600", max: 600 }, { id: "w900", max: 900 }]);
});

Deno.test("WIX-BP validation: additional breakpoints pass the door and the limits are named", () => {
  const parsed = pageModelFromRaw({
    title: "Bp door", layout: "single",
    breakpoints: [{ id: "w600", max: 600 }],
    slots: { main: [{ kind: "hero", props: {}, bp: { tablet: { hidden: true }, w600: { order: 1 } } }] },
  });
  assertEquals(parsed.breakpoints, [{ id: "w600", max: 600 }]);
  assertEquals(parsed.slots.main?.[0]?.bp?.["w600"], { order: 1 });

  const refuses = (raw: unknown, re: RegExp, label: string) => {
    let msg = "";
    try { pageModelFromRaw(raw); } catch (e) { msg = (e as Error).message; }
    assertMatch(msg, re, label);
  };
  // four additional breakpoints exceed "up to 3 additional" (six with the built-ins)
  refuses(
    { title: "Too many", layout: "single", breakpoints: [
      { id: "w400", max: 400 }, { id: "w500", max: 500 }, { id: "w600", max: 600 }, { id: "w700", max: 700 },
    ], slots: {} },
    /breakpoints: at most 3/, "the fourth additional breakpoint is refused by name",
  );
  // a built-in id cannot be reused by an additional breakpoint
  refuses({ title: "Clash", layout: "single", breakpoints: [{ id: "tablet", max: 600 }], slots: {} }, /breakpoints\[0\]\.id/, "a built-in id is refused");
  // two breakpoints cannot share a bound
  refuses({ title: "Dup", layout: "single", breakpoints: [{ id: "w600", max: 600 }, { id: "w600b", max: 600 }], slots: {} }, /breakpoints\[1\]\.max/, "a duplicate bound is refused");
  // a bound outside the sub-desktop range is refused
  refuses({ title: "Wide", layout: "single", breakpoints: [{ id: "w1200", max: 1200 }], slots: {} }, /breakpoints\[0\]\.max/, "a bound above 1000 is refused");
  // an override keyed to an undeclared breakpoint never emits — the door names it
  refuses({ title: "Ghost key", layout: "single", slots: { main: [{ kind: "hero", props: {}, bp: { w555: { order: 1 } } }] } }, /bp\.w555/, "an undeclared breakpoint key is refused");
  // Desktop is the base layer, never an override key
  refuses({ title: "Desktop key", layout: "single", slots: { main: [{ kind: "hero", props: {}, bp: { desktop: { order: 1 } } }] } }, /bp\.desktop/, "a desktop override key is refused");
});

// ---------- ISSUE-44: Wix "Animations and Effects" (entrance/hover/click/scroll) ----------
const fxModel: PageModel = {
  title: "Interactions", theme: "beauty", layout: "single",
  slots: {
    header: [],
    main: [{
      kind: "hero", variant: "atelier",
      style: {
        fx: {
          entrance: { preset: "slide", direction: 180, duration: 1.2, delay: 0.2, easing: "ease-in-out" },
          hover: { preset: "rotate", trigger: "start", angle: 6, duration: 0.4, easing: "ease-out" },
          click: { preset: "expand", trigger: "toggle", target: ".lede", scale: 110, duration: 0.5 },
          reveal: { type: "out", preset: "zoom", scale: 92, distance: 18, area: [10, 60], duration: 0.8 },
          // Wix Loop: Duration 3s + Repeat Delay 1.5s over one 4.5s cycle;
          // intensity is the engine's percent (100 = base amplitude).
          loop: { preset: "pulse", intensity: 140, duration: 3, repeatDelay: 1.5, easing: "ease-in-out" },
        },
      },
      props: heroProps,
    }],
    footer: [],
  },
};

Deno.test("fx: entrance emits real keyframes + the documented direction/duration/delay/easing knobs", () => {
  const html = composePage(fxModel, L);
  assertMatch(html, /@keyframes nn-ent-slide/, "the entrance keyframes are in the document");
  assertMatch(html, /animation:nn-ent-slide var\(--nn-ent-d,\.7s\) var\(--nn-ent-ease,ease-out\) var\(--nn-ent-delay,0s\) both/, "the entrance rule plays");
  assertMatch(html, /--nn-ent-d:1\.2s/, "Duration rides the root (seconds)");
  assertMatch(html, /--nn-ent-delay:0\.2s/, "Delay rides the root (seconds)");
  assertMatch(html, /--nn-ent-ease:ease-in-out/, "Easing rides the root");
  assertMatch(html, /--nn-ent-dir:180deg/, "Direction rides the root (degrees)");
  assertMatch(html, /data-nn-fx-scope="main-hero-1"/, "the section carries its deterministic scope");
});

Deno.test("fx: hover and click emit :hover / .nn-fx-on rules plus the DOM trigger attributes", () => {
  const html = composePage(fxModel, L);
  assertMatch(html, /\[data-nn-fx-scope="main-hero-1"\]:hover\{transform:rotate\(var\(--nn-hv-angle,8deg\)\)\}/, "hover is a real :hover rule");
  assertMatch(html, /--nn-hv-angle:6deg/, "Angle rides the root");
  assertMatch(html, /data-nn-click="toggle"/, "the click trigger is on the root");
  assertMatch(html, /data-nn-click-target="\.lede"/, "the animated element is a real child selector");
  assertMatch(html, /\[data-nn-fx-scope="main-hero-1"\] \.lede\.nn-fx-on\{transform:scale\(var\(--nn-cl-scale,1\.05\)\)\}/, "click drives the target's on-state");
  assertMatch(html, /<script data-nn-fx>/, "the click handler is real DOM script");
  assertMatch(html, /classList\.toggle\("nn-fx-on"\)/, "Toggle On/Off toggles the state class");
});

Deno.test("fx: scroll emits In/Out, the animation area, and the no-JS-safe hidden state", () => {
  const html = composePage(fxModel, L);
  assertMatch(html, /data-nn-reveal/, "the reveal is marked on the root");
  assertMatch(html, /data-nn-rev-type="out"/, "Animation type Out rides the root");
  assertMatch(html, /data-nn-rev-area-a="10" data-nn-rev-area-b="60"/, "Animation area rides the root");
  assertMatch(html, /\.nn-rev-hidden\[data-nn-fx-scope="main-hero-1"\]\{opacity:0;animation:none;transform:/, "the hidden state is real CSS, added only by script");
  assertMatch(html, /rootMargin:"-"\+\(100-b\)\+"% 0px -"\+a\+"% 0px"/, "the observer maps 0%=bottom / 100%=top to rootMargin");
});

Deno.test("fx: loop emits an infinite, reduced-motion-safe animation with the manual's five Adjust knobs", () => {
  const html = composePage(fxModel, L);
  assertMatch(html, /data-nn-loop="pulse"/, "the loop preset rides the root");
  // Duration 3s + Repeat Delay 1.5s: one 4.5s cycle, motion over the first
  // 66.67% and a hold for the rest — the only CSS shape for "repeat delay".
  assertMatch(html, /@keyframes nn-loop-main-hero-1-pulse\{0%,100%\{transform:scale\(1\)\}33\.34%\{transform:scale\(var\(--nn-loop-scale,1\.06\)\)\}\}/, "one cycle is duration + repeat delay");
  assertMatch(html, /--nn-loop-scale:1\.084/, "Intensity rides the root as the amplitude");
  assertMatch(html, /--nn-loop-t:4\.5s/, "Duration + Repeat Delay make the cycle length");
  assertMatch(html, /--nn-loop-ease:ease-in-out/, "Easing rides the root");
  assertMatch(html, /animation:nn-ent-slide .*both,nn-loop-main-hero-1-pulse var\(--nn-loop-t,4\.5s\) var\(--nn-loop-ease,linear\) 1\.4s infinite/, "the loop waits for the entrance, then repeats forever");
  assertMatch(html, /@media \(prefers-reduced-motion: no-preference\)\{.*nn-loop-main-hero-1-pulse/, "the loop is disabled under reduced motion");
});

Deno.test("fx: a loop without an entrance starts at 0s and drives Direction/Intensity on the root", () => {
  const loopOnly: PageModel = {
    title: "Loop only", theme: "beauty", layout: "single",
    slots: { header: [], main: [{ kind: "hero", variant: "atelier", style: { fx: { loop: { preset: "float", direction: 90, intensity: 50 } } }, props: heroProps }], footer: [] },
  };
  const html = composePage(loopOnly, L);
  assertMatch(html, /animation:nn-loop-main-hero-1-float var\(--nn-loop-t,2s\) var\(--nn-loop-ease,linear\) 0s infinite/, "no entrance means no dead delay");
  assertMatch(html, /--nn-loop-dir:90deg/, "Direction rides the root (degrees)");
  assertMatch(html, /--nn-loop-dist:8px/, "Intensity 50 halves the 16px base amplitude");
  assertMatch(html, /transform:translate\(calc\(cos\(var\(--nn-loop-dir,270deg\)\)/, "the float preset is a real translate keyframe");
  assertEquals(composePage(extractPage(html, L), L), html, "the loop survives the marker byte-exact");
});

Deno.test("fx: the Wix interaction vocabulary round-trips byte-exact through the marker", () => {
  const html = composePage(fxModel, L);
  const back = extractPage(html, L);
  assertEquals(composePage(back, L), html, "compose(extract(html)) is byte-identical");
  const fx = back.slots.main?.[0]?.style?.fx;
  assertEquals(fx?.entrance, { preset: "slide", direction: 180, duration: 1.2, delay: 0.2, easing: "ease-in-out" });
  assertEquals(fx?.hover?.preset, "rotate");
  assertEquals(fx?.click?.target, ".lede");
  assertEquals(fx?.reveal && typeof fx.reveal === "object" ? fx.reveal.area : undefined, [10, 60]);
  assertEquals(fx?.loop, { preset: "pulse", intensity: 140, duration: 3, repeatDelay: 1.5, easing: "ease-in-out" });
});

Deno.test("fx: the legacy string entrance stays legal and round-trips", () => {
  const legacy: PageModel = {
    title: "Legacy", theme: "beauty", layout: "single",
    slots: { header: [], main: [{ kind: "hero", variant: "atelier", style: { fx: { entrance: "rise", reveal: true } }, props: heroProps }], footer: [] },
  };
  const html = composePage(legacy, L);
  assertMatch(html, /animation:nn-ent-rise /, "the legacy preset still plays");
  assertEquals(composePage(extractPage(html, L), L), html);
});

Deno.test("fx validation: the door carries the full interaction shape", () => {
  const parsed = pageModelFromRaw({
    title: "Validated", layout: "single",
    slots: { main: [{ kind: "hero", props: {}, style: { fx: fxModel.slots.main![0]!.style!.fx } }] },
  });
  const fx = parsed.slots.main?.[0]?.style?.fx;
  assertEquals(fx?.entrance, { preset: "slide", direction: 180, duration: 1.2, delay: 0.2, easing: "ease-in-out" });
  assertEquals(fx?.click, { preset: "expand", trigger: "toggle", target: ".lede", scale: 110, duration: 0.5 });
  assertEquals(fx?.reveal && typeof fx.reveal === "object" ? fx.reveal.area : undefined, [10, 60]);
  assertEquals(fx?.loop, { preset: "pulse", intensity: 140, duration: 3, repeatDelay: 1.5, easing: "ease-in-out" });
});

Deno.test("fx validation: Toggle is click-only (the manual's stated limit)", () => {
  let error = "";
  try {
    pageModelFromRaw({ title: "Bad", layout: "single", slots: { main: [{ kind: "hero", props: {}, style: { fx: { hover: { preset: "fade", trigger: "toggle" } } } }] } });
  } catch (e) { error = (e as Error).message; }
  assertMatch(error, /style\.fx\.hover\.trigger/, "the refusal names the field");
});

Deno.test("fx validation: an unknown preset and a reversed animation area are refused by name", () => {
  let presetError = "";
  try {
    pageModelFromRaw({ title: "Bad", layout: "single", slots: { main: [{ kind: "hero", props: {}, style: { fx: { entrance: { preset: "wobble" } } } }] } });
  } catch (e) { presetError = (e as Error).message; }
  assertMatch(presetError, /style\.fx\.entrance\.preset/);
  let areaError = "";
  try {
    pageModelFromRaw({ title: "Bad", layout: "single", slots: { main: [{ kind: "hero", props: {}, style: { fx: { reveal: { area: [60, 20] } } } }] } });
  } catch (e) { areaError = (e as Error).message; }
  assertMatch(areaError, /style\.fx\.reveal\.area/);
  // the loop's own limits are named at the door
  let loopPresetError = "";
  try {
    pageModelFromRaw({ title: "Bad", layout: "single", slots: { main: [{ kind: "hero", props: {}, style: { fx: { loop: { preset: "wobble" } } } }] } });
  } catch (e) { loopPresetError = (e as Error).message; }
  assertMatch(loopPresetError, /style\.fx\.loop\.preset/);
  let intensityError = "";
  try {
    pageModelFromRaw({ title: "Bad", layout: "single", slots: { main: [{ kind: "hero", props: {}, style: { fx: { loop: { preset: "pulse", intensity: 500 } } } }] } });
  } catch (e) { intensityError = (e as Error).message; }
  assertMatch(intensityError, /style\.fx\.loop\.intensity/);
});

Deno.test("fx §§88: the writer's rebuild carries style.fx and its loop", () => {
  // The strike: the interactions are a model field nested inside style, and a
  // copy that named style but not style.fx dropped them. The rebuild now carries
  // `style` whole from one declaration; this proves the nested fields travel.
  const fx = { hover: { preset: "fade" }, loop: { preset: "pulse" } } as const;
  const section = { kind: "hero", variant: "atelier", id: "hero-1", props: {}, style: { fx } } as SectionInstance;
  const rebuilt = rebuildSection(section, { variant: "atelier", id: "hero-1", draft: {}, defaults: {} });
  assertEquals(rebuilt.style?.fx, fx, "the fx field rides the rebuild");
  assertEquals(rebuilt.style?.fx?.loop, fx.loop, "the loop object rides the rebuild");
});

// ---------- The Wix popup limit (and the missing-elements page law) ----------

Deno.test("Wix popup limit: a page carries at most one popup (validate.ts refuses two)", () => {
  const two = {
    title: "Two popups",
    theme: "beauty",
    layout: "single",
    slots: { main: [{ kind: "popup", props: {} }, { kind: "popup", props: {} }] },
  };
  let error = "";
  try { pageModelFromRaw(two); } catch (e) { error = (e as Error).message; }
  assertMatch(error, /at most one popup/, `two popups must be refused by name — got: ${error}`);
  const one = pageModelFromRaw({
    title: "One popup",
    theme: "beauty",
    layout: "single",
    slots: { main: [{ kind: "popup", props: {} }] },
  });
  assertEquals(one.slots.main?.length, 1, "one popup is admitted");
});

Deno.test("page byte law: the five missing elements compose and round-trip byte-exact", () => {
  const model: PageModel = {
    title: "The missing elements",
    theme: "atelier",
    layout: "single",
    slots: {
      main: [
        { kind: "hero", variant: "centered", props: { kicker: "K", headline: "H", lede: "L", credentials: "C", actions: [{ cls: "btn", href: "#main", label: "B" }] } },
        { kind: "video", variant: "single", props: { src: "assets/studio/film.mp4", autoplay: "on" } },
        { kind: "map", variant: "map", props: { manage: "multiple", moreLocations: "Branch | 4 Road | Back door |  | " } },
        { kind: "table", variant: "table", props: { columns: "A | B", rows: "1 | 2", dateFormat: "DD/MM/YYYY" } },
        { kind: "tabs", variant: "tabs", props: { labels: "One\nTwo", bodies: "Alpha\n---\nBeta" } },
        { kind: "popup", variant: "modal", props: { autoDisplay: "no" } },
      ],
    },
  };
  const html = composePage(model, L);
  for (const kind of ["video", "map", "table", "tabs", "popup"]) {
    assertMatch(html, new RegExp(`data-component="${kind}"`), `${kind}: the section composes`);
  }
  assertEquals(composePage(extractPage(html, L), L), html, "the composed page round-trips byte-exact");
});


// ---------- SEO: the Wix per-page panel (title/description/OG/canonical/JSON-LD) ----------
// The manual's labels and defaults, quoted in the model's comments; these
// tests prove the composed BYTES carry them and the round trip is exact.
const SEO_PAGE: PageModel = {
  ...model,
  description: "Rooms that hold lives — measured, made, handed over.",
  seo: {
    canonical: "https://cataloghouse.example/",
    index: false,
    tags: [
      { type: "meta", name: "geo.region", content: "IN-HR" },
      { type: "link", rel: "alternate", href: "https://cataloghouse.example/hi/" },
    ],
    jsonLd: [{
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: "The Catalog House",
      areaServed: ["Gurgaon", "Delhi"],
    }],
    social: {
      title: "The Catalog House — rooms that hold lives",
      description: "Measured, made, handed over.",
      image: "https://cataloghouse.example/og.jpg",
      siteName: "The Catalog House",
      x: { card: "large", title: "The Catalog House", description: "Rooms, measured.", image: "https://cataloghouse.example/x.jpg" },
    },
  },
};

Deno.test("seo: the composed head carries title, description, canonical, robots, og and x", () => {
  const html = composePage(SEO_PAGE, L);
  assertMatch(html, /<title>The Catalog House<\/title>/);
  assertMatch(html, /<meta name="description" content="Rooms that hold lives — measured, made, handed over\.">/);
  assertMatch(html, /<link rel="canonical" href="https:\/\/cataloghouse\.example\/">/);
  assertMatch(html, /<meta name="robots" content="noindex">/, "'Let search engines index this page' off emits noindex");
  assertMatch(html, /<meta property="og:title" content="The Catalog House — rooms that hold lives">/);
  assertMatch(html, /<meta property="og:type" content="Website">/, "og:type is always Website (the manual)");
  assertMatch(html, /<meta property="og:url" content="https:\/\/cataloghouse\.example\/">/);
  assertMatch(html, /<meta property="og:description" content="Measured, made, handed over\.">/);
  assertMatch(html, /<meta property="og:image" content="https:\/\/cataloghouse\.example\/og\.jpg">/);
  assertMatch(html, /<meta property="og:site_name" content="The Catalog House">/);
  assertMatch(html, /<meta name="x:card" content="large">/);
  assertMatch(html, /<meta name="x:title" content="The Catalog House">/);
  assertMatch(html, /<meta name="x:description" content="Rooms, measured\.">/);
  assertMatch(html, /<meta name="x:image" content="https:\/\/cataloghouse\.example\/x\.jpg">/);
});

Deno.test("seo: Additional Tags emit only the two permitted types, and JSON-LD rides a script", () => {
  const html = composePage(SEO_PAGE, L);
  assertMatch(html, /<meta name="geo\.region" content="IN-HR">/);
  assertMatch(html, /<link rel="alternate" href="https:\/\/cataloghouse\.example\/hi\/">/);
  assertMatch(html, /<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"LocalBusiness","name":"The Catalog House","areaServed":\["Gurgaon","Delhi"\]\}<\/script>/);
});

Deno.test("seo: the manual's cascade — og:title from the title, og:type always, no image by default", () => {
  const plain: PageModel = { ...model, description: "A sentence." };
  const html = composePage(plain, L);
  assertMatch(html, /<meta property="og:title" content="The Catalog House">/);
  assertMatch(html, /<meta property="og:type" content="Website">/);
  assertMatch(html, /<meta property="og:description" content="A sentence\.">/);
  assert(!/<meta property="og:image"/.test(html), "og:image is none unless set (the manual)");
  assert(!/<link rel="canonical"/.test(html), "no canonical field, no canonical tag in the pure model");
  assert(!/<meta name="robots"/.test(html), "all pages indexed by default — no robots meta");
  assert(!/<meta name="x:/.test(html), "no X settings, no x:* tags");
});

Deno.test("seo: canonical auto — withDefaultCanonical supplies the page URL, an author's wins", () => {
  const auto = withDefaultCanonical({ ...model }, "https://demo.nanonetes.com/");
  assertMatch(composePage(auto, L), /<link rel="canonical" href="https:\/\/demo\.nanonetes\.com\/">/);
  assertMatch(composePage(auto, L), /<meta property="og:url" content="https:\/\/demo\.nanonetes\.com\/">/);
  const set = withDefaultCanonical(SEO_PAGE, "https://demo.nanonetes.com/");
  assertMatch(composePage(set, L), /<link rel="canonical" href="https:\/\/cataloghouse\.example\/">/, "the author's canonical is kept");
});

Deno.test("seo: the block survives compose → extract → compose byte-exact, and the marker carries it", () => {
  // the canonical-order law: validate BEFORE composing (the validator is the
  // canonicalizer; raw shorthand would make the byte law read false)
  const page = pageModelFromRaw(JSON.parse(JSON.stringify(SEO_PAGE)));
  const html = composePage(page, L);
  assertMatch(html, / data-seo="/, "the seo block rides the html marker");
  const back = extractPage(html, L);
  assertEquals(back.seo, page.seo, "extract recovers the exact block");
  assertEquals(composePage(back, L), html, "the byte law holds with SEO set");
});

Deno.test("seo validation: the door carries the whole block and names the limit on refusal", () => {
  const parsed = pageModelFromRaw(JSON.parse(JSON.stringify(SEO_PAGE)));
  assertEquals(parsed.seo?.canonical, "https://cataloghouse.example/");
  assertEquals(parsed.seo?.index, false);
  assertEquals(parsed.seo?.tags?.length, 2);
  assertEquals(parsed.seo?.jsonLd?.length, 1);
  assertEquals(parsed.seo?.social?.x?.card, "large");

  const eleven = Array.from({ length: 11 }, (_, i) => ({ type: "meta", name: `custom-${i}`, content: "x" }));
  let tagErr = "";
  try { pageModelFromRaw({ title: "T", layout: "single", slots: {}, seo: { tags: eleven } }); } catch (e) { tagErr = (e as Error).message; }
  assertMatch(tagErr, /seo\.tags: at most 10/);

  let dupErr = "";
  try { pageModelFromRaw({ title: "T", layout: "single", slots: {}, seo: { tags: [{ type: "meta", name: "og:title", content: "x" }] } }); } catch (e) { dupErr = (e as Error).message; }
  assertMatch(dupErr, /duplicates a tag Wix creates automatically/);

  let linkErr = "";
  try { pageModelFromRaw({ title: "T", layout: "single", slots: {}, seo: { tags: [{ type: "link", rel: "canonical", href: "https://x.test/" }] } }); } catch (e) { linkErr = (e as Error).message; }
  assertMatch(linkErr, /duplicates a tag Wix creates automatically/);

  const six = Array.from({ length: 6 }, () => ({ "@type": "Thing" }));
  let jsonErr = "";
  try { pageModelFromRaw({ title: "T", layout: "single", slots: {}, seo: { jsonLd: six } }); } catch (e) { jsonErr = (e as Error).message; }
  assertMatch(jsonErr, /at most 5 markups/);

  let socialErr = "";
  try { pageModelFromRaw({ title: "T", layout: "single", slots: {}, seo: { social: { title: "x".repeat(81) } } }); } catch (e) { socialErr = (e as Error).message; }
  assertMatch(socialErr, /seo\.social\.title/, "social titles are capped at 80 (the manual's guidance)");

  let cardErr = "";
  try { pageModelFromRaw({ title: "T", layout: "single", slots: {}, seo: { social: { x: { card: "huge" } } } }); } catch (e) { cardErr = (e as Error).message; }
  assertMatch(cardErr, /seo\.social\.x\.card/);
});

Deno.test("seo §§88: the studio writer runCompose names the page-level seo block", () => {
  const writer = Deno.readTextFileSync(new URL("../public/studio/js/compose.js", new URL(".", import.meta.url)));
  assertMatch(writer, /seo: state\.model\.seo/, "runCompose names the seo field in the composed payload");
});

// ---------- custom code (Wix: Settings > Custom Code → "+ Add Custom Code") --
// The manual's dialog: name, code, "Place Code in" (Head / Body – start / Body
// – end), and the Code Type category. The placement is what makes the code
// load and execute: head snippets belong inside <head>, body-start snippets
// directly after <body>, body-end snippets last (where the performance guide
// says third-party scripts belong so normal content is not blocked).
// https://support.wix.com/en/article/wix-editor-embedding-custom-code-on-your-site
// https://support.wix.com/en/article/site-performance-using-third-party-code-on-your-site
const CUSTOM_PAGE = {
  title: "Custom Code House",
  theme: "beauty",
  layout: "single" as const,
  custom: [
    { name: "Site verification", code: '<meta name="verify-me" content="yes">\n<script>window.__NN_HEAD = 1;</script>', placement: "head", category: "essential" },
    { name: "Opening helper", code: '<script>window.__NN_START = 1;</script>', placement: "body-start", category: "functional" },
    { name: "Visit analytics", code: '<script>window.__NN_END = 1;</script>\n<!-- third-party, deferred -->', placement: "body-end", category: "analytic" },
  ],
  slots: { main: [{ kind: "hero", props: {} }] },
};

Deno.test("custom: the three placements emit inside the real head and body positions", () => {
  const page = pageModelFromRaw(JSON.parse(JSON.stringify(CUSTOM_PAGE)));
  const html = composePage(page, L);
  const headAt = html.indexOf("</head>");
  const bodyAt = html.indexOf("<body>");
  const pageAt = html.indexOf('class="nn-page"');
  const endAt = html.indexOf("</body>", pageAt);
  const headCode = html.indexOf("window.__NN_HEAD");
  const startCode = html.indexOf("window.__NN_START");
  const endCode = html.indexOf("window.__NN_END");
  assert(headCode > -1 && headCode < headAt, "Head snippet is inside <head>");
  assert(startCode > bodyAt && startCode < pageAt, "Body – start snippet is right after <body>");
  assert(endCode > pageAt && endCode < endAt, "Body – end snippet is before </body>");
  assertEquals((html.match(/<!--nn-custom /g) ?? []).length, 3, "one marker per snippet");
  assertEquals((html.match(/<!--\/nn-custom-->/g) ?? []).length, 3, "one closing marker per snippet");
});

Deno.test("custom: the snippet bytes are verbatim — never rewritten or escaped", () => {
  const page = pageModelFromRaw(JSON.parse(JSON.stringify(CUSTOM_PAGE)));
  const html = composePage(page, L);
  for (const snippet of page.custom ?? []) {
    assert(html.includes(snippet.code), `the ${snippet.placement} snippet's own bytes are emitted verbatim`);
  }
  assert(html.includes("<!-- third-party, deferred -->"), "an HTML comment inside code survives verbatim");
});

Deno.test("custom: the whole list survives compose → extract → compose byte-exact", () => {
  const page = pageModelFromRaw(JSON.parse(JSON.stringify(CUSTOM_PAGE)));
  const html = composePage(page, L);
  const back = extractPage(html, L);
  assertEquals(back.custom, page.custom, "name, code, placement and category all ride back");
  assertEquals(composePage(back, L), html, "the byte law holds with custom code set");
  // a page with no custom code keeps its exact bytes (nothing is emitted)
  const plain = pageModelFromRaw({ title: "Plain", layout: "single", slots: {} });
  const plainHtml = composePage(plain, L);
  assert(!plainHtml.includes("nn-custom"), "no snippet, no marker");
});

Deno.test("custom: the door requires name + placement, defaults category to Essential, and carries legacy head/body", () => {
  const parsed = pageModelFromRaw(JSON.parse(JSON.stringify(CUSTOM_PAGE)));
  assertEquals(parsed.custom?.length, 3);
  assertEquals(parsed.custom?.[2]?.category, "analytic");

  let nameErr = "";
  try { pageModelFromRaw({ title: "T", layout: "single", slots: {}, custom: [{ code: "<script>x</script>", placement: "head" }] }); } catch (e) { nameErr = (e as Error).message; }
  assertMatch(nameErr, /custom\[0\]\.name/, "a snippet without a name is refused by path");

  let placeErr = "";
  try { pageModelFromRaw({ title: "T", layout: "single", slots: {}, custom: [{ name: "N", code: "<script>x</script>" }] }); } catch (e) { placeErr = (e as Error).message; }
  assertMatch(placeErr, /custom\[0\]\.placement/, "the manual states no placement default — the door refuses an absent one");

  let badPlaceErr = "";
  try { pageModelFromRaw({ title: "T", layout: "single", slots: {}, custom: [{ name: "N", code: "x", placement: "footer" }] }); } catch (e) { badPlaceErr = (e as Error).message; }
  assertMatch(badPlaceErr, /expected head\|body-start\|body-end/);

  const defaulted = pageModelFromRaw({ title: "T", layout: "single", slots: {}, custom: [{ name: "N", code: "x", placement: "body-end" }] });
  assertEquals(defaulted.custom?.[0]?.category, "essential", "the manual's default category is Essential");

  let closeErr = "";
  try { pageModelFromRaw({ title: "T", layout: "single", slots: {}, custom: [{ name: "N", code: "<!--/nn-custom-->", placement: "head" }] }); } catch (e) { closeErr = (e as Error).message; }
  assertMatch(closeErr, /would end the snippet early/, "a snippet cannot forge its own closing marker");

  // the pre-dialog ISSUE-47 shape still opens: head → Head, body → Body – end
  const legacy = pageModelFromRaw({ title: "T", layout: "single", slots: {}, custom: { head: "<meta name=legacy>", body: "<script>legacy()</script>" } });
  assertEquals(legacy.custom?.map((c) => c.placement), ["head", "body-end"]);
  const legacyHtml = composePage(legacy, L);
  assert(legacyHtml.includes("<!--nn-custom placement=\"head\""));
  assertEquals(extractPage(legacyHtml, L).custom?.[1]?.code, "<script>legacy()</script>");
});

Deno.test("custom §§88: the studio writer runCompose names the custom snippets", () => {
  const writer = Deno.readTextFileSync(new URL("../public/studio/js/compose.js", new URL(".", import.meta.url)));
  assertMatch(writer, /custom: state\.model\.custom/, "runCompose names the custom field in the composed payload");
});

// ---------- SITE custom code (Wix: "Add Code to Pages") ---------------------
// The manual's third dialog field: "All pages" — "This adds the code to all of
// your site's pages, including any new pages that you create in the future" —
// or "Choose specific pages"; All pages then chooses to "load the code only
// once per visit, or on each page your visitor opens." Site state, so these
// snippets are merged at compose time and NEVER absorbed by a page model.
// https://support.wix.com/en/article/wix-editor-embedding-custom-code-on-your-site
const SITE_CUSTOM: SiteCustomCode[] = [
  { name: "Site tag", code: '<meta name="site-tag" content="yes">\n<script>window.__NN_SITE = 1;</script>', placement: "head", category: "analytic", scope: "all-pages", load: "each-page-view" },
  { name: "About only", code: '<meta name="about-only" content="1">', placement: "body-end", category: "functional", scope: "specific-pages", pages: ["about"] },
];

Deno.test("site custom: All pages reaches every page (future ones too); specific pages only their list", () => {
  const page = pageModelFromRaw(JSON.parse(JSON.stringify(CUSTOM_PAGE)));
  const home = composePage(page, L, { pageName: "home", custom: SITE_CUSTOM });
  const about = composePage(page, L, { pageName: "about", custom: SITE_CUSTOM });
  // a page created after the snippet was written — the manual's "including any
  // new pages that you create in the future"
  const later = composePage(page, L, { pageName: "pricing-2027", custom: SITE_CUSTOM });
  for (const [name, html] of [["home", home], ["about", about], ["pricing-2027", later]] as const) {
    assert(html.includes("window.__NN_SITE = 1;"), `${name} carries the All pages snippet`);
  }
  assert(!home.includes("about-only"), "home does not carry a snippet assigned to about");
  assert(!later.includes("about-only"), "a future page is not in a specific-pages list");
  assert(about.includes("about-only"), "about carries its specific-pages snippet");
  // a page with no site context keeps its exact bytes
  const plain = composePage(page, L);
  assert(!plain.includes("nn-site-custom"), "no site context, no site marker");
  assertEquals(composePage(page, L, { pageName: "home", custom: [] }), plain);
});

Deno.test("wix layout parity: CSS unit sizing, 100vh Fit-to-screen, Hug/Stretch, aspect-ratio, Sticky/Pinned, Overflow, and Fluid text round-trip byte-exact", () => {
  const raw = {
    title: "Wix Layout Parity",
    theme: "beauty",
    layout: "single",
    slots: {
      main: [
        {
          kind: "flexbox",
          variant: "mosaic",
          props: {},
          style: {
            cssW: "92%",
            cssH: "calc(100vh - 64px)",
            minW: 280,
            maxW: "1200px",
            heightMode: "fit-screen",
            responsive: "hug",
            aspectRatio: "16/9",
            posType: "sticky",
            pinEdge: "top",
            pinOffset: 16,
            overflow: "scroll",
            fontMin: 16,
            fontMax: 32,
          },
          bp: {
            tablet: {
              cssW: "100%",
              heightMode: "auto",
              posType: "default",
              overflow: "hidden",
              fontMin: 14,
              fontMax: 24,
            },
          },
        },
      ],
    },
  };
  const page = pageModelFromRaw(raw);
  const html = composePage(page, L);
  assertMatch(html, /width:92%/);
  assertMatch(html, /height:calc\(100vh - 64px\)/);
  assertMatch(html, /min-width:280px/);
  assertMatch(html, /max-width:1200px/);
  assertMatch(html, /min-height:100vh/);
  assertMatch(html, /width:fit-content;height:fit-content/);
  assertMatch(html, /aspect-ratio:16\/9/);
  assertMatch(html, /position:sticky;top:16px/);
  assertMatch(html, /overflow:scroll/);
  assertMatch(html, /font-size:clamp\(16px,2\.5vw,32px\)/);
  assertMatch(html, /@media \(max-width:1000px\)\{#main-flexbox-1\{[^}]*width:100%[^}]*overflow:hidden/);
  const back = extractPage(html, L);
  assertEquals(composePage(back, L), html, "byte-exact round trip for all new Wix layout fields");
});

Deno.test("site custom: a page model never absorbs site code — extract strips it, compose re-adds it", () => {
  const page = pageModelFromRaw(JSON.parse(JSON.stringify(CUSTOM_PAGE)));
  const html = composePage(page, L, { pageName: "about", custom: SITE_CUSTOM });
  const back = extractPage(html, L);
  assertEquals(back.custom, page.custom, "extract returns only the page's own snippets");
  assertEquals(composePage(back, L, { pageName: "about", custom: SITE_CUSTOM }), html,
    "compose(extract(published)) with the same site context reproduces the bytes");
  assert(!composePage(back, L).includes("nn-site-custom"), "without the site context the site bytes are gone");
});

Deno.test("site custom: the marker is deterministic and names the snippet's scope", () => {
  const page = pageModelFromRaw({ title: "T", layout: "single", slots: {} });
  const html = composePage(page, L, { pageName: "home", custom: SITE_CUSTOM });
  assertEquals(html, composePage(page, L, { pageName: "home", custom: JSON.parse(JSON.stringify(SITE_CUSTOM)) }),
    "identical input, identical bytes");
  const id = siteCustomId(SITE_CUSTOM[0]!);
  assert(html.includes(`<!--nn-site-custom placement="head"`), "site marker is distinguishable from page code");
  assert(html.includes(`id="${id}"`), "the marker carries the deterministic id");
  assert(html.includes('scope="all-pages"') && html.includes('load="each-page-view"'));
  const aboutHtml = composePage(page, L, { pageName: "about", custom: SITE_CUSTOM });
  assert(aboutHtml.includes('scope="specific-pages"') && aboutHtml.includes('pages="%5B%22about%22%5D"'));
});

Deno.test("site custom: once per visit gates the script; each page view stays verbatim", () => {
  const page = pageModelFromRaw({ title: "T", layout: "single", slots: {} });
  const once: SiteCustomCode[] = [{
    name: "Visit counter",
    code: '<script>window.__ONCE = (window.__ONCE || 0) + 1;</script>',
    placement: "head", category: "analytic", scope: "all-pages", load: "once-per-visit",
  }];
  const gated = composePage(page, L, { pageName: "home", custom: once });
  assert(gated.includes('data-nn-once="'), "the guard is emitted");
  assert(gated.includes('type="text/plain"'), "the executable script is inert until the guard runs");
  assert(gated.includes("sessionStorage"), "the visit boundary is the browser session");
  assert(!gated.includes("<script>window.__ONCE = (window.__ONCE || 0) + 1;</script>"),
    "the raw script tag is not directly executable on a repeat view");
  // the author's code is still present, byte-for-byte, inside the inert element
  assert(gated.includes("window.__ONCE = (window.__ONCE || 0) + 1;"), "the snippet's own bytes survive");

  const each: SiteCustomCode[] = [{ ...once[0]!, load: "each-page-view" }];
  const direct = composePage(page, L, { pageName: "home", custom: each });
  assert(direct.includes("<script>window.__ONCE = (window.__ONCE || 0) + 1;</script>"),
    "each page view emits the author's script verbatim");
  assert(!direct.includes("data-nn-once="), "no guard on each page view");
  assertEquals(composePage(extractPage(direct, L), L, { pageName: "home", custom: each }), direct);
});

Deno.test("site custom: the door requires the manual's choices and refuses meaningless combinations", () => {
  const ok = siteCustomFromRaw(JSON.parse(JSON.stringify(SITE_CUSTOM)));
  assertEquals(ok, SITE_CUSTOM);
  assertEquals(ok[0]!.category, "analytic");

  let scopeErr = "";
  try { siteCustomFromRaw([{ name: "N", code: "x", placement: "head" }]); } catch (e) { scopeErr = (e as Error).message; }
  assertMatch(scopeErr, /custom\[0\]\.scope/, "the Add Code to Pages choice is required");

  let loadErr = "";
  try { siteCustomFromRaw([{ name: "N", code: "x", placement: "head", scope: "all-pages" }]); } catch (e) { loadErr = (e as Error).message; }
  assertMatch(loadErr, /custom\[0\]\.load/, "All pages requires the once-per-visit / each-page-view choice");

  let pagesWithAll = "";
  try { siteCustomFromRaw([{ name: "N", code: "x", placement: "head", scope: "all-pages", load: "each-page-view", pages: ["about"] }]); } catch (e) { pagesWithAll = (e as Error).message; }
  assertMatch(pagesWithAll, /remove the page list/, "All pages and a page list are mutually exclusive");

  let emptyPages = "";
  try { siteCustomFromRaw([{ name: "N", code: "x", placement: "head", scope: "specific-pages", pages: [] }]); } catch (e) { emptyPages = (e as Error).message; }
  assertMatch(emptyPages, /choose at least one page/);

  let loadSpecific = "";
  try { siteCustomFromRaw([{ name: "N", code: "x", placement: "head", scope: "specific-pages", pages: ["home"], load: "once-per-visit" }]); } catch (e) { loadSpecific = (e as Error).message; }
  assertMatch(loadSpecific, /applies to "All pages" only/);

  let dupPage = "";
  try { siteCustomFromRaw([{ name: "N", code: "x", placement: "head", scope: "specific-pages", pages: ["home", "home"] }]); } catch (e) { dupPage = (e as Error).message; }
  assertMatch(dupPage, /listed twice/);

  let badName = "";
  try { siteCustomFromRaw([{ name: "N", code: "x", placement: "head", scope: "specific-pages", pages: ["About Us"] }]); } catch (e) { badName = (e as Error).message; }
  assertMatch(badName, /expected a page name/);

  let closeErr = "";
  try { siteCustomFromRaw([{ name: "N", code: "<!--/nn-site-custom-->", placement: "head", scope: "all-pages", load: "each-page-view" }]); } catch (e) { closeErr = (e as Error).message; }
  assertMatch(closeErr, /closing marker/, "a snippet cannot forge its own closing marker");

  // the registry record shape is accepted as well as the bare list
  assertEquals(siteCustomFromRaw({ site: "zz", custom: SITE_CUSTOM, savedAt: 1 }), SITE_CUSTOM);
});

Deno.test("site custom registry: save → read round-trips; a corrupt record reads as empty, never a crash", () => {
  const writes: Record<string, string> = {};
  const deps = { write: (p: string, d: string) => { writes[p] = d; }, commit: () => {} };
  const saved = saveSiteCustom("zz-site", SITE_CUSTOM, deps);
  assert(saved.ok, JSON.stringify(saved));
  assertEquals(readSiteCustom("zz-site", (p) => writes[p] ?? ""), SITE_CUSTOM);
  assertEquals(readSiteCustom("zz-site", () => "{ not json"), []);
  assertEquals(readSiteCustom("zz-site", () => JSON.stringify({ custom: [{ scope: "nope" }] })), []);
  // an invalid write is refused by name and writes nothing
  const before = writes["aside/zz-site/custom.json"];
  const bad = saveSiteCustom("zz-site", [{ name: "N", code: "x", placement: "head" }], deps);
  assert(!bad.ok && /custom\[0\]\.scope/.test(bad.error ?? ""), JSON.stringify(bad));
  assertEquals(writes["aside/zz-site/custom.json"], before);
});

Deno.test("site custom: composeHandler carries the context; pageNameOfSlug speaks the picker's vocabulary", () => {
  const page = JSON.parse(JSON.stringify(CUSTOM_PAGE));
  const r = composeHandler(page, { pageName: "about", custom: SITE_CUSTOM });
  assert(r.ok, JSON.stringify(r));
  assert(r.html!.includes("about-only") && r.html!.includes("__NN_SITE"));
  const bad = composeHandler(page, { pageName: "About Us", custom: [] });
  assert(!bad.ok && /site\.pageName/.test(bad.error ?? ""), JSON.stringify(bad));
  assertEquals(pageNameOfSlug("zz-site"), "home");
  assertEquals(pageNameOfSlug("zz-site~about"), "about");
});

// ---------- the sitemap + robots files (Wix article: understanding-your-sites-sitemap-file) ----------
Deno.test("sitemap: the index lists pages-sitemap.xml; robots points at the index", () => {
  const files = siteSeoFiles(SEO_PAGE, "https://demo.nanonetes.com/", "2026-11-12");
  assertMatch(files.index, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assertMatch(files.index, /<sitemapindex xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assertMatch(files.index, /<loc>https:\/\/demo\.nanonetes\.com\/pages-sitemap\.xml<\/loc>/);
  assertMatch(files.index, /<lastmod>2026-11-12<\/lastmod>/);
  assertMatch(files.robots, /^User-agent: \*\nAllow: \/\n\nSitemap: https:\/\/demo\.nanonetes\.com\/sitemap\.xml\n$/);
});

Deno.test("sitemap: the pages urlset carries loc, lastmod and image:loc", () => {
  const withImage: PageModel = {
    ...model,
    slots: {
      ...model.slots,
      main: [...(model.slots.main ?? []), { kind: "image", props: { src: "assets/studio/room.jpg", alt: "A room, named.", shape: "arch", focal: "" } }],
    },
  };
  const files = siteSeoFiles(withImage, "https://demo.nanonetes.com/", "2026-11-12");
  assertMatch(files.pages, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9" xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1">/);
  assertMatch(files.pages, /<loc>https:\/\/demo\.nanonetes\.com\/<\/loc>/);
  assertMatch(files.pages, /<lastmod>2026-11-12<\/lastmod>/);
  assertMatch(files.pages, /<image:image><image:loc>https:\/\/demo\.nanonetes\.com\/assets\/studio\/room\.jpg<\/image:loc><\/image:image>/);
  // an absolute image URL stays absolute
  const abs: PageModel = { ...withImage, slots: { ...withImage.slots, main: [...(withImage.slots.main ?? []).slice(0, -1), { kind: "image", props: { src: "https://cdn.example/a.jpg" } }] } };
  assertMatch(siteSeoFiles(abs, "https://demo.nanonetes.com/").pages, /<image:loc>https:\/\/cdn\.example\/a\.jpg<\/image:loc>/);
});

Deno.test("sitemap: a noindexed page, or one whose canonical points elsewhere, is left out", () => {
  const off: PageModel = { ...model, seo: { index: false } };
  assertEquals(siteSeoFiles(off, "https://demo.nanonetes.com/").pages.includes("<url>"), false);
  const elsewhere: PageModel = { ...model, seo: { canonical: "https://other.example/" } };
  assertEquals(siteSeoFiles(elsewhere, "https://demo.nanonetes.com/").pages.includes("<url>"), false);
  // a trailing slash difference is the same page
  const slash: PageModel = { ...model, seo: { canonical: "https://demo.nanonetes.com" } };
  assert(siteSeoFiles(slash, "https://demo.nanonetes.com/").pages.includes("<url>"));
});

Deno.test("sitemap: one site sitemap lists every page, each at its own URL", () => {
  const about: PageModel = {
    ...model,
    title: "About the House",
    seo: { canonical: "https://demo.nanonetes.com/about" },
    slots: { main: [...(model.slots.main ?? []), { kind: "image", props: { src: "assets/studio/people.jpg" } }] },
  };
  const { pages, index } = siteSeoFilesFor(
    [
      { model, pageUrl: "https://demo.nanonetes.com/", lastmod: "2026-11-12" },
      { model: about, pageUrl: "https://demo.nanonetes.com/about", lastmod: "2026-11-14" },
    ],
    "https://demo.nanonetes.com/",
  );
  // Wix builds ONE sitemap for all site pages — the home model is not the site
  assertMatch(pages, /<loc>https:\/\/demo\.nanonetes\.com\/<\/loc>/);
  assertMatch(pages, /<loc>https:\/\/demo\.nanonetes\.com\/about<\/loc>/, "a sub-page's loc is its exact served URL");
  assert(!pages.includes("https://demo.nanonetes.com/about/"), "no trailing-slash URL the site 301s");
  // a relative image on /about resolves from the site root, not /about/assets
  assertMatch(pages, /<image:loc>https:\/\/demo\.nanonetes\.com\/assets\/studio\/people\.jpg<\/image:loc>/);
  // the sitemap's own lastmod is the latest change across the site
  assertMatch(index, /<loc>https:\/\/demo\.nanonetes\.com\/pages-sitemap\.xml<\/loc><lastmod>2026-11-14<\/lastmod>/);
});

Deno.test("sitemap: an un-indexed page drops out without hiding the rest of the site", () => {
  const about: PageModel = { ...model, seo: { index: false } };
  const { pages } = siteSeoFilesFor(
    [
      { model, pageUrl: "https://demo.nanonetes.com/", lastmod: "2026-11-12" },
      { model: about, pageUrl: "https://demo.nanonetes.com/about", lastmod: "2026-11-14" },
    ],
    "https://demo.nanonetes.com/",
  );
  assertMatch(pages, /<loc>https:\/\/demo\.nanonetes\.com\/<\/loc>/);
  assert(!pages.includes("/about<"), "the un-indexed page is not listed");
});

Deno.test("sitemap: the builders escape XML and stay deterministic", () => {
  const idx = sitemapIndex([{ loc: "https://x.test/?a=1&b=2", lastmod: "2026-11-12" }]);
  assertMatch(idx, /a=1&amp;b=2/);
  const pages = pagesSitemap([{ loc: "https://x.test/", lastmod: "2026-11-12", images: ["https://x.test/a&b.jpg"] }]);
  assertMatch(pages, /a&amp;b\.jpg/);
  assertEquals(robotsTxt("https://x.test/sitemap.xml"), "User-agent: *\nAllow: /\n\nSitemap: https://x.test/sitemap.xml\n");
  assertEquals(siteSeoFiles(model, "https://x.test/"), siteSeoFiles(model, "https://x.test/"));
});

// ---------- the video element's web address (Wix's second source) ----------
Deno.test("video web address: the door admits a documented source and refuses a foreign host by name", () => {
  const ok = pageModelFromRaw({
    title: "A film",
    theme: "beauty",
    layout: "single",
    slots: { main: [{ kind: "video", variant: "single", props: { src: "", url: "https://youtu.be/dQw4w9WgXcQ" } }] },
  });
  assertEquals(ok.slots.main?.[0]?.props["url"], "https://youtu.be/dQw4w9WgXcQ", "the address survives the door");
  let error = "";
  try {
    pageModelFromRaw({
      title: "A bad film",
      theme: "beauty",
      layout: "single",
      slots: { main: [{ kind: "video", variant: "single", props: { url: "https://example.com/film" } }] },
    });
  } catch (e) { error = (e as Error).message; }
  assertMatch(error, /slots\.main\[0\]\.props\.url/, "the refusal names the field");
  assertMatch(error, /YouTube, Vimeo, Facebook or Dailymotion/, "the refusal names the admitted sources");
});

// ---------- the map element's live embed (Wix's map is Google Maps) ----------
Deno.test("map live embed: the door admits Google's own embed and refuses anything else by name", () => {
  const pb = "!1m18!1m12!1m3!1d3502.0!2d77.02663!3d28.4595";
  const ok = pageModelFromRaw({
    title: "Visit",
    theme: "beauty",
    layout: "single",
    slots: {
      main: [{ kind: "map", variant: "map", props: { embed: `https://www.google.com/maps/embed?pb=${pb}` } }],
    },
  });
  assertEquals(ok.slots.main?.[0]?.props["embed"], `https://www.google.com/maps/embed?pb=${pb}`, "the embed survives the door");
  for (const bad of [
    "https://evil.example/maps/embed?pb=x",
    "https://www.google.com/maps?q=Gurgaon&output=embed",
  ]) {
    let error = "";
    try {
      pageModelFromRaw({
        title: "Visit",
        theme: "beauty",
        layout: "single",
        slots: { main: [{ kind: "map", variant: "map", props: { embed: bad } }] },
      });
    } catch (e) { error = (e as Error).message; }
    assertMatch(error, /slots\.main\[0\]\.props\.embed/, "the refusal names the field");
    assertMatch(error, /Share → Embed a map/, "the refusal names the admitted form");
  }
});

Deno.test("map live embed §§88: the written section carries the field through compose → extract → compose", () => {
  const pb = "!1m18!1m12!1m3!1d3502.0!2d77.02663!3d28.4595";
  const start = pageModelFromRaw({
    title: "Visit",
    theme: "beauty",
    layout: "single",
    slots: {
      main: [
        { kind: "map", variant: "map", props: { embed: `https://www.google.com/maps/embed?pb=${pb}`, showStreetView: "on" } },
      ],
    },
  });
  const html = composePage(start, L);
  assertMatch(html, /<iframe class="mp-frame" src="https:\/\/www\.google\.com\/maps\/embed\?pb=/, "the live map writes its frame");
  const back = extractPage(html, L);
  const mapSection = back.slots.main?.find((s) => s.kind === "map");
  assertEquals(mapSection?.props["embed"], `https://www.google.com/maps/embed?pb=${pb}`, "extract reads the embed back");
  assertEquals(composePage(back, L), html, "the live map survives the byte law");
});

Deno.test("video web address §§88: the written section carries the field through compose → extract → compose", () => {
  const start = pageModelFromRaw({
    title: "A film",
    theme: "beauty",
    layout: "single",
    slots: {
      main: [
        { kind: "video", variant: "single", props: { url: "https://vimeo.com/76979871", autoplay: "on" } },
      ],
    },
  });
  const html = composePage(start, L);
  assertMatch(html, /data-nn-settings=/, "the settings envelope rides");
  const back = extractPage(html, L);
  const videoSection = back.slots.main?.find((s) => s.kind === "video");
  assertEquals(videoSection?.props["url"], "https://vimeo.com/76979871", "extract reads the address back");
  assertEquals(composePage(back, L), html, "the web address survives the byte law");
});
