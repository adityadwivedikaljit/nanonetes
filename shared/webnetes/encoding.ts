// shared/webnetes/encoding.ts — the engine's shared kernel (S of SOLID):
// entity encode/decode, the template's href idiom, and the loud error type.
// Pure strings in, pure strings out; no document knowledge lives here.

/** Decode the HTML entities the generator writes; encode on the way back. */
export const decode = (s: string): string =>
  s.replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
export const encode = (s: string): string =>
  s.replaceAll("&", "&amp;").replaceAll("'", "&#x27;").replaceAll('"', "&quot;");

/** The aside templates encode ONLY spaces in the WhatsApp greeting. */
export const minimalHrefEncode = (s: string): string => s.replaceAll(" ", "%20");

export class WebnetesError extends Error {}

export function fail(detail: string): never {
  throw new WebnetesError(detail);
}

/** URL-spaced name for the WhatsApp prefilled greeting (template idiom). */
export const waGreeting = (name: string): string =>
  "Namaste%20" + encodeURIComponent(name).replaceAll("%20", "%20") +
  "%20%E2%80%94%20I%20found%20your%20page%20and%20would%20like%20to%20book%20a%20time.";
