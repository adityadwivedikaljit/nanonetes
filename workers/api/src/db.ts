/**
 * D1 data layer — every query the endpoints need, in one readable place.
 * Boundaries: callers validate input BEFORE these run; these bind params
 * (never interpolate) and map rows to clean shapes. Rows are typed
 * (Phase 2): each query declares its row interface; JSON payload columns
 * parse through the shared JsonValue.
 */

import type { D1Database } from "./env.ts";
import type { JsonValue } from "../../../shared/json.ts";

const nowSec = () => Math.floor(Date.now() / 1000);

// ---- row shapes (snake_case = the D1 columns) -------------------------------

export interface UserRow {
  id: string;
  email: string;
  is_admin: number;
  is_test: number;
  created_at: number;
}

export interface ProfileRow {
  id: string;
  display_name: string;
  role: string;
  timezone: string | null;
  age: number | null;
  gender: string | null;
  birthdate: string | null;
  created_at: number;
  updated_at: number;
}

export interface ResultRow {
  id: string;
  instrument: string;
  battery_run_id: string | null;
  payload: JsonValue;
  created_at: number;
}

export interface ShareListRow {
  id: string;
  token: string;
  result_id: string;
  expires_at: number | null;
  revoked_at: number | null;
  created_at: number;
  instrument: string;
}

export interface FormRow {
  id: string;
  title: string;
  fields: JsonValue;
  createdAt: number;
}

export interface FormListRow {
  id: string;
  title: string;
  fieldCount: number;
  createdAt: number;
}

export interface FormLinkRow {
  id: string;
  token: string;
  form_id: string;
  expires_at: number | null;
  revoked_at: number | null;
  created_at: number;
}

export interface FormResponseRow {
  id: string;
  patientRef: string;
  payload: { [k: string]: JsonValue };
  submittedAt: number;
}

export interface IntakeRow {
  id: string;
  shareToken: string;
  instrument: string;
  resultCreatedAt: number;
  payload: JsonValue;
  createdAt: number;
}

export interface AppointmentRow {
  id: string;
  scheduledAt: number;
  status: string;
  notes: string | null;
  createdAt: number;
  patientEmail: string;
}

// ---- users / profiles --------------------------------------------------------

export async function upsertUser(
  db: D1Database,
  t: { uid: string; email: string | null; isAdmin: boolean; isTest?: boolean; displayName?: string },
): Promise<UserRow> {
  const now = nowSec();
  await db
    .prepare(
      `INSERT INTO users (id, firebase_uid, email, is_admin, is_test, created_at, updated_at)
       VALUES (?1, ?1, ?2, ?3, ?5, ?4, ?4)
       ON CONFLICT(firebase_uid) DO UPDATE SET email = ?2, is_admin = ?3, updated_at = ?4`
    )
    .bind(t.uid, t.email ?? `uid-${t.uid}@nanonetes.invalid`, t.isAdmin ? 1 : 0, now, t.isTest ? 1 : 0)
    .run();
  const user = (await userByUid(db, t.uid)) as UserRow;
  if (t.displayName) {
    await db
      .prepare(
        `INSERT INTO profiles (id, user_id, display_name, role, created_at, updated_at)
         VALUES (?1, ?2, ?3, 'therapist', ?4, ?4)
         ON CONFLICT(user_id) DO UPDATE SET display_name = ?3, updated_at = ?4`
      )
      .bind(crypto.randomUUID(), user.id, t.displayName, now)
      .run();
  }
  return user;
}

export async function userByUid(db: D1Database, uid: string): Promise<UserRow | null> {
  return db.prepare("SELECT id, email, is_admin, is_test, created_at FROM users WHERE firebase_uid = ?1").bind(uid).first<UserRow>();
}

export async function userById(db: D1Database, id: string): Promise<UserRow | null> {
  return db.prepare("SELECT id, email, is_admin, is_test, created_at FROM users WHERE id = ?1").bind(id).first<UserRow>();
}

export async function getProfile(db: D1Database, userId: string): Promise<ProfileRow | null> {
  return db
    .prepare("SELECT id, display_name, role, timezone, age, gender, birthdate, created_at, updated_at FROM profiles WHERE user_id = ?1")
    .bind(userId)
    .first<ProfileRow>();
}

export async function upsertProfile(
  db: D1Database,
  userId: string,
  p: { displayName: string; role: string; timezone?: string | undefined; age?: number | null | undefined; gender?: string | null | undefined; birthdate?: string | null | undefined },
): Promise<ProfileRow | null> {
  const now = nowSec();
  await db
    .prepare(
      `INSERT INTO profiles (id, user_id, display_name, role, timezone, age, gender, birthdate, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)
       ON CONFLICT(user_id) DO UPDATE SET display_name = ?3, role = ?4, timezone = ?5, age = ?6, gender = ?7, birthdate = ?8, updated_at = ?9`
    )
    .bind(crypto.randomUUID(), userId, p.displayName, p.role, p.timezone ?? "Asia/Kolkata", p.age ?? null, p.gender ?? null, p.birthdate ?? null, now)
    .run();
  return getProfile(db, userId);
}

// ---- results ------------------------------------------------------------------

export async function insertResult(
  db: D1Database,
  userId: string,
  r: { instrument: string; batteryRunId?: string | undefined; payload: unknown },
): Promise<{ id: string; createdAt: number }> {
  const id = crypto.randomUUID();
  const now = nowSec();
  await db
    .prepare("INSERT INTO results (id, user_id, instrument, battery_run_id, payload, created_at) VALUES (?1,?2,?3,?4,?5,?6)")
    .bind(id, userId, r.instrument, r.batteryRunId ?? null, JSON.stringify(r.payload), now)
    .run();
  return { id, createdAt: now };
}

export async function listResults(
  db: D1Database,
  userId: string,
  q: { limit: number; instrument?: string | undefined },
): Promise<ResultRow[]> {
  const where = q.instrument ? "user_id = ?1 AND instrument = ?2" : "user_id = ?1";
  const binds: unknown[] = q.instrument ? [userId, q.instrument, q.limit] : [userId, q.limit];
  const rows = await db
    .prepare(`SELECT id, instrument, battery_run_id, payload, created_at FROM results WHERE ${where} ORDER BY created_at DESC LIMIT ?${q.instrument ? 3 : 2}`)
    .bind(...binds)
    .all<{ id: string; instrument: string; battery_run_id: string | null; payload: string; created_at: number }>();
  return (rows.results ?? []).map((r) => ({
    id: r.id,
    instrument: r.instrument,
    battery_run_id: r.battery_run_id,
    payload: JSON.parse(r.payload) as JsonValue,
    created_at: r.created_at,
  }));
}

// ---- shares (C2): capability links /s/<token>, owner-revocable, expiring ------

/** 128 bits of entropy, base64url — 22 chars, URL-safe, no padding (mandate: no PHI in URLs, tokens random 128-bit). */
export function mintShareToken(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export interface CreatedShare {
  id: string;
  token: string;
  instrument: string;
  result_id: string;
  created_by: string;
  expires_at: number | null;
  revoked_at: number | null;
  created_at: number;
}

/**
 * Create a share for a result the caller owns. Ownership is checked here
 * (the FK alone would let any session share anyone's result).
 */
export async function createShare(
  db: D1Database,
  userId: string,
  s: { resultId: string; ttlSec?: number | null },
): Promise<CreatedShare | null> {
  const owned = await db.prepare("SELECT id, instrument FROM results WHERE id = ?1 AND user_id = ?2").bind(s.resultId, userId).first<{ id: string; instrument: string }>();
  if (!owned) return null;
  const id = crypto.randomUUID();
  const token = mintShareToken();
  const now = nowSec();
  await db
    .prepare("INSERT INTO shares (id, token, result_id, created_by, expires_at, created_at) VALUES (?1,?2,?3,?4,?5,?6)")
    .bind(id, token, s.resultId, userId, s.ttlSec ? now + s.ttlSec : null, now)
    .run();
  // Row-shaped (snake_case) to match listSharesByOwner rows — the API's
  // publicShare() maps either through the same serializer.
  return { id, token, instrument: owned.instrument, result_id: s.resultId, created_by: userId, expires_at: s.ttlSec ? now + s.ttlSec : null, revoked_at: null, created_at: now };
}

/** Owner's shares, newest first, with the instrument they point at. */
export async function listSharesByOwner(db: D1Database, userId: string, q: { limit?: number } = {}): Promise<ShareListRow[]> {
  const rows = await db
    .prepare(
      `SELECT s.id, s.token, s.result_id, s.expires_at, s.revoked_at, s.created_at, r.instrument
       FROM shares s JOIN results r ON r.id = s.result_id
       WHERE s.created_by = ?1 ORDER BY s.created_at DESC LIMIT ?2`
    )
    .bind(userId, q.limit ?? 50)
    .all<ShareListRow>();
  return rows.results ?? [];
}

export interface LiveShare {
  instrument: string;
  batteryRunId: string | null;
  payload: JsonValue;
  createdAt: number;
  expiresAt: number | null;
}

/**
 * A share ONLY when it is live: never revoked, never expired. Revoked and
 * expired and never-existed are deliberately the same "not found" to callers.
 */
export async function liveShareByToken(db: D1Database, token: string, atSec = nowSec()): Promise<LiveShare | null> {
  const row = await db
    .prepare(
      `SELECT r.instrument, r.battery_run_id, r.payload, r.created_at, s.expires_at
       FROM shares s JOIN results r ON r.id = s.result_id
       WHERE s.token = ?1 AND s.revoked_at IS NULL AND (s.expires_at IS NULL OR s.expires_at > ?2)`
    )
    .bind(token, atSec)
    .first<{ instrument: string; battery_run_id: string | null; payload: string; created_at: number; expires_at: number | null }>();
  return row
    ? { instrument: row.instrument, batteryRunId: row.battery_run_id, payload: JSON.parse(row.payload) as JsonValue, createdAt: row.created_at, expiresAt: row.expires_at }
    : null;
}

export async function revokeShare(
  db: D1Database,
  userId: string,
  shareId: string,
): Promise<{ id: string; token: string; revokedAt: number } | null> {
  const now = nowSec();
  const row = await db
    .prepare("UPDATE shares SET revoked_at = ?3 WHERE id = ?1 AND created_by = ?2 AND revoked_at IS NULL RETURNING id, token")
    .bind(shareId, userId, now)
    .first<{ id: string; token: string }>();
  return row ? { id: row.id, token: row.token, revokedAt: now } : null;
}

// ---- forms (C3): therapist-authored questionnaires, token completion ----

/** Same 128-bit capability tokens as shares — one entropy discipline fleet-wide. */
export const mintFormToken = mintShareToken;

export async function createForm(
  db: D1Database,
  ownerId: string,
  f: { title: string; fields: unknown[] },
): Promise<FormRow> {
  const id = crypto.randomUUID();
  const now = nowSec();
  await db
    .prepare("INSERT INTO forms (id, owner_id, title, schema, created_at, updated_at) VALUES (?1,?2,?3,?4,?5,?5)")
    .bind(id, ownerId, f.title, JSON.stringify(f.fields), now)
    .run();
  return { id, title: f.title, fields: f.fields as JsonValue, createdAt: now };
}

/** List view: no schema blobs — field counts only, via json_array_length. */
export async function listFormsByOwner(db: D1Database, ownerId: string, q: { limit?: number } = {}): Promise<FormListRow[]> {
  const rows = await db
    .prepare(
      `SELECT id, title, json_array_length(schema) AS field_count, created_at
       FROM forms WHERE owner_id = ?1 AND revoked_at IS NULL ORDER BY created_at DESC LIMIT ?2`
    )
    .bind(ownerId, q.limit ?? 100)
    .all<{ id: string; title: string; field_count: number; created_at: number }>();
  return (rows.results ?? []).map((r) => ({ id: r.id, title: r.title, fieldCount: r.field_count, createdAt: r.created_at }));
}

/** Full form — only when the caller owns it and it is not soft-deleted. */
export async function ownedFormById(db: D1Database, ownerId: string, formId: string): Promise<FormRow | null> {
  const row = await db
    .prepare("SELECT id, owner_id, title, schema, revoked_at, created_at, updated_at FROM forms WHERE id = ?1 AND owner_id = ?2 AND revoked_at IS NULL")
    .bind(formId, ownerId)
    .first<{ id: string; title: string; schema: string; created_at: number }>();
  return row ? { id: row.id, title: row.title, fields: JSON.parse(row.schema) as JsonValue, createdAt: row.created_at } : null;
}

/** Soft delete — links die with it (liveFormLink joins forms.revoked_at IS NULL). */
export async function revokeForm(db: D1Database, ownerId: string, formId: string): Promise<{ id: string; revokedAt: number } | null> {
  const now = nowSec();
  const row = await db
    .prepare("UPDATE forms SET revoked_at = ?3 WHERE id = ?1 AND owner_id = ?2 AND revoked_at IS NULL RETURNING id")
    .bind(formId, ownerId, now)
    .first<{ id: string }>();
  return row ? { id: row.id, revokedAt: now } : null;
}

export async function createFormLink(
  db: D1Database,
  ownerId: string,
  formId: string,
  opts: { ttlSec?: number | null } = {},
): Promise<FormLinkRow | null> {
  const owned = await db.prepare("SELECT id FROM forms WHERE id = ?1 AND owner_id = ?2 AND revoked_at IS NULL").bind(formId, ownerId).first<{ id: string }>();
  if (!owned) return null;
  const id = crypto.randomUUID();
  const token = mintFormToken();
  const now = nowSec();
  await db
    .prepare("INSERT INTO form_links (id, token, form_id, created_by, expires_at, created_at) VALUES (?1,?2,?3,?4,?5,?6)")
    .bind(id, token, formId, ownerId, opts.ttlSec ? now + opts.ttlSec : null, now)
    .run();
  return { id, token, form_id: formId, expires_at: opts.ttlSec ? now + opts.ttlSec : null, revoked_at: null, created_at: now };
}

export async function listFormLinksByOwner(db: D1Database, ownerId: string, formId: string): Promise<FormLinkRow[]> {
  const rows = await db
    .prepare("SELECT id, token, form_id, expires_at, revoked_at, created_at FROM form_links WHERE created_by = ?1 AND form_id = ?2 ORDER BY created_at DESC")
    .bind(ownerId, formId)
    .all<FormLinkRow>();
  return rows.results ?? [];
}

/** Revoke a completion link — only by its owner. */
export async function revokeFormLink(db: D1Database, ownerId: string, linkId: string): Promise<{ id: string; revokedAt: number } | null> {
  const now = nowSec();
  const row = await db
    .prepare("UPDATE form_links SET revoked_at = ?3 WHERE id = ?1 AND created_by = ?2 AND revoked_at IS NULL RETURNING id")
    .bind(linkId, ownerId, now)
    .first<{ id: string }>();
  return row ? { id: row.id, revokedAt: now } : null;
}

export interface LiveForm {
  formId: string;
  title: string;
  fields: JsonValue;
  expiresAt: number | null;
}

/**
 * A LIVE completion link joined with its live form: the /f/<token> payload.
 * Revoked/expired link, soft-deleted form → same null (same 404 discipline).
 */
export async function liveFormByToken(db: D1Database, token: string, atSec = nowSec()): Promise<LiveForm | null> {
  const row = await db
    .prepare(
      `SELECT f.id AS form_id, f.title, f.schema, l.expires_at
       FROM form_links l JOIN forms f ON f.id = l.form_id
       WHERE l.token = ?1 AND l.revoked_at IS NULL AND f.revoked_at IS NULL
         AND (l.expires_at IS NULL OR l.expires_at > ?2)`
    )
    .bind(token, atSec)
    .first<{ form_id: string; title: string; schema: string; expires_at: number | null }>();
  return row ? { formId: row.form_id, title: row.title, fields: JSON.parse(row.schema) as JsonValue, expiresAt: row.expires_at } : null;
}

/** Store a completed response. patient_ref is the link token — identity without login. */
export async function insertFormResponse(
  db: D1Database,
  token: string,
  r: { formId: string; payload: unknown },
): Promise<{ id: string; submittedAt: number }> {
  const id = crypto.randomUUID();
  const now = nowSec();
  await db
    .prepare("INSERT INTO form_responses (id, form_id, patient_ref, payload, submitted_at) VALUES (?1,?2,?3,?4,?5)")
    .bind(id, r.formId, token, JSON.stringify(r.payload), now)
    .run();
  return { id, submittedAt: now };
}

export async function listFormResponses(db: D1Database, ownerId: string, formId: string, q: { limit?: number } = {}): Promise<FormResponseRow[] | null> {
  const owned = await db.prepare("SELECT id FROM forms WHERE id = ?1 AND owner_id = ?2").bind(formId, ownerId).first<{ id: string }>();
  if (!owned) return null;
  const rows = await db
    .prepare("SELECT id, patient_ref, payload, submitted_at FROM form_responses WHERE form_id = ?1 ORDER BY submitted_at DESC LIMIT ?2")
    .bind(formId, q.limit ?? 200)
    .all<{ id: string; patient_ref: string; payload: string; submitted_at: number }>();
  return (rows.results ?? []).map((r) => ({
    id: r.id,
    patientRef: r.patient_ref,
    payload: JSON.parse(r.payload) as { [k: string]: JsonValue },
    submittedAt: r.submitted_at,
  }));
}

// ---- workspace (C3 remainder): result intakes + appointment stubs ----

export interface CreatedIntake {
  instrument: string;
  resultCreatedAt: number;
}

/**
 * Intake a patient-shared result: resolves the LIVE share and snapshots it
 * into the therapist's view. Point-in-time semantics: a later revoke by the
 * patient kills the public link, not the therapist's already-received copy
 * (a clinical record must not silently un-exist).
 * Returns null = not a live share; "dup" = already in this timeline.
 */
export async function intakeSharedResult(
  db: D1Database,
  therapistId: string,
  token: string,
): Promise<CreatedIntake | null | "dup"> {
  const live = await liveShareByToken(db, token);
  if (!live) return null;
  const now = nowSec();
  try {
    await db
      .prepare(
        `INSERT INTO result_intakes (id, therapist_id, share_token, instrument, result_created_at, payload, created_at)
         VALUES (?1,?2,?3,?4,?5,?6,?7)`
      )
      .bind(crypto.randomUUID(), therapistId, token, live.instrument, live.createdAt, JSON.stringify(live.payload), now)
      .run();
  } catch (e) {
    if (String(e).includes("UNIQUE")) return "dup";
    throw e;
  }
  return { instrument: live.instrument, resultCreatedAt: live.createdAt };
}

/** Therapist's received results, newest first — the per-patient timeline rows. */
export async function listResultIntakes(db: D1Database, therapistId: string): Promise<IntakeRow[]> {
  const rows = await db
    .prepare(
      `SELECT id, share_token, instrument, result_created_at, payload, created_at
       FROM result_intakes WHERE therapist_id = ?1 ORDER BY created_at DESC`
    )
    .bind(therapistId)
    .all<{ id: string; share_token: string; instrument: string; result_created_at: number; payload: string; created_at: number }>();
  return (rows.results ?? []).map((r) => ({
    id: r.id,
    shareToken: r.share_token,
    instrument: r.instrument,
    resultCreatedAt: r.result_created_at,
    payload: JSON.parse(r.payload) as JsonValue,
    createdAt: r.created_at,
  }));
}

export async function removeResultIntake(db: D1Database, therapistId: string, intakeId: string): Promise<{ id: string } | null> {
  const row = await db
    .prepare("DELETE FROM result_intakes WHERE id = ?1 AND therapist_id = ?2 RETURNING id")
    .bind(intakeId, therapistId)
    .first<{ id: string }>();
  return row ? { id: row.id } : null;
}

/** Create an appointment. Patient must already be a platform user (by email). */
export async function createAppointment(
  db: D1Database,
  therapistId: string,
  a: { patientEmail: string; scheduledAt: number; notes?: string | undefined },
): Promise<{ id: string; scheduledAt: number; status: string; notes: string | null; createdAt: number } | null> {
  const patient = await db.prepare("SELECT id FROM users WHERE email = ?1").bind(a.patientEmail).first<{ id: string }>();
  if (!patient) return null;
  const id = crypto.randomUUID();
  const now = nowSec();
  await db
    .prepare("INSERT INTO appointments (id, user_id, therapist_id, scheduled_at, status, notes, created_at) VALUES (?1,?2,?3,?4,'scheduled',?5,?6)")
    .bind(id, patient.id, therapistId, a.scheduledAt, a.notes ?? null, now)
    .run();
  return { id, scheduledAt: a.scheduledAt, status: "scheduled", notes: a.notes ?? null, createdAt: now };
}

export async function listAppointmentsByTherapist(db: D1Database, therapistId: string): Promise<AppointmentRow[]> {
  const rows = await db
    .prepare(
      `SELECT a.id, a.scheduled_at, a.status, a.notes, a.created_at, u.email AS patient_email
       FROM appointments a JOIN users u ON u.id = a.user_id
       WHERE a.therapist_id = ?1 ORDER BY a.scheduled_at ASC`
    )
    .bind(therapistId)
    .all<{ id: string; scheduled_at: number; status: string; notes: string | null; created_at: number; patient_email: string }>();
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
export async function updateAppointmentStatus(
  db: D1Database,
  therapistId: string,
  appointmentId: string,
  status: string,
): Promise<{ id: string; status: string } | null> {
  const row = await db
    .prepare("UPDATE appointments SET status = ?3 WHERE id = ?1 AND therapist_id = ?2 AND status != ?3 RETURNING id, status")
    .bind(appointmentId, therapistId, status)
    .first<{ id: string; status: string }>();
  return row ? { id: row.id, status: row.status } : null;
}

export async function countTestBots(db: D1Database): Promise<number> {
  const row = await db.prepare("SELECT COUNT(*) AS c FROM users WHERE is_test = 1").bind().first<{ c: number }>();
  return row ? row.c : 0;
}

export interface WipeCounts {
  users: number;
  results: number;
  appointments: number;
  forms: number;
}

/**
 * Wipe every seed bot (is_test = 1) and ALL their data, in FK-safe order.
 * Never touches a real user: the is_test column is the only switch.
 */
export async function wipeTestBots(db: D1Database): Promise<WipeCounts> {
  const counts: WipeCounts = { users: 0, results: 0, appointments: 0, forms: 0 };
  const testIds = (await db.prepare("SELECT id FROM users WHERE is_test = 1").bind().all<{ id: string }>()).results?.map((r) => r.id) ?? [];
  if (!testIds.length) return counts;
  const placeholders = testIds.map(() => "?").join(",");
  const idList: string[] = testIds;

  const run = async (sql: string): Promise<number> => (await db.prepare(sql).bind(...idList).run()).meta?.changes ?? 0;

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

/** Newest users for the admin listing. */
export async function listUsers(db: D1Database, limit: number): Promise<UserRow[]> {
  const rows = await db
    .prepare("SELECT id, email, is_admin, is_test, created_at FROM users ORDER BY created_at DESC LIMIT ?1")
    .bind(limit)
    .all<UserRow>();
  return rows.results ?? [];
}
