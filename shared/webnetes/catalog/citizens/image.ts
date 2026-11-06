// shared/webnetes/catalog/citizens/image.ts — the Image citizen: one
// picture, honestly named. The gallery band is data-blob driven; this is the
// single-picture citizen the Shelf was missing — the Kiln (issue #5) fills
// its src from the site's own uploads, the honesty law keeps alt REQUIRED at
// entry, and the shape grammar carries the house's premium arch.
//
// src is site-relative by law: assets/studio/… from the Kiln, instagram/…
// from the harvest — never an https:// link (the offline statute bites an
// external src at page level; the descriptions teach the path grammar).

import { esc, unesc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { MEDIA_TIERS } from "../../tiers.ts";

const SHAPES = ["free", "arch", "circle"] as const;
type Shape = (typeof SHAPES)[number];

export interface ImageProps {
  readonly src: string;
  readonly alt: string;
  readonly shape: Shape;
  readonly focal?: string;
}

const imageSpecs: PropSpec[] = [
  {
    name: "src",
    tier: "recommended",
    type: "media",
    label: "Picture",
    accept: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    description:
      "The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/… or instagram/…), or a data URL. No https:// links — the offline law keeps the page alive on a plane.",
  },
  {
    name: "alt",
    tier: "recommended",
    type: "text",
    label: "Alt text",
    required: true,
    description:
      "What the picture shows, in words — the honesty law. An unnamed picture does not enter the page; say what a visitor would see.",
  },
  {
    name: "shape",
    tier: "recommended",
    type: "enum",
    label: "Shape",
    options: [...SHAPES],
    description:
      "The frame the picture wears — free stands square, arch carries the house's rounded vault, circle rounds it to a coin.",
  },
  {
    name: "focal",
    tier: "advanced",
    type: "text",
    label: "Focal point",
    description:
      "Where the picture's centre sits when the shape must crop it — 'X% Y%'; '50% 30%' keeps a face high inside the arch.",
  },
];

export const image: CitizenDef = {
  kind: "image",
  name: "Image",
  category: "Media",
  variants: ["frame"],
  propSpecs: imageSpecs,
  defaults: () => ({ src: "", alt: "The picture's name, in one honest line.", shape: "arch", focal: "" }),
  render: (p, v) => {
    if (v !== undefined && v !== "frame") {
      throw new WebnetesError(`citizen "image": unknown variant "${v}" (known: "frame")`);
    }
    // the single boundary cast: the registry stores CitizenProps; the citizen's
    // own shape is ImageProps (see the interface above) — defaults() guarantees it
    const d = p as unknown as ImageProps;
    const shape = SHAPES.includes(d.shape as Shape) ? d.shape : undefined;
    if (!shape) {
      throw new WebnetesError(
        `citizen "image": unknown shape "${String(d.shape)}" (known: ${SHAPES.join(", ")})`,
      );
    }
    const alt = String(d.alt ?? "");
    const focal = String(d.focal ?? "").trim();
    const focalStyle = focal ? ` style="object-position: ${esc(focal)}"` : "";
    // the honesty law at the byte level: even before the picture arrives, the
    // placeholder figure carries its name (role="img" + aria-label) — the
    // name never leaves the bytes
    const figure = String(d.src ?? "").trim() === ""
      ? `  <figure class="pic shape-${shape} pic-empty" role="img" aria-label="${esc(alt)}"></figure>`
      : `  <figure class="pic shape-${shape}">\n    <img src="${esc(d.src)}" alt="${esc(alt)}" loading="lazy"${focalStyle}>\n  </figure>`;
    return spine("image", `.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${MEDIA_TIERS.xs}px) { & .pic { margin-inline: 2px; } }
}`)
      + `\n${figure}\n${foot("image")}`;
  },
  extract: (html, slug) => {
    const ctx = slug ?? "catalog";
    if (!html.includes('data-component="image"')) {
      throw new WebnetesError(
        `citizen "image" extract [${ctx}]: the data-component="image" anchor is missing — this markup is not this citizen's render`,
      );
    }
    // the shape lives on the figure tag — the style block names every shape
    // class, so the anchor is the element, not the sheet
    const shape = html.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1] as Shape | undefined;
    if (!shape) {
      throw new WebnetesError(
        `citizen "image" extract [${ctx}]: no shape class found — this markup is not this citizen's render`,
      );
    }
    // the img's alt when the picture is placed; the placeholder's aria-label
    // otherwise — the name is always in the bytes, one honest anchor or the other
    const imgTag = html.match(/<img ([^>]*)>/)?.[1] ?? "";
    const attr = (tag: string, name: string): string | undefined =>
      tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
    const alt = attr(imgTag, "alt") ?? html.match(/aria-label="([^"]*)"/)?.[1] ?? "";
    const src = attr(imgTag, "src") ?? "";
    const focal = (html.match(/object-position:\s*([^"]+)/)?.[1] ?? "").trim();
    return { src: unesc(src), alt: unesc(alt), shape, focal: unesc(focal) };
  },
};
