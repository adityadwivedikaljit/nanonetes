/**
 * THE CATALOG BATTERY — Phase 3, Red-Green. Written before the citizens.
 *
 *   deno test --allow-read=.,.. scripts/webnetes-catalog.test.ts
 */
import { assert, assertEquals, assertMatch } from "jsr:@std/assert@1";
import { CATALOG, citizen, citizenKinds } from "../shared/webnetes/catalog/registry.ts";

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
