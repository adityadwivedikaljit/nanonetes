/**
 * C4 seed bots — deterministic test history for the platform.
 * Same seed in, same data out (mulberry32 PRNG): demos and load-tests are
 * reproducible. Bots are users with is_test = 1 — never billable, wipeable
 * with one command (db.wipeTestBots). No real identity is ever touched:
 * every bot email lives under test.nanonetes.invalid.
 */

import type { D1Database } from "./env.ts";

const INSTRUMENTS = ["stroop", "n-back", "trail-making", "digit-span", "go-no-go", "phq-9", "gad-7"];

/** mulberry32 — small, seeded, good-enough for demo data (not crypto). */
function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Index is floor(rand() * len) — strictly inside the array by construction. */
const pick = <T>(rand: () => number, arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)] as T;
const between = (rand: () => number, lo: number, hi: number) => Math.floor(lo + rand() * (hi - lo + 1));

export interface SeededBot {
  id: string;
  name: string;
  results: number;
  forms: number;
  responses: number;
  appointments: number;
}

export async function seedBots(
  db: D1Database,
  { seed = 20260927, count = 10, nowSec = Math.floor(Date.now() / 1000) }: { seed?: number | undefined; count?: number | undefined; nowSec?: number } = {},
): Promise<{ bots: SeededBot[] }> {
  const rand = prng(seed);
  const bots: SeededBot[] = [];

  // 1. the bot therapists themselves
  for (let i = 1; i <= count; i++) {
    const uid = `testbot-${String(i).padStart(2, "0")}`;
    const name = `Test Bot ${String(i).padStart(2, "0")}`;
    await db
      .prepare(
        `INSERT INTO users (id, firebase_uid, email, is_test, created_at, updated_at)
         VALUES (?1, ?1, ?2, 1, ?3, ?3)`
      )
      .bind(uid, `bot${i}@test.nanonetes.invalid`, nowSec - between(rand, 200, 700) * 86400)
      .run();
    await db
      .prepare(
        `INSERT INTO profiles (id, user_id, display_name, role, created_at, updated_at)
         VALUES (?1, ?2, ?3, 'therapist', ?4, ?4)`
      )
      .bind(crypto.randomUUID(), uid, name, nowSec)
      .run();
    bots.push({ id: uid, name, results: 0, forms: 0, responses: 0, appointments: 0 });
  }

  // 2. their clients (also bots — appointments need two bot users)
  const clients: string[] = [];
  for (let i = 1; i <= count; i++) {
    const uid = `testclient-${String(i).padStart(2, "0")}`;
    await db
      .prepare(
        `INSERT INTO users (id, firebase_uid, email, is_test, created_at, updated_at)
         VALUES (?1, ?1, ?2, 1, ?3, ?3)`
      )
      .bind(uid, `client${i}@test.nanonetes.invalid`, nowSec - between(rand, 100, 400) * 86400)
      .run();
    clients.push(uid);
  }

  // 3. history: results timeline, forms with responses, appointments
  for (const bot of bots) {
    const nResults = between(rand, 4, 14);
    for (let i = 0; i < nResults; i++) {
      await db
        .prepare("INSERT INTO results (id, user_id, instrument, battery_run_id, payload, created_at) VALUES (?1,?2,?3,?4,?5,?6)")
        .bind(crypto.randomUUID(), bot.id, pick(rand, INSTRUMENTS), null,
          JSON.stringify({ seeded: true, score: between(rand, 40, 98) }),
          nowSec - between(rand, 10, 240) * 86400)
        .run();
      bot.results++;
    }
    const nForms = between(rand, 0, 3);
    for (let i = 0; i < nForms; i++) {
      const formId = crypto.randomUUID();
      await db
        .prepare("INSERT INTO forms (id, owner_id, title, schema, created_at, updated_at) VALUES (?1,?2,?3,?4,?5,?5)")
        .bind(formId, bot.id, `Seeded intake — ${pick(rand, ["weekly", "intake", "follow-up"])}`,
          JSON.stringify([{ id: "q1", label: "Seeded question", type: "likert", max: 5, required: true }]),
          nowSec - between(rand, 20, 120) * 86400)
        .run();
      bot.forms++;
      const nResponses = between(rand, 0, 5);
      for (let j = 0; j < nResponses; j++) {
        await db
          .prepare("INSERT INTO form_responses (id, form_id, patient_ref, payload, submitted_at) VALUES (?1,?2,?3,?4,?5)")
          .bind(crypto.randomUUID(), formId, `seeded-ref-${between(rand, 1000, 9999)}`,
            JSON.stringify({ q1: between(rand, 1, 5) }), nowSec - between(rand, 1, 60) * 86400)
          .run();
        bot.responses++;
      }
    }
    const nAppts = between(rand, 0, 4);
    for (let i = 0; i < nAppts; i++) {
      const status = pick(rand, ["scheduled", "completed", "completed", "cancelled"]);
      await db
        .prepare("INSERT INTO appointments (id, user_id, therapist_id, scheduled_at, status, notes, created_at) VALUES (?1,?2,?3,?4,?5,?6,?7)")
        .bind(crypto.randomUUID(), pick(rand, clients), bot.id,
          nowSec + between(rand, -30, 21) * 86400, status, "seeded", nowSec - between(rand, 5, 60) * 86400)
        .run();
      bot.appointments++;
    }
  }
  return { bots };
}
