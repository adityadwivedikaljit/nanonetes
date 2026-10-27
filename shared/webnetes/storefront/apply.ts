// shared/webnetes/storefront/apply.ts — the WRITE path (S round 2): write a
// business's content back into its HTML under the round-trip law. The field
// pipeline is a TABLE (O of SOLID); the WhatsApp channel pass and the story
// pass are structural and stay explicit.

import { encode, fail, minimalHrefEncode, waGreeting } from "../encoding.ts";
import { applyGallery } from "../gallery.ts";
import { derive } from "./derive.ts";
import { type WebnetesRouteKind, type WebnetesStorefront } from "../../models/webnetes.ts";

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
  { name: "craftUpper", pattern: /<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">[^<]*<\/small>/, build: (_c, d) => `<small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${encode(d.craftUpper)}</small>` },
  { name: "kicker", pattern: /<p class="kicker">[\s\S]*?<\/p>/, build: (_c, d) => `<p class="kicker">${d.kicker}</p>` },
  { name: "headline", pattern: /<h1>[\s\S]*?<\/h1>/, build: (c) => `<h1>${encode(c.pitch.headline)}</h1>` },
  { name: "lede", pattern: /<p class="lede">[\s\S]*?<\/p>/, build: (c) => `<p class="lede">${encode(c.pitch.lede)}</p>` },
  { name: "credentials", pattern: /<div class="facts mono">\s*<span>[\s\S]*?<\/span>/, build: (_c, d) => `<div class="facts mono">\n      <span>${d.credentials}</span>` },
];


// ---------- the channel table (O of SOLID round 2): one anchorer per route kind ----------
type ChannelRoute = { kind: WebnetesRouteKind; value: string; greeting?: string };
type RouteAnchorer = (html: string, route: ChannelRoute, content: WebnetesStorefront, slug: string) => string;

const CHANNEL_ANCHORERS: Readonly<Partial<Record<WebnetesRouteKind, RouteAnchorer>>> = {
  whatsapp: (html, route, content, slug) => {
    const number = route.value.replace(/\D/g, "");
    const greeting = minimalHrefEncode(route.greeting ?? waGreeting(content.identity.name));
    let count = 0;
    const out = html.replace(/wa\.me\/\d{10,13}(\?text=[^"]*)?/g, (full) => {
      count++;
      return full.includes("?text=") ? `wa.me/${number}?text=${greeting}` : `wa.me/${number}`;
    });
    if (count === 0) fail(`apply drifted in ${slug}: no WhatsApp links found`);
    return out;
  },
  // call/instagram/linkedin/x/email: no anchors in this template generation —
  // a content carrying them refuses at the loop above (loud, named).
};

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

  // the channel pass, TABLE-DRIVEN (O of SOLID round 2): every route kind has
  // an anchorer; a kind with no anchorer refuses LOUDLY (never a silent
  // drop). Adding an anchor = adding an entry, not an edit here.
  if (!content.channel.routes.some((r) => r.kind === "whatsapp")) {
    fail(`apply: ${slug}'s template renders a WhatsApp route, but the content has none — add a whatsapp route or upgrade the template`);
  }
  for (const route of content.channel.routes) {
    const anchor = CHANNEL_ANCHORERS[route.kind];
    if (!anchor) {
      fail(`apply: ${slug}'s template cannot render a ${route.kind} route — the template has no anchors for it (add the anchor to the template or drop the route)`);
    }
    out = anchor(out, route, content, slug);
  }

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
