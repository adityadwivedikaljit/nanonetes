// shared/webnetes/catalog/citizens/faq.ts — the questions band — what people
// ask before they book. A native <details> accordion: it opens with no script,
// so the answers survive on a page with JavaScript off (the document-king law).

import { esc, unesc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";

const faqSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The line above the questions — usually 'Questions', or 'Before you book'." },
  { name: "items", tier: "recommended", type: "longtext", label: "Questions & answers", description: "Each entry is a question over its answer; the answer stays hidden until the question is opened." },
];
export interface FaqProps {
  readonly heading: string;
  readonly items: Array<{ q: string;
  readonly a: string }>;
}

export const faq: CitizenDef = {
  kind: "faq",
  name: "FAQ",
  category: "Sections",
  variants: ["accordion"],
  propSpecs: faqSpecs,
  defaults: () => ({
    heading: "Questions",
    items: [
      { q: "What happens in the first session?", a: "We talk — you set the pace, and nothing is decided for you." },
      { q: "Is everything confidential?", a: "Yes. What you say stays in the room, within the limits we agree on day one." },
    ],
  }),
  render: (p, v) => {
    if (v !== undefined && v !== "accordion") throw new WebnetesError(`citizen "faq": unknown variant "${v}" (known: "accordion")`);
    // the single boundary cast: the registry stores CitizenProps; the citizen's
    // own shape is FaqProps — defaults() guarantees it at registration
    const d = p as unknown as FaqProps;
    const rows = (d.items ?? []).map((i) =>
      `      <details class="faq-item">\n        <summary>${esc(i.q)}</summary>\n        <p>${esc(i.a)}</p>\n      </details>`).join("\n");
    return spine("faq", `.nn-faq {
  margin: 22px 0 0;
  max-width: 66ch;
  & .faq-item { border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); }
  & summary { cursor: pointer; list-style: none; padding: 16px 28px 16px 0; position: relative; font-family: var(--display, Georgia, serif); font-size: 1.05rem; }
  & summary::-webkit-details-marker { display: none; }
  & summary::after { content: "+"; position: absolute; right: 2px; top: 13px; color: var(--accent, currentColor); font-size: 1.2rem; line-height: 1; }
  & details[open] summary::after { content: "\\2212"; }
  & .faq-item p { margin: 0 0 18px; }
}`)
      + `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <div class="faq nn-faq">\n${rows}\n    </div>\n${foot("faq")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "faq" extract: the <h2 class="band-title"> anchor is missing — this markup is not this citizen's render`);
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<details class="faq-item">\s*<summary>([^<]*)<\/summary>\s*<p>([^<]*)<\/p>\s*<\/details>/g)]
      .map((m) => ({ q: unesc(m[1] ?? ""), a: unesc(m[2] ?? "") }));
    return { heading, items };
  },
};
