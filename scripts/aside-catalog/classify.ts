/**
 * The classifier — niche → domain. Total (every niche lands somewhere),
 * deterministic, and explainable (it names the keyword that fired).
 */
import { DOMAINS } from "./registry.ts";
import type { Lead } from "./types.ts";

export interface Verdict {
  domain: string;
  keyword: string;
}

export function classify(niche: string): Verdict {
  const n = niche.toLowerCase();
  let best: Verdict | null = null;
  for (const d of DOMAINS) {
    for (const k of d.keywords) {
      // longest keyword wins: "interior designer" beats "designer"
      if (n.includes(k) && (!best || k.length > best.keyword.length)) {
        best = { domain: d.id, keyword: k };
      }
    }
  }
  // the total law: an unclassified niche still gets a home, explainably
  return best ?? { domain: "atelier", keyword: "niche" };
}

export function classifyAll(leads: Lead[]): Verdict[] {
  return leads.map((l) => classify(l.niche));
}
