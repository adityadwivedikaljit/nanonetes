// shared/enums.ts — the platform's closed vocabularies (standards §11.1).
//
// THE PATTERN (every enum in NanoNetes follows this shape):
//   1. `as const` map  — the single source of truth, runtime values included
//   2. derived union   — the compile-time type, never widened to string
//   3. is* guard       — the ONLY door a raw JSON/network string may enter through
//   4. label map       — display names, keyed exhaustively by the union
//
// Values here MIRROR PRODUCTION TRUTH: FeatureFlag is roster/features.json's key
// set (B6); LeadStage + LEAD_STAGE_RANK mirror stageOrder in
// scripts/build-crm-data.mjs:408. When the data files change, these change with
// them — one source per fact (§13.7 of context.md).

// ---------------------------------------------------------------------------
// FeatureFlag — the B6 per-site switchboard keys (roster/features.json)
// ---------------------------------------------------------------------------
export const FEATURE_FLAGS = {
  booking: "booking",
  crisisNote: "crisisNote",
  fees: "fees",
  faq: "faq",
  testimonialsSlot: "testimonialsSlot",
  blogLink: "blogLink",
} as const;

export type FeatureFlag = (typeof FEATURE_FLAGS)[keyof typeof FEATURE_FLAGS];

export const FEATURE_FLAG_VALUES: readonly FeatureFlag[] =
  Object.values(FEATURE_FLAGS);

export const FEATURE_FLAG_LABELS: Record<FeatureFlag, string> = {
  booking: "Booking actions",
  crisisNote: "Crisis note",
  fees: "Fees",
  faq: "FAQ",
  testimonialsSlot: "Testimonials slot",
  blogLink: "Blog link",
};

export function isFeatureFlag(x: unknown): x is FeatureFlag {
  return (
    typeof x === "string" &&
    (FEATURE_FLAG_VALUES as readonly string[]).includes(x)
  );
}

/** Parse a raw feature-flag key from JSON with an explicit failure path. */
export function featureFlagFromRaw(x: unknown): FeatureFlag {
  if (isFeatureFlag(x)) return x;
  throw new Error(`unknown feature flag: ${JSON.stringify(x)}`);
}

// ---------------------------------------------------------------------------
// LeadStage — the CRM pipeline (7 stages; rank order matches the grid sort)
// ---------------------------------------------------------------------------
export const LEAD_STAGES = [
  "paying",
  "built",
  "negotiating",
  "queued",
  "contacted",
  "new",
  "lost",
] as const;

export type LeadStage = (typeof LEAD_STAGES)[number];

/** Lower rank sorts first — identical to build-crm-data.mjs stageOrder. */
export const LEAD_STAGE_RANK: Record<LeadStage, number> = {
  paying: 0,
  built: 1,
  negotiating: 2,
  queued: 3,
  contacted: 4,
  new: 5,
  lost: 6,
};

export const LEAD_STAGE_LABELS: Record<LeadStage, string> = {
  paying: "Paying",
  built: "Website built",
  negotiating: "Negotiating",
  queued: "Queued",
  contacted: "Contacted",
  new: "New",
  lost: "Lost",
};

export function isLeadStage(x: unknown): x is LeadStage {
  return (
    typeof x === "string" && (LEAD_STAGES as readonly string[]).includes(x)
  );
}

// ---------------------------------------------------------------------------
// InstrumentModality — MindLink's vocabulary (deliberately left open)
//
// The battery instruments will each declare exactly one modality when Phase 4d
// types the runner. The `measure` member is real today (every current instrument
// measures); inhibit/stimulate are MindLink's future actions and the CEO owns
// their naming — see the TODO below. Do not add members on your own authority.
// ---------------------------------------------------------------------------
export const INSTRUMENT_MODALITIES = {
  measure: "measure",
  // TODO(CEO — Aditya): MindLink's action vocabulary. Candidates seen in the
  // charter: "inhibit" | "stimulate". Name them (or rename this whole map) and
  // the compiler will point at every switch that must learn the new members.
} as const;

export type InstrumentModality =
  (typeof INSTRUMENT_MODALITIES)[keyof typeof INSTRUMENT_MODALITIES];

// ---------------------------------------------------------------------------
// Exhaustiveness — end every switch over an enum with assertNever(x); adding
// an enum member then becomes a compile error at every site that must care.
// ---------------------------------------------------------------------------
export function assertNever(x: never, context = "exhaustive switch"): never {
  throw new Error(`unhandled member in ${context}: ${String(x)}`);
}
