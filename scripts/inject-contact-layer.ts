#!/usr/bin/env -S deno run --allow-read=. --allow-write=public/therapists
/**
 * Test-contact layer injector (directive item 23).
 *
 * Bakes roster/contact-test.json (config) + scripts/lib/nn-contact.runtime.js
 * (runtime) into every public/therapists/<slug>/index.html as ONE marked
 * block before </body>. Idempotent: re-running replaces the block in place;
 * a site whose block already matches is not rewritten (byte-identical skip).
 * The block is the only thing this script ever touches — hrefs and copy are
 * never modified in the source files.
 *
 * Usage:  deno task contact            # all sites
 *         deno task contact -- mehak-arora deepak-nandvanshi
 * TypeScript since Phase 3 (2026-10-02); at dormant defaults it is an
 * idempotent no-op (proof in reports/014).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BEGIN = "<!--NN-CONTACT v1-->";
const END = "<!--/NN-CONTACT-->";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const RX_BLOCK = new RegExp(esc(BEGIN) + "[\\s\\S]*?" + esc(END));

interface ContactConfig {
  testMode?: boolean;
  testWhatsapp?: string;
  testTel?: string;
  testMailto?: string;
  sites?: Record<string, { testMode?: boolean }>;
}

const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8")) as { therapists: { slug: string }[] };
const config = JSON.parse(readFileSync(join(root, "roster", "contact-test.json"), "utf8")) as ContactConfig;
const runtime = readFileSync(join(root, "scripts", "lib", "nn-contact.runtime.js"), "utf8").trimEnd();

// --- config validation: refuse to bake anything that looks wrong ---
if (!/^\d{10,15}$/.test(config.testWhatsapp ?? "")) {
  throw new Error("contact-test.json: testWhatsapp must be 10–15 digits");
}
if (!/^\+\d{8,15}$/.test(config.testTel ?? "")) {
  throw new Error("contact-test.json: testTel must be E.164-ish (+digits)");
}
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(config.testMailto ?? "")) {
  throw new Error("contact-test.json: testMailto must be an email address");
}
const slugs = roster.therapists.map((t) => t.slug);
const unknown = Object.keys(config.sites ?? {}).filter((s) => !slugs.includes(s));
if (unknown.length) {
  throw new Error("contact-test.json: sites override names unknown slugs: " + unknown.join(", "));
}

// --- per-site filter (positional args after --) ---
const wanted = (typeof process !== "undefined" ? process.argv.slice(2) : []).filter((a) => !a.startsWith("-"));
for (const w of wanted) {
  if (!slugs.includes(w)) throw new Error("not a roster slug: " + w);
}
const targets = wanted.length ? wanted : slugs;

let injected = 0, replaced = 0, unchanged = 0, failed = 0;
for (const slug of targets) {
  const label = slug.padEnd(24);
  try {
    const file = join(root, "public", "therapists", slug, "index.html");
    const html = readFileSync(file, "utf8");
    const lower = html.toLowerCase();
    const bodyCount = (lower.match(/<\/body>/g) || []).length;
    if (bodyCount !== 1) throw new Error(`expected exactly one </body>, found ${bodyCount}`);

    const siteMode = config.sites?.[slug]?.testMode ?? config.testMode;
    const cfg = JSON.stringify({
      v: 1,
      testMode: Boolean(siteMode),
      whatsapp: config.testWhatsapp,
      tel: config.testTel,
      mailto: config.testMailto,
    });
    const block = `${BEGIN}\n<script>window.NN_CONTACT=${cfg};</script>\n<script>\n${runtime}\n</script>\n${END}`;

    let next: string;
    if (RX_BLOCK.test(html)) {
      if (html.includes(block)) {
        unchanged++;
        console.log(`  ok    ${label} unchanged (testMode=${siteMode})`);
        continue;
      }
      next = html.replace(RX_BLOCK, () => block); // fn form: block may contain $ patterns
      replaced++;
      console.log(`  repl  ${label} block refreshed (testMode=${siteMode})`);
    } else {
      const at = lower.lastIndexOf("</body>");
      next = html.slice(0, at) + block + "\n" + html.slice(at);
      injected++;
      console.log(`  inj   ${label} block added     (testMode=${siteMode})`);
    }
    writeFileSync(file, next);
  } catch (err) {
    failed++;
    console.log(`  FAIL  ${label} ${(err as Error).message}`);
  }
}

console.log(
  `\ncontact layer: ${injected} injected, ${replaced} refreshed, ${unchanged} unchanged, ${failed} failed` +
    ` — global testMode=${config.testMode}${failed ? "" : " ✓"}`,
);
if (failed) {
  if (typeof Deno !== "undefined") Deno.exit(1);
  else process.exit(1);
}
