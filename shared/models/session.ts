// shared/models/session.ts — what crosses the API boundary of the session
// system. The KV session halves stay server-side (Phase 2 types session.js
// itself); the browser-visible truth is the impersonation record.

import { userId, type UserId } from "../ids.ts";
import { reqInt, reqObj, reqString } from "../parse.ts";

/**
 * An admin view-as session (worker.js POST /api/admin/impersonate response).
 * Two hours by policy (session.js IMPERSONATION_TTL_SEC); impersating an
 * admin is refused server-side.
 */
export interface Impersonation {
  readonly sid: string;
  readonly userId: UserId;
  /** Unix seconds — when the view-as cookie dies. */
  readonly expiresAt: number;
}

export function impersonationFromApi(x: unknown): Impersonation {
  const o = reqObj(x, "impersonation");
  return {
    sid: reqString(o, "sid"),
    userId: userId(reqString(o, "userId")),
    expiresAt: reqInt(o, "expiresAt", { min: 0 }),
  };
}
