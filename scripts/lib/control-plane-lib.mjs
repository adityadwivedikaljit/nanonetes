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

// =============================================================================
// B5 — Section inventory, hide/unhide, edit, image swap (pure helpers)
//
// Mechanism (decided, documented): a hidden section is wrapped IN PLACE with
// comment markers `<!-- NN_SECTION_HIDDEN_START:<id> -->` … `<!-- NN_SECTION_HIDDEN_END -->`.
// Hide adds exactly the two markers; show removes exactly them — the round
// trip is byte-identical by construction and proven by test. The markers in
// the site file are the source of truth for hidden state; the registry is
// the inventory. All span math is nested-section-safe (depth-aware), because
// at least 8 fleet sites nest <section> inside <section>.
// =============================================================================

const HIDDEN_PREFIX = "NN_SECTION_HIDDEN_START:";
const HIDDEN_SUFFIX = "NN_SECTION_HIDDEN_END";
const hiddenOpenMarker = (id) => `<!-- ${HIDDEN_PREFIX}${id} -->`;
const HIDDEN_CLOSE_MARKER = `<!-- ${HIDDEN_SUFFIX} -->`;

/**
 * Find the exact byte span of a section by id, honoring nested <section> depth.
 * @param {string} html
 * @param {string} sectionId
 * @returns {{ start: number, end: number } | null} span with end exclusive, or null
 */
export function findSectionSpan(html, sectionId) {
  const openRe = /<section\b/gi;
  let m;
  while ((m = openRe.exec(html)) !== null) {
    const tagEnd = html.indexOf(">", m.index);
    if (tagEnd === -1) break;
    const tag = html.slice(m.index, tagEnd + 1);
    const idMatch = tag.match(/\bid\s*=\s*(['"])(.*?)\1/i);
    if (!idMatch || idMatch[2] !== sectionId) continue;
    let depth = 1;
    const walkRe = /<section\b|<\/section/gi;
    walkRe.lastIndex = tagEnd + 1;
    let t;
    while ((t = walkRe.exec(html)) !== null) {
      depth += t[0].toLowerCase().startsWith("<section") ? 1 : -1;
      if (depth === 0) {
        const closeEnd = html.indexOf(">", t.index);
        if (closeEnd === -1) return null;
        return { start: m.index, end: closeEnd + 1 };
      }
    }
    return null; // unclosed section — malformed page, refuse to touch it
  }
  return null;
}

/** Ids of sections currently wrapped in hide markers, in document order. */
export function hiddenSectionIds(html) {
  const ids = [];
  const re = /<!--\s*NN_SECTION_HIDDEN_START:([^\s>]+)\s*-->/g;
  let m;
  while ((m = re.exec(html)) !== null) ids.push(m[1]);
  return ids;
}

/**
 * Hide a section by wrapping it with comment markers.
 * Idempotent guard: an already-hidden section is reported, never re-wrapped.
 * @returns {{ html: string, original: string, alreadyHidden: false } | { html: string, alreadyHidden: true } | null}
 */
export function hideSection(html, sectionId) {
  if (hiddenSectionIds(html).includes(sectionId)) return { html, alreadyHidden: true };
  const span = findSectionSpan(html, sectionId);
  if (!span) return null;
  const section = html.slice(span.start, span.end);
  return {
    html: html.slice(0, span.start) + hiddenOpenMarker(sectionId) + section + HIDDEN_CLOSE_MARKER + html.slice(span.end),
    original: section,
    alreadyHidden: false,
  };
}

/**
 * Show (unhide) a section by removing exactly its two markers — no trimming,
 * no normalization: the result is byte-identical to the pre-hide file whenever
 * the inner HTML was not edited while hidden.
 * @returns {{ html: string } | null}
 */
export function showSection(html, sectionId) {
  const open = hiddenOpenMarker(sectionId);
  const openIdx = html.indexOf(open);
  if (openIdx === -1) return null;
  const innerStart = openIdx + open.length;
  const closeIdx = html.indexOf(HIDDEN_CLOSE_MARKER, innerStart);
  if (closeIdx === -1) return null;
  return {
    html: html.slice(0, openIdx) + html.slice(innerStart, closeIdx) + html.slice(closeIdx + HIDDEN_CLOSE_MARKER.length),
  };
}

/**
 * Literal find/replace scoped to ONE section (hidden or visible). Nested-safe.
 * Uses split/join — no regex, so findText is matched literally, always.
 * @returns {{ html: string, changed: boolean, originalSnippet?: string } | null} null when the section does not exist
 */
export function editSectionText(html, sectionId, findText, replaceText) {
  const open = hiddenOpenMarker(sectionId);
  const openIdx = html.indexOf(open);
  let start, end;
  if (openIdx !== -1) {
    start = openIdx + open.length;
    const closeIdx = html.indexOf(HIDDEN_CLOSE_MARKER, start);
    if (closeIdx === -1) return null;
    end = closeIdx;
  } else {
    const span = findSectionSpan(html, sectionId);
    if (!span) return null;
    ({ start, end } = span);
  }
  const before = html.slice(start, end);
  const after = before.split(findText).join(replaceText);
  if (after === before) return { html, changed: false };
  return { html: html.slice(0, start) + after + html.slice(end), changed: true, originalSnippet: before };
}

/**
 * Swap the src of the FIRST <img> inside one section (hidden or visible).
 * @returns {{ html: string, oldSrc: string } | null} null when section or img not found
 */
export function swapSectionImage(html, sectionId, newSrc) {
  const open = hiddenOpenMarker(sectionId);
  const openIdx = html.indexOf(open);
  let start, end;
  if (openIdx !== -1) {
    start = openIdx + open.length;
    const closeIdx = html.indexOf(HIDDEN_CLOSE_MARKER, start);
    if (closeIdx === -1) return null;
    end = closeIdx;
  } else {
    const span = findSectionSpan(html, sectionId);
    if (!span) return null;
    ({ start, end } = span);
  }
  const before = html.slice(start, end);
  const img = before.match(/<img\b[^>]*?\bsrc\s*=\s*(['"])(.*?)\1/i);
  if (!img) return null;
  const imgStart = start + img.index;
  const srcValueStart = imgStart + img[0].indexOf("src") + 4; // past `src=`
  const srcStart = html.indexOf(img[2], srcValueStart);
  if (srcStart === -1) return null;
  const srcEnd = srcStart + img[2].length;
  return { html: html.slice(0, srcStart) + newSrc + html.slice(srcEnd), oldSrc: img[2] };
}

/** Validate a section text edit payload. Returns problem string or null. */
export function validateSectionText(findText, replaceText) {
  if (typeof findText !== "string" || typeof replaceText !== "string") return "findText and replaceText must be strings.";
  if (!findText.trim()) return "findText is empty — nothing to replace.";
  if (findText.length > 500) return "findText too long (max 500 chars).";
  if (replaceText.length > 5000) return "replaceText too long (max 5000 chars).";
  if (replaceText.includes("@@V@@")) return "replaceText contains the raw @@V@@ template token — leave version stamps to the deploy script.";
  return null;
}

// Image uploads: extension↔magic-byte agreement is the law. A file whose
// content contradicts its name is rejected even if the extension is allowed.
const IMAGE_TYPES = [
  { exts: ["jpg", "jpeg"], magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { exts: ["png"], magic: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { exts: ["gif"], magic: (b) => b.slice(0, 4).toString("latin1") === "GIF8" },
  { exts: ["webp"], magic: (b) => b.slice(0, 4).toString("latin1") === "RIFF" && b.slice(8, 12).toString("latin1") === "WEBP" },
];
export const MAX_IMAGE_BYTES = 2_000_000;

/** Validate an image upload (data-URL payload + filename). Returns problem string or null. */
export function validateImageUpload({ imageData, filename }) {
  if (typeof imageData !== "string" || !imageData.includes(",")) return "imageData must be a data: URL.";
  if (typeof filename !== "string" || !/^[\w-]+\.[a-z0-9]{2,5}$/i.test(filename)) return "filename must be a simple file name.";
  const ext = filename.split(".").pop().toLowerCase();
  const type = IMAGE_TYPES.find((t) => t.exts.includes(ext));
  if (!type) return `Image extension not allowed: ${ext} (allowed: jpg, jpeg, png, gif, webp).`;
  const buf = Buffer.from(imageData.split(",")[1] || "", "base64");
  if (!buf.length) return "Image payload is empty.";
  if (buf.length > MAX_IMAGE_BYTES) return `Image exceeds ${(MAX_IMAGE_BYTES / 1e6).toFixed(0)}MB limit.`;
  if (!type.magic(buf)) return "Image content does not match its extension (magic-byte check failed).";
  return null;
}

/** Decode a validated data-URL payload into a Buffer. */
export function decodeImageData(imageData) {
  return Buffer.from(String(imageData).split(",")[1] || "", "base64");
}
