// shared/webnetes/catalog/citizens/story.ts — the chapters — the narrative bands

import { esc, unesc, mdLinks, unmdLinks, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";


const storySpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The section's title, drawn above the chapters with the marker beneath it." },
  { name: "chapters", tier: "recommended", type: "longtext", label: "Chapters", description: "The chapter bodies — each heading in small caps, its lines of prose beneath." },
  { name: "chapterMarker", tier: "advanced", type: "enum", label: "Chapter marker", options: ["tick", "none"], description: "The short accent tick under the title — 'none' hides it for a quieter section." },
];
export interface StoryProps {
  readonly heading: string;
  readonly chapters: Array<{ heading: string;
  readonly lines: string[] }>;
  readonly chapterMarker?: string;
}

export const story: CitizenDef = {
  kind: "story",
  name: "Text Section",
  category: "Sections",
  variants: ["chapters"],
  propSpecs: storySpecs,
  defaults: () => ({ heading: "How we work", chapters: [{ heading: "The making", lines: ["A measured survey first.", "Nothing is bought before the plan is agreed on paper."] }] }),
  render: (p, v) => {
    if (v !== undefined && v !== "chapters") throw new WebnetesError(`citizen "story": unknown variant "${v}" (known: "chapters")`);
    // the single boundary cast: the registry stores CitizenProps; the citizen's own
    // shape is StoryProps (see the interface above) — defaults() guarantees it at registration
    const d = p as unknown as StoryProps;
    const marker = d.chapterMarker === "none" ? "display:none" : `content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))`;
    const body = (d.chapters ?? []).map((c) =>
      `    <h3>${esc(c.heading)}</h3>\n${(c.lines ?? []).map((l) => `    <p>${mdLinks(esc(l))}</p>`).join("\n")}`).join("\n");
    return spine("story", `.nn-story {
  & .band-title {
    &::after { ${marker} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)
+ `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n${body}\n${foot("story")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "story" extract: the <h2 class="band-title"> anchor is missing — this markup is not this citizen's render`);
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    // ISSUE-48: a line may carry inline elements (the link convention's
    // anchors) — the p-body matches any content up to its closing tag
    const chapters = [...html.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map((m) => ({
      heading: unesc(m[1] ?? ""),
      lines: [...(m[2] ?? "").matchAll(/<p>([\s\S]*?)<\/p>/g)].map((x) => unesc(unmdLinks(x[1] ?? ""))),
    }));
    return { heading, chapters };
  },
};

