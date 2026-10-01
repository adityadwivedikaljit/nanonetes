// shared/models/share.ts — capability links over results (/s/<token>).
// Source of truth: worker.js publicShare() + the /s/:token JSON body +
// account.js shareState() (the three-state lifecycle).

import { capabilityToken, instrumentId } from "../ids.ts";
import type { JsonValue } from "../json.ts";
import { nullNumber, reqInt, reqJsonValue, reqObj, reqString } from "../parse.ts";

export interface Share {
  readonly id: string;
  readonly token: ReturnType<typeof capabilityToken>;
  readonly url: string;
  readonly instrument: ReturnType<typeof instrumentId>;
  readonly resultId: string;
  /** Unix seconds, or null = never expires. */
  readonly expiresAt: number | null;
  readonly revokedAt: number | null;
  readonly createdAt: number;
}

export function shareFromApi(x: unknown): Share {
  const o = reqObj(x, "share");
  return {
    id: reqString(o, "id"),
    token: capabilityToken(reqString(o, "token")),
    url: reqString(o, "url"),
    instrument: instrumentId(reqString(o, "instrument")),
    resultId: reqString(o, "resultId"),
    expiresAt: nullNumber(o, "expiresAt"),
    revokedAt: nullNumber(o, "revokedAt"),
    createdAt: reqInt(o, "createdAt", { min: 0 }),
  };
}

export type ShareState = "active" | "revoked" | "expired";

/** The lifecycle law, as one pure function (mirrors account.js shareState). */
export function shareState(s: Share, atSec: number): ShareState {
  if (s.revokedAt !== null) return "revoked";
  if (s.expiresAt !== null && s.expiresAt <= atSec) return "expired";
  return "active";
}

/** The PUBLIC /s/<token> JSON body — what a link reader receives. */
export interface SharedResult {
  readonly instrument: ReturnType<typeof instrumentId>;
  readonly batteryRunId: string | null;
  readonly payload: JsonValue;
  readonly createdAt: number;
  readonly expiresAt: number | null;
}

export function sharedResultFromApi(x: unknown): SharedResult {
  const o = reqObj(x, "body");
  const result = reqObj(o["result"], "result");
  const share = reqObj(o["share"], "share");
  return {
    instrument: instrumentId(reqString(result, "instrument")),
    batteryRunId: result["batteryRunId"] === undefined || result["batteryRunId"] === null
      ? null
      : reqString(result, "batteryRunId"),
    payload: reqJsonValue(result, "payload"),
    createdAt: reqInt(result, "createdAt", { min: 0 }),
    expiresAt: nullNumber(share, "expiresAt"),
  };
}
