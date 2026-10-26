// shared/webnetes/gallery.ts — the gallery subsystem (S of SOLID, brief 016
// W4): the ONE self-contained section a gallery renders as, its reader, and
// the deterministic apply pass. figure/figcaption (never <p>) so the story
// extractor stays blind to it; data-* attributes carry the layout vocabulary.
// Absent = off; the byte-identical round-trip law holds for every
// gallery-less site.

import { decode, encode, fail } from "./encoding.ts";
import {
  type WebnetesGallery,
  type WebnetesGalleryImage,
  GALLERY_OFF,
  parseGallery,
} from "../models/webnetes.ts";

const GALLERY_MARK = "data-webnetes-gallery";

export function extractGallery(html: string, _slug: string): WebnetesGallery {
  const m = html.match(/<section class="band gallery" id="gallery" data-webnetes-gallery[^>]*>[\s\S]*?<\/section>/);
  if (!m) return GALLERY_OFF;
  const block = m[0];
  const attr = (name: string): string => block.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? "";
  const layoutRaw = attr("data-layout") || "grid";
  const layout = (["grid", "masonry", "carousel"] as const).find((l) => l === layoutRaw) ?? "grid";
  const images: WebnetesGalleryImage[] = [...block.matchAll(/<img src="([^"]*)" alt="([^"]*)"/g)].map((im) => ({
    src: decode(im[1]!),
    alt: decode(im[2]!),
  }));
  // position: the story section whose </section> immediately precedes the gallery
  const before = html.slice(0, m.index ?? 0);
  let afterSection = "";
  for (const sec of html.matchAll(/<section class="band" id="([^"]+)"/g)) {
    const at = before.lastIndexOf(`<section class="band" id="${sec[1]}"`);
    if (at >= 0 && at > (before.lastIndexOf(`<section class="band" id="${afterSection}"`) || -1)) afterSection = sec[1]!;
  }
  return parseGallery({
    enabled: true,
    heading: decode(block.match(/<h2 id="gallery-h">([^<]*)<\/h2>/)?.[1] ?? "Gallery"),
    afterSection,
    layout,
    cols: Math.min(4, Math.max(1, parseInt(attr("data-cols") || "3", 10) || 3)),
    images,
  });
}

/** The gallery's self-contained markup — template-consistent, extractor-invisible. */
export function galleryHtml(g: WebnetesGallery): string {
  const enc = (s: string): string => encode(s);
  const wrap =
    g.layout === "grid"
      ? `display:grid;grid-template-columns:repeat(${g.cols},1fr);gap:14px`
      : g.layout === "masonry"
        ? `columns:${g.cols};column-gap:14px`
        : `display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:14px`;
  const itemStyle = g.layout === "masonry" ? `break-inside:avoid;margin:0 0 14px` : g.layout === "carousel" ? `flex:0 0 72%;scroll-snap-align:center` : `margin:0`;
  const body = g.images.map((im) => {
    const imgTag = `<img src="${enc(im.src)}" alt="${enc(im.alt)}" loading="lazy" style="width:100%;display:block;border-radius:12px;${g.layout === "grid" ? "aspect-ratio:4/3;object-fit:cover;" : ""}">`;
    const cap = im.alt ? `<figcaption style="font-size:13px;color:var(--soft);padding-top:6px">${enc(im.alt)}</figcaption>` : ``;
    return `<figure style="${itemStyle}">${imgTag}${cap}</figure>`;
  }).join("");
  return (
    `\n\n<section class="band gallery" id="gallery" ${GALLERY_MARK} data-layout="${g.layout}" data-cols="${g.cols}" aria-labelledby="gallery-h">` +
    `<h2 id="gallery-h">${enc(g.heading)}</h2>` +
    `<div style="${wrap}">${body}</div>` +
    `</section>`
  );
}

/**
 * The gallery pass: absent+off → untouched (the byte-identical law); present+off
 * → removed; on → one deterministic section at its named position.
 */
export function applyGallery(html: string, g: WebnetesGallery, sectionIds: readonly string[], slug: string): string {
  const existing = new RegExp(`\\n\\n<section class="band gallery" id="gallery" ${GALLERY_MARK}[\\s\\S]*?</section>`);
  const has = existing.test(html);
  if (!g.enabled || g.images.length === 0) {
    if (!has) return html;
    const stripped = html.replace(existing, "");
    if (stripped === html) fail(`gallery removal drifted in ${slug}`);
    return stripped;
  }
  const section = galleryHtml(g);
  if (has) return html.replace(existing, section.replace(/^\n\n/, "\n\n"));
  // insert after the named story section, else before the footer, else before </main>
  if (g.afterSection && sectionIds.includes(g.afterSection)) {
    const anchor = new RegExp(`(<section class="band" id="${g.afterSection}"[\\s\\S]*?</section>)`);
    if (!anchor.test(html)) fail(`gallery anchor drifted in ${slug}: section "${g.afterSection}" not found`);
    return html.replace(anchor, `$1${section}`);
  }
  if (/<footer/.test(html)) return html.replace(/<footer/, `${section}

<footer`);
  return html.replace(/<\/main>/, `${section}

</main>`);
}
