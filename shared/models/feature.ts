// shared/models/feature.ts — the B6 feature-switchboard config.
// Source of truth: roster/features.json. Flag KEYS are the FeatureFlag enum
// (shared/enums.ts) — this parser is the raw file's door into the typed world.

import { type FeatureFlag, isFeatureFlag, FEATURE_FLAGS } from "../enums.ts";
import { siteSlug, type SiteSlug } from "../ids.ts";
import { ParseError, boolOf, reqObj, optString } from "../parse.ts";

export interface FeatureSetting {
  readonly enabled: boolean;
  /** The _doc explanation, when the file carries one. */
  readonly doc?: string | undefined;
}

export interface FeatureConfig {
  readonly features: ReadonlyMap<FeatureFlag, FeatureSetting>;
  /** Per-site overrides; a missing entry = global default applies. */
  readonly sites: ReadonlyMap<SiteSlug, ReadonlyMap<FeatureFlag, boolean>>;
}

export function featureConfigFromRaw(x: unknown): FeatureConfig {
  const o = reqObj(x, "features.json");
  const featuresRaw = reqObj(o["features"], "features");
  const features = new Map<FeatureFlag, FeatureSetting>();
  for (const [key, value] of Object.entries(featuresRaw)) {
    if (!isFeatureFlag(key)) {
      throw new ParseError(`features: unknown flag key ${JSON.stringify(key)}`);
    }
    const v = reqObj(value, `features.${key}`);
    features.set(key, {
      enabled: boolOf(v["enabled"], `features.${key}.enabled`),
      doc: optString(v, "_doc"),
    });
  }
  for (const expected of Object.values(FEATURE_FLAGS)) {
    if (!features.has(expected)) {
      throw new ParseError(`features: missing required flag ${JSON.stringify(expected)}`);
    }
  }

  const sites = new Map<SiteSlug, ReadonlyMap<FeatureFlag, boolean>>();
  const sitesRaw = o["sites"] === undefined ? {} : reqObj(o["sites"], "sites");
  for (const [slug, overridesRaw] of Object.entries(sitesRaw)) {
    const overrides = new Map<FeatureFlag, boolean>();
    for (const [key, value] of Object.entries(reqObj(overridesRaw, `sites.${slug}`))) {
      if (!isFeatureFlag(key)) {
        throw new ParseError(`sites.${slug}: unknown flag key ${JSON.stringify(key)}`);
      }
      overrides.set(key, boolOf(value, `sites.${slug}.${key}`));
    }
    sites.set(siteSlug(slug), overrides);
  }
  return { features, sites };
}
