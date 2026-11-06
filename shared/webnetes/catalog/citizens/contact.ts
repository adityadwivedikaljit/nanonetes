// shared/webnetes/catalog/citizens/contact.ts — the quiet form — the booking contact band

import { esc, unesc, spine, foot, mdLinks, unmdLinks } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";


const contactSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The band's title above the booking form." },
  { name: "note", tier: "recommended", type: "longtext", label: "Intro note", description: "The one-line promise under the title — what writing in earns the visitor." },
  { name: "cta", tier: "recommended", type: "text", label: "Button text", description: "The submit button's text — the words the visitor presses to send the form." },
  { name: "whatsapp", tier: "recommended", type: "text", label: "WhatsApp digits", description: "The number the WhatsApp link dials — digits only." },
  { name: "fieldStyle", tier: "advanced", type: "enum", label: "Field style", options: ["boxed", "underline"], law: "laws-over-taste", description: "How the fields draw — a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear." },
];
export interface ContactProps {
  readonly heading: string;
  readonly note: string;
  readonly cta: string;
  readonly whatsapp: string;
  readonly fieldStyle?: string;
}

export const contact: CitizenDef = {
  kind: "contact",
  name: "Contact Form",
  category: "Forms",
  variants: ["form"],
  propSpecs: contactSpecs,
  defaults: () => ({ heading: "Say hello", note: "Write two lines — the reply comes the same day.", cta: "Say hello", whatsapp: "919876543210" }),
  render: (p, v) => {
    if (v !== undefined && v !== "form") throw new WebnetesError(`citizen "contact": unknown variant "${v}" (known: "form")`);
    // the single boundary cast: the registry stores CitizenProps; the citizen's own
    // shape is ContactProps (see the interface above) — defaults() guarantees it at registration
    const d = p as unknown as ContactProps;
    return spine("contact", `.nn-contact {
  & .book-form {
    display: grid;
    gap: 16px;
    max-width: 520px;
    margin-top: 24px;
    & .form-label { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); transition: color .2s; }
    & .form-field { width: 100%; margin-top: 6px; font: inherit; color: inherit; background: transparent; transition: border-color .25s; }
    /* both variants live in the sheet, the ELEMENT carries the choice — a
       per-instance style must never fight another instance's block */
    & .form-field.is-boxed { border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
    & .form-field.is-underline { border: none; border-bottom: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 0; padding: 10px 2px; }
    & .form-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 1px 0 var(--accent, currentColor); }
    /* a real :has: the label above the focused field takes the accent */
    & .form-label:has(+ .form-field:focus) { color: var(--accent, currentColor); }
    & .form-submit { justify-self: start; margin-top: 4px; padding: 12px 28px; font: inherit; font-size: 15px; color: var(--paper, #fff); background: var(--accent, #333); border: 1px solid var(--accent, currentColor); border-radius: 100px; cursor: pointer; }
  }
  & .book-alt { color: var(--soft, rgba(0,0,0,.55)); font-size: .95rem; }
}`)
+ `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <p>${mdLinks(esc(d.note))}</p>\n    <form class="book-form" novalidate>\n      <label class="form-label" for="nn-contact-name">Your name</label>\n      <input class="form-field ${d.fieldStyle === "underline" ? "is-underline" : "is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>\n      <label class="form-label" for="nn-contact-need">What do you need</label>\n      <input class="form-field ${d.fieldStyle === "underline" ? "is-underline" : "is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>\n      <output class="form-error" id="nn-contact-error" role="alert"></output>\n      <button class="form-submit" type="submit">${esc(d.cta)}</button>\n    </form>\n    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${esc(d.whatsapp)}">WhatsApp us</a>.</p>\n${foot("contact")}`;
  },
  extract: (html) => {
    if (!html.includes('class="book-form"')) throw new WebnetesError(`citizen "contact" extract: the class="book-form" anchor is missing — this markup is not this citizen's render`);
    return ({
    heading: unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? ""),
    note: unesc(unmdLinks(html.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1] ?? "")),
    cta: unesc(html.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1] ?? ""),
    whatsapp: html.match(/https:\/\/wa\.me\/(\d+)/)?.[1] ?? "",
    fieldStyle: html.match(/class="form-field is-(\w+)"/)?.[1] === "underline" ? "underline" : undefined,
  });
  },
};

