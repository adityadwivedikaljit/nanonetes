// shared/webnetes.ts — the Webnetes engine (browser-safe, zero fs).
// Pure string functions: extract a storefront's content from its HTML,
// apply content back (the round-trip law: apply(extract(h)) === h), and
// adapter dispatch across template families. Consumed by the CLI
// (scripts/webnetes.ts), the control plane, and the dashboard/CRM editors.
//
// The model lives in shared/models/webnetes.ts — the business's language
// (identity/channel/pitch/story); this file is the HTML mechanics.

import {
  type WebnetesGallery,
  type WebnetesGalleryImage,
  type WebnetesGalleryLayout,
  type WebnetesRouteKind,
  type WebnetesStorefront,
  GALLERY_OFF,
  parseGallery,
  webnetesStorefrontFromRaw,
} from "./models/webnetes.ts";
export { type WebnetesRouteKind, type WebnetesStorefront, webnetesStorefrontFromRaw };

/** Decode the HTML entities the generator writes; encode on the way back. */
export const decode = (s: string): string =>
  s.replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
export const encode = (s: string): string =>
  s.replaceAll("&", "&amp;").replaceAll("'", "&#x27;").replaceAll('"', "&quot;");

/** The aside templates encode ONLY spaces in the WhatsApp greeting. */
export const minimalHrefEncode = (s: string): string => s.replaceAll(" ", "%20");

export class WebnetesError extends Error {}

function fail(detail: string): never {
  throw new WebnetesError(detail);
}

/** URL-spaced name for the WhatsApp prefilled greeting (template idiom). */
export const waGreeting = (name: string): string =>
  "Namaste%20" + encodeURIComponent(name).replaceAll("%20", "%20") +
  "%20%E2%80%94%20I%20found%20your%20page%20and%20would%20like%20to%20book%20a%20time.";

// ---------------------------------------------------------------------------
// Field patterns — anchored on the uniform aside template (one generator).
// Each pattern must match EXACTLY ONCE; ≠1 is template drift, named loudly.
// ---------------------------------------------------------------------------
export interface Field {
  name: string;
  pattern: RegExp;
}

export const IDENTITY_FIELDS: Field[] = [
  { name: "brandMark", pattern: /<span class="brand-mark">([^<]*)<\/span>/ },
  { name: "name", pattern: /<span><strong>([\s\S]*?)<\/strong><br>/ },
  {
    name: "craftUpper",
    pattern: /<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,
  },
  { name: "kicker", pattern: /<p class="kicker">([\s\S]*?)<\/p>/ },
  { name: "headline", pattern: /<h1>([\s\S]*?)<\/h1>/ },
  { name: "lede", pattern: /<p class="lede">([\s\S]*?)<\/p>/ },
  { name: "credentials", pattern: /<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/ },
];

export function matchOnce(html: string, field: Field, slug: string): { value: string; full: string } {
  const nonGlobal = new RegExp(field.pattern.source, field.pattern.flags.replace("g", ""));
  const m = html.match(nonGlobal);
  if (!m || m[1] === undefined) fail(`template drift in ${slug}: field "${field.name}" not found`);
  return { value: decode(m[1]!), full: m[0] };
}

export interface SectionSpan {
  id: string;
  heading: string;
  lines: string[];
  full: string;
}

export function extractSections(html: string, slug: string): SectionSpan[] {
  const secRe = /<section class="band" id="([^"]+)"[^>]*>\s*<h2 id="[^"]+-h">([^<]*)<\/h2>([\s\S]*?)(?=<section class="band"|<footer|<\/main>)/g;
  const out: SectionSpan[] = [];
  for (const m of html.matchAll(secRe)) {
    const id = m[1]!;
    const heading = decode(m[2]!);
    const block = m[3]!;
    const lines = [...block.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((p) => decode(p[1]!));
    if (out.some((s) => s.id === id)) fail(`template drift in ${slug}: duplicate section id "${id}"`);
    out.push({ id, heading, lines, full: m[0] });
  }
  if (!out.length) fail(`template drift in ${slug}: no story sections found`);
  return out;
}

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

// ---- W4: the gallery (brief 016 — "photo gallery, layouts, section order") --
//
// The gallery renders as ONE self-contained <section class="band gallery">
// using figure/figcaption (never <p>) so the story extractor stays blind to
// it, and data-* attributes carry the layout vocabulary. Absent = off; the
// byte-identical round-trip law holds for every gallery-less site.

const GALLERY_MARK = 'data-webnetes-gallery';

export function extractGallery(html: string, slug: string): WebnetesGallery {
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

  // derived presentation (the derivation law)
  replaceOnce(/<title>[\s\S]*?<\/title>/, `<title>${d.title}</title>`, "title");
  replaceOnce(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${encode(content.description)}"`, "meta description");
  replaceOnce(/<span class="brand-mark">[^<]*<\/span>/, `<span class="brand-mark">${encode(content.identity.mark)}</span>`, "brand mark");
  replaceOnce(
    /<span><strong>[\s\S]*?<\/strong><br>/,
    `<span><strong>${encode(content.identity.name)}</strong><br>`,
    "brand name",
  );
  replaceOnce(
    /<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">[^<]*<\/small>/,
    `<small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${encode(d.craftUpper)}</small>`,
    "brand craft",
  );
  replaceOnce(/<p class="kicker">[\s\S]*?<\/p>/, `<p class="kicker">${d.kicker}</p>`, "kicker");
  replaceOnce(/<h1>[\s\S]*?<\/h1>/, `<h1>${encode(content.pitch.headline)}</h1>`, "headline");
  replaceOnce(/<p class="lede">[\s\S]*?<\/p>/, `<p class="lede">${encode(content.pitch.lede)}</p>`, "lede");
  replaceOnce(
    /<div class="facts mono">\s*<span>[\s\S]*?<\/span>/,
    `<div class="facts mono">\n      <span>${d.credentials}</span>`,
    "credentials",
  );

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

/**
 * Re-derive the premium footer strip at clone time (the derivation law:
 * one fact, one home). Absent strip = untouched (unlifted templates).
 */
export function reidentifyPremium(html: string, content: WebnetesStorefront): string {
  let out = html;
  if (out.includes('class="foot-strip"')) {
    out = out.replace(/<div class="foot-brand">[\s\S]*?<\/div>/, `<div class="foot-brand"><span class="foot-mark">${encode(content.identity.mark)}</span>${encode(content.identity.name)}</div>`);
    if (out.includes("foot-city")) {
      out = out.replace(/<span class="mono foot-city">[^<]*<\/span>/, `<span class="mono foot-city">${encode(content.identity.city)}</span>`);
    }
    const igRoute = content.channel.routes.find((r) => r.kind === "instagram");
    if (igRoute) {
      const handle = igRoute.value.replace(/^@/, "");
      out = out.replace(/<a href="https:\/\/instagram\.com\/[^"]*"[^>]*>@[^<]*<\/a>/, `<a href="https://instagram.com/${handle}" target="_blank" rel="noopener">@${handle}</a>`);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Adapters — the 47 asides are 12+ hand-designed template families. An
// adapter CLAIMS a site (fast structural probe), extracts its content, and
// applies content back under the round-trip law. Sites no adapter claims are
// bespoke designs: reported, never force-parsed (the Vidya lesson — a
// universal parser over heterogeneous art drowns in special cases).
// ---------------------------------------------------------------------------

export interface WebnetesAdapter {
  readonly family: string;
  claims(html: string): boolean;
  extract(html: string, slug: string): WebnetesStorefront;
  apply(html: string, content: WebnetesStorefront, slug: string): string;
}

const anushkaAdapter: WebnetesAdapter = {
  family: "anushka",
  claims: (html) => html.includes('class="brand-mark"') && html.includes('class="kicker"') && html.includes('<section class="band"'),
  extract: (html, slug) => extractStorefront(html, slug),
  apply: (html, content, slug) => applyStorefront(html, content, slug),
};

// Adapter registry. NEW template families register here; the round-trip test
// gates every one of them across their family's sites.
const ADAPTERS: WebnetesAdapter[] = [anushkaAdapter];

// ---- the universal text adapter (the "all sites editable" law, 2026-10-10) --
// Every bespoke template gets its WORDS edited through one conservative walk:
// <title>, first <h1>, meta description, and every <p> in document order —
// chunked by their section ancestor into story sections. No grammar knowledge,
// no structure insertion (galleries stay family-gated). extract and apply walk
// the SAME order, so apply is 1:1 by position with named drift failures — the
// anushka discipline at text-node granularity. Family adapters still try
// FIRST; this one claims only what they decline.
const universalAdapter: WebnetesAdapter = {
  family: "universal-text",
  claims: () => true,
  extract: (html, slug) => extractUniversal(html, slug),
  apply: (html, content, slug) => applyUniversal(html, content, slug),
};

interface TextSlot { kind: "title" | "h1" | "desc" | "p"; index: number; text: string }

function walkUniversal(html: string): TextSlot[] {
  const slots: TextSlot[] = [];
  const title = html.match(/<title>([\s\S]*?)<\/title>/);
  if (title) slots.push({ kind: "title", index: 0, text: decode(title[1]!) });
  const desc = html.match(/<meta name="description" content="([^"]*)"/);
  if (desc) slots.push({ kind: "desc", index: 0, text: decode(desc[1]!) });
  const h1 = html.match(/<h1>([\s\S]*?)<\/h1>/);
  if (h1) slots.push({ kind: "h1", index: 0, text: decode(h1[1]!) });
  // PURE-TEXT paragraphs only: a <p> carrying inline markup (<a>, <em>, …) is
  // the template's craft, not an editable slot — rewriting it would destroy
  // the markup. Both extract and apply walk this same filtered order.
  const ps = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)];
  let i = 0;
  for (const m of ps) {
    if ((m[1] ?? "").includes("<")) continue;
    slots.push({ kind: "p", index: i++, text: decode(m[1]!) });
  }
  return slots;
}

function extractUniversal(html: string, slug: string): WebnetesStorefront {
  const slots = walkUniversal(html);
  const title = slots.find((s) => s.kind === "title")?.text ?? "";
  const parts = title.split(" — ").map((x) => x.trim());
  const h1 = slots.find((s) => s.kind === "h1")?.text ?? "";
  const lede = slots.find((s) => s.kind === "desc")?.text ?? slots.find((s) => s.kind === "p")?.text ?? "";
  const wa = html.match(/wa\.me\/(\d{10,13})/);
  const tel = html.match(/href="tel:([+0-9]+)"/);
  const routes = wa
    ? [{ kind: "whatsapp" as WebnetesRouteKind, value: wa[1]!.replace(/^91/, "").slice(-10) }]
    : tel
      ? [{ kind: "call" as WebnetesRouteKind, value: tel[1]!.replace(/^\+91/, "").replace(/\D/g, "").slice(-10) }]
      : [];
  // story: PURE-TEXT paragraphs chunked by their nearest <section … id="…"> ancestor
  const sections: { id: string; heading: string; lines: string[] }[] = [];
  const secRe = /<section[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)(?=<section[\s>]|<footer|<\/main>|$)/gi;
  let any = false;
  for (const m of html.matchAll(secRe)) {
    const paras = [...m[2]!.matchAll(/<p>([\s\S]*?)<\/p>/g)]
      .filter((p) => !(p[1] ?? "").includes("<"))
      .map((p) => decode(p[1]!));
    if (!paras.length) continue;
    any = true;
    sections.push({ id: (m[1] ?? "").replace(/^view-/, "").slice(0, 40) || `sec-${sections.length + 1}`, heading: (m[1] ?? "").replace(/^view-/, ""), lines: paras });
  }
  if (!any && slots.some((x) => x.kind === "p")) sections.push({ id: "page", heading: "Page", lines: slots.filter((x) => x.kind === "p").map((x) => x.text) });
  const markSrc = html.match(/class="brand-mark"[^>]*>([^<]{1,12})</);
  const name = (parts[0] || slug).slice(0, 120);
  return webnetesStorefrontFromRaw({
    slug,
    identity: { name, craft: (parts[1] || "").slice(0, 160), city: (parts.slice(2).join(" — ") || "").slice(0, 120), mark: (markSrc?.[1] ?? name.slice(0, 2)).trim().slice(0, 4) || "AB" },
    channel: { routes, primary: routes[0]?.kind ?? "whatsapp" },
    pitch: { headline: (h1 || name).slice(0, 200), lede: lede.slice(0, 800) },
    story: sections,
    description: lede.slice(0, 400),
    gallery: { enabled: false, heading: "Gallery", afterSection: "", layout: "grid", cols: 3, images: [] },
    parts: { navbar: shippedNavbarVariant(html), hero: shippedHeroVariant(html) },
  });
}

function applyUniversal(html: string, content: WebnetesStorefront, slug: string): string {
  let out = html;
  const fail = (what: string): never => { throw new Error(`universal apply drifted in ${slug}: ${what}`); };
  // THE PRESERVATION DISCIPLINE: a slot whose decoded value is unchanged is
  // never rewritten — the no-edit round-trip performs ZERO writes, so it is
  // byte-identical by construction, whatever the original encoding was.
  // title: swap only the name segment (before the first " — ")
  const titleRe = /<title>([\s\S]*?)<\/title>/;
  if (titleRe.test(out)) {
    const old = decode(out.match(titleRe)![1]!);
    const segs = old.split(" — ");
    if (segs[0] !== content.identity.name) {
      segs[0] = content.identity.name;
      out = out.replace(titleRe, `<title>${encode(segs.join(" — "))}</title>`);
    }
  }
  // h1
  const h1m = out.match(/<h1>([\s\S]*?)<\/h1>/);
  if (h1m && decode(h1m[1]!) !== content.pitch.headline) {
    out = out.replace(h1m[0], `<h1>${encode(content.pitch.headline)}</h1>`);
  }
  // description
  const descm = out.match(/<meta name="description" content="([^"]*)"/);
  if (descm && decode(descm[1]!) !== content.description) {
    out = out.replace(descm[0], `<meta name="description" content="${encode(content.description)}"`);
  }
  // paragraphs 1:1 — the EXACT same population as extract: pure-text <p>s
  // inside tracked <section id> spans. Everything else is the template's craft.
  const editable: { index: number; full: string; inner: string }[] = [];
  const secRe2 = /<section[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)(?=<section[\s>]|<footer|<\/main>|$)/gi;
  const spanTexts = [...out.matchAll(secRe2)];
  let spanEditable = false;
  if (spanTexts.length) {
    for (const m of spanTexts) {
      const spanStart = m.index!;
      for (const p of m[2]!.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
        if ((p[1] ?? "").includes("<")) continue;
        editable.push({ index: spanStart + p.index!, full: p[0], inner: p[1]! });
        spanEditable = true;
      }
    }
  }
  if (!spanEditable) {
    // the extract fallback mirrored: no tracked sections → every pure-text <p>
    for (const p of out.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
      if ((p[1] ?? "").includes("<")) continue;
      editable.push({ index: p.index!, full: p[0], inner: p[1]! });
    }
  }
  const flat: string[] = [];
  for (const sec of content.story) flat.push(...sec.lines);
  if (editable.length !== flat.length) {
    fail(`${editable.length} editable paragraphs on the page but content says ${flat.length} — edit the content to match the template (1:1), never the other way`);
  }
  for (let i = editable.length - 1; i >= 0; i--) {
    const oldText = decode(editable[i]!.inner);
    if (oldText === flat[i]) continue; // unchanged → original bytes stay
    out = out.slice(0, editable[i]!.index) + "<p>" + encode(flat[i]!) + "</p>" + out.slice(editable[i]!.index + editable[i]!.full.length);
  }
  return out;
}

ADAPTERS.push(universalAdapter);

export function discoverAdapter(html: string): WebnetesAdapter | null {
  return ADAPTERS.find((a) => a.claims(html)) ?? null;
}
