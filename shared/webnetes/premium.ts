// shared/webnetes/premium.ts — premium re-identification (S of SOLID):
// re-derive the premium footer strip at clone time (the derivation law:
// one fact, one home). Absent strip = untouched (unlifted templates).

import { encode } from "./encoding.ts";
import type { WebnetesStorefront } from "../models/webnetes.ts";

export function reidentifyPremium(html: string, content: WebnetesStorefront): string {
  let out = html;
  if (out.includes('class="foot-strip"')) {
    out = out.replace(/<div class="foot-brand">[\s\S]*?<\/div>/, `<div class="foot-brand"><span class="foot-mark">${encode(content.identity.mark)}</span>${encode(content.identity.name)}</div>`);
    if (out.includes("foot-city")) {
      out = out.replace(/<span class="mono foot-city">[^<]*<\/span>/, `<span class="mono foot-city">${encode(content.identity.city)}</span>`);
    }
    const igRoute = content.channel.routes.find((r) => r.kind === "instagram");
    if (igRoute) {
      const handle = igRoute.value.replace(/^@/, "");
      out = out.replace(/<a href="https:\/\/instagram\.com\/[^"]*"[^>]*>@[^<]*<\/a>/, `<a href="https://instagram.com/${handle}" target="_blank" rel="noopener">@${handle}</a>`);
    }
  }
  return out;
}
