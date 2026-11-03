// shared/webnetes/catalog/spine.ts — the citizens' shared dressing (S of SOLID,
// round 2): the entity pair, number grouping, the layered spine every band
// renders inside, and the band-closing tag. One dressing, eight citizens.

import { MEDIA_TIERS } from "../tiers.ts";

export { MEDIA_TIERS };

export const esc = (s: string) => s.split("&").join("&"+"amp;").split("<").join("&"+"lt;").split(">").join("&"+"gt;").split('"').join("&"+"quot;");
/** ISSUE-48: the inline-link convention — text carries `[label](https://url)`;
 * render converts it to anchors (the label already escaped, the url
 * constrained to https? with no quotes/angle brackets so the anchor is safe),
 * extract converts anchors back to the convention. The convention lives
 * INSIDE the text prop: it survives esc/unesc and the byte law untouched. */
export const mdLinks = (escaped: string) =>
  escaped.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g, '<a href="$2" rel="noopener">$1</a>');

/** the reverse: an anchor in extracted markup becomes the convention text. */
export const unmdLinks = (html: string) =>
  html.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, "[$2]($1)");

export const unesc = (s: string) => s.split("&"+"quot;").join('"').split("&"+"lt;").join("<").split("&"+"gt;").join(">").split("&"+"amp;").join("&");
export const grp = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");


/** the shared spine: @layer + nesting + the container declaration (the doctrine) */
export const spine = (kind: string, body: string): string =>
`<style>
@layer nn-${kind} {
  .nn-${kind} {
    container-type: inline-size;
    display: block;
    font-family: var(--body, Georgia, serif);
    color: var(--ink, inherit);
    & .band-title {
      display: flex;
      align-items: center;
      gap: 14px;
      margin: 0 0 20px;
      font-family: var(--display, Georgia, serif);
      font-weight: 400;
      font-size: clamp(1.7rem, 4vw, 2.3rem);
      line-height: 1.12;
      &::before { content: ""; width: 9px; height: 9px; transform: rotate(45deg); background: var(--accent, currentColor); opacity: .55; flex: 0 0 auto; border-radius: 1px; }
      &::after { content: ""; height: 1px; flex: 0 0 44px; background: var(--accent-soft, rgba(0,0,0,.15)); }
    }
    & { background: linear-gradient(180deg, transparent 0%, var(--accent-soft, transparent) 340%, transparent 100%); }
    @media (max-width: ${MEDIA_TIERS.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${kind} {
${body}
}
</style>
<section class="nn-${kind}" data-component="${kind}">`;

export const foot = (_kind: string) => `</section>`;

