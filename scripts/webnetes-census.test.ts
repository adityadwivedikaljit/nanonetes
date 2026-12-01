/**
 * THE SECTION-FIELD CENSUS — the five-place law, broken by a test per field.
 *
 * A page-model field used to land in five places by hand: the type, the
 * validator, the writer's rebuild, the emit and the extract. Four of the five
 * struck in production; the fifth (grid) struck in code. The declaration now
 * lives once (shared/webnetes/studio/section-rebuild.ts) and this battery holds
 * it to behaviour, not names:
 *
 *   - every page-carried field survives the writer's rebuild and the page round
 *     trip, and the rebuild does not move a byte;
 *   - the editor flags are carried by the writer and never reach the page;
 *   - an empty field is dropped by the writer, so the page composes as if it
 *     were absent (the writer's exact semantics, kept);
 *   - the copy is closed: a key no declaration owns never reaches the model;
 *   - the guard throws when a carried field vanishes;
 *   - the marker reader takes attributes by name: any order, an unknown one
 *     ignored, a corrupt one dropped without costing the section.
 *
 * Real pages get the same treatment in webnetes-corpus.test.ts, where every
 * tracked page is run through the writer.
 *
 *   deno test --allow-read=.,.. scripts/webnetes-census.test.ts
 */
import { assert, assertEquals, assertMatch, assertNotEquals, assertThrows } from "jsr:@std/assert@1";
import { composePage, extractPage, type PageModel, type SectionInstance } from "../shared/webnetes/layout/page-model.ts";
import { pageModelFromRaw } from "../shared/webnetes/layout/validate.ts";
import { citizen } from "../shared/webnetes/catalog/registry.ts";
import {
  assertSectionCarried,
  rebuildSection,
  SECTION_DECLARATION_IS_COMPLETE,
  SECTION_FIELDS,
  SECTION_IDENTITY,
  SectionFieldLostError,
} from "../shared/webnetes/studio/section-rebuild.ts";

const L = citizen;

const heroProps = {
  variant: "atelier",
  veil: false,
  kicker: "THE HOUSE",
  headline: "Rooms that hold lives.",
  lede: "Measured, made, handed over.",
  credentials: "SINCE 2012",
  actions: [{ cls: "btn primary", href: "#main", label: "Begin" }],
};

/** A one-section page whose hero carries `field`, validated the way the pipeline validates. */
function pageWith(field: Record<string, unknown>, extra: Record<string, unknown> = {}): PageModel {
  return pageModelFromRaw({
    title: "The census",
    theme: "beauty",
    layout: "single",
    slots: { main: [{ kind: "hero", variant: "atelier", props: heroProps, ...field }] },
    ...extra,
  });
}

/** The writer on a validated page: every section through the rebuild, no drafts. */
function throughWriter(page: PageModel): PageModel {
  // The writer assigns an instance id before the rebuild; a fixture without one composes the same.
  const main = (page.slots.main ?? []).map((s) =>
    rebuildSection(s, { variant: s.variant ?? (L(s.kind).variants[0] ?? ""), id: s.id ?? "", draft: {}, defaults: {} })
  );
  return { ...page, slots: { ...page.slots, main } };
}

/** The fields the page carries, a valid value for each, and the page state a value needs. */
const onPage: ReadonlyArray<readonly [field: string, value: unknown, extra?: Record<string, unknown>]> = [
  ["label", "Census label"],
  ["style", { pad: 24 }],
  ["size", { w: 640 }],
  ["pos", { x: 12, y: 34 }],
  ["grid", { c: 1, span: 6 }],
  ["bp", { mobile: { lineHeight: 1.5 } }],
  ["bind", { actions: "CTAs" }, {
    collections: [{
      name: "CTAs",
      fields: ["cls", "href", "label"],
      records: [{ cls: "btn primary", href: "#main", label: "Begin" }],
    }],
  }],
];

Deno.test("census: the declaration names every section field exactly once", () => {
  assert(SECTION_DECLARATION_IS_COMPLETE, "the declared fields and SectionInstance disagree (typecheck refuses this first)");
  const names: string[] = [...SECTION_IDENTITY, ...SECTION_FIELDS.map((f) => f.name)];
  assertEquals(new Set(names).size, names.length, "a section field is declared twice");
});

Deno.test("census: every page-carried field survives the writer and the page round trip", () => {
  for (const [field, value, extra] of onPage) {
    const page = pageWith({ [field]: value }, extra);
    const html = composePage(page, L);
    assertEquals(composePage(throughWriter(page), L), html, `${field}: the writer's rebuild changed the bytes`);
    const authored = page.slots.main?.[0];
    const recovered = extractPage(html, L).slots.main?.[0];
    assertEquals(recovered?.[field as keyof SectionInstance], authored?.[field as keyof SectionInstance], `${field}: did not survive compose then extract`);
  }
});

Deno.test("census: the writer drops an empty field, so the page composes as if it were absent", () => {
  const bare = composePage(throughWriter(pageWith({})), L);
  for (const [field, empty] of [["label", ""], ["bp", {}], ["bind", {}]] as const) {
    const through = composePage(throughWriter(pageWith({ [field]: empty })), L);
    assertEquals(through, bare, `${field}: an empty value changed the bytes`);
  }
});

Deno.test("census: the editor flags are carried by the writer and never reach the page", () => {
  const html = composePage(pageWith({}), L);
  const locked = throughWriter(pageWith({ locked: true }));
  assertEquals(locked.slots.main?.[0]?.locked, true, "locked did not survive the rebuild");
  assertEquals(composePage(locked, L), html, "locked is editor state: it must not change a byte");
  const hidden = throughWriter(pageWith({ hidden: true }));
  assertEquals(hidden.slots.main?.[0]?.hidden, true, "hidden did not survive the rebuild");
  assertEquals(extractPage(composePage(hidden, L), L).slots.main?.length ?? 0, 0, "a hidden section renders nothing");
});

Deno.test("census: the copy is closed - a key no declaration owns never reaches the model", () => {
  const base: Record<string, unknown> = { ...(pageWith({}).slots.main?.[0] ?? {}) };
  base.editorNote = "not a field";
  const out = rebuildSection(base as unknown as SectionInstance, { variant: "atelier", id: "hero-1", draft: {}, defaults: {} });
  assert(!("editorNote" in out), "an undeclared key was carried");
});

Deno.test("census: the guard throws when a carried field vanishes", () => {
  const section = pageWith({ pos: { x: 12, y: 34 } }).slots.main?.[0];
  assert(section, "the fixture page has a section");
  const error = assertThrows(() => assertSectionCarried(section, {}), SectionFieldLostError);
  assertMatch(error.message, /dropped "pos"/);
});

// ---------- the marker reader: by name, in any order ----------
// Emit order and read order are not coupled. A fixed-order regex used to read
// the marker, so adding an attribute meant editing both ends in step, and an
// attribute the engine did not know — or a corrupt one — cost the whole section.

/** One hero carrying label, size, pos, style and grid on its marker. */
const carriedHtml = composePage(
  pageWith({ label: "Census label", size: { w: 640 }, pos: { x: 12, y: 34 }, style: { pad: 24 }, grid: { c: 1, span: 6 } }),
  L,
);

const markerHead = (html: string): string => html.match(/<!--nn-section:[^>]*-->/)?.[0] ?? "";

/** The same page with its first marker head rewritten. */
function withHead(html: string, rewrite: (head: string) => string): string {
  const head = markerHead(html);
  assert(head, "the page carries a section marker");
  return html.replace(head, () => rewrite(head));
}

Deno.test("marker reader: attributes are read by name, whatever order they come in", () => {
  const head = markerHead(carriedHtml);
  const inOrder = [...head.matchAll(/ [a-z]+="[^"]*"/g)].map((a) => a[0]);
  assert(inOrder.length >= 4, "the fixture marker carries several attributes");
  const lead = head.slice(0, head.indexOf(inOrder[0] ?? ""));
  const shuffled = withHead(carriedHtml, () => lead + inOrder.reverse().join("") + "-->");
  assertNotEquals(shuffled, carriedHtml, "the attributes were actually reordered");
  assertEquals(extractPage(shuffled, L), extractPage(carriedHtml, L));
});

Deno.test("marker reader: an attribute this engine does not know costs nothing", () => {
  const extended = withHead(carriedHtml, (head) => head.replace(/-->$/, ' future="1"-->'));
  const sections = extractPage(extended, L).slots.main ?? [];
  assertEquals(sections.length, 1, "the section must survive an attribute it does not know");
  assertEquals(sections[0]?.pos, { x: 12, y: 34 });
});

Deno.test("marker reader: a corrupt attribute costs that attribute, never the section", () => {
  const repeated = withHead(carriedHtml, (head) => head.replace(/-->$/, ' pos="x"-->'));
  const sections = extractPage(repeated, L).slots.main ?? [];
  assertEquals(sections.length, 1, "a repeated attribute must not cost the section");
  assertEquals(sections[0]?.pos, undefined, "a repeated attribute is dropped, never guessed at");
  assertEquals(sections[0]?.style, { pad: 24 }, "every other attribute is untouched");
  const malformed = withHead(carriedHtml, (head) => head.replace(' w="640"', ' w="six"'));
  const [section] = extractPage(malformed, L).slots.main ?? [];
  assertEquals(section?.size, undefined, "a size that is not a whole number is dropped");
  assertEquals(section?.label, "Census label", "the rest of the section is intact");
});
