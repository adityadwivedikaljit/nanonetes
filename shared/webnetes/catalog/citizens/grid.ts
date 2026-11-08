// shared/webnetes/catalog/citizens/grid.ts — G6: the Grid citizen, the
// grid-native section. Wix Studio's signature: sections ARE CSS grids with
// explicit fr tracks, and the canvas ruler names the tracks of the selected
// section (`0.1fr | 1.9fr` across the top, `minmax(501px, Auto)` down the
// left edge). The tracks ride the citizen's own CSS — the ruler reads the
// MODEL's fr strings (the computed style only ever resolves to px).
import { esc, unesc, spine, foot, mdLinks, unmdLinks } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";

/** the track-token whitelist — the template lands inside a <style> block,
 * so the grammar is closed: fr / px / auto / minmax(px,auto) only.
 * Anything else falls back to 1fr (the guardrail, not the cage). */
const TRACK = /^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i;
/** split on top-level commas only — a minmax carries its own comma inside
 * the parens, and a naive split turns two row tracks into four garbage
 * tokens ("minmax(501px" | "Auto)" | …). */
const splitTracks = (raw: string): string[] => {
  const out: string[] = [];
  let depth = 0, cur = "";
  for (const ch of raw) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
};
const tracks = (raw: string | undefined, fallback: string): string[] => {
  const list = splitTracks(raw ?? "");
  const src = list.length ? list : splitTracks(fallback);
  // normalize: lowercase + no space inside minmax — the render joins with
  // spaces, so the token must never carry one (the extract splits on them)
  return src.map((t) => (TRACK.test(t) ? t.toLowerCase().replace(/\s*,\s*/g, ",") : "1fr"));
};

const gridSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The band's title above the grid." },
  { name: "cols", tier: "recommended", type: "text", label: "Column tracks", description: "The fr template, comma-separated — e.g. 1fr,9fr. The canvas ruler reads these off the selected section." },
  { name: "rows", tier: "recommended", type: "text", label: "Row tracks", description: "The row template, comma-separated — e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these." },
  { name: "cells", tier: "recommended", type: "list", label: "Cells", item: { name: "cell", tier: "recommended", type: "text", label: "Cell", description: "One cell — Title | The cell's text." }, description: "The cells flow into the tracks in order." },
  { name: "gap", tier: "advanced", type: "text", label: "Gap", description: "The gutter between tracks, px — e.g. 24px." },
];

const grid: CitizenDef = {
  kind: "grid",
  name: "Grid",
  category: "Sections",
  variants: ["tracks"],
  propSpecs: gridSpecs,
  defaults: () => ({
    heading: "Built on the grid",
    cols: "1fr,1fr",
    rows: "minmax(220px,Auto)",
    gap: "24px",
    cells: [
      { cell: "Measured first | Every track is named before a single pixel is placed." },
      { cell: "Honest reflow | The same tracks collapse to one column on a phone." },
    ],
  }),
  render: (p, v) => {
    if (v !== undefined && v !== "tracks") throw new WebnetesError(`citizen "grid": unknown variant "${v}" (known: "tracks")`);
    const d = p as unknown as { heading?: string; cols?: string; rows?: string; gap?: string; cells?: Array<Record<string, string>> };
    const colsT = tracks(d.cols, "1fr,1fr");
    const rowsT = tracks(d.rows, "minmax(220px,auto)");
    const gap = /^\d+px$/.test((d.gap ?? "").trim()) ? (d.gap ?? "").trim() : "24px";
    const cells = (d.cells ?? []).map((it) => {
      const raw = it?.cell ?? "";
      const i = raw.indexOf("|");
      const title = (i >= 0 ? raw.slice(0, i) : raw).trim();
      const text = i >= 0 ? raw.slice(i + 1).trim() : "";
      return `      <div class="nn-cell">\n        <div class="nn-cell-title">${esc(title)}</div>\n        <div class="nn-cell-text">${mdLinks(esc(text))}</div>\n      </div>`;
    }).join("\n");
    return spine("grid", `& .nn-grid-canvas { display: grid; grid-template-columns: ${colsT.join(" ")}; grid-template-rows: ${rowsT.join(" ")}; gap: ${gap}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`)
      + `\n  <h2 class="band-title">${esc(d.heading ?? "")}</h2>\n    <div class="nn-grid-canvas">\n${cells}\n    </div>\n${foot("grid")}`;
  },
  extract: (html) => {
    if (!html.includes("nn-grid-canvas")) throw new WebnetesError(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing — this markup is not this citizen's render`);
    const heading = unesc((html.match(/<h2 class="band-title">([^<]*)<\/h2>/) ?? ["", ""])[1] ?? "");
    // the tracks ride the citizen's own CSS, before the mobile override —
    // the FIRST declaration is the author's; the media query's is ours.
    // The split is depth-aware (a minmax carries a comma, the tokens are
    // space-separated at the top level only).
    const depthSplit = (s: string) => {
      const out: string[] = [];
      let depth = 0, cur = "";
      for (const ch of s) {
        if (ch === "(") depth++;
        else if (ch === ")") depth--;
        if (ch === " " && depth === 0) { out.push(cur); cur = ""; } else cur += ch;
      }
      out.push(cur);
      return out.map((x) => x.trim()).filter(Boolean);
    };
    const cols = depthSplit((html.match(/grid-template-columns:\s*([^;]+);/) ?? ["", ""])[1]?.trim() ?? "");
    const rows = depthSplit((html.match(/grid-template-rows:\s*([^;]+);/) ?? ["", ""])[1]?.trim() ?? "");
    const gap = (html.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/) ?? [])[1] ?? "24px";
    const cells = [...html.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)]
      .map((m) => ({ cell: [unesc(m[1] ?? ""), unmdLinks(unesc((m[2] ?? "").trim()))].filter(Boolean).join(" | ") }));
    return {
      heading,
      cols: cols.join(","),
      rows: rows.join(","),
      gap,
      cells,
    };
  },
};

export { grid };
