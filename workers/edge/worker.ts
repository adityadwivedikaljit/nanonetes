/**
 * Nanonetes edge router.
 *
 * One Cloudflare Pages project serves the apex brand site and every
 * therapist subdomain. The worker reads the Host header and rewrites
 *  <sub>.nanonetes.com/*  ->  /therapists/<slug>/*
 * then hands the rewritten request to the platform's static asset
 * server (env.ASSETS), so all files stay CDN-cached and free.
 *
 * The slug is validated against the generated roster map before use,
 * which also makes path traversal impossible. The apex, www, and
 * non-zone hosts get the brand site; an unrecognised *.nanonetes.com
 * hostname gets the 404 page — never brand content.
 */
import { SITES, APEX } from "../../roster/site-map.js";
import { proveAdmin, proveIdentity, withAdminNav, withAuthSlot } from "../platform/admin-nav.ts";
import { composePage, pageNameOfSlug, type SiteCustomCode } from "../../shared/webnetes/layout/page-model.ts";
import { citizen } from "../../shared/webnetes/catalog/registry.ts";
import { isoDate, siteSeoFilesFor, withDefaultCanonical, type SitePageInput } from "../../shared/webnetes/seo.ts";
import { runAllLaws } from "../../shared/webnetes/laws.ts";
import { pageModelFromRaw, siteCustomFromRaw } from "../../shared/webnetes/layout/validate.ts";
import { canonAssets, canonSections, checkStudioStorage, StudioSizeError } from "../../shared/webnetes/canon-instance.ts";
import {
  addPage,
  parsePageRegistry,
  planSitePublish,
  removePage,
  serializePageRegistry,
  validPageName,
} from "../../shared/webnetes/studio/pages.ts";
import { PAGE_RE } from "../../shared/webnetes/studio/slug.ts";
import {
  addRedirect,
  HOME_PAGE,
  needsCanonicalRedirect,
  pageNameFromPath,
  pagePathFor,
  parseRedirects,
  redirectTarget,
} from "../../shared/webnetes/pages.ts";
import type { PageModel } from "../../shared/webnetes/layout/page-model.ts";
import {
  importNameFor,
  MAX_UPLOAD_BYTES,
  parseImportUrl,
  validateMediaBytes,
  validateMediaPayload,
} from "../../shared/webnetes/studio/media.ts";
import {
  listAccountSites,
  listMedia,
  type MediaKV,
  mediaPathFor,
  mediaResponse,
  MediaStoreError,
  parseMediaName,
  readMedia,
  readMediaPath,
  saveMedia,
} from "./media-store.ts";

type Env = {
  ASSETS: { fetch: (r: Request) => Promise<Response> };
  STUDIO_SITES: {
    get: (k: string) => Promise<string | null>;
    put: (k: string, v: string, opts?: { expirationTtl?: number }) => Promise<void>;
    /** present on the real binding; optional so older test doubles stay valid */
    list?: (opts: {
      prefix?: string;
      limit?: number;
      cursor?: string;
    }) => Promise<{ keys: Array<{ name: string }>; list_complete?: boolean; cursor?: string }>;
  };
  CF_GLOBAL_KEY?: string;
  CF_EMAIL?: string;
  /** the mail path — optional by design: a submission is stored even when no
   *  mailer is bound (the record is the truth; the email is a notification). */
  FORM_EMAIL?: { send: (msg: Record<string, unknown>) => Promise<{ messageId?: string }> };
  /** the production mailer on Pages: Cloudflare's Email Sending REST API
   *  (POST /accounts/{id}/email/sending/send). wrangler.toml [vars] carries the
   *  URL; the bearer token is the FORM_NOTIFY_TOKEN secret, never committed. */
  FORM_NOTIFY_URL?: string;
  FORM_NOTIFY_TOKEN?: string;
  FORM_OWNER?: string;
  FORM_FROM?: string;
};

/** One stored submission. The four business columns Wix documents — submission
 *  time, first and last name, email, message — plus the envelope that makes the
 *  record auditable (id, form, site, status, retention). */
type FormRecord = {
  id: string;
  at: string;
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  site: string;
  formId: string;
  /** the three tabs Wix documents for a submissions table: Inbox, Spam, Trash.
   *  (wix-forms-viewing-and-managing-a-submissions-table) */
  status: "inbox" | "spam" | "trash";
  emailed: boolean;
  /** when set, the expiry of whichever retention is in force — 30 days in
   *  Spam, 180 days in Trash; a lapsed record is permanently deleted. */
  expiresAt?: string;
};

// Wix's retention law (wix-forms-viewing-and-managing-a-submissions-table):
// spam stays 30 days, trash stays 180 days, then each is permanently deleted.
const SPAM_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const TRASH_RETENTION_MS = 180 * 24 * 60 * 60 * 1000;

const formTableKey = (site: string, formId: string) => `form:${site}:${formId}:submissions`;
const FORM_AGGREGATE_KEY = "submissions:all";

/** RFC-4180 CSV cell: quote when the value carries a comma, quote, or newline;
 *  a doubled quote escapes a quote. Dates export in UTC (Wix's CSV law). */
const csvCell = (v: unknown): string => {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** The export columns the article names, in its order: submission time, first
 *  and last name, email, message. Exported so the export law is tested as a
 *  unit, not through a forged owner token. */
export const SUBMISSION_COLUMNS: ReadonlyArray<{ key: keyof FormRecord; label: string }> = [
  { key: "at", label: "Submission time (UTC)" },
  { key: "firstName", label: "First name" },
  { key: "lastName", label: "Last name" },
  { key: "email", label: "Email" },
  { key: "message", label: "Message" },
];

/** The mutations Wix puts on a submission, as the manual names them. */
export const SUBMISSION_ACTIONS = [
  "report_spam", "spam",
  "not_spam", "report_as_not_spam", "restore", "not_trash",
  "trash", "move_to_trash",
  "delete", "permanently_delete",
  "edit",
] as const;

/** Apply one row action in place. Returns the record, or null when the id is
 *  not in the table; `delete` removes it from `rows`. Unknown actions fall
 *  through unchanged (the route rejects them by name before calling here). */
export const applySubmissionAction = (
  rows: FormRecord[],
  id: string,
  action: string,
  edits?: Record<string, unknown>,
): FormRecord | null => {
  const idx = rows.findIndex((s) => s.id === id);
  if (idx < 0) return null;
  const rec = rows[idx]!;
  if (action === "delete" || action === "permanently_delete") {
    rows.splice(idx, 1);
    return rec;
  }
  if (action === "edit") {
    const e = edits && typeof edits === "object" && !Array.isArray(edits) ? edits : {};
    const strv = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
    if (e.firstName !== undefined) rec.firstName = strv(e.firstName, 120);
    if (e.lastName !== undefined) rec.lastName = strv(e.lastName, 120);
    if (e.email !== undefined) rec.email = strv(e.email, 200).toLowerCase();
    if (e.message !== undefined) rec.message = strv(e.message, 4000);
    return rec;
  }
  if (action === "report_spam" || action === "spam") {
    rec.status = "spam";
    rec.expiresAt = new Date(Date.now() + SPAM_RETENTION_MS).toISOString();
  } else if (action === "not_spam" || action === "report_as_not_spam" || action === "restore" || action === "not_trash") {
    rec.status = "inbox";
    delete rec.expiresAt;
  } else if (action === "trash" || action === "move_to_trash") {
    rec.status = "trash";
    rec.expiresAt = new Date(Date.now() + TRASH_RETENTION_MS).toISOString();
  }
  return rec;
};

/** The CSV bytes for a set of records. `fields` selects a subset of columns —
 *  the manual's "Select the data you want to export"; empty means all five. */
export const submissionsCsv = (rows: FormRecord[], fields: string[] = []): string => {
  const columns = fields.length ? SUBMISSION_COLUMNS.filter((c) => fields.includes(c.key)) : SUBMISSION_COLUMNS;
  const lines = [columns.map((c) => csvCell(c.label)).join(",")];
  for (const s of rows) lines.push(columns.map((c) => csvCell(s[c.key])).join(","));
  return lines.join("\r\n") + "\r\n";
};

// ── the submission store: chunked, append-only, and UNBOUNDED ──────────────
// Wix documents NO per-form submission cap — only the spam (30-day) and trash
// (180-day) retention above (wix-forms-viewing-and-managing-a-submissions-table).
// So this store never caps by record count: the newest rows live in the head
// value; when the head reaches a byte budget the older rows are frozen into an
// immutable chunk and the count of chunks is recorded in the head. Nothing is
// ever dropped — the oldest submission stays readable (and exportable) for as
// long as it is live. The only ceiling is Cloudflare KV's own 25 MiB value limit
// (developers.cloudflare.com/kv/platform/limits/); the budget sits far below it
// so a single put stays small and fast.
const TABLE_CHUNK_BYTES = 4_000_000;
const BYTES = new TextEncoder();
const byteLen = (s: string): number => BYTES.encode(s).length;

/** one aggregate row: the dashboard's cross-form index lists these, never the
 *  full record, so a submission's own table and the index share one id. */
type FormAggregateRow = { id: string; at: string; site: string; formId: string; status: FormRecord["status"] };

type ChunkedHead<T> = { rows: T[]; chunks: number };

/** A chunked, newest-first list in KV. The head holds the newest rows and the
 *  frozen-chunk count; chunk `i` holds an older block (higher `i` = older).
 *  `keep` prunes expired rows (spam/trash retention); `bytes` sizes the budget. */
type ChunkedList<T> = {
  headKey: string;
  chunkKey: (i: number) => string;
  decodeHead: (raw: unknown) => ChunkedHead<T>;
  encodeHead: (rows: readonly T[], chunks: number) => string;
  decodeChunk: (raw: unknown) => T[];
  encodeChunk: (rows: readonly T[]) => string;
  bytes: (row: T) => number;
  keep: (row: T, now: number) => boolean;
};

const decodeHeadValue = <T>(raw: unknown, asRow: (v: unknown) => T): ChunkedHead<T> => {
  const obj = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  const rows = Array.isArray(obj.submissions) ? obj.submissions.map(asRow) : [];
  const n = obj.chunks;
  const chunks = typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : 0;
  return { rows, chunks };
};
const decodeChunkValue = <T>(raw: unknown, asRow: (v: unknown) => T): T[] => {
  const obj = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  return Array.isArray(obj.rows) ? obj.rows.map(asRow) : [];
};

/** Split newest-first rows into the newest head slice plus frozen chunks
 *  (chunk 0 = oldest). Pure: the caller decides where the bytes land. */
export const splitRows = <T>(rows: readonly T[], budget: number, bytes: (r: T) => number): { head: T[]; chunks: T[][] } => {
  const head: T[] = [];
  let headBytes = 0;
  let cut = 0;
  for (; cut < rows.length; cut++) {
    const r = rows[cut]!;
    const b = bytes(r);
    if (head.length > 0 && headBytes + b > budget) break;
    head.push(r);
    headBytes += b;
  }
  const older = rows.slice(cut); // newest-first, all older than the head
  const chunks: T[][] = [];
  let block: T[] = [];
  let blockBytes = 0;
  for (let j = older.length - 1; j >= 0; j--) { // walk oldest → newest
    const r = older[j]!;
    const b = bytes(r);
    if (block.length > 0 && blockBytes + b > budget) {
      chunks.push(block); // oldest-first for now…
      block = [];
      blockBytes = 0;
    }
    block.push(r);
    blockBytes += b;
  }
  if (block.length > 0) chunks.push(block);
  for (const c of chunks) c.reverse(); // …stored newest-first
  return { head, chunks };
};

const readList = async <T>(env: Env, list: ChunkedList<T>): Promise<T[]> => {
  const raw = await env.STUDIO_SITES.get(list.headKey);
  if (!raw) return [];
  const now = Date.now();
  let head: ChunkedHead<T>;
  try {
    head = list.decodeHead(JSON.parse(raw));
  } catch {
    return [];
  }
  const out: T[] = [];
  for (const r of head.rows) if (list.keep(r, now)) out.push(r);
  for (let i = head.chunks - 1; i >= 0; i--) { // newest frozen chunk first
    const craw = await env.STUDIO_SITES.get(list.chunkKey(i));
    if (!craw) continue;
    let rows: T[];
    try {
      rows = list.decodeChunk(JSON.parse(craw));
    } catch {
      continue;
    }
    for (const r of rows) if (list.keep(r, now)) out.push(r);
  }
  return out;
};

/** Rewrite the whole list. Chunks are written before the head: the head's
 *  chunk count is the commit point, so a torn write never exposes an uncounted
 *  chunk — and a shorter rewrite leaves higher-indexed chunks unreachable. */
const writeList = async <T>(env: Env, list: ChunkedList<T>, rows: readonly T[]): Promise<void> => {
  const now = Date.now();
  const kept = rows.filter((r) => list.keep(r, now));
  const { head, chunks } = splitRows(kept, TABLE_CHUNK_BYTES, list.bytes);
  for (let i = 0; i < chunks.length; i++) {
    await env.STUDIO_SITES.put(list.chunkKey(i), list.encodeChunk(chunks[i]!));
  }
  await env.STUDIO_SITES.put(list.headKey, list.encodeHead(head, chunks.length));
};

/** Prepend one row (the hot path: a fresh submission). Reads and rewrites only
 *  the head; when the head is full the old head is frozen as the next chunk. */
const appendToList = async <T>(env: Env, list: ChunkedList<T>, row: T): Promise<void> => {
  const now = Date.now();
  const raw = await env.STUDIO_SITES.get(list.headKey);
  let head: ChunkedHead<T> = { rows: [], chunks: 0 };
  if (raw) {
    try {
      head = list.decodeHead(JSON.parse(raw));
    } catch {
      head = { rows: [], chunks: 0 };
    }
  }
  const liveHead = head.rows.filter((r) => list.keep(r, now));
  let headBytes = list.bytes(row);
  for (const r of liveHead) headBytes += list.bytes(r);
  if (headBytes <= TABLE_CHUNK_BYTES || liveHead.length === 0) {
    await env.STUDIO_SITES.put(list.headKey, list.encodeHead([row, ...liveHead], head.chunks));
    return;
  }
  // freeze the full head as the newest-of-the-older chunk, then open a fresh
  // head with just this record — no submission is ever dropped.
  await env.STUDIO_SITES.put(list.chunkKey(head.chunks), list.encodeChunk(liveHead));
  await env.STUDIO_SITES.put(list.headKey, list.encodeHead([row], head.chunks + 1));
};

const liveFormRecord = (r: FormRecord, now: number): boolean => !r.expiresAt || Date.parse(r.expiresAt) > now;

const formList = (site: string, formId: string): ChunkedList<FormRecord> => {
  const headKey = formTableKey(site, formId);
  return {
    headKey,
    chunkKey: (i) => `${headKey}:c${i}`,
    decodeHead: (raw) => decodeHeadValue(raw, (v) => v as FormRecord),
    encodeHead: (rows, chunks) => JSON.stringify({ site, formId, submissions: rows, chunks, savedAt: Date.now() }),
    decodeChunk: (raw) => decodeChunkValue(raw, (v) => v as FormRecord),
    encodeChunk: (rows) => JSON.stringify({ rows }),
    bytes: (r) => byteLen(JSON.stringify(r)),
    keep: liveFormRecord,
  };
};

const AGG_LIST: ChunkedList<FormAggregateRow> = {
  headKey: FORM_AGGREGATE_KEY,
  chunkKey: (i) => `${FORM_AGGREGATE_KEY}:c${i}`,
  decodeHead: (raw) => decodeHeadValue(raw, (v) => v as FormAggregateRow),
  encodeHead: (rows, chunks) => JSON.stringify({ submissions: rows, chunks, savedAt: Date.now() }),
  decodeChunk: (raw) => decodeChunkValue(raw, (v) => v as FormAggregateRow),
  encodeChunk: (rows) => JSON.stringify({ rows }),
  bytes: (r) => byteLen(JSON.stringify(r)),
  keep: () => true,
};

/** The form's own submissions table — every live row, newest first. Exported so
 *  the store's round-trip (and the no-cap law) is tested as a unit. */
export const readSubmissions = (env: Env, site: string, formId: string): Promise<FormRecord[]> =>
  readList(env, formList(site, formId));
/** The hot path: one submission lands in the head, oldest rows never dropped. */
export const appendSubmission = (env: Env, site: string, formId: string, record: FormRecord): Promise<void> =>
  appendToList(env, formList(site, formId), record);
/** The owner's mutation path (edit/trash/delete) rewrites the whole table. */
export const writeSubmissions = (env: Env, site: string, formId: string, rows: readonly FormRecord[]): Promise<void> =>
  writeList(env, formList(site, formId), rows);
/** The cross-form index the dashboard lists — same store, no cap either. */
export const readAggregate = (env: Env): Promise<FormAggregateRow[]> => readList(env, AGG_LIST);
export const appendAggregate = (env: Env, row: FormAggregateRow): Promise<void> => appendToList(env, AGG_LIST, row);

/** G9: every saved site lives at <slug>.nanonetes.com — the DNS record plus
 *  the Pages domain, via the CF API with the project's own credentials
 *  (server-side only, behind the admin gate). A failure never blocks the
 *  write; the next publish retries. Shared by /api/save and /api/publish so a
 *  site-level Publish attaches the domain exactly like a page save did. */
async function attachSiteDomain(env: Env, site: string): Promise<void> {
  if (!env.CF_GLOBAL_KEY || !env.CF_EMAIL) return;
  const siteHost = site + ".nanonetes.com";
  const cfHeaders = { "X-Auth-Email": env.CF_EMAIL, "X-Auth-Key": env.CF_GLOBAL_KEY, "content-type": "application/json" };
  const zoneId = "295c60d741d85526055460881b2d77e0";
  const cfCall = (method: string, path: string, body?: unknown): Promise<{ success?: boolean } | null> =>
    fetch("https://api.cloudflare.com/client/v4" + path, {
      method, headers: cfHeaders, body: body ? JSON.stringify(body) : null,
    }).then((r) => r.json() as Promise<{ success?: boolean }>).catch(() => null);
  const dns = await cfCall("POST", `/zones/${zoneId}/dns_records`, {
    type: "CNAME", name: siteHost, content: "nanonetes.pages.dev", proxied: true,
    comment: "the studio site: " + site,
  });
  if (dns?.success === true) {
    const acctId = "87126963bd48f158786778253ca7c398";
    await cfCall("POST", `/accounts/${acctId}/pages/projects/nanonetes/domains`, { name: siteHost });
  }
}

/** The site's PUBLISHED pages, home first, each bound to the URL it is served
 *  at. The page registry ("pages:<site>", the Pages panel's server-held list)
 *  says which pages the site has; a page appears only when its own stored
 *  record exists — a page added but never published is not a live URL, so it
 *  is never invented into the sitemap. A corrupt record is skipped, never
 *  allowed to take the whole sitemap down. Wix: "Wix automatically updates
 *  your site's sitemap whenever you make changes to your site"
 *  (https://support.wix.com/en/article/understanding-your-sites-sitemap-file). */
const readSitePagesForSeo = async (
  env: Env,
  site: string,
  pageUrlFor: (name: string) => string,
): Promise<SitePageInput[]> => {
  const pages: SitePageInput[] = [];
  const add = (raw: string, name: string): void => {
    try {
      const stored = JSON.parse(raw) as { model: PageModel; savedAt?: number };
      const lastmod = stored.savedAt ? isoDate(stored.savedAt) : undefined;
      pages.push({ model: stored.model, pageUrl: pageUrlFor(name), ...(lastmod ? { lastmod } : {}) });
    } catch { /* a corrupt page is skipped — it cannot be composed either */ }
  };
  const homeRaw = await env.STUDIO_SITES.get("site:" + site);
  if (!homeRaw) return pages;
  add(homeRaw, HOME_PAGE);
  for (const name of parsePageRegistry(await env.STUDIO_SITES.get("pages:" + site))) {
    const raw = await env.STUDIO_SITES.get("site:" + site + "~" + name);
    if (raw) add(raw, name);
  }
  return pages;
};

/** The site's custom-code registry (Wix: Settings > Custom Code). Site state,
 *  stored beside the page list; a corrupt record is an empty list, never a
 *  crash on a visitor's page load. */
const readSiteCustom = async (env: Env, site: string): Promise<SiteCustomCode[]> => {
  const raw = await env.STUDIO_SITES.get("custom:" + site);
  if (!raw) return [];
  let value: unknown;
  try { value = JSON.parse(raw); } catch { return []; }
  try { return siteCustomFromRaw(value); } catch { return []; }
};

/** the published site's SEO files — the Wix sitemap shape (index at
 *  /sitemap.xml, /pages-sitemap.xml, <loc>/<lastmod>/<image:loc>) and
 *  robots.txt. All of the site's pages are listed in the one pages sitemap,
 *  built fresh from KV on every request, so it is never stale. */
const seoResponse = async (
  env: Env,
  site: string,
  siteUrl: string,
  pageUrlFor: (name: string) => string,
  file: string,
): Promise<Response> => {
  const files = siteSeoFilesFor(await readSitePagesForSeo(env, site, pageUrlFor), siteUrl);
  if (file === "sitemap.xml") {
    return new Response(files.index, { status: 200, headers: { "content-type": "application/xml; charset=utf-8" } });
  }
  if (file === "pages-sitemap.xml") {
    return new Response(files.pages, { status: 200, headers: { "content-type": "application/xml; charset=utf-8" } });
  }
  return new Response(files.robots, { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } });
};

/** the honest 404: the brand's own page, returned with a 404 status. Served
 *  for an unknown site, an unknown page, and a page host's missing SEO file —
 *  a published site never falls back to the home model under another URL. */
const notFoundPage = async (env: Env, url: URL, request: Request): Promise<Response> => {
  const nf = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
  return new Response(nf.body, { status: 404, headers: nf.headers });
};

/**
 * Default notification, matching the Wix default: on submission an email is
 * automatically sent to the site owner, and the visitor's address is the
 * dynamic reply-to. Wix sends from notifications@wix-forms.com; the analogue
 * here is notifications@nanonetes.com (wix-forms is not our domain). With no
 * mailer bound the function returns false — the submission is already stored,
 * so a missing mailer never loses a record.
 */
const notifyOwner = async (env: Env, r: FormRecord): Promise<boolean> => {
  const owner = env.FORM_OWNER || "dwikaljit@gmail.com";
  const from = env.FORM_FROM || "notifications@nanonetes.com";
  const name = [r.firstName, r.lastName].filter(Boolean).join(" ") || "(no name)";
  const text = [
    `A visitor submitted the ${r.formId} form on ${r.site}.`,
    "",
    `Name: ${r.firstName} ${r.lastName}`.trim(),
    `Email: ${r.email}`,
    `Message: ${r.message}`,
    "",
    `Received: ${r.at} (UTC)`,
  ].join("\n");
  const mail = {
    from,
    to: owner,
    subject: `New ${r.formId} form submission from ${name}`,
    text,
    replyTo: r.email,
  };
  try {
    if (env.FORM_EMAIL?.send) {
      await env.FORM_EMAIL.send(mail);
      return true;
    }
    // The production path on Cloudflare Pages: Cloudflare's Email Sending REST
    // API (Pages Functions cannot hold a send_email binding). The body is the
    // REST shape — `reply_to` is the visitor, matching Wix's Dynamic reply-to.
    if (env.FORM_NOTIFY_URL) {
      const headers: Record<string, string> = { "content-type": "application/json" };
      if (env.FORM_NOTIFY_TOKEN) {
        headers.authorization = "Bearer " + env.FORM_NOTIFY_TOKEN;
      } else if (env.CF_GLOBAL_KEY && env.CF_EMAIL) {
        // the credentials the deployment already uses for the domain attach
        headers["x-auth-email"] = env.CF_EMAIL;
        headers["x-auth-key"] = env.CF_GLOBAL_KEY;
      }
      const res = await fetch(env.FORM_NOTIFY_URL, {
        method: "POST",
        headers,
        body: JSON.stringify({ from, to: owner, subject: mail.subject, text, reply_to: r.email }),
      });
      return res.ok;
    }
  } catch {
    // A mail failure must never lose a submission — the record is already the
    // truth; emailed:false tells the owner's panel to retry.
    return false;
  }
  return false;
};

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    const host = ((request.headers.get("host") || "").toLowerCase().split(":")[0]) ?? "";

    const suffix = "." + APEX;
    const candidate = host.endsWith(suffix) ? host.slice(0, -suffix.length) : null;

    // The studio's own JavaScript is served UNVERSIONED (plain
    // <script src="/studio/js/x.js">), and Pages' default cache of
    // max-age=14400 would hide a deploy from a returning author for up to four
    // hours — a shipped fix (or a regression) invisible in the field. Force
    // ETag revalidation so a deploy lands on the next load; the 304s keep it
    // cheap. Handled HERE, before the host routing, because the studio is
    // reached as nanonetes.com/studio (candidate null), studio.nanonetes.com
    // (candidate "studio"), and the project preview host alike — and
    // public/_headers' wildcard does not match these nested asset paths on
    // production (verified on the wire).
    // Published Canon frames have opaque origins (fonts need anonymous CORS).
    // Serve only immutable passive, content-addressed media here, BEFORE any
    // tenant/roster rewrite; no catalogue JSON or Studio JS is required.
    if ((request.method === "GET" || request.method === "HEAD") && /^\/studio\/canon-data\/assets\/[a-f0-9]{64}\.(?:png|jpe?g|webp|gif|avif|svg|ico|woff2?|ttf|otf|webm|mp4)$/.test(url.pathname)) {
      const res = await env.ASSETS.fetch(request);
      const headers = new Headers(res.headers);
      headers.set("Access-Control-Allow-Origin", "*");
      headers.set("X-Content-Type-Options", "nosniff");
      headers.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox");
      if (res.ok) headers.set("Cache-Control", "public, max-age=31536000, immutable");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    }
    if (url.pathname.startsWith("/studio/js/")) {
      const res = await env.ASSETS.fetch(request);
      const headers = new Headers(res.headers);
      headers.set("Cache-Control", "public, max-age=0, must-revalidate");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    }

    // The studio's boot APIs are prebuilt static JSON (deploy-time artifacts
    // from scripts/studio-boot-api.ts): the same bytes the local studio
    // server serves, CDN-cached, zero compute on the edge.
    // ISSUE: the edge save — the studio's own sites in KV. The gate is the
    // owner's Firebase ID token, verified against Google's public certs:
    // signature, audience, issuer, freshness, AND the admin claim. Read is
    // public (the studio's own law: a site is read-only until it is built).
    const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*(~[a-z0-9]+(-[a-z0-9]+)*)?$/;
    const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
    const decSeg = (s: string) => JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - (s.length % 4)) % 4)));
    // Firebase publishes X.509 CERTIFICATES — Web Crypto imports the SPKI
    // inside them, never the whole cert. A minimal DER TLV reader: the SPKI
    // is the tbsCertificate child whose algorithm OID is rsaEncryption.
    const derTLV = (der: Uint8Array, pos: number) => {
      const tag = der[pos];
      let len = der[pos + 1] ?? 0;
      let hdr = 2;
      if (len & 0x80) {
        const n = len & 0x7f;
        len = 0;
        for (let k = 0; k < n; k++) len = len * 256 + (der[pos + 2 + k] ?? 0);
        hdr = 2 + n;
      }
      return { tag, start: pos, contentStart: pos + hdr, end: pos + hdr + len };
    };
    const certToSpki = (pem: string) => {
      const b64 = pem.split("\n").filter((l: string) => l && !l.includes("-----")).join("");
      const der = new Uint8Array(atob(b64).split("").map((ch: string) => ch.charCodeAt(0)));
      const root = derTLV(der, 0); // Certificate SEQUENCE
      const tbs = derTLV(der, root.contentStart); // tbsCertificate SEQUENCE
      let pos = tbs.contentStart;
      while (pos < tbs.end) {
        const t = derTLV(der, pos);
        if (t.tag === 0x30) {
          // a SEQUENCE child: the algorithm OID inside tells SPKI from the rest
          // (the alg SEQUENCE's content opens with the OID TLV: 06 09 2a 86 …)
          const alg = derTLV(der, t.contentStart);
          const o = alg.contentStart + 2;
          const isRsa = der.length - o > 8
            && der[o] === 0x2a && der[o + 1] === 0x86 && der[o + 2] === 0x48
            && der[o + 3] === 0x86 && der[o + 4] === 0xf7 && der[o + 5] === 0x0d
            && der[o + 6] === 0x01 && der[o + 7] === 0x01 && der[o + 8] === 0x01;
          if (isRsa) return der.buffer.slice(t.start, t.end);
        }
        pos = t.end;
      }
      throw new Error("no RSA SPKI in the cert");
    };
    const verifyAdmin = async () => {
      try {
        const auth = request.headers.get("authorization") || "";
        if (!auth.startsWith("Bearer ")) return null;
        const token = auth.slice(7);
        const parts = token.split(".");
        if (parts.length !== 3) return null;
        const header = decSeg(parts[0] ?? "");
        const claims = decSeg(parts[1] ?? "");
        if (claims.aud !== "nanonetes" || claims.iss !== "https://securetoken.google.com/nanonetes") return null;
        if ((claims.exp ?? 0) * 1000 < Date.now()) return null;
        if (claims.admin !== true) return null; // the studio is the owner's
        const certs = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com").then((r) => r.json());
        const pem = certs[header.kid];
        if (!pem) return null;
        const key = await crypto.subtle.importKey("spki", certToSpki(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
        const sigB64 = parts[2] ?? "";
        const sig = Uint8Array.from(atob(sigB64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - (sigB64.length % 4)) % 4)), (ch: string) => ch.charCodeAt(0));
        const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, new TextEncoder().encode((parts[0] ?? "") + "." + (parts[1] ?? "")));
        return ok ? claims : null;
      } catch {
        return null;
      }
    };
    // ── FORMS: the submission that actually lands ──────────────────────────
    // Wix's law, kept: a visitor submits → the entry is stored automatically in
    // the form's own submissions table; the dashboard's Forms & Submissions
    // page aggregates every submission from every form; the owner is emailed
    // from notifications@… with the visitor's address as the dynamic reply-to.
    // Row columns: submission time (UTC), first and last name, email, message.
    const FORM_ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
    const SITE_KEY_RE = /^(?:nanonetes|www|[a-z0-9]+(?:-[a-z0-9]+)*(?:~[a-z0-9]+(?:-[a-z0-9]+)*)?)$/;
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const formsRoute = url.pathname.match(/^\/api\/forms\/([^/]+)\/submissions(\.csv)?$/);
    const formsRowRoute = url.pathname.match(/^\/api\/forms\/([^/]+)\/submissions\/([^/]+)$/);
    const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

    // ── one row: the Inbox/Spam/Trash actions Wix puts on a submission ─────
    // PATCH "report as spam" / "report as not spam" / "move to trash" /
    // "restore" / "permanently delete" / "edit under Submission details".
    if (formsRowRoute && (request.method === "PATCH" || request.method === "DELETE")) {
      const formId = decodeURIComponent(formsRowRoute[1] ?? "");
      const subId = decodeURIComponent(formsRowRoute[2] ?? "");
      if (!FORM_ID_RE.test(formId)) return json({ ok: false, error: `illegal form id "${formId}"` }, 400);
      if (!(await verifyAdmin())) return json({ ok: false, error: "log in as the site's owner to manage submissions" }, 401);

      let body: Record<string, unknown> = {};
      if (request.method === "PATCH") {
        try {
          body = await request.json() as Record<string, unknown>;
        } catch {
          return json({ ok: false, error: "the body is not JSON" }, 400);
        }
        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ ok: false, error: "the body is not an object" }, 400);
        }
      }
      const site = str(body.site ?? url.searchParams.get("site") ?? "", 80).toLowerCase();
      if (!site) return json({ ok: false, error: "the site is required" }, 400);
      if (!SITE_KEY_RE.test(site)) return json({ ok: false, error: `illegal site "${site}"` }, 400);

      const action = request.method === "DELETE" ? "delete" : str(body.action, 40).toLowerCase().replace(/[\s-]/g, "_");
      if (!(SUBMISSION_ACTIONS as readonly string[]).includes(action)) {
        return json({ ok: false, error: `unknown action "${action}"` }, 400);
      }

      const rows = await readSubmissions(env, site, formId);
      const edits = (body.edits && typeof body.edits === "object" && !Array.isArray(body.edits))
        ? body.edits as Record<string, unknown> : undefined;
      const rec = applySubmissionAction(rows, subId, action, edits);
      if (!rec) return json({ ok: false, error: "that submission is not in the table" }, 404);
      await writeSubmissions(env, site, formId, rows);
      if (action === "delete" || action === "permanently_delete") {
        return json({ ok: true, site, formId, id: subId, deleted: true });
      }
      return json({ ok: true, site, formId, submission: rec });
    }

    if (formsRoute) {
      const formId = decodeURIComponent(formsRoute[1] ?? "");
      const isCsv = formsRoute[2] === ".csv";
      if (!FORM_ID_RE.test(formId)) return json({ ok: false, error: `illegal form id "${formId}"` }, 400);

      if (request.method === "GET") {
        // The owner reads the table — never the visitor, never an open read.
        if (!(await verifyAdmin())) return json({ ok: false, error: "log in as the site's owner to read submissions" }, 401);
        const site = (url.searchParams.get("site") || "nanonetes").toLowerCase();
        if (!SITE_KEY_RE.test(site)) return json({ ok: false, error: `illegal site "${site}"` }, 400);
        const all = await readSubmissions(env, site, formId);

        // CSV export (Wix: check the rows, Export, choose the data; UTC dates).
        // `status` scopes the tab, `ids` scopes to the checked rows, `fields`
        // chooses the columns — the manual's "Select the data you want to export".
        if (isCsv) {
          const status = (url.searchParams.get("status") || "").toLowerCase();
          const ids = (url.searchParams.get("ids") || "").split(",").map((s) => s.trim()).filter(Boolean);
          const requested = (url.searchParams.get("fields") || "").split(",").map((s) => s.trim()).filter(Boolean);
          let rows = all;
          if (status && status !== "all") rows = rows.filter((s) => s.status === status);
          if (ids.length) rows = rows.filter((s) => ids.includes(s.id));
          return new Response(submissionsCsv(rows, requested), {
            status: 200,
            headers: {
              "content-type": "text/csv; charset=utf-8",
              "content-disposition": `attachment; filename="${formId}-submissions.csv"`,
            },
          });
        }

        const status = url.searchParams.get("status");
        const rows = status && status !== "all" ? all.filter((s) => s.status === status) : all;
        return json({ ok: true, site, formId, submissions: rows });
      }

      if (request.method !== "POST") return json({ ok: false, error: "method not allowed" }, 405);

      const declared = Number(request.headers.get("content-length") || 0);
      if (declared > 16_384) return json({ ok: false, error: "the submission is too large" }, 413);
      let body: Record<string, unknown>;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "the body is not JSON" }, 400);
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return json({ ok: false, error: "the body is not an object" }, 400);
      }

      const site = str(body.site, 80).toLowerCase() || "nanonetes";
      if (!SITE_KEY_RE.test(site)) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      const firstName = str(body.firstName, 120);
      const lastName = str(body.lastName, 120);
      const email = str(body.email, 200).toLowerCase();
      const message = str(body.message, 4000);
      const honeypot = str(body.website, 200);
      const elapsedMs = Number(body.elapsedMs);
      const linkCount = (message.match(/https?:\/\//gi) ?? []).length;

      // The spam guard, at the door. A silently-accepted trap field is
      // deliberate: the bot learns nothing, and Wix's Spam tab is where the
      // owner later sees it (30-day retention).
      const spam = honeypot.length > 0
        || (Number.isFinite(elapsedMs) && elapsedMs >= 0 && elapsedMs < 1000)
        || linkCount > 3;

      if (!spam) {
        if (!firstName) return json({ ok: false, error: "Please add your first name." }, 400);
        if (!EMAIL_RE.test(email)) return json({ ok: false, error: "Please add an email address we can reply to." }, 400);
        if (message.length < 2) return json({ ok: false, error: "Please write a message." }, 400);

        // Rate gate: five submissions per 10 minutes per client + form. The
        // counter lives in KV so the limit survives isolate recycling.
        const ip = (request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local")
          .split(",")[0]!.trim().slice(0, 64);
        const rateKey = `rate:${formId}:${site}:${ip}`;
        const rawRate = await env.STUDIO_SITES.get(rateKey);
        const rate = rawRate ? JSON.parse(rawRate) as { count?: number } : { count: 0 };
        if ((rate.count ?? 0) >= 5) {
          return json({ ok: false, error: "Too many messages from this connection — please try again in a few minutes." }, 429);
        }
        await env.STUDIO_SITES.put(rateKey, JSON.stringify({ count: (rate.count ?? 0) + 1, at: Date.now() }), { expirationTtl: 600 });
      }

      const record: FormRecord = {
        id: crypto.randomUUID(),
        at: new Date().toISOString(), // UTC — Wix exports every date/time in UTC
        firstName,
        lastName,
        email,
        message,
        site,
        formId,
        status: spam ? "spam" : "inbox",
        emailed: false,
      };
      if (spam) record.expiresAt = new Date(Date.now() + SPAM_RETENTION_MS).toISOString();
      record.emailed = spam ? false : await notifyOwner(env, record);

      // 1. the form's own submissions table. The row is APPENDED — the store
      //    freezes older blocks as chunks when the head fills, so the oldest
      //    submission is never dropped (expired spam/trash rows are pruned).
      await appendSubmission(env, site, formId, record);

      // 2. the aggregate index: every submission, from every form — chunked
      //    the same way, so the cross-form list is not capped either.
      await appendAggregate(env, { id: record.id, at: record.at, site, formId, status: record.status });

      // The visitor sees success — whether the record landed in Inbox or Spam
      // is an owner-side distinction, exactly as Wix presents it.
      return json({ ok: true, id: record.id, receivedAt: record.at, emailed: record.emailed });
    }

    // THE PUBLISHED SITE: a saved model, composed server-side, served to the
    // world. This is the other half of the edge save — a site the world can
    // finally see at its own URL.
    if (url.pathname.startsWith("/site/") && request.method === "GET") {
      const rest = url.pathname.slice("/site/".length);
      // the SEO files sit BESIDE the page: /site/<slug>/sitemap.xml, etc.
      const seoMatch = rest.match(/^([^/]+)\/(sitemap\.xml|pages-sitemap\.xml|robots\.txt)$/);
      if (seoMatch) {
        const slug = decodeURIComponent(seoMatch[1] ?? "");
        const file = seoMatch[2] ?? "";
        if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
        const raw = await env.STUDIO_SITES.get("site:" + slug);
        if (!raw) return json({ ok: false, error: `"${slug}" was not built by the studio` }, 404);
        const siteUrl = `${url.origin}/site/${slug}/`;
        return seoResponse(env, slug, siteUrl, (name) => name === HOME_PAGE ? siteUrl : siteUrl + name, file);
      }
      // `/site/<site>/` is the home page; `/site/<site>/<page>` is one of the
      // site's registered pages — the same multi-page URLs the subdomain
      // serves, so the preview sitemap never points at a dead path. A trailing
      // slash is the same page.
      const parts = rest.replace(/\/+$/, "").split("/");
      const siteSlug = decodeURIComponent(parts[0] ?? "");
      const pageName = parts.length > 1 ? decodeURIComponent(parts.slice(1).join("/")) : HOME_PAGE;
      if (!SLUG_RE.test(siteSlug) || siteSlug.includes("~") || (parts.length > 1 && !PAGE_RE.test(pageName))) {
        return json({ ok: false, error: `illegal site or page "${rest}"` }, 400);
      }
      const key = pageName === HOME_PAGE ? "site:" + siteSlug : "site:" + siteSlug + "~" + pageName;
      const raw = await env.STUDIO_SITES.get(key);
      if (!raw) {
        const nf = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
        return new Response(nf.body, { status: 404, headers: nf.headers });
      }
      try {
        const stored = JSON.parse(raw);
        // the manual's default canonical is the page URL; an author-set
        // canonical wins. The copy never touches the stored model.
        const pageUrl = pageName === HOME_PAGE
          ? `${url.origin}/site/${siteSlug}/`
          : `${url.origin}/site/${siteSlug}/${pageName}`;
        const model = withDefaultCanonical(stored.model, pageUrl);
        const custom = await readSiteCustom(env, siteSlug);
        const html = composePage(model, citizen, { pageName, custom });
        // G8: the client feedback widget rides the PUBLISHED page only (never
        // the studio preview) — the visitors post, the author reads in the panel
        const widget = `<script data-nn-feedback>(function(){
          var bar=document.createElement("div");
          bar.style.cssText="position:fixed;bottom:14px;right:14px;z-index:2147483000";
          var btn=document.createElement("button");
          btn.textContent="Leave feedback";
          btn.style.cssText="padding:9px 16px;border:0;border-radius:999px;background:#116dff;color:#fff;font:14px system-ui;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)";
          var form=document.createElement("div");
          form.style.cssText="display:none;position:fixed;bottom:60px;right:14px;z-index:2147483000;background:#fff;border-radius:10px;padding:14px;box-shadow:0 8px 30px rgba(0,0,0,.3);width:min(320px,90vw)";
          form.innerHTML='<textarea placeholder="Your feedback…" style="width:100%;box-sizing:border-box;height:80px;font:14px system-ui;border:1px solid #ddd;border-radius:6px;padding:8px"></textarea><button style="margin-top:8px;padding:8px 16px;border:0;border-radius:999px;background:#116dff;color:#fff;font:14px system-ui;cursor:pointer">Send</button><div class="nn-fb-done" style="display:none;color:#2ba45e;font:14px system-ui;padding:8px 0">Thank you — the author will see this.</div>';
          var ta=form.querySelector("textarea"), send=form.querySelector("button"), done=form.querySelector(".nn-fb-done");
          btn.addEventListener("click",function(){form.style.display=form.style.display==="none"?"block":"none"});
          send.addEventListener("click",function(){
            var t=ta.value.trim();if(!t)return;
            fetch("/api/feedback" + location.pathname.replace("/site/", "/") , {method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text:t})}).then(function(){ta.value="";form.style.display="none";done.style.display="block";setTimeout(function(){done.style.display="none"},2500)});
          });
          bar.append(btn);document.body.append(bar,form);
        })();</script>`;
        const withWidget = html.replace("</body>", widget + "</body>");
        return new Response(withWidget, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
      } catch (e) {
        return json({ ok: false, error: "the stored model failed to compose: " + String(e).slice(0, 120) }, 500);
      }
    }
    // G8-v1: the comments — the author's feedback threads per section, in KV.
    // Both ends admin-gated: the notes are the studio's, the spam stays out.
    if (url.pathname.startsWith("/api/comments/") && (request.method === "GET" || request.method === "POST")) {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner" }, 401);
      const slug = decodeURIComponent(url.pathname.slice("/api/comments/".length));
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      const key = "comments:" + slug;
      if (request.method === "POST") {
        let body;
        try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
        const list = Array.isArray(body.comments) ? body.comments.slice(0, 200) : null;
        if (!list) return json({ ok: false, error: "comments: expected a list" }, 400);
        for (const [i, cm] of list.entries()) {
          if (typeof cm !== "object" || cm === null) throw new TypeError(`comments[${i}]: expected an object`);
        }
        await env.STUDIO_SITES.put(key, JSON.stringify({ slug, comments: list, savedAt: Date.now() }));
        return json({ ok: true, slug, count: list.length });
      }
      const raw = await env.STUDIO_SITES.get(key);
      return json({ ok: true, slug, comments: raw ? (JSON.parse(raw).comments ?? []) : [] });
    }
    // G8: the CLIENT feedback — open (the visitors aren't logged in), the
    // caps keep the spam bounded, the feedback rides the same comments store
    // flagged "client: true" so the panel shows whose words they are
    if (url.pathname.startsWith("/api/feedback/") && request.method === "POST") {
      const slug = decodeURIComponent(url.pathname.slice("/api/feedback/".length));
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
      const text = String(body.text ?? "").trim().slice(0, 2000);
      if (!text) return json({ ok: false, error: "the feedback is empty" }, 400);
      const key = "comments:" + slug;
      const raw = await env.STUDIO_SITES.get(key);
      const list = raw ? ((JSON.parse(raw).comments ?? []) as unknown[]) : [];
      if (list.length >= 200) return json({ ok: false, error: "the feedback is full — the author will clear it" }, 409);
      list.push({ section: "from a visitor", text, client: true, at: Date.now() });
      await env.STUDIO_SITES.put(key, JSON.stringify({ slug, comments: list, savedAt: Date.now() }));
      return json({ ok: true });
    }
    // G5 completion: the asset library rides the edge — the saved-section
    // snapshots live in KV per site. Both ends admin-gated: the assets are
    // the author's design work, the visitors never see them.
    if (url.pathname.startsWith("/api/assets/") && (request.method === "GET" || request.method === "POST")) {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner" }, 401);
      const slug = decodeURIComponent(url.pathname.slice("/api/assets/".length));
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      const key = "assets:" + slug;
      if (request.method === "POST") {
        let body;
        try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
        const libs = Array.isArray(body.libraries) ? body.libraries.slice(0, 24) : null;
        if (!libs) return json({ ok: false, error: "libraries: expected a list" }, 400);
        for (const [i, lib] of libs.entries()) {
          if (typeof lib !== "object" || lib === null || !Array.isArray(lib.assets)) {
            throw new TypeError(`libraries[${i}]: expected an object with an assets list`);
          }
          if (lib.assets.length > 40) lib.assets = lib.assets.slice(0, 40);
        }
        const stored = { slug, libraries: libs, savedAt: Date.now() };
        try { checkStudioStorage(libs, stored, canonAssets(libs), 512_000, "asset library"); }
        catch (e) { if (e instanceof TypeError) return json({ ok: false, error: e.message }, e instanceof StudioSizeError ? 413 : 400); throw e; }
        await env.STUDIO_SITES.put(key, JSON.stringify(stored));
        return json({ ok: true, slug, count: libs.length });
      }
      const raw = await env.STUDIO_SITES.get(key);
      return json({ ok: true, slug, libraries: raw ? (JSON.parse(raw).libraries ?? []) : [] });
    }
    // ── MEDIA: the hosted Media Manager's store ────────────────────────────
    // Wix's article, kept as the panel's words (the four sources):
    //   https://support.wix.com/en/article/studio-editor-adding-creating-and-uploading-images
    //   "Click Media on the left side of the editor." → "Click + Upload Media."
    //   "Your computer: Drag and drop files into the Media Manager or click
    //    Upload from Computer."
    //   "Other Wix sites: Click My Wix Account … Click Upload Selection."
    //   "External platforms …: Click Connect … Click Upload Selection."
    //   "A URL: Click the Link icon … Paste the URL link and click Import."
    // The manual states NO numeric size limit and no format table; the 25 MB
    // ceiling is our transport bound (MAX_UPLOAD_BYTES in media.ts), named
    // honestly as ours, not as a Wix rule.
    //
    // The same four doors the local `deno task studio` serves exist here,
    // backed by the KV binding instead of a filesystem (workers/edge/
    // media-store.ts). Writes are owner-gated; the byte read is public
    // because a published page's <img>/<video> fetch carries no token —
    // exactly like a Wix media URL.
    const mediaKV = env.STUDIO_SITES as unknown as MediaKV;
    const mediaSite = (raw: string | null): string => {
      const slug = raw ?? "";
      if (!SLUG_RE.test(slug)) throw new TypeError(`illegal slug "${slug}"`);
      return slug.split("~")[0] ?? slug;
    };
    const mediaError = (e: unknown): Response => {
      if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
      if (e instanceof MediaStoreError) return json({ ok: false, error: e.message }, 503);
      throw e;
    };
    // the URL source's fetch: no credentials, no LAN (parseImportUrl), manual
    // redirects so every hop is re-checked, a 15 s budget, and the same
    // 25 MB ceiling as every other door
    const fetchImport = async (src: URL): Promise<{ bytes: Uint8Array; type: string }> => {
      let current = src;
      for (let hop = 0; hop <= 3; hop++) {
        const res = await fetch(current, {
          redirect: "manual",
          signal: AbortSignal.timeout(15_000),
          headers: { accept: "image/*", "user-agent": "nanonetes-studio-media-import/1" },
        });
        if (res.status >= 300 && res.status < 400) {
          const location = res.headers.get("location");
          if (!location) throw new TypeError("the import URL redirected without a location");
          if (hop === 3) throw new TypeError("the import URL redirected too many times");
          current = parseImportUrl(new URL(location, current).toString());
          continue;
        }
        if (!res.ok) throw new TypeError(`the import URL answered ${res.status}`);
        const type = (res.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase();
        const announced = Number(res.headers.get("content-length") ?? "0");
        if (Number.isFinite(announced) && announced > MAX_UPLOAD_BYTES) {
          throw new TypeError(`the import is over ${MAX_UPLOAD_BYTES} bytes (25 MB)`);
        }
        const bytes = new Uint8Array(await res.arrayBuffer());
        if (bytes.byteLength > MAX_UPLOAD_BYTES) {
          throw new TypeError(`the import is over ${MAX_UPLOAD_BYTES} bytes (25 MB)`);
        }
        return { bytes, type };
      }
      throw new TypeError("the import URL redirected too many times");
    };

    // source 1 + the shared write door: POST /api/studio/media
    //   JSON   { slug, filename, dataBase64, folder }  (the original contract)
    //   BINARY ?slug=&filename=&folder=  (the 25 MB path: no base64 inflation,
    //           so a phone video stays inside the worker's memory budget)
    if (url.pathname === "/api/studio/media" && request.method === "POST") {
      if (!(await verifyAdmin())) return json({ ok: false, error: "log in as the site's owner to upload media" }, 401);
      const contentType = (request.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase();
      try {
        let site: string;
        let name: string;
        let folder: string;
        let bytes: Uint8Array;
        if (contentType === "application/json") {
          let body: Record<string, unknown>;
          try { body = await request.json() as Record<string, unknown>; } catch {
            return json({ ok: false, error: "the body is not JSON" }, 400);
          }
          site = mediaSite(typeof body["slug"] === "string" ? body["slug"] : null);
          const media = validateMediaPayload({ name: body["filename"], dataBase64: body["dataBase64"] });
          name = media.name;
          bytes = media.bytes;
          folder = body["folder"] === undefined ? "" : String(body["folder"]);
        } else {
          site = mediaSite(url.searchParams.get("slug"));
          bytes = new Uint8Array(await request.arrayBuffer());
          if (bytes.byteLength > MAX_UPLOAD_BYTES) {
            return json({ ok: false, error: `media too large — ${bytes.byteLength} bytes, the limit is ${MAX_UPLOAD_BYTES} (25 MB)` }, 413);
          }
          const media = validateMediaBytes(url.searchParams.get("filename"), bytes);
          name = media.name;
          folder = url.searchParams.get("folder") ?? "";
        }
        // the folder law runs before any key is built
        mediaPathFor(name, folder === "" ? undefined : folder);
        const saved = await saveMedia(mediaKV, site, name, folder, bytes);
        return json({ ok: true, path: saved.path, name, size: saved.size });
      } catch (e) {
        return mediaError(e);
      }
    }
    // source 2: GET /api/studio/sites — "My Wix Account" lists the account's sites
    if (url.pathname === "/api/studio/sites" && request.method === "GET") {
      if (!(await verifyAdmin())) return json({ ok: false, error: "log in as the site's owner to read the account's sites" }, 401);
      try {
        return json({ ok: true, sites: await listAccountSites(mediaKV) });
      } catch (e) {
        return mediaError(e);
      }
    }
    // source 3: POST /api/studio/media-import — "Paste the URL link and click Import."
    if (url.pathname === "/api/studio/media-import" && request.method === "POST") {
      if (!(await verifyAdmin())) return json({ ok: false, error: "log in as the site's owner to import media" }, 401);
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch {
        return json({ ok: false, error: "the body is not JSON" }, 400);
      }
      try {
        const site = mediaSite(typeof body["slug"] === "string" ? body["slug"] : null);
        const src = parseImportUrl(body["url"]);
        const { bytes, type } = await fetchImport(src);
        // importNameFor also proves the served content type is an image
        const served = importNameFor(src, type);
        const name = typeof body["filename"] === "string" && body["filename"] !== "" ? body["filename"] : served;
        const media = validateMediaBytes(name, bytes);
        const folder = body["folder"] === undefined ? "" : String(body["folder"]);
        mediaPathFor(media.name, folder === "" ? undefined : folder);
        const saved = await saveMedia(mediaKV, site, media.name, folder, media.bytes);
        return json({ ok: true, path: saved.path, name: media.name, size: saved.size });
      } catch (e) {
        return mediaError(e);
      }
    }
    // the grid: GET /api/studio/media-list?slug=&folder=
    if (url.pathname === "/api/studio/media-list" && request.method === "GET") {
      if (!(await verifyAdmin())) return json({ ok: false, error: "log in as the site's owner to read the media shelf" }, 401);
      const slug = url.searchParams.get("slug") ?? "";
      try {
        const site = mediaSite(slug);
        const folder = url.searchParams.get("folder") ?? "";
        const listing = await listMedia(mediaKV, site, folder);
        return json({ ok: true, slug, folder, files: listing.files, folders: listing.folders });
      } catch (e) {
        return mediaError(e);
      }
    }
    // the bytes: GET|HEAD /api/studio/media?slug=&name= — thumbnails and the
    // page itself; Range is honoured so a video can be played and seeked
    if (url.pathname === "/api/studio/media" && (request.method === "GET" || request.method === "HEAD")) {
      try {
        const path = url.searchParams.get("name") ?? "";
        const site = mediaSite(url.searchParams.get("slug"));
        // the name grammar is shared with the write side: one optional folder,
        // a bare file name, never a traversal
        parseMediaName(path);
        const stored = await readMedia(mediaKV, site, path);
        if (!stored) return json({ ok: false, error: "not found" }, 404);
        return mediaResponse(stored, request);
      } catch (e) {
        return mediaError(e);
      }
    }
    // G-multipage: a page's slug change leaves Wix's 301 behind it — "Wix
    // automatically creates a 301 redirect for the page so the old link
    // refers to the new link" (studio-editor-adding-and-managing-pages). The
    // studio posts the old→new pair here on rename; the published host
    // answers the old path with a 301 (see the subdomain branch). Admin-gated
    // like every other write: the redirect map is the owner's site state.
    if (url.pathname.startsWith("/api/redirects/") && request.method === "POST") {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner" }, 401);
      const site = decodeURIComponent(url.pathname.slice("/api/redirects/".length));
      if (!SLUG_RE.test(site) || site.includes("~")) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
      const from = typeof body.from === "string" ? body.from : null;
      const to = typeof body.to === "string" ? body.to : null;
      if (from === null || to === null) return json({ ok: false, error: "redirects: expected from and to" }, 400);
      const key = "redirects:" + site;
      const map = addRedirect(parseRedirects(await env.STUDIO_SITES.get(key)), from, to);
      await env.STUDIO_SITES.put(key, JSON.stringify(map));
      return json({ ok: true, site, count: Object.keys(map).length });
    }
    if (url.pathname === "/api/save" && request.method === "POST") {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to save" }, 401);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
      const slug = String(body.slug ?? "");
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      const model = body.model;
      if (!model || typeof model !== "object" || !model.slots) return json({ ok: false, error: "the model carries no slots" }, 400);
      const stored = { slug, model, savedAt: Date.now() };
      try {
        const sections = canonSections(model);
        checkStudioStorage(model, stored, sections, 2_000_000, "page model");
        if (sections.length) pageModelFromRaw(model);
      } catch (e) { if (e instanceof TypeError) return json({ ok: false, error: e.message }, e instanceof StudioSizeError ? 413 : 400); throw e; }
      await env.STUDIO_SITES.put("site:" + slug, JSON.stringify(stored));
      // G9: the domain attach — every saved site lives at <SITE>.nanonetes.com
      // (a page save attaches the site, never a "site~page" host). A failure
      // never blocks the save — the next save/publish retries the attach.
      await attachSiteDomain(env, slug.split("~")[0] || slug);
      // no lawReport here: the edge runs no law battery — the client says "saved · edge" honestly
      return json({ ok: true, slug });
    }
    // ---------- the page registry: shared, server-held ----------
    // The site's page list used to live only in the browser's localStorage.
    // It is KV state now ("pages:<site>"), so a page added in one browser is
    // visible in another and a publish has a server-side list to act on.
    //   GET    /api/pages/<site>        → registered page names
    //   POST   /api/pages/<site>        → add   { name }
    //   DELETE /api/pages/<site>/<name> → remove
    if (url.pathname.startsWith("/api/pages/")) {
      const parts = url.pathname.slice("/api/pages/".length).split("/");
      const site = decodeURIComponent(parts[0] ?? "");
      if (!SLUG_RE.test(site) || site.includes("~")) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      const key = "pages:" + site;
      if (request.method === "GET" && parts.length === 1) {
        return json({ ok: true, site, pages: parsePageRegistry(await env.STUDIO_SITES.get(key)) });
      }
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to manage pages" }, 401);
      if (request.method === "POST" && parts.length === 1) {
        let body;
        try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
        const added = addPage(parsePageRegistry(await env.STUDIO_SITES.get(key)), typeof body?.name === "string" ? body.name : "");
        if (!added.ok) return json(added, 400);
        await env.STUDIO_SITES.put(key, serializePageRegistry(site, added.pages));
        return json({ ok: true, site, pages: added.pages, slug: site + "~" + added.slug });
      }
      if (request.method === "DELETE" && parts.length === 2) {
        const name = validPageName(decodeURIComponent(parts[1] ?? ""));
        if (!name) return json({ ok: false, error: `"${parts[1] ?? ""}" is not a page name` }, 400);
        const pages = parsePageRegistry(await env.STUDIO_SITES.get(key));
        if (!pages.includes(name)) return json({ ok: false, error: `"${name}" is not a page of "${site}"` }, 400);
        const next = removePage(pages, name);
        await env.STUDIO_SITES.put(key, serializePageRegistry(site, next));
        return json({ ok: true, site, pages: next, slug: site + "~" + name });
      }
      return json({ ok: false, error: "method not allowed" }, 405);
    }
    // ---------- site custom code: the Wix Settings > Custom Code list ----------
    //   GET  /api/site-custom/<site> → the site's snippets
    //   POST /api/site-custom/<site> → replace  { custom }
    // Site state beside the page registry; never a page-model field. The whole
    // list is owner-gated: the published bytes carry it, so a visitor may read
    // it only in the composed page, not through the management API.
    if (url.pathname.startsWith("/api/site-custom/")) {
      const site = decodeURIComponent(url.pathname.slice("/api/site-custom/".length));
      if (!SLUG_RE.test(site) || site.includes("~")) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to manage custom code" }, 401);
      const key = "custom:" + site;
      if (request.method === "GET") {
        return json({ ok: true, site, custom: await readSiteCustom(env, site) });
      }
      if (request.method === "POST") {
        let body;
        try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
        let custom: SiteCustomCode[];
        try {
          custom = siteCustomFromRaw(body?.custom ?? []);
        } catch (e) {
          if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
          throw e;
        }
        await env.STUDIO_SITES.put(key, JSON.stringify({ site, custom, savedAt: Date.now() }));
        return json({ ok: true, site, custom });
      }
      return json({ ok: false, error: "method not allowed" }, 405);
    }
    // ---------- Publish: site-level, every registered page in one act ----------
    // Wix: "Click Publish at the top right of the editor to make your changes
    // live." The current page's live model plus every registered page are
    // composed with the site menu applied and written together. A page with no
    // stored model is reported in `skipped`, never invented.
    if (url.pathname.startsWith("/api/publish/") && request.method === "POST") {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to publish" }, 401);
      const site = decodeURIComponent(url.pathname.slice("/api/publish/".length));
      if (!SLUG_RE.test(site) || site.includes("~")) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
      const slug = typeof body?.slug === "string" ? body.slug : site;
      const pages = parsePageRegistry(await env.STUDIO_SITES.get("pages:" + site));
      const targets = [...new Set([site, slug, ...pages.map((p) => site + "~" + p)])];
      const htmlBySlug = new Map<string, string>();
      for (const t of targets) {
        const raw = await env.STUDIO_SITES.get("site:" + t);
        if (!raw) continue;
        try { htmlBySlug.set(t, composePage(JSON.parse(raw).model, citizen)); } catch { /* a corrupt page is skipped, not invented */ }
      }
      const plan = planSitePublish(site, slug, body?.model, pages, (t) => htmlBySlug.get(t) ?? "");
      if (!plan.ok || !plan.entries) {
        return json({ ok: false, site, published: [], skipped: [], lawReport: { ok: false, checks: 0, violationsCount: 0 }, error: plan.error ?? "the publish plan could not be built" }, 400);
      }
      const published: string[] = [];
      const skipped = [...(plan.skipped ?? [])];
      // The client's live custom-code list rides the publish body; when present
      // it is validated and stored first, so a publish that follows an Apply
      // cannot race the Apply's own POST. Absent, the KV registry is the source.
      let siteCustom = await readSiteCustom(env, site);
      if (body?.siteCustom !== undefined) {
        let incoming: SiteCustomCode[];
        try {
          incoming = siteCustomFromRaw(body.siteCustom);
        } catch (e) {
          if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
          throw e;
        }
        await env.STUDIO_SITES.put("custom:" + site, JSON.stringify({ site, custom: incoming, savedAt: Date.now() }));
        siteCustom = incoming;
      }
      let checks = 0;
      let violations = 0;
      for (const entry of plan.entries) {
        const pageName = pageNameOfSlug(entry.slug);
        const siteCtx = siteCustom.length ? { pageName, custom: siteCustom } : undefined;
        const report = runAllLaws(composePage(entry.model, citizen, siteCtx));
        checks += report.checks;
        violations += report.violations.length;
        await env.STUDIO_SITES.put("site:" + entry.slug, JSON.stringify({ slug: entry.slug, model: entry.model, savedAt: Date.now() }));
        published.push(entry.slug);
      }
      await attachSiteDomain(env, site);
      return json({ ok: published.length > 0, site, published, skipped, lawReport: { ok: violations === 0, checks, violationsCount: violations } });
    }
    // The working copy: the editor's reopen path. Wix's editor reopens onto
    // the autosaved working copy ("sites are saved automatically, after every
    // change you make"); our autosave writes the shadow record "draft-<slug>",
    // so the draft wins over the published page. Admin-gated like the comments
    // and asset library — a draft is the author's unpublished work, never the
    // visitor's. A missing/garbled draft quietly falls back to the published
    // model, so a site that never autosaved still opens.
    if (url.pathname.startsWith("/api/working/") && request.method === "GET") {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to open the editor" }, 401);
      const slug = decodeURIComponent(url.pathname.slice("/api/working/".length));
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      const draftRaw = await env.STUDIO_SITES.get("site:draft-" + slug);
      if (draftRaw) {
        try { return json({ ok: true, slug, source: "draft", model: JSON.parse(draftRaw).model }); }
        catch { /* a corrupt draft never hides the published site — fall through */ }
      }
      const pubRaw = await env.STUDIO_SITES.get("site:" + slug);
      if (!pubRaw) return json({ ok: false, reason: `"${slug}" was not built by the studio — it opens read-only until it is` }, 404);
      return json({ ok: true, slug, source: "published", model: JSON.parse(pubRaw).model });
    }
    if (url.pathname.startsWith("/api/site/") && request.method === "GET") {
      const slug = decodeURIComponent(url.pathname.slice("/api/site/".length));
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      const raw = await env.STUDIO_SITES.get("site:" + slug);
      if (!raw) return json({ ok: false, reason: `"${slug}" was not built by the studio — it opens read-only until it is` }, 404);
      return json({ ok: true, slug, model: JSON.parse(raw).model });
    }
    if (url.pathname === "/api/citizens" || url.pathname === "/api/templates") {
      const file = "/assets/studio/" + url.pathname.slice(5) + ".json";
      return env.ASSETS.fetch(new Request(new URL(file, url.origin), request));
    }

    if (candidate === null || candidate === "" || candidate === "www") {
      // The CEO's admin doors moved off the apex and onto their own hosts. An
      // apex path that used to serve them now sends the browser onward, so one
      // address family answers for them and nothing is reachable two ways.
      const moved: Record<string, string> = {
        "/admin": "https://admin.nanonetes.com/",
        "/mail": "https://mail.nanonetes.com/",
        "/crm": "https://crm.nanonetes.com/",
      };
      const path = url.pathname;
      for (const [from, to] of Object.entries(moved)) {
        if (path === from || path === from + "/" || path.startsWith(from + "/")) {
          return new Response(null, {
            status: 301,
            headers: {
              location: to + path.slice(from.length + 1) + url.search,
              "cache-control": "public, max-age=3600",
            },
          });
        }
      }
      // The brand homepage is a static asset (public/index.html) that carries the
      // owner's empty slot. Pages answers it here, so this is the only place the
      // slot can be filled for a proved admin — and the only place a non-admin's
      // copy can stay byte-identical. Every other apex path passes through
      // untouched: the asset server is a cache, not a decorator.
      if ((path === "/" || path === "/index.html") && (request.method === "GET" || request.method === "HEAD")) {
        // One server-to-server question answers both the admin row and the
        // identity chip; the identity answer is also what removes the flash of
        // "Sign in" on a page the person is already signed in to.
        const cookie = request.headers.get("Cookie") || "";
        if (cookie.includes("nn_session=")) {
          const page = await env.ASSETS.fetch(request);
          if (page.ok) {
            // Two questions, answered independently: an identity can be known
            // without being an admin, and an admin claim must not depend on the
            // profile carrying an email.
            const email = await proveIdentity(request);
            const admin = await proveAdmin(request);
            const body = withAdminNav(withAuthSlot(await page.text(), email), admin);
            return new Response(request.method === "HEAD" ? null : body, {
              status: page.status,
              headers: page.headers,
            });
          }
          return page;
        }
      }
      return env.ASSETS.fetch(request);
    }

    // First-class platform hosts served by this same project (not therapist
    // sites): crm.nanonetes.com → /crm/. Only the page path is rewritten —
    // assets live at the project root and must pass through untouched
    // (rewriting /assets/* into /crm/assets/* 404s the whole page: A13 lesson).
    // admin and mail join crm here: the company's three owner-only doors are
    // subdomains, never apex paths. Their own workers gate the data; this only
    // decides which asset tree answers the page.
    if (candidate === "crm" || candidate === "admin") {
      if (url.pathname === "/" || url.pathname === "") {
        // The console page is the one thing here that must not reach a visitor
        // who cannot prove the claim. Its data was always server-gated, but the
        // shell alone names every capability — impersonation, seed accounts,
        // test-data wipes, the fleet control plane — so serving it to anyone
        // discloses the reserved area's whole shape (CEO law: the server sees
        // whether the person is an admin). Assets, including the console's own
        // client modules, still pass through: they are inert without the page
        // that wires them up, and gating them would break the signed-in console.
        if (candidate === "admin" && !(await proveAdmin(request))) {
          return new Response(null, {
            status: 302,
            headers: { location: "https://nanonetes.com/account/", "cache-control": "private, no-store" },
          });
        }
        return env.ASSETS.fetch(new Request(new URL("/" + candidate + "/", url.origin), request));
      }
      return env.ASSETS.fetch(request);
    }

    // The studio's own home: studio.nanonetes.com serves the editor exactly as
    // nanonetes.com/studio does (same SPA, same boot APIs at the project root).
    if (candidate === "studio") {
      if (url.pathname === "/" || url.pathname === "") {
        return env.ASSETS.fetch(new Request(new URL("/studio/", url.origin), request));
      }
      return env.ASSETS.fetch(request);
    }

    // MindLink's public face: mindlink.nanonetes.com serves the Memory 1 explorer
    // (a static export refreshed by knowledge/etl/export_web.py after each phase).
    if (candidate === "mindlink") {
      const p = url.pathname;
      const target = p === "/" || p === "" ? "/mindlink/"
        : p.startsWith("/mindlink/") ? p
        : "/mindlink" + p;
      return env.ASSETS.fetch(new Request(new URL(target + url.search, url.origin), request));
    }

    // The platform's live directory & XML sitemap: sitemap.nanonetes.com
    if (candidate === "sitemap") {
      if (url.pathname === "/" || url.pathname === "") {
        return env.ASSETS.fetch(new Request(new URL("/sitemap/", url.origin), request));
      }
      if (url.pathname === "/sitemap.xml") {
        return env.ASSETS.fetch(new Request(new URL("/sitemap.xml", url.origin), request));
      }
      return env.ASSETS.fetch(request);
    }

    let slug = null;
    const SITES_MAP: Record<string, string> = SITES;
    if (!candidate.includes(".") && SITES_MAP[candidate]) {
      slug = candidate;
    }

    // THE PUBLISHED SUBDOMAIN: an unknown *.nanonetes.com that names a saved
    // site composes it from KV — every studio site lives at its own URL,
    // Wix's wixstudio.io pattern. Nothing found = the honest 404, never
    // brand content.
    //
    // MULTI-PAGE (Wix: "URL slug: This text is the last part of the page's
    // URL") — the path chooses the page, not the home model. `/` is the
    // site's home (`site:<site>`); `/about` is its page (`site:<site>~about`).
    // A path that is not a page URL (a static asset, `favicon.ico`,
    // `/assets/…`) passes through to the asset server instead of painting
    // the home page over it.
    if (!slug && !candidate.includes(".") && SLUG_RE.test(candidate)) {
      const site = candidate;
      // the site's own SEO files, at the site's root (Wix: sitemap.xml at
      // the end of the domain name). They describe the home page's model.
      const seoFile = url.pathname === "/sitemap.xml"
        ? "sitemap.xml"
        : url.pathname === "/pages-sitemap.xml"
        ? "pages-sitemap.xml"
        : url.pathname === "/robots.txt"
        ? "robots.txt"
        : null;
      if (seoFile) {
        const raw = await env.STUDIO_SITES.get("site:" + site);
        if (!raw) return notFoundPage(env, url, request);
        return await seoResponse(env, site, `${url.origin}/`, (name) => url.origin + pagePathFor(name), seoFile);
      }
      // A site's uploaded media: the composed page references
      // `assets/studio/<folder?>/<name>`, and those bytes live in KV, not in
      // the static bundle. A name the store does not hold falls through to
      // the asset server, so a file shipped in public/ still wins — and a
      // published page's <img>/<video> needs no token, like a Wix media URL.
      if (url.pathname.startsWith("/assets/studio/")) {
        let rel: string;
        try {
          // the store's grammar is site-relative — no leading slash
          rel = decodeURIComponent(url.pathname.slice(1));
        } catch {
          return json({ ok: false, error: "the media path is not valid URL encoding" }, 400);
        }
        try {
          const stored = await readMediaPath(mediaKV, site, rel);
          if (stored) return mediaResponse(stored, request);
        } catch (e) {
          if (e instanceof MediaStoreError) return json({ ok: false, error: e.message }, 503);
          if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
          throw e;
        }
      }
      const pageName = pageNameFromPath(url.pathname);
      if (pageName === null) {
        // not a page URL — let the asset server answer (static files, 404)
        return env.ASSETS.fetch(request);
      }
      // `/about/` is the same page as `/about`; serve one canonical address so
      // the page's RELATIVE asset paths resolve from the site root.
      if (needsCanonicalRedirect(url.pathname)) {
        return new Response(null, { status: 301, headers: { location: url.origin + pagePathFor(pageName) + url.search } });
      }
      const key = pageName === HOME_PAGE ? "site:" + site : "site:" + site + "~" + pageName;
      const raw = await env.STUDIO_SITES.get(key);
      if (raw) {
        try {
          const stored = JSON.parse(raw);
          // the manual's default canonical is the page URL; an author-set
          // canonical wins. The home is `origin/`; a page is `origin/about`.
          const model = withDefaultCanonical(stored.model, url.origin + pagePathFor(pageName));
          const custom = await readSiteCustom(env, site);
          const html = composePage(model, citizen, { pageName, custom });
          return new Response(html, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
        } catch (e) {
          return json({ ok: false, error: "the stored model failed to compose: " + String(e).slice(0, 120) }, 500);
        }
      }
      // Wix "automatically creates a 301 redirect for the page so the old link
      // refers to the new link" — a renamed page's old path is permanent now.
      const target = pageName === HOME_PAGE ? undefined : redirectTarget(
        parseRedirects(await env.STUDIO_SITES.get("redirects:" + site)),
        pageName,
      );
      if (target !== undefined) {
        return new Response(null, { status: 301, headers: { location: url.origin + pagePathFor(target) } });
      }
      // Static client portfolio fallback: if /clients/<site>/ exists in static
      // assets, serve it at <site>.nanonetes.com as a first-class client site.
      const clientUrl = new URL("/clients/" + site + (url.pathname === "/" ? "/" : url.pathname), url.origin);
      const clientRes = await env.ASSETS.fetch(new Request(clientUrl, request));
      if (clientRes.status !== 404) {
        return clientRes;
      }
      // no such page — the honest 404, never the home page wearing its URL
      return notFoundPage(env, url, request);
    }

    if (!slug) {
      const notFound = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
      return new Response(notFound.body, { status: 404, headers: notFound.headers });
    }

    const rewritten = new URL(request.url);
    rewritten.pathname = "/therapists/" + SITES_MAP[slug] + (url.pathname === "/" ? "/" : url.pathname);
    const response = await env.ASSETS.fetch(new Request(rewritten, request));

    if (response.status !== 404) {
      return response;
    }
    // A missing subdomain asset should not reveal the brand site's
    // content — serve the brand 404 page with a 404 status.
    const notFound = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
    return new Response(notFound.body, { status: 404, headers: notFound.headers });
  },
};
