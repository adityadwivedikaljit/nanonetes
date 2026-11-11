// shared/webnetes/catalog/citizens/cards.ts — the service cards band — what the
// practice offers, one card each. The card grid a services page is built from.

import { esc, unesc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";

const specs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The line above the cards — usually 'What I help with'." },
  { name: "items", tier: "recommended", type: "longtext", label: "Cards", description: "Each card is a short kicker, a title, and one line describing the service." },
];
export interface CardProps {
  readonly heading: string;
  readonly items: Array<{ kicker: string;
  readonly title: string;
  readonly line: string }>;
}

export const cards: CitizenDef = {
  kind: "cards",
  name: "Service Cards",
  category: "Sections",
  variants: ["grid"],
  propSpecs: specs,
  defaults: () => ({
    heading: "What I help with",
    items: [
      { kicker: "01", title: "Anxiety & stress", line: "Tools you can use the same week, not someday." },
      { kicker: "02", title: "Relationships", line: "Understanding the pattern before changing it." },
      { kicker: "03", title: "Burnout", line: "Rebuilding a week that does not run you down." },
    ],
  }),
  render: (p, v) => {
    if (v !== undefined && v !== "grid") throw new WebnetesError(`citizen "cards": unknown variant "${v}" (known: "grid")`);
    const d = p as unknown as CardProps;
    const rows = (d.items ?? []).map((c) =>
      `      <article class="card">\n        <span class="card-kicker">${esc(c.kicker)}</span>\n        <h3>${esc(c.title)}</h3>\n        <p>${esc(c.line)}</p>\n      </article>`).join("\n");
    return spine("cards", `.nn-cards {
  margin: 22px 0 0;
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  & .card { border-top: 2px solid var(--accent, currentColor); padding-top: 14px; }
  & .card-kicker { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .16em; color: var(--soft, rgba(0,0,0,.55)); }
  & h3 { margin: 8px 0 6px; font-family: var(--display, Georgia, serif); font-size: 1.2rem; font-weight: 400; }
  & p { margin: 0; }
}`)
      + `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <div class="card-grid nn-cards">\n${rows}\n    </div>\n${foot("cards")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "cards" extract: the <h2 class="band-title"> anchor is missing — this markup is not this citizen's render`);
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<article class="card">\s*<span class="card-kicker">([^<]*)<\/span>\s*<h3>([^<]*)<\/h3>\s*<p>([^<]*)<\/p>\s*<\/article>/g)]
      .map((m) => ({ kicker: unesc(m[1] ?? ""), title: unesc(m[2] ?? ""), line: unesc(m[3] ?? "") }));
    return { heading, items };
  },
};
