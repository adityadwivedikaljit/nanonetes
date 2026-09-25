/**
 * nanonetes-api — the platform Worker (Phase C1, Alia's mandate).
 * Workstream 1 ships the FRAMEWORK + schema (this file wires nn-core and
 * the health route); Workstream 2 adds the real endpoints on top:
 * /api/me, /api/profile, /api/results, /api/admin/*, and the
 * auth.nanonetes.com SSO route. Deploy is held until WS2's gates pass.
 */

import { Router, withRequestId, withLogger, withJsonBody } from "../../nn-core/index.js";

const router = new Router();
router.use(withRequestId(), withLogger(), withJsonBody());

router.get("/api/health", (ctx) =>
  Response.json({
    ok: true,
    service: "nanonetes-api",
    nnCore: "1.0",
    time: new Date().toISOString(),
    requestId: ctx.rid,
  })
);

// 404 for anything else — the contract shape, same as every other miss.
export default {
  /** @param {Request} request @param {Record<string, unknown>} env @param {unknown} ctx */
  fetch: (request, env, ctx) => router.handle(request, env, ctx),
};
