// shared/models/lead.ts — the CRM lead, seed + overlay merged shape.
// Sources of truth: worker.js CrmEditSchema (the editable fields and their
// bounds), the generated seed ocean (workers/api/src/data/leads-crm.js), and
// crmMerged()'s merge law. `id` is branded LeadId — the compile-time kill for
// report 010 §4's union-find id collapse.
//
// Deliberate exception to §11.1: `source` stays a plain string. It is an OPEN
// vocabulary — the compiler writes labels like "queued whatsapp csv" from CSV
// free text — and faking closure would lie. Closed enums: stage, priority.

import { leadId, type LeadId } from "../ids.ts";
import {
  optInt,
  optString,
  reqEnumOf,
  reqObj,
  reqString,
} from "../parse.ts";
import { type LeadStage } from "../enums.ts";

export const LEAD_PRIORITIES = ["high", "normal", "low"] as const;
export type LeadPriority = (typeof LEAD_PRIORITIES)[number];

export interface Lead {
  readonly id: LeadId;
  readonly name: string;
  readonly business: string;
  readonly profession: string;
  readonly city: string;
  /** Google-style rating string ("4.9") or "". */
  readonly rating: string;
  readonly phone: string;
  readonly instagram: string;
  readonly website: string;
  readonly facebook: string;
  readonly linkedin: string;
  readonly practo: string;
  readonly email: string;
  readonly digitalGap: string;
  readonly pitch: string;
  readonly notes: string;
  readonly stage: LeadStage;
  readonly priority: LeadPriority;
  /** YYYY-MM-DD follow-up, or null (≤10 chars by schema). */
  readonly nextFollowUp: string | null;
  readonly lastContact: string | null;
  /** Deal value in ₹. */
  readonly value: number;
  /** Open label from the CRM compiler (see the header note). */
  readonly source: string;
  /** True when a D1/KV overlay has touched the seed row (crmMerged). */
  readonly edited: boolean;
}

/** Parse any merged-lead JSON: a seed row, an overlay-merged row, or a CRM-native lead. */
export function leadFromRaw(x: unknown): Lead {
  const o = reqObj(x, "lead");
  const date = (k: string): string | null => {
    const v = o[k];
    if (v === undefined || v === null || v === "") return null;
    return reqString(o, k, { max: 10 });
  };
  return {
    id: leadId(reqString(o, "id")),
    name: reqString(o, "name", { max: 140 }),
    business: optString(o, "business", { max: 140 }) ?? "",
    profession: optString(o, "profession", { max: 120 }) ?? "",
    city: optString(o, "city", { max: 120 }) ?? "",
    rating: optString(o, "rating", { max: 8 }) ?? "",
    phone: optString(o, "phone", { max: 24 }) ?? "",
    instagram: optString(o, "instagram", { max: 300 }) ?? "",
    website: optString(o, "website", { max: 300 }) ?? "",
    facebook: optString(o, "facebook", { max: 300 }) ?? "",
    linkedin: optString(o, "linkedin", { max: 300 }) ?? "",
    practo: optString(o, "practo", { max: 300 }) ?? "",
    email: optString(o, "email", { max: 160 }) ?? "",
    digitalGap: optString(o, "digitalGap", { max: 200 }) ?? "",
    pitch: optString(o, "pitch", { max: 500 }) ?? "",
    notes: optString(o, "notes", { max: 4000 }) ?? "",
    stage: reqEnumOf(o, "stage", [
      "new",
      "contacted",
      "queued",
      "negotiating",
      "built",
      "paying",
      "lost",
    ] as const satisfies readonly LeadStage[]),
    priority: reqEnumOf(o, "priority", LEAD_PRIORITIES),
    nextFollowUp: date("nextFollowUp"),
    lastContact: date("lastContact"),
    value: optInt(o, "value", { min: 0, max: 2_000_000_000 }) ?? 0,
    source: optString(o, "source", { max: 120 }) ?? "",
    edited: o["edited"] === 1 || o["edited"] === true,
  };
}
