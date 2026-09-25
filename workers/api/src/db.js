/**
 * D1 data layer — every query the endpoints need, in one readable place.
 * Boundaries: callers validate input BEFORE these run; these bind params
 * (never interpolate) and map rows to clean shapes.
 */

const nowSec = () => Math.floor(Date.now() / 1000);

/** @param {D1Database} db @param {{uid:string, email:string|null, isAdmin:boolean}} t */
export async function upsertUser(db, { uid, email, isAdmin }) {
  const t = nowSec();
  await db
    .prepare(
      `INSERT INTO users (id, firebase_uid, email, is_admin, created_at, updated_at)
       VALUES (?1, ?1, ?2, ?3, ?4, ?4)
       ON CONFLICT(firebase_uid) DO UPDATE SET email = ?2, is_admin = ?3, updated_at = ?4`
    )
    .bind(uid, email ?? `uid-${uid}@nanonetes.invalid`, isAdmin ? 1 : 0, t)
    .run();
  return userByUid(db, uid);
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
  return db.prepare("SELECT id, display_name, role, timezone, created_at, updated_at FROM profiles WHERE user_id = ?1").bind(userId).first() ?? null;
}

/** @param {D1Database} db @param {string} userId @param {{displayName:string, role:string, timezone?:string}} p */
export async function upsertProfile(db, userId, { displayName, role, timezone = "Asia/Kolkata" }) {
  const t = nowSec();
  await db
    .prepare(
      `INSERT INTO profiles (id, user_id, display_name, role, timezone, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6)
       ON CONFLICT(user_id) DO UPDATE SET display_name = ?3, role = ?4, timezone = ?5, updated_at = ?6`
    )
    .bind(crypto.randomUUID(), userId, displayName, role, timezone, t)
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

/** @param {D1Database} db @param {number} limit */
export async function listUsers(db, limit) {
  const rows = await db
    .prepare("SELECT id, email, is_admin, is_test, created_at FROM users ORDER BY created_at DESC LIMIT ?1")
    .bind(limit)
    .all();
  return rows.results ?? [];
}
