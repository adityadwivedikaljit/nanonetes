// gates.ts — who may pass. A route declares its gate; admission and refusal
// happen here, once, for every route.
//
// Until 2026-12-02 each branch of the Studio router called its own identity
// check and chose its own refusal: the admin gate was invoked in two places and
// the member gate in two, and a new route that forgot the call was simply open.
// Now a route carries its gate as data, the dispatcher evaluates it before the
// handler runs, and a table's default gate decides what an unmatched path gets,
// so the studio host keeps denying by default without any branch having to
// remember to.
//
// The identity checks are an input (StudioAuth). Production verifies Firebase
// tokens against Google's signing keys; a test passes a fixture. Nothing here
// reads a token or decides who anyone is. It asks, and it refuses one way.
import type { createStudioAuth, StudioAdmin, StudioSessionEnv } from "../edge/studio-production/auth.ts";
import type { StudioStateBucket } from "../edge/studio-production/client-store.ts";
import { member, type Member } from "../platform/members.ts";
import { assertNever } from "../../shared/enums.ts";
import { error, harden, navigates, noRoute, read, redirect } from "./responses.ts";

export type StudioAuth = Pick<
  ReturnType<typeof createStudioAuth>,
  "requireStudioAdmin" | "handleStudioSession" | "verifyPlatformIdentity"
>;

/** The bindings an identity check needs. */
export interface GateEnv extends StudioSessionEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
  state: StudioStateBucket;
}

export type Identity = StudioAdmin | Member;

/** What a request must carry before a route's handler runs. */
export type Gate = "public" | "admin" | "member" | "member-or-admin";

export interface RouteContext<E extends GateEnv = GateEnv> {
  readonly req: Request;
  readonly url: URL;
  readonly path: string;
  readonly env: E;
  readonly auth: StudioAuth;
  /** Whom the gate admitted; null for a public route. */
  readonly identity: Identity | null;
}

export interface Route<E extends GateEnv = GateEnv> {
  readonly gate: Gate;
  /** Whether the route exists in this deployment. */
  readonly when?: (env: E) => boolean;
  /**
   * The methods the route answers; any other is refused as 405 once the gate has
   * passed. Leave it out and the handler decides, as some answer in their own words.
   */
  readonly methods?: readonly string[];
  match(path: string, url: URL, req: Request): boolean;
  handle(ctx: RouteContext<E>): Promise<Response>;
}

export const READ_ONLY: readonly string[] = ["GET", "HEAD"];

/** A member route was reached with no member: the gate and the table disagree. Fail loud. */
export function memberOf(ctx: RouteContext): Member {
  const who = ctx.identity;
  if (who && "owner" in who) return who;
  throw new Error(`route ${ctx.path} is gated by member but was reached without one`);
}

/**
 * Ask the gate. Returns the identity it admitted, null for a public gate, or the
 * response that refuses the request. Every refusal the Studio gives for want of
 * identity is decided here and nowhere else.
 */
export async function admit<E extends GateEnv>(
  gate: Gate,
  req: Request,
  url: URL,
  env: E,
  auth: StudioAuth,
): Promise<Identity | null | Response> {
  switch (gate) {
    case "public":
      return null;
    case "admin": {
      const admin = await auth.requireStudioAdmin(req, env);
      if (!(admin instanceof Response)) return admin;
      // A browser asking for a page is sent to the login; a script is told it has no session.
      const page = url.pathname === "/" || url.pathname === "/studio/";
      const toLogin = read(req) && admin.status === 401 &&
        (navigates(req) || (page && (req.headers.get("accept") ?? "").includes("text/html")));
      return toLogin ? redirect("/studio/login.html") : harden(admin);
    }
    case "member": {
      const who = await member(req, env);
      if (who) return who;
      const home = url.pathname === "/member/" || url.pathname === "/member";
      const toSignIn = read(req) && (navigates(req) || home);
      return toSignIn
        ? redirect("/member/signin" + (url.searchParams.get("brand") === "www" ? "?brand=www" : ""))
        : error(401, "Sign in with Nanonetes.");
    }
    case "member-or-admin": {
      const who = await member(req, env);
      if (who) return who;
      const admin = await auth.requireStudioAdmin(req, env);
      return admin instanceof Response ? error(401, "Sign in first.") : admin;
    }
    default:
      return assertNever(gate, "Studio gate");
  }
}

/**
 * Walk a table. The first route that matches is asked its gate, then its method,
 * then it handles the request. A path no route owns still meets the table's
 * default gate, so a stranger is refused before being told the path does not exist.
 */
export async function dispatch<E extends GateEnv>(
  routes: readonly Route<E>[],
  req: Request,
  url: URL,
  env: E,
  auth: StudioAuth,
  options: { readonly defaultGate: Gate; readonly failure: (error: unknown) => Response },
): Promise<Response> {
  for (const route of routes) {
    if (route.when && !route.when(env)) continue;
    try {
      if (!route.match(url.pathname, url, req)) continue;
      const identity = await admit(route.gate, req, url, env, auth);
      if (identity instanceof Response) return identity;
      if (route.methods && !route.methods.includes(req.method)) return error(405, "Method not allowed.");
      return await route.handle({ req, url, path: url.pathname, env, auth, identity });
    } catch (e) {
      return options.failure(e);
    }
  }
  try {
    const identity = await admit(options.defaultGate, req, url, env, auth);
    return identity instanceof Response ? identity : noRoute();
  } catch (e) {
    return options.failure(e);
  }
}
