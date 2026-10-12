// shared/components/gallery-band.ts — the catalog's second citizen.
//
// A PROMOTION, not a reimplementation: the engine (shared/webnetes.ts) already
// owns the gallery's typed model, deterministic renderer, and position-aware
// apply pass. This definition binds that machinery to the catalog contract so
// the palette can treat every part uniformly. ONE writer, many callers — the
// catalog changes who can ask, never how the bytes are made.
//
// CONTRACT NOTE — layout is a PROP, not a variant: grid/masonry/carousel are
// data the business chose (the typed model's field, edited in the UI as a
// field); variants are alternative CHROMES for identical content. Keeping that
// line clean is what lets the palette render variant pickers and field
// editors as different controls.
//
// THEME CONTRACT: the band's markup consumes --soft (captions); the site's own
// <style> defines it. Images render self-contained inline styles (the W4 law:
// site CSS is never touched).

import { type WebnetesGallery, GALLERY_OFF } from "../models/webnetes.ts";
import { applyGallery, extractGallery, galleryHtml } from "../webnetes.ts";
import {
  type ComponentDefinition,
  type ThemeTokens,
  failComponent,
  matchRegionOnce,
} from "./types.ts";

/** The gallery's region grammar — leading blank lines are part of the bytes. */
const REGION_RE = /\n\n<section class="band gallery" id="gallery" data-webnetes-gallery[\s\S]*?<\/section>/;

/** The story ids a document offers (the anchor vocabulary for afterSection). */
function storyIds(html: string): string[] {
  return [...html.matchAll(/<section class="band" id="([^"]+)"/g)].map((m) => m[1]!);
}

export function extractGalleryRegion(html: string, slug: string): string {
  return matchRegionOnce(html, REGION_RE, "gallery-band", slug);
}

export const galleryBandDefinition: ComponentDefinition<WebnetesGallery> = {
  kind: "gallery-band",
  variants: ["band"],
  tokens: ["--soft"] as ThemeTokens,
  extractRegion: extractGalleryRegion,
  extract: (html, slug) => extractGallery(html, slug),
  render: (props) => galleryHtml(props),
  apply(html, props, slug) {
    if (props.enabled && props.images.length > 0) {
      const ids = storyIds(html);
      if (props.afterSection && !ids.includes(props.afterSection)) {
        failComponent("gallery-band", slug, `anchor section "${props.afterSection}" not found`);
      }
    }
    return applyGallery(html, props, storyIds(html), slug);
  },
};

/** The off state — the band absent, the round-trip law trivially intact. */
export const GALLERY_BAND_OFF: WebnetesGallery = GALLERY_OFF;
