// shared/components/parts.ts — the palette's apply path.
//
// Content FIRST, structure LAST: the engine applies the storefront's words
// (and the gallery band), then the catalog rotates the named parts. One
// orchestrator for the plane, the editors, and the CLI — so a rotation chosen
// in the UI travels the SAME pipeline as a word edit, and the round-trip law
// covers it the same way (shipped parts = no-ops = zero bytes).
//
// The engine stays pure: applyStorefront never reads parts. This layer reads
// them and delegates to the citizens, which validate the vocabulary loudly.

import { type WebnetesStorefront, applyStorefront } from "../webnetes.ts";
import { getComponent } from "./catalog.ts";
import type { ComponentDefinition } from "./types.ts";
import { type HeroProps } from "./hero.ts";
import type { NavbarProps } from "./navbar.ts";

export function applyStorefrontWithParts(html: string, content: WebnetesStorefront, slug: string): string {
  let out = applyStorefront(html, content, slug);
  const parts = content.parts;
  if (parts?.navbar) {
    // the registry lookup is untyped by name — the caller re-types the definition
    const nav = getComponent("navbar") as unknown as ComponentDefinition<NavbarProps>;
    if (!nav) throw new Error(`component "navbar" not registered`);
    out = nav.apply(out, nav.extract(out, slug), slug, parts.navbar);
  }
  if (parts?.hero) {
    const hero = getComponent("hero") as unknown as ComponentDefinition<HeroProps>;
    if (!hero) throw new Error(`component "hero" not registered`);
    out = hero.apply(out, hero.extract(out, slug), slug, parts.hero);
  }
  return out;
}
