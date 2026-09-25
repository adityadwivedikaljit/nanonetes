-- 0001_init.sql — the platform's seven tables (platform-plan §C1, backend-and-auth §3).
-- Conventions: TEXT uuid primary keys (minted by the API), INTEGER unix seconds for
-- timestamps, JSON payload columns validated at the boundary before insert.
-- Foreign keys are ON (enforced by D1/SQLite at connection level).

CREATE TABLE users (
  id           TEXT PRIMARY KEY,
  firebase_uid TEXT UNIQUE,
  email        TEXT NOT NULL UNIQUE,
  is_admin     INTEGER NOT NULL DEFAULT 0,
  is_test      INTEGER NOT NULL DEFAULT 0,   -- seed bots (C4): never billable, wipeable
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);

CREATE TABLE profiles (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id),
  display_name TEXT NOT NULL,
  role         TEXT NOT NULL CHECK (role IN ('therapist', 'patient', 'researcher', 'admin')),
  timezone     TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);
CREATE INDEX idx_profiles_user ON profiles(user_id);

-- One row per battery run / questionnaire completion (C2 writes here).
CREATE TABLE results (
  id             TEXT PRIMARY KEY,
  user_id        TEXT NOT NULL REFERENCES users(id),
  instrument     TEXT NOT NULL,             -- battery slug or form id
  battery_run_id TEXT,                      -- groups instruments of one run
  payload        TEXT NOT NULL,             -- JSON, boundary-validated
  created_at     INTEGER NOT NULL
);
CREATE INDEX idx_results_user_created ON results(user_id, created_at DESC);
CREATE INDEX idx_results_instrument ON results(instrument);

-- Share links: /s/<token>, revocable, expiring (C2).
CREATE TABLE shares (
  id         TEXT PRIMARY KEY,
  token      TEXT NOT NULL UNIQUE,
  result_id  TEXT NOT NULL REFERENCES results(id),
  created_by TEXT NOT NULL REFERENCES users(id),
  expires_at INTEGER,
  revoked_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_shares_result ON shares(result_id);

CREATE TABLE appointments (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id),      -- the patient
  therapist_id TEXT NOT NULL REFERENCES users(id),      -- the therapist
  scheduled_at INTEGER NOT NULL,
  status       TEXT NOT NULL DEFAULT 'scheduled'
               CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')),
  notes        TEXT,
  created_at   INTEGER NOT NULL
);
CREATE INDEX idx_appointments_therapist_time ON appointments(therapist_id, scheduled_at DESC);
CREATE INDEX idx_appointments_patient_time ON appointments(user_id, scheduled_at DESC);

-- C3 form builder: therapist-authored schema, share-token completion.
CREATE TABLE forms (
  id         TEXT PRIMARY KEY,
  owner_id   TEXT NOT NULL REFERENCES users(id),
  title      TEXT NOT NULL,
  schema     TEXT NOT NULL,                  -- JSON: fields, types, options
  revoked_at INTEGER,                        -- soft delete
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_forms_owner ON forms(owner_id);

CREATE TABLE form_responses (
  id           TEXT PRIMARY KEY,
  form_id      TEXT NOT NULL REFERENCES forms(id),
  patient_ref  TEXT,                          -- share-token identity (no login required)
  payload      TEXT NOT NULL,                 -- JSON, boundary-validated
  submitted_at INTEGER NOT NULL
);
CREATE INDEX idx_form_responses_form ON form_responses(form_id, submitted_at DESC);
