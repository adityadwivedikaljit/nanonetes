// shared/webnetes/catalog/citizens/navbar.ts — the delegating Navigation
// citizen: the family's bytes + a standalone dress so thumbnails read.

import type { CitizenDef } from "../types.ts";
import { navbarDefinition } from "../../../components/navbar.ts";
import { wrap } from "../proven.ts";

const NAVBAR_STANDALONE = `<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`;

export const navbar: CitizenDef = (() => {
  const c = wrap("navbar", "Navigation", "Headers", ["site", "stack"], [
    { name: "name", tier: "recommended", type: "text", label: "Business name", description: "The business name the header opens every page with." },
    { name: "links", tier: "recommended", type: "list", label: "Nav items", item: { name: "link", tier: "recommended", type: "text", label: "Link", description: "One menu entry — the label shown in the nav and the anchor it opens." }, description: "The menu across the top, in order — each entry's label and the section it scrolls to." },
    { name: "craftUpper", tier: "advanced", type: "text", label: "Craft line (small caps)", description: "The small-caps craft line beside the name — the trade, in capitals." },
  ], () => ({
    brandHref: "#top",
    mark: "YM",
    name: "Your Business Name",
    craftUpper: "YOUR CRAFT LINE",
    navLabel: "Site",
    links: [{ label: "Story", href: "#story" }],
  }), navbarDefinition);
  const bare = c.render;
  c.render = (p, v) => NAVBAR_STANDALONE + bare(p, v);
  return c;
})();

