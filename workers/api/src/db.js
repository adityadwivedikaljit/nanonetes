/**
 * D1 data layer — every query the endpoints need, in one readable place.
 * Boundaries: callers validate input BEFORE these run; these bind params
 * (never interpolate) and map rows to clean shapes.
 */

const nowSec = () => Math.floor(Date.now() / 1000);

/** @param {D1Database} db @param {{uid:string, email:string|null, isAdmin:boolean, isTest?:boolean, displayName?:string}} t */
export async function upsertUser(db, { uid, email, isAdmin, isTest = false, displayName }) {
  const t = nowSec();
  await db
    .prepare(
      `INSERT INTO users (id, firebase_uid, email, is_admin, is_test, created_at, updated_at)
       VALUES (?1, ?1, ?2, ?3, ?5, ?4, ?4)
       ON CONFLICT(firebase_uid) DO UPDATE SET email = ?2, is_admin = ?3, updated_at = ?4`
    )
    .bind(uid, email ?? `uid-${uid}@nanonetes.invalid`, isAdmin ? 1 : 0, t, isTest ? 1 : 0)
    .run();
  const user = await userByUid(db, uid);
  if (displayName) {
    await db
      .prepare(
        `INSERT INTO profiles (id, user_id, display_name, role, created_at, updated_at)
         VALUES (?1, ?2, ?3, 'therapist', ?4, ?4)
         ON CONFLICT(user_id) DO UPDATE SET display_name = ?3, updated_at = ?4`
      )
      .bind(crypto.randomUUID(), user.id, displayName, t)
      .run();
  }
  return user;
}

/** @param {D1Database} db @param {string} uid */
export async function userByUid(db, uid) {
  return db.prepare("SELECT id, email, is_admin, is_test, created_at FROM users WHERE firebase_uid = ?1").bind(uid).first() ?? null;
}

/** @param {D1Database} db @param {string} id */
export async function userById(db, id) {
  return db.prepare("SELECT id, email, is_admin, is_test, created_at FROM users WHERE id = ?1").bind(id).first() ?? null;
}

/** @param {D1Database} db @param {string} userId */
export async function getProfile(db, userId) {
  return db.prepare("SELECT id, display_name, role, timezone, age, gender, birthdate, created_at, updated_at FROM profiles WHERE user_id = ?1").bind(userId).first() ?? null;
}

/**
 * @param {D1Database} db @param {string} userId
 * @param {{displayName:string, role:string, timezone?:string, age?:number|null, gender?:string|null, birthdate?:string|null}} p
 */
export async function upsertProfile(db, userId, { displayName, role, timezone = "Asia/Kolkata", age = null, gender = null, birthdate = null }) {
  const t = nowSec();
  await db
    .prepare(
      `INSERT INTO profiles (id, user_id, display_name, role, timezone, age, gender, birthdate, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)
       ON CONFLICT(user_id) DO UPDATE SET display_name = ?3, role = ?4, timezone = ?5, age = ?6, gender = ?7, birthdate = ?8, updated_at = ?9`
    )
    .bind(crypto.randomUUID(), userId, displayName, role, timezone, age ?? null, gender ?? null, birthdate ?? null, t)
    .run();
  return getProfile(db, userId);
}

/** @param {D1Database} db @param {string} userId @param {{instrument:string, batteryRunId?:string, payload:unknown}} r */
export async function insertResult(db, userId, { instrument, batteryRunId, payload }) {
  const id = crypto.randomUUID();
  const t = nowSec();
  await db
    .prepare("INSERT INTO results (id, user_id, instrument, battery_run_id, payload, created_at) VALUES (?1,?2,?3,?4,?5,?6)")
    .bind(id, userId, instrument, batteryRunId ?? null, JSON.stringify(payload), t)
    .run();
  return { id, createdAt: t };
}

/** @param {D1Database} db @param {string} userId @param {{limit:number, instrument?:string}} q */
export async function listResults(db, userId, { limit, instrument }) {
  const where = instrument ? "user_id = ?1 AND instrument = ?2" : "user_id = ?1";
  const binds = instrument ? [userId, instrument, limit] : [userId, limit];
  const rows = await db
    .prepare(`SELECT id, instrument, battery_run_id, payload, created_at FROM results WHERE ${where} ORDER BY created_at DESC LIMIT ?${instrument ? 3 : 2}`)
    .bind(...binds)
    .all();
  return (rows.results ?? []).map((r) => ({ ...r, payload: JSON.parse(r.payload) }));
}

// ---- shares (C2): capability links /s/<token>, owner-revocable, expiring ----

/** 128 bits of entropy, base64url — 22 chars, URL-safe, no padding (mandate: no PHI in URLs, tokens random 128-bit). */
export function mintShareToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * Create a share for a result the caller owns. Ownership is checked here
 * (the FK alone would let any session share anyone's result).
 * @param {D1Database} db @param {string} userId
 * @param {{resultId: string, ttlSec?: number|null}} s
 * @returns {Promise<{id: string, token: string, expiresAt: number|null, createdAt: number} | null>}
 *          null when the result does not exist or is not the caller's.
 */
export async function createShare(db, userId, { resultId, ttlSec = null }) {
  const owned = await db.prepare("SELECT id, instrument FROM results WHERE id = ?1 AND user_id = ?2").bind(resultId, userId).first();
  if (!owned) return null;
  const id = crypto.randomUUID();
  const token = mintShareToken();
  const t = nowSec();
  await db
    .prepare("INSERT INTO shares (id, token, result_id, created_by, expires_at, created_at) VALUES (?1,?2,?3,?4,?5,?6)")
    .bind(id, token, resultId, userId, ttlSec ? t + ttlSec : null, t)
    .run();
  // Row-shaped (snake_case) to match listSharesByOwner rows — the API's
  // publicShare() maps either through the same serializer.
  return { id, token, instrument: owned.instrument, result_id: resultId, created_by: userId, expires_at: ttlSec ? t + ttlSec : null, revoked_at: null, created_at: t };
}

/** Owner's shares, newest first, with the instrument they point at. */
export async function listSharesByOwner(db, userId, { limit = 50 } = {}) {
  const rows = await db
    .prepare(
      `SELECT s.id, s.token, s.result_id, s.expires_at, s.revoked_at, s.created_at, r.instrument
       FROM shares s JOIN results r ON r.id = s.result_id
       WHERE s.created_by = ?1 ORDER BY s.created_at DESC LIMIT ?2`
    )
    .bind(userId, limit)
    .all();
  return rows.results ?? [];
}

/**
 * A share ONLY when it is live: never revoked, never expired. Revoked and
 * expired and never-existed are deliberately the same "not found" to callers.
 * @returns {Promise<{id: string, instrument: string, batteryRunId: string|null, payload: unknown, createdAt: number, expiresAt: number|null} | null>}
 */
export async function liveShareByToken(db, token, atSec = nowSec()) {
  const row = await db
    .prepare(
      `SELECT r.instrument, r.battery_run_id, r.payload, r.created_at, s.expires_at
       FROM shares s JOIN results r ON r.id = s.result_id
       WHERE s.token = ?1 AND s.revoked_at IS NULL AND (s.expires_at IS NULL OR s.expires_at > ?2)`
    )
    .bind(token, atSec)
    .first();
  return row ? { instrument: row.instrument, batteryRunId: row.battery_run_id, payload: JSON.parse(row.payload), createdAt: row.created_at, expiresAt: row.expires_at } : null;
}

/** Revoke — only by the owner. Returns the revoked share or null (not found / not yours). */
export async function revokeShare(db, userId, shareId) {
  const t = nowSec();
  const row = await db
    .prepare("UPDATE shares SET revoked_at = ?3 WHERE id = ?1 AND created_by = ?2 AND revoked_at IS NULL RETURNING id, token")
    .bind(shareId, userId, t)
    .first();
  return row ? { id: row.id, token: row.token, revokedAt: t } : null;
}

// ---- forms (C3): therapist-authored questionnaires, token completion ----

/** Same 128-bit capability tokens as shares — one entropy discipline fleet-wide. */
export const mintFormToken = mintShareToken;

const FORM_ROW = "id, owner_id, title, schema, revoked_at, created_at, updated_at";

/** @param {D1Database} db @param {string} ownerId @param {{title: string, fields: unknown[]}} f */
export async function createForm(db, ownerId, { title, fields }) {
  const id = crypto.randomUUID();
  const t = nowSec();
  await db
    .prepare("INSERT INTO forms (id, owner_id, title, schema, created_at, updated_at) VALUES (?1,?2,?3,?4,?5,?5)")
    .bind(id, ownerId, title, JSON.stringify(fields), t)
    .run();
  return { id, title, fields, createdAt: t };
}

/** @param {D1Database} db @param {string} ownerId @param {{limit?: number}} q */
export async function listFormsByOwner(db, ownerId, { limit = 100 } = {}) {
  // List view: no schema blobs — field counts only, via json_array_length.
  const rows = await db
    .prepare(
      `SELECT id, title, json_array_length(schema) AS field_count, created_at
       FROM forms WHERE owner_id = ?1 AND revoked_at IS NULL ORDER BY created_at DESC LIMIT ?2`
    )
    .bind(ownerId, limit)
    .all();
  return (rows.results ?? []).map((r) => ({ id: r.id, title: r.title, fieldCount: r.field_count, createdAt: r.created_at }));
}

/**
 * Full form — only when the caller owns it and it is not soft-deleted.
 * @returns {Promise<{id: string, title: string, fields: unknown[], createdAt: number} | null>}
 */
export async function ownedFormById(db, ownerId, formId) {
  const row = await db
    .prepare(`SELECT ${FORM_ROW} FROM forms WHERE id = ?1 AND owner_id = ?2 AND revoked_at IS NULL`)
    .bind(formId, ownerId)
    .first();
  return row ? { id: row.id, title: row.title, fields: JSON.parse(row.schema), createdAt: row.created_at } : null;
}

/** Soft delete — links die with it (liveFormLink joins forms.revoked_at IS NULL). */
export async function revokeForm(db, ownerId, formId) {
  const t = nowSec();
  const row = await db
    .prepare("UPDATE forms SET revoked_at = ?3 WHERE id = ?1 AND owner_id = ?2 AND revoked_at IS NULL RETURNING id")
    .bind(formId, ownerId, t)
    .first();
  return row ? { id: row.id, revokedAt: t } : null;
}

/** Create a completion link for a form the caller owns. Row-shaped like shares. */
export async function createFormLink(db, ownerId, formId, { ttlSec = null } = {}) {
  const owned = await db.prepare("SELECT id FROM forms WHERE id = ?1 AND owner_id = ?2 AND revoked_at IS NULL").bind(formId, ownerId).first();
  if (!owned) return null;
  const id = crypto.randomUUID();
  const token = mintFormToken();
  const t = nowSec();
  await db
    .prepare("INSERT INTO form_links (id, token, form_id, created_by, expires_at, created_at) VALUES (?1,?2,?3,?4,?5,?6)")
    .bind(id, token, formId, ownerId, ttlSec ? t + ttlSec : null, t)
    .run();
  return { id, token, form_id: formId, created_by: ownerId, expires_at: ttlSec ? t + ttlSec : null, revoked_at: null, created_at: t };
}

export async function listFormLinksByOwner(db, ownerId, formId) {
  const rows = await db
    .prepare("SELECT id, token, form_id, expires_at, revoked_at, created_at FROM form_links WHERE created_by = ?1 AND form_id = ?2 ORDER BY created_at DESC")
    .bind(ownerId, formId)
    .all();
  return rows.results ?? [];
}

/** Revoke a completion link — only by its owner. */
export async function revokeFormLink(db, ownerId, linkId) {
  const t = nowSec();
  const row = await db
    .prepare("UPDATE form_links SET revoked_at = ?3 WHERE id = ?1 AND created_by = ?2 AND revoked_at IS NULL RETURNING id")
    .bind(linkId, ownerId, t)
    .first();
  return row ? { id: row.id, revokedAt: t } : null;
}

/**
 * A LIVE completion link joined with its live form: the /f/<token> payload.
 * Revoked/expired link, soft-deleted form → same null (same 404 discipline).
 * @returns {Promise<{title: string, fields: unknown[], expiresAt: number|null} | null>}
 */
export async function liveFormByToken(db, token, atSec = nowSec()) {
  const row = await db
    .prepare(
      `SELECT f.id AS form_id, f.title, f.schema, l.expires_at
       FROM form_links l JOIN forms f ON f.id = l.form_id
       WHERE l.token = ?1 AND l.revoked_at IS NULL AND f.revoked_at IS NULL
         AND (l.expires_at IS NULL OR l.expires_at > ?2)`
    )
    .bind(token, atSec)
    .first();
  return row ? { formId: row.form_id, title: row.title, fields: JSON.parse(row.schema), expiresAt: row.expires_at } : null;
}

/** Store a completed response. patient_ref is the link token — identity without login. */
export async function insertFormResponse(db, token, { formId, payload }) {
  const id = crypto.randomUUID();
  const t = nowSec();
  await db
    .prepare("INSERT INTO form_responses (id, form_id, patient_ref, payload, submitted_at) VALUES (?1,?2,?3,?4,?5)")
    .bind(id, formId, token, JSON.stringify(payload), t)
    .run();
  return { id, submittedAt: t };
}

export async function listFormResponses(db, ownerId, formId, { limit = 200 } = {}) {
  const owned = await db.prepare("SELECT id FROM forms WHERE id = ?1 AND owner_id = ?2").bind(formId, ownerId).first();
  if (!owned) return null;
  const rows = await db
    .prepare("SELECT id, patient_ref, payload, submitted_at FROM form_responses WHERE form_id = ?1 ORDER BY submitted_at DESC LIMIT ?2")
    .bind(formId, limit)
    .all();
  return (rows.results ?? []).map((r) => ({ id: r.id, patientRef: r.patient_ref, payload: JSON.parse(r.payload), submittedAt: r.submitted_at }));
}

// ---- workspace (C3 remainder): result intakes + appointment stubs ----

/**
 * Intake a patient-shared result: resolves the LIVE share and snapshots it
 * into the therapist's view. Point-in-time semantics: a later revoke by the
 * patient kills the public link, not the therapist's already-received copy
 * (a clinical record must not silently un-exist).
 * @returns {Promise<{id: string, instrument: string, resultCreatedAt: number} | null | "dup">}
 *          null = token is not a live share; "dup" = already in this timeline.
 */
export async function intakeSharedResult(db, therapistId, token) {
  const live = await liveShareByToken(db, token);
  if (!live) return null;
  const t = nowSec();
  try {
    await db
      .prepare(
        `INSERT INTO result_intakes (id, therapist_id, share_token, instrument, result_created_at, payload, created_at)
         VALUES (?1,?2,?3,?4,?5,?6,?7)`
      )
      .bind(crypto.randomUUID(), therapistId, token, live.instrument, live.createdAt, JSON.stringify(live.payload), t)
      .run();
  } catch (e) {
    if (String(e).includes("UNIQUE")) return "dup";
    throw e;
  }
  return { instrument: live.instrument, resultCreatedAt: live.createdAt };
}

/** Therapist's received results, newest first — the per-patient timeline rows. */
export async function listResultIntakes(db, therapistId) {
  const rows = await db
    .prepare(
      `SELECT id, share_token, instrument, result_created_at, payload, created_at
       FROM result_intakes WHERE therapist_id = ?1 ORDER BY created_at DESC`
    )
    .bind(therapistId)
    .all();
  return (rows.results ?? []).map((r) => ({
    id: r.id,
    shareToken: r.share_token,
    instrument: r.instrument,
    resultCreatedAt: r.result_created_at,
    payload: JSON.parse(r.payload),
    createdAt: r.created_at,
  }));
}

export async function removeResultIntake(db, therapistId, intakeId) {
  const row = await db
    .prepare("DELETE FROM result_intakes WHERE id = ?1 AND therapist_id = ?2 RETURNING id")
    .bind(intakeId, therapistId)
    .first();
  return row ? { id: row.id } : null;
}

/** Create an appointment. Patient must already be a platform user (by email). */
export async function createAppointment(db, therapistId, { patientEmail, scheduledAt, notes }) {
  const patient = await db.prepare("SELECT id FROM users WHERE email = ?1").bind(patientEmail).first();
  if (!patient) return null;
  const id = crypto.randomUUID();
  const t = nowSec();
  await db
    .prepare("INSERT INTO appointments (id, user_id, therapist_id, scheduled_at, status, notes, created_at) VALUES (?1,?2,?3,?4,'scheduled',?5,?6)")
    .bind(id, patient.id, therapistId, scheduledAt, notes ?? null, t)
    .run();
  return { id, scheduledAt, status: "scheduled", notes: notes ?? null, createdAt: t };
}

export async function listAppointmentsByTherapist(db, therapistId) {
  const rows = await db
    .prepare(
      `SELECT a.id, a.scheduled_at, a.status, a.notes, a.created_at, u.email AS patient_email
       FROM appointments a JOIN users u ON u.id = a.user_id
       WHERE a.therapist_id = ?1 ORDER BY a.scheduled_at ASC`
    )
    .bind(therapistId)
    .all();
  return (rows.results ?? []).map((r) => ({
    id: r.id,
    scheduledAt: r.scheduled_at,
    status: r.status,
    notes: r.notes,
    createdAt: r.created_at,
    patientEmail: r.patient_email,
  }));
}

/** Transition an appointment's status — only its therapist, only forward states. */
export async function updateAppointmentStatus(db, therapistId, appointmentId, status) {
  const row = await db
    .prepare("UPDATE appointments SET status = ?3 WHERE id = ?1 AND therapist_id = ?2 AND status != ?3 RETURNING id, status")
    .bind(appointmentId, therapistId, status)
    .first();
  return row ? { id: row.id, status: row.status } : null;
}

/** @param {D1Database} db @returns {Promise<number>} existing is_test users */
export async function countTestBots(db) {
  const row = await db.prepare("SELECT COUNT(*) AS c FROM users WHERE is_test = 1").bind().first();
  return row ? row.c : 0;
}

/**
 * Wipe every seed bot (is_test = 1) and ALL their data, in FK-safe order.
 * Never touches a real user: the is_test column is the only switch.
 * @param {D1Database} db @returns {Promise<{ users: number, results: number, appointments: number, forms: number }>}
 */
export async function wipeTestBots(db) {
  const counts = { users: 0, results: 0, appointments: 0, forms: 0 };
  const testIds = (await db.prepare("SELECT id FROM users WHERE is_test = 1").bind().all()).results.map((r) => r.id);
  if (!testIds.length) return counts;
  const placeholders = testIds.map(() => "?").join(",");
  const idList = testIds;

  const run = async (sql) => (await db.prepare(sql).bind(...idList).run()).meta?.changes ?? 0;

  // responses + forms owned by bots
  counts.forms += await run(
    `DELETE FROM form_responses WHERE form_id IN (SELECT id FROM forms WHERE owner_id IN (${placeholders}))`);
  counts.forms += await run(`DELETE FROM forms WHERE owner_id IN (${placeholders})`);
  // intakes received by bot therapists / shares on bot results
  await db.prepare(`DELETE FROM result_intakes WHERE therapist_id IN (${placeholders})`).bind(...idList).run();
  counts.results += await run(
    `DELETE FROM shares WHERE result_id IN (SELECT id FROM results WHERE user_id IN (${placeholders}))`);
  counts.results += await run(`DELETE FROM results WHERE user_id IN (${placeholders})`);
  // appointments either direction (id list bound twice — both FK columns)
  counts.appointments += (await db.prepare(
    `DELETE FROM appointments WHERE user_id IN (${placeholders}) OR therapist_id IN (${placeholders})`
  ).bind(...idList, ...idList).run()).meta?.changes ?? 0;
  counts.users += await run(`DELETE FROM profiles WHERE user_id IN (${placeholders})`);
  counts.users += await run(`DELETE FROM users WHERE id IN (${placeholders})`);
  return counts;
}

/** @param {D1Database} db @param {number} limit */
export async function listUsers(db, limit) {
  const rows = await db
    .prepare("SELECT id, email, is_admin, is_test, created_at FROM users ORDER BY created_at DESC LIMIT ?1")
    .bind(limit)
    .all();
  return rows.results ?? [];
}
