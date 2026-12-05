/**
 * The owner's row in the nav — decided and rendered here, on the server.
 *
 * The CEO's law: "Serves sees if the signed-in user is an admin, and if they
 * are, well, they get goodies!" A public page must therefore ship the same
 * bytes to everyone or to the admin, with the difference made *here*. There is
 * deliberately no client-side branch that could disclose the reserved areas:
 * this browser bundle (public/assets/brand/auth.js) is downloaded by every
 * anonymous visitor, so it cannot name them.
 *
 * Two things make this safe:
 *  - invisibility: an unproved visitor's response is byte-identical to the
 *    page without any admin knowledge — the marker stays, the row does not.
 *  - the marker: SITE_NAV is baked into 372 static pages by
 *    scripts/apply-site-nav.py, so the admin row can NEVER be part of it.
 *    It rides in a marked slot that only this module fills, for a proved claim.
 *
 *   deno test --allow-read=. workers/platform/admin-nav.test.ts
 */

/** Where the row may go. Present in every page that shows the bar. */
export const ADMIN_SLOT = '<!--admin-nav--><!--/admin-nav-->';

/** The row itself. Every link is a host the owner-only door already owns. */
export const ADMIN_ROW = (links = true): string =>
  `<div class="nn-admin" data-admin="1">` +
  `<span class="nn-admin-label">Your company</span>` +
  (links
    ? `<a href="https://admin.nanonetes.com/">Admin</a>` +
      `<a href="https://crm.nanonetes.com/">CRM</a>` +
      `<a href="https://mail.nanonetes.com/">Mail</a>`
    : "") +
  `</div>`;

/** The one identity slot the bar carries, and the signed-out form of it. */
export const AUTH_SLOT = '<div class="auth-slot" id="auth-slot"><a class="auth-signin" href="/account/">Sign in</a></div>';

/**
 * Fill the identity slot for a person the server already knows.
 *
 * The bar ships with "Sign in" baked in, and auth.js corrects it once Firebase
 * answers — that correction is the two-second flash of "Sign in" on a page the
 * person is signed in to. When the request carries a live company session the
 * server already knows the answer, so it renders the signed-in chip directly and
 * the first paint is correct. The client still owns the menu, the sign-out and
 * the claim (auth.js re-renders over this), so nothing is duplicated.
 *
 * Returns the input untouched when there is no identity: an anonymous visit is
 * byte-identical to the page on disk.
 */
export function withAuthSlot(html: string, email: string | null): string {
  if (!email) return html;
  const at = html.indexOf(AUTH_SLOT);
  if (at < 0) return html;
  // A chip, not the full menu: the menu needs a click handler and a live token,
  // which only the client can own. This is what the first paint shows.
  const initial = (email[0] || "n").toUpperCase();
  const chip =
    `<div class="auth-slot" id="auth-slot"><details class="auth-account">` +
    `<summary><span class="auth-monogram">${initial}</span>` +
    `<span class="auth-label">${email.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!))}</span></summary>` +
    `</details></div>`;
  return html.slice(0, at) + chip + html.slice(at + AUTH_SLOT.length);
}

/**
 * Prove a live company session and return the signed-in email, or null.
 * Same transport as proveAdmin — the cookie is HttpOnly, so only a server-to-
 * server question can say who holds it. Kept separate because this answer is
 * needed for every public page, not only for an admin's.
 */
export async function proveIdentity(req: Request, fetchImpl: typeof fetch = fetch): Promise<string | null> {
  const seen = (req.headers.get("Cookie") || "")
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part.startsWith(SESSION_COOKIE + "="));
  if (seen.length !== 1) return null;
  const token = seen[0]!.slice(SESSION_COOKIE.length + 1);
  if (!SESSION_SHAPE.test(token)) return null;
  try {
    const res = await fetchImpl(`${AUTH_HOST}/api/me`, {
      method: "GET",
      headers: { cookie: `${SESSION_COOKIE}=${token}`, accept: "application/json" },
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { user?: { id?: unknown; email?: unknown } };
    const user = body?.user;
    if (!user || typeof user.id !== "string" || !user.id) return null;
    return typeof user.email === "string" && user.email ? user.email : null;
  } catch {
    return null;
  }
}

/**
 * Fill the slot for a proved admin; leave the slot untouched for everyone else.
 *
 * `admin` is the only input that matters. It comes from a server-to-server
 * question to the company session (see proveAdmin), never from a request header
 * the client controls.
 */
export function withAdminNav(html: string, admin: boolean): string {
  const at = html.indexOf(ADMIN_SLOT);
  if (at < 0) return html;
  if (!admin) return html;
  return html.slice(0, at) + ADMIN_ROW() + html.slice(at + ADMIN_SLOT.length);
}

/** The cookie the company session is carried in, and its shape. */
const SESSION_COOKIE = "nn_session";
const SESSION_SHAPE = /^[a-f0-9]{64}$/;
const AUTH_HOST = "https://auth.nanonetes.com";

/**
 * Prove an admin claim from the request's company cookie.
 *
 * The cookie is HttpOnly and Domain=.nanonetes.com, so it is present on the
 * request but unreadable by any script. The claim is read by asking the auth
 * host server-to-server — the same shape workers/platform/members.ts uses for
 * /member/exchange — so nothing the browser says is trusted.
 *
 * Returns false for: no cookie, malformed cookie, unreachable host, non-2xx,
 * a user without the claim. Never invents an admin.
 */
export async function proveAdmin(req: Request, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  const seen = (req.headers.get("Cookie") || "")
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part.startsWith(SESSION_COOKIE + "="));
  if (seen.length !== 1) return false;
  const token = seen[0]!.slice(SESSION_COOKIE.length + 1);
  if (!SESSION_SHAPE.test(token)) return false;
  try {
    const res = await fetchImpl(`${AUTH_HOST}/api/me`, {
      method: "GET",
      headers: { cookie: `${SESSION_COOKIE}=${token}`, accept: "application/json" },
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return false;
    const body = (await res.json()) as { user?: { isAdmin?: unknown } };
    return body?.user?.isAdmin === true;
  } catch {
    // Unreachable or refused: no claim. A failed lookup must never widen access.
    return false;
  }
}
