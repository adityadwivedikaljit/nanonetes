-- 0006 — CRM interactions (W2, brief 016: "Create something called Interaction
-- which takes in Platform" + per-event notes).
--
-- One row = one touchpoint with a lead (WhatsApp/call/Instagram/meeting/…),
-- Pipedrive-Activity semantics: done=false is a PLANNED touch, done=true has
-- happened. Association is strictly one lead per interaction (crm_interactions
-- is to leads what HubSpot engagements are to contacts).
--
-- These rows are first-class records (NOT seed overlays): the seed never
-- contains interactions, so DELETE is a hard delete — the crm_edits tombstone
-- law does not apply here.
CREATE TABLE IF NOT EXISTS crm_interactions (
  id TEXT PRIMARY KEY,
  lead_id TEXT NOT NULL,
  platform TEXT NOT NULL,
  direction TEXT NOT NULL DEFAULT 'out',
  subject TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  occurred_at TEXT NOT NULL DEFAULT '',
  done INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_crm_interactions_lead
  ON crm_interactions (lead_id, occurred_at DESC, created_at DESC);
