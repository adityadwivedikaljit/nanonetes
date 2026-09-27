/**
 * Control-plane pure helpers (B2) — kept dependency-free so they test fast.
 * The server (scripts/control-plane.mjs) owns fs/network; these own policy.
 */

const DOC_KEY = "_doc";
const MAX_EDIT_BYTES = 600_000;

/**
 * Flip the contact-test layer for a scope, WITHOUT mutating the input.
 *  - { mode: "dormant" }                  → global off + every per-site override removed
 *  - { mode: "test", site }               → per-site override testMode=true
 *  - { mode: "dormant", site }            → per-site override removed only
 * Unknown slugs throw (callers validate against the roster first).
 * @param {object} config parsed contact-test.json (must keep _doc + globals)
 * @param {{mode: "test"|"dormant", site?: string}} op
 */
export function flipContact(config, { mode, site } = {}) {
  if (mode !== "test" && mode !== "dormant") throw new Error('mode must be "test" or "dormant".');
  const next = { ...config, sites: { ...(config.sites || {}) } };

  if (!site) {
    if (mode === "test") throw new Error('Global "test" mode is not allowed — per-site only, so real numbers stay one click away, never the default.');
    next.testMode = false;
    next.sites = {}; // dormant-all: clear every override too
    return next;
  }
  if (mode === "test") {
    next.sites[site] = { ...(next.sites[site] || {}), testMode: true };
  } else {
    delete next.sites[site]?.testMode;
    if (next.sites[site] && Object.keys(next.sites[site]).length === 0) delete next.sites[site];
  }
  return next;
}

/**
 * Validate a site HTML edit before it touches disk. Light on purpose —
 * git is the real undo — but it blocks empty files, truncation, leftover
 * template tokens and non-HTML payloads.
 * @param {string} content
 * @returns {string | null} problem description, or null when acceptable
 */
export function validateEdit(content) {
  if (typeof content !== "string") return "Edit must be text.";
  const bytes = Buffer.byteLength(content, "utf8");
  if (bytes < 400) return "Edit looks too short to be a site page (< 400 bytes).";
  if (bytes > MAX_EDIT_BYTES) return "Edit is too large (over 600 KB).";
  if (!/<!DOCTYPE\s+html/i.test(content)) return "Missing <!DOCTYPE html> — this editor edits whole pages only.";
  if (!content.includes("</html>")) return "Page is not closed (missing </html>).";
  if (content.includes("@@V@@")) return "Page contains the raw @@V@@ template token — leave version stamps to the deploy script.";
  return null;
}

/**
 * B3 — client reassignment pipeline (pure policy).
 *
 * A "slot" = one subdomain + one site folder. When a practitioner exits,
 * the slot is RETIRED: the roster drops the entry, the site folder moves to
 * the aside inventory, the subdomain gracefully 404s, and the transition is
 * logged. When a verified practitioner takes the slot, it is REACTIVATED.
 */

/**
 * Validate and compute a retirement plan without mutating inputs.
 * @param {{ therapists: {slug: string, sub: string, name: string}[] }} roster
 * @param {{ therapists: {slug: string}[] }} contactConfig
 * @param {string} slug
 * @returns {{ entry: object, roster: object, contactConfig: object }}
 */
export function retirePlan(roster, contactConfig, slug) {
  const entry = roster.therapists.find((t) => t.slug === slug);
  if (!entry) throw new Error(`Unknown slug "${slug}" — nothing to retire.`);
  const seen = new Set();
  const dup = roster.therapists.filter((t) => t.sub === entry.sub);
  if (dup.length > 1) throw new Error(`Subdomain "${entry.sub}" is shared by multiple roster entries — fix the roster first.`);
  void seen;
  return {
    entry,
    roster: { ...roster, therapists: roster.therapists.filter((t) => t.slug !== slug) },
    contactConfig: applyRetirement(contactConfig, slug),
  };
}

/** Remove a slug's contact override (pure). */
export function applyRetirement(contactConfig, slug) {
  const next = { ...contactConfig, sites: { ...(contactConfig.sites || {}) } };
  delete next.sites[slug];
  return next;
}

/**
 * Validate and compute a reactivation plan without mutating inputs.
 * @param {{ therapists: {slug: string, sub: string}[] }} roster
 * @param {{ slug: string, sub: string, name: string, tagline: string, specialty: string }} add
 */
export function reactivatePlan(roster, add) {
  const LABEL = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
  if (!LABEL.test(add.slug) || !LABEL.test(add.sub)) throw new Error("Slug and sub must be lowercase letters, digits and hyphens.");
  if (roster.therapists.some((t) => t.slug === add.slug)) throw new Error(`Slug "${add.slug}" is already active.`);
  if (roster.therapists.some((t) => t.sub === add.sub)) throw new Error(`Subdomain "${add.sub}" is already taken.`);
  if (!add.name || !add.tagline || !add.specialty) throw new Error("Name, tagline and specialty are required.");
  return {
    roster: { ...roster, therapists: [...roster.therapists, { slug: add.slug, sub: add.sub, name: add.name, tagline: add.tagline, specialty: add.specialty }] },
    entry: { slug: add.slug, sub: add.sub, name: add.name },
  };
}

/** Normalized transition-log entry (append-only reassignment history). */
export function logEntry({ slug, sub, action, client, reason, by }) {
  const entry = {
    at: new Date().toISOString(),
    slug,
    sub,
    action, // "retired" | "reactivated"
    client: client || null,
    reason: reason || null,
    by: by || "control-plane",
  };
  if (action !== "retired" && action !== "reactivated") throw new Error("action must be retired or reactivated.");
  return entry;
}
