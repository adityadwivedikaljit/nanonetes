// shared/models/user.ts — the platform user, exactly as the API publishes it.
// Source of truth: worker.js publicUser() + db.js users row.

import { userId, type UserId } from "../ids.ts";
import { reqBool, reqInt, reqObj, reqString } from "../parse.ts";

export interface User {
  readonly id: UserId;
  readonly email: string;
  /** Server-side truth only: the Firebase admin claim or users.is_admin. */
  readonly isAdmin: boolean;
  /** Seed bots carry is_test — the wipe switch (db.js wipeTestBots). */
  readonly isTest: boolean;
  /** Unix seconds. */
  readonly createdAt: number;
}

/** Parse the public user shape (GET /api/me, GET /api/admin/users rows). */
export function userFromApi(x: unknown): User {
  const o = reqObj(x, "user");
  return {
    id: userId(reqString(o, "id")),
    email: reqString(o, "email"),
    isAdmin: reqBool(o, "isAdmin"),
    isTest: reqBool(o, "isTest"),
    createdAt: reqInt(o, "createdAt", { min: 0 }),
  };
}

/**
 * A verified Firebase ID token as firebase-auth.js returns it — the bearer
 * transport's payload. `isAdmin` is the claims.admin flag: the ONLY admin
 * door on the bearer path (worker.js requireAdmin).
 */
export interface AuthToken {
  readonly uid: string;
  readonly email: string | null;
  readonly isAdmin: boolean;
}

export function authTokenFromVerification(x: unknown): AuthToken {
  const o = reqObj(x, "token");
  const email = o["email"];
  return {
    uid: reqString(o, "uid"),
    email: email === null || email === undefined ? null : reqString(o, "email"),
    isAdmin: o["isAdmin"] === true,
  };
}
