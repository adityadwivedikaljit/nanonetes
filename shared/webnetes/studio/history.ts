/**
 * THE HISTORY API — time travel over the git notarization, as pure functions.
 *
 * Every studio save is a git commit of aside/<slug>/index.html, so a site's
 * past already exists on disk — this module only reads it. The git hands are
 * INJECTED (the same seam as saveSite's write/commit): nothing here touches
 * Deno or spawns a process, so the battery proves the whole contract with
 * fakes and the server wires the real ones next to realDeps/realRead.
 */

/** one notarized moment of a site: commit hash, author date (ISO 8601), subject */
export interface VersionEntry {
  hash: string;
  date: string;
  msg: string;
}

/** the slug grammar every studio route enforces (the same law as saveSite) */
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** a git object name: short (7) to full (40) lowercase hex */
const HASH_RE = /^[0-9a-f]{7,40}$/;

function assertSlug(slug: string): void {
  if (!SLUG_RE.test(slug)) throw new TypeError(`illegal slug "${slug}"`);
}

function assertHash(hash: string): void {
  if (!HASH_RE.test(hash)) throw new TypeError(`illegal hash "${hash}"`);
}

/**
 * the versions of a site, newest first. The injected gitLog owns the order —
 * the real one maps `git log --format=%H|%aI|%s` one-to-one, which git
 * returns newest-first by construction; this function is the named gate in
 * front of it. A lie in the slug is a TypeError that names the lie.
 */
export function listVersions(
  slug: string,
  gitLog: (slug: string) => VersionEntry[],
): VersionEntry[] {
  assertSlug(slug);
  return gitLog(slug);
}

/**
 * the bytes of a site as they were at `hash` — a pure pass-through over the
 * injected gitShow (`git show <hash>:aside/<slug>/index.html` upstream).
 * An illegal slug or hash is a TypeError that names the lie.
 */
export function readVersion(
  slug: string,
  hash: string,
  gitShow: (slug: string, hash: string) => string,
): string {
  assertSlug(slug);
  assertHash(hash);
  return gitShow(slug, hash);
}

/** the hands a restore needs: read old bytes from git, write the site, notarize */
export interface RestoreDeps {
  read: (slug: string, hash: string) => string;
  write: (path: string, data: string) => void;
  commit: (msg: string) => void;
}

export type RestoreResult = { ok: boolean; error?: string };

/**
 * time travel: put a site back the way it was at `hash`. The old bytes are
 * read from git (deps.read), written over aside/<slug>/index.html
 * (deps.write), and the reversal is notarized as its own commit
 * "studio: <slug> restored to <hash.slice(0, 7)>" (deps.commit) — history is
 * never rewritten; the restore is itself a new moment. An illegal slug or
 * hash is a named refusal with ZERO writes: nothing read, nothing written,
 * nothing committed.
 */
export function restoreVersion(slug: string, hash: string, deps: RestoreDeps): RestoreResult {
  if (!SLUG_RE.test(slug)) return { ok: false, error: `illegal slug "${slug}"` };
  if (!HASH_RE.test(hash)) return { ok: false, error: `illegal hash "${hash}"` };
  const html = deps.read(slug, hash);
  deps.write(`aside/${slug}/index.html`, html);
  deps.commit(`studio: ${slug} restored to ${hash.slice(0, 7)}`);
  return { ok: true };
}
