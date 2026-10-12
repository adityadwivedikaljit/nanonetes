// shared/models/webnetes.ts — the Webnetes storefront (CEO-named package).
//
// WHAT THIS IS: the content of one practitioner storefront, in the business's
// own language. A storefront is not "a website document" — it is one
// solopreneur's booking presence: who they are (identity), how customers
// reach them (channel), the promise on the hero (pitch), and the narrative
// beneath (story). The names are the domain's, chosen with the CEO.
//
// THE DERIVATION LAW (the line bad abstractions cross): only the fields the
// BUSINESS decides are stored here — identity, channel number, pitch
// headline/lede, story lines, meta description. Everything else on the page
// (page title, branding line, kicker, credentials strip, brand small, the
// WhatsApp prefilled greeting) is DERIVED at apply time from identity +
// craft + city. One fact, one home; the template renders it.
//
// Consumers: scripts/webnetes.ts (extract/apply/clone engine — the round-trip
// law: apply(extract(html)) reproduces the HTML byte-identically), and the
// dashboard/CRM editors that will read and write this shape through the plane.

import { optString, reqObj, reqString } from "../parse.ts";

export interface WebnetesIdentity {
  /** The practitioner's display name ("Anushka's Kitchen", "Dr. Anjali Gupta"). */
  readonly name: string;
  /** The craft line the CEO pitches ("Luxury Cakes", "Bridal MUA"). */
  readonly craft: string;
  /** The local market ("Mumbai", "Noida Sec 15"). */
  readonly city: string;
  /** The brand initials shown in the mark and favicon ("AK"). */
  readonly mark: string;
}

/**
 * A contact route — one way a customer reaches this practitioner. The set is
 * OPEN (the CEO: "it could be phone, linkedin, insta, x, anything out there"):
 * new kinds enter as data without a model change.
 */
export const WEBNETES_ROUTE_KINDS = [
  "whatsapp",
  "call",
  "instagram",
  "linkedin",
  "x",
  "email",
  "other",
] as const;
export type WebnetesRouteKind = (typeof WEBNETES_ROUTE_KINDS)[number];

export interface WebnetesRoute {
  readonly kind: WebnetesRouteKind;
  /** The route's address as the business holds it: number, @handle, or URL. */
  readonly value: string;
  /** Prefilled greeting for the route (WhatsApp-style), where supported. */
  readonly greeting?: string;
}

export interface WebnetesChannel {
  /** Every route the practitioner can be reached on. */
  readonly routes: readonly WebnetesRoute[];
  /** The route the hero "book" button points at. */
  readonly primary: WebnetesRouteKind;
}

export interface WebnetesPitch {
  /** The promise headline on the hero. */
  readonly headline: string;
  /** The pitch paragraph under the headline. */
  readonly lede: string;
}

export interface WebnetesStorySection {
  /** The section's anchor id ("approach", "visit"). */
  readonly id: string;
  readonly heading: string;
  /** The section's sayings, in order (1:1 with the template's paragraphs). */
  readonly lines: readonly string[];
}

export const WEBNETES_GALLERY_LAYOUTS = ["grid", "masonry", "carousel"] as const;
export type WebnetesGalleryLayout = (typeof WEBNETES_GALLERY_LAYOUTS)[number];

export interface WebnetesGalleryImage {
  /** Site-relative path ("assets/gallery/1.jpg") — the file rides the repo. */
  readonly src: string;
  /** What the image shows; doubles as the alt text and the caption. */
  readonly alt: string;
}

/**
 * The landing-page gallery (brief 016 W4): the practitioner's proof-in-pictures.
 * Position is expressed in the page's own grammar — the story section it
 * follows ("" = end of page). Layout is one of the three vocabularies the CEO
 * named: grid (with columns), masonry, carousel.
 */
export interface WebnetesGallery {
  readonly enabled: boolean;
  readonly heading: string;
  /** The story section id the gallery follows; "" = end of page. */
  readonly afterSection: string;
  readonly layout: WebnetesGalleryLayout;
  /** Grid columns, 1–4. Masonry uses columns too; carousel ignores it. */
  readonly cols: number;
  readonly images: readonly WebnetesGalleryImage[];
}

/** A storefront without a gallery (every pre-W4 site) parses to this. */
export const GALLERY_OFF: WebnetesGallery = {
  enabled: false, heading: "Gallery", afterSection: "", layout: "grid", cols: 3, images: [],
};

/**
 * Named-part variants (the component catalog): the chrome the CEO chose for
 * each structural part. "" = as-shipped (the site's own chrome, zero
 * rotation bytes). Names are validated at APPLY time by the catalog — the
 * model carries data, the catalog owns vocabulary.
 */
export interface WebnetesParts {
  readonly navbar: string;
  readonly hero: string;
}

export const PARTS_OFF: WebnetesParts = { navbar: "", hero: "" };

function parseParts(x: unknown): WebnetesParts {
  if (x === undefined || x === null) return PARTS_OFF; // pre-parts content
  const o = reqObj(x, "parts");
  return {
    navbar: optString(o, "navbar", { max: 20 }) ?? "",
    hero: optString(o, "hero", { max: 20 }) ?? "",
  };
}

export interface WebnetesStorefront {
  readonly slug: string;
  readonly identity: WebnetesIdentity;
  readonly channel: WebnetesChannel;
  readonly pitch: WebnetesPitch;
  readonly story: readonly WebnetesStorySection[];
  /** Search-engine description (authored, not derived — it sells). */
  readonly description: string;
  /** The proof-in-pictures (optional — absent means the section never renders). */
  readonly gallery: WebnetesGallery;
  /** The catalog's chrome choices ("" = as-shipped). */
  readonly parts: WebnetesParts;
}

function parseChannel(o: Record<string, unknown>): WebnetesChannel {
  const rawRoutes = Array.isArray(o["routes"]) ? o["routes"] : [];
  const routes = rawRoutes.map((raw, i) => {
    const r = reqObj(raw, `channel.routes[${i}]`);
    const kindName = reqString(r, "kind", { max: 20 });
    const kind = WEBNETES_ROUTE_KINDS.find((k) => k === kindName);
    if (!kind) throw new TypeError(`channel.routes[${i}].kind: "${kindName}" is not a known route kind`);
    const value = reqString(r, "value", { max: 200 });
    const greeting = optString(r, "greeting", { max: 300 });
    return greeting ? { kind, value, greeting } : { kind, value };
  });
  const primary = optString(o, "primary", { max: 20 }) as WebnetesRouteKind | undefined;
  return { routes, primary: primary ?? routes[0]?.kind ?? "whatsapp" };
}

/** Parse a storefront content JSON (what extract writes and apply consumes). */
export function webnetesStorefrontFromRaw(x: unknown): WebnetesStorefront {
  const o = reqObj(x, "storefront");
  const identity = reqObj(o["identity"], "identity");
  const channel = reqObj(o["channel"], "channel");
  const pitch = reqObj(o["pitch"], "pitch");
  const rawStory = Array.isArray(o["story"]) ? o["story"] : [];
  const story = rawStory.map((rawSection, i) => {
    const sec = reqObj(rawSection, `story[${i}]`);
    const rawLines = Array.isArray(sec["lines"]) ? sec["lines"] : [];
    return {
      id: reqString(sec, "id", { max: 40 }),
      heading: reqString(sec, "heading", { max: 200 }),
      // the key reqString reads must be the key IN the wrapper — a label-style
      // key silently reads a missing property (both are strings; TS can't see it)
      lines: rawLines.map((line, j) => {
        const key = `lines[${j}]`;
        return reqString({ [key]: line }, key, { max: 2000 });
      }),
    };
  });
  return {
    slug: reqString(o, "slug", { max: 60 }),
    identity: {
      name: reqString(identity, "name", { max: 120 }),
      craft: reqString(identity, "craft", { max: 160 }),
      city: reqString(identity, "city", { max: 120 }),
      mark: reqString(identity, "mark", { max: 4 }),
    },
    channel: parseChannel(channel),
    pitch: {
      headline: reqString(pitch, "headline", { max: 200 }),
      lede: reqString(pitch, "lede", { max: 800 }),
    },
    story,
    description: reqString(o, "description", { max: 400 }),
    gallery: parseGallery(o["gallery"]),
    parts: parseParts(o["parts"]),
  };
}

/** Parse the gallery sub-object alone (the extractor reads just this slice). */
export function parseGallery(x: unknown): WebnetesGallery {
  if (x === undefined || x === null) return GALLERY_OFF; // pre-W4 content
  const o = reqObj(x, "gallery");
  const rawImages = Array.isArray(o["images"]) ? o["images"] : [];
  const layoutName = optString(o, "layout", { max: 12 }) ?? "grid";
  const layout = WEBNETES_GALLERY_LAYOUTS.find((l) => l === layoutName);
  if (!layout) throw new TypeError(`gallery.layout: "${layoutName}" is not a known layout`);
  const colsRaw = o["cols"];
  const cols = typeof colsRaw === "number" && Number.isFinite(colsRaw) ? Math.min(4, Math.max(1, Math.round(colsRaw))) : 3;
  return {
    enabled: o["enabled"] === true,
    heading: optString(o, "heading", { max: 80 }) ?? "Gallery",
    afterSection: optString(o, "afterSection", { max: 40 }) ?? "",
    layout,
    cols,
    images: rawImages.map((raw, i) => {
      const img = reqObj(raw, `gallery.images[${i}]`);
      return { src: reqString(img, "src", { max: 300 }), alt: reqString(img, "alt", { max: 300 }) };
    }),
  };
}
