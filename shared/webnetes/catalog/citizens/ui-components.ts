// shared/webnetes/catalog/citizens/ui-components.ts — the UI Components
// family: the atomic interactive elements an author composes into their own
// forms (the Wix Studio element group). One grammar, six citizens: the label
// rides above, the field below, the DESIGN group dresses both. v1 collects
// nothing (no backend) — the author composes; a Submit pairs when they need
// one.
import { esc, unesc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";

const labelField = (kind: string): PropSpec[] => [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: `The ${kind}'s label, above the field.` },
  { name: "placeholder", tier: "recommended", type: "text", label: "Placeholder", description: "The hint inside the empty field." },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "The small line under the field." },
];

const uiSpine = (kind: string, extra: string) => spine("ui-" + kind, extra);

const css = `& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`;

// ---------- Text Input ----------
const inputSpecs: PropSpec[] = [
  ...labelField("input"),
  { name: "required", tier: "advanced", type: "enum", label: "Required", options: ["off", "on"], description: "Marks the field required — the browser enforces it when a Submit pairs." },
];

// the anchor-slice helpers: the extracts cut between STABLE ANCHORS instead
// of one giant regex — the class attributes reorder (the style injection
// reorders the root tag), so every pattern that assumes an attribute order
// rots. The anchors below survive any attribute order.
const uiSlice = (html: string, kind: string): string => {
  const anchor = html.indexOf('class="nn-' + kind + '"');
  // LSP drift law: a missing anchor means foreign markup — return "" so the
  // caller's `if (!block) throw` fires. (Without this, indexOf("<div", -1)
  // starts at 0 and the slice became the WHOLE document — the guard never
  // fired and 14 ui-* citizens extracted foreign markup silently.)
  if (anchor === -1) return "";
  const open = html.indexOf("<div", anchor);
  // the depth walk: the wrapper's own closing </div> — the help div nests
  // inside, and the first close is its, not the wrapper's
  let depth = 0, i = open;
  while (i < html.length) {
    const openAt = html.indexOf("<div", i);
    const closeAt = html.indexOf("</div>", i);
    if (closeAt === -1) break;
    if (openAt !== -1 && openAt < closeAt) { depth++; i = openAt + 4; continue; }
    depth--;
    i = closeAt + 6;
    if (depth === 0) return html.slice(open, closeAt + 6);
  }
  return html.slice(open);
};
const uiLabel = (block: string): string =>
  unesc((block.match(/<label[^>]*>([\s\S]*?)<\/label>/) ?? ["", ""])[1] ?? "");
const uiHelp = (block: string): string =>
  unesc((block.match(/<div class="ui-help">([\s\S]*?)<\/div>/) ?? ["", ""])[1] ?? "");

const textInput: CitizenDef = {
  kind: "ui-input",
  name: "Text Input",
  category: "UI Components",
  variants: ["field"],
  propSpecs: inputSpecs,
  defaults: () => ({ label: "Your name", placeholder: "Type here…", help: "", required: "off" }),
  render: (p, v) => {
    if (v !== undefined && v !== "field") throw new WebnetesError(`citizen "ui-input": unknown variant "${v}" (known: "field")`);
    const d = p as unknown as { label: string; placeholder: string; help: string; required: string };
    return uiSpine("input", css)
      + `\n  <div class="nn-ui-input">\n    <label class="ui-label">${esc(d.label)}</label>\n    <input class="ui-field" type="text" placeholder="${esc(d.placeholder)}"${d.required === "on" ? " required" : ""}>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-input")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-input");
    if (!block) throw new WebnetesError(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing — this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      required: /\srequired[\s>]/.test(block) ? "on" : "off",
      help: uiHelp(block),
    };
  },
};

// ---------- Dropdown ----------
const dropdownSpecs: PropSpec[] = [
  ...labelField("dropdown"),
  { name: "options", tier: "recommended", type: "list", label: "Options", item: { name: "option", tier: "recommended", type: "text", label: "Option", description: "One choice in the dropdown." }, description: "The choices, in order." },
];

const dropdown: CitizenDef = {
  kind: "ui-dropdown",
  name: "Dropdown",
  category: "UI Components",
  variants: ["select"],
  propSpecs: dropdownSpecs,
  defaults: () => ({ label: "What do you need", placeholder: "Choose one…", help: "", options: ["Option one", "Option two", "Option three"] }),
  render: (p, v) => {
    if (v !== undefined && v !== "select") throw new WebnetesError(`citizen "ui-dropdown": unknown variant "${v}" (known: "select")`);
    const d = p as unknown as { label: string; placeholder: string; help: string; options: string[] };
    const opts = (d.options ?? []).map((o) => `      <option>${esc(o)}</option>`).join("\n");
    return uiSpine("dropdown", css)
      + `\n  <div class="nn-ui-dropdown">\n    <label class="ui-label">${esc(d.label)}</label>\n    <select class="ui-field">\n      <option disabled selected>${esc(d.placeholder)}</option>\n${opts}\n    </select>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-dropdown")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-dropdown");
    if (!block) throw new WebnetesError(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing — this markup is not this citizen's render`);
    const options = [...block.matchAll(/<option>([\s\S]*?)<\/option>/g)].map((x) => unesc(x[1] ?? ""));
    return { label: uiLabel(block), placeholder: unesc((block.match(/<option disabled selected>([\s\S]*?)<\/option>/) ?? ["", ""])[1] ?? ""), options, help: uiHelp(block) };
  },
};

// ---------- Slider ----------
const sliderSpecs: PropSpec[] = [
  ...labelField("slider"),
  { name: "min", tier: "recommended", type: "number", label: "Min", range: [0, 1000], description: "The lowest value the slider reaches." },
  { name: "max", tier: "recommended", type: "number", label: "Max", range: [1, 1000], description: "The highest value the slider reaches." },
  { name: "value", tier: "recommended", type: "number", label: "Start at", range: [0, 1000], description: "The value the handle starts at." },
];

const slider: CitizenDef = {
  kind: "ui-slider",
  name: "Slider",
  category: "UI Components",
  variants: ["range"],
  propSpecs: sliderSpecs,
  defaults: () => ({ label: "Budget", placeholder: "", help: "", min: 0, max: 100, value: 40 }),
  render: (p, v) => {
    if (v !== undefined && v !== "range") throw new WebnetesError(`citizen "ui-slider": unknown variant "${v}" (known: "range")`);
    const d = p as unknown as { label: string; help: string; min: number; max: number; value: number };
    return uiSpine("slider", css)
      + `\n  <div class="nn-ui-slider">\n    <label class="ui-label">${esc(d.label)}</label>\n    <input class="ui-field" type="range" min="${d.min ?? 0}" max="${d.max ?? 100}" value="${d.value ?? 0}">\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-slider")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-slider");
    if (!block) throw new WebnetesError(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing — this markup is not this citizen's render`);
    const num = (k: string) => Number((block.match(new RegExp(k + "=\"([\\d.-]+)\"")) ?? ["", "0"])[1] ?? 0);
    return { label: uiLabel(block), min: num("min"), max: num("max"), value: num("value"), help: uiHelp(block) };
  },
};

// ---------- Toggle ----------
// Wix Studio Switch presets (Screenshot #1: 8 visual switch designs —
// switch (blue pill), line-knob (thin black track + large knob), outline-purple,
// square-check (green square with checkmark), dark-pill, coral-pill, square-mono,
// line-ring (teal track + checkmark ring))
const TOGGLE_VARIANTS = ["switch", "line-knob", "outline-purple", "square-check", "dark-pill", "coral-pill", "square-mono", "line-ring"] as const;

const toggleSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The toggle's label, beside the switch." },
  { name: "on", tier: "recommended", type: "enum", label: "Starts", options: ["off", "on"], description: "Whether the switch starts on." },
];

const toggle: CitizenDef = {
  kind: "ui-toggle",
  name: "Switch",
  category: "UI Components",
  variants: [...TOGGLE_VARIANTS],
  propSpecs: toggleSpecs,
  defaults: () => ({ label: "Email me updates", on: "off" }),
  render: (p, v) => {
    const variant = v ?? "switch";
    if (!(TOGGLE_VARIANTS as readonly string[]).includes(variant)) {
      throw new WebnetesError(`citizen "ui-toggle": unknown variant "${v}" (known: ${TOGGLE_VARIANTS.join(", ")})`);
    }
    const d = p as unknown as { label: string; on: string };
    const on = d.on === "on";
    const vCss = variant === "line-knob"
      ? `& .ui-switch { height: 4px; background: #111; border-radius: 2px; margin: 10px 0; } & .ui-switch::after { top: -8px; left: 0; width: 20px; height: 20px; background: #111; } & .ui-switch:checked::after { left: 24px; }`
      : variant === "outline-purple"
      ? `& .ui-switch { background: transparent; border: 2px solid #8c7ae6; } & .ui-switch::after { top: 2px; left: 2px; width: 16px; height: 16px; background: #8c7ae6; } & .ui-switch:checked { background: rgba(140,122,230,.12); } & .ui-switch:checked::after { left: 22px; }`
      : variant === "square-check"
      ? `& .ui-switch { border-radius: 4px; border: 1.5px solid #2ecc71; background: #fff; } & .ui-switch:checked { background: #2ecc71; } & .ui-switch::after { border-radius: 2px; background: #2ecc71; } & .ui-switch:checked::after { background: #fff; }`
      : variant === "dark-pill"
      ? `& .ui-switch { background: #484b52; } & .ui-switch:checked { background: #232529; }`
      : variant === "coral-pill"
      ? `& .ui-switch { background: #fab1a0; } & .ui-switch:checked { background: #e17055; }`
      : variant === "square-mono"
      ? `& .ui-switch { border-radius: 4px; background: #f1f2f6; border: 1px solid #dfe4ea; } & .ui-switch::after { border-radius: 3px; background: #111; } & .ui-switch:checked { background: #dfe4ea; }`
      : variant === "line-ring"
      ? `& .ui-switch { height: 3px; background: #38ada9; margin: 10px 0; } & .ui-switch::after { top: -9px; left: 0; width: 20px; height: 20px; border: 2px solid #38ada9; background: #fff; box-sizing: border-box; } & .ui-switch:checked::after { left: 24px; background: #38ada9; }`
      : "";
    return uiSpine("toggle", css + `& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
  ${vCss}
`)
      + `\n  <div class="nn-ui-toggle">\n    <div class="ui-row">\n      <input class="ui-switch" type="checkbox"${on ? " checked" : ""}>\n      <label class="ui-label">${esc(d.label)}</label>\n    </div>\n  </div>\n${foot("ui-toggle")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-toggle");
    if (!block) throw new WebnetesError(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing — this markup is not this citizen's render`);
    return { label: uiLabel(block), on: /\schecked[\s>]/.test(block) ? "on" : "off" };
  },
};

// ---------- Checkbox ----------
const checkboxSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The checkbox's label, beside it." },
  { name: "checked", tier: "advanced", type: "enum", label: "Starts", options: ["off", "on"], description: "Whether it starts checked." },
];

const checkbox: CitizenDef = {
  kind: "ui-check",
  name: "Checkbox",
  category: "UI Components",
  variants: ["check"],
  propSpecs: checkboxSpecs,
  defaults: () => ({ label: "I agree to the terms", checked: "off" }),
  render: (p, v) => {
    if (v !== undefined && v !== "check") throw new WebnetesError(`citizen "ui-check": unknown variant "${v}" (known: "check")`);
    const d = p as unknown as { label: string; checked: string };
    return uiSpine("check", css)
      + `\n  <div class="nn-ui-check">\n    <div class="ui-row">\n      <input class="ui-field" type="checkbox"${d.checked === "on" ? " checked" : ""}>\n      <label class="ui-label">${esc(d.label)}</label>\n    </div>\n  </div>\n${foot("ui-check")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-check");
    if (!block) throw new WebnetesError(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing — this markup is not this citizen's render`);
    return { label: uiLabel(block), checked: /\schecked[\s>]/.test(block) ? "on" : "off" };
  },
};

// ---------- Rating ----------
const ratingSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The rating's label, above the stars." },
  { name: "max", tier: "recommended", type: "number", label: "Stars", range: [3, 10], description: "How many stars the rating shows." },
  { name: "value", tier: "advanced", type: "number", label: "Filled", range: [0, 10], description: "How many start filled." },
];

const rating: CitizenDef = {
  kind: "ui-rating",
  name: "Rating",
  category: "UI Components",
  variants: ["stars"],
  propSpecs: ratingSpecs,
  defaults: () => ({ label: "Rate the work", max: 5, value: 0 }),
  render: (p, v) => {
    if (v !== undefined && v !== "stars") throw new WebnetesError(`citizen "ui-rating": unknown variant "${v}" (known: "stars")`);
    const d = p as unknown as { label: string; max: number; value: number };
    const max = Math.max(3, Math.min(10, d.max ?? 5));
    const value = Math.max(0, Math.min(max, d.value ?? 0));
    let stars = "";
    for (let i = 1; i <= max; i++) stars += `<span class="ui-star${i <= value ? " filled" : ""}">★</span>`;
    return uiSpine("rating", css + `& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)
      + `\n  <div class="nn-ui-rating">\n    <label class="ui-label">${esc(d.label)}</label>\n    <div class="ui-stars">${stars}</div>\n  </div>\n${foot("ui-rating")}`;
  },
  extract: (html) => {
    if (html.indexOf('class="nn-ui-rating"') === -1) throw new WebnetesError(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing — this markup is not this citizen's render`);
    const labelStart = html.indexOf("<label", html.indexOf('class="nn-ui-rating"'));
    const label = unesc((html.slice(labelStart, html.indexOf("</label>", labelStart)).match(/>([\s\S]*)$/) ?? ["", ""])[1] ?? "");
    const starsStart = html.indexOf('class="ui-stars"', labelStart);
    const starBlock = html.slice(html.indexOf(">", starsStart) + 1, html.indexOf("</div>", starsStart));
    if (!starBlock) throw new WebnetesError(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing — this markup is not this citizen's render`);
    const max = (starBlock.match(/ui-star/g) ?? []).length;
    const value = (starBlock.match(/ui-star filled/g) ?? []).length;
    return { label, max, value };
  },
};

// ---------- Text Area ----------
const textareaSpecs: PropSpec[] = [
  ...labelField("text area"),
  { name: "rows", tier: "advanced", type: "number", label: "Rows", range: [2, 20], description: "How tall the field starts." },
];

const textArea: CitizenDef = {
  kind: "ui-textarea",
  name: "Text Area",
  category: "UI Components",
  variants: ["long"],
  propSpecs: textareaSpecs,
  defaults: () => ({ label: "Tell us more", placeholder: "A few lines…", help: "", rows: 5 }),
  render: (p, v) => {
    if (v !== undefined && v !== "long") throw new WebnetesError(`citizen "ui-textarea": unknown variant "${v}" (known: "long")`);
    const d = p as unknown as { label: string; placeholder: string; help: string; rows: number };
    const rows = Math.max(2, Math.min(20, d.rows ?? 5));
    return uiSpine("textarea", css)
      + `\n  <div class="nn-ui-textarea">\n    <label class="ui-label">${esc(d.label)}</label>\n    <textarea class="ui-field" rows="${rows}" placeholder="${esc(d.placeholder)}"></textarea>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-textarea")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-textarea");
    if (!block) throw new WebnetesError(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing — this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      rows: Number((block.match(/rows="(\d+)"/) ?? ["", "5"])[1] ?? 5),
      help: uiHelp(block),
    };
  },
};

// ---------- Number Input ----------
const numberSpecs: PropSpec[] = [
  ...labelField("number input"),
  { name: "min", tier: "recommended", type: "number", label: "Min", range: [-10000, 10000], description: "The lowest value accepted." },
  { name: "max", tier: "recommended", type: "number", label: "Max", range: [-10000, 10000], description: "The highest value accepted." },
  { name: "step", tier: "advanced", type: "number", label: "Step", range: [1, 1000], description: "How much one arrow-click moves." },
];

const numberInput: CitizenDef = {
  kind: "ui-number",
  name: "Number Input",
  category: "UI Components",
  variants: ["field"],
  propSpecs: numberSpecs,
  defaults: () => ({ label: "Guests", placeholder: "How many?", help: "", min: 1, max: 20, step: 1 }),
  render: (p, v) => {
    if (v !== undefined && v !== "field") throw new WebnetesError(`citizen "ui-number": unknown variant "${v}" (known: "field")`);
    const d = p as unknown as { label: string; placeholder: string; help: string; min: number; max: number; step: number };
    return uiSpine("number", css)
      + `\n  <div class="nn-ui-number">\n    <label class="ui-label">${esc(d.label)}</label>\n    <input class="ui-field" type="number" min="${d.min ?? 0}" max="${d.max ?? 100}" step="${d.step ?? 1}" placeholder="${esc(d.placeholder)}">\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-number")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-number");
    if (!block) throw new WebnetesError(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing — this markup is not this citizen's render`);
    const num = (k: string, dflt: number) => Number((block.match(new RegExp("\\s" + k + "=\"(-?[\\d.]+)\"")) ?? ["", String(dflt)])[1] ?? dflt);
    return {
      label: uiLabel(block),
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      min: num("min", 0), max: num("max", 100), step: num("step", 1),
      help: uiHelp(block),
    };
  },
};

// ---------- Radio Group ----------
const radioSpecs: PropSpec[] = [
  ...labelField("radio group"),
  { name: "options", tier: "recommended", type: "list", label: "Choices", item: { name: "option", tier: "recommended", type: "text", label: "Choice", description: "One choice in the group." }, description: "The choices, in order — one carries the check." },
  { name: "picked", tier: "advanced", type: "number", label: "Checked choice", range: [1, 30], description: "Which choice starts checked (1-based)." },
];

const radioGroup: CitizenDef = {
  kind: "ui-radio",
  name: "Radio Group",
  category: "UI Components",
  variants: ["one"],
  propSpecs: radioSpecs,
  defaults: () => ({ label: "The occasion", placeholder: "", help: "", options: ["Bridal", "Party", "Everyday"], picked: 1 }),
  render: (p, v) => {
    if (v !== undefined && v !== "one") throw new WebnetesError(`citizen "ui-radio": unknown variant "${v}" (known: "one")`);
    const d = p as unknown as { label: string; help: string; options: string[]; picked: number };
    const picked = Math.max(1, Math.min((d.options ?? []).length, d.picked ?? 1));
    const rows = (d.options ?? []).map((o, i) => `    <div class="ui-row">\n      <input class="ui-field" type="radio"${i + 1 === picked ? " checked" : ""}>\n      <label class="ui-label">${esc(o)}</label>\n    </div>`).join("\n");
    return uiSpine("radio", css)
      + `\n  <div class="nn-ui-radio">\n    <label class="ui-label">${esc(d.label)}</label>\n${rows}\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-radio")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-radio");
    if (!block) throw new WebnetesError(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing — this markup is not this citizen's render`);
    // the rows' labels are the choices; the group's own label leads them
    const labels = [...block.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map((x) => unesc(x[1] ?? ""));
    const picked = ([...block.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex((m) => m[1]) + 1) || 1;
    return {
      label: labels[0] ?? "",
      options: labels.slice(1),
      picked,
      help: uiHelp(block),
    };
  },
};

// ---------- Date ----------
const dateSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The date's label, above the field." },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "The small line under the field." },
];

const dateInput: CitizenDef = {
  kind: "ui-date",
  name: "Date",
  category: "UI Components",
  variants: ["day"],
  propSpecs: dateSpecs,
  defaults: () => ({ label: "The date", help: "" }),
  render: (p, v) => {
    if (v !== undefined && v !== "day") throw new WebnetesError(`citizen "ui-date": unknown variant "${v}" (known: "day")`);
    const d = p as unknown as { label: string; help: string };
    return uiSpine("date", css)
      + `\n  <div class="nn-ui-date">\n    <label class="ui-label">${esc(d.label)}</label>\n    <input class="ui-field" type="date">\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-date")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-date");
    if (!block) throw new WebnetesError(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing — this markup is not this citizen's render`);
    if (!/type="date"/.test(block)) throw new WebnetesError(`citizen "ui-date" extract: the date field is missing from the anchor slice`);
    return { label: uiLabel(block), help: uiHelp(block) };
  },
};

// ---------- File Upload ----------
const fileSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The upload's label, above the picker." },
  { name: "accept", tier: "advanced", type: "text", label: "Accept", description: 'The file types the picker allows — e.g. .pdf,.jpg' },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "The small line under the picker." },
];

const fileUpload: CitizenDef = {
  kind: "ui-file",
  name: "File Upload",
  category: "UI Components",
  variants: ["pick"],
  propSpecs: fileSpecs,
  defaults: () => ({ label: "Send a reference", accept: "", help: "" }),
  render: (p, v) => {
    if (v !== undefined && v !== "pick") throw new WebnetesError(`citizen "ui-file": unknown variant "${v}" (known: "pick")`);
    const d = p as unknown as { label: string; accept: string; help: string };
    const accept = (d.accept ?? "").trim();
    return uiSpine("file", css + `& .ui-filefield { padding: 8px 10px; }
`)
      + `\n  <div class="nn-ui-file">\n    <label class="ui-label">${esc(d.label)}</label>\n    <input class="ui-field ui-filefield" type="file"${accept ? ` accept="${esc(accept)}"` : ""}>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-file")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-file");
    if (!block) throw new WebnetesError(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing — this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      accept: unesc((block.match(/accept="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      help: uiHelp(block),
    };
  },
};

// ---------- Search ----------
const searchSpecs: PropSpec[] = [
  ...labelField("search field"),
];

const searchInput: CitizenDef = {
  kind: "ui-search",
  name: "Search",
  category: "UI Components",
  variants: ["field"],
  propSpecs: searchSpecs,
  defaults: () => ({ label: "Search the site", placeholder: "What are you looking for…", help: "" }),
  render: (p, v) => {
    if (v !== undefined && v !== "field") throw new WebnetesError(`citizen "ui-search": unknown variant "${v}" (known: "field")`);
    const d = p as unknown as { label: string; placeholder: string; help: string };
    return uiSpine("search", css)
      + `\n  <div class="nn-ui-search">\n    <label class="ui-label">${esc(d.label)}</label>\n    <input class="ui-field" type="search" placeholder="${esc(d.placeholder)}">\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-search")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-search");
    if (!block) throw new WebnetesError(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing — this markup is not this citizen's render`);
    if (!/type="search"/.test(block)) throw new WebnetesError(`citizen "ui-search" extract: the search field is missing from the anchor slice`);
    return {
      label: uiLabel(block),
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      help: uiHelp(block),
    };
  },
};

// ---------- Checkbox Group ----------
const checksSpecs: PropSpec[] = [
  ...labelField("checkbox group"),
  { name: "options", tier: "recommended", type: "list", label: "Choices", item: { name: "option", tier: "recommended", type: "text", label: "Choice", description: "One choice in the group." }, description: "The choices, in order — any number carry checks." },
  { name: "checked", tier: "advanced", type: "text", label: "Checked choices", description: 'Which choices start checked, comma-separated positions — e.g. "1,3" (1-based).' },
];

const checksGroup: CitizenDef = {
  kind: "ui-checks",
  name: "Checkbox Group",
  category: "UI Components",
  variants: ["many"],
  propSpecs: checksSpecs,
  defaults: () => ({ label: "The services", placeholder: "", help: "", options: ["Bridal", "Party", "Everyday"], checked: "1" }),
  render: (p, v) => {
    if (v !== undefined && v !== "many") throw new WebnetesError(`citizen "ui-checks": unknown variant "${v}" (known: "many")`);
    const d = p as unknown as { label: string; help: string; options: string[]; checked: string };
    const picked = new Set((d.checked ?? "").split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => Number.isFinite(n) && n >= 1));
    const rows = (d.options ?? []).map((o, i) => `    <div class="ui-row">\n      <input class="ui-field" type="checkbox"${picked.has(i + 1) ? " checked" : ""}>\n      <label class="ui-label">${esc(o)}</label>\n    </div>`).join("\n");
    return uiSpine("checks", css)
      + `\n  <div class="nn-ui-checks">\n    <label class="ui-label">${esc(d.label)}</label>\n${rows}\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-checks")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-checks");
    if (!block) throw new WebnetesError(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing — this markup is not this citizen's render`);
    const labels = [...block.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map((x) => unesc(x[1] ?? ""));
    const picked = [...block.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)]
      .map((m, i) => (m[1] ? i + 1 : 0)).filter(Boolean);
    return {
      label: labels[0] ?? "",
      options: labels.slice(1),
      checked: picked.join(","),
      help: uiHelp(block),
    };
  },
};

// ---------- Time ----------
const timeSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The time's label, above the field." },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "The small line under the field." },
];

const timeInput: CitizenDef = {
  kind: "ui-time",
  name: "Time",
  category: "UI Components",
  variants: ["hour"],
  propSpecs: timeSpecs,
  defaults: () => ({ label: "The time", help: "" }),
  render: (p, v) => {
    if (v !== undefined && v !== "hour") throw new WebnetesError(`citizen "ui-time": unknown variant "${v}" (known: "hour")`);
    const d = p as unknown as { label: string; help: string };
    return uiSpine("time", css)
      + `\n  <div class="nn-ui-time">\n    <label class="ui-label">${esc(d.label)}</label>\n    <input class="ui-field" type="time">\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-time")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-time");
    if (!block) throw new WebnetesError(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing — this markup is not this citizen's render`);
    if (!/type="time"/.test(block)) throw new WebnetesError(`citizen "ui-time" extract: the time field is missing from the anchor slice`);
    return { label: uiLabel(block), help: uiHelp(block) };
  },
};

// ---------- Multi-Select ----------
const multiSpecs: PropSpec[] = [
  ...labelField("multi-select"),
  { name: "options", tier: "recommended", type: "list", label: "Choices", item: { name: "option", tier: "recommended", type: "text", label: "Choice", description: "One choice in the list." }, description: "The choices, in order — the visitor picks any number." },
  { name: "size", tier: "advanced", type: "number", label: "Rows shown", range: [2, 12], description: "How many choices the list shows at once." },
];

const multiSelect: CitizenDef = {
  kind: "ui-multi",
  name: "Multi-Select",
  category: "UI Components",
  variants: ["list"],
  propSpecs: multiSpecs,
  defaults: () => ({ label: "The days", placeholder: "", help: "", options: ["Monday", "Wednesday", "Friday"], size: 3 }),
  render: (p, v) => {
    if (v !== undefined && v !== "list") throw new WebnetesError(`citizen "ui-multi": unknown variant "${v}" (known: "list")`);
    const d = p as unknown as { label: string; help: string; options: string[]; size: number };
    const size = Math.max(2, Math.min(12, d.size ?? 3));
    const opts = (d.options ?? []).map((o) => `      <option>${esc(o)}</option>`).join("\n");
    return uiSpine("multi", css + `& select.ui-field[multiple] { padding: 6px; }
`)
      + `\n  <div class="nn-ui-multi">\n    <label class="ui-label">${esc(d.label)}</label>\n    <select class="ui-field" multiple size="${size}">\n${opts}\n    </select>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-multi")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-multi");
    if (!block) throw new WebnetesError(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing — this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      options: [...block.matchAll(/<option>([\s\S]*?)<\/option>/g)].map((x) => unesc(x[1] ?? "")),
      size: Number((block.match(/size="(\d+)"/) ?? ["", "3"])[1] ?? 3),
      help: uiHelp(block),
    };
  },
};

// ---------- Tags ----------
const tagsSpecs: PropSpec[] = [
  ...labelField("tags field"),
  { name: "tags", tier: "recommended", type: "list", label: "Tags", item: { name: "tag", tier: "recommended", type: "text", label: "Tag", description: "One tag chip." }, description: "The chips, in order." },
];

const tagsInput: CitizenDef = {
  kind: "ui-tags",
  name: "Tags",
  category: "UI Components",
  variants: ["chips"],
  propSpecs: tagsSpecs,
  defaults: () => ({ label: "The interests", placeholder: "", help: "", tags: ["Henna", "Bridal", "Minimal"] }),
  render: (p, v) => {
    if (v !== undefined && v !== "chips") throw new WebnetesError(`citizen "ui-tags": unknown variant "${v}" (known: "chips")`);
    const d = p as unknown as { label: string; help: string; tags: string[] };
    const chips = (d.tags ?? []).map((t) => `<span class="ui-tag">${esc(t)}</span>`).join("");
    return uiSpine("tags", css + `& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`)
      + `\n  <div class="nn-ui-tags">\n    <label class="ui-label">${esc(d.label)}</label>\n    <div class="ui-tags">${chips}</div>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-tags")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-tags");
    if (!block) throw new WebnetesError(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing — this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      tags: [...block.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map((x) => unesc(x[1] ?? "")),
      help: uiHelp(block),
    };
  },
};

// ---------- Captcha ----------
const captchaSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Line", description: "The line beside the bot-check box." },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "The small line under the box." },
];

const captcha: CitizenDef = {
  kind: "ui-captcha",
  name: "Captcha",
  category: "UI Components",
  variants: ["bot"],
  propSpecs: captchaSpecs,
  defaults: () => ({ label: "I'm not a robot", help: "" }),
  render: (p, v) => {
    if (v !== undefined && v !== "bot") throw new WebnetesError(`citizen "ui-captcha": unknown variant "${v}" (known: "bot")`);
    const d = p as unknown as { label: string; help: string };
    return uiSpine("captcha", css + `& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
`)
      + `\n  <div class="nn-ui-captcha">\n    <div class="ui-captcha">\n      <div class="ui-row">\n        <input class="ui-field" type="checkbox">\n        <label class="ui-label">${esc(d.label)}</label>\n      </div>\n    </div>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-captcha")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-captcha");
    if (!block) throw new WebnetesError(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing — this markup is not this citizen's render`);
    if (!/type="checkbox"/.test(block)) throw new WebnetesError(`citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice`);
    const labels = [...block.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map((x) => unesc(x[1] ?? ""));
    return { label: labels[0] ?? "", help: uiHelp(block) };
  },
};

// ---------- Autocomplete ----------
const completeSpecs: PropSpec[] = [
  ...labelField("autocomplete"),
  { name: "suggestions", tier: "recommended", type: "list", label: "Suggestions", item: { name: "suggestion", tier: "recommended", type: "text", label: "Suggestion", description: "One suggestion as the visitor types." }, description: "The suggestions the field offers." },
];

const autoComplete: CitizenDef = {
  kind: "ui-complete",
  name: "Autocomplete",
  category: "UI Components",
  variants: ["suggest"],
  propSpecs: completeSpecs,
  defaults: () => ({ label: "The city", placeholder: "Start typing…", help: "", suggestions: ["Mumbai", "Delhi", "Bengaluru"] }),
  render: (p, v) => {
    if (v !== undefined && v !== "suggest") throw new WebnetesError(`citizen "ui-complete": unknown variant "${v}" (known: "suggest")`);
    const d = p as unknown as { label: string; placeholder: string; help: string; suggestions: string[] };
    const opts = (d.suggestions ?? []).map((s) => `      <option value="${esc(s)}"></option>`).join("\n");
    return uiSpine("complete", css)
      + `\n  <div class="nn-ui-complete">\n    <label class="ui-label">${esc(d.label)}</label>\n    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${esc(d.placeholder)}">\n    <datalist id="nn-dl-ui-complete">\n${opts}\n    </datalist>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-complete")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-complete");
    if (!block) throw new WebnetesError(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing — this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      suggestions: [...block.matchAll(/<option value="([^"]*)"><\/option>/g)].map((x) => unesc(x[1] ?? "")),
      help: uiHelp(block),
    };
  },
};

// ---------- Signature Input (Wix Studio Input → Signature Input) ----------
const SIGNATURE_VARIANTS = ["pad", "teal"] as const;
const signatureSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The signature field's label above the signing box." },
  { name: "clearLabel", tier: "advanced", type: "text", label: "Clear text", description: "The Clear link text below the signature box." },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "Optional helper note below the signature pad." },
];

const signatureInput: CitizenDef = {
  kind: "ui-signature",
  name: "Signature Input",
  category: "UI Components",
  variants: [...SIGNATURE_VARIANTS],
  propSpecs: signatureSpecs,
  defaults: () => ({ label: "Your Signature", clearLabel: "Clear", help: "" }),
  render: (p, v) => {
    const variant = v ?? "pad";
    if (!(SIGNATURE_VARIANTS as readonly string[]).includes(variant)) {
      throw new WebnetesError(`citizen "ui-signature": unknown variant "${v}" (known: ${SIGNATURE_VARIANTS.join(", ")})`);
    }
    const d = p as unknown as { label: string; clearLabel: string; help: string };
    const tealCss = variant === "teal"
      ? `& .ui-label { font-family: Georgia, serif; font-style: italic; font-weight: 700; color: #38ada9; text-transform: none; letter-spacing: 0; font-size: .92rem; } & .ui-sig-box { border-color: #38ada9; } & .ui-sig-line { background: rgba(56,173,169,.45); }`
      : "";
    return uiSpine("signature", css + `& .ui-sig-box { position: relative; border: 1.5px solid var(--line, rgba(0,0,0,.38)); border-radius: 4px; background: color-mix(in srgb, var(--paper, #fff) 85%, transparent); height: 96px; display: flex; align-items: flex-end; padding: 18px 24px; box-sizing: border-box; }
  & .ui-sig-canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: crosshair; touch-action: none; }
  & .ui-sig-line { width: 100%; height: 1px; background: var(--ink, rgba(0,0,0,.55)); pointer-events: none; }
  & .ui-sig-foot { display: flex; justify-content: flex-end; margin-top: 4px; }
  & .ui-sig-clear { border: 0; background: none; color: var(--soft, rgba(0,0,0,.5)); font-family: var(--label, system-ui, sans-serif); font-size: .76rem; cursor: pointer; padding: 2px 0; }
  ${tealCss}
`)
      + `\n  <div class="nn-ui-signature">\n    <label class="ui-label">${esc(d.label ?? "Your Signature")}</label>\n    <div class="ui-sig-box"><canvas class="ui-sig-canvas" width="400" height="96"></canvas><div class="ui-sig-line"></div></div>\n    <div class="ui-sig-foot"><button type="button" class="ui-sig-clear">${esc(d.clearLabel ?? "Clear")}</button></div>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-signature")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-signature");
    if (!block) throw new WebnetesError(`citizen "ui-signature" extract: the class="nn-ui-signature" anchor is missing — this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      clearLabel: unesc((block.match(/<button type="button" class="ui-sig-clear">([^<]*)<\/button>/) ?? ["", "Clear"])[1] ?? "Clear"),
      help: uiHelp(block),
    };
  },
};

// ---------- Address Input (Wix Studio Input → Address Input) ----------
const addressSpecs: PropSpec[] = [
  ...labelField("address input"),
];

const addressInput: CitizenDef = {
  kind: "ui-address",
  name: "Address Input",
  category: "UI Components",
  variants: ["address"],
  propSpecs: addressSpecs,
  defaults: () => ({ label: "Street address", placeholder: "Enter a location or street address…", help: "" }),
  render: (p, v) => {
    if (v !== undefined && v !== "address") throw new WebnetesError(`citizen "ui-address": unknown variant "${v}" (known: "address")`);
    const d = p as unknown as { label: string; placeholder: string; help: string };
    return uiSpine("address", css + `& .ui-addr-wrap { position: relative; } & .ui-addr-pin { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); opacity: .5; pointer-events: none; font-style: normal; } & .ui-addr-wrap .ui-field { padding-left: 32px; }
`)
      + `\n  <div class="nn-ui-address">\n    <label class="ui-label">${esc(d.label)}</label>\n    <div class="ui-addr-wrap"><i class="ui-addr-pin" aria-hidden="true">⌖</i><input class="ui-field" type="text" autocomplete="street-address" placeholder="${esc(d.placeholder)}"></div>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-address")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-address");
    if (!block) throw new WebnetesError(`citizen "ui-address" extract: the class="nn-ui-address" anchor is missing — this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      help: uiHelp(block),
    };
  },
};

// ---------- Rich Text Input (Wix Studio Input → Text → Rich Text) ----------
const richTextSpecs: PropSpec[] = [
  ...labelField("rich text input"),
];

const richTextInput: CitizenDef = {
  kind: "ui-richtext",
  name: "Rich Text",
  category: "UI Components",
  variants: ["editor"],
  propSpecs: richTextSpecs,
  defaults: () => ({ label: "Your story", placeholder: "Write formatted text…", help: "" }),
  render: (p, v) => {
    if (v !== undefined && v !== "editor") throw new WebnetesError(`citizen "ui-richtext": unknown variant "${v}" (known: "editor")`);
    const d = p as unknown as { label: string; placeholder: string; help: string };
    return uiSpine("richtext", css + `& .ui-rt-box { border: 1px solid var(--line, rgba(0,0,0,.22)); border-radius: 6px; overflow: hidden; background: color-mix(in srgb, var(--paper, #fff) 65%, transparent); }
  & .ui-rt-bar { display: flex; gap: 6px; padding: 6px 10px; border-bottom: 1px solid var(--line, rgba(0,0,0,.14)); font-family: var(--label, system-ui, sans-serif); font-size: .76rem; color: var(--soft, rgba(0,0,0,.65)); }
  & .ui-rt-bar span { padding: 2px 6px; border-radius: 4px; background: rgba(0,0,0,.04); }
  & .ui-rt-area { border: 0; border-radius: 0; background: transparent; min-height: 92px; }
`)
      + `\n  <div class="nn-ui-richtext">\n    <label class="ui-label">${esc(d.label)}</label>\n    <div class="ui-rt-box"><div class="ui-rt-bar" aria-hidden="true"><span><b>B</b></span><span><i>I</i></span><span><u>U</u></span><span>≡</span><span>🔗</span></div><textarea class="ui-field ui-rt-area" rows="4" placeholder="${esc(d.placeholder)}"></textarea></div>\n    ${d.help ? `<div class="ui-help">${esc(d.help)}</div>` : ""}\n  </div>\n${foot("ui-richtext")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-richtext");
    if (!block) throw new WebnetesError(`citizen "ui-richtext" extract: the class="nn-ui-richtext" anchor is missing — this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      help: uiHelp(block),
    };
  },
};

export { textInput, dropdown, slider, toggle, checkbox, rating, textArea, numberInput, radioGroup, dateInput, fileUpload, searchInput, checksGroup, timeInput, multiSelect, tagsInput, captcha, autoComplete, signatureInput, addressInput, richTextInput };
