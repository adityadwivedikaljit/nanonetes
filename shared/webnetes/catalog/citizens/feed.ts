// shared/webnetes/catalog/citizens/feed.ts — the harvest band — reels and quotes from the real feed

import { esc, unesc, grp, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { MEDIA_TIERS } from "../../tiers.ts";


const feedSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The gallery's title, set above the reel grid." },
  { name: "reels", tier: "recommended", type: "longtext", label: "Reel paths", description: "Reel paths from your media folder, one per line — each video shows 4:5 inside the grid." },
  { name: "quotes", tier: "recommended", type: "longtext", label: "Quotes", description: "Captions worth keeping — each shows its text, the like count, and the month posted." },
  { name: "columns", tier: "advanced", type: "number", label: "Grid columns", range: [1, 3], description: "How many columns the reel grid splits into — one stacked column up to three abreast." },
];
export interface FeedProps {
  readonly heading: string;
  readonly reels?: string[];
  readonly reelLabels?: string[];
  readonly quotes?: Array<{ text: string;
  readonly likes: number;
  readonly when: string }>;
  readonly columns?: number;
}

export const feed: CitizenDef = {
  kind: "feed",
  name: "Gallery",
  category: "Media",
  variants: ["grid"],
  propSpecs: feedSpecs,
  defaults: () => ({ heading: "From the feed", reels: [], quotes: [{ text: "A caption worth reading, from the real feed.", likes: 12, when: "Jul 2026" }] }),
  render: (p, v) => {
    if (v !== undefined && v !== "grid") throw new WebnetesError(`citizen "feed": unknown variant "${v}" (known: "grid")`);
    // the single boundary cast: the registry stores CitizenProps; the citizen's own
    // shape is FeedProps (see the interface above) — defaults() guarantees it at registration
    const d = p as unknown as FeedProps;
    const vids = (d.reels ?? []).map((src, i) =>
      `        <figure class="reel">\n          <video controls muted playsinline preload="metadata" aria-label="${esc(d.reelLabels?.[i] || `Reel ${i + 1}`)}">\n            <source src="${esc(src)}" type="video/mp4">\n          </video>\n        </figure>`).join("\n");
    const qs = (d.quotes ?? []).map((q) =>
      `      <figure class="reel-quote">\n        <blockquote><p>${esc(q.text)}</p></blockquote>\n        <figcaption>&#9825; ${grp(q.likes)} &middot; ${esc(q.when)}</figcaption>\n      </figure>`).join("\n");
    return spine("feed", `.nn-feed {
  & .reel-grid {
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(${Math.min(Math.max(d.columns ?? 2, 1), 3)}, 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${MEDIA_TIERS.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }
  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }
  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }
}`)
+ `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n  <div class="reel-grid">\n${vids}\n  </div>\n${qs}\n${foot("feed")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing — this markup is not this citizen's render`);
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const reels = [...html.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map((m) => m[1] ?? "");
    const reelLabels = [...html.matchAll(/aria-label="([^"]*)">/g)].map((m) => unesc(m[1] ?? ""));
    const quotes = [...html.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)]
      .map((m) => ({ text: unesc((m[1] ?? "").replace(/<br\s*\/?>/g, "\n")), likes: Number((m[2] ?? "0").replace(/,/g, "")), when: (m[3] ?? "").trim() }));
    return { heading, reels, reelLabels, quotes };
  },
};

