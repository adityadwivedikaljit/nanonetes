// shared/webnetes/catalog/citizens/repeater.ts — the Repeater: the CMS's
// payoff citizen. It binds to a content collection (the section's bind
// token, the same law the hero's buttons ride) and renders one card per
// record — edit a record in the Collections manager, every card moves. The
// card's own fields come from the record's keys: the author names the
// fields to match the card's grammar (title, text, meta).
import { esc, unesc, spine, foot, mdLinks, unmdLinks } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";

const repeaterSpecs: PropSpec[] = [
  { name: "stats", tier: "recommended", type: "list", label: "Cards (unbound)", item: { name: "item", tier: "recommended", type: "text", label: "Card", description: "One card's raw data — the keys the card renders." }, description: "The cards when the repeater is NOT bound to a collection." },
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The band's title above the cards." },
  { name: "titleField", tier: "recommended", type: "text", label: "Title field", description: "The collection's field the card titles come from." },
  { name: "textField", tier: "recommended", type: "text", label: "Text field", description: "The collection's field the card texts come from." },
  { name: "columns", tier: "advanced", type: "enum", label: "Columns", options: ["two", "three", "four"], description: "How many cards a row carries." },
];

const repeater: CitizenDef = {
  kind: "repeater",
  name: "Repeater",
  category: "CMS",
  variants: ["cards"],
  propSpecs: repeaterSpecs,
  defaults: () => ({ heading: "What we offer", titleField: "title", textField: "text", columns: "three" }),
  render: (p, v) => {
    if (v !== undefined && v !== "cards") throw new WebnetesError(`citizen "repeater": unknown variant "${v}" (known: "cards")`);
    const d = p as unknown as { heading: string; titleField?: string; textField?: string; columns?: string; stats?: Array<Record<string, string>> };
    const cols = d.columns === "two" ? 2 : d.columns === "four" ? 4 : 3;
    const items = d.stats ?? [];
    const cards = items.map((it) => {
      const title = it[(d.titleField ?? "title")] ?? "";
      const text = it[(d.textField ?? "text")] ?? "";
      return `      <div class="rp-card">\n        <div class="rp-title">${esc(title)}</div>\n        <div class="rp-text">${mdLinks(esc(text))}</div>\n      </div>`;
    }).join("\n");
    return spine("repeater", `& .rp-grid { display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`)
      + `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <div class="rp-grid">\n${cards}\n    </div>\n${foot("repeater")}`;
  },
  extract: (html) => {
    if (!html.includes('class="nn-repeater"') && !html.includes("rp-grid")) throw new WebnetesError(`citizen "repeater" extract: the class="nn-repeater" anchor is missing — this markup is not this citizen's render`);
    const heading = unesc((html.match(/<h2 class="band-title">([^<]*)<\/h2>/) ?? ["", ""])[1] ?? "");
    const cols = (html.match(/repeat\((\d)/) ?? [])[1];
    // the unbound cards ride the markup — the rendered cards ARE the author's
    // stats (the bound repeater's cards come from the collection; this
    // recovery only feeds the unbound path, where a snapshot beats a loss)
    const cards = [...html.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)]
      .map((m) => ({ title: unesc(m[1] ?? ""), text: unmdLinks(unesc((m[2] ?? "").trim())) }));
    return {
      heading,
      columns: cols === "2" ? "two" : cols === "4" ? "four" : "three",
      ...(cards.length ? { stats: cards, titleField: "title", textField: "text" } : {}),
    };
  },
};

export { repeater };
