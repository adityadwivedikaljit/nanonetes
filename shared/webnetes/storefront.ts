// shared/webnetes/storefront.ts — THE STOREFRONT FACADE (S round 2): the
// read path (extract + derive + shipped variants) and the write path (the
// field-table apply) in one import surface. The round-trip law pairs them:
// apply(extract(html)) === html.
export { derive } from "./storefront/derive.ts";
export {
  extractStorefront,
  shippedNavbarVariant,
  shippedHeroVariant,
} from "./storefront/extract.ts";
export { APPLY_FIELDS, applyStorefront } from "./storefront/apply.ts";
