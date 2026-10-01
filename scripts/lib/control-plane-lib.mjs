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
  // B7: embed blocks may ride along a whole-page edit, but never half of one —
  // an unbalanced marker pair would leak an END-less block into the page.
  const begins = (content.match(/<!--NN-EMBED v1:/g) || []).length;
  const ends = (content.match(/<!--\/NN-EMBED-->/g) || []).length;
  if (begins !== ends) return `Unbalanced NN-EMBED markers (${begins} begin / ${ends} end) — apply or remove embeds through the embed picker.`;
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

// =============================================================================
// B6 — Feature switchboard (per-site feature on/off, directive item 20)
//
// Polarity (decided, documented): feature enabled=true (default) → the site is
// byte-identical to authored markup. enabled=false → scripts/inject-features.mjs
// REMOVES that feature's elements from the page; the removed bytes are stashed
// under roster/features-stash/<slug>.json and restored verbatim on re-enable —
// hide∘show byte-identical by construction, proven by test (33/33 sites, 4
// features removed simultaneously). Removal is ELEMENT-level by design:
// survey showed booking forms share view-visit with crisis cards in 15/18
// sites, so section-level removal would eat safety content. tel:/mailto:
// anchors inside crisis elements — plus the fleet helplines (Tele-MANAS
// 14416, Kiran 1800-599-0019, iCall 9152987821) — are never booking.
// testContact is deliberately NOT a flag here — contact-test.json owns that
// toggle; this file only links to it (one concern, one source of truth).
// =============================================================================

/** The feature registry: keys in canonical order. */
export const FEATURE_KEYS = ["booking", "crisisNote", "fees", "faq", "testimonialsSlot", "blogLink"];

/**
 * Ordered removal targets per feature. Each step: { tags, attrRe?, hrefNotRe?,
 * text?, withNextSibling?, notWithinClassRe? }. attrRe matches against class
 * AND id attributes, token-bounded; steps run in order; a match nested inside
 * an earlier match of the SAME step-list is skipped.
 */
export const FEATURE_TARGETS = {
  booking: [
    // compose forms — the fleet's 25 booking forms (each site's bespoke name)
    { tags: ["form"], attrRe: { attr: "class", re: /(?:^|[\s"-])(?:book-form|booking-form|office-form|registry-form|enrol-form|talk-form|register-form|hello-form)(?:[\s"-]|$)/ } },
    // direct WhatsApp channels — wa.me is always booking intent
    { tags: ["a"], attrRe: { attr: "href", re: /wa\.me/i } },
    // booking CTA anchors/containers (classes surveyed fleet-wide)
    { tags: ["a", "div"], attrRe: { attr: "class", re: /(?:^|[\s"-])(?:cta-small|strip-book|reach-whatsapp|meg-cta|meg-bk|mh-cta|mh-book|action-whatsapp|reg-link|begin-actions|hero-cta)(?:[\s"-]|$)/ } },
    // direct call/email CTAs — EXCEPT crisis helplines (Tele-MANAS 14416,
    // Kiran 1800-599-0019, iCall 9152987821 — fleet-constant) and EXCEPT
    // anchors inside crisis elements (some helplines sit in FAQ items)
    { tags: ["a"], attrRe: { attr: "href", re: /^(?:tel:|mailto:)/i }, hrefNotRe: /^tel:(?:14416|18005990019|9152987821)(?:$|\?)/i, notWithinClassRe: /crisis/ },
  ],
  crisisNote: [
    { tags: ["div", "aside", "p", "section"], attrRe: { attr: "class", re: /(?:^|[\s"-])crisis(?:[-\s"=/]|$)/ } },
  ],
  fees: [
    { tags: ["section", "div", "aside", "table", "p", "span", "strong"], attrRe: { attr: "class", re: /(?:^|[\s"-])(?:fee|fees|tariff|pricing)(?:[-\s"=/]|$)/ } },
    { tags: ["dt"], text: /^(?:Fee|Fees)\.?$/, withNextSibling: "dd" },
  ],
  faq: [
    { tags: ["section"], attrRe: { attr: "class", re: /(?:^|[\s"-])(?:faq|questions)(?:[-_\s"=/]|$)/ } },
    { tags: ["div", "aside"], attrRe: { attr: "class", re: /(?:^|[\s"-])(?:faq|questions)(?:[-_\s"=/]|$)/ } },
    { tags: ["details"], attrRe: { attr: "class", re: /(?:^|[\s"-])faq(?:[-\s"=/]|$)/ } },
  ],
  testimonialsSlot: [
    { tags: ["section", "div", "aside"], attrRe: { attr: "class", re: /(?:^|[\s"-])testimonials?(?:[-\s"=/]|$)/ } },
  ],
  blogLink: [
    { tags: ["a"], attrRe: { attr: "href", re: /(?:^|\/)blog(?:\/|#|\?|$)|\/resources(?:\/|#|\?|$)/i } },
  ],
};

/**
 * Find the exact span of the element whose open tag starts at `openStart`,
 * honoring nesting of the same tag (depth-aware — nested <section> is real
 * in ≥8 fleet sites). Returns { start, end } (end exclusive) or null when
 * unclosed (malformed — refuse to touch).
 */
export function findElementSpanFrom(html, openStart, tagName) {
  const tagEnd = html.indexOf(">", openStart);
  if (tagEnd === -1) return null;
  const openRe = new RegExp(`<${tagName}\\b|</${tagName}\\s*>`, "gi");
  openRe.lastIndex = tagEnd + 1;
  let depth = 1, t;
  while ((t = openRe.exec(html)) !== null) {
    depth += t[0][1] === "/" ? -1 : 1;
    if (depth === 0) {
      const closeEnd = html.indexOf(">", t.index);
      if (closeEnd === -1) return null;
      return { start: openStart, end: closeEnd + 1 };
    }
  }
  return null;
}

function classOrIdOf(tag) {
  // class AND id tokens — `id="view-questions"` is where the SPA sites carry
  // the semantic name; `class="view"` alone says nothing.
  let out = " ";
  for (const m of tag.matchAll(/\b(?:class|id)\s*=\s*(["'])(.*?)\1/gi)) out += m[2] + " ";
  return out;
}

/** Tags whose open tag may enclose other elements (ancestor-walk filter). */
const CONTAINER_TAGS = new Set(["div", "aside", "section", "p", "li", "td", "th", "main", "article", "header", "footer", "nav", "form", "details", "blockquote", "figure", "ul", "ol", "dl", "table", "tr"]);

/**
 * All removal targets of one feature on one page, in document order.
 * A target nested inside an earlier target of the SAME step-list is skipped.
 * @returns {{ start: number, end: number, why: string }[]}
 */
export function findFeatureTargets(html, feature) {
  const steps = FEATURE_TARGETS[feature];
  if (!steps) throw new Error(`Unknown feature "${feature}".`);
  const taken = [];
  const insideTaken = (pos) => taken.some((t) => pos > t.start && pos < t.end);
  const out = [];
  for (const step of steps) {
    const tagRe = new RegExp(step.tags.map((t) => `<${t}\\b`).join("|"), "gi");
    let m;
    while ((m = tagRe.exec(html)) !== null) {
      if (insideTaken(m.index)) continue;
      const tagEnd = html.indexOf(">", m.index);
      if (tagEnd === -1) break;
      const tag = html.slice(m.index, tagEnd + 1);
      if (step.text) {
        // dt/dt-text pair: match a <dt>…Fee</dt> and remove it plus the next <dd>
        const close = html.indexOf("</dt>", tagEnd);
        if (close === -1) continue;
        const inner = html.slice(tagEnd + 1, close);
        if (!step.text.test(inner.trim())) continue;
        const dtSpan = findElementSpanFrom(html, m.index, "dt");
        if (!dtSpan) continue;
        const ddOpen = html.slice(dtSpan.end).search(/<dd\b/i);
        const ddCloseIdx = ddOpen === -1 ? -1 : html.slice(dtSpan.end + ddOpen).search(/<\/dd>/i);
        if (ddOpen === -1 || ddCloseIdx === -1) continue;
        const ddEnd = dtSpan.end + ddOpen + ddCloseIdx + 5; // past </dd>
        // the pair must be adjacent (whitespace only between) — otherwise the
        // dl structure is not the simple Fee/Fees shape this matcher targets
        if (!/^\s*$/.test(html.slice(dtSpan.end, dtSpan.end + ddOpen))) continue;
        out.push({ start: dtSpan.start, end: ddEnd, why: `${feature}:dt-text` });
        taken.push({ start: dtSpan.start, end: ddEnd });
        continue;
      }
      const haystack = step.attrRe.attr === "class" ? classOrIdOf(tag) : (tag.match(new RegExp(`\\b${step.attrRe.attr}\\s*=\\s*(["'])(.*?)\\1`, "i"))?.[2] ?? "");
      if (step.attrRe && !step.attrRe.re.test(haystack)) continue;
      if (step.hrefNotRe && step.hrefNotRe.test(haystack)) continue;
      const tagName = m[0].slice(1).toLowerCase();
      const span = findElementSpanFrom(html, m.index, tagName);
      if (!span) continue;
      if (step.notWithinClassRe) {
        let shielded = false;
        const openTags = [...html.slice(0, span.start).matchAll(new RegExp(`<(${[...CONTAINER_TAGS].join("|")})\\b[^>]*>`, "gi"))];
        for (let i = openTags.length - 1; i >= 0; i--) {
          const ot = openTags[i];
          const closeIdx = html.indexOf(`</${ot[1]}>`, ot.index);
          if (closeIdx !== -1 && closeIdx < span.start) continue; // already closed — not an ancestor
          if (step.notWithinClassRe.test(ot[0])) { shielded = true; break; }
        }
        if (shielded) continue;
      }
      out.push({ start: span.start, end: span.end, why: `${feature}:${tagName}` });
      taken.push({ start: span.start, end: span.end });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

function countOccurrences(haystack, needle) {
  let n = 0, i = 0;
  while ((i = haystack.indexOf(needle, i)) !== -1) { n++; i += 1; }
  return n;
}

/**
 * Remove ONE target span from html, capturing the bytes + reinsertion anchor.
 * The captured span includes the whitespace run AFTER the element; the anchor
 * chunk (following non-ws content) is extended until it is unique in the
 * remaining document, so restore is byte-exact and unambiguous. Also records
 * the removed element's id and data-view alias (SPA view name — the fleet's
 * nav anchors point at `#questions`, NOT at `id="view-questions"`) and the
 * fallback (next surviving section's id/alias) for anchor repair.
 * @returns {{ html: string, record, removedId?: string } | null}
 */
export function removeFeatureTarget(html, target, feature) {
  const afterWs = html.slice(target.end).match(/^\s*/)[0];
  const nextStart = target.end + afterWs.length;
  const span = html.slice(target.start, nextStart);
  const elHtml = html.slice(target.start, target.end);
  const idMatch = elHtml.match(/\bid\s*=\s*(['"])(.*?)\1/i);
  const aliasMatch = elHtml.match(/\bdata-view\s*=\s*(['"])(.*?)\1/i);
  // fallback = the next <section> after this one (pre-removal view of the doc)
  let fallback = null;
  const nextSection = html.slice(target.end).match(/<section\b[^>]*>/i);
  if (nextSection) {
    const fid = nextSection[0].match(/\bid\s*=\s*(['"])(.*?)\1/i);
    const falias = nextSection[0].match(/\bdata-view\s*=\s*(['"])(.*?)\1/i);
    if (fid || falias) fallback = { id: fid ? fid[2] : null, alias: falias ? falias[2] : null };
  }
  let anchor = null, rest = html.slice(nextStart);
  for (const L of [120, 240, 480, 960, rest.length]) {
    if (L > rest.length) { anchor = rest.length ? rest : null; break; }
    const chunk = rest.slice(0, L);
    if (chunk && countOccurrences(html.slice(0, target.start) + html.slice(nextStart), chunk) === 1) { anchor = chunk; break; }
  }
  if (!anchor) return null; // no unique anchor — refuse rather than guess
  const record = { feature, span, anchor };
  const removedId = idMatch ? idMatch[2] : null;
  if (removedId || aliasMatch || fallback) {
    record.removed = { id: removedId, alias: aliasMatch ? aliasMatch[2] : null, fallback };
  }
  return { html: html.slice(0, target.start) + html.slice(nextStart), record, removedId };
}

/**
 * Restore one removal record: insert the stashed span back at its unique
 * anchor chunk. Throws (never guesses) when the anchor is missing or has
 * become ambiguous — the escape hatch is the B5 "restore original" (authored
 * baseline predates every cp(…) commit).
 * @returns {string} html with the span restored
 */
export function restoreFeatureTarget(html, record) {
  const at = html.indexOf(record.anchor);
  if (at === -1) throw new Error("Feature stash anchor no longer matches the page — restore refused (use Restore original).");
  if (html.indexOf(record.anchor, at + 1) !== -1) throw new Error("Feature stash anchor is ambiguous on this page — restore refused (use Restore original).");
  return html.slice(0, at) + record.span + html.slice(at);
}

/**
 * Fix in-page anchors after removals. Policy (decided, documented, tested):
 *  - anchors carrying data-nav (SPA view switchers) aimed at a removed view
 *    name or id are REMOVED — the SPA's JS view table still knows the dead
 *    view name, so a rewritten data-nav would route to a missing view;
 *  - plain anchors href="#deadName" are REWRITTEN to the removed section's
 *    recorded fallback ("the next visible one" — computed at removal time);
 *    if there is no fallback the anchor is left (nothing to point at).
 * Every fix is captured REVERSIBLY (undoAnchorFixes inverts them exactly);
 * enable = undo fixes (reverse) → restore spans (reverse) → byte-identical.
 * @param {string} html post-removal html
 * @param {{ feature?: string, id?: string|null, alias?: string|null, fallback?: object }[]} removed
 * @returns {{ html: string, fixes: object[] }}
 */
export function fixAnchorsAfterRemoval(html, removed) {
  const entries = removed.filter((r) => r && (r.id || r.alias));
  if (!entries.length) return { html, fixes: [] };
  const fixes = [];
  const names = (r) => [r.id, r.alias].filter(Boolean);
  // First pass: drop data-nav switchers aimed at dead views (reversibly).
  for (const r of entries) {
    const re = new RegExp(`<a\\b[^>]*\\bdata-nav\\s*=\\s*(['"])[^'"]*\\1[^>]*>`, "gi");
    let m;
    while ((m = re.exec(html)) !== null) {
      const nav = m[0].match(/data-nav\s*=\s*(['"])(.*?)\1/i);
      const href = m[0].match(/href\s*=\s*(['"])#(.+?)\1/i);
      const dead = names(r);
      if (!nav || (!dead.includes(nav[2]) && (!href || !dead.includes(href[2])))) continue;
      const span = findElementSpanFrom(html, m.index, "a");
      if (!span) break;
      const afterWs = html.slice(span.end).match(/^\s*/)[0];
      const nextStart = span.end + afterWs.length;
      const rest = html.slice(nextStart);
      let anchor = null;
      for (const L of [120, 240, 480, 960, rest.length]) {
        if (L > rest.length) { anchor = rest.length ? rest : null; break; }
        const chunk = rest.slice(0, L);
        if (chunk && countOccurrences(html.slice(0, span.start) + html.slice(nextStart), chunk) === 1) { anchor = chunk; break; }
      }
      if (!anchor) break;
      fixes.push({ t: "drop", feature: r.feature, span: html.slice(span.start, nextStart), anchor });
      html = html.slice(0, span.start) + html.slice(nextStart);
      re.lastIndex = 0;
    }
  }
  // Second pass: rewrite plain anchors href="#deadName" → "#fallback" (reversibly).
  for (const r of entries) {
    if (!r.fallback || (!r.fallback.id && !r.fallback.alias)) continue;
    const target = r.fallback.alias || r.fallback.id; // SPA hash namespace = view names
    for (const dead of names(r)) {
      const from = `href="#${dead}"`;
      let at = html.indexOf(from);
      while (at !== -1) {
        const to = `href="#${target}"`;
        const afterTo = html.slice(at + from.length); // bytes after the attr — same after rewrite
        let anchorRest = null;
        for (const L of [120, 240, 480, 960, afterTo.length]) {
          if (L > afterTo.length) { anchorRest = afterTo.length ? afterTo : null; break; }
          const chunk = afterTo.slice(0, L);
          if (chunk && countOccurrences(html.slice(0, at) + to + html.slice(at + from.length + L), chunk) === 1) { anchorRest = chunk; break; }
        }
        if (!anchorRest) break;
        fixes.push({ t: "href", feature: r.feature, from, to, anchorRest });
        html = html.slice(0, at) + to + html.slice(at + from.length);
        at = html.indexOf(from);
      }
    }
  }
  return { html, fixes };
}

/**
 * Undo anchor fixes in reverse order (before span restores — fix chunks were
 * captured in the post-fix document, span chunks in the post-removal one).
 * Throws (never guesses) when a fix no longer matches — escape hatch: B5
 * "Restore original" (the authored baseline predates every cp(…) commit).
 * @returns {string}
 */
export function undoAnchorFixes(html, fixes) {
  for (const fix of [...fixes].reverse()) {
    if (fix.t === "drop") {
      html = restoreFeatureTarget(html, { span: fix.span, anchor: fix.anchor });
    } else if (fix.t === "href") {
      const at = html.indexOf(fix.to + fix.anchorRest);
      if (at === -1 || html.indexOf(fix.to + fix.anchorRest, at + 1) !== -1) {
        throw new Error("Anchor-fix undo no longer matches the page — restore refused (use Restore original).");
      }
      html = html.slice(0, at) + fix.from + html.slice(at + fix.to.length);
    }
  }
  return html;
}

/**
 * Set a feature flag WITHOUT mutating the input (pure). With `site`: writes a
 * per-site override, or removes the override when the value equals the global
 * default (config stays minimal, mirroring flipContact). Without `site`: sets
 * the global default.
 */
export function setFeatureFlag(config, { feature, value, site } = {}) {
  if (!FEATURE_KEYS.includes(feature)) throw new Error(`Unknown feature "${feature}".`);
  if (typeof value !== "boolean") throw new Error("value must be a boolean.");
  const next = JSON.parse(JSON.stringify(config)); // deep clone — config is small
  if (!next.features) next.features = {};
  if (!next.features[feature]) next.features[feature] = { enabled: true };
  if (!site) {
    next.features[feature].enabled = value;
    return next;
  }
  if (!next.sites) next.sites = {};
  const globalDefault = next.features[feature].enabled;
  if (value === globalDefault) {
    if (next.sites[site]) {
      delete next.sites[site][feature];
      if (Object.keys(next.sites[site]).length === 0) delete next.sites[site];
    }
  } else {
    next.sites[site] = { ...(next.sites[site] || {}), [feature]: value };
  }
  return next;
}

/** Effective flags for one site: { feature: { enabled, source: "global"|"site" } }. */
export function effectiveFlags(config, slug) {
  const out = {};
  for (const key of FEATURE_KEYS) {
    const g = config.features?.[key]?.enabled;
    const s = config.sites?.[slug]?.[key];
    out[key] = { enabled: typeof s === "boolean" ? s : (typeof g === "boolean" ? g : true), source: typeof s === "boolean" ? "site" : "global" };
  }
  return out;
}

/** Validate a feature-flip payload. Returns problem string or null. */
export function validateFeatureOp({ feature, value, site } = {}) {
  if (!FEATURE_KEYS.includes(feature)) return `Unknown feature "${feature}" (known: ${FEATURE_KEYS.join(", ")}).`;
  if (typeof value !== "boolean") return "value must be a boolean.";
  if (site !== undefined && (typeof site !== "string" || !site)) return "site, when given, must be a slug.";
  return null;
}

// =============================================================================
// B7 — Tool embeds (directive item 21)
//
// Mechanism (decided, documented): an embed is ONE marked block
//   <!--NN-EMBED v1:<tool>@<sectionId>--> <div class="nn-embed" data-nn-*>…</div>
//   <!--/NN-EMBED-->
// inserted at the END of the target section's inner content (before its
// closing </section>), generated verbatim from roster/embeds.json. The page
// carries the full spec as data-nn-* attributes — the page is the render-time
// source of truth; this catalog is only needed at authoring time.
// apply∘remove is byte-identical BY CONSTRUCTION: apply inserts exactly
// `block + "\n"`; remove cuts exactly that range (asserting the newline).
// The shared runtime (public/assets/brand/nn-embed.js) is INLINED per page in
// a marked NN-EMBED-RUNTIME block before </body>, present iff ≥1 embed block
// exists — the same presence-flagged stamping law as NN-CONTACT/NN-FEATURES.
// Hidden sections (B5 markers) must not host embeds; a section currently
// removed by a B6 feature flag is simply absent from the page, so the span
// lookup fails and apply refuses — both guards hold server-side.
// =============================================================================

export const EMBED_TOOL_RE = /^[a-z0-9-]+$/;
export const EMBED_SECTION_RE = /^[A-Za-z0-9_-]+$/;
export const EMBED_TOKEN_RE = /^[A-Za-z0-9_-]{4,64}$/;

const embedBegin = (tool, sectionId) => `<!--NN-EMBED v1:${tool}@${sectionId}-->`;
const EMBED_END = "<!--/NN-EMBED-->";
export const EMBED_RUNTIME_BEGIN = "<!--NN-EMBED-RUNTIME v1-->";
export const EMBED_RUNTIME_END = "<!--/NN-EMBED-RUNTIME-->";
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Embeds currently on a page, in document order: [{ tool, sectionId }]. */
export function embedsOnPage(html) {
  const out = [];
  const re = /<!--\s*NN-EMBED v1:([a-z0-9-]+)@([A-Za-z0-9_-]+)\s*-->/g;
  let m;
  while ((m = re.exec(html)) !== null) out.push({ tool: m[1], sectionId: m[2] });
  return out;
}

/**
 * Index of the target section's closing `</section` (the embed insert point —
 * end of the section's inner content). Depth-aware via findSectionSpan, so a
 * nested inner section can never capture the insert. Null when absent/unclosed.
 */
export function sectionInnerEnd(html, sectionId) {
  const span = findSectionSpan(html, sectionId);
  if (!span) return null;
  const inner = html.slice(span.start, span.end);
  let last = -1, m;
  const re = /<\/section\b/gi;
  while ((m = re.exec(inner)) !== null) last = m.index;
  return last === -1 ? null : span.start + last;
}

/**
 * Insert one embed block at the end of a section. Refuses (null) when the
 * section is absent — including when a B6 feature removal took it away — and
 * reports alreadyEmbedded for a double apply (server → 409, never a dupe).
 * @returns {{ html: string, alreadyEmbedded?: boolean } | null}
 */
export function applyEmbed(html, { tool, sectionId, block }) {
  const begin = embedBegin(tool, sectionId);
  if (html.includes(begin)) return { html, alreadyEmbedded: true };
  const at = sectionInnerEnd(html, sectionId);
  if (at === null) return null;
  return { html: html.slice(0, at) + block + "\n" + html.slice(at) };
}

/**
 * Remove exactly the bytes applyEmbed added (strict byte-identity with the
 * pre-apply page). Null when the embed is not on the page.
 * @returns {{ html: string } | null}
 */
export function removeEmbed(html, { tool, sectionId }) {
  const begin = embedBegin(tool, sectionId);
  const start = html.indexOf(begin);
  if (start === -1) return null;
  const endAt = html.indexOf(EMBED_END, start + begin.length);
  if (endAt === -1) return null;
  const cutEnd = endAt + EMBED_END.length;
  const swallow = html[cutEnd] === "\n" ? 1 : 0; // the exact newline apply added
  return { html: html.slice(0, start) + html.slice(cutEnd + swallow) };
}

const escapeAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Validate an embed op against the catalog. Returns problem string or null.
 * `token` is required only for templated tools (form-link's /f/<token>).
 */
export function validateEmbedOp(catalog, { tool, sectionId, token } = {}) {
  if (!catalog || typeof catalog !== "object" || !catalog.tools) return "Embed catalog missing or malformed.";
  if (typeof tool !== "string" || !EMBED_TOOL_RE.test(tool)) return "tool must be a catalog key (lowercase letters, digits, hyphens).";
  const spec = catalog.tools[tool];
  if (!spec) return `Unknown embed tool "${tool}" — pick one from GET /api/embeds.`;
  if (typeof sectionId !== "string" || !EMBED_SECTION_RE.test(sectionId)) return "sectionId must be a registry section id.";
  if (spec.srcTemplate) {
    if (typeof token !== "string" || !EMBED_TOKEN_RE.test(token)) {
      return `Tool "${tool}" needs its ${spec.param || "param"} (${spec.srcTemplate}) — paste the link the owner minted.`;
    }
  }
  return null;
}

/**
 * Build the marked embed block from a catalog spec (pure — no fs, no DOM).
 * Every attribute value is escaped; the note text is what noscript users see.
 * @returns {string} `<!--NN-EMBED v1:…-->…<!--/NN-EMBED-->` (no trailing newline)
 */
export function buildEmbedBlock(spec, { tool, sectionId, token }) {
  const src = spec.srcTemplate ? spec.srcTemplate.replace("{token}", encodeURIComponent(token)) : spec.src;
  const title = `${spec.label} · Nanonetes`;
  const note = `${spec.label} — a Nanonetes tool. It loads right here (JavaScript required).`;
  const div =
    `<div class="nn-embed" data-nn-embed="${escapeAttr(tool)}" data-nn-src="${escapeAttr(src)}"` +
    ` data-nn-height="${escapeAttr(spec.height || "560px")}"` +
    (spec.sandbox ? ` data-nn-sandbox="${escapeAttr(spec.sandbox)}"` : "") +
    ` data-nn-title="${escapeAttr(title)}">${escapeAttr(note)}</div>`;
  return `${embedBegin(tool, sectionId)}\n${div}\n${EMBED_END}`;
}

/**
 * Presence-flagged runtime sync: with ≥1 embed on the page the NN-EMBED-RUNTIME
 * block is stamped (or refreshed) before </body>; with none it is removed.
 * A block that already matches is left untouched (byte-identical skip — the
 * contact injector's law).
 * @param {string} html
 * @param {string} runtimeSource contents of public/assets/brand/nn-embed.js
 * @returns {string} html
 */
export function syncEmbedRuntime(html, runtimeSource) {
  const block = `${EMBED_RUNTIME_BEGIN}\n<script>\n${runtimeSource.trimEnd()}\n</script>\n${EMBED_RUNTIME_END}\n`;
  const rx = new RegExp(escapeRe(EMBED_RUNTIME_BEGIN) + "[\\s\\S]*?" + escapeRe(EMBED_RUNTIME_END) + "\\n?");
  const existing = rx.exec(html);
  if (embedsOnPage(html).length > 0) {
    if (existing) return existing[0] === block ? html : html.replace(rx, () => block);
    const at = html.lastIndexOf("</body>");
    if (at === -1) throw new Error("Page has no </body> — cannot stamp the embed runtime.");
    return html.slice(0, at) + block + html.slice(at);
  }
  return existing ? html.replace(rx, "") : html;
}
