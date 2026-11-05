// shared/webnetes/catalog/citizens/hero.ts — the delegating Hero Section
// citizen: the five chromes through the proven definition, wearing the
// per-variant ornament scene (the graphics the pages were missing).

import type { CitizenDef } from "../types.ts";
import { heroDefinition } from "../../../components/hero.ts";
import { wrap } from "../proven.ts";

/** the ornament scenes — pure SVG, themable, the graphics the pages were missing */
const ORNAMENTS: Record<string, string> = {
  arch: `<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>`,
  sun: `<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>`,
  waves: `<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>`,
  grid: `<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>`,
};
const HERO_ORNAMENT_BY_VARIANT: Record<string, string> = {
  atelier: "arch", centered: "sun", split: "grid", editorial: "waves", ledger: "grid",
};

export const hero: CitizenDef = (() => {
  const c = wrap("hero", "Hero Section", "Sections", ["atelier", "centered", "split", "editorial", "ledger"], [
  { name: "headline", tier: "recommended", type: "text", label: "Headline", description: "The page's opening line — the largest words on the site, set as the h1." },
  { name: "actions", tier: "recommended", type: "list", label: "Buttons", item: { name: "action", tier: "recommended", type: "text", label: "Button", description: "One call-to-action - the label on the button and where it points." }, description: "The hero call-to-action buttons, in order." },
  { name: "lede", tier: "recommended", type: "longtext", label: "Lede", description: "The sentence under the headline — what you do, in one breath." },
  { name: "variant", tier: "recommended", type: "enum", label: "Chrome", options: ["atelier", "centered", "split", "editorial", "ledger"], description: "Which chrome dresses the hero — the layout and ornament the headline sits in." },
  { name: "veil", tier: "advanced", type: "enum", label: "Veil", options: ["on", "off"], description: "A soft accent glow layered behind the headline — 'off' keeps the background plain." },
], () => ({
  variant: "atelier",
  veil: false,
  kicker: "THE MAKING",
  headline: "Rooms that hold lives.",
  lede: "Measured, made, handed over.",
  credentials: "SINCE 2012",
  actions: [{ cls: "btn primary", href: "#contact", label: "Begin with a plan" }],
}), heroDefinition);
  const bareHero = c.render;
  c.render = (p, v) => {
    const html = bareHero(p, v);
    const variant = v ?? ((p as { variant?: string }).variant ?? "atelier");
    const orn = ORNAMENTS[HERO_ORNAMENT_BY_VARIANT[variant] ?? "arch"] ?? "";
    return html.replace(/(<section class="hero [^"]*">)/, `$1\n      <div class="hero-art">${orn}</div>`);
  };
  return c;
})();

