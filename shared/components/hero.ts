// shared/components/hero.ts — the catalog's third citizen.
//
// The anushka-family hero carries FIVE named chromes the fleet already ships —
// atelier (flex column, max-width), centered, split (two-column grid),
// editorial (open grid), ledger (accent-ruled) — one grammar inside all of
// them (kicker / h1 / lede / facts / actions: the engine's exact anchors).
// The generator named the designs and stamped the classes; each site's own
// <style> holds ONE of the rules. This definition makes the chrome TRAVEL:
// each variant carries its reference rule (ported verbatim from the fleet site
// of that name), scoped as section.hero.<variant> so it overrides the home
// rule by specificity while inheriting the site's tokens.
//
// THE TWO FORMS (both byte-deterministic):
//  SHIPPED form  — class + grammar, NO css. What every fleet site ships; what
//                  render(props, {shipping:true}) emits; what revert restores.
//  ROTATED form  — shipped form + the variant's scoped rule as the section's
//                  first child (the gallery embed law: site CSS never touched).
// apply(): same-variant re-apply is a no-op in BOTH forms (zero bytes);
// cross-variant rotation emits the rotated form; restoreHeroShipped() emits
// the shipped form — so "rotate back" is byte-exact with the original bytes.
//
// DERIVATION-LAW COEXISTENCE: kicker and credentials are engine-derived fields
// (applyStorefront rewrites them by exact pattern). Every variant keeps the
// element grammar untouched — a variant changes layout, never semantics — so
// content editing works under every chrome.

import { decode, encode, mdLinks, unmdLinks } from "../webnetes/encoding.ts";
import {
  type ComponentDefinition,
  type ThemeTokens,
  failComponent,
  matchRegionOnce,
} from "./types.ts";

export const HERO_VARIANTS = ["atelier", "centered", "split", "editorial", "ledger"] as const;
export type HeroVariant = (typeof HERO_VARIANTS)[number];

/**
 * The five chromes, ported verbatim from the fleet's reference sites —
 * atelier: anushka-s-kitchen · centered: bhavya-makeovers ·
 * split: bridal-makeup-artist · editorial: delhi-makeup-artist ·
 * ledger: glitzy-makeover-neha. Scoped so the traveling rule overrides the
 * site's home rule; tokens (--accent) come from the site.
 */
export const HERO_VARIANT_RULES: Record<HeroVariant, string> = {
  atelier: "section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",
  centered: "section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",
  split: "section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",
  editorial: "section.hero.editorial{display:grid;gap:34px}",
  ledger: "section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}",
};

export interface HeroAction {
  /** The anchor's class ("btn primary", "btn"). */
  readonly cls: string;
  /** The href verbatim (wa.me URLs are engine-managed — carried, never derived). */
  readonly href: string;
  readonly label: string;
}

export interface HeroProps {
  /** The chrome name (the class token after "hero"). */
  readonly variant: HeroVariant;
  /** The premium veil (decorative layer) is part of the shipped form when present. */
  readonly veil: boolean;
  readonly kicker: string;
  readonly headline: string;
  readonly lede: string;
  readonly credentials: string;
  readonly actions: readonly HeroAction[];
}

const REGION_RE = /<section class="hero[^"]*">[\s\S]*?<\/section>/;
const KICKER_RE = /<p class="kicker">([\s\S]*?)<\/p>/;
const HEADLINE_RE = /<h1>([\s\S]*?)<\/h1>/;
const LEDE_RE = /<p class="lede">([\s\S]*?)<\/p>/;
const CREDENTIALS_RE = /<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/;
const ACTION_RE = /<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;

export function extractHeroRegion(html: string, slug: string): string {
  return matchRegionOnce(html, REGION_RE, "hero", slug);
}

export function extractHero(html: string, slug: string): HeroProps {
  const region = /<section class="hero/.test(html) && /^<section class="hero/.test(html.trim())
    ? html
    : extractHeroRegion(html, slug);
  const cls = region.match(/<section class="(hero[^"]*)"/)?.[1];
  if (!cls) failComponent("hero", slug, "section class not found");
  const tokens = cls.split(/\s+/);
  if (tokens[0] !== "hero" || tokens.length !== 2) failComponent("hero", slug, `class "${cls}" is not "hero <variant>"`);
  const variant = HERO_VARIANTS.find((v) => v === tokens[1]);
  if (!variant) failComponent("hero", slug, `unknown variant "${tokens[1]}"`);
  const once = (re: RegExp, what: string): string => {
    const m = region.match(re);
    if (!m || m[1] === undefined) failComponent("hero", slug, `field "${what}" not found`);
    return m[1]!;
  };
  const actions = [...region.matchAll(ACTION_RE)].map((a) => ({
    cls: decode(a[1]!),
    // HREFS ARE URLS: carried verbatim (already percent-encoded — the engine's
    // minimalHrefEncode idiom). Text-encoding here would corrupt the shipped
    // bytes (raw apostrophes inside wa.me greetings are the fleet's form).
    href: a[2]!,
    label: decode(a[3]!),
  }));
  if (!actions.length) failComponent("hero", slug, "no actions found");
  return {
    variant,
    veil: region.includes('class="hero-veil"'),
    kicker: decode(once(KICKER_RE, "kicker")),
    headline: decode(once(HEADLINE_RE, "headline")),
    // ISSUE-48: the links-in-text convention — anchors become the markdown
    lede: decode(unmdLinks(once(LEDE_RE, "lede"))),
    credentials: decode(once(CREDENTIALS_RE, "credentials")),
    actions,
  };
}

/** The SHIPPED form — class + grammar, no css. Byte-exact with the fleet. */
export function renderHeroShipped(p: HeroProps): string {
  const links = p.actions
    .map((a) => `      <a class="${encode(a.cls)}" href="${a.href}">${encode(a.label)}</a>`)
    .join("\n");
  const veil = p.veil ? `      <div class="hero-veil" aria-hidden="true"></div>\n` : "";
  return (
    `<section class="hero ${p.variant}">\n` + veil +
    `    <p class="kicker">${encode(p.kicker)}</p>\n` +
    `    <h1>${encode(p.headline)}</h1>\n` +
    `    <p class="lede">${mdLinks(encode(p.lede))}</p>\n` +
    `    <div class="facts mono">\n` +
    `      <span>${encode(p.credentials)}</span>\n` +
    `    </div>\n` +
    `    <div class="actions">\n${links}\n    </div>\n` +
    `  </section>`
  );
}

/** The ROTATED form — shipped form + the variant's scoped rule as first child. */
export function renderHeroRotated(p: HeroProps): string {
  const style = `<style>${HERO_VARIANT_RULES[p.variant]}</style>`;
  return renderHeroShipped(p).replace(
    `<section class="hero ${p.variant}">\n`,
    `<section class="hero ${p.variant}">\n      ${style}\n`,
  );
}

function currentVariant(region: string, slug: string): HeroVariant {
  return extractHero(region, slug).variant;
}

export function applyHero(html: string, props: HeroProps, slug: string, variant?: HeroVariant): string {
  const target = variant ?? props.variant;
  if (!HERO_VARIANTS.includes(target)) {
    failComponent("hero", slug, `unknown variant "${target}" (known: ${HERO_VARIANTS.join(", ")})`);
  }
  const region = extractHeroRegion(html, slug);
  if (currentVariant(region, slug) === target) return html; // no-op in both forms
  const next = renderHeroRotated({ ...props, variant: target });
  if (region === next) return html;
  return html.replace(region, (): string => next);
}

/** Byte-exact revert: the SHIPPED form of the named variant, region replaced. */
export function restoreHeroShipped(html: string, props: HeroProps, slug: string): string {
  const region = extractHeroRegion(html, slug);
  const next = renderHeroShipped(props);
  if (region === next) return html;
  return html.replace(region, (): string => next);
}

export const heroDefinition: ComponentDefinition<HeroProps> = {
  kind: "hero",
  variants: HERO_VARIANTS,
  tokens: ["--accent", "--soft"] as ThemeTokens,
  extract: extractHero,
  render: (props, variant) => {
    const v = (variant ?? props.variant) as HeroVariant;
    if (!HERO_VARIANTS.includes(v)) failComponent("hero", "(render)", `unknown variant "${variant}"`);
    return renderHeroRotated({ ...props, variant: v });
  },
  apply: (html, props, slug, variant) => applyHero(html, props, slug, variant as HeroVariant | undefined),
  renderShipped: renderHeroShipped,
};
