/**
 * nn-core/router — Cpeak-style method+pattern router on Workers' fetch.
 * Nothing magic: compile patterns once, match in order, run one middleware
 * chain per route. Handlers are `(ctx, next) => Response|void`; the chain
 * composes base middleware + route handlers in declaration order.
 */

import { HttpError, methodNotAllowed, notFound, internal, toErrorResponse } from "./errors.js";
import { runChain } from "./middleware.js";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];

/**
 * Compile '/api/results/:id' → { rx, names }. Trailing slashes tolerated.
 * @param {string} pattern
 * @returns {{ rx: RegExp, names: string[] }}
 */
export function compile(pattern) {
  const names = [];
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

export class Router {
  constructor() {
    this.routes = [];
    this.base = [];
  }

  /** Middleware that runs before every route. @returns {this} */
  use(...middleware) {
    this.base.push(...middleware);
    return this;
  }

  /** Register a route. @returns {this} */
  on(method, pattern, ...handlers) {
    const m = method.toUpperCase();
    if (!METHODS.includes(m)) throw new Error(`Unknown method: ${method}`);
    this.routes.push({ method: m, ...compile(pattern), handlers });
    return this;
  }

  get(p, ...h) { return this.on("GET", p, ...h); }
  post(p, ...h) { return this.on("POST", p, ...h); }
  put(p, ...h) { return this.on("PUT", p, ...h); }
  patch(p, ...h) { return this.on("PATCH", p, ...h); }
  del(p, ...h) { return this.on("DELETE", p, ...h); }

  /**
   * @param {string} method
   * @param {string} path
   * @returns {{ route: object, params: Record<string,string> } | { allowed: string[] } | null}
   */
  match(method, path) {
    const allowed = new Set();
    for (const r of this.routes) {
      const m = r.rx.exec(path);
      if (!m) continue;
      if (r.method !== method) {
        // OPTIONS never counts toward 405's Allow set: the preflight catch-all
        // ("*") must not turn unknown-path 404s into method_not_allowed.
        if (r.method !== "OPTIONS") allowed.add(r.method);
        continue;
      }
      const params = {};
      r.names.forEach((n, i) => { params[n] = decodeURIComponent(m[i + 1]); });
      return { route: r, params };
    }
    return allowed.size ? { allowed: [...allowed].sort() } : null;
  }

  /**
   * The fetch entry. Never throws — every failure becomes the contract shape.
   * @param {Request} request
   * @param {Record<string, unknown>} env worker bindings (DB, KV, …)
   * @param {unknown} [ctx] Workers execution context
   * @returns {Promise<Response>}
   */
  async handle(request, env = {}, ctx = undefined) {
    const url = new URL(request.url);
    const rid = crypto.randomUUID();
    const c = {
      req: request, env, ctx, rid, url,
      method: request.method,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      params: {}, body: undefined,
    };

    try {
      const found = this.match(request.method, url.pathname);
      if (!found) return toErrorResponse(notFound(), rid);
      if ("allowed" in found) return toErrorResponse(methodNotAllowed(found.allowed), rid);

      c.params = found.params;
      const res = await runChain([...this.base, ...found.route.handlers], c);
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
