// shared/webnetes/adapters.ts — adapter dispatch (S of SOLID).
//
// Adapters — the 47 asides are 12+ hand-designed template families. An
// adapter CLAIMS a site (fast structural probe), extracts its content, and
// applies content back under the round-trip law. Sites no adapter claims are
// bespoke designs: reported, never force-parsed (the Vidya lesson — a
// universal parser over heterogeneous art drowns in special cases).

import { WebnetesError, decode, encode } from "./encoding.ts";
import { applyStorefront, extractStorefront, shippedHeroVariant, shippedNavbarVariant } from "./storefront.ts";
import type { WebnetesRouteKind, WebnetesStorefront } from "../models/webnetes.ts";
import { webnetesStorefrontFromRaw } from "../models/webnetes.ts";

/**
 * What an adapter's apply can HONOR, carried by the type (L of SOLID): a
 * "structural" adapter renders every storefront field it extracts; a "text"
 * adapter renders the words only (title name, h1, description, story lines).
 * A change outside the adapter's scope is a NAMED FAILURE, never a silent
 * drop — one interface, one behavioral contract, substitutability kept.
 */
export type AdapterScope = "structural" | "text";

export interface WebnetesAdapter {
  readonly family: string;
  readonly scope: AdapterScope;
  claims(html: string): boolean;
  extract(html: string, slug: string): WebnetesStorefront;
  apply(html: string, content: WebnetesStorefront, slug: string): string;
}

const anushkaAdapter: WebnetesAdapter = {
  family: "anushka",
  scope: "structural",
  claims: (html) => html.includes('class="brand-mark"') && html.includes('class="kicker"') && html.includes('<section class="band"'),
  extract: (html, slug) => extractStorefront(html, slug),
  apply: (html, content, slug) => applyStorefront(html, content, slug),
};

// Adapter registry (O of SOLID): families and the universal fallback are
// STRUCTURALLY separate — the fallback can never shadow a family regardless
// of registration order, because discovery tries families first by
// construction, not by array position. NEW template families register in
// FAMILY_ADAPTERS; the round-trip test gates every one across its sites.
const FAMILY_ADAPTERS: WebnetesAdapter[] = [anushkaAdapter];

// ---- the universal text adapter (the "all sites editable" law, 2026-10-10) --
// Every bespoke template gets its WORDS edited through one conservative walk:
// <title>, first <h1>, meta description, and every <p> in document order —
// chunked by their section ancestor into story sections. No grammar knowledge,
// no structure insertion (galleries stay family-gated). extract and apply walk
// the SAME order, so apply is 1:1 by position with named drift failures — the
// anushka discipline at text-node granularity. Family adapters always get the
// first refusal; this one claims only what they decline.
const universalAdapter: WebnetesAdapter = {
  family: "universal-text",
  scope: "text",
  claims: () => true,
  extract: (html, slug) => extractUniversal(html, slug),
  apply: (html, content, slug) => applyUniversal(html, content, slug),
};
interface TextSlot { kind: "title" | "h1" | "desc" | "p"; index: number; text: string }

/** An h1 is an editable words-slot only when it carries pure text — inline
 * markup (<em>, <br>, …) is the template's craft, exactly as with <p>. */
function pureH1(html: string): { open: string; text: string } | null {
  const m = html.match(/(<h1[^>]*>)([\s\S]*?)<\/h1>/);
  if (!m) return null;
  const text = m[2] ?? "";
  return text.includes("<") ? null : { open: m[1] ?? "<h1>", text };
}

function walkUniversal(html: string): TextSlot[] {
  const slots: TextSlot[] = [];
  const title = html.match(/<title>([\s\S]*?)<\/title>/);
  if (title) slots.push({ kind: "title", index: 0, text: decode(title[1]!) });
  const desc = html.match(/<meta name="description" content="([^"]*)"/);
  if (desc) slots.push({ kind: "desc", index: 0, text: decode(desc[1]!) });
  const h1 = pureH1(html);
  if (h1) slots.push({ kind: "h1", index: 0, text: decode(h1.text) });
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
  const h1 = slots.find((s) => s.kind === "h1")?.text ?? ""; // pure-text h1s only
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

/** Fields a text adapter cannot render, diffed against the page's own
 * extraction — the caller's content must be extract-origin plus honored-set
 * edits. `""` parts mean as-shipped (the model's own semantics). */
function refuseUnrenderable(html: string, content: WebnetesStorefront, slug: string): void {
  const current = extractUniversal(html, slug);
  const dropped: string[] = [];

  const gal = (g: WebnetesStorefront["gallery"]) =>
    JSON.stringify([g.enabled, g.heading, g.afterSection, g.layout, g.cols, g.images]);
  if (gal(content.gallery) !== gal(current.gallery)) dropped.push("gallery");

  const route = (r: { kind: string; value: string; greeting?: string }) => `${r.kind}|${r.value}|${r.greeting ?? ""}`;
  const chan = (c: WebnetesStorefront["channel"]) => `${c.primary}::${c.routes.map(route).join(",")}`;
  if (chan(content.channel) !== chan(current.channel)) dropped.push("channel");

  const asShipped = (want: string, shipped: string) => want === "" ? shipped : want;
  if (asShipped(content.parts.navbar, current.parts.navbar) !== current.parts.navbar ||
      asShipped(content.parts.hero, current.parts.hero) !== current.parts.hero) dropped.push("parts");

  if (content.identity.craft !== current.identity.craft ||
      content.identity.city !== current.identity.city ||
      content.identity.mark !== current.identity.mark) dropped.push("identity");

  // lede rides with description on text adapters (extract couples them);
  // a lede that diverged cannot be targeted on bespoke markup
  if (content.pitch.lede !== content.description) dropped.push("pitch.lede");

  // the headline slot exists only where the page's h1 is pure text; an empty
  // or markup-carrying h1 (or none at all) means the extracted headline is
  // the name-fallback — a headline edit is unrenderable and refused
  // (caught live on ask-your-diet, whose h1 wears <em> craft)
  const h1 = pureH1(html);
  if ((!h1 || h1.text.trim() === "") && content.pitch.headline !== current.pitch.headline) dropped.push("pitch.headline");

  if (dropped.length) {
    throw new WebnetesError(
      `universal apply refused in ${slug}: this bespoke page's adapter renders words only (scope "text"); ` +
      `the content changes [${dropped.join(", ")}] cannot be rendered — adopt a family template or edit the markup by hand`,
    );
  }
}

function applyUniversal(html: string, content: WebnetesStorefront, slug: string): string {
  // THE SUBSTITUTION CONTRACT (L of SOLID): identical interface, identical
  // discipline — a change this adapter cannot render is named and refused,
  // exactly as the structural families refuse unrenderable channels. The
  // honored set: identity.name, pitch.headline, description, story lines.
  refuseUnrenderable(html, content, slug);
  let out = html;
  const fail = (what: string): never => { throw new WebnetesError(`universal apply drifted in ${slug}: ${what}`); };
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
  // h1 — only a PURE-TEXT h1 is an honored slot (attributed open tags kept);
  // empty or markup-carrying h1s are craft: headline edits refuse upstream
  const h1 = pureH1(out);
  if (h1 && h1.text !== "" && decode(h1.text) !== content.pitch.headline) {
    out = out.replace(/(<h1[^>]*>)[\s\S]*?<\/h1>/, `${h1.open}${encode(content.pitch.headline)}</h1>`);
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

/** Pure discovery: families first (in any order), then the fallback, if any. */
export function discoverAdapterWith(
  families: readonly WebnetesAdapter[],
  fallback: WebnetesAdapter | null,
  html: string,
): WebnetesAdapter | null {
  for (const a of families) if (a.claims(html)) return a;
  return fallback?.claims(html) ? fallback : null;
}

export function discoverAdapter(html: string): WebnetesAdapter | null {
  return discoverAdapterWith(FAMILY_ADAPTERS, universalAdapter, html);
}
