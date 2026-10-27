// shared/webnetes.ts — THE ENGINE FACADE (browser-safe, zero fs).
//
// Single-responsibility split (S of SOLID, 2026-10-26): the engine's five
// jobs now live in single-purpose modules —
//   webnetes/encoding.ts   the shared kernel (entities, href idiom, errors)
//   webnetes/grammar.ts    the field grammar (anchored, exactly-once)
//   webnetes/gallery.ts    the gallery subsystem (W4)
//   webnetes/storefront.ts the storefront read/write (the round-trip law)
//   webnetes/premium.ts    premium re-identification (the derivation law)
//   webnetes/adapters.ts   family + universal adapter dispatch
// — and THIS file is the public facade every consumer imports (CLI,
// control plane, dashboard/CRM editors, tests). The surface is pinned by
// the facade-parity test (scripts/webnetes.test.ts); import the modules
// directly only from inside the engine family.
//
// The model lives in shared/models/webnetes.ts — the business's language
// (identity/channel/pitch/story); the modules above are the HTML mechanics.

export {
  decode,
  encode,
  minimalHrefEncode,
  waGreeting,
} from "./webnetes/encoding.ts";
export { WebnetesError, fail } from "./webnetes/errors.ts";
export {
  type Field,
  IDENTITY_FIELDS,
  matchOnce,
  type SectionSpan,
  extractSections,
} from "./webnetes/grammar.ts";
export {
  extractGallery,
  galleryHtml,
  applyGallery,
} from "./webnetes/gallery.ts";
export {
  derive,
  extractStorefront,
  applyStorefront,
  shippedNavbarVariant,
  shippedHeroVariant,
} from "./webnetes/storefront.ts";
export { reidentifyPremium } from "./webnetes/premium.ts";
export { buildCloneContent, type CloneOpts } from "./webnetes/clone.ts";
export {
  type AdapterScope,
  type WebnetesAdapter,
  discoverAdapter,
  discoverAdapterWith,
} from "./webnetes/adapters.ts";
export {
  type WebnetesRouteKind,
  type WebnetesStorefront,
  webnetesStorefrontFromRaw,
} from "./models/webnetes.ts";
