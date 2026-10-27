// shared/webnetes/catalog/citizens/ledger.ts — the services ledger — what the business takes on

import { esc, unesc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";


const ledgerSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The promise line above the ledger — what the practice takes on." },
  { name: "items", tier: "recommended", type: "longtext", label: "Ledger entries", description: "Each entry is a name over a line: the service in small caps, its one-sentence description below." },
  { name: "accentEdge", tier: "advanced", type: "enum", label: "Entry edge", options: ["bottom", "left"], law: "laws-over-taste", description: "Where the accent rule sits — a hairline under each entry, or a bar down the name's left edge." },
];
export interface LedgerProps {
  readonly heading: string;
  readonly items: Array<{ name: string;
  readonly line: string }>;
  readonly accentEdge?: string;
}

export const ledger: CitizenDef = {
  kind: "ledger",
  name: "Services List",
  category: "Sections",
  variants: ["ledger"],
  propSpecs: ledgerSpecs,
  defaults: () => ({ heading: "What we take on", items: [{ name: "Full homes", line: "Concept to handover, one accountable team." }] }),
  render: (p, v) => {
    if (v !== undefined && v !== "ledger") throw new WebnetesError(`citizen "ledger": unknown variant "${v}" (known: "ledger")`);
    // the single boundary cast: the registry stores CitizenProps; the citizen's own
    // shape is LedgerProps (see the interface above) — defaults() guarantees it at registration
    const d = p as unknown as LedgerProps;
    const edge = d.accentEdge === "left"
      ? `.nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}`
      : `.nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}`;
    const rows = (d.items ?? []).map((i) =>
      `      <dt>${esc(i.name)}</dt>\n      <dd>${esc(i.line)}</dd>`).join("\n");
    return spine("ledger", `.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${edge}
}`)
+ `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <dl class="ledger nn-ledger">\n${rows}\n    </dl>\n${foot("ledger")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing — this markup is not this citizen's render`);
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)]
      .map((m) => ({ name: unesc(m[1] ?? ""), line: unesc(m[2] ?? "") }));
    return { heading, items };
  },
};

