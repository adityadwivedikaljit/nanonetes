// shared/webnetes/catalog/citizens/cta.ts — the call-to-action band — one
// invitation, one button. The band a long page ends on before the footer.

import { esc, unesc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";

const specs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The line the band leads with — a short, direct invitation." },
  { name: "note", tier: "recommended", type: "text", label: "Supporting line", description: "One sentence under the title — the reassurance that lowers the ask." },
  { name: "cta", tier: "recommended", type: "text", label: "Button label", description: "The words on the button — an action, not a noun." },
  { name: "href", tier: "advanced", type: "url", label: "Button link", description: "Where the button goes — usually the contact section's anchor." },
];
export interface CtaProps {
  readonly heading: string;
  readonly note: string;
  readonly cta: string;
  readonly href: string;
}

export const cta: CitizenDef = {
  kind: "cta",
  name: "Call to Action",
  category: "Sections",
  variants: ["banner"],
  propSpecs: specs,
  defaults: () => ({ heading: "The first step is a conversation.", note: "No commitment, no cost — just a few minutes to see if this is right for you.", cta: "Start with a call", href: "#contact" }),
  render: (p, v) => {
    if (v !== undefined && v !== "banner") throw new WebnetesError(`citizen "cta": unknown variant "${v}" (known: "banner")`);
    const d = p as unknown as CtaProps;
    return spine("cta", `.nn-cta {
  margin: 22px 0 0;
  border-top: 1px solid var(--line, rgba(0,0,0,.12));
  border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
  padding: 34px 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: flex-start;
  & .cta-note { margin: 0; max-width: 52ch; }
}`)
      + `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <div class="cta nn-cta">\n      <p class="cta-note">${esc(d.note)}</p>\n      <a class="btn primary" href="${esc(d.href || "#contact")}">${esc(d.cta)}</a>\n    </div>\n${foot("cta")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "cta" extract: the <h2 class="band-title"> anchor is missing — this markup is not this citizen's render`);
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const note = unesc(html.match(/<p class="cta-note">([^<]*)<\/p>/)?.[1] ?? "");
    const href = html.match(/<a class="btn primary" href="([^"]*)"/)?.[1] ?? "";
    const cta = unesc(html.match(/<a class="btn primary" href="[^"]*">([^<]*)<\/a>/)?.[1] ?? "");
    return { heading, note, cta, href: unesc(href) };
  },
};
