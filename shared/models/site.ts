// shared/models/site.ts — the practitioner roster.
// Source of truth: roster/sites.json + its schema in context.md §21.C.

import { siteSlug, type SiteSlug } from "../ids.ts";
import { ParseError, reqArray, reqObj, reqString, optString, isObj } from "../parse.ts";

export const SITE_TIERS = ["curated", "demo", "standard"] as const;
export type SiteTier = (typeof SITE_TIERS)[number];

export interface PractitionerSite {
  readonly slug: SiteSlug;
  /** Subdomain label: <sub>.nanonetes.com. */
  readonly sub: string;
  readonly name: string;
  readonly tagline: string;
  readonly specialty: string;
  /** Newer roster entries omit tier — that absence MEANS "standard". */
  readonly tier: SiteTier;
}

export function siteFromRaw(x: unknown): PractitionerSite {
  const o = reqObj(x, "site");
  const tier = optString(o, "tier");
  if (tier !== undefined && !(SITE_TIERS as readonly string[]).includes(tier)) {
    throw new ParseError(`tier: expected one of ${SITE_TIERS.join(" | ")}, got ${JSON.stringify(tier)}`);
  }
  return {
    slug: siteSlug(reqString(o, "slug")),
    sub: reqString(o, "sub", { pattern: /^[a-z0-9-]{1,63}$/ }),
    name: reqString(o, "name"),
    tagline: reqString(o, "tagline"),
    specialty: reqString(o, "specialty"),
    tier: (tier ?? "standard") as SiteTier,
  };
}

export interface RosterFile {
  readonly apex: string;
  readonly therapists: readonly PractitionerSite[];
}

/** Parse the whole roster file. */
export function rosterFromRaw(x: unknown): RosterFile {
  const o = reqObj(x, "roster");
  const apex = reqString(o, "apex");
  const therapists = reqArray(o, "therapists").map(siteFromRaw);
  return { apex, therapists };
}

/** Guard used by callers that need to branch on the display block. */
export function hasDisplayBlock(x: RosterFile & { display?: unknown }): boolean {
  return isObj((x as { display?: unknown }).display);
}
