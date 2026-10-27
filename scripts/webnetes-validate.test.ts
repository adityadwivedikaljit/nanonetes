/**
 * THE PAGE-MODEL VALIDATOR BATTERY — PKG-002, Red-Green. Written before the
 * validator.
 *
 * pageModelFromRaw is the boundary the studio's compose endpoint stands on:
 * raw unknown JSON in, a typed PageModel out — or a TypeError whose message
 * NAMES the offending field path ("slots.main[0].kind: …"), so the studio UI
 * can point the author at the exact lie instead of failing somewhere inside
 * composition.
 *
 *   deno test --allow-read=.,.. scripts/webnetes-validate.test.ts
 */
import { assert, assertEquals, assertThrows } from "jsr:@std/assert@1";
import { pageModelFromRaw } from "../shared/webnetes/layout/validate.ts";
import { composeHandler } from "../shared/webnetes/studio/handlers.ts";

// a well-formed model, kept raw (unknown JSON as the wire carries it)
const RAW_MODEL = {
  title: "Aditi's Atelier",
  theme: "beauty",
  layout: "with-left-sidebar" as const,
  slots: {
    main: [{ kind: "hero", variant: "atelier", props: { headline: "H", lede: "L" } }],
    footer: [{ kind: "footer", props: { mark: "M" } }],
  },
};

// ---------- the valid door ----------
Deno.test("valid: a well-formed raw model parses to exactly that model (round shape)", () => {
  const m = pageModelFromRaw(RAW_MODEL);
  assertEquals(m, RAW_MODEL);
  assertEquals(m.slots.main?.[0]?.kind, "hero");
  assertEquals(m.slots.footer?.[0]?.props, { mark: "M" });
});

Deno.test("valid: theme is optional — absent stays undefined, nothing invented", () => {
  const raw: Record<string, unknown> = { ...RAW_MODEL };
  delete raw.theme;
  raw.slots = { main: [] };
  const parsed = pageModelFromRaw(raw);
  assert(parsed.theme === undefined, "theme must stay undefined when absent");
  assertEquals(parsed.slots.main, []);
});

// ---------- the named rejections ----------
Deno.test("invalid: a missing title is named, not guessed", () => {
  const raw = { ...RAW_MODEL } as Record<string, unknown>;
  delete raw.title;
  const err = assertThrows(() => pageModelFromRaw(raw), TypeError);
  assert(err!.message.startsWith("title"), err!.message);
});

Deno.test("invalid: an over-long title is named (max 200)", () => {
  const err = assertThrows(
    () => pageModelFromRaw({ ...RAW_MODEL, title: "x".repeat(201) }),
    TypeError,
    "title",
  );
  assert(err!.message.includes("title"), err!.message);
});

Deno.test("invalid: an unknown theme is named against the worlds registry", () => {
  const err = assertThrows(
    () => pageModelFromRaw({ ...RAW_MODEL, theme: "neon-cyberpunk" }),
    TypeError,
    "theme",
  );
  assert(err!.message.includes("neon-cyberpunk"), err!.message);
});

Deno.test("invalid: a theme that is not a string is named", () => {
  assertThrows(() => pageModelFromRaw({ ...RAW_MODEL, theme: 7 }), TypeError, "theme");
});

Deno.test("invalid: an unknown layout is named with the vocabulary", () => {
  const err = assertThrows(
    () => pageModelFromRaw({ ...RAW_MODEL, layout: "three-column" }),
    TypeError,
    "layout",
  );
  assert(err!.message.includes("three-column"), err!.message);
});

Deno.test("invalid: slots.main not an array is named", () => {
  assertThrows(
    () => pageModelFromRaw({ ...RAW_MODEL, slots: { main: "hero, proof" } }),
    TypeError,
    "slots.main",
  );
});

Deno.test("invalid: an unknown slot id is named (the engine holds five slots)", () => {
  assertThrows(
    () => pageModelFromRaw({ ...RAW_MODEL, slots: { ...RAW_MODEL.slots, marquee: [] } }),
    TypeError,
    "slots.marquee",
  );
});

Deno.test("invalid: a section without kind is named with its index", () => {
  const err = assertThrows(
    () => pageModelFromRaw({ ...RAW_MODEL, slots: { main: [{ props: {} }] } }),
    TypeError,
  );
  assert(err!.message.startsWith("slots.main[0].kind"), err!.message);
});

Deno.test("invalid: an over-long kind is named (max 60)", () => {
  const err = assertThrows(
    () => pageModelFromRaw({ ...RAW_MODEL, slots: { main: [{ kind: "k".repeat(61), props: {} }] } }),
    TypeError,
  );
  assert(err!.message.startsWith("slots.main[0].kind"), err!.message);
});

Deno.test("invalid: an over-long variant is named (max 40)", () => {
  const err = assertThrows(
    () =>
      pageModelFromRaw({
        ...RAW_MODEL,
        slots: { main: [{ kind: "hero", variant: "v".repeat(41), props: {} }] },
      }),
    TypeError,
  );
  assert(err!.message.startsWith("slots.main[0].variant"), err!.message);
});

Deno.test("invalid: props: \"text\" is named — a section's props must be a plain object", () => {
  const err = assertThrows(
    () => pageModelFromRaw({ ...RAW_MODEL, slots: { main: [{ kind: "hero", props: "text" }] } }),
    TypeError,
  );
  assert(err!.message.startsWith("slots.main[0].props"), err!.message);
});

Deno.test("invalid: a section that is not an object is named with its index", () => {
  assertThrows(
    () => pageModelFromRaw({ ...RAW_MODEL, slots: { main: ["hero"] } }),
    TypeError,
    "slots.main[0]",
  );
});

Deno.test("invalid: a non-object page is named", () => {
  assertThrows(() => pageModelFromRaw("<html></html>"), TypeError, "page");
});

// ---------- the handler wiring: validate first, compose second ----------
// a model known to pass the ground laws (mirrors the studio battery's compose)
const LAWFUL_MODEL = {
  title: "Studio Test",
  theme: "beauty",
  layout: "single" as const,
  slots: {
    main: [
      {
        kind: "hero",
        variant: "atelier",
        props: {
          variant: "atelier", veil: false, kicker: "K", headline: "H", lede: "L", credentials: "C",
          actions: [{ cls: "btn primary", href: "#main", label: "Begin" }],
        },
      },
      { kind: "proof", variant: "rows", props: { heading: "Proof", stats: [{ value: "9", label: "tests" }] } },
    ],
  },
};

Deno.test("handler: a malformed model comes back as ok:false + a named error, no html", () => {
  const r = composeHandler({ ...LAWFUL_MODEL, layout: "three-column" });
  assert(!r.ok);
  assert(typeof r.error === "string" && r.error.length > 0, JSON.stringify(r));
  assert(r.error.includes("layout"), r.error);
  assert(r.html === undefined, "nothing composed for a model that never validated");
});

Deno.test("handler: a valid model still flows through to composition untouched", () => {
  const r = composeHandler(LAWFUL_MODEL);
  assert(r.ok, JSON.stringify(r.violations ?? []));
  assert(r.html!.includes("<!DOCTYPE html>"));
  assertEquals(r.error, undefined, "no error on a valid model");
});
