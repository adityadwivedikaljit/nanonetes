// shared/webnetes/storefront/extract.ts — the READ path (S round 2):
// pull a business's content out of its HTML. Read-only; every anchor must
// match exactly once (the field grammar), drift is named loudly.

import { decode, fail } from "../encoding.ts";
import { IDENTITY_FIELDS, extractSections, matchOnce } from "../grammar.ts";
import { extractGallery } from "../gallery.ts";
import { derive } from "./derive.ts";
import { type WebnetesRouteKind, type WebnetesStorefront, webnetesStorefrontFromRaw } from "../../models/webnetes.ts";

/** Pull a storefront's content out of its HTML. Read-only. */
export function extractStorefront(html: string, slug: string): WebnetesStorefront {
  const identityValues = new Map(IDENTITY_FIELDS.map((f) => [f.name, decode(matchOnce(html, f, slug).value)]));
  const name = identityValues.get("name")!;

  // the channel routes: every wa.me href carries the WhatsApp number + greeting
  const waLinks = [...html.matchAll(/wa\.me\/(\d{10,13})(\?text=[^"]*)?/g)];
  if (waLinks.length === 0) fail(`template drift in ${slug}: no WhatsApp route found`);
  const numbers = new Set(waLinks.map((m) => m[1]!));
  if (numbers.size !== 1) fail(`template drift in ${slug}: ${numbers.size} distinct WhatsApp numbers (expected 1)`);
  const waNumber = [...numbers][0]!;
  const greetingHref = waLinks.find((m) => m[2]);
  const greeting = greetingHref ? decodeURIComponent(greetingHref[2]!.replace("?text=", "")) : "";

  const metaMatch = html.match(/<meta name="description" content="([^"]*)"/);
  if (!metaMatch) fail(`template drift in ${slug}: no meta description`);
  const description = decode(metaMatch[1]!);

  const kicker = identityValues.get("kicker")!; // `${craft} · ${city}` — craft recovered from it
  const craftFromKicker = kicker.includes(" · ") ? decode(kicker.split(" · ")[0]!) : "";

  const content = {
    slug,
    identity: {
      name,
      craft: craftFromKicker,
      city: kicker.includes(" · ") ? decode(kicker.split(" · ").slice(1).join(" · ")) : "",
      mark: identityValues.get("brandMark")!,
    },
    channel: {
      routes: [{ kind: "whatsapp" as WebnetesRouteKind, value: waNumber, ...(greeting ? { greeting } : {}) }],
      primary: "whatsapp" as WebnetesRouteKind,
    },
    pitch: {
      headline: identityValues.get("headline")!,
      lede: identityValues.get("lede")!,
    },
    story: extractSections(html, slug).map((s) => ({ id: s.id, heading: s.heading, lines: [...s.lines] })),
    description,
    gallery: extractGallery(html, slug),
    parts: { navbar: shippedNavbarVariant(html), hero: shippedHeroVariant(html) },
  };
  return webnetesStorefrontFromRaw(content);
}


/** The shipped part variants, read as DATA from the classes (vocabulary
 * lives in the catalog). "" = the page carries no such part (bespoke pages). */
export function shippedNavbarVariant(html: string): string {
  const m = html.match(/<header class="site([^"]*)">/);
  const extra = (m?.[1] ?? "").trim().split(/\s+/).filter(Boolean);
  return extra[0] ?? "site";
}

export function shippedHeroVariant(html: string): string {
  const m = html.match(/<section class="hero([^"]*)">/);
  const extra = (m?.[1] ?? "").trim().split(/\s+/).filter(Boolean);
  return extra[0] ?? "";
}

