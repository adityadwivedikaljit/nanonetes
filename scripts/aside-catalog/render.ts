// aside-catalog/render.ts — THE FACADE (S of SOLID round 2): the renderer's
// four jobs live in single-purpose modules — text.ts (helpers), copy.ts (the
// copy engine), page.ts (stylesheet + assembly), notary.ts (html → props) —
// and this file re-exports the stable surface generate.ts and the battery use.
export { buildProps } from "./copy.ts";
export { renderSite } from "./page.ts";
export { extractSite } from "./notary.ts";
