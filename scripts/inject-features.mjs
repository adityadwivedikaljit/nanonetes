#!/usr/bin/env -S deno run --allow-read=. --allow-write=public/therapists,roster/features-stash
/**
 * Feature-switchboard injector (B6, directive item 20).
 *
 * Bakes roster/features.json into every public/therapists/<slug>/index.html.
 * Polarity: a feature enabled=true (default) means the site is authored
 * markup — this script writes NOTHING for such sites (stronger than the
 * contact precedent, which always stamps a dormant block). enabled=false
 * removes the feature's elements; the exact removed bytes + reinsertion
 * anchors are stashed in roster/features-stash/<slug>.json, and re-enabling
 * restores them verbatim — hide∘show byte-identical by construction.
 *
 * When ≥1 feature is disabled, a marked <!--NN-FEATURES v1--> block (config +
 * runtime, mirroring NN-CONTACT) is stamped before </body> so deep links to
 * removed views redirect to their recorded fallback. The block is REMOVED
 * again when the site returns to its authored state.
 *
 * Usage:  node scripts/inject-features.mjs            # all sites
 *         node scripts/inject-features.mjs -- anjali-gupta rachna-khanna-singh
 * (plain ESM — also runs under Deno, like inject-contact-layer)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync, rmdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { effectiveFlags, findFeatureTargets, removeFeatureTarget, restoreFeatureTarget, fixAnchorsAfterRemoval, undoAnchorFixes, FEATURE_KEYS } from "./lib/control-plane-lib.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BEGIN = "<!--NN-FEATURES v1-->";
const END = "<!--/NN-FEATURES-->";
const RX_BLOCK = new RegExp(BEGIN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[\\s\\S]*?" + END.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\n?");
const STASH_DIR = join(root, "roster", "features-stash");

const config = JSON.parse(readFileSync(join(root, "roster", "features.json"), "utf8"));
const runtime = readFileSync(join(root, "scripts", "lib", "nn-features.runtime.js"), "utf8").trimEnd();
const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
const slugs = roster.therapists.map((t) => t.slug);

// --- config validation: refuse to bake anything that looks wrong ---
for (const key of Object.keys(config.features ?? {})) {
  if (!FEATURE_KEYS.includes(key)) throw new Error(`features.json: unknown feature "${key}" (known: ${FEATURE_KEYS.join(", ")})`);
  if (typeof config.features[key].enabled !== "boolean") throw new Error(`features.json: "${key}".enabled must be a boolean`);
}
const unknown = Object.keys(config.sites ?? {}).filter((s) => !slugs.includes(s));
if (unknown.length) throw new Error("features.json: sites override names unknown slugs: " + unknown.join(", "));
for (const [site, flags] of Object.entries(config.sites ?? {})) {
  for (const key of Object.keys(flags)) {
    if (!FEATURE_KEYS.includes(key)) throw new Error(`features.json: sites.${site} has unknown feature "${key}"`);
  }
}

// --- per-site filter (positional args after --) ---
const wanted = (typeof process !== "undefined" ? process.argv.slice(2) : []).filter((a) => !a.startsWith("-"));
for (const w of wanted) if (!slugs.includes(w)) throw new Error("not a roster slug: " + w);
const targets = wanted.length ? wanted : slugs;

let changed = 0, unchanged = 0, failed = 0;
for (const slug of targets) {
  const label = slug.padEnd(24);
  try {
    const file = join(root, "public", "therapists", slug, "index.html");
    const html = readFileSync(file, "utf8");
    const flags = effectiveFlags(config, slug);
    const disabled = FEATURE_KEYS.filter((k) => !flags[k].enabled);

    const stashFile = join(STASH_DIR, slug + ".json");
    const stash = existsSync(stashFile) ? JSON.parse(readFileSync(stashFile, "utf8")) : { removals: [], fixes: [] };
    let next = html;

    // 1. RESTORE: stashed removals whose feature is enabled again (or all, on re-sync)
    const keepRemovals = [], keepFixes = [];
    for (const rec of stash.removals) (disabled.includes(rec.feature) ? keepRemovals : []).push(rec);
    for (const fix of stash.fixes) (disabled.includes(fix.feature) ? keepFixes : []).push(fix);
    const restoring = stash.removals.length - keepRemovals.length + (stash.fixes.length - keepFixes.length);
    if (restoring > 0) {
      next = undoAnchorFixes(next, stash.fixes.filter((f) => !disabled.includes(f.feature)));
      for (const rec of [...stash.removals].reverse()) {
        if (!disabled.includes(rec.feature)) next = restoreFeatureTarget(next, rec);
      }
    }

    // 2. REMOVE: desired-disabled features not yet removed
    const removals = keepRemovals;
    const fixes = keepFixes;
    let removedNow = 0, fixedNow = 0;
    for (const feature of disabled) {
      if (removals.some((r) => r.feature === feature)) continue; // already removed
      let guard = 0;
      while (guard++ < 120) {
        const targets2 = findFeatureTargets(next, feature);
        if (!targets2.length) break;
        const r = removeFeatureTarget(next, targets2[0], feature);
        if (!r) throw new Error(`no unique reinsertion anchor for ${feature} target — refusing to guess`);
        next = r.html;
        removals.push(r.record);
        removedNow++;
      }
    }
    if (removedNow > 0) {
      const entries = removals.map((r) => ({ feature: r.feature, ...(r.removed || {}) }));
      const fixRes = fixAnchorsAfterRemoval(next, entries);
      next = fixRes.html;
      // keepFixes stay (already applied; their undo records are still needed)
      // — recompute can never re-derive them (the `from` bytes are gone).
      fixes.push(...fixRes.fixes);
      fixedNow = fixRes.fixes.length;
    }

    // A flag whose matcher finds no targets on this site is INERT — it must
    // not stamp a block or dirty the file (testimonialsSlot is false fleet-
    // wide and matches nothing today; that is documented, intended silence).
    const live = [...new Set(removals.map((r) => r.feature))];

    // 3. NN-FEATURES block: present iff any removal is live on this site
    const block = BEGIN + "\n<script>window.NN_FEATURES=" + JSON.stringify({
      v: 1,
      site: slug,
      disabled: live,
      fallback: Object.fromEntries(
        removals
          .filter((r) => r.removed && r.removed.fallback)
          .flatMap((r) => {
            const fb = r.removed.fallback.alias || r.removed.fallback.id;
            const out = [];
            if (r.removed.id) out.push([r.removed.id, fb]);
            if (r.removed.alias) out.push([r.removed.alias, fb]);
            return out;
          }),
      ),
    }) + ";</script>\n<script>\n" + runtime + "\n</script>\n" + END;

    if (RX_BLOCK.test(next)) {
      if (!live.length) next = next.replace(RX_BLOCK, "");
      else next = next.replace(RX_BLOCK, () => block + "\n");
    } else if (live.length) {
      const lower = next.toLowerCase();
      const bodyCount = (lower.match(/<\/body>/g) || []).length;
      if (bodyCount !== 1) throw new Error(`expected exactly one </body>, found ${bodyCount}`);
      const at = lower.lastIndexOf("</body>");
      next = next.slice(0, at) + block + "\n" + next.slice(at);
    }

    if (next === html) {
      unchanged++;
      console.log(`  ok    ${label} unchanged (${live.length ? "off: " + live.join(",") : "authored"})`);
      continue;
    }
    writeFileSync(file, next);
    if (removals.length) {
      mkdirSync(STASH_DIR, { recursive: true });
      writeFileSync(stashFile, JSON.stringify({
        _doc: `B6 feature stash for ${slug} — removed spans + reinsertion anchors, written by scripts/inject-features.mjs. The site file is the truth; this file is the way back. Escape hatch if anchors ever stop matching: the B5 Restore-original endpoint (the authored baseline predates every cp(…) commit).`,
        removals,
        fixes,
      }, null, 2) + "\n");
    } else if (existsSync(stashFile)) {
      unlinkSync(stashFile);
      try { rmdirSync(STASH_DIR); } catch { /* not empty — other sites still carry stashes */ }
    }
    changed++;
    const verb = removedNow > 0 ? (restoring > 0 ? "synced " : "off    ") : restoring > 0 ? "restored" : "block  ";
    console.log(`  ${verb} ${label} (${live.length ? "off: " + live.join(",") : "authored"}; removed=${removedNow}, anchors fixed=${fixedNow})`);
  } catch (err) {
    failed++;
    console.log(`  FAIL  ${label} ${err.message}`);
  }
}

const tail = failed ? "" : " ✓";
console.log(
  `\nfeature switchboard: ${changed} changed, ${unchanged} unchanged, ${failed} failed` +
    ` — disabled features are removed + stashed; enabled = authored${tail}`,
);
if (failed) {
  if (typeof Deno !== "undefined") Deno.exit(1);
  else process.exit(1);
}
