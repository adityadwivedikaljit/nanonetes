// shared/webnetes/catalog/citizens/pricing.ts — the pricing band — session
// fees as tiers. A practice that names its fees costs a visitor nothing to ask.

import { esc, unesc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";

const specs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The line above the tiers — usually 'Fees' or 'Ways to work together'." },
  { name: "items", tier: "recommended", type: "longtext", label: "Tiers", description: "Each tier is a name, a price, a period, and the features listed under it, one per line." },
];
export interface PricingProps {
  readonly heading: string;
  readonly items: Array<{ name: string;
  readonly price: string;
  readonly period: string;
  readonly features: string[] }>;
}

export const pricing: CitizenDef = {
  kind: "pricing",
  name: "Pricing",
  category: "Sections",
  variants: ["tiers"],
  propSpecs: specs,
  defaults: () => ({
    heading: "Ways to work together",
    items: [
      { name: "Single session", price: "\u20B92,500", period: "50 minutes", features: ["One focused hour", "A written summary", "A next step you can start"] },
      { name: "Six sessions", price: "\u20B913,500", period: "six weeks", features: ["Weekly, same time", "Between-session notes", "A plan reviewed at the end"] },
    ],
  }),
  render: (p, v) => {
    if (v !== undefined && v !== "tiers") throw new WebnetesError(`citizen "pricing": unknown variant "${v}" (known: "tiers")`);
    const d = p as unknown as PricingProps;
    const rows = (d.items ?? []).map((t) =>
      `      <article class="tier">\n        <h3>${esc(t.name)}</h3>\n        <p class="tier-price">${esc(t.price)}<span class="tier-period">${esc(t.period)}</span></p>\n        <ul class="tier-feats">${(t.features ?? []).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>\n      </article>`).join("\n");
    return spine("pricing", `.nn-pricing {
  margin: 22px 0 0;
  display: grid;
  gap: 18px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  & .tier { border: 1px solid var(--line, rgba(0,0,0,.12)); border-radius: 8px; padding: 20px 18px; }
  & h3 { margin: 0; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--accent, inherit); }
  & .tier-price { margin: 10px 0 14px; font-family: var(--display, Georgia, serif); font-size: 1.6rem; line-height: 1.1; }
  & .tier-period { display: block; margin-top: 2px; font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  & .tier-feats { margin: 0; padding: 0; list-style: none; }
  & .tier-feats li { padding: 7px 0; border-top: 1px solid var(--line, rgba(0,0,0,.1)); }
}`)
      + `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <div class="tier-grid nn-pricing">\n${rows}\n    </div>\n${foot("pricing")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "pricing" extract: the <h2 class="band-title"> anchor is missing — this markup is not this citizen's render`);
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<article class="tier">\s*<h3>([^<]*)<\/h3>\s*<p class="tier-price">([^<]*)<span class="tier-period">([^<]*)<\/span><\/p>\s*<ul class="tier-feats">([\s\S]*?)<\/ul>\s*<\/article>/g)]
      .map((m) => ({ name: unesc(m[1] ?? ""), price: unesc(m[2] ?? ""), period: unesc(m[3] ?? ""), features: [...(m[4] ?? "").matchAll(/<li>([^<]*)<\/li>/g)].map((x) => unesc(x[1] ?? "")) }));
    return { heading, items };
  },
};
