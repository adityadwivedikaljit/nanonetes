-- 0002_form_links.sql — C3: token-based completion links for forms.
-- A patient completes a questionnaire with NO login: the link token IS the
-- identity (patient_ref). Same capability-URL discipline as shares (C2):
-- random 128-bit token, owner-revocable, expiring, soft-deletable form.

CREATE TABLE form_links (
  id         TEXT PRIMARY KEY,
  token      TEXT NOT NULL UNIQUE,
  form_id    TEXT NOT NULL REFERENCES forms(id),
  created_by TEXT NOT NULL REFERENCES users(id),
  expires_at INTEGER,
  revoked_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_form_links_form ON form_links(form_id);
