#!/usr/bin/env -S deno run --allow-net=identitytoolkit.googleapis.com,nanonetes-api.dwikaljit.workers.dev --allow-read=/home/kaljit/dev/workspace/.admin-credentials.json,public/assets/brand/firebase-config.js
/**
 * B4 — production seed command: load or remove the demonstration environment
 * on the LIVE platform API.
 *
 *   ./scripts/seed-bots.ts --status
 *   ./scripts/seed-bots.ts --count 10 --seed 20260927
 *   ./scripts/seed-bots.ts --wipe --yes
 *
 * Credentials: read from /home/kaljit/dev/workspace/.admin-credentials.json
 * ({"email": "...", "password": "..."}) — that file stays at the workspace
 * root and is NEVER committed. Bots are flagged is_test = 1: never billable,
 * wipeable, real users untouched.
 *
 * TypeScript since Phase 3 (2026-10-02); output is byte-identical to the
 * .mjs original.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CREDS_FILE = "/home/kaljit/dev/workspace/.admin-credentials.json";
const API = "https://nanonetes-api.dwikaljit.workers.dev";

interface ParsedArgs {
  count?: number;
  seed?: number;
  wipe?: boolean;
  yes?: boolean;
  status?: boolean;
}

export function parseArgs(argv: string[]): ParsedArgs {
  const out: ParsedArgs = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!; // loop bound guarantees the element exists
    if (a === "--wipe") out.wipe = true;
    else if (a === "--yes") out.yes = true;
    else if (a === "--status") out.status = true;
    else if (a === "--count") out.count = Number(argv[++i]);
    else if (a === "--seed") out.seed = Number(argv[++i]);
    else throw new Error(`Unknown argument: ${a}`);
  }
  return out;
}

interface Credentials {
  email: string;
  password: string;
}

function creds(): Credentials {
  if (!existsSync(CREDS_FILE)) {
    throw new Error(`Missing ${CREDS_FILE} — create it with {"email": "...", "password": "..."} for an admin account.`);
  }
  const { email, password } = JSON.parse(readFileSync(CREDS_FILE, "utf8")) as { email?: string; password?: string };
  if (!email || !password) throw new Error("Credentials file must contain email and password.");
  return { email, password };
}

interface SignInResponse {
  idToken?: string;
  error?: { message?: string };
}

async function signIn(): Promise<string> {
  const key = getFirebaseKey();
  const { email, password } = creds();
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${key}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const data = (await res.json()) as SignInResponse;
  if (!res.ok) throw new Error(`Sign-in failed (${data.error?.message || res.status}).`);
  return data.idToken!; // assertion, not a check: absent token must still reach the API as "Bearer undefined" (original behavior)
}

function getFirebaseKey(): string {
  // The web API key is public by design and ships in firebase-config.js.
  const here = dirname(fileURLToPath(import.meta.url));
  const file = join(here, "..", "public", "assets", "brand", "firebase-config.js");
  const text = readFileSync(file, "utf8");
  const m = text.match(/apiKey:\s*"([^"]+)"/);
  if (!m) throw new Error("Could not read the Firebase apiKey from firebase-config.js.");
  return m[1]!; // capture group always participates when the regex matches
}

interface StatusResponse {
  users: { isTest?: boolean }[];
}

interface WipeResponse {
  error?: unknown;
  wiped: { users: number; results: number; forms: number; appointments: number };
}

interface SeedResponse {
  error?: unknown;
  seeded: number;
  bots: { id: string }[];
}

async function main(): Promise<void> {
  let args: ParsedArgs;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(String((e as Error).message));
    console.error("Usage: node scripts/seed-bots.mjs [--status | --count N [--seed S] | --wipe --yes]");
    process.exit(2);
  }
  const token = await signIn();
  const auth = { authorization: "Bearer " + token };

  if (args.status) {
    const res = await fetch(API + "/api/admin/users?limit=100", { headers: auth });
    if (!res.ok) throw new Error("Status failed: " + res.status);
    const { users } = (await res.json()) as StatusResponse;
    const bots = users.filter((u) => u.isTest).length;
    console.log(`users: ${users.length} total, ${bots} test-flagged`);
    return;
  }

  if (args.wipe) {
    if (!args.yes) {
      console.error("Wipe removes every test-flagged account and its data. Re-run with --yes to confirm.");
      process.exit(2);
    }
    const res = await fetch(API + "/api/admin/test-bots", { method: "DELETE", headers: auth });
    const data = (await res.json()) as WipeResponse;
    if (!res.ok) throw new Error("Wipe failed: " + JSON.stringify(data.error || data));
    console.log(`Wiped: ${data.wiped.users} accounts, ${data.wiped.results} results, ${data.wiped.forms} forms, ${data.wiped.appointments} appointments.`);
    return;
  }

  const body: { count: number; seed?: number } = { count: args.count ?? 10 };
  if (args.seed) body.seed = args.seed;
  const res = await fetch(API + "/api/admin/seed-bots", {
    method: "POST",
    headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as SeedResponse;
  if (!res.ok) throw new Error("Seed failed: " + JSON.stringify(data.error || data));
  console.log(`Seeded ${data.seeded} demonstration accounts (test-flagged). Bots: ${data.bots.map((b) => b.id).join(", ")}`);
}

const invokedDirectly = import.meta.main ||
  (typeof process !== "undefined" && process.argv[1] === fileURLToPath(import.meta.url));
if (invokedDirectly) {
  main().catch((e: unknown) => { console.error("FAILED:", (e as Error).message); process.exit(1); });
}
