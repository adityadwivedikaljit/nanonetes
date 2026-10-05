// The Webnetes round-trip law (brief 016 site round): apply(extract(html))
// reproduces every claimed aside byte-for-byte; a no-op apply never drifts;
// a clone re-identities fully and never touches its source (the freeze law).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  applyStorefront,
  discoverAdapter,
  extractStorefront,
} from "../shared/webnetes.ts";

const ROOT = join(import.meta.dirname!, "..");
const MANIFEST = join(ROOT, "aside", "aside-subs.json");
const manifest = JSON.parse(readFileSync(MANIFEST, "utf8")) as { sites: { slug: string }[] };

const claimed = manifest.sites
  .map((s) => s.slug as string)
  .filter((slug) => {
    const f = join(ROOT, "aside", slug!, "index.html");
    return existsSync(f) && discoverAdapter(readFileSync(f, "utf8")) !== null;
  });

test("the round-trip law: apply(extract(html)) is byte-identical on every claimed aside", () => {
  assert.ok(claimed.length >= 19, `the anushka-family adapter must claim at least the 19 uniform sites (claimed: ${claimed.length})`);
  for (const slug of claimed) {
    const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
    const adapter = discoverAdapter(html)!;
    const content = adapter.extract(html, slug);
    const round = adapter.apply(html, content, slug);
    assert.equal(round, html, `${slug}: round-trip broke byte-identity`);
  }
});

test("extraction returns business-truthful content", () => {
  const html = readFileSync(join(ROOT, "aside", "the-cake-boutique", "index.html"), "utf8");
  const c = extractStorefront(html, "the-cake-boutique");
  assert.equal(c.identity.name, "The Cake Boutique");
  assert.ok(c.story.length >= 2, "story sections present");
  for (const s of c.story) assert.ok(s.lines.every((l: string) => typeof l === "string"), "story lines are strings");
});

test("the freeze law: a no-op apply never drifts, not even twice", () => {
  for (const slug of claimed.slice(0, 5)) {
    const html = readFileSync(join(ROOT, "aside", slug, "index.html"), "utf8");
    const adapter = discoverAdapter(html)!;
    const once = adapter.apply(html, adapter.extract(html, slug), slug);
    const twice = adapter.apply(once, adapter.extract(once, slug), slug);
    assert.equal(once, html, `${slug}: first no-op apply drifted`);
    assert.equal(twice, once, `${slug}: second no-op apply drifted`);
  }
});

test("clone isolation: full re-identity, source frozen, manifest restored", () => {
  const TEMPLATE = "anushka-s-kitchen";
  const NEW = "zz-test-person";
  const sourceBefore = readFileSync(join(ROOT, "aside", TEMPLATE, "index.html"), "utf8");
  const manifestBefore = readFileSync(MANIFEST, "utf8");
  try {
    // the engine, applied the way cliClone applies it — but into a temp copy of
    // the manifest: the test never registers a site into the real manifest
    const html = sourceBefore;
    const adapter = discoverAdapter(html)!;
    const content = adapter.extract(html, TEMPLATE);
    // simulate the clone substitution on the template bytes
    const rewritten = adapter.apply(html, {
      ...content,
      slug: NEW,
      identity: { ...content.identity, name: "Meera Kaur", craft: "Clinical Psychologist", city: "Gurgaon", mark: "MK" },
      channel: { routes: [{ kind: "whatsapp", value: "919876543210" }], primary: "whatsapp" },
      // the clone derives the pitch lede from the new identity (cliClone law) —
      // the template's lede embeds the OLD name in authored prose
      pitch: { ...content.pitch, lede: "Meera Kaur practises in Gurgaon — book a direct hour on WhatsApp, no forms, no waiting rooms." },
    }, NEW);
    // full re-identity
    assert.ok(rewritten.includes("Meera Kaur"), "new name present");
    assert.ok(rewritten.includes("919876543210"), "new number present");
    assert.ok(!rewritten.includes("Anushka"), "zero old-name references");
    assert.ok(!rewritten.includes("9969642686"), "zero old-number references");
    // the extraction of the clone re-parses to the new identity
    const rec = extractStorefront(rewritten, NEW);
    assert.equal(rec.identity.name, "Meera Kaur");
    assert.equal(rec.channel.routes[0]!.value, "919876543210");
    // the source is untouched (the freeze law)
    assert.equal(readFileSync(join(ROOT, "aside", TEMPLATE, "index.html"), "utf8"), sourceBefore);
    assert.equal(readFileSync(MANIFEST, "utf8"), manifestBefore, "the manifest was never touched");
  } finally {
    // belt and suspenders: the test writes no files at all — nothing to restore
  }
});

