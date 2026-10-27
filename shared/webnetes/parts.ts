// shared/webnetes/parts.ts — the palette's apply path (D of SOLID round 2:
// the orchestrator moved here — it composes the ENGINE's words pass with the
// CATALOG's rotations, so it belongs to the engine family, above both).
//
// Content FIRST, structure LAST: the engine applies the storefront's words
// (and the gallery band), then the catalog rotates the named parts. One
// orchestrator for the plane, the editors, and the CLI — so a rotation chosen
// in the UI travels the SAME pipeline as a word edit, and the round-trip law
// covers it the same way (shipped parts = no-ops = zero bytes).
//
// The engine stays pure: applyStorefront never reads parts. This layer reads
// them and delegates to the citizens, which validate the vocabulary loudly.

import type { WebnetesStorefront } from "../models/webnetes.ts";
import { applyStorefront } from "./storefront.ts";
import { getComponent } from "../components/catalog.ts";

export function applyStorefrontWithParts(html: string, content: WebnetesStorefront, slug: string): string {
  let out = applyStorefront(html, content, slug);
  const parts = content.parts;
  if (parts?.navbar) {
    const nav = getComponent("navbar"); // typed by the catalog's overload — no casts
    if (!nav) throw new Error(`component "navbar" not registered`);
    out = nav.apply(out, nav.extract(out, slug), slug, parts.navbar);
  }
  if (parts?.hero) {
    const hero = getComponent("hero");
    if (!hero) throw new Error(`component "hero" not registered`);
    out = hero.apply(out, hero.extract(out, slug), slug, parts.hero);
  }
  return out;
}
