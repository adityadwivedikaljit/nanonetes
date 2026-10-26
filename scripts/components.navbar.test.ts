// The component catalog's founding laws, tested against the real fleet.
//
// 1. ROUND-TRIP — render(extract(header)) reproduces the family navbar
//    byte-identically on EVERY anushka-family aside (one grammar, one truth).
// 2. ROTATION — swapping the variant moves ONLY the header: every byte outside
//    it is untouched, the nav's links survive, and the new variant round-trips.
// 3. CATALOG — kinds are named, registered, and unknown variants fail loudly.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { discoverAdapter } from "../shared/webnetes.ts";
import { getComponent, listComponents } from "../shared/components/catalog.ts";
import { NAVBAR_VARIANTS, extractNavbar, extractNavbarRegion, navbarDefinition } from "../shared/components/navbar.ts";

const ROOT = join(import.meta.dirname!, "..");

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

test("the navbar round-trip law: render(extract(header)) is byte-identical on every family aside", () => {
  const sites = familySites();
  assert.ok(sites.length >= 4, `expected the pinned family (>=4 sites), found ${sites.length}`); // fleet 2026-10-13: premium wave (report 079)
  for (const slug of sites) {
    const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
    const region = extractNavbarRegion(html, slug);
    const props = extractNavbar(region, slug);
    assert.equal(navbarDefinition.render(props, "site"), region, `navbar round-trip drifted in ${slug}`);
  }
});

test("the rotation law: a variant swap moves only the header, and the new variant round-trips", () => {
  const slug = "anushka-s-kitchen";
  const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
  const props = extractNavbar(html, slug);

  const rotated = navbarDefinition.apply(html, props, slug, "stack");
  const region = extractNavbarRegion(html, slug);
  // every byte outside the header region is untouched
  assert.equal(rotated.replace(extractNavbarRegion(rotated, slug), "\u0000"), html.replace(region, "\u0000"));
  assert.notEqual(extractNavbarRegion(rotated, slug), region, "the rotation wrote no chrome — nothing rotated");
  // semantics survive: same name, same links, exactly one header and one nav
  const after = extractNavbar(rotated, slug);
  assert.equal(after.name, props.name);
  assert.deepEqual(after.links, props.links);
  assert.equal((rotated.match(/<header /g) ?? []).length, 1);
  assert.equal((rotated.match(/<nav /g) ?? []).length, 1);
  // the swapped-in variant obeys the same round-trip law
  assert.equal(navbarDefinition.render(after, "stack"), extractNavbarRegion(rotated, slug));
  // and the engine's content machinery still claims the site (variants never break adapters)
  assert.equal(discoverAdapter(rotated)?.family, "anushka");
});

test("the no-op law: rotating to the home variant writes zero bytes", () => {
  const slug = "anushka-s-kitchen";
  const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
  const props = extractNavbar(html, slug);
  assert.equal(navbarDefinition.apply(html, props, slug, "site"), html);
});

test("the catalog law: kinds are named, registered, and unknown variants fail loudly", () => {
  assert.ok(listComponents().includes("navbar"), "navbar must be registered");
  const def = getComponent("navbar");
  assert.ok(def, "navbar lookup returned nothing");
  assert.deepEqual(NAVBAR_VARIANTS, ["site", "stack"]);
  assert.deepEqual(def!.tokens, ["--soft"]);
  const props = extractNavbar(
    readFileSync(join(ROOT, "aside", "anushka-s-kitchen", "index.html"), "utf8"),
    "anushka-s-kitchen",
  );
  assert.throws(() => navbarDefinition.render(props, "bogus"), /unknown variant "bogus"/);
  assert.throws(() => extractNavbarRegion("<main></main>", "some-slug"), /region not found/);
});
