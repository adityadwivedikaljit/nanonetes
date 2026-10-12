// shared/components/navbar.ts — the catalog's first citizen.
//
// The anushka-family navbar: one header shape across every family site (19 at
// catalog birth), so the component renders byte-exactly and the round-trip law
// holds fleet-wide from day one. Two variants:
//   "site"  — the family's home chrome (the bytes every family site ships)
//   "stack" — the same semantic skeleton, centered chrome, self-contained
//             inline style (the gallery's embed law: no site CSS is touched)
// Both variants keep the inner skeleton (brand-mark / strong / small.mono /
// nav.site-nav) identical, so the engine's IDENTITY_FIELDS patterns — and
// therefore content editing through ANY adapter — keep working under every
// variant. The variant changes the chrome, never the semantics.
//
// THEME CONTRACT: the markup consumes --soft (and inherits the site's palette
// through its classes); every site defines its tokens in its own <style>.

import { decode, encode } from "../webnetes.ts";
import {
  type ComponentDefinition,
  type ThemeTokens,
  type VariantName,
  failComponent,
  matchRegionOnce,
} from "./types.ts";

export const NAVBAR_VARIANTS = ["site", "stack"] as const;
export type NavbarVariant = (typeof NAVBAR_VARIANTS)[number];

export interface NavbarLink {
  readonly label: string;
  readonly href: string;
}

export interface NavbarProps {
  /** Where the brand anchor points ("#top" in the family grammar). */
  readonly brandHref: string;
  /** The brand initials inside the mark ("AK"). */
  readonly mark: string;
  /** The display name inside the strong ("Anushka's Kitchen"). */
  readonly name: string;
  /** The uppercase craft line in the small.mono ("LUXURY CAKES"). */
  readonly craftUpper: string;
  /** The nav's accessible name ("Site"). */
  readonly navLabel: string;
  /** The nav's links, in order. */
  readonly links: readonly NavbarLink[];
}

/** The family header's region grammar — exactly one per document. */
const REGION_RE = /<header class="site[^"]*">[\s\S]*?<\/header>/;

/** The engine's exact IDENTITY_FIELDS patterns, mirrored — one grammar, one truth. */
const MARK_RE = /<span class="brand-mark">([^<]*)<\/span>/;
const NAME_RE = /<span><strong>([\s\S]*?)<\/strong><br>/;
const CRAFT_RE = /<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/;
const BRAND_HREF_RE = /<a class="brand" href="([^"]*)">/;
const NAV_RE = /<nav class="site-nav" aria-label="([^"]*)">/;
const NAV_LINKS_RE = /<a href="([^"]*)">([^<]*)<\/a>/g;

export function extractNavbarRegion(html: string, slug: string): string {
  return matchRegionOnce(html, REGION_RE, "navbar", slug);
}

export function extractNavbar(html: string, slug: string): NavbarProps {
  const region = REGION_RE.test(html) && html.match(/^<header/)?.index === 0
    ? html
    : extractNavbarRegion(html, slug);
  const once = (re: RegExp, what: string): string => {
    const m = region.match(re);
    if (!m || m[1] === undefined) failComponent("navbar", slug, `field "${what}" not found`);
    return m[1]!;
  };
  const navMatch = region.match(NAV_RE);
  if (!navMatch) failComponent("navbar", slug, 'field "nav" not found');
  const navStart = navMatch.index! + navMatch[0].length;
  const navEnd = region.indexOf("</nav>", navStart);
  if (navEnd < 0) failComponent("navbar", slug, 'field "nav" not closed');
  const links = [...region.slice(navStart, navEnd).matchAll(NAV_LINKS_RE)].map((l) => ({
    href: decode(l[1]!),
    label: decode(l[2]!),
  }));
  if (!links.length) failComponent("navbar", slug, "nav has no links");
  return {
    brandHref: decode(once(BRAND_HREF_RE, "brand href")),
    mark: decode(once(MARK_RE, "mark")),
    name: decode(once(NAME_RE, "name")),
    craftUpper: decode(once(CRAFT_RE, "craft")),
    navLabel: decode(navMatch[1]!),
    links,
  };
}

/** The home chrome — the family's exact bytes, emitted deterministically. */
function renderSiteVariant(p: NavbarProps): string {
  const links = p.links.map((l) => `<a href="${encode(l.href)}">${encode(l.label)}</a>`).join("");
  return (
    `<header class="site">\n` +
    `  <a class="brand" href="${encode(p.brandHref)}"><span class="brand-mark">${encode(p.mark)}</span>\n` +
    `    <span><strong>${encode(p.name)}</strong><br>` +
    `<small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${encode(p.craftUpper)}</small></span></a>\n` +
    `  <nav class="site-nav" aria-label="${encode(p.navLabel)}">\n` +
    `    ${links}\n` +
    `  </nav>\n` +
    `</header>`
  );
}

/** The centered chrome — same skeleton, self-contained style (gallery embed law). */
function renderStackVariant(p: NavbarProps): string {
  const links = p.links.map((l) => `<a href="${encode(l.href)}">${encode(l.label)}</a>`).join("");
  const style =
    `<style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}` +
    `header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>`;
  return (
    `<header class="site stack">\n` +
    `  ${style}\n` +
    `  <a class="brand" href="${encode(p.brandHref)}"><span class="brand-mark">${encode(p.mark)}</span>\n` +
    `    <span><strong>${encode(p.name)}</strong><br>` +
    `<small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${encode(p.craftUpper)}</small></span></a>\n` +
    `  <nav class="site-nav" aria-label="${encode(p.navLabel)}">\n` +
    `    ${links}\n` +
    `  </nav>\n` +
    `</header>`
  );
}

function renderNavbar(p: NavbarProps, variant: VariantName = "site"): string {
  if (variant === "site") return renderSiteVariant(p);
  if (variant === "stack") return renderStackVariant(p);
  return failComponent("navbar", "(render)", `unknown variant "${variant}" (known: ${NAVBAR_VARIANTS.join(", ")})`);
}

export const navbarDefinition: ComponentDefinition<NavbarProps> = {
  kind: "navbar",
  variants: NAVBAR_VARIANTS,
  tokens: ["--soft"] as ThemeTokens,
  extractRegion: extractNavbarRegion,
  extract: extractNavbar,
  render: renderNavbar,
  apply(html, props, slug, variant = "site") {
    const region = extractNavbarRegion(html, slug);
    const next = renderNavbar(props, variant);
    if (region === next) return html; // the no-op rotation writes zero bytes
    return html.replace(region, (): string => next);
  },
};
