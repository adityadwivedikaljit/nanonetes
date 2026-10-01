/**
 * nn-core/router — Cpeak-style method+pattern router on Workers' fetch.
 * Nothing magic: compile patterns once, match in order, run one middleware
 * chain per route. Handlers are `(ctx, next) => Response|void`; the chain
 * composes base middleware + route handlers in declaration order.
 */

import { HttpError, methodNotAllowed, notFound, internal, toErrorResponse } from "./errors.ts";
import { runChain, type Ctx, type Middleware, type Handler } from "./middleware.ts";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"] as const;
type Method = (typeof METHODS)[number];

export interface Route<E> {
  method: Method;
  rx: RegExp;
  names: string[];
  handlers: ReadonlyArray<Middleware<E> | Handler<E>>;
}

/**
 * Compile '/api/results/:id' → { rx, names }. Trailing slashes tolerated.
 */
export function compile(pattern: string): { rx: RegExp; names: string[] } {
  const names: string[] = [];
  const seg = pattern.split("/").map((s) => {
    if (s.startsWith(":")) {
      names.push(s.slice(1));
      return "([^/]+)";
    }
    if (s === "*") {
      names.push("*");
      return "(.*)";
    }
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  });
  return { rx: new RegExp("^" + seg.join("/") + "/?$"), names };
}

export class Router<E = unknown> {
  readonly routes: Route<E>[] = [];
  readonly base: Array<Middleware<E>> = [];

  /** Middleware that runs before every route. */
  use(...middleware: ReadonlyArray<Middleware<E>>): this {
    this.base.push(...middleware);
    return this;
  }

  /** Register a route. */
  on(method: string, pattern: string, ...handlers: ReadonlyArray<Middleware<E> | Handler<E>>): this {
    const m = method.toUpperCase();
    if (!(METHODS as readonly string[]).includes(m)) throw new Error(`Unknown method: ${method}`);
    const { rx, names } = compile(pattern);
    this.routes.push({ method: m as Method, rx, names, handlers });
    return this;
  }

  get(p: string, ...h: ReadonlyArray<Middleware<E> | Handler<E>>): this {
    return this.on("GET", p, ...h);
  }
  post(p: string, ...h: ReadonlyArray<Middleware<E> | Handler<E>>): this {
    return this.on("POST", p, ...h);
  }
  put(p: string, ...h: ReadonlyArray<Middleware<E> | Handler<E>>): this {
    return this.on("PUT", p, ...h);
  }
  patch(p: string, ...h: ReadonlyArray<Middleware<E> | Handler<E>>): this {
    return this.on("PATCH", p, ...h);
  }
  del(p: string, ...h: ReadonlyArray<Middleware<E> | Handler<E>>): this {
    return this.on("DELETE", p, ...h);
  }

  /**
   * Match a method+path. 405's Allow set never counts OPTIONS: the preflight
   * catch-all ("*") must not turn unknown-path 404s into method_not_allowed.
   */
  match(method: string, path: string): { route: Route<E>; params: Record<string, string> } | { allowed: string[] } | null {
    const allowed = new Set<string>();
    for (const r of this.routes) {
      const m = r.rx.exec(path);
      if (!m) continue;
      if (r.method !== method) {
        if (r.method !== "OPTIONS") allowed.add(r.method);
        continue;
      }
      const params: Record<string, string> = {};
      r.names.forEach((n, i) => {
        // m[i+1] exists whenever the rx matched with a named group present.
        params[n] = decodeURIComponent(m[i + 1] ?? "");
      });
      return { route: r, params };
    }
    return allowed.size ? { allowed: [...allowed].sort() } : null;
  }

  /**
   * The fetch entry. Never throws — every failure becomes the contract shape.
   */
  async handle(request: Request, env: E = {} as E, ctx: unknown = undefined): Promise<Response> {
    const url = new URL(request.url);
    const rid = crypto.randomUUID();
    const c: Ctx<E> = {
      req: request, env, ctx, rid, url,
      method: request.method,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      params: {}, body: undefined,
      state: {},
    };

    try {
      const found = this.match(request.method, url.pathname);
      if (!found) return toErrorResponse(notFound(), rid);
      if ("allowed" in found) return toErrorResponse(methodNotAllowed(found.allowed), rid);

      c.params = found.params;
      const res = await runChain<E>([...this.base, ...found.route.handlers], c);
      if (!(res instanceof Response)) {
        throw internal(); // empty chain — programming error, logged below
      }
      // workerd Response headers are immutable — never mutate, rebuild.
      if (!res.headers.has("x-request-id")) {
        const headers = new Headers(res.headers);
        headers.set("x-request-id", rid);
        return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
      }
      return res;
    } catch (err) {
      if (!(err instanceof HttpError)) {
        console.error(`[nn-core] ${request.method} ${url.pathname} rid=${rid}`, err);
      }
      return toErrorResponse(err, rid);
    }
  }
}

// HttpError is re-exported for handler convenience (instanceof checks).
export { HttpError };
