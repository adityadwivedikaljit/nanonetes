/**
 * THE GROUND LAWS — executable statutes for every webnetes page and citizen.
 *
 * Seven laws (see docs/webnetes-ground-laws.md for the full reasoning):
 *   1. header        — the header, if present, stands at the top, full width.
 *   2. document-king — no script is required for a page to render its meaning.
 *   3. byte          — an edit that changes nothing writes nothing; every edit
 *                      proves its own incision (checked with the engine's fns).
 *   4. single-h1     — a page announces itself exactly once.
 *   5. container     — every declared component is a container.
 *   6. offline       — no external subresources; meaning survives an airplane.
 *   7. laws-over-taste — the meta-law: laws reject; taste merely colors.
 *
 * Every validator returns named violations — never silent failure, never a
 * guess. Laws reject; taste colors; everything not forbidden is allowed.
 */

import { isVideoEmbedHost } from "./video-embed.ts";
import { isMapEmbedUrl } from "./map-embed.ts";

export type LawId =
  | "header"
  | "document-king"
  | "byte"
  | "single-h1"
  | "container"
  | "offline"
  | "laws-over-taste";

export interface LawStatute {
  id: LawId;
  name: string;
  statement: string;
  severity: "reject";
}

export interface LawViolation {
  law: LawId;
  message: string;
}

export interface LawReport {
  ok: boolean;
  violations: LawViolation[];
  checks: number;
}


const vi = (law: LawId, message: string): LawViolation => ({ law, message });

// ---------- law: header ----------
export function validateHeaderLaw(html: string): LawViolation[] {
  const out: LawViolation[] = [];
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? "";
  if (!body) return out;
  const headerOpen = body.match(/<header[\s>]/i);
  if (!headerOpen) return out; // conditional law: no header, nothing to guard
  // strip comments and the skip-link, then the first element must be the header
  // the law guards VISIBLE content: strip stylesheets, comments, the skip-link,
  // then strip every remaining tag — only surviving text can precede the header
  let head = body.slice(0, headerOpen.index ?? 0);
  head = head.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  head = head.replace(/<a class="skip-link"[\s\S]*?<\/a>/i, "");
  const visible = head.replace(/<[^>]+>/g, "").trim();
  if (visible.length > 0) {
    out.push(vi("header", `visible content precedes the header in the body: ${visible.slice(0, 60)}`));
  }
  const openTag = body.slice(headerOpen.index ?? 0).match(/<header[^>]*>/i)?.[0] ?? "";
  if (/\sstyle="[^"]*(max-)?width\s*:/i.test(openTag)) {
    out.push(vi("header", "the header carries an inline width constraint — its width is grammar, not style"));
  }
  return out;
}

// ---------- law: document-king ----------
export function validateDocumentKing(html: string): LawViolation[] {
  const out: LawViolation[] = [];
  const staticHtml = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  if (!/<h1[\s>]/i.test(staticHtml)) {
    out.push(vi("document-king", "no h1 in the static markup — the name of the page is injected by script"));
  }
  if (!/<a\s[^>]*href="#[^"]+"/i.test(staticHtml)) {
    out.push(vi("document-king", "no in-page link in the static markup — navigation depends on script"));
  }
  if ((staticHtml.match(/<p[\s>]/gi) ?? []).length === 0) {
    out.push(vi("document-king", "no prose in the static markup — the meaning is borrowed from script"));
  }
  return out;
}

// ---------- law: single-h1 ----------
export function validateSingleH1(html: string): LawViolation[] {
  const n = (html.match(/<h1[\s>]/gi) ?? []).length;
  if (n === 1) return [];
  return [vi("single-h1", `a page announces itself once; found ${n}`)];
}

// ---------- law: container ----------
export function validateContainerContract(html: string, css?: string): LawViolation[] {
  const out: LawViolation[] = [];
  const raw = css ?? [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1] ?? "").join("\n");
  // layer preludes are not selectors: unwrap @layer blocks before the coverage scan
  const sheet = raw.replace(/@layer\s+[a-z0-9-]+\s*\{/gi, "");
  const markers = [...html.matchAll(/data-component="([a-z0-9-]+)"/gi)].map((m) => m[1] ?? "");
  for (const name of new Set(markers)) {
    const elementRe = new RegExp(`<[^>]*data-component="${name}"[^>]*>`, "i");
    const el = html.match(elementRe)?.[0] ?? "";
    const id = el.match(/\bid="([^"]+)"/i)?.[1] ?? "";
    const classes = (el.match(/\bclass="([^"]+)"/i)?.[1] ?? "").split(/\s+/).filter(Boolean);
    const hasContainerType = /container-type\s*:\s*inline-size/.test(sheet);
    if (!hasContainerType) {
      out.push(vi("container", `component "${name}" has no container-type: inline-size anywhere in the stylesheet`));
      continue;
    }
    const referenced = [...sheet.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some((m) => {
      const selector = m[1] ?? "";
      return selector.includes(`data-component="${name}"`) ||
        (id && selector.includes(`#${id}`)) ||
        classes.some((c) => selector.includes(`.${c}`));
    });
    if (!referenced) {
      out.push(vi("container", `component "${name}" is not covered by a container-type rule`));
    }
  }
  return out;
}

// ---------- law: offline ----------
const ALLOWED_EXTERNAL = ["https://wa.me/", "https://www.instagram.com/", "https://instagram.com/"];

export function validateOffline(html: string): LawViolation[] {
  const out: LawViolation[] = [];
  // the statute's own words: no external SUBRESOURCES — things the page FETCHES
  // (script/img/iframe src, <link> stylesheets). An anchor's href is
  // navigation, not a fetch: the page's meaning survives an airplane, the
  // click just goes somewhere. The channels (wa.me, instagram) were always
  // anchors — the old blanket href sweep refused a business's own external
  // links while allowing the channels', incoherent with its own statement.
  for (const m of html.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)) {
    const url = m[1] ?? "";
    const tagStart = Math.max(html.lastIndexOf("<a ", m.index ?? 0), html.lastIndexOf("<a\t", m.index ?? 0));
    const tagEnd = html.indexOf(">", m.index ?? 0);
    const inAnchor = tagStart !== -1 && tagEnd !== -1 && html.slice(tagStart, tagEnd).startsWith("<a ");
    if (inAnchor) continue; // navigation — the airplane keeps the meaning
    if (ALLOWED_EXTERNAL.some((a) => url.startsWith(a))) continue;
    // The Video element's documented second source: an author-pasted web
    // address from a social network ("YouTube, Vimeo, Facebook, etc."), which
    // Wix embeds as an iframe. That explicit embed is the one external
    // subresource the author asked for; any other iframe host still violates.
    const open = html.lastIndexOf("<", m.index ?? 0);
    const tagName = open === -1 ? "" : (/^<([a-z0-9]+)/i.exec(html.slice(open))?.[1] ?? "").toLowerCase();
    if (tagName === "iframe") {
      try {
        if (isVideoEmbedHost(new URL(url).hostname)) continue;
      } catch { /* an unparseable URL is not an allowed embed */ }
      // The Map element's live form. Wix's map IS Google Maps and Wix renders
      // it with Wix's own Google key; this platform holds no key and the
      // offline law admits no third-party fetch by default. So the live map is
      // the author's explicit choice: the embed address Google Maps prints on
      // "Share → Embed a map" (MAP_EMBED docs). Only Google's own
      // /maps/embed?pb=… form passes — any other host or path still violates.
      if (isMapEmbedUrl(url)) continue;
      // The Embed-a-site citizen's explicit HTTPS site window (marked with
      // data-nn-embed="site" on the iframe when the author explicitly sets
      // mode="site" and an https:// URL).
      const tagClose = html.indexOf(">", m.index ?? 0);
      if (open !== -1 && tagClose !== -1 && html.slice(open, tagClose).includes('data-nn-embed="site"')) continue;
    }
    out.push(vi("offline", `external subresource: ${url.slice(0, 80)}`));
  }
  return out;
}

// ---------- law: byte (needs the engine's own functions) ----------
export function checkByteLaw(
  html: string,
  extract: (html: string) => unknown,
  apply: (html: string, content: unknown) => string,
): LawViolation[] {
  try {
    const content = extract(html);
    const out = apply(html, content);
    if (out === html) return [];
    return [vi("byte", "apply(extract(html)) drifted from html — the incision is not surgical")];
  } catch (e) {
    return [vi("byte", `the round trip threw: ${String(e).slice(0, 90)}`)];
  }
}


// ---------- the dispatch table (O of SOLID): the registry IS the dispatch ----------
// Adding a law = author its statute in LAWS[] and its entry here. runAllLaws
// iterates the table; no hand-written dispatch remains to forget a statute.
// `checks` is the validator's declared cost — the battery asserts the declared
// total equals what runAllLaws actually accumulates, so the table cannot lie.
// ---------- the ONE table (O of SOLID round 2): statute + validator together ----------
// Adding a law = adding ONE entry. LAWS derives from the table, so the
// registry, the dispatch, and the check-accounting cannot diverge.

export interface LawValidator {
  /** The statute, carried with its enforcement — never registered apart. */
  statute: LawStatute;
  /** Run the statute over one document. Pure; named violations only. */
  validate(html: string, opts: RunAllOptions): LawViolation[];
  /** The checks this statute contributes to the report (its honesty budget). */
  checks: number;
  /** Statutes that need caller-supplied machinery run only when it is present. */
  when?: (opts: RunAllOptions) => boolean;
}

export const LAW_VALIDATORS: Readonly<Record<LawId, LawValidator>> = {
  "header": {
    statute: { id: "header", name: "The Header Stands Full Width", statement: "The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.", severity: "reject" as const },
    validate: (html) => validateHeaderLaw(html),
    checks: 2,
  },
  "document-king": {
    statute: { id: "document-king", name: "The Document Stays King", statement: "No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.", severity: "reject" as const },
    validate: (html) => validateDocumentKing(html),
    checks: 3,
  },
  "byte": {
    statute: { id: "byte", name: "The Byte Law", statement: "An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.", severity: "reject" as const },
    validate: (html, opts) => checkByteLaw(html, opts.byte!.extract, opts.byte!.apply),
    checks: 1,
    when: (opts) => !!opts.byte,
  },
  "single-h1": {
    statute: { id: "single-h1", name: "One Announcement", statement: "A page announces itself exactly once \u2014 one h1, no more, no fewer.", severity: "reject" as const },
    validate: (html) => validateSingleH1(html),
    checks: 1,
  },
  "container": {
    statute: { id: "container", name: "Every Component Is a Container", statement: "Every declared component declares container-type: inline-size \u2014 the pot before the weather.", severity: "reject" as const },
    validate: (html, opts) => validateContainerContract(html, opts.css),
    checks: 1,
  },
  "offline": {
    statute: { id: "offline", name: "The Offline Law", statement: "No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.", severity: "reject" as const },
    validate: (html) => validateOffline(html),
    checks: 2,
  },
  "laws-over-taste": {
    statute: { id: "laws-over-taste", name: "Laws Override Taste", statement: "The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.", severity: "reject" as const },
    validate: () => [],
    checks: 0,
  },
};

/** the statutes, DERIVED from the one table — registration is the only act. */
export const LAWS: LawStatute[] = Object.values(LAW_VALIDATORS)
  .map((v) => v.statute);

/** the UI-facing digest, DERIVED from the one table — parallel to LAWS.
 * The studio reads this to render the law book; no validator semantics ride along. */
export const LAW_BOOK: ReadonlyArray<{ id: LawId; name: string; statement: string }> =
  Object.values(LAW_VALIDATORS).map((v) => ({
    id: v.statute.id,
    name: v.statute.name,
    statement: v.statute.statement,
  }));

// ---------- the integration ----------
export interface RunAllOptions {
  css?: string;
  byte?: {
    extract: (html: string) => unknown;
    apply: (html: string, content: unknown) => string;
  };
}

export function runAllLaws(html: string, opts: RunAllOptions = {}): LawReport {
  const violations: LawViolation[] = [];
  let checks = 0;
  for (const statute of LAWS) {
    const v = LAW_VALIDATORS[statute.id]!;
    if (v.when && !v.when(opts)) continue;
    checks += v.checks;
    violations.push(...v.validate(html, opts));
  }
  return { ok: violations.length === 0, violations, checks };
}
