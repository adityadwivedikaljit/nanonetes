// shared/webnetes/catalog/citizens/feed.ts — the harvest band — reels and
// quotes from the real feed. The layouts are VARIANTS (grid | masonry |
// carousel — the PKG-020 path renders them as real thumbnail cards in the
// Mirror's Layout section and the Shelf), and the playback toggles are
// carousel-only enums: the byte law keeps them dormant in the other layouts'
// bytes, so a toggle that changes nothing writes nothing.

import { esc, unesc, grp, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { MEDIA_TIERS } from "../../tiers.ts";

const LAYOUTS = ["grid", "masonry", "carousel"] as const;
type Layout = (typeof LAYOUTS)[number];

const feedSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The gallery's title, set above the reel grid." },
  { name: "reels", tier: "recommended", type: "longtext", label: "Reel paths", description: "Reel paths from your media folder, one per line — each video shows 4:5 inside the grid." },
  { name: "quotes", tier: "recommended", type: "longtext", label: "Quotes", description: "Captions worth keeping — each shows its text, the like count, and the month posted." },
  { name: "columns", tier: "advanced", type: "number", label: "Grid columns", range: [1, 3], description: "How many reels share a row — one stacked column up to three abreast; in the carousel, how many show per view." },
  { name: "autoplay", tier: "advanced", type: "enum", label: "Autoplay", options: ["off", "on"], whenVariant: "carousel", description: "Carousel only — the strip drifts a reel at a time until the visitor hovers or focuses it." },
  { name: "arrows", tier: "advanced", type: "enum", label: "Arrows", options: ["off", "on"], whenVariant: "carousel", description: "Carousel only — prev and next arrows ride the strip; without script it still scrolls by wheel or touch." },
];

export interface FeedProps {
  readonly heading: string;
  readonly reels?: string[];
  readonly reelLabels?: string[];
  readonly quotes?: Array<{ text: string;
  readonly likes: number;
  readonly when: string }>;
  readonly columns?: number;
  readonly autoplay?: string;
  readonly arrows?: string;
}

// the shared video + quote dressing — one grammar across the three layouts
const VIDEO_CSS = `  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }`;
const QUOTE_CSS = `  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }`;

export const feed: CitizenDef = {
  kind: "feed",
  name: "Gallery",
  category: "Media",
  variants: [...LAYOUTS],
  propSpecs: feedSpecs,
  defaults: () => ({ heading: "From the feed", reels: [], quotes: [{ text: "A caption worth reading, from the real feed.", likes: 12, when: "Jul 2026" }], autoplay: "off", arrows: "off" }),
  render: (p, v) => {
    const layout = (v ?? "grid") as Layout;
    if (!LAYOUTS.includes(layout)) {
      throw new WebnetesError(`citizen "feed": unknown layout "${v}" (known: ${LAYOUTS.join(", ")})`);
    }
    // the single boundary cast: the registry stores CitizenProps; the citizen's
    // own shape is FeedProps (see the interface above) — defaults() guarantees it
    const d = p as unknown as FeedProps;
    const cols = Math.min(Math.max(d.columns ?? 2, 1), 3);
    const on = (x: unknown) => String(x ?? "off") === "on";
    const play = on(d.autoplay), arrows = on(d.arrows);
    const vids = (d.reels ?? []).map((src, i) =>
      `        <figure class="reel">\n          <video controls muted playsinline preload="metadata" aria-label="${esc(d.reelLabels?.[i] || `Reel ${i + 1}`)}">\n            <source src="${esc(src)}" type="video/mp4">\n          </video>\n        </figure>`).join("\n");
    const qs = (d.quotes ?? []).map((q) =>
      `      <figure class="reel-quote">\n        <blockquote><p>${esc(q.text)}</p></blockquote>\n        <figcaption>&#9825; ${grp(q.likes)} &middot; ${esc(q.when)}</figcaption>\n      </figure>`).join("\n");

    // NO-EMPTY-BAND law: a reel container with no reels is a titled hole a
    // visitor sees — "From the feed" over an empty grid. When there are no
    // reels, the container (and the carousel's arrows/script that would point
    // at nothing) is never emitted; the quotes, if any, still stand. This is
    // byte-stable: a re-render of the extracted model (reels: []) omits it too.
    const reelsBlock = vids ? `  <div class="reel-grid">\n${vids}\n  </div>\n` : "";

    // the layout body: one shared column variable (--nn-feed-cols) consumed
    // by the layout's own rule — the single extraction point for the count
    let layoutCss = "";
    let body = "";
    if (layout === "grid") {
      layoutCss = `  & .reel-grid {
    --nn-feed-cols: ${cols};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${MEDIA_TIERS.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`;
      body = `  <h2 class="band-title">${esc(d.heading)}</h2>\n${reelsBlock}${qs}`;
    } else if (layout === "masonry") {
      layoutCss = `  & .reel-grid {
    --nn-feed-cols: ${cols};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`;
      body = `  <h2 class="band-title">${esc(d.heading)}</h2>\n${reelsBlock}${qs}`;
    } else {
      // the arrow dressing is toggle-scoped: no arrows control, no arrow rules
      // — "car-arrow" appears in the bytes iff the toggle is on (the extract
      // reads the toggle from the bytes, so the dressing must obey the same law)
      const arrowCss = arrows
        ? `  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`
        : "";
      layoutCss = `  & .car { position: relative; }
  & .car-strip {
    --nn-feed-cols: ${cols};
    display: flex;
    gap: 18px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    padding-bottom: 4px;
    @container (max-width: 559px) { & .reel { flex-basis: 86%; } }
  }
  & .car-strip .reel { flex: 0 0 calc((100% - (var(--nn-feed-cols) - 1) * 18px) / var(--nn-feed-cols)); scroll-snap-align: start; margin: 0; }
${arrowCss}  & .reel { margin: 0; }`;
      const arrowHtml = arrows && vids
        ? `  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">‹</button>\n  <button class="car-arrow car-next" type="button" aria-label="Next reels">›</button>\n`
        : "";
      // the enhancement script rides INSIDE the section and finds its own band
      // by closest() — no ids, so two galleries never fight over one control
      let script = "";
      if (vids && (arrows || play)) {
        const parts = [];
        if (arrows) {
          parts.push(
            `document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});`,
          );
        }
        if (play) {
          parts.push(
            `setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);`,
          );
        }
        script = `  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${parts.join("")}})();</script>\n`;
      }
      const carBlock = vids
        ? `  <div class="car${play ? " car-play" : ""}">\n  <div class="car-strip">\n${vids}\n  </div>\n${arrowHtml}</div>\n`
        : "";
      body = `  <h2 class="band-title">${esc(d.heading)}</h2>\n${carBlock}${qs}`;
      return spine("feed", `.nn-feed {\n${layoutCss}\n${VIDEO_CSS}\n${QUOTE_CSS}\n}`)
        + `\n${body}\n${script}${foot("feed")}`;
    }
    return spine("feed", `.nn-feed {\n${layoutCss}\n${VIDEO_CSS}\n${QUOTE_CSS}\n}`)
      + `\n${body}\n${foot("feed")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing — this markup is not this citizen's render`);
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const reels = [...html.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map((m) => m[1] ?? "");
    // the labels anchor on the VIDEO tag — an arrow button's aria-label is
    // not a reel label (issue #7's round trip caught the loose regex)
    const reelLabels = [...html.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map((m) => unesc(m[1] ?? ""));
    const quotes = [...html.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)]
      .map((m) => ({ text: unesc((m[1] ?? "").replace(/<br\s*\/?>/g, "\n")), likes: Number((m[2] ?? "0").replace(/,/g, "")), when: (m[3] ?? "").trim() }));
    // the layout's own column variable is the one extraction point; the
    // playback toggles read from the carousel bytes they themselves emit —
    // in grid/masonry bytes they are dormant, and extract honestly reports off
    const columns = Number(html.match(/--nn-feed-cols:\s*(\d+)/)?.[1] ?? 2);
    const autoplay = html.includes("car-play") ? "on" : "off";
    const arrows = html.includes("car-arrow") ? "on" : "off";
    return { heading, reels, reelLabels, quotes, columns, autoplay, arrows };
  },
};
