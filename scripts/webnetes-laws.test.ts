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
