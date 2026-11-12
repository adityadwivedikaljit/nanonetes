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
  applySubmissionAction,
  submissionsCsv,
  SUBMISSION_ACTIONS,
  SUBMISSION_COLUMNS,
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
