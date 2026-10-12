-- 0007 — CRM vocabularies as DATA (the CEO, 2026-10-10: edit/add/remove the
-- categorical values — stage, priority — right within the column header).
-- One row = one value of one kind. The CRM renders chips, kanban columns and
-- dropdowns from this table (fetched via GET /api/admin/crm/vocab), falling
-- back to the built-in defaults for any kind with no rows.
CREATE TABLE IF NOT EXISTS crm_vocab (
  kind TEXT NOT NULL,            -- 'stage' | 'priority'
  id TEXT NOT NULL,              -- the machine id ('queued', 'high', …)
  label TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '',
  rank INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (kind, id)
);
INSERT OR REPLACE INTO crm_vocab (kind, id, label, color, rank) VALUES
  ('stage', 'paying',      'Paying',      '#166534', 0),
  ('stage', 'built',       'Site built',  '#15803D', 1),
  ('stage', 'negotiating', 'Negotiating', '#0F766E', 2),
  ('stage', 'queued',      'Queued',      '#2563EB', 3),
  ('stage', 'contacted',   'Contacted',   '#0E7490', 4),
  ('stage', 'new',         'New',         '#64748B', 5),
  ('stage', 'lost',        'Lost',        '#94A3B8', 6),
  ('priority', 'high',     'High',        '#C6392E', 0),
  ('priority', 'normal',   'Normal',      '#B45309', 1),
  ('priority', 'low',      'Low',         '#94A3B8', 2);
