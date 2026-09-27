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
