/**
 * THE CATALOG BATTERY — Phase 3, Red-Green. Written before the citizens.
 *
 *   deno test --allow-read=.,.. scripts/webnetes-catalog.test.ts
 */
import { assert, assertEquals, assertMatch } from "jsr:@std/assert@1";
import { CATALOG, citizen, citizenKinds } from "../shared/webnetes/catalog/registry.ts";
import { heroDefinition } from "../shared/components/hero.ts";
import { citizenManifest } from "../shared/webnetes/studio/handlers.ts";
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
for (const k of ["proof", "story", "ledger", "feed", "contact", "footer"]) {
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
  assertEquals(CATALOG.size, 8);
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
  Deno.test(`theme law[${domain}]: all eight citizens render and pass the ground laws`, async () => {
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
    assertEquals(renders, 8);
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
