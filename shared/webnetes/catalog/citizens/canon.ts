import { canonDocument } from "../../canon-document.ts";
import { canonInstanceFromRaw } from "../../canon-instance.ts";
import { WebnetesError } from "../../errors.ts";
import { esc } from "../spine.ts";
import type { CitizenDef } from "../types.ts";
import { encodeSettings, readSettings } from "./settings.ts";

// The local store is an HTML file: the inert settings envelope is the editable
// source for extract(), the iframe is the visitor's self-contained document.
// Neither markup, CSS, behavior nor metadata is interpolated into a host script.
export const canon: CitizenDef = {
  kind: "canon", name: "Canon component", category: "Canon", variants: ["component"], propSpecs: [],
  defaults: () => ({ instance: { id: "custom", name: "Custom component", html: "<p>Custom component</p>", css: "", js: "", tokens: {} } }),
  render(props, variant = "component") {
    if (variant !== "component") throw new WebnetesError(`citizen "canon": unknown variant "${variant}"`);
    const instance = canonInstanceFromRaw(props.instance);
    return '<style>.nn-canon{container-type:inline-size;min-width:0}.nn-canon>iframe{display:block;width:100%;border:0}</style>\n' +
      `<section class="nn-canon" data-component="canon" data-nn-settings="${encodeSettings({ instance })}">` +
      `<iframe data-canon-frame sandbox="allow-scripts" referrerpolicy="no-referrer" title="${esc(instance.name)}" srcdoc="${esc(canonDocument(instance))}"></iframe></section>`;
  },
  extract(html) {
    return { instance: canonInstanceFromRaw(readSettings(html, "canon").instance) };
  },
};
