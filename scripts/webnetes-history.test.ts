/**
 * THE HISTORY BATTERY — PKG-004, red-first.
 *
 * Time travel over the git notarization as pure functions: every git hand is
 * a fake below, so the whole contract — newest-first lists, byte-perfect
 * reads, restores that notarize themselves, named refusals that touch
 * nothing — is proven without a repo and without HTTP.
 *
 *   deno test --allow-read=. scripts/webnetes-history.test.ts
 */
import { assert, assertEquals, assertMatch, assertThrows } from "jsr:@std/assert@1";
import { historyList, historyRead, historyRestore } from "../shared/webnetes/studio/handlers.ts";
import {
  listVersions,
  readVersion,
  restoreVersion,
  type VersionEntry,
} from "../shared/webnetes/studio/history.ts";

// ---------- the fakes: git hands with no git ----------
// git log --format=%H|%aI|%s is newest-first by construction; the fake is
// faithful to that shape (three notarized moments of one site).
const LOG: VersionEntry[] = [
  {
    hash: "c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3",
    date: "2026-10-27T09:00:00Z",
    msg: "studio: zz-history-test updated from the studio",
  },
  {
    hash: "b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2",
    date: "2026-10-26T09:00:00Z",
    msg: "studio: zz-history-test updated from the studio",
  },
  {
    hash: "a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1",
    date: "2026-10-25T09:00:00Z",
    msg: "the original generation",
  },
];
const fakeGitLog = (_slug: string): VersionEntry[] => LOG.map((e) => ({ ...e }));
const fakeGitShow = (slug: string, hash: string): string =>
  `<html lang="en"><!--${slug}@${hash}--></html>`;

const SLUG = "zz-history-test";
const HEAD = LOG[0]!.hash;
const MID = LOG[1]!.hash;
const SHORT = MID.slice(0, 7);

// ---------- list: the site's notarized moments ----------
Deno.test("list: the versions come back newest-first, exactly as git logged them", () => {
  const out = listVersions(SLUG, fakeGitLog);
  assertEquals(out, LOG, "newest commit first, oldest last — order untouched");
  assertEquals(out[0]!.hash, HEAD, "the head moment leads");
  assertEquals(out[out.length - 1]!.msg, "the original generation");
});

Deno.test("list: an illegal slug is a named TypeError — nothing is asked of git", () => {
  let asked = false;
  assertThrows(
    () => listVersions("Not A Slug", () => {
      asked = true;
      return [];
    }),
    TypeError,
    "illegal slug",
  );
  assert(!asked, "git is never called for an illegal slug");
});

// ---------- read: the bytes of one moment ----------
Deno.test("read: the bytes of a past hash pass through byte-perfect (full and short)", () => {
  assertEquals(readVersion(SLUG, MID, fakeGitShow), fakeGitShow(SLUG, MID), "40-char hash");
  assertEquals(readVersion(SLUG, SHORT, fakeGitShow), fakeGitShow(SLUG, SHORT), "7-char short hash");
});

Deno.test("read: an illegal slug or hash is a named TypeError", () => {
  assertThrows(() => readVersion("Bad Slug", MID, fakeGitShow), TypeError, "illegal slug");
  assertThrows(() => readVersion(SLUG, "NOPE", fakeGitShow), TypeError, "illegal hash");
  assertThrows(() => readVersion(SLUG, "abc", fakeGitShow), TypeError, "illegal hash"); // too short
  assertThrows(
    () => readVersion(SLUG, `${"a".repeat(41)}`, fakeGitShow),
    TypeError,
    "illegal hash", // too long
  );
});

// ---------- restore: time travel is itself notarized ----------
interface Event {
  kind: "read" | "write" | "commit";
  path?: string;
  data?: string;
  msg?: string;
}
let events: Event[] = [];
const recordingDeps = {
  read: (slug: string, hash: string): string => {
    events.push({ kind: "read" });
    return fakeGitShow(slug, hash);
  },
  write: (path: string, data: string): void => {
    events.push({ kind: "write", path, data });
  },
  commit: (msg: string): void => {
    events.push({ kind: "commit", msg });
  },
};

Deno.test("restore: old bytes land at aside/<slug>/index.html and the restore commits its own name", () => {
  events = [];
  const r = restoreVersion(SLUG, MID, recordingDeps);
  assertEquals(r, { ok: true });
  assertEquals(events.map((e) => e.kind), ["read", "write", "commit"], "read before write, write before commit");
  const w = events.find((e) => e.kind === "write")!;
  assertEquals(w.path, `aside/${SLUG}/index.html`, "the write lands where the studio saves");
  assertEquals(w.data, fakeGitShow(SLUG, MID), "the old bytes, byte-perfect");
  const c = events.find((e) => e.kind === "commit")!;
  assertEquals(c.msg, `studio: ${SLUG} restored to ${SHORT}`, "the commit message names slug and short hash");
});

Deno.test("restore: an illegal slug refuses by name with zero writes", () => {
  events = [];
  const r = restoreVersion("Not A Slug", MID, recordingDeps);
  assertEquals(r.ok, false);
  assertMatch(r.error ?? "", /illegal slug/);
  assertEquals(events.length, 0, "nothing read, nothing written, nothing committed");
});

Deno.test("restore: an illegal hash refuses by name with zero writes", () => {
  events = [];
  const r = restoreVersion(SLUG, "NOPE", recordingDeps);
  assertEquals(r.ok, false);
  assertMatch(r.error ?? "", /illegal hash/);
  assertEquals(events.length, 0, "nothing read, nothing written, nothing committed");
});

// ---------- the handlers are pure delegation (the server wires these) ----------
Deno.test("handlers: historyList, historyRead, historyRestore answer exactly as the module does", () => {
  assertEquals(historyList(SLUG, fakeGitLog), listVersions(SLUG, fakeGitLog));
  assertEquals(historyRead(SLUG, MID, fakeGitShow), readVersion(SLUG, MID, fakeGitShow));
  events = [];
  const viaHandler = historyRestore(SLUG, MID, recordingDeps);
  const viaModule = { ok: true };
  assertEquals(viaHandler, viaModule);
  assertEquals(events.map((e) => e.kind), ["read", "write", "commit"], "the delegation still notarizes");
  const refused = historyRestore("Not A Slug", MID, recordingDeps);
  assertEquals(refused.ok, false);
  assertMatch(refused.error ?? "", /illegal slug/);
});
