// shared/models/interaction.ts — the CRM Interaction (W2, brief 016).
// One touchpoint between us and a lead: a WhatsApp message, a call, an
// Instagram DM, a meeting — with its own per-event notes (the CEO: "If I am
// calling them multiple times, then notes for each time").
//
// Design synthesis (research of record: report 030 §2):
//   • HubSpot Engagement  — ONE unified object discriminated by `type`;
//     associations to the contact. We take the unity: one Interaction row,
//     discriminated by `platform`.
//   • Pipedrive Activity  — `type` + `done` + `due_date` + `note`. We take
//     `done`: an interaction with done=false is a PLANNED touch (a scheduled
//     call), which gives the follow-up chip a data backbone later without a
//     second entity.
//   • Salesforce Task/Event split is a permission-model artifact — a
//     single-owner CRM does not need it.
//   • Notion CRM pattern  — the timeline is a relation view + a "last touch"
//     rollup; our drawer timeline is that view, and `done`/`occurredAt` are
//     the rollup inputs.
//
// Association is strictly one lead per interaction (our CRM has no
// companies/deals layer yet) — the lead_id is the whole association.

import { interactionId, type InteractionId, type LeadId } from "../ids.ts";
import { reqBool, reqEnumOf, reqInt, reqObj, optString, reqString } from "../parse.ts";

/** The platforms a touchpoint can happen on. `other` catches the rest. */
export const INTERACTION_PLATFORMS = [
  "whatsapp",
  "call",
  "instagram",
  "linkedin",
  "practo",
  "email",
  "meet",
  "inperson",
  "other",
] as const;

export type InteractionPlatform = (typeof INTERACTION_PLATFORMS)[number];

export const INTERACTION_PLATFORM_LABELS: Record<InteractionPlatform, string> = {
  whatsapp: "WhatsApp",
  call: "Call",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  practo: "Practo",
  email: "Email",
  meet: "Meeting",
  inperson: "In person",
  other: "Other",
};

/** Who initiated: us (out) or the lead (in). */
export const INTERACTION_DIRECTIONS = ["out", "in"] as const;
export type InteractionDirection = (typeof INTERACTION_DIRECTIONS)[number];

export interface Interaction {
  readonly id: InteractionId;
  readonly leadId: LeadId;
  readonly platform: InteractionPlatform;
  readonly direction: InteractionDirection;
  /** One-line subject ("M1 sent", "Asked for domain preference"). */
  readonly subject: string;
  /** Per-event notes — the whole point of W2. */
  readonly notes: string;
  /** When the touch happened (or is planned), YYYY-MM-DD. */
  readonly occurredAt: string;
  /** false = planned touch (Pipedrive's open activity); true = happened. */
  readonly done: boolean;
  readonly createdBy: string;
  readonly createdAt: number;
  readonly updatedAt: number;
}

/** Parse one interaction row (D1 row JSON-ified, or an API response body). */
export function interactionFromRaw(x: unknown): Interaction {
  const o = reqObj(x, "interaction");
  return {
    id: interactionId(reqString(o, "id")),
    leadId: reqString(o, "leadId", { max: 24 }) as LeadId,
    platform: reqEnumOf(o, "platform", INTERACTION_PLATFORMS),
    direction: reqEnumOf(o, "direction", INTERACTION_DIRECTIONS),
    subject: optString(o, "subject", { max: 140 }) ?? "",
    notes: optString(o, "notes", { max: 4000 }) ?? "",
    occurredAt: reqString(o, "occurredAt", { max: 10 }),
    done: reqBool(o, "done"),
    createdBy: optString(o, "createdBy", { max: 64 }) ?? "",
    createdAt: reqInt(o, "createdAt", { min: 0 }),
    updatedAt: reqInt(o, "updatedAt", { min: 0 }),
  };
}
