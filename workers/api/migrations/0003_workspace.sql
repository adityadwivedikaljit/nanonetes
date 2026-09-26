-- 0003_workspace.sql — C3 remainder: therapist-side intake of patient-shared
-- results (the /s/<token> a patient sends lands as a point-in-time snapshot)
-- plus the workspace's appointment flow over the 0001 appointments table.

CREATE TABLE result_intakes (
  id                TEXT PRIMARY KEY,
  therapist_id      TEXT NOT NULL REFERENCES users(id),
  share_token       TEXT NOT NULL,           -- the /s/<token> the patient sent
  instrument        TEXT NOT NULL,
  result_created_at INTEGER NOT NULL,        -- when the patient actually ran it
  payload           TEXT NOT NULL,           -- snapshot at intake time
  created_at        INTEGER NOT NULL,
  UNIQUE(therapist_id, share_token, result_created_at)  -- pasting twice adds nothing
);
CREATE INDEX idx_result_intakes_therapist ON result_intakes(therapist_id, created_at DESC);
