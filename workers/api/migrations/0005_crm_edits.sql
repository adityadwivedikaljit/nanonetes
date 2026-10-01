-- 0005 — CRM edit overlays (sales-ops rewrite, 2026-10-01).
--
-- The compiled lead dataset (scripts/build-crm-data.mjs → data/leads-crm.js)
-- stays the immutable, regenerable seed. This table holds per-lead edits
-- merged field-wise over the seed by id at read time:
--   patch   = JSON object of edited fields only (never the whole lead)
--   deleted = tombstone; the row disappears from GET /api/admin/crm/leads
--   ids unknown to the seed are leads created inside the CRM — their full
--   body lives in patch.
-- One source of truth per fact: the seed owns compiled fields, this table
-- owns every human edit, git owns the seed's sources.
CREATE TABLE IF NOT EXISTS crm_edits (
  id TEXT PRIMARY KEY,
  patch TEXT NOT NULL DEFAULT '{}',
  deleted INTEGER NOT NULL DEFAULT 0,
  updated_by TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
