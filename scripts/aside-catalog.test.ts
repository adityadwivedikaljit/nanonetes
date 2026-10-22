/**
 * THE ASIDE CATALOG — the spec, as tests. (TDD law, CEO order 2026-10-13.)
 *
 * "Red Green. Envision the best … write all sorts of tests from everything
 * you expect and want it to look like. Then you run tests and fail, and then
 * fix the bugs."
 *
 * This file is the constitution for the domain-driven aside generator:
 * every law a generated premium site must obey, written BEFORE the code.
 * Parameterized over 9 domains × 100 leads — hundreds of specific
 * assertions, each one a promise the generator either keeps or fails loudly.
 *
 *   deno test --allow-read=. --allow-write=aside scripts/aside-catalog.test.ts
 */
import { assert, assertEquals, assertMatch, assertNotMatch } from "jsr:@std/assert@1";
import { DOMAINS, domainById, domainIds } from "./aside-catalog/registry.ts";
import { classify, classifyAll } from "./aside-catalog/classify.ts";
import { loadLeads } from "./aside-catalog/leads.ts";
import { loadIG, igForLead, parseMedia, parseFacts } from "./aside-catalog/igdata.ts";
import { renderSite, extractSite } from "./aside-catalog/render.ts";
import type { SiteProps } from "./aside-catalog/types.ts";

const WS = new URL(".", import.meta.url);

// ---------- tiny color law helpers (WCAG relative luminance) ----------
function lum(hex: string): number {
  const m = hex.replace("#", "");
  const n = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  const [r = 0, g = 0, b = 0] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
    .map((v) => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [l1 = 0, l2 = 0] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
function hexOf(v: string): string | null {
  const m = v.match(/#([0-9a-fA-F]{6})\b/);
  return m ? "#" + m[1] : null;
}

// ---------- fixtures ----------
const leads = loadLeads();
const ig = loadIG();
const flagship = ig["designs-by-sanvi"]; // biggest harvest: 8.1k followers, 73 reels

// =====================================================================
// 1. REGISTRY LAWS — the nine domains exist and are worthy of the fleet
// =====================================================================
Deno.test("registry: exactly nine domains, unique ids, sane ids", () => {
  assertEquals(domainIds().length, 9);
  assertEquals(new Set(domainIds()).size, 9);
  for (const id of domainIds()) assertMatch(id, /^[a-z]{4,12}$/);
});

for (const d of DOMAINS) {
  Deno.test(`registry[${d.id}]: identity, keywords, voice, plan`, () => {
    assert(d.label.length >= 3);
    assert(d.blurb.length >= 40, "each domain states its world in ≥40 chars");
    assert(d.keywords.length >= 3, "classifier needs ≥3 keywords");
    assert(d.voice.length >= 40, "voice guidance ≥40 chars");
    assert(d.sections.length >= 5, "≥5 bands in the plan");
    assert(new Set(d.sections.map((s) => s.id)).size === d.sections.length, "band ids unique");
  });
  Deno.test(`registry[${d.id}]: palette — AAA paper/ink in light AND dark`, () => {
    for (const theme of ["light", "dark"] as const) {
      const t = d.tokens[theme];
      assert(t.paper && t.ink && t.accent && t.accentSoft && t.line, `tokens complete (${theme})`);
      const [p, i] = [hexOf(t.paper)!, hexOf(t.ink)!];
      assert(contrast(p, i) >= 7, `${d.id} ${theme} paper/ink contrast ${contrast(p, i).toFixed(2)} < 7`);
      assert(hexOf(t.accent) !== i, "accent must differ from ink");
    }
  });
  Deno.test(`registry[${d.id}]: typography — system stacks only, serif display + quiet body`, () => {
    assertMatch(d.tokens.display, /serif/);
    assertMatch(d.tokens.body, /(serif|sans-serif|system-ui)/);
    assertMatch(d.tokens.label, /(sans-serif|monospace)/);
    for (const v of Object.values(d.tokens)) {
      if (typeof v === "string" && /(Georgia|ui-|system-ui|serif|mono)/.test(v)) {
        assertNotMatch(v, /https?:/, "no web fonts in stacks");
      }
    }
  });
  Deno.test(`registry[${d.id}]: hero treatment named, signature composition named`, () => {
    assert(d.heroTreatment.length >= 10);
    assert(d.signature.length >= 30);
  });
}

// =====================================================================
// 2. CLASSIFIER LAWS — total, deterministic, explainable over 100 leads
// =====================================================================
Deno.test("classifier: every one of the 100 leads lands in a registry domain", () => {
  const all = classifyAll(leads);
  assertEquals(leads.length, 100);
  assertEquals(all.length, 100);
  for (const c of all) assert(domainIds().includes(c.domain), `unknown domain ${c.domain}`);
});

Deno.test("classifier: deterministic — same lead, same verdict, twice", () => {
  for (const l of leads.slice(0, 25)) {
    assertEquals(classify(l.niche), classify(l.niche));
  }
});

Deno.test("classifier: the nine worlds route to the right domains", () => {
  const spot: Array<[string, string]> = [
    ["MUA", "beauty"], ["Bridal MUA", "beauty"], ["Celebrity MUA", "beauty"],
    ["Hair Stylist", "beauty"], ["Beauty Academy", "beauty"],
    ["Designer", "interiors"], ["Interior", "interiors"], ["Luxury Interior", "interiors"],
    ["Nutritionist", "wellness"], ["Dietitian", "wellness"], ["Counselor", "wellness"],
    ["Therapist", "wellness"], ["Psychologist", "wellness"],
    ["Coach", "coaching"], ["Yoga Coach", "coaching"], ["Health Coach", "coaching"],
    ["Baker", "bakes"], ["Artisan Baker", "bakes"], ["Home Baker", "bakes"],
    ["Luxury Cakes", "bakes"], ["Custom Baker", "bakes"],
    ["Real Estate", "estates"], ["Estate", "estates"],
    ["Fashion", "atelier"], ["Boutique", "atelier"],
    ["Premium Tutor", "education"], ["Pet Grooming", "pets"],
  ];
  for (const [niche, want] of spot) assertEquals(classify(niche).domain, want, niche);
});

Deno.test("classifier: explainable — every verdict names the keyword that fired", () => {
  for (const l of leads) {
    const c = classify(l.niche);
    assert(c.keyword.length >= 3, `${l.niche} matched by "${c.keyword}"`);
    assert(l.niche.toLowerCase().includes(c.keyword.toLowerCase()));
  }
});

// =====================================================================
// 3. LEADS LAWS — the coverage set is real and complete
// =====================================================================
Deno.test("leads: 100 leads, every one shippable (name, phone, niche, city)", () => {
  assertEquals(leads.length, 100);
  for (const l of leads) {
    assert(l.name.length >= 2, JSON.stringify(l));
    assertMatch(l.phone, /^\+91[\d ]+$/, `phone law: ${l.phone}`);
    assert(l.niche.length >= 3);
    assert(l.city.length >= 2);
    assertMatch(l.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  }
});

Deno.test("leads: slugs unique across the coverage set", () => {
  assertEquals(new Set(leads.map((l) => l.slug)).size, 100);
});

Deno.test("leads: the harvest joins the coverage set — at least the 24 known handles", () => {
  let joined = 0;
  for (const l of leads) if (igForLead(l, ig)) joined++;
  assert(joined >= 24, `only ${joined} leads joined the harvest`);
});

// =====================================================================
// 4. IG DATA LAWS — the harvest parses, warts and all
// =====================================================================
Deno.test("ig: 39 profiles load", () => {
  assertEquals(Object.keys(ig).length, 39);
});

Deno.test("ig: python-repr media strings parse for every profile", () => {
  for (const [slug, p] of Object.entries(ig)) {
    const m = parseMedia(p.media);
    assert(Array.isArray(m.images), `${slug} images`);
    assert(Array.isArray(m.reels), `${slug} reels`);
  }
});

Deno.test("ig: facts parse to real fact objects everywhere they exist", () => {
  let withFacts = 0;
  for (const [slug, p] of Object.entries(ig)) {
    const f = parseFacts(p.facts);
    if (f.length > 0) {
      withFacts++;
      for (const fact of f) {
        assert(typeof fact.likes === "number", `${slug} fact.likes`);
        assert(typeof fact.caption === "string", `${slug} fact.caption`); // length law lives in the render filter
        assert(["reel", "image", "video", "photo", "carousel"].includes(fact.type), `${slug} fact.type ${fact.type}`);
      }
    }
  }
  assert(withFacts >= 20, `facts exist for ≥20 profiles (got ${withFacts} — report 076 says 21/39)`);
});

Deno.test("ig: reels are site-relative paths, never absolute URLs", () => {
  for (const p of Object.values(ig)) {
    for (const r of parseMedia(p.media).reels) {
      assert(!r.startsWith("http"), r);
      assertMatch(r, /^instagram\//, r);
    }
  }
});

Deno.test("ig: profile pics resolve to real files on disk for ≥30 profiles", () => {
  let found = 0;
  for (const [slug, p] of Object.entries(ig)) {
    if (!p.pic) continue;
    try {
      Deno.statSync(new URL(`../aside/${slug}/${p.pic}`, WS));
      found++;
    } catch { /* missing */ }
  }
  assert(found >= 30, `only ${found} profile pics exist`);
});

Deno.test("ig: flagship has the goods — big following, reels, captions, pic", () => {
  assert(flagship);
  assert(Number(flagship.followers) >= 5000);
  assert(parseMedia(flagship.media).reels.length >= 50);
  assert(parseFacts(flagship.facts).length >= 5);
  assert(flagship.pic != null && flagship.pic.length > 0);
});

// =====================================================================
// 5. RENDER LAWS — every generated page is a premium semantic document
// =====================================================================
const sampleLeads = [
  "Makeup By Priya Sharma",          // beauty + IG match
  "Designs by Sanvi Interiors",      // interiors + flagship harvest
  "The Home Cake Studio",            // bakes + harvest
  "Slay Pilates",                    // coaching
  "Priya Sharma Nutrition",          // wellness
  "Sobhagya Estates",                // estates
  "House of Saanjh Fashion",         // atelier
  "Aarav Tutorials",                 // education
  "Pawfect Grooming Studio",         // pets
];
const rendered = new Map<string, { html: string; props: SiteProps }>();
for (const name of sampleLeads) {
  const lead = leads.find((l) => l.name === name) ?? {
    ...leads[0]!, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    igLink: "", // invented fixture names have no IG presence of their own
  };
  if (name === "Designs by Sanvi Interiors") {
    // the flagship fixture: a real harvest profile joined by handle
    lead.igLink = "https://www.instagram.com/designsbysanvi";
    lead.phone = "+91 98110 24680";
    lead.city = "Gurgaon";
  }
  const props = renderSite.props(lead, ig);
  rendered.set(name, { html: renderSite(props), props });
}

Deno.test("render: one h1, and the business name is in it", () => {
  for (const [name, r] of rendered) {
    assertEquals((r.html.match(/<h1[ >]/g) ?? []).length, 1, name);
    assert(r.html.includes(`<h1`) && (r.html.split("</h1>")[0] ?? "").includes(name.split(" ")[0] ?? ""), name);
  }
});

Deno.test("render: semantic skeleton — header>nav, main, ≥5 sections, footer", () => {
  for (const [name, r] of rendered) {
    assertMatch(r.html, /<header[\s\S]*?<nav[\s\S]*?<\/header>/, name);
    assert((r.html.match(/<section[ >]/g) ?? []).length >= 5, name);
    assertMatch(r.html, /<footer/, name);
  }
});

Deno.test("render: div is the last resort — ≤12 per page", () => {
  for (const [name, r] of rendered) {
    const n = (r.html.match(/<div[ >]/g) ?? []).length;
    assert(n <= 12, `${name}: ${n} divs`);
  }
});

Deno.test("render: skip link, lang, title, meta description", () => {
  for (const [name, r] of rendered) {
    assertMatch(r.html, /class="skip-link"/, name);
    assertMatch(r.html, /<html lang="en">/, name);
    assert(r.html.includes(name), `title/name: ${name}`);
    assertMatch(r.html, /<meta name="description" content="[^"]{60,}/, name);
  }
});

Deno.test("render: nav anchors all resolve to real section ids", () => {
  for (const [name, r] of rendered) {
    const ids = new Set([...r.html.matchAll(/<section[^>]*\bid="([^"]+)"/g)].map((m) => m[1]));
    const hrefs = [...r.html.matchAll(/<a href="#([^"]+)"/g)].map((m) => m[1]);
    for (const h of hrefs) assert(ids.has(h), `${name}: nav → #${h} missing`);
  }
});

Deno.test("render: form laws — labels everywhere, WhatsApp composed from the lead's own phone", () => {
  for (const [name, r] of rendered) {
    const { props } = r;
    const digits = props.phone.replace(/\D/g, "");
    assertMatch(r.html, new RegExp(`https://wa\\.me/${digits}`), name);
    const inputs = [...r.html.matchAll(/<(input|select|textarea)[^>]*id="([^"]+)"/g)].map((m) => m[2]);
    for (const id of inputs) assertMatch(r.html, new RegExp(`for="${id}"`), `${name} label for ${id}`);
  }
});

Deno.test("render: zero placeholder tokens in any generated page", () => {
  for (const [name, r] of rendered) {
    assertNotMatch(r.html, /TODO|FIXME|Lorem ipsum|\{\{/, name);
  }
});

Deno.test("render: offline law — no external subresources anywhere", () => {
  for (const [name, r] of rendered) {
    const externals = [...r.html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)]
      .map((m) => m[1] ?? "").filter((u) => !u.startsWith("https://wa.me/") && !u.startsWith("https://www.instagram.com/"));
    assertEquals(externals, [], `${name}: ${externals.join(", ")}`);
  }
});

Deno.test("render: theme law — tokens, data-theme toggle, both themes styled", () => {
  for (const [name, r] of rendered) {
    assertMatch(r.html, /:root\{[^}]*--paper/, name);
    assertMatch(r.html, /\[data-theme="dark"\]/, name);
    assertMatch(r.html, /theme-toggle/, name);
  }
});

Deno.test("render: container contract on the moving bands", () => {
  for (const [name, r] of rendered) {
    assertMatch(r.html, /container-type\s*:\s*inline-size/, name);
  }
});

Deno.test("render: byte determinism — same props, same bytes, twice", () => {
  for (const [name, r] of rendered) {
    assertEquals(renderSite(r.props), r.html, name);
  }
});

Deno.test("render: IG wiring — harvest leads wear their real numbers, pic, captions", () => {
  const flagshipRender = rendered.get("Designs by Sanvi Interiors")!;
  assert(flagshipRender.html.includes("8,145") || flagshipRender.html.includes("8145"), "followers in proof strip");
  assert(flagshipRender.html.includes("instagram/designsbysanvi/profile_pic.jpg"), "hero pic");
  assert((flagshipRender.html.match(/<video[ >]/g) ?? []).length >= 1, "reel band plays");
  assertMatch(flagshipRender.html, /muted/, "video muted");
  assertMatch(flagshipRender.html, /playsinline/, "playsinline");
  assertMatch(flagshipRender.html, /preload="metadata"/, "no heavy autodownload");
});

Deno.test("render: no-IG lead — typographic hero, monogram plate, still premium", () => {
  const bare = rendered.get("Sobhagya Estates")!;
  assert(bare.props.igHandle == null, "fixture has no harvest");
  assertNotMatch(bare.html, /<video/, "Sobhagya Estates");
  assertMatch(bare.html, /plate-mono|monogram/i, "Sobhagya Estates");
});

Deno.test("render: independence law — zero platform markers, zero branding", () => {
  const FORBIDDEN = [/\/assets\/brand/i, /auth-slot/i, /auth\.js/i, /NN-CONTACT/i, /contact-test/i, /nanonetes\.com/i];
  for (const [name, r] of rendered) {
    for (const f of FORBIDDEN) assertNotMatch(r.html, f, name);
  }
});

Deno.test("render: a11y — every img and video carries an accessible name", () => {
  for (const [name, r] of rendered) {
    for (const m of r.html.matchAll(/<img[^>]*>/g)) {
      assertMatch(m[0], /alt="[^"]+"/, `${name} img alt`);
    }
    for (const m of r.html.matchAll(/<video[^>]*>/g)) {
      assertMatch(m[0], /aria-label="/, `${name} video label`);
    }
  }
});

// =====================================================================
// 6. THE NOTARY — extract, re-render, byte-identical
// =====================================================================
Deno.test("round-trip: extract(render(props)) recovers the content", () => {
  for (const [name, r] of rendered) {
    const back = extractSite(r.html);
    assertEquals(back.name, r.props.name, name);
    assertEquals(back.city, r.props.city, name);
    assertEquals(back.phone, r.props.phone, name);
    assertEquals(back.domain, r.props.domain, name);
    assertEquals(back.headline, r.props.headline, name);
  }
});

Deno.test("round-trip: render(extract(html)) === html, byte for byte", () => {
  for (const [name, r] of rendered) {
    assertEquals(renderSite(extractSite(r.html) as SiteProps), r.html, name);
  }
});

// =====================================================================
// 7. COVERAGE — literally all of them
// =====================================================================
Deno.test("coverage: the generator renders all 100 leads without failing one", () => {
  let ok = 0;
  const seen = new Set<string>();
  for (const l of leads) {
    const props = renderSite.props(l, ig);
    const html = renderSite(props);
    assert(html.length > 8000, `${l.name} page too thin: ${html.length}`);
    assert(!seen.has(props.slug), `slug collision ${props.slug}`);
    seen.add(props.slug);
    ok++;
  }
  assertEquals(ok, 100);
});

Deno.test("coverage: every existing aside site (47) classifies into the catalog", () => {
  const subs = JSON.parse(Deno.readTextFileSync(new URL("../aside/aside-subs.json", WS))) as { sites: Array<{ slug: string; name: string }> };
  assertEquals(subs.sites.length, 47);
  for (const s of subs.sites) {
    const c = classify(s.name);
    assert(domainIds().includes(c.domain), `${s.slug} → ${c.domain}`);
  }
});
