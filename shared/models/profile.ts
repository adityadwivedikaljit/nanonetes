// shared/models/profile.ts — profile identity (CEO A4).
// Source of truth: worker.js ProfileSchema + GET/PUT /api/profile.
// The clearable trio (age/gender/birthdate) is `| null`, NOT optional: the API
// distinguishes "absent from the response shape" from "explicitly cleared",
// and under exactOptionalPropertyTypes so does the model.

import {
  nullString,
  optString,
  reqEnumOf,
  reqInt,
  reqObj,
  reqString,
} from "../parse.ts";

export const PROFILE_ROLES = ["therapist", "patient", "researcher", "admin"] as const;
export type ProfileRole = (typeof PROFILE_ROLES)[number];

export interface Profile {
  readonly displayName: string;
  readonly role: ProfileRole;
  readonly timezone?: string | undefined;
  /** Years, 13–120 by schema; null = not set. */
  readonly age: number | null;
  /** Free text by design (the UI offers a select, the schema keeps words). */
  readonly gender: string | null;
  /** YYYY-MM-DD or null. */
  readonly birthdate: string | null;
}

/** Parse the profile object from GET/PUT /api/profile responses. */
export function profileFromApi(x: unknown): Profile {
  const o = reqObj(x, "profile");
  return {
    displayName: reqString(o, "displayName", { max: 80 }),
    role: reqEnumOf(o, "role", PROFILE_ROLES),
    timezone: optString(o, "timezone", { max: 64 }),
    age: o["age"] === undefined || o["age"] === null ? null : reqInt(o, "age", { min: 13, max: 120 }),
    gender: nullString(o, "gender", { max: 24 }),
    birthdate: nullString(o, "birthdate", { max: 10, pattern: /^\d{4}-\d{2}-\d{2}$/ }),
  };
}
