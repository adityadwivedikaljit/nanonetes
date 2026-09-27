// B2 control-plane policy tests — pure helpers, no server, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { flipContact, validateEdit } from "../scripts/lib/control-plane-lib.mjs";

const BASE = {
  _doc: "keep me",
  testMode: false,
  testWhatsapp: "919236180780",
  sites: {},
};

test("flip: per-site test mode sets an override, globals untouched", () => {
  const next = flipContact(BASE, { mode: "test", site: "anjali-gupta" });
  assert.equal(next.sites["anjali-gupta"].testMode, true);
  assert.equal(next.testMode, false, "global stays dormant");
  assert.equal(next._doc, "keep me", "doc key preserved");
  assert.equal(BASE.sites["anjali-gupta"], undefined, "input not mutated");
});

test("flip: per-site dormant removes only that override", () => {
  const withTwo = { ...BASE, sites: { a: { testMode: true }, b: { testMode: true } } };
  const next = flipContact(withTwo, { mode: "dormant", site: "a" });
  assert.equal(next.sites.a, undefined);
  assert.equal(next.sites.b.testMode, true, "other override survives");
});

test("flip: dormant-all clears global and every override", () => {
  const withOverrides = { ...BASE, sites: { a: { testMode: true }, b: { testMode: true } } };
  const next = flipContact(withOverrides, { mode: "dormant" });
  assert.equal(next.testMode, false);
  assert.deepEqual(next.sites, {});
});

test("flip: global test mode is refused by design (real numbers stay one click away, never default)", () => {
  assert.throws(() => flipContact(BASE, { mode: "test" }));
});

test("flip: unknown modes and missing site throw", () => {
  assert.throws(() => flipContact(BASE, { mode: "banana" }));
  assert.throws(() => flipContact(BASE, { mode: "test", site: undefined }));
});

const PAD = "<!-- " + "x".repeat(400) + " -->";
const GOOD = `<!DOCTYPE html>
<html lang="en"><head><title>t</title></head>
<body>${PAD}<p>hello</p></body></html>`;
const OPEN = `<!DOCTYPE html>
<html lang="en"><head><title>t</title></head>
<body>${PAD}<p>truncated`;

test("edit validation: good page passes", () => {
  assert.equal(validateEdit(GOOD), null);
});

test("edit validation rejects: short, truncated, template tokens, non-text", () => {
  assert.match(validateEdit("<p>tiny</p>"), /too short/);
  assert.match(validateEdit(OPEN), /not closed/);
  assert.match(validateEdit(GOOD.replace("</body>", "@@V@@</body>")), /@@V@@/);
  assert.match(validateEdit(GOOD.replace("<!DOCTYPE html>", "")), /DOCTYPE/);
  assert.match(validateEdit(12345), /must be text/);
  assert.match(validateEdit("x".repeat(700_000)), /too large/);
});
