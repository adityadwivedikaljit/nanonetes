// shared/webnetes/storefront.ts — the storefront read/write (S of SOLID):
// pull a business's content out of its HTML and write it back under the
// round-trip law (apply(extract(html)) === html). Every field the template
// derives is recomputed from the content (the derivation law); every story
// line replaces its counterpart 1:1 (line-count mismatches are named, never
// mangled).

import { decode, encode, fail, minimalHrefEncode, waGreeting } from "./encoding.ts";
import { IDENTITY_FIELDS, extractSections, matchOnce } from "./grammar.ts";
import { applyGallery, extractGallery } from "./gallery.ts";
import {
  type WebnetesRouteKind,
  type WebnetesStorefront,
  webnetesStorefrontFromRaw,
} from "../models/webnetes.ts";

/** The derived presentation, computed from the business's own fields. */
export function derive(c: WebnetesStorefront) {
  const encName = encode(c.identity.name);
  const encCraft = encode(c.identity.craft);
  const encCity = encode(c.identity.city);
  return {
    title: `${encName} — ${encCraft}, ${encCity}`,
    metaDescription: `${encName}, ${encCraft} in ${encCity}. Direct booking on WhatsApp.`,
    kicker: `${encCraft} · ${encCity}`,
    credentials: `${encCity} · ${encCraft}`,
    craftUpper: encCraft.toUpperCase(),
  };
}


// ---------- the apply field table (O of SOLID, round 2): the pipeline IS data ----------
// A new identity field = one entry here (+ its grammar.ts extract pattern) —
// the hand-written replaceOnce sequence is gone. Order preserved from the
// original hand-written pipeline; the WhatsApp and story passes stay
// hand-written (structural, not field-shaped).

export interface ApplyField {
  /** The pipeline's name for the field (named drift reports cite it). */
  name: string;
  pattern: RegExp;
  build: (content: WebnetesStorefront, d: ReturnType<typeof derive>) => string;
}

export const APPLY_FIELDS: readonly ApplyField[] = [
  { name: "title", pattern: /<title>[\s\S]*?<\/title>/, build: (_c, d) => `<title>${d.title}</title>` },
  { name: "meta description", pattern: /<meta name="description" content="[^"]*"/, build: (c) => `<meta name="description" content="${encode(c.description)}"` },
  { name: "brandMark", pattern: /<span class="brand-mark">[^<]*<\/span>/, build: (c) => `<span class="brand-mark">${encode(c.identity.mark)}</span>` },
  { name: "name", pattern: /<span><strong>[\s\S]*?<\/strong><br>/, build: (c) => `<span><strong>${encode(c.identity.name)}</strong><br>` },
  { name: "craftUpper", pattern: /<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">[^<]*<\/small>/, build: (c, d) => `<small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${encode(d.craftUpper)}</small>` },
  { name: "kicker", pattern: /<p class="kicker">[\s\S]*?<\/p>/, build: (c, d) => `<p class="kicker">${d.kicker}</p>` },
  { name: "headline", pattern: /<h1>[\s\S]*?<\/h1>/, build: (c) => `<h1>${encode(c.pitch.headline)}</h1>` },
  { name: "lede", pattern: /<p class="lede">[\s\S]*?<\/p>/, build: (c) => `<p class="lede">${encode(c.pitch.lede)}</p>` },
  { name: "credentials", pattern: /<div class="facts mono">\s*<span>[\s\S]*?<\/span>/, build: (c, d) => `<div class="facts mono">\n      <span>${d.credentials}</span>` },
];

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

/**
 * Write a storefront's content back into its HTML. Every field the template
 * derives is recomputed from the content (the derivation law); every story
 * line replaces its counterpart 1:1 (line-count mismatches are named, never
 * mangled).
 */
export function applyStorefront(html: string, content: WebnetesStorefront, slug: string): string {
  const d = derive(content);
  let out = html;

  const replaceOnce = (pattern: RegExp, replacement: string, what: string): void => {
    const matches = out.match(new RegExp(pattern.source, pattern.flags.replace("g", "")));
    if (matches?.length !== 1) fail(`apply drifted in ${slug}: field "${what}" matched ${matches?.length ?? 0} times (expected 1)`);
    out = out.replace(pattern, replacement);
  };

  // derived presentation (the derivation law) — the field TABLE drives the
  // pipeline now (O of SOLID): a new field is a new entry, not an edit here
  for (const f of APPLY_FIELDS) {
    replaceOnce(f.pattern, f.build(content, d), f.name);
  }

  // the channel: render the whatsapp route into the template's anchors.
  // This template generation anchors WhatsApp only — a content channel the
  // template cannot render FAILS LOUDLY here (no silent dropping, ever);
  // the renderer learns new anchors as the templates gain them.
  const waRoute = content.channel.routes.find((r) => r.kind === "whatsapp");
  if (!waRoute) fail(`apply: ${slug}'s template renders a WhatsApp route, but the content has none — add a whatsapp route or upgrade the template`);
  const number = waRoute.value.replace(/\D/g, "");
  const greeting = minimalHrefEncode(waRoute.greeting ?? waGreeting(content.identity.name));
  let waCount = 0;
  out = out.replace(/wa\.me\/\d{10,13}(\?text=[^"]*)?/g, (full) => {
    waCount++;
    return full.includes("?text=") ? `wa.me/${number}?text=${greeting}` : `wa.me/${number}`;
  });
  if (waCount === 0) fail(`apply drifted in ${slug}: no WhatsApp links found`);

  // story: heading + lines per section, 1:1, named on mismatch
  const secRe = /<section class="band" id="([^"]+)"[^>]*>\s*<h2 id="[^"]+-h">([^<]*)<\/h2>/g;
  const heads = [...out.matchAll(secRe)];
  if (heads.length !== content.story.length) {
    fail(`apply drifted in ${slug}: ${heads.length} sections on the page vs ${content.story.length} in content`);
  }
  for (let i = 0; i < content.story.length; i++) {
    const want = content.story[i]!;
    const found = heads[i]!;
    if (found[1] !== want.id) fail(`apply drifted in ${slug}: section ${i} is "${found[1]}" but content says "${want.id}"`);
    out = out.replace(
      new RegExp(`(<section class="band" id="${want.id}"[^>]*>\\s*<h2 id="${want.id}-h">)[^<]*(</h2>)`),
      `$1${encode(want.heading)}$2`,
    );
    const blockRe = new RegExp(`(<section class="band" id="${want.id}"[\\s\\S]*?)(?=<section class="band"|<footer|</main>)`);
    const blockMatch = out.match(blockRe);
    if (!blockMatch) fail(`apply drifted in ${slug}: section "${want.id}" block vanished`);
    const block = blockMatch[1]!;
    const lineMatches = [...block.matchAll(/<p>([\s\S]*?)<\/p>/g)];
    if (lineMatches.length !== want.lines.length) {
      fail(
        `apply drifted in ${slug}: section "${want.id}" has ${lineMatches.length} paragraphs but content says ${want.lines.length} — edit the content to match the template (1:1), never the other way`,
      );
    }
    let newBlock = block;
    for (let li = 0; li < lineMatches.length; li++) {
      newBlock = newBlock.replace(lineMatches[li]![0], `<p>${encode(want.lines[li]!)}</p>`);
    }
    if (newBlock === block && want.lines.some((l, li) => encode(l) !== lineMatches[li]![1])) {
      fail(`apply drifted in ${slug}: section "${want.id}" lines did not substitute`);
    }
    out = out.replace(block, (): string => newBlock);
  }

  // W4: the gallery pass runs LAST — it sees the fully-rendered page
  out = applyGallery(out, content.gallery, content.story.map((s) => s.id), slug);

  return out;
}
