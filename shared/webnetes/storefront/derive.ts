// shared/webnetes/storefront/derive.ts — the derivation law (S round 2):
// presentation facts are COMPUTED from the business's decided facts, never
// stored. One fact, one home.

import { encode } from "../encoding.ts";
import type { WebnetesStorefront } from "../../models/webnetes.ts";

export function derive(c: WebnetesStorefront) {
  const encName = encode(c.identity.name);
  const encCraft = encode(c.identity.craft);
  const encCity = encode(c.identity.city);
  return {
    title: `${encName} — ${encCraft}, ${encCity}`,
    metaDescription: `${encName}, ${encCraft} in ${encCity}. Direct booking on WhatsApp.`,
    kicker: `${encCraft} · ${encCity}`,
    credentials: `${encCity} · ${encCraft}`,
    craftUpper: encCraft.toUpperCase(),
  };
}


