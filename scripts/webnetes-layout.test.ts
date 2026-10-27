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
  type PageModel,
  SLOT_IDS,
} from "../shared/webnetes/layout/page-model.ts";
import { citizen as byKind } from "../shared/webnetes/catalog/registry.ts";
const L = byKind;
import { runAllLaws } from "../shared/webnetes/laws.ts";
import { citizenKinds } from "../shared/webnetes/catalog/registry.ts";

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
  };
  return { kind, ...table[kind]! };
}
