/**
 * THE GROUND LAW TESTS — the statutes, made falsifiable. (Phase 2, TDD law.)
 *
 * Written BEFORE shared/webnetes/laws.ts exists, per the Red-Green order:
 * every describe-block below is watched failing first, then satisfied.
 * Fixtures: real generated pages (the flagship) + constructed violations,
 * because a law that has never seen its own breach is a hope, not a law.
 *
 *   deno test --allow-read=.,.. scripts/webnetes-laws.test.ts
 */
import { assert, assertEquals, assertExists } from "jsr:@std/assert@1";
import {
  LAWS,
  LAW_BOOK,
  LAW_VALIDATORS,
  runAllLaws,
  validateContainerContract,
  validateDocumentKing,
  validateHeaderLaw,
  validateOffline,
  validateSingleH1,
} from "../shared/webnetes/laws.ts";

const ROOT = new URL(".", import.meta.url);
const flagship = Deno.readTextFileSync(new URL("../aside/designs-by-sanvi/index.html", ROOT));
const beauty = Deno.readTextFileSync(new URL("../aside/makeup-by-priya-sharma/index.html", ROOT));

// ---------- the registry ----------
Deno.test("laws registry: seven laws, each named with its statement", () => {
  assertEquals(LAWS.length, 7);
  const ids = LAWS.map((l) => l.id);
  assertEquals(new Set(ids).size, 7);
  for (const l of LAWS) {
    assert(l.name.length >= 5);
    assert(l.statement.length >= 40, `${l.id} needs a stated statute`);
    assert(l.severity === "reject", "ground laws always reject");
  }
});

// ---------- law 1: the header stands at the top, full width ----------
Deno.test("header law: real generated pages pass", () => {
  assertEquals(validateHeaderLaw(flagship), []);
  assertEquals(validateHeaderLaw(beauty), []);
});

Deno.test("header law: a header preceded by visible content is a violation", () => {
  const bad = flagship.replace(
    /(<body[^>]*>\s*)<a class="skip-link"/,
    '$1<p class="interloper">content before the header</p><a class="skip-link"',
  );
  assert(validateHeaderLaw(bad).length > 0);
});

Deno.test("header law: an inline width constraint on the header is a violation", () => {
  const bad = flagship.replace(/<header /, '<header style="max-width: 700px; margin: 0 auto" ');
  assert(validateHeaderLaw(bad).length > 0);
});

Deno.test("header law: a page with no header passes (the law is conditional)", () => {
  const bare = flagship.replace(/<header[\s\S]*?<\/header>/, "");
  assertEquals(validateHeaderLaw(bare), []);
});

// ---------- law 2: the document stays king ----------
Deno.test("document-king law: real pages carry their meaning without scripts", () => {
  assertEquals(validateDocumentKing(flagship), []);
  assertEquals(validateDocumentKing(beauty), []);
});

Deno.test("document-king law: a page whose h1 is injected by script violates", () => {
  const bad = `<!DOCTYPE html><html lang="en"><head><title>t</title></head><body>
    <main><script>document.body.innerHTML = "<h1>Injected</h1>";</script></main></body></html>`;
  assert(validateDocumentKing(bad).length > 0);
});

// ---------- law 3: one h1 ----------
Deno.test("single-h1 law: exactly one h1 passes — flagship and beauty do", () => {
  assertEquals(validateSingleH1(flagship), []);
  assertEquals(validateSingleH1(beauty), []);
});

Deno.test("single-h1 law: two h1s violate", () => {
  const bad = flagship.replace("</h1>", "</h1><h1>duplicate</h1>");
  assert(validateSingleH1(bad).length > 0);
});

Deno.test("single-h1 law: zero h1 violates", () => {
  const bad = flagship.replace(/<h1[^>]*>[\s\S]*?<\/h1>/, "");
  assert(validateSingleH1(bad).length > 0);
});

// ---------- law 4: every component is a container ----------
Deno.test("container law: pages whose declared components all declare container-type pass", () => {
  const ok = `<html><head><style>#grid{container-type:inline-size}</style></head>
    <body><main><section id="grid" data-component="feed"><p>x</p></section></main></body></html>`;
  assertEquals(validateContainerContract(ok), []);
});

Deno.test("container law: a declared component without container-type violates", () => {
  const bad = `<html><head><style>.lede{color:red}</style></head>
    <body><main><section class="lede" data-component="proof"><p>x</p></section></main></body></html>`;
  assert(validateContainerContract(bad).length > 0);
});

Deno.test("container law: pages without component markers pass trivially", () => {
  assertEquals(validateContainerContract(flagship), []);
});

// ---------- law 5: offline ----------
Deno.test("offline law: real pages pass — no external subresources", () => {
  assertEquals(validateOffline(flagship), []);
  assertEquals(validateOffline(beauty), []);
});

Deno.test("offline law: an external script src violates", () => {
  const bad = flagship.replace("</head>", '<script src="https://cdn.example.com/x.js"></script></head>');
  assert(validateOffline(bad).length > 0);
});

Deno.test("offline law: an external font link violates", () => {
  const bad = flagship.replace("</head>", '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=x">');
  assert(validateOffline(bad).length > 0);
});

Deno.test("offline law: WhatsApp and Instagram profile links are allowed channels", () => {
  assert(flagship.includes("https://wa.me/"));
  assertEquals(validateOffline(flagship), []);
});

// ---------- the integration: run them all ----------
Deno.test("runAllLaws: the flagship passes every ground law", () => {
  const report = runAllLaws(flagship);
  assertEquals(report.violations, []);
  assert(report.ok);
  assert(report.checks >= 7, `expected ≥7 checks, got ${report.checks}`);
});

Deno.test("runAllLaws: a sabotaged page fails with named violations", () => {
  const bad = flagship.replace("</h1>", "</h1><h1>another voice</h1>")
    .replace("</head>", '<script src="https://cdn.example.com/x.js"></script></head>');
  const report = runAllLaws(bad);
  assert(!report.ok);
  const laws = new Set(report.violations.map((v) => v.law));
  assert(laws.has("single-h1"));
  assert(laws.has("offline"));
});

// ---------- the UI-facing digest (PKG-006) ----------
// LAW_BOOK is the studio's reading copy of the statutes: derived from the one
// table, parallel to LAWS — if it drifts, the UI lies about the law.

Deno.test("LAW_BOOK: the UI-facing digest mirrors the registry exactly", () => {
  assertEquals(LAW_BOOK.length, 7, "LAW_BOOK must carry all seven statutes");
  assertEquals(
    LAW_BOOK.map((l) => l.id).sort(),
    LAWS.map((l) => l.id).sort(),
    "LAW_BOOK and LAWS have diverged — the digest is not derived from the table",
  );
  for (const entry of LAW_BOOK) {
    const v = LAW_VALIDATORS[entry.id];
    assertExists(v, `LAW_BOOK id "${entry.id}" is not a valid LawId in the registry`);
    assertEquals(entry.name, v.statute.name, `${entry.id}: digest name drifted from the statute`);
    assertEquals(entry.statement, v.statute.statement, `${entry.id}: digest statement drifted from the statute`);
    assert(entry.name.length >= 5, `${entry.id} needs a real name (≥5 chars)`);
    assert(entry.statement.length >= 40, `${entry.id} needs a stated statute (≥40 chars)`);
  }
});

// ---------- OCP proofs (SOLID O-application, 2026-10-26) ----------
// The half-open failure mode: LAWS[] grows a statute but runAllLaws's
// hand-written dispatch never hears about it. These tests pin the closure.

Deno.test("laws registry closure: every statute carries a dispatchable validator", () => {
  for (const statute of LAWS) {
    const v = LAW_VALIDATORS[statute.id];
    assertExists(v, `statute "${statute.id}" has no validator in LAW_VALIDATORS — the registry is half-open`);
    assertEquals(statute.severity, "reject", `statute "${statute.id}" must stay severity: reject`);
  }
  // the dispatch table carries exactly the statutes — no orphans either way
  assertEquals(
    Object.keys(LAW_VALIDATORS).sort(),
    LAWS.map((l) => l.id).sort(),
    "LAW_VALIDATORS and LAWS have diverged — one side grew without the other",
  );
});

Deno.test("runAllLaws is registry-driven: checks accumulate from the dispatch table", () => {
  const clean = `<!DOCTYPE html><html><head><title>t</title><style>.a{container-type:inline-size}</style></head><body><header><a class="skip-link" href="#x">skip</a></header><main><section data-component="x"><h1>one</h1><a href="#x">l</a><p>prose</p></section></main></body></html>`;
  const r = runAllLaws(clean);
  // the expected total is exactly what the table's validators declare —
  // if a validator's declared checks drift from its actual behavior,
  // this fails and the table is lying.
  const declared = LAWS.reduce(
    (sum, l) => sum + (l.id === "byte" ? 0 : LAW_VALIDATORS[l.id]!.checks),
    0,
  );
  assertEquals(r.checks, declared, "runAllLaws check count diverged from the table's declarations");
});

Deno.test("offline law: the Video element's documented social-network embed is allowed", () => {
  // Wix: "Upload your own video or embed one from a social network" via
  // "What's the video's web address?" (YouTube, Vimeo, Facebook, etc.).
  for (const src of [
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
    "https://player.vimeo.com/video/76979871",
    "https://www.facebook.com/plugins/video.php?href=x",
    "https://www.dailymotion.com/embed/video/x8abcde",
  ]) {
    assertEquals(
      validateOffline(`<section data-component="video"><iframe src="${src}"></iframe></section>`),
      [],
      `the documented embed ${src} is the one external subresource the author asked for`,
    );
  }
  // every other iframe host remains a violation
  assert(validateOffline('<iframe src="https://evil.example/x"></iframe>').length > 0);
  // and a non-iframe subresource to the same host is still external
  assert(validateOffline('<script src="https://www.youtube.com/x.js"></script>').length > 0);
});

Deno.test("offline law: the Map element's author-pasted Google Maps embed is allowed", () => {
  // Wix's map is Google Maps; this platform holds no Wix key, so the live map
  // is the author's explicit ask: the embed address Google Maps prints on
  // "Share → Embed a map" (support.google.com/maps/answer/144361).
  for (const src of [
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3502.0!2d77.02663!3d28.4595",
    "https://maps.google.com/maps/embed?pb=!1m18",
  ]) {
    assertEquals(
      validateOffline(`<section data-component="map"><iframe src="${src}"></iframe></section>`),
      [],
      `Google's own embed ${src} is the one external subresource the author asked for`,
    );
  }
  // Google's navigation URLs are anchors, not embeddable maps — in an iframe
  // they remain external fetches, as does the undocumented output=embed form
  for (const bad of [
    "https://www.google.com/maps/search/?api=1&query=Gurgaon",
    "https://www.google.com/maps?q=Gurgaon&output=embed",
    "https://www.google.com/maps/embed/other?pb=x",
    "https://maps.google.com/embed?pb=x",
    "https://evil.example/maps/embed?pb=x",
  ]) {
    assert(
      validateOffline(`<iframe src="${bad}"></iframe>`).length > 0,
      `refused as a fetch: ${bad}`,
    );
  }
});
