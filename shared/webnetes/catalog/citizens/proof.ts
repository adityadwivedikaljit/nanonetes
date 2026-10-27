// shared/webnetes/catalog/citizens/proof.ts — the stat strip — the practice's numbers, proof-in-public

import { esc, unesc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { MEDIA_TIERS } from "../../tiers.ts";


const proofSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The band's title, shown with the chapter marker." },
  { name: "stats", tier: "recommended", type: "enum", label: "Stat rows", options: ["two", "three"], description: "How many rows the strip carries — two for a quiet practice, three when the numbers earn the space." },
  { name: "numeralScale", tier: "advanced", type: "range", label: "Numeral size (rem)", range: [1.6, 3.4], step: 0.1, unit: "rem", description: "How large the stat numerals render, in rem." },
];
export interface ProofProps {
  readonly heading: string;
  readonly stats: Array<{ value: string;
  readonly label: string }>;
  readonly numeralScale?: number;
}

export const proof: CitizenDef = {
  kind: "proof",
  name: "Stats",
  category: "Sections",
  variants: ["rows"],
  propSpecs: proofSpecs,
  defaults: () => ({ heading: "The practice", stats: [{ value: "8,145", label: "people follow the work" }, { value: "73", label: "reels published" }] }),
  render: (p, v) => {
    if (v !== undefined && v !== "rows") throw new WebnetesError(`citizen "proof": unknown variant "${v}" (known: "rows")`);
    // the single boundary cast: the registry stores CitizenProps; the citizen's own
    // shape is ProofProps (see the interface above) — defaults() guarantees it at registration
    const d = p as unknown as ProofProps;
    const rows = (d.stats ?? []).map((s) =>
      `    <p class="proof-row"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></p>`).join("\n");
    return spine("proof", `.nn-proof {
  & .proof-row {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
    margin: 0;
    & strong { font-weight: 400; font-size: clamp(1.9rem, 3.6vw, ${d.numeralScale ?? 2.6}rem); line-height: 1; min-width: 3.2ch; }
    & span { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  }
  /* a real :has: hover any row and the chapter marker takes the accent */
  &:has(.proof-row:hover) .band-title::after { background: var(--accent, currentColor); flex-basis: 72px; }
  @media (max-width: ${MEDIA_TIERS.xs}px) { & .proof-row { gap: 10px; } }
}`)
+ `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n${rows}\n${foot("proof")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing — this markup is not this citizen's render`);
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const stats = [...html.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)]
      .map((m) => ({ value: unesc(m[1] ?? ""), label: unesc(m[2] ?? "") }));
    return { heading, stats };
  },
};

