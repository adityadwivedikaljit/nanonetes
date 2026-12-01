/**
 * THE CORPUS REPLAY — the byte law against pages that have lived on disk.
 *
 * The layout battery composes and extracts in the same breath, with the same
 * engine, so it can never meet a page written by an older version. This battery
 * reads every composed page tracked under aside/ and holds the engine to the two
 * guarantees that survive a version change:
 *
 *   1. stability — composePage(extractPage(html)) is a fixed point: a second
 *      round trip changes nothing. Information is never lost between passes.
 *   2. preservation — every section marker in the file is reproduced verbatim
 *      and in order. No section field is dropped on the way back through.
 *
 * Byte-for-byte equality with the stored file is a SAME-VERSION guarantee and is
 * deliberately not asserted: an engine that evolves (fluid type, head meta, a
 * markup detail) recomposes an old page with new bytes. Measured 2026-12-02,
 * before the writer's rebuild was changed: 53 composed pages, 1 byte-exact,
 * 52 stable with every one of their 477 markers reproduced. A republish is
 * therefore a migration to the current engine, never a no-op.
 *
 *   deno test --allow-read=.,.. scripts/webnetes-corpus.test.ts
 */
import { assert, assertEquals, assertNotEquals } from "jsr:@std/assert@1";
import { composePage, extractPage, type PageModel } from "../shared/webnetes/layout/page-model.ts";
import { citizen } from "../shared/webnetes/catalog/registry.ts";
import { rebuildSection } from "../shared/webnetes/studio/section-rebuild.ts";

const L = citizen;
const MARKER = /<!--nn-section:[^>]*-->/g;

async function htmlPages(dir: string, out: string[] = []): Promise<string[]> {
  for await (const entry of Deno.readDir(dir)) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory) await htmlPages(path, out);
    else if (entry.name.endsWith(".html")) out.push(path);
  }
  return out;
}

/** Every tracked composed page: the ones carrying section markers. */
async function corpus(): Promise<Array<[path: string, html: string]>> {
  const pages: Array<[string, string]> = [];
  for (const path of await htmlPages("aside")) {
    const html = await Deno.readTextFile(path);
    if (html.includes("<!--nn-section:")) pages.push([path, html]);
  }
  return pages;
}

const once = (html: string) => composePage(extractPage(html, L), L);
const markersOf = (html: string) => [...html.matchAll(MARKER)].map((m) => m[0]);

Deno.test("corpus replay: every composed page is a fixed point of compose∘extract", async () => {
  const pages = await corpus();
  assert(pages.length > 0, "the corpus is empty — no composed page was found under aside/");
  for (const [path, html] of pages) {
    const first = once(html);
    assertEquals(once(first), first, `${path}: a second round trip changed the page — information is lost between passes`);
  }
});

Deno.test("corpus replay: every section marker is reproduced verbatim, in order", async () => {
  for (const [path, html] of await corpus()) {
    assertEquals(markersOf(once(html)), markersOf(html), `${path}: a section marker was dropped or changed on the way back through`);
  }
});

// The Seventh Law: a gate that cannot be broken by a test is a mood. A writer
// that loses one carried field must turn the preservation gate red on a real
// page — the field is `pos`, which the corpus exercises on 27 markers.
Deno.test("corpus replay: the gate sees a dropped field (a writer that loses pos changes the markers)", async () => {
  const found = (await corpus()).find(([, html]) => html.includes(' pos="'));
  assert(found, "no composed page carries a pos marker — the corpus no longer exercises this field");
  const [path, html] = found;
  const model = extractPage(html, L);
  for (const sections of Object.values(model.slots)) {
    for (const section of sections ?? []) delete section.pos;
  }
  assertNotEquals(
    markersOf(composePage(model, L)).join("\n"),
    markersOf(html).join("\n"),
    `${path}: losing pos on every section changed nothing — this gate cannot see the field`,
  );
});

// The writer's rebuild on real content: every extracted section goes through
// rebuildSection with no draft, and the page must recompose to the same bytes
// as the plain round trip. This is the exact invariant the five strikes broke,
// measured against pages that already exist.
Deno.test("corpus replay: the writer's rebuild carries every field on every real page", async () => {
  for (const [path, html] of await corpus()) {
    const model = extractPage(html, L);
    const entries = Object.entries(model.slots).map(([slot, sections]) => [
      slot,
      (sections ?? []).map((s) =>
        rebuildSection(s, { variant: s.variant ?? (L(s.kind).variants[0] ?? ""), id: s.id ?? "", draft: {}, defaults: {} })
      ),
    ]);
    const slots = Object.fromEntries(entries) as PageModel["slots"];
    assertEquals(composePage({ ...model, slots }, L), once(html), `${path}: a section changed in the writer's rebuild`);
  }
});
