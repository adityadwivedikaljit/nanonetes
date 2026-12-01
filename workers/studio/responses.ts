// How the Studio Worker answers, and the two questions it asks of every request.
// Pure: no store, no identity. Both the router and its gates speak this way,
// so a refusal means the same thing wherever it comes from.

export const STUDIO_HOST = "studio.nanonetes.com";

export const error = (status: number, message: string) =>
  Response.json({ error: message }, {
    status,
    headers: {
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
    },
  });
export const noRoute = () => error(404, "Not found.");
export const read = (r: Request) => r.method === "GET" || r.method === "HEAD";
export const navigates = (r: Request) =>
  r.headers.get("sec-fetch-mode") === "navigate" ||
  ["document", "iframe"].includes(r.headers.get("sec-fetch-dest") || "");
export function redirect(path: string, permanent = false) {
  return new Response(null, {
    status: permanent ? 308 : 303,
    headers: {
      location: `https://${STUDIO_HOST}${path}`,
      "cache-control": "private, no-store",
      "referrer-policy": "no-referrer",
    },
  });
}

export const loginCSP =
  "default-src 'none'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' https://accounts.google.com/gsi/style 'sha256-88QphsXJQwxKP9xXR175ZSMzpaq6Swzj9u3QQ+G2Wig='; style-src-attr 'unsafe-inline'; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://identitytoolkit.googleapis.com https://accounts.google.com/gsi/; img-src 'self' data: https://*.gstatic.com; form-action 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
// srcdoc inherits the owner's CSP: allow inline scripts/styles in the child, but
// forbid it from navigating to privileged HTML. The child has an opaque origin.
export const appCSP =
  "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-src about:; img-src 'self' data: blob:; font-src 'self' data: blob:; media-src 'self' data: blob:; object-src 'none'; form-action 'none'; base-uri 'self'; frame-ancestors 'none'";
export function harden(response: Response, html = false, login = false) {
  const headers = new Headers(response.headers);
  headers.set("cache-control", "private, no-store");
  headers.set("referrer-policy", "no-referrer");
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-robots-tag", "noindex, nofollow, noarchive");
  headers.set("x-frame-options", "DENY");
  headers.delete("access-control-allow-origin");
  headers.delete("access-control-allow-credentials");
  if (html) {
    headers.set("content-security-policy", login ? loginCSP : appCSP);
    headers.set("cross-origin-opener-policy", login ? "same-origin-allow-popups" : "same-origin");
  }
  return new Response(response.body, { status: response.status, headers });
}
