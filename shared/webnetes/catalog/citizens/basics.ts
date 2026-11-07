// shared/webnetes/catalog/citizens/basics.ts — the standalone basics: Text,
// Button, Box. The shelf's one-element grammar (the census #48's last item):
// a paragraph that is just a paragraph, a button that is just a button, a
// box that is just a box — the DESIGN group dresses them, nothing else.
import { esc, unesc, spine, foot, mdLinks, unmdLinks } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";

// ---------- Text ----------
const TAGS = ["p", "h2", "h3", "h4"] as const;

const textSpecs: PropSpec[] = [
  { name: "text", tier: "recommended", type: "longtext", label: "Text", description: "The paragraph itself — [label](https://url) makes a link, the DESIGN group sets its type." },
  { name: "tag", tier: "advanced", type: "enum", label: "Tag", options: [...TAGS], description: "Which element carries it — p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)." },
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
    const m = html.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);
    if (!m) throw new WebnetesError(`citizen "text" extract: the class="nn-text" anchor is missing — this markup is not this citizen's render`);
    return { text: unesc(unmdLinks(m[2] ?? "")), tag: (TAGS as readonly string[]).includes(m[1] ?? "") ? m[1] : "p" };
  },
};

// ---------- Button ----------
const buttonSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The words on the button." },
  { name: "href", tier: "recommended", type: "text", label: "Points to", description: "Where it opens — an anchor (#section) or a path (/page)." },
];

const button: CitizenDef = {
  kind: "button",
  name: "Button",
  category: "Basics",
  variants: ["cta"],
  propSpecs: buttonSpecs,
  defaults: () => ({ label: "Say hello", href: "#contact" }),
  render: (p, v) => {
    if (v !== undefined && v !== "cta") throw new WebnetesError(`citizen "button": unknown variant "${v}" (known: "cta")`);
    const d = p as unknown as { label: string; href: string };
    return spine("button", `& .btn { display: inline-block; margin: 0; }
`)
      + `\n  <div class="nn-button"><a class="btn" href="${esc(d.href)}">${esc(d.label)}</a></div>\n${foot("button")}`;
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
