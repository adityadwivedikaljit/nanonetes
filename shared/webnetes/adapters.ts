// shared/webnetes/adapters.ts — adapter dispatch (S of SOLID).
//
// Adapters — the 47 asides are 12+ hand-designed template families. An
// adapter CLAIMS a site (fast structural probe), extracts its content, and
// applies content back under the round-trip law. Sites no adapter claims are
// bespoke designs: reported, never force-parsed (the Vidya lesson — a
// universal parser over heterogeneous art drowns in special cases).

import { applyStorefront, extractStorefront } from "./storefront.ts";
import { universalAdapter } from "./universal-adapter.ts";
import type { WebnetesStorefront } from "../models/webnetes.ts";

/**
 * What an adapter's apply can HONOR, carried by the type (L of SOLID): a
 * "structural" adapter renders every storefront field it extracts; a "text"
 * adapter renders the words only (title name, h1, description, story lines).
 * A change outside the adapter's scope is a NAMED FAILURE, never a silent
 * drop — one interface, one behavioral contract, substitutability kept.
 */
export type AdapterScope = "structural" | "text";

export interface WebnetesAdapter {
  readonly family: string;
  readonly scope: AdapterScope;
  claims(html: string): boolean;
  extract(html: string, slug: string): WebnetesStorefront;
  apply(html: string, content: WebnetesStorefront, slug: string): string;
}

const anushkaAdapter: WebnetesAdapter = {
  family: "anushka",
  scope: "structural",
  claims: (html) => html.includes('class="brand-mark"') && html.includes('class="kicker"') && html.includes('<section class="band"'),
  extract: (html, slug) => extractStorefront(html, slug),
  apply: (html, content, slug) => applyStorefront(html, content, slug),
};

// Adapter registry (O of SOLID): families and the universal fallback are
// STRUCTURALLY separate — the fallback can never shadow a family regardless
// of registration order, because discovery tries families first by
// construction, not by array position. NEW template families register in
// FAMILY_ADAPTERS; the round-trip test gates every one across its sites.
const FAMILY_ADAPTERS: WebnetesAdapter[] = [anushkaAdapter];

// the universal fallback is a SUBSYSTEM of its own — universal-adapter.ts;
// registered here as the always-claims tail of the dispatch (O of SOLID:
// families and fallback are structurally separate).
export function discoverAdapterWith(
  families: readonly WebnetesAdapter[],
  fallback: WebnetesAdapter | null,
  html: string,
): WebnetesAdapter | null {
  for (const a of families) if (a.claims(html)) return a;
  return fallback?.claims(html) ? fallback : null;
}

export function discoverAdapter(html: string): WebnetesAdapter | null {
  return discoverAdapterWith(FAMILY_ADAPTERS, universalAdapter, html);
}
