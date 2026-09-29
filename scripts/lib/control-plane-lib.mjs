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
// B5 — Section hide/unhide + edit helpers
// =============================================================================

const SECTION_HIDDEN_PREFIX = "NN_SECTION_HIDDEN_START:";
const SECTION_HIDDEN_SUFFIX = "NN_SECTION_HIDDEN_END";
const SECTION_ID_RE = /<!--\s*NN_SECTION_HIDDEN_START:([^\s]+)\s*-->([\s\S]*?)<!--\s*NN_SECTION_HIDDEN_END\s*-->|<!--\s*NN_SECTION_HIDDEN_START:([^\s]+)\s*-->/im;

/**
 * Hide a section by wrapping it with comment markers.
 * @param {string} html HTML content
 * @param {string} sectionId The section id to hide
 * @returns {{ html: string, original: string } | null} wrapped html + captured original, or null if not found
 */
export function hideSection(html, sectionId) {
  const pattern = new RegExp(`(<section\\b[^>]*\\bid=["'][^"']*[\'"]>.*?)(<\\/section>)`, "si");
  const fullPattern = `((?:<section[^>]*\\bid=["'][^"' ]*["'][^>]*)\\b.*?</section>)`;
  
  // Find exact section by id attribute
  let match = null;
  let pos = 0;
  while ((pos = html.indexOf(`<section`, pos)) !== -1) {
    const tagEnd = html.indexOf(">", pos);
    if (tagEnd === -1) break;
    const tagContent = html.substring(pos, tagEnd + 1);
    const idMatch = tagContent.match(/\bid\s*=\s*['"]([^'"]+)['"]/i);
    if (idMatch && idMatch[1] === sectionId) {
      // Find closing </section>
      let closePos = html.indexOf("</section", tagEnd);
      if (closePos === -1) break;
      const sectionHtml = html.substring(pos, closePos + 10);
      
      // Wrap with comments
      const wrapped = `<!-- ${SECTION_HIDDEN_PREFIX}${sectionId} -->${sectionHtml}<!-- ${SECTION_HIDDEN_SUFFIX} -->`;
      return {
        html: html.substring(0, pos) + wrapped + html.substring(closePos + 10),
        original: sectionHtml,
      };
    }
    pos = tagEnd + 1;
  }
  
  return null;
}

/**
 * Show (unhide) a section by removing comment wrappers.
 * @param {string} html HTML content
 * @param {string} sectionId The section id to show
 * @returns {{ html: string } | null} unwrapped html, or null if no wrapper found
 */
export function showSection(html, sectionId) {
  const pattern = new RegExp(`<!--\\s*${SECTION_HIDDEN_PREFIX}${sectionId}\\s*-->((?:[^-]|-(?!>${SECTION_HIDDEN_SUFFIX})|-[^>]*(?!${SECTION_HIDDEN_SUFFIX}))*?)<!--\\s*${SECTION_HIDDEN_SUFFIX}\\s*-->`, "si");
  const regex = new RegExp(`<!--\\s*${SECTION_HIDDEN_PREFIX}${sectionId}\\s*-->[\\s\\S]*?<!--\\s*${SECTION_HIDDEN_SUFFIX}\\s*-->`, "si");
  
  if (!regex.test(html)) return null;
  
  const match = html.match(regex);
  if (!match) return null;
  
  // Extract inner HTML between comment markers (strip comments entirely)
  const replaced = html.replace(regex, match[0].replace(/<!--\s*[^>]*-->[\s\n]*/, "").trim());
  
  // Simpler: extract what's between the two markers
  const openIdx = html.indexOf(`<!-- ${SECTION_HIDDEN_PREFIX}${sectionId} -->`);
  const closeIdx = html.indexOf(`<!-- ${SECTION_HIDDEN_SUFFIX} -->`, openIdx);
  if (openIdx === -1 || closeIdx === -1) return null;
  
  const innerStart = openIdx + (`<!-- ${SECTION_HIDDEN_PREFIX}${sectionId} -->`).length;
  const innerEnd = closeIdx;
  const innerHTML = html.substring(innerStart, innerEnd).trim();
  
  return {
    html: html.substring(0, openIdx) + innerHTML + html.substring(closeIdx + (`<!-- ${SECTION_HIDDEN_SUFFIX} -->`).length),
  };
}

/**
 * Edit text within a specific section. Returns updated HTML.
 * @param {string} html HTML content
 * @param {string} sectionId The section id to edit
 * @param {string} findText Text to find
 * @param {string} replaceText Text to replace with
 * @returns {{ html: string, originalSnippet: string } | null}
 */
export function editSectionText(html, sectionId, findText, replaceText) {
  const openMarker = `<!-- ${SECTION_HIDDEN_PREFIX}${sectionId} -->`;
  const closeMarker = `<!-- ${SECTION_HIDDEN_SUFFIX} -->`;
  
  let sectionStart = html.indexOf(openMarker);
  if (sectionStart === -1) {
    // Not hidden — search for plain <section...id="xxx"...>...</section>
    let pos = 0;
    while ((pos = html.indexOf("<section", pos)) !== -1) {
      const tagEnd = html.indexOf(">", pos);
      if (tagEnd === -1) break;
      const tagContent = html.substring(pos, tagEnd + 1);
      const idMatch = tagContent.match(/\bid\s*=\s*['"]([^'"]+)['"]/i);
      if (idMatch && idMatch[1] === sectionId) {
        const closePos = html.indexOf("</section", tagEnd);
        if (closePos !== -1) {
          sectionStart = pos;
          sectionEnd = closePos + 10;
          break;
        }
      }
      pos = tagEnd + 1;
    }
    if (sectionStart === -1) return null;
  } else {
    sectionStart += openMarker.length;
    const sectionEnd = html.indexOf(closeMarker, sectionStart);
    if (sectionEnd === -1) return null;
    
    // Extract inner HTML, apply replacement, re-wrap
    const innerBefore = html.substring(sectionStart, sectionEnd);
    const modifiedInner = innerBefore.replace(new RegExp(findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), "g"), replaceText);
    const nextHtml = html.substring(0, sectionStart - openMarker.length) + openMarker + modifiedInner + closeMarker + html.substring(sectionEnd + closeMarker.length);
    return {
      html: nextHtml,
      originalSnippet: innerBefore,
    };
  }
  
  return null;
}

/**
 * Extend validateEdit to also check image uploads (POST /api/sections/<slug>/edit/image).
 * @param {object} data { type: "html"|"image", content?: string, imageData?: string, filename?: string }
 * @returns {string | null} problem description or null
 */
export function validateSectionEdit(data) {
  if (data.type === "html") {
    return validateEdit(data.content || "");
  }
  
  if (data.type === "image") {
    if (!data.imageData) return "Missing imageData.";
    if (!data.filename) return "Missing filename.";
    
    // Basic checks: allowed extensions, size cap (~2MB), magic bytes
    const ext = data.filename.split(".").pop()?.toLowerCase();
    const allowedExts = ["jpg", "jpeg", "png", "webp"];
    if (!allowedExts.includes(ext)) return `Image extension not allowed: ${ext}.`;
    
    const base64Data = data.imageData.split(",")[1];
    const buf = Buffer.from(base64Data, "base64");
    if (buf.length > 2_000_000) return "Image exceeds 2MB limit.";
    
    // Magic byte check
    const magic = buf.slice(0, 4).toString("hex").toLowerCase();
    const validMagic = ["ffd8ff", "89504e47", "4749", "52464669"];
    if (!validMagic.some(m => magic.startsWith(m))) return "Invalid image magic bytes.";
    
    return null;
  }
  
  return "Unknown edit type.";
}
