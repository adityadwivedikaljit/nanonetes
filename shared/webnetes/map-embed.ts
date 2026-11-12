// shared/webnetes/map-embed.ts — the live-map door for the Map element.
//
// The manual (https://support.wix.com/en/article/wix-editor-adding-and-setting-up-google-maps)
// documents a Google map: "Show Street View control — Visitors can use Google
// Street View on your map", "Allow dragging — Visitors can click and drag your
// map", and zoom control. Wix renders that map with Wix's own Google key; this
// platform holds no Google key and its Offline Law (statute 6) admits no
// third-party subresource by default. So the live map is opt-in, and the author
// supplies the one thing only Google can issue: the embed address Google Maps
// itself prints on "Share → Embed a map → Copy HTML"
// (https://support.google.com/maps/answer/144361).
//
// This module is the pure, shared reading of that paste: ONE parser used by the
// citizen's render, the layout door (validate.ts) and the offline law's
// allowance, so a URL admitted at one boundary can never be a different URL at
// another. Only Google's own /maps/embed?pb=… form is admitted — the
// undocumented `output=embed` shortcut is refused rather than blessed.
//
// Deliberately NOT accepted: any other host, any other path, a missing pb
// payload, credentials in the URL, and anything over 4000 characters.

const MAP_EMBED_MAX = 4000;

/** The exact hosts Google's "Embed a map" snippet uses. Kept in sync with
 *  isMapEmbedUrl — the law and the parser share this list. */
export const MAP_EMBED_HOSTS: readonly string[] = [
  "www.google.com",
  "google.com",
  "maps.google.com",
];

const embedPath = (pathname: string): boolean => pathname.replace(/\/+$/, "") === "/maps/embed";

/** Pull the src out of a pasted iframe snippet; a bare address passes through. */
const srcOf = (input: string): string => {
  const m = input.match(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
  return (m?.[1] ?? input).trim();
};

/**
 * Read a pasted Google Maps embed (an address or the whole `<iframe …>` snippet)
 * into the canonical HTTPS embed URL, or null when it is not one of Google's
 * documented embed forms. The pb payload is carried byte-for-byte: it is an
 * opaque protobuf string and re-encoding it would change the map.
 */
export function parseMapEmbed(raw: string): string | null {
  const s = raw.trim();
  if (!s || s.length > MAP_EMBED_MAX) return null;
  const candidate = srcOf(s);
  if (!/^https?:\/\//i.test(candidate)) return null;
  let u: URL;
  try {
    u = new URL(candidate);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (u.username || u.password) return null;
  if (!MAP_EMBED_HOSTS.includes(u.hostname.toLowerCase())) return null;
  if (!embedPath(u.pathname)) return null;
  if (!u.searchParams.get("pb")) return null;
  // canonical: HTTPS on Google's documented host, the query preserved verbatim
  const query = u.search.startsWith("?") ? u.search.slice(1) : "";
  return `https://www.google.com/maps/embed?${query}`;
}

/** The offline law's question: may a page FETCH this iframe src? Only Google's
 *  documented embed path on its own hosts, with a pb payload. */
export function isMapEmbedUrl(url: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  return u.protocol === "https:" &&
    !u.username && !u.password &&
    MAP_EMBED_HOSTS.includes(u.hostname.toLowerCase()) &&
    embedPath(u.pathname) &&
    Boolean(u.searchParams.get("pb"));
}
