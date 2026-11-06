// shared/webnetes/encoding.ts — the engine's shared kernel (S of SOLID):
// entity encode/decode, the template's href idiom, and the loud error type.
// Pure strings in, pure strings out; no document knowledge lives here.

/** Decode the HTML entities the generator writes; encode on the way back. */
export const decode = (s: string): string =>
  s.replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
export const encode = (s: string): string =>
  s.replaceAll("&", "&amp;").replaceAll("'", "&#x27;").replaceAll('"', "&quot;");

/** ISSUE-48: the links-in-text convention — "[label](https://url)" in a
 * long-text prop becomes an anchor on render, and an anchor in extracted
 * markup becomes the convention text. One source of truth: the components
 * (hero) and the catalog (story, contact) both live under this module. */
export const mdLinks = (escaped: string): string =>
  escaped.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g, '<a href="$2" rel="noopener">$1</a>');

/** the reverse: an anchor in extracted markup becomes the convention text. */
export const unmdLinks = (html: string): string =>
  html.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, "[$2]($1)");

/** The aside templates encode ONLY spaces in the WhatsApp greeting. */
export const minimalHrefEncode = (s: string): string => s.replaceAll(" ", "%20");

export { WebnetesError, fail } from "./errors.ts";

/** URL-spaced name for the WhatsApp prefilled greeting (template idiom). */
export const waGreeting = (name: string): string =>
  "Namaste%20" + encodeURIComponent(name).replaceAll("%20", "%20") +
  "%20%E2%80%94%20I%20found%20your%20page%20and%20would%20like%20to%20book%20a%20time.";
