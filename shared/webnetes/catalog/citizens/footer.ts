// shared/webnetes/catalog/citizens/footer.ts — the closing rule — the footer band

import { esc, unesc, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";


const footerSpecs: PropSpec[] = [
  { name: "mark", tier: "recommended", type: "text", label: "Footer mark" },
  { name: "phone", tier: "recommended", type: "text", label: "Phone" },
  { name: "igHandle", tier: "advanced", type: "text", label: "Instagram handle" },
];
export interface FooterProps {
  readonly mark: string;
  readonly phone: string;
  readonly igHandle?: string;
}

export const footer: CitizenDef = {
  kind: "footer",
  name: "Footer",
  category: "Footer",
  variants: ["closing"],
  propSpecs: footerSpecs,
  defaults: () => ({ mark: "The Studio · The City", phone: "+91 98765 43210", igHandle: "thestudio" }),
  render: (p, v) => {
    if (v !== undefined && v !== "closing") throw new WebnetesError(`citizen "footer": unknown variant "${v}" (known: "closing")`);
    // the single boundary cast: the registry stores CitizenProps; the citizen's own
    // shape is FooterProps (see the interface above) — defaults() guarantees it at registration
    const d = p as unknown as FooterProps;
    const digits = d.phone.replace(/\D/g, "");
    const ig = d.igHandle ? ` &middot; <a class="foot-ig" href="https://www.instagram.com/${esc(d.igHandle)}/">@${esc(d.igHandle)}</a>` : "";
    return `<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${esc(d.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${digits}">${esc(d.phone)}</a>${ig}</p>
</footer>`;
  },
  extract: (html) => {
    if (!html.includes('class="foot-mark"')) throw new WebnetesError(`citizen "footer" extract: the class="foot-mark" anchor is missing — this markup is not this citizen's render`);
    return ({
    mark: unesc(html.match(/class="foot-mark">([^<]*)<\/p>/)?.[1] ?? ""),
    phone: unesc(html.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1] ?? ""),
    igHandle: html.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1] ?? "",
  });
  },
};

