// shared/webnetes/catalog/citizens/basics.ts — the standalone basics: Text,
// Button, Box. The shelf's one-element grammar (the census #48's last item):
// a paragraph that is just a paragraph, a button that is just a button, a
// box that is just a box — the DESIGN group dresses them, nothing else.
import { esc, unesc, spine, foot, mdLinks, unmdLinks } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";

// ---------- Text ----------
// Wix Studio supports six heading levels (H1-H6 — note: the page's single-h1
// law reserves h1 for pages without a hero, while h2-h6 + p work everywhere)
// plus Title / Paragraph style presets.
const TAGS = ["p", "h1", "h2", "h3", "h4", "h5", "h6"] as const;

const textSpecs: PropSpec[] = [
  { name: "text", tier: "recommended", type: "longtext", label: "Text", description: "The text itself — [label](https://url) makes a link, the DESIGN group sets its type." },
  { name: "tag", tier: "recommended", type: "enum", label: "Tag", options: [...TAGS], description: "Which HTML element carries it — H1–H6 headings or p paragraph." },
];

const text: CitizenDef = {
  kind: "text",
  name: "Text",
  category: "Basics",
  variants: ["block"],
  propSpecs: textSpecs,
  defaults: () => ({ text: "Write here — one honest paragraph.", tag: "p" }),
  render: (p, v) => {
    if (v !== undefined && v !== "block") throw new WebnetesError(`citizen "text": unknown variant "${v}" (known: "block")`);
    const d = p as unknown as { text: string; tag: string };
    const tag = (TAGS as readonly string[]).includes(d.tag) ? d.tag : "p";
    return spine("text", `& .nn-text-body { margin: 0; }
`)
      + `\n  <div class="nn-text"><${tag} class="nn-text-body">${mdLinks(esc(d.text))}</${tag}></div>\n${foot("text")}`;
  },
  extract: (html) => {
    const m = html.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h[1-6])[^>]*>([\s\S]*?)<\/\1><\/div>/);
    if (!m) throw new WebnetesError(`citizen "text" extract: the class="nn-text" anchor is missing — this markup is not this citizen's render`);
    return { text: unesc(unmdLinks(m[2] ?? "")), tag: (TAGS as readonly string[]).includes(m[1] ?? "") ? m[1] : "p" };
  },
};

// ---------- Button ----------
// Wix Studio Button presets (Screenshot #2: Text & Icon Buttons — solid, ghost,
// double-border, pill-arrow, soft-pill, circle-icon, outline-bold)
const BUTTON_VARIANTS = ["cta", "ghost", "outline", "pill-arrow", "soft", "framed"] as const;

const buttonSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The words on the button." },
  { name: "href", tier: "recommended", type: "text", label: "Points to", description: "Where it opens — an anchor (#section) or a path (/page)." },
];

const button: CitizenDef = {
  kind: "button",
  name: "Button",
  category: "Basics",
  variants: [...BUTTON_VARIANTS],
  propSpecs: buttonSpecs,
  defaults: () => ({ label: "Say hello", href: "#contact" }),
  render: (p, v) => {
    const variant = v ?? "cta";
    if (!(BUTTON_VARIANTS as readonly string[]).includes(variant)) {
      throw new WebnetesError(`citizen "button": unknown variant "${v}" (known: ${BUTTON_VARIANTS.join(", ")})`);
    }
    const d = p as unknown as { label: string; href: string };
    const vCss = variant === "ghost"
      ? `& .btn { background: transparent; color: inherit; border: 0; padding: 6px 2px; border-bottom: 1.5px solid currentColor; border-radius: 0; }`
      : variant === "outline"
      ? `& .btn { background: transparent; color: var(--accent, #116dff); border: 2px solid var(--accent, #116dff); border-radius: 0; padding: 10px 24px; font-weight: 600; }`
      : variant === "pill-arrow"
      ? `& .btn { background: #3b6e52; color: #fff; border-radius: 999px; padding: 10px 24px; letter-spacing: .12em; text-transform: uppercase; } & .btn::after { content: " →"; }`
      : variant === "soft"
      ? `& .btn { background: rgba(17,109,255,.12); color: var(--accent, #116dff); border-radius: 999px; padding: 10px 26px; border: 0; }`
      : variant === "framed"
      ? `& .btn { background: #14345c; color: #fff; border: 1px solid #14345c; outline: 1px solid rgba(255,255,255,.65); outline-offset: -4px; padding: 10px 26px; letter-spacing: .14em; text-transform: uppercase; }`
      : `& .btn { display: inline-block; margin: 0; }`;
    return spine("button", `& .btn { display: inline-block; margin: 0; text-decoration: none; }
  ${vCss}
`)
      + `\n  <div class="nn-button nn-btn-${variant}"><a class="btn" href="${esc(d.href)}">${esc(d.label)}</a></div>\n${foot("button")}`;
  },
  extract: (html) => {
    const m = html.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);
    if (!m) throw new WebnetesError(`citizen "button" extract: the class="nn-button" anchor is missing — this markup is not this citizen's render`);
    return { href: unesc(m[1] ?? ""), label: unesc(m[2] ?? "") };
  },
};

// ---------- Box ----------
const box: CitizenDef = {
  kind: "box",
  name: "Box",
  category: "Basics",
  variants: ["area"],
  propSpecs: [],
  defaults: () => ({}),
  render: (_p, v) => {
    if (v !== undefined && v !== "area") throw new WebnetesError(`citizen "box": unknown variant "${v}" (known: "area")`);
    return spine("box", `& { min-height: 120px; }
`)
      + foot("box");
  },
  extract: (html) => {
    if (!/<section[^>]*class="[^"]*\bnn-box\b/.test(html)) throw new WebnetesError(`citizen "box" extract: the class="nn-box" anchor is missing — this markup is not this citizen's render`);
    return {};
  },
};

export { text, button, box };
