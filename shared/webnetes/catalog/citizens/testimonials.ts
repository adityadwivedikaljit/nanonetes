// shared/webnetes/catalog/citizens/testimonials.ts — the testimonials band —
// what people say, in their own words. Named quotes with attribution, distinct
// from the reel feed: this is the credibility band a practice leans on.

import { esc, unesc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";

const specs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The line above the quotes — usually 'In their words'." },
  { name: "items", tier: "recommended", type: "longtext", label: "Quotes", description: "Each entry is a quote, the name of the person who said it, and a short line about them." },
];
export interface TestimonialProps {
  readonly heading: string;
  readonly items: Array<{ quote: string;
  readonly name: string;
  readonly role: string }>;
}

export const testimonials: CitizenDef = {
  kind: "testimonials",
  name: "Testimonials",
  category: "Sections",
  variants: ["quotes"],
  propSpecs: specs,
  defaults: () => ({
    heading: "In their words",
    items: [
      { quote: "I came in exhausted and left with a plan I could actually keep.", name: "A. Sharma", role: "twelve weeks in" },
      { quote: "The first session made more sense than a year of reading on my own.", name: "R. Iyer", role: "parent" },
    ],
  }),
  render: (p, v) => {
    if (v !== undefined && v !== "quotes") throw new WebnetesError(`citizen "testimonials": unknown variant "${v}" (known: "quotes")`);
    const d = p as unknown as TestimonialProps;
    const rows = (d.items ?? []).map((i) =>
      `      <figure class="testi">\n        <blockquote>${esc(i.quote)}</blockquote>\n        <figcaption><span class="testi-name">${esc(i.name)}</span><span class="testi-role">${esc(i.role)}</span></figcaption>\n      </figure>`).join("\n");
    return spine("testimonials", `.nn-testimonials {
  margin: 22px 0 0;
  display: grid;
  gap: 22px;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  & .testi { margin: 0; border-top: 1px solid var(--line, rgba(0,0,0,.12)); padding-top: 16px; }
  & blockquote { margin: 0; font-family: var(--display, Georgia, serif); font-size: 1.12rem; line-height: 1.5; }
  & blockquote::before { content: "\\201C"; color: var(--accent, currentColor); margin-right: 1px; }
  & blockquote::after { content: "\\201D"; color: var(--accent, currentColor); }
  & figcaption { margin-top: 12px; display: flex; gap: 8px; align-items: baseline; font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; }
  & .testi-name { color: var(--ink, inherit); }
  & .testi-role { color: var(--soft, rgba(0,0,0,.55)); }
}`)
      + `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <div class="testi-grid nn-testimonials">\n${rows}\n    </div>\n${foot("testimonials")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "testimonials" extract: the <h2 class="band-title"> anchor is missing — this markup is not this citizen's render`);
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<figure class="testi">\s*<blockquote>(.*?)<\/blockquote>\s*<figcaption><span class="testi-name">([^<]*)<\/span><span class="testi-role">([^<]*)<\/span><\/figcaption>\s*<\/figure>/g)]
      .map((m) => ({ quote: unesc(stripQuoteMarks(m[1] ?? "")), name: unesc(m[2] ?? ""), role: unesc(m[3] ?? "") }));
    return { heading, items };
  },
};

// the render wraps the quote in decorative “ ” punctuation — strip it back off
// so the round trip returns the author's exact text
function stripQuoteMarks(s: string): string {
  return s.replace(/^\u201C/, "").replace(/\u201D$/, "");
}
