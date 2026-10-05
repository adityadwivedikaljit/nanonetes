// shared/ids.ts — branded identifiers.
//
// A branded id is a string the compiler refuses to mix up with any other
// string. This is the compile-time kill for the union-find collapse Priya
// documented in report 010 §4 — string lead ids keyed against numeric array
// indices merged the whole ocean into one lead; with `LeadId` distinct from
// `number` and from plain `string`, that program does not compile.
//
// Grammar of each brand mirrors its production validator (worker.js schemas,
// db.js mintShareToken) — one source per fact.

import { ParseError } from "./parse.ts";

declare const brand: unique symbol;
export type Brand<T, B extends string> = T & { readonly [brand]: B };

/** Pattern each brand's raw string must satisfy before it becomes the brand. */
type BrandSpec = { readonly pattern: RegExp; readonly what: string };

function branded(spec: BrandSpec, x: unknown): string {
  if (typeof x !== "string" || !spec.pattern.test(x)) {
    throw new ParseError(`${spec.what}: malformed id ${JSON.stringify(x)}`);
  }
  return x;
}

/** CRM lead id — seed ids are `L…`, CRM-native ids are `N` + 12 hex (worker.js). */
export type LeadId = Brand<string, "LeadId">;
const LEAD_ID: BrandSpec = { pattern: /^[LN][A-Za-z0-9]{4,16}$/, what: "lead id" };
export function leadId(x: unknown): LeadId {
  return branded(LEAD_ID, x) as LeadId;
}

/** CRM interaction id — `I` + 12 hex (worker.ts POST /api/admin/crm/interactions). */
export type InteractionId = Brand<string, "InteractionId">;
const INTERACTION_ID: BrandSpec = { pattern: /^I[A-Za-z0-9]{4,16}$/, what: "interaction id" };
export function interactionId(x: unknown): InteractionId {
  return branded(INTERACTION_ID, x) as InteractionId;
}

/** Capability token — 22 chars base64url, 128 bits (db.js mintShareToken). */
export type CapabilityToken = Brand<string, "CapabilityToken">;
const TOKEN: BrandSpec = { pattern: /^[A-Za-z0-9_-]{22}$/, what: "capability token" };
export function capabilityToken(x: unknown): CapabilityToken {
  return branded(TOKEN, x) as CapabilityToken;
}

/** Instrument slug — lowercase/digits/dashes (ResultSchema's own pattern). */
export type InstrumentId = Brand<string, "InstrumentId">;
const INSTRUMENT: BrandSpec = { pattern: /^[a-z0-9-]{1,64}$/, what: "instrument id" };
export function instrumentId(x: unknown): InstrumentId {
  return branded(INSTRUMENT, x) as InstrumentId;
}

/** Therapist site slug (roster key). */
export type SiteSlug = Brand<string, "SiteSlug">;
const SLUG: BrandSpec = { pattern: /^[a-z0-9-]{1,64}$/, what: "site slug" };
export function siteSlug(x: unknown): SiteSlug {
  return branded(SLUG, x) as SiteSlug;
}

/** Section id inside a therapist page (sections-registry / hide markers). */
export type SectionId = Brand<string, "SectionId">;
export function sectionId(x: unknown): SectionId {
  return branded(SLUG, x) as SectionId;
}

/** Internal user id (D1 users.id, a UUID; impersonation target ≤64 chars). */
export type UserId = Brand<string, "UserId">;
const USER: BrandSpec = { pattern: /^.{1,64}$/, what: "user id" };
export function userId(x: unknown): UserId {
  return branded(USER, x) as UserId;
}
