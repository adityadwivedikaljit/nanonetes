/**
 * THE FORM-DELIVERY BATTERY — the contact form's submission path, proven at
 * the edge worker's own `fetch` with an in-memory KV.
 *
 * The laws under test are the Wix behaviours the workstream was given:
 *   - a submission is AUTOMATICALLY STORED in the form's own submissions table
 *     (row columns: submission time, first and last name, email, message);
 *   - the aggregate index lists every submission, from every form;
 *   - the default notification emails the owner with the visitor's address as
 *     the dynamic reply-to (from notifications@…, the Wix default);
 *   - the spam guard classifies a trapped or too-fast submission as spam and
 *     keeps it for the documented 30 days;
 *   - the owner reads the table behind the admin gate; the visitor never can.
 *
 *   deno test --allow-read=. scripts/edge-forms.test.ts
 */
import { assert, assertEquals, assertMatch } from "jsr:@std/assert@1";
import worker, {
  appendAggregate,
  appendSubmission,
  applySubmissionAction,
  readAggregate,
  readSubmissions,
  splitRows,
  submissionsCsv,
  SUBMISSION_ACTIONS,
  SUBMISSION_COLUMNS,
  writeSubmissions,
} from "../workers/edge/worker.ts";

type WorkerEnv = Parameters<typeof worker.fetch>[1];

class MemoryKV {
  private readonly store = new Map<string, string>();
  get(key: string): Promise<string | null> {
    return Promise.resolve(this.store.get(key) ?? null);
  }
  put(key: string, value: string, _opts?: { expirationTtl?: number }): Promise<void> {
    this.store.set(key, value);
    return Promise.resolve();
  }
  json<T>(key: string): T | null {
    const raw = this.store.get(key);
    return raw ? JSON.parse(raw) as T : null;
  }
}

const makeEnv = (kv: MemoryKV, mail?: WorkerEnv["FORM_EMAIL"]): WorkerEnv => {
  const base = {
    ASSETS: { fetch: (_r: Request) => Promise.resolve(new Response("", { status: 404 })) },
    STUDIO_SITES: kv,
  } satisfies WorkerEnv;
  return mail ? { ...base, FORM_EMAIL: mail } : base;
};

const post = (body: Record<string, unknown>, headers: Record<string, string> = {}) =>
  new Request("https://nanonetes.com/api/forms/contact/submissions", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

const valid = {
  site: "atelier-demo",
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  message: "I would like to book a session next week.",
  elapsedMs: 4200,
};

type Stored = {
  submissions: Array<{
    id: string;
    at: string;
    firstName: string;
    lastName: string;
    email: string;
    message: string;
    site: string;
    formId: string;
    status: string;
    emailed: boolean;
    expiresAt?: string;
  }>;
};

type Json = { ok?: boolean; error?: string; id?: string; receivedAt?: string; emailed?: boolean };

Deno.test("forms: a submission is stored in the form's own table with the four Wix columns", async () => {
  const kv = new MemoryKV();
  const res = await worker.fetch(post(valid), makeEnv(kv));
  assertEquals(res.status, 200);
  const body = await res.json() as Json;
  assertEquals(body.ok, true);
  assertMatch(body.id ?? "", /^[0-9a-f-]{36}$/);

  const table = kv.json<Stored>("form:atelier-demo:contact:submissions");
  assert(table, "the form's submissions table must exist");
  assertEquals(table!.submissions.length, 1);
  const rec = table!.submissions[0]!;
  // the documented row columns
  assertMatch(
    rec.at,
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    "submission time is ISO UTC",
  );
  assertEquals(rec.firstName, "Ada");
  assertEquals(rec.lastName, "Lovelace");
  assertEquals(rec.email, "ada@example.com");
  assertEquals(rec.message, "I would like to book a session next week.");
  assertEquals(rec.formId, "contact");
  assertEquals(rec.site, "atelier-demo");
  assertEquals(rec.status, "inbox");
  assertEquals(body.receivedAt, rec.at, "the response echoes the stored UTC time");
});

Deno.test("forms: the dashboard aggregate lists every submission from every form", async () => {
  const kv = new MemoryKV();
  await worker.fetch(post(valid), makeEnv(kv));
  await worker.fetch(post({ ...valid, site: "other-site", firstName: "Grace" }), makeEnv(kv));
  const agg = kv.json<{ submissions: Array<{ site: string; formId: string }> }>("submissions:all");
  assert(agg);
  assertEquals(agg!.submissions.length, 2);
  assertEquals(
    new Set(agg!.submissions.map((s) => s.site)),
    new Set(["atelier-demo", "other-site"]),
  );
  assertEquals(agg!.submissions.every((s) => s.formId === "contact"), true);
});

Deno.test("forms: the honeypot traps a bot — accepted, but filed in Spam for 30 days", async () => {
  const kv = new MemoryKV();
  const res = await worker.fetch(post({ ...valid, website: "https://spam.example" }), makeEnv(kv));
  assertEquals(res.status, 200, "a bot learns nothing from the door");
  const table = kv.json<Stored>("form:atelier-demo:contact:submissions");
  const rec = table!.submissions[0]!;
  assertEquals(rec.status, "spam");
  assert(rec.expiresAt, "spam carries its 30-day deletion date");
  const days = (Date.parse(rec.expiresAt!) - Date.parse(rec.at)) / 86_400_000;
  assert(days > 29.9 && days < 30.1, `spam retention must be 30 days, got ${days}`);
  assertEquals(rec.emailed, false, "spam is never emailed to the owner");
});

Deno.test("forms: a submission filled faster than a person can type is spam", async () => {
  const kv = new MemoryKV();
  const res = await worker.fetch(post({ ...valid, elapsedMs: 120 }), makeEnv(kv));
  assertEquals(res.status, 200);
  const table = kv.json<Stored>("form:atelier-demo:contact:submissions");
  assertEquals(table!.submissions[0]!.status, "spam");
});

Deno.test("forms: a malformed email is refused with a named error, and nothing is stored", async () => {
  const kv = new MemoryKV();
  const res = await worker.fetch(post({ ...valid, email: "not-an-email" }), makeEnv(kv));
  assertEquals(res.status, 400);
  const body = await res.json() as Json;
  assertEquals(body.ok, false);
  assertMatch(body.error ?? "", /email/i);
  assertEquals(
    kv.json("form:atelier-demo:contact:submissions"),
    null,
    "a refused submission writes no row",
  );
});

Deno.test("forms: five per ten minutes, then the door says wait", async () => {
  const kv = new MemoryKV();
  const headers = { "cf-connecting-ip": "203.0.113.9" };
  for (let i = 0; i < 5; i++) {
    const ok = await worker.fetch(post(valid, headers), makeEnv(kv));
    assertEquals(ok.status, 200, `submission ${i + 1}`);
  }
  const sixth = await worker.fetch(post(valid, headers), makeEnv(kv));
  assertEquals(sixth.status, 429);
  const body = await sixth.json() as Json;
  assertMatch(body.error ?? "", /Too many messages/);
});

Deno.test("forms: the default notification goes to the owner from notifications@, reply-to the visitor", async () => {
  const kv = new MemoryKV();
  const sent: Array<Record<string, unknown>> = [];
  const mail = {
    send: (msg: Record<string, unknown>) => {
      sent.push(msg);
      return Promise.resolve({ messageId: "test-1" });
    },
  };
  const res = await worker.fetch(post(valid), makeEnv(kv, mail));
  const body = await res.json() as Json;
  assertEquals(body.emailed, true);
  assertEquals(sent.length, 1);
  const msg = sent[0]!;
  assertEquals(msg.to, "dwikaljit@gmail.com");
  assertEquals(msg.from, "notifications@nanonetes.com");
  assertEquals(msg.replyTo, "ada@example.com");
  assertMatch(String(msg.subject), /Ada Lovelace/);
  assertMatch(String(msg.text), /ada@example\.com/);
  const table = kv.json<Stored>("form:atelier-demo:contact:submissions");
  assertEquals(table!.submissions[0]!.emailed, true);
});

Deno.test("forms: on Pages the owner is emailed via the Email Sending REST API", async () => {
  // A Pages Function cannot hold a send_email binding (Wrangler skips it for
  // Pages), so the production path is Cloudflare's documented non-Workers
  // route: POST /accounts/{id}/email/sending/send. Prove the edge posts the
  // REST shape with the Wix defaults (owner, notifications@, visitor reply_to).
  const kv = new MemoryKV();
  const calls: Array<{ url: string; headers: Record<string, string>; body: Record<string, unknown> }> = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const body = init?.body ? JSON.parse(String(init.body)) as Record<string, unknown> : {};
    calls.push({ url: String(input), headers: (init?.headers ?? {}) as Record<string, string>, body });
    return Promise.resolve(new Response(JSON.stringify({ success: true, result: { delivered: [body.to], queued: [], permanent_bounces: [] } }), { status: 200 }));
  }) as typeof fetch;
  try {
    const env = {
      ...makeEnv(kv),
      FORM_NOTIFY_URL: "https://api.cloudflare.com/client/v4/accounts/acct/email/sending/send",
      FORM_NOTIFY_TOKEN: "tok-123",
    };
    const res = await worker.fetch(post(valid), env);
    const body = await res.json() as Json;
    assertEquals(body.emailed, true, "a delivered notification reports emailed:true");
    assertEquals(calls.length, 1, "exactly one notification is sent");
    assertEquals(calls[0]!.url, env.FORM_NOTIFY_URL);
    assertEquals(calls[0]!.headers.authorization, "Bearer tok-123");
    assertEquals(calls[0]!.body.from, "notifications@nanonetes.com");
    assertEquals(calls[0]!.body.to, "dwikaljit@gmail.com");
    assertEquals(calls[0]!.body.reply_to, "ada@example.com");
    assertMatch(String(calls[0]!.body.subject), /Ada Lovelace/);
  } finally {
    globalThis.fetch = realFetch;
  }
  const table = kv.json<Stored>("form:atelier-demo:contact:submissions");
  assertEquals(table!.submissions[0]!.emailed, true);
});

Deno.test("forms: a refused notification is never reported as delivered", async () => {
  // The negative half of the guard: if the sender refuses, emailed stays false —
  // the record is the truth, the panel retries.
  const kv = new MemoryKV();
  const realFetch = globalThis.fetch;
  globalThis.fetch = (() => Promise.resolve(new Response("{}", { status: 502 }))) as typeof fetch;
  try {
    const res = await worker.fetch(post(valid), {
      ...makeEnv(kv),
      FORM_NOTIFY_URL: "https://api.cloudflare.com/client/v4/accounts/acct/email/sending/send",
      FORM_NOTIFY_TOKEN: "tok-123",
    });
    const body = await res.json() as Json;
    assertEquals(body.emailed, false);
  } finally {
    globalThis.fetch = realFetch;
  }
  const table = kv.json<Stored>("form:atelier-demo:contact:submissions");
  assertEquals(table!.submissions[0]!.emailed, false);
});

Deno.test("forms: the owner reads the table behind the admin gate — the visitor never can", async () => {
  const kv = new MemoryKV();
  await worker.fetch(post(valid), makeEnv(kv));
  const got = await worker.fetch(
    new Request("https://nanonetes.com/api/forms/contact/submissions?site=atelier-demo"),
    makeEnv(kv),
  );
  assertEquals(got.status, 401);
  const body = await got.json() as Json;
  assertMatch(body.error ?? "", /owner/);
});

// ---------- the owner's table: the Inbox/Spam/Trash actions + CSV export ----
// The mutation and export laws are pure functions (exported above), so they
// are tested as units — the admin JWT gate cannot be forged in a test, and a
// forged token would test the gate, not the law. The gate itself is proven by
// the 401s below.

const rec = (over: Partial<Record<string, unknown>> = {}) => ({
  id: "11111111-1111-1111-1111-111111111111",
  at: "2026-11-12T10:00:00.000Z",
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  message: "I would like to book a session.",
  site: "atelier-demo",
  formId: "contact",
  status: "inbox",
  emailed: true,
  ...over,
});

Deno.test("submissions: the export columns are the article's, in its order, dated UTC", () => {
  assertEquals(SUBMISSION_COLUMNS.map((c) => c.label), [
    "Submission time (UTC)", "First name", "Last name", "Email", "Message",
  ]);
});

Deno.test("submissions: the CSV export quotes commas/quotes and honours the field subset", () => {
  const row = { ...rec({ message: 'Hi, "there"' }) } as never;
  const all = submissionsCsv([row]);
  assert(all.startsWith("Submission time (UTC),First name,Last name,Email,Message\r\n"));
  assertMatch(all, /Hi, ""there""/); // comma + quotes escaped RFC-4180
  const subset = submissionsCsv([row], ["firstName", "email"]);
  assertEquals(subset.split("\r\n")[0], "First name,Email");
  assertEquals(subset.split("\r\n")[1], "Ada,ada@example.com");
});

Deno.test("submissions: Report as spam parks the row in Spam for 30 days", () => {
  const rows = [rec()] as never[];
  const out = applySubmissionAction(rows, "11111111-1111-1111-1111-111111111111", "report_spam") as { status: string; expiresAt?: string; at: string };
  assertEquals(out?.status, "spam");
  const days = (Date.parse(out.expiresAt!) - Date.now()) / 86_400_000;
  assert(days > 29.9 && days < 30.1, `spam retention must be 30 days, got ${days}`);
});

Deno.test("submissions: Move to trash parks the row in Trash for 180 days", () => {
  const rows = [rec()] as never[];
  const out = applySubmissionAction(rows, "11111111-1111-1111-1111-111111111111", "move_to_trash") as { status: string; expiresAt?: string };
  assertEquals(out?.status, "trash");
  const days = (Date.parse(out.expiresAt!) - Date.now()) / 86_400_000;
  assert(days > 179.9 && days < 180.1, `trash retention must be 180 days, got ${days}`);
});

Deno.test("submissions: Report as not spam returns the row to Inbox and clears its expiry", () => {
  const rows = [rec({ status: "spam", expiresAt: new Date(Date.now() + 1e9).toISOString() })] as never[];
  const out = applySubmissionAction(rows, "11111111-1111-1111-1111-111111111111", "not_spam") as { status: string; expiresAt?: string };
  assertEquals(out?.status, "inbox");
  assertEquals(out?.expiresAt, undefined);
});

Deno.test("submissions: Permanently delete drops the row entirely", () => {
  const rows = [rec()] as never[];
  const out = applySubmissionAction(rows, "11111111-1111-1111-1111-111111111111", "delete");
  assert(out, "the record is returned for the response");
  assertEquals(rows.length, 0, "the row is gone from the table");
});

Deno.test("submissions: Edit under Submission details rewrites only the given fields", () => {
  const rows = [rec()] as never[];
  const out = applySubmissionAction(rows, "11111111-1111-1111-1111-111111111111", "edit", { firstName: "Grace", email: "GRACE@example.com" }) as { firstName: string; email: string; lastName: string };
  assertEquals(out?.firstName, "Grace");
  assertEquals(out?.email, "grace@example.com"); // normalised lowercase
  assertEquals(out?.lastName, "Lovelace"); // untouched
});

Deno.test("submissions: an unknown action or id is refused, never silently applied", () => {
  const rows = [rec()] as never[];
  assert(!SUBMISSION_ACTIONS.includes("burn" as never), "burn is not a documented action");
  assertEquals(applySubmissionAction(rows, "no-such-id", "report_spam"), null);
});

Deno.test("submissions: the row action + CSV routes are owner-gated (401 without a token)", async () => {
  const kv = new MemoryKV();
  await worker.fetch(post(valid), makeEnv(kv));
  const patch = await worker.fetch(
    new Request("https://nanonetes.com/api/forms/contact/submissions/abc", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ site: "atelier-demo", action: "report_spam" }),
    }),
    makeEnv(kv),
  );
  assertEquals(patch.status, 401);
  const csv = await worker.fetch(
    new Request("https://nanonetes.com/api/forms/contact/submissions.csv?site=atelier-demo"),
    makeEnv(kv),
  );
  assertEquals(csv.status, 401);
});

// ---------- the store: chunked, append-only, and UNBOUNDED ----------------
// Wix documents NO per-form submission cap — only spam (30 days) and trash
// (180 days) retention (wix-forms-viewing-and-managing-a-submissions-table).
// So the store never caps by record count: the oldest submission is never
// dropped; a byte budget per KV value freezes the head into immutable chunks
// instead (KV's value ceiling is 25 MiB, developers.cloudflare.com/kv). These
// tests pin that law — the old `rows.slice(0, 1000)` / `aggRows.slice(0, 2000)`
// caps are gone.

type Rec = Parameters<typeof appendSubmission>[3];
type Agg = Parameters<typeof appendAggregate>[1];

const mkRec = (i: number, over: Partial<Rec> = {}): Rec => ({
  id: "rec-" + String(i).padStart(6, "0"),
  at: new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString(),
  firstName: "Ada" + i,
  lastName: "Lovelace",
  email: "u" + i + "@example.com",
  message: "message " + i,
  site: "atelier-demo",
  formId: "contact",
  status: "inbox",
  emailed: true,
  ...over,
});

Deno.test("store[splitRows]: the newest rows stay in the head; older rows freeze oldest-first", () => {
  const rows = Array.from({ length: 7 }, (_, i) => ({ n: i })); // newest-first
  const { head, chunks } = splitRows(rows, 2, () => 1);
  assertEquals(head, [{ n: 0 }, { n: 1 }]);
  // chunk 0 is the OLDEST block; each block is newest-first internally.
  assertEquals(chunks, [[{ n: 5 }, { n: 6 }], [{ n: 3 }, { n: 4 }], [{ n: 2 }]]);
  // the read order (head, then chunks high→low) reconstructs the input exactly.
  const order = [...head];
  for (let c = chunks.length - 1; c >= 0; c--) order.push(...chunks[c]!);
  assertEquals(order, rows);
});

Deno.test("store[forms]: more than 1,000 submissions — the oldest is NOT dropped", async () => {
  const kv = new MemoryKV();
  const env = makeEnv(kv);
  const n = 1001;
  for (let i = 0; i < n; i++) await appendSubmission(env, "atelier-demo", "contact", mkRec(i));
  const table = await readSubmissions(env, "atelier-demo", "contact");
  assertEquals(table.length, n, "every submission is retained (the old 1,000 cap is gone)");
  assertEquals(table[0]!.id, "rec-001000", "newest first");
  assertEquals(table[n - 1]!.id, "rec-000000", "the first — and oldest — submission survives");
});

Deno.test("store[forms]: a full head freezes to a chunk; every row still reads back in order", async () => {
  const kv = new MemoryKV();
  const env = makeEnv(kv);
  const n = 1200; // ~4 KB each ⇒ past the 4 MB head budget ⇒ a frozen chunk
  const big = "x".repeat(4000);
  for (let i = 0; i < n; i++) {
    await appendSubmission(env, "atelier-demo", "contact", mkRec(i, { message: big + i }));
  }
  const chunk0 = await kv.get("form:atelier-demo:contact:submissions:c0");
  assert(chunk0, "the head overflowed into a frozen chunk");
  const table = await readSubmissions(env, "atelier-demo", "contact");
  assertEquals(table.length, n, "no row is lost across the head/chunk boundary");
  assertEquals(table[0]!.id, "rec-001199");
  assertEquals(table[n - 1]!.id, "rec-000000");
});

Deno.test("store[forms]: the owner's rewrite (edit/trash/delete) keeps every row too", async () => {
  const kv = new MemoryKV();
  const env = makeEnv(kv);
  const rows = Array.from({ length: 1500 }, (_, i) => mkRec(i));
  await writeSubmissions(env, "atelier-demo", "contact", rows);
  const table = await readSubmissions(env, "atelier-demo", "contact");
  assertEquals(table.length, 1500, "a full rewrite is chunked, not truncated");
  assertEquals(table[0]!.id, "rec-000000");
});

Deno.test("store[aggregate]: more than 2,000 rows — the cross-form index is not capped", async () => {
  const kv = new MemoryKV();
  const env = makeEnv(kv);
  const n = 2001;
  for (let i = 0; i < n; i++) {
    const row: Agg = { id: "rec-" + i, at: mkRec(i).at, site: "s" + (i % 3), formId: "contact", status: "inbox" };
    await appendAggregate(env, row);
  }
  const all = await readAggregate(env);
  assertEquals(all.length, n, "every submission is indexed (the old 2,000 cap is gone)");
  assertEquals(all[0]!.id, "rec-2000");
  assertEquals(all[n - 1]!.id, "rec-0");
});

Deno.test("store[route]: the POST path keeps more than 1,000 submissions end-to-end", async () => {
  const kv = new MemoryKV();
  const env = makeEnv(kv);
  const n = 1001;
  for (let i = 0; i < n; i++) {
    // a distinct client IP per submission clears the 5-per-10-min rate gate,
    // so the route itself is exercised past the old 1,000-row boundary.
    const ip = `10.${(i >> 16) & 255}.${(i >> 8) & 255}.${i & 255}`;
    const res = await worker.fetch(post({ ...valid, firstName: "Ada" + i }, { "cf-connecting-ip": ip }), env);
    assertEquals(res.status, 200, `submission ${i}`);
  }
  const stored = await readSubmissions(env, "atelier-demo", "contact");
  assertEquals(stored.length, n, "the route appends through the store — nothing is dropped");
  assertEquals(stored[n - 1]!.firstName, "Ada0", "the first submission is still there");
});
