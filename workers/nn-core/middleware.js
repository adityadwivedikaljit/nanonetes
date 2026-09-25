/**
 * nn-core/middleware — Koa-style chain + the standard middleware every
 * route gets. `runChain` guards double-next(); handlers may return a
 * Response (ends the chain, value flows back up for post-processing).
 */

import { badRequest, payloadTooLarge } from "./errors.js";

/**
 * @typedef {{ req: Request, env: Record<string, unknown>, ctx: unknown, rid: string,
 *   url: URL, method: string, path: string, query: Record<string, string>,
 *   params: Record<string, string>, body: unknown }} Ctx
 * @typedef {(ctx: Ctx, next: () => Promise<Response|void>) => Promise<Response|void>|Response|void} Middleware
 */

/**
 * @param {Middleware[]} chain
 * @param {Ctx} ctx
 * @returns {Promise<Response|void>}
 */
export async function runChain(chain, ctx) {
  let cursor = -1;
  async function dispatch(i) {
    if (i <= cursor) throw new Error("next() called more than once");
    cursor = i;
    if (i === chain.length) return undefined;
    return chain[i](ctx, () => dispatch(i + 1));
  }
  return dispatch(0);
}

/** Attaches a request id (also minted by the router; kept for parity). */
export function withRequestId() {
  return async (ctx, next) => {
    if (!ctx.rid) ctx.rid = crypto.randomUUID();
    return next();
  };
}

/** One structured log line per request: method path status ms rid. */
export function withLogger() {
  return async (ctx, next) => {
    const t0 = Date.now();
    const res = await next();
    console.log(`${ctx.method} ${ctx.path} ${res instanceof Response ? res.status : 500} ${Date.now() - t0}ms rid=${ctx.rid}`);
    return res;
  };
}

const BODY_METHODS = new Set(["POST", "PUT", "PATCH"]);
const DEFAULT_LIMIT = 256 * 1024;

/**
 * Parses JSON request bodies at the boundary (mutation methods only).
 * Rejects wrong content-type, oversized bodies, and invalid JSON with the
 * contract error shape; leaves `ctx.body` undefined for empty bodies.
 * @param {{ limit?: number }} [opts]
 * @returns {Middleware}
 */
export function withJsonBody(opts = {}) {
  const limit = opts.limit ?? DEFAULT_LIMIT;
  return async (ctx, next) => {
    if (BODY_METHODS.has(ctx.method) && ctx.req.body) {
      const type = (ctx.req.headers.get("content-type") || "").split(";")[0].trim();
      if (type && type !== "application/json") {
        throw badRequest(`Unsupported content-type "${type}" — application/json required.`);
      }
      const declared = Number(ctx.req.headers.get("content-length") || 0);
      if (declared > limit) throw payloadTooLarge(limit);
      const raw = await ctx.req.text();
      if (raw.length > limit) throw payloadTooLarge(limit);
      if (raw.trim()) {
        try {
          ctx.body = JSON.parse(raw);
        } catch {
          throw badRequest("Request body is not valid JSON.");
        }
      }
    }
    return next();
  };
}
