// nn-mail — the nanonetes mail system.
//
// The law: mail addressed to ANY @nanonetes.com address is OURS. It never
// redirects to a third-party inbox; it lands on our own edge (this worker),
// is parsed by postal-mime, and is stored in OUR D1 + OUR KV. Sending goes
// out through the send_email binding — no relay, no signup, no cost.
// The webmail UI at /mail is admin-gated with the SAME Firebase gate the
// studio edge uses (aud=nanonetes, the admin claim, the x509→SPKI verify).
//
// Adding an address = nothing. The catch-all rule feeds this worker, so
// every possible @nanonetes.com mailbox exists the moment mail arrives.
//
// THE SPEED CONTRACT (2026-11-27):
//   1. Google's x509 set is fetched ONCE per isolate (and once into Cloudflare's
//      cache). It used to be fetched on every single API call — that alone
//      cost 3–12 s per request.
//   2. The imported CryptoKey per `kid` is memoised, so the DER→SPKI walk and
//      importKey() happen once per key, not once per request.
//   3. The schema is created/verified ONCE per isolate, not five D1 round
//      trips before every query.
//   4. Every API response carries Server-Timing, so the UI (and a curl) can
//      see exactly where the milliseconds went.

import PostalMime from "postal-mime";
import { UI } from "./ui";

// The same public Firebase values as public/assets/brand/firebase-config.js, which
// the webmail's sign-in expects to load from /assets/brand/. Duplicated here only
// because this Worker has no assets binding; tests/mail-config.test.mjs proves the
// two agree, so a change to one without the other fails the battery.
const MAIL_FIREBASE_CONFIG = `window.NN_FIREBASE = {
  apiKey: "AIzaSyAFEPaEzUmiXo1YecJBncuplWAv1NDUi-w",
  authDomain: "nanonetes.firebaseapp.com",
  projectId: "nanonetes",
  appId: "1:709923784141:web:f9e8fc35084c5accba7084",
  storageBucket: "nanonetes.firebasestorage.app",
  messagingSenderId: "709923784141",
};
window.NN_API_BASE = "https://nanonetes-api.dwikaljit.workers.dev";
window.NN_AUTH_HOST = "https://auth.nanonetes.com";
`;

interface Env {
  MAILDB: D1Database;
  MAILKV: KVNamespace;
  EMAIL: { send: (msg: Record<string, unknown>) => Promise<{ messageId: string }> };
  BREVO_API_KEY?: string;
}

const PREVIEW_LEN = 240;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ── request timing: every leg of the request is measured, none guessed ──

type Timer = { parts: string[]; lap: (name: string) => number; total: () => number };

const timer = (): Timer => {
  const t0 = performance.now();
  let last = t0;
  return {
    parts: [],
    lap(name) {
      const now = performance.now();
      const d = now - last;
      this.parts.push(`${name};dur=${d.toFixed(1)}`);
      last = now;
      return d;
    },
    total() { return performance.now() - t0; },
  };
};

const enc = new TextEncoder();

const json = (o: unknown, s = 200, extra: Record<string, string> = {}, t?: Timer) =>
  new Response(JSON.stringify(o), {
    status: s,
    headers: {
      "content-type": "application/json",
      "cache-control": "private, no-store",
      ...(t ? { "server-timing": t.parts.join(", ") } : {}),
      ...extra,
    },
  });

// ── the Firebase admin gate — ported from the studio edge, same law ──

const CERT_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
const CERT_TTL_MAX = 6 * 60 * 60; // google rotates kids; never trust longer than 6h

let certMemo: { at: number; ttl: number; certs: Record<string, string> } | null = null;
const keyMemo = new Map<string, CryptoKey>();

const googleCerts = async (force = false): Promise<Record<string, string>> => {
  if (!force && certMemo && Date.now() < certMemo.at + certMemo.ttl) return certMemo.certs;
  const r = await fetch(CERT_URL, {
    // cacheEverything puts the set in Cloudflare's own cache for every isolate,
    // not just this one. cacheTtl is a ceiling; Google's own max-age wins below.
    cf: { cacheEverything: true, cacheTtl: CERT_TTL_MAX, cacheKey: "nn-mail/google-x509" },
  } as RequestInit);
  if (!r.ok) throw new Error("cert fetch " + r.status);
  const certs = (await r.json()) as Record<string, string>;
  const cc = r.headers.get("cache-control") || "";
  const maxAge = Number((cc.match(/max-age=(\d+)/) || [])[1] || CERT_TTL_MAX);
  certMemo = { at: Date.now(), ttl: Math.max(90, Math.min(maxAge, CERT_TTL_MAX)), certs };
  return certs;
};

const decSeg = (s: string) =>
  JSON.parse(
    atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - (s.length % 4)) % 4)),
  );

const derTLV = (der: Uint8Array, pos: number) => {
  const tag = der[pos];
  let len = der[pos + 1] ?? 0;
  let hdr = 2;
  if (len & 128) {
    const n = len & 127;
    len = 0;
    for (let k = 0; k < n; k++) len = len * 256 + (der[pos + 2 + k] ?? 0);
    hdr = 2 + n;
  }
  return { tag, start: pos, contentStart: pos + hdr, end: pos + hdr + len };
};

const certToSpki = (pem: string): ArrayBuffer => {
  const b64 = pem.split("\n").filter((l) => l && !l.includes("-----")).join("");
  const der = new Uint8Array(atob(b64).split("").map((ch) => ch.charCodeAt(0)));
  const root = derTLV(der, 0);
  const tbs = derTLV(der, root.contentStart);
  let pos = tbs.contentStart;
  while (pos < tbs.end) {
    const t = derTLV(der, pos);
    if (t.tag === 48) {
      const alg = derTLV(der, t.contentStart);
      const o = alg.contentStart + 2;
      const isRsa = der.length - o > 8 && der[o] === 42 && der[o + 1] === 134 && der[o + 2] === 72
        && der[o + 3] === 134 && der[o + 4] === 247 && der[o + 5] === 13 && der[o + 6] === 1
        && der[o + 7] === 1 && der[o + 8] === 1;
      if (isRsa) return der.buffer.slice(t.start, t.end) as ArrayBuffer;
    }
    pos = t.end;
  }
  throw new Error("no RSA SPKI in the cert");
};

type Claims = { admin?: boolean; exp?: number; aud?: string; iss?: string };

/**
 * The owner, proved from the company session.
 *
 * Mail used to accept nothing but a Firebase Bearer token, so a person already
 * signed in to nanonetes.com — holding the domain-wide `nn_session` cookie —
 * was asked to sign in AGAIN on mail.nanonetes.com. That is the one thing the
 * company's identity rule forbids ("once you sign in, it stays").
 *
 * The cookie is HttpOnly, so no script can read it and no client can vouch for
 * it; the claim is settled server to server against the auth host. Same shape
 * the studio's /member/exchange uses. Refuses an absent, malformed, unreachable
 * or non-admin answer, and never invents an owner.
 */
const AUTH_HOST = "https://auth.nanonetes.com";
const sessionOwner = async (request: Request, t?: Timer): Promise<Claims | null> => {
  const seen = (request.headers.get("cookie") || "")
    .split(";").map((p) => p.trim()).filter((p) => p.startsWith("nn_session="));
  if (seen.length !== 1) return null;
  const token = seen[0]!.slice("nn_session=".length);
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  try {
    const res = await fetch(`${AUTH_HOST}/api/me`, {
      method: "GET",
      headers: { cookie: `nn_session=${token}`, accept: "application/json" },
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });
    t?.lap("session");
    if (!res.ok) return null;
    const body = await res.json() as { user?: { id?: unknown; isAdmin?: unknown } };
    const user = body?.user;
    if (!user || typeof user.id !== "string" || !user.id || user.isAdmin !== true) return null;
    // The webmail reads no claim beyond "this is the owner", so the shape stops here.
    return { admin: true };
  } catch {
    return null;
  }
};

/** The owner, by either proof: a Firebase Bearer token, or the company session. */
const verifyOwner = async (request: Request, t?: Timer): Promise<Claims | null> => {
  const bearer = await verifyAdmin(request, t);
  if (bearer) return bearer;
  return sessionOwner(request, t);
};

const verifyAdmin = async (request: Request, t?: Timer): Promise<Claims | null> => {
  try {
    const auth = request.headers.get("authorization") || "";
    if (!auth.startsWith("Bearer ")) return null;
    const token = auth.slice(7);
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const header = decSeg(parts[0] ?? "");
    const claims = decSeg(parts[1] ?? "") as Claims;
    if (claims.aud !== "nanonetes" || claims.iss !== "https://securetoken.google.com/nanonetes") return null;
    if ((claims.exp ?? 0) * 1e3 < Date.now()) return null;
    if (claims.admin !== true) return null;

    const kid = String(header.kid || "");
    let key = keyMemo.get(kid);
    if (!key) {
      // one cert fetch per isolate per key rotation — the old code paid this
      // on every request, and Google itself measured 2.6–11.7 s.
      let certs = await googleCerts();
      let pem = certs[kid];
      if (!pem) { certs = await googleCerts(true); pem = certs[kid]; }
      if (!pem) return null;
      key = await crypto.subtle.importKey(
        "spki", certToSpki(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"],
      );
      keyMemo.set(kid, key);
    }
    t?.lap("auth");

    const sigB64 = parts[2] ?? "";
    const sig = Uint8Array.from(
      atob(sigB64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - (sigB64.length % 4)) % 4)),
      (ch) => ch.charCodeAt(0),
    );
    const ok = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5", key, sig, enc.encode((parts[0] ?? "") + "." + (parts[1] ?? "")),
    );
    return ok ? claims : null;
  } catch (e) {
    console.log("verifyAdmin failed:", String(e).slice(0, 300));
    return null;
  }
};

// ── storage ──

// One init per isolate, and a cheap KV marker so a NEW isolate does not re-run
// the DDL batch. The old version ran CREATE TABLE + CREATE INDEX + two
// always-failing ALTERs before EVERY query — five D1 round trips of pure
// overhead on a database that serves from HKG.
const SCHEMA_VERSION = "nn-mail/schema=v2";
let schemaReady: Promise<void> | null = null;

const ensureSchema = (db: D1Database, kv: KVNamespace): Promise<void> => {
  if (!schemaReady) {
    schemaReady = (async () => {
      // a warm marker means some isolate already built this schema
      try {
        if (await kv.get("meta/schema") === SCHEMA_VERSION.split("=")[1]) return;
      } catch { /* KV miss is fine — fall through to the real check */ }
      await db.batch([
        db.prepare(
          "CREATE TABLE IF NOT EXISTS mails (id TEXT PRIMARY KEY, mailbox TEXT NOT NULL, from_addr TEXT, from_name TEXT, subject TEXT, date TEXT, size INTEGER, read INTEGER DEFAULT 0, preview TEXT, to_addr TEXT, sent INTEGER DEFAULT 0)",
        ),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_mailbox_date ON mails (mailbox, date DESC)"),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_mailbox_sent_date ON mails (mailbox, sent, date DESC)"),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_sent_date ON mails (sent, date DESC)"),
      ]);
      const info = await db.prepare("PRAGMA table_info(mails)").all<{ name: string }>();
      const have = new Set((info.results ?? []).map((r) => r.name));
      const want: [string, string][] = [
        ["to_addr", "TEXT"], ["sent", "INTEGER DEFAULT 0"],
        ["msg_id", "TEXT"], ["refs", "TEXT"], ["replied", "INTEGER DEFAULT 0"],
      ];
      for (const [name, type] of want) {
        if (have.has(name)) continue;
        try { await db.prepare(`ALTER TABLE mails ADD COLUMN ${name} ${type}`).run(); }
        catch { /* another isolate won the race; the column stands */ }
      }
      await kv.put("meta/schema", SCHEMA_VERSION.split("=")[1]).catch(() => {});
    })().catch((e) => {
      schemaReady = null; // let the next request try again rather than wedge
      throw e;
    });
  }
  return schemaReady;
};

const previewOf = (text: string | undefined, html: string | undefined) => {
  const src = (text || (html || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  return src.slice(0, PREVIEW_LEN);
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DOMAIN = "nanonetes.com";

// ── the email handler: every @nanonetes.com mail lands here ──

const handleEmail = async (message: ForwardableEmailMessage, env: Env): Promise<void> => {
  const id = crypto.randomUUID();
  const to = message.to.toLowerCase();
  const mailbox = to.slice(0, to.lastIndexOf("@"));
  const raw = new Uint8Array(await new Response(message.raw).arrayBuffer());
  const parsed = await new PostalMime().parse(raw);
  const date = parsed.date ? new Date(parsed.date).toISOString() : new Date().toISOString();

  // threading: keep the Message-ID and the chain so a reply we send from
  // /mail lands as a REPLY in the other side's inbox, not a fresh thread.
  const hdrs = message.headers;
  const msgId = hdrs.get("message-id") || "";
  const refs = hdrs.get("references") || hdrs.get("in-reply-to") || "";

  const b64 = (buf: ArrayBuffer) => {
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(bin);
  };

  const atts: { filename: string; size: number; type: string; content: string }[] = [];
  for (const a of parsed.attachments ?? []) {
    const safe = (a.filename || "attachment").replace(/[^\w.\- ]+/g, "_").slice(0, 80);
    // postal-mime can hand back a string, an ArrayBuffer, or a Uint8Array
    // depending on the part's transfer encoding — normalise before sizing.
    const raw = a.content;
    const buf: ArrayBuffer = typeof raw === "string"
      ? new TextEncoder().encode(raw).buffer as ArrayBuffer
      : raw instanceof Uint8Array
        ? raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer
        : raw;
    atts.push({
      filename: safe,
      size: buf.byteLength,
      type: a.mimeType || "application/octet-stream",
      content: b64(buf),
    });
  }

  try {
    await env.MAILKV.put(`mail/${id}`, JSON.stringify({
      id, mailbox, to, from: parsed.from, toList: parsed.to,
      subject: parsed.subject || "(no subject)", date,
      text: parsed.text || "", html: parsed.html || "",
      attachments: atts, sent: false, receivedAt: new Date().toISOString(),
      msg_id: msgId, refs,
    }));
  } catch (e) {
    console.error("nn-mail KV put failed:", String(e).slice(0, 300));
  }

  await env.MAILDB.prepare(
    "INSERT INTO mails (id, mailbox, from_addr, from_name, subject, date, size, read, preview, msg_id, refs) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)",
  ).bind(
    id, mailbox,
    parsed.from?.address || message.from || "",
    parsed.from?.name || "",
    parsed.subject || "(no subject)",
    date, raw.byteLength, previewOf(parsed.text, parsed.html),
    msgId, refs,
  ).run();
};

// ── the fetch handler: the API + the webmail UI ──

const handleFetch = async (request: Request, env: Env): Promise<Response> => {
  const url = new URL(request.url);
  const p = url.pathname.replace(/^\/mail\/?/, "/");

  if (p === "/" || p === "") {
    // the shell is the same for everyone and changes only on deploy
    return new Response(UI, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=60, must-revalidate",
      },
    });
  }

  // The webmail's sign-in reads the public Firebase config, which used to be
  // resolved by the apex because mail lived at nanonetes.com/mail. On its own
  // host (mail.nanonetes.com) that path must answer here or the login dies
  // silently. The values are public by design — Firebase governs access by its
  // authorized domains, never by secrecy of this file — so this worker serves
  // the identical config rather than adding an assets binding for one file.
  if (p === "/assets/brand/firebase-config.js") {
    return new Response(MAIL_FIREBASE_CONFIG, {
      headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=300" },
    });
  }

  if (!p.startsWith("/api")) return json({ ok: false, error: "not found" }, 404);

  const t = timer();

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "access-control-allow-headers": "authorization,content-type" } });
  }

  // A Bearer token (the webmail's own sign-in) or the company session cookie —
  // whichever the browser already holds. Mail is the owner's door, and the owner
  // should never be asked twice.
  const claims = await verifyOwner(request, t);
  if (!claims) return json({ ok: false, error: "log in as the domain's owner" }, 401, {}, t);

  await ensureSchema(env.MAILDB, env.MAILKV);
  t.lap("schema");

  if (p === "/api/mailboxes" && request.method === "GET") {
    const { results } = await env.MAILDB.prepare(
      "SELECT mailbox, SUM(CASE WHEN sent = 0 THEN 1 ELSE 0 END) AS total, SUM(CASE WHEN sent = 0 AND read = 0 THEN 1 ELSE 0 END) AS unread, SUM(CASE WHEN sent = 1 THEN 1 ELSE 0 END) AS sent FROM mails GROUP BY mailbox ORDER BY mailbox",
    ).all();
    t.lap("db");
    // The list changes on every send and every delivery. Caching it even for
    // five seconds means "send a mail → it is not in Sent yet", which reads as
    // a bug. The query costs ~190 ms; correctness wins.
    return json({ ok: true, mailboxes: results }, 200, { "cache-control": "private, no-store" }, t);
  }

  if (p === "/api/mails" && request.method === "GET") {
    const box = url.searchParams.get("box") || "";
    const sent = url.searchParams.get("sent") === "1" ? 1 : 0;
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "200", 10) || 200, 500);
    // preview/replied/msg_id are all in the list payload on purpose: the reader
    // paints the header + preview instantly from data it already has, and reply
    // threading needs msg_id without waiting for a second request.
    const stmt = box
      ? env.MAILDB.prepare(
        "SELECT id, mailbox, from_addr, from_name, subject, date, size, read, preview, to_addr, sent, replied, msg_id FROM mails WHERE mailbox = ? AND sent = ? ORDER BY date DESC LIMIT ?",
      ).bind(box, sent, limit)
      : env.MAILDB.prepare(
        "SELECT id, mailbox, from_addr, from_name, subject, date, size, read, preview, to_addr, sent, replied, msg_id FROM mails WHERE sent = ? ORDER BY date DESC LIMIT ?",
      ).bind(sent, limit);
    const { results } = await stmt.all();
    t.lap("db");
    return json({ ok: true, mails: results }, 200, { "cache-control": "private, no-store" }, t);
  }

  if (p === "/api/send" && request.method === "POST") {
    let body: {
      from?: string; to?: string; subject?: string; text?: string; html?: string;
      inReplyTo?: string; references?: string; replyToId?: string;
    };
    try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400, {}, t); }
    const from = (body.from || "").trim().toLowerCase();
    const to = (body.to || "").trim();
    const subject = (body.subject || "(no subject)").slice(0, 250);
    const text = body.text || "";
    const html = body.html || "";
    if (!from.endsWith("@" + DOMAIN) || !/^[a-z0-9][a-z0-9._+-]*$/.test(from.slice(0, -("@" + DOMAIN).length)))
      return json({ ok: false, error: "the From address must be a nanonetes.com mailbox" }, 400, {}, t);
    const toList = to.split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean);
    if (!toList.length || toList.length > 50 || toList.some((a) => !EMAIL_RE.test(a)))
      return json({ ok: false, error: "1–50 valid recipient addresses, comma-separated" }, 400, {}, t);
    if (!text && !html) return json({ ok: false, error: "the mail needs a body" }, 400, {}, t);

    const replyHeaders: Record<string, string> = {};
    if (body.inReplyTo && /^<[^>]+>/.test(body.inReplyTo)) replyHeaders["In-Reply-To"] = body.inReplyTo;
    if (body.references && /^<[^>]+>/.test(body.references)) replyHeaders["References"] = body.references;

    const record = async (messageId: string) => {
      const id = crypto.randomUUID();
      const date = new Date().toISOString();
      const mailbox = from.slice(0, -("@" + DOMAIN).length);
      await env.MAILKV.put(`mail/${id}`, JSON.stringify({
        id, mailbox, to: toList.join(", "), from: { address: from, name: mailbox },
        subject, date, text, html, attachments: [], sent: true, sentMessageId: messageId,
        receivedAt: date, msg_id: messageId, refs: body.references || "",
      }));
      await env.MAILDB.prepare(
        "INSERT INTO mails (id, mailbox, from_addr, from_name, subject, date, size, read, preview, to_addr, sent, msg_id, refs) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 1, ?, ?)",
      ).bind(
        id, mailbox, from, mailbox, subject, date, text.length,
        previewOf(text, html), toList.join(", "), messageId, body.references || "",
      ).run();
      if (body.replyToId && UUID_RE.test(body.replyToId)) {
        await env.MAILDB.prepare("UPDATE mails SET replied = 1 WHERE id = ?").bind(body.replyToId).run()
          .catch(() => {});
      }
      return id;
    };

    // wire 1: the Brevo relay — sends to ANYONE
    if (env.BREVO_API_KEY) {
      try {
        const r = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", "accept": "application/json" },
          body: JSON.stringify({
            sender: { email: from, name: from.slice(0, from.indexOf("@")) },
            to: toList.map((a) => ({ email: a })),
            subject,
            textContent: text || undefined,
            htmlContent: html || undefined,
            ...(Object.keys(replyHeaders).length ? { headers: replyHeaders } : {}),
          }),
        });
        const resp = await r.json().catch(() => ({})) as { messageId?: string; message?: string };
        if (!r.ok) return json({ ok: false, error: "the relay refused: " + String(resp.message || r.status).slice(0, 200) }, 502, {}, t);
        t.lap("relay");
        const id = await record(resp.messageId || "brevo");
        t.lap("record");
        return json({ ok: true, id, messageId: resp.messageId, via: "brevo" }, 200, {}, t);
      } catch (e) {
        return json({ ok: false, error: "the relay failed: " + String(e).slice(0, 200) }, 502, {}, t);
      }
    }

    // wire 2: the Cloudflare binding — verified destination addresses only
    try {
      const msg: Record<string, unknown> = { from, to: toList.join(", "), subject, text, html };
      if (Object.keys(replyHeaders).length) msg.headers = replyHeaders;
      let result: { messageId: string };
      try { result = await env.EMAIL.send(msg); }
      catch { result = await env.EMAIL.send({ from, to: toList.join(", "), subject, text, html }); }
      const id = await record(result?.messageId || "binding");
      t.lap("record");
      return json({ ok: true, id, messageId: result?.messageId }, 200, {}, t);
    } catch (e) {
      return json({ ok: false, error: "Cloudflare only delivers to verified destinations (right now: your Gmail). To send to anyone: a free Brevo account, paste the API key to Alexandria. (" + String(e).slice(0, 120) + ")" }, 502, {}, t);
    }
  }

  // ── attachment download — resolved BEFORE the generic mail route, which
  // used to reject "id/att/0" as an illegal id and make downloads impossible ──
  const attMatch = p.match(/^\/api\/mail\/([^/]+)\/att\/(\d+)$/);
  if (attMatch && request.method === "GET") {
    const id = attMatch[1] ?? "";
    if (!UUID_RE.test(id)) return json({ ok: false, error: "illegal mail id" }, 400, {}, t);
    const idx = parseInt(attMatch[2] ?? "", 10);
    const body = await env.MAILKV.get(`mail/${id}`);
    if (!body) return json({ ok: false, error: "no such mail" }, 404, {}, t);
    const mail = JSON.parse(body) as { attachments?: { filename: string; type: string; content: string }[] };
    const att = mail.attachments?.[idx];
    if (!att) return json({ ok: false, error: "no such attachment" }, 404, {}, t);
    const bytes = Uint8Array.from(atob(att.content), (ch) => ch.charCodeAt(0));
    t.lap("kv");
    return new Response(bytes.buffer as ArrayBuffer, {
      headers: {
        "content-type": att.type,
        "content-disposition": `attachment; filename="${att.filename}"`,
        "cache-control": "private, max-age=86400",
        "server-timing": t.parts.join(", "),
      },
    });
  }

  if (p.startsWith("/api/mail/")) {
    const rest = p.slice("/api/mail/".length);
    const id = rest.replace(/\/read$/, "");
    if (!UUID_RE.test(id)) return json({ ok: false, error: "illegal mail id" }, 400, {}, t);

    if (rest.endsWith("/read") && request.method === "POST") {
      let body: { read?: boolean } = {};
      try { body = await request.json(); } catch { /* the default marks it read */ }
      const mark = body.read === false ? 0 : 1;
      await env.MAILDB.prepare("UPDATE mails SET read = ? WHERE id = ?").bind(mark, id).run();
      t.lap("db");
      return json({ ok: true }, 200, {}, t);
    }

    if (request.method === "GET") {
      const obj = await env.MAILKV.get(`mail/${id}`);
      t.lap("kv");
      if (!obj) {
        const row = await env.MAILDB.prepare(
          "SELECT preview FROM mails WHERE id = ?",
        ).bind(id).first<{ preview?: string }>();
        if (!row) return json({ ok: false, error: "no such mail" }, 404, {}, t);
        return json({ ok: false, error: "the body of this mail was lost in a storage outage on the old build — only the preview survived", preview: row.preview || "" }, 404, {}, t);
      }
      const mail = JSON.parse(obj);
      // a mail body never changes once stored — let the browser keep it
      return json({ ok: true, mail }, 200, {
        "cache-control": "private, max-age=86400, immutable",
        etag: `"${id}"`,
      }, t);
    }

    if (request.method === "DELETE") {
      await env.MAILDB.prepare("DELETE FROM mails WHERE id = ?").bind(id).run();
      await env.MAILKV.delete(`mail/${id}`);
      t.lap("db");
      return json({ ok: true }, 200, {}, t);
    }
  }

  return json({ ok: false, error: "not found" }, 404, {}, t);
};

export default { fetch: handleFetch, email: handleEmail };
