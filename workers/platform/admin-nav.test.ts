/**
 * The owner's row is decided on the server, and its absence is byte-identical
 * to the page before anyone asked.
 *
 *   deno task test-hosts   (or: deno test --allow-read=. workers/platform/admin-nav.test.ts)
 */
import { ADMIN_ROW, ADMIN_SLOT, proveAdmin, withAdminNav, withAuthSlot } from "./admin-nav.ts";

const page = `<header class="nn-head"><nav>…</nav>${ADMIN_SLOT}<div class="nn-right">…</div></header>`;

Deno.test("a visitor who does not prove the claim receives the page unchanged, marker and all", () => {
  const out = withAdminNav(page, false);
  // Byte-identical: not "the row is missing", but "nothing was touched".
  if (out !== page) throw new Error("a non-admin response was modified");
  // And it names none of the reserved areas.
  for (const name of ["admin.nanonetes.com", "crm.nanonetes.com", "mail.nanonetes.com", "Admin", "CRM", "Mail"]) {
    if (out.includes(name)) throw new Error(`non-admin page names a reserved area: ${name}`);
  }
});

Deno.test("a proved admin gets the row in place of the marker, and nothing else changes", () => {
  const out = withAdminNav(page, true);
  if (!out.includes(ADMIN_ROW())) throw new Error("the admin row is missing");
  if (out.includes(ADMIN_SLOT)) throw new Error("the marker was left behind");
  if (!out.startsWith(`<header class="nn-head"><nav>…</nav>`) || !out.endsWith(`<div class="nn-right">…</div></header>`))
    throw new Error("text outside the slot changed");
});

Deno.test("a page without the slot is never modified, admin or not", () => {
  const bare = `<main>no bar on this page</main>`;
  if (withAdminNav(bare, true) !== bare) throw new Error("an admin row was injected into a page without the slot");
  if (withAdminNav(bare, false) !== bare) throw new Error("a page without the slot was modified");
});

Deno.test("the row names the three owner-only hosts and carries no user data", () => {
  const row = ADMIN_ROW();
  for (const host of ["https://admin.nanonetes.com/", "https://crm.nanonetes.com/", "https://mail.nanonetes.com/"])
    if (!row.includes(host)) throw new Error(`row omits ${host}`);
  if (/owner|email|uid/i.test(row)) throw new Error("the row carries identity data");
});

Deno.test("proveAdmin trusts only a well-formed company cookie and a real claim", async () => {
  const cookie = "a".repeat(64);
  const ok = (body: unknown, status = 200) => (_url: string | URL | Request, init?: RequestInit) => {
    if (init?.method !== "GET") throw new Error("claim lookup must be a GET");
    return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }));
  };

  for (const bad of [
    "no cookie at all",
  ]) {
    const req = new Request("https://nanonetes.com/", { headers: {} });
    if (await proveAdmin(req, ok({ user: { isAdmin: true } }))) throw new Error(bad);
  }

  // A cookie the client could forge: wrong shape, duplicated, or a claim that is not exactly true.
  for (const headers of [{ cookie: "nn_session=short" }, { cookie: `nn_session=${cookie}; nn_session=${cookie}` }]) {
    if (await proveAdmin(new Request("https://nanonetes.com/", { headers }), ok({ user: { isAdmin: true } })))
      throw new Error(`proved an admin from ${JSON.stringify(headers)}`);
  }
  for (const body of [{ user: { isAdmin: false } }, { user: { isAdmin: "true" } }, { user: {} }, {}]) {
    if (await proveAdmin(new Request("https://nanonetes.com/", { headers: { cookie: `nn_session=${cookie}` } }), ok(body)))
      throw new Error(`proved an admin from ${JSON.stringify(body)}`);
  }

  // A refused or unreachable auth host never widens access.
  const failing: typeof fetch = () => Promise.reject(new Error("timeout"));
  if (await proveAdmin(new Request("https://nanonetes.com/", { headers: { cookie: `nn_session=${cookie}` } }), failing))
    throw new Error("an unreachable auth host proved an admin");
  if (await proveAdmin(new Request("https://nanonetes.com/", { headers: { cookie: `nn_session=${cookie}` } }), ok({}, 500)))
    throw new Error("a 500 from the auth host proved an admin");

  // The one true case.
  const real = new Request("https://nanonetes.com/", { headers: { cookie: `nn_session=${cookie}` } });
  if (!(await proveAdmin(real, ok({ user: { isAdmin: true } })))) throw new Error("a real admin claim was refused");
});

Deno.test("a signer-in's first paint carries the identity chip; an anonymous visit is untouched", () => {
  const page = `<header><nav>…</nav><div class="auth-slot" id="auth-slot"><a class="auth-signin" href="/account/">Sign in</a></div></header>`;
  // No identity: byte-identical, still the signed-out control.
  if (withAuthSlot(page, null) !== page) throw new Error("an anonymous page was modified");
  // Known identity: the chip replaces the Sign in link, so nothing flashes.
  const out = withAuthSlot(page, "dwikaljit@gmail.com");
  if (out.includes("auth-signin")) throw new Error("the signed-out control survived for a signed-in person");
  if (!out.includes("dwikaljit@gmail.com")) throw new Error("the chip does not carry the address");
  if (!out.includes('class="auth-monogram"')) throw new Error("the chip has no monogram");
  if (out.includes("nn-admin")) throw new Error("the chip leaked the admin row");
});

Deno.test("the chip escapes an address that tries to leave its element", () => {
  const page = `<div class="auth-slot" id="auth-slot"><a class="auth-signin" href="/account/">Sign in</a></div>`;
  const out = withAuthSlot(page, `"><script>alert(1)</script>@x.test`);
  if (out.includes("<script>")) throw new Error("an address was interpolated as markup");
});
