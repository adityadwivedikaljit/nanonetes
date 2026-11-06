// slug.ts — THE SLUG GRAMMAR, one source of truth. A slug names a site
// ("my-site") or one of its pages ("my-site~about"): lowercase letters and
// digits, dashes between words, at most one "~" separating the site from its
// page name. The grammar is mirrored INLINE in the browser files (save.js,
// state.js — plain-JS bundles that cannot import shared TS); keep the two
// grammars identical.
export const PAGE_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*(~[a-z0-9]+(-[a-z0-9]+)*)?$/;

/** the site a slug belongs to — media and IG live in the site's tree, never a page's */
export const siteOf = (slug: string): string => {
  const i = slug.indexOf("~");
  return i === -1 ? slug : slug.slice(0, i);
};
