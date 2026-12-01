import { assert, assertEquals, assertMatch, assertThrows } from "jsr:@std/assert@1";
import { citizen } from "../shared/webnetes/catalog/registry.ts";
import { canonDocument } from "../shared/webnetes/canon-document.ts";
import { canonAssets, canonSections, checkStudioStorage, StudioSizeError } from "../shared/webnetes/canon-instance.ts";
import { composePage, extractPage, type PageModel } from "../shared/webnetes/layout/page-model.ts";
import { composeHandler, loadSite, publishSite, saveSite } from "../shared/webnetes/studio/handlers.ts";
import { unesc } from "../shared/webnetes/catalog/spine.ts";
import worker from "../workers/edge/worker.ts";

const instance = {
  id: "a/b", name: 'Counter "<&>', html: '<button class="c-root">Edited &amp; ready</button>',
  css: '.c-root{color:var(--c-ink)}', js: 'function mountComponent(el){el.dataset.caption="</script> &quot; $&"}',
  tokens: { "--c-ink": "#432abc" }, meta: { license: "example", revision: 2 },
};
const section = { id: "canon-1", kind: "canon", variant: "component", props: { instance } };
const model: PageModel = { title: "Example", layout: "single", slots: { main: [section] } };

Deno.test("Canon source round trips through HTML, file save/load and multi-page publish without a registry", () => {
  const html = composePage(model, citizen);
  const match = /<iframe data-canon-frame sandbox="allow-scripts"[^>]* srcdoc="([^"]+)"/.exec(html);
  assert(match);
  assertEquals(unesc(match[1]!), canonDocument(instance));
  assert(!html.includes("allow-same-origin") && !html.includes("/studio/js/") && !html.includes('<button class="c-root">'));
  assertEquals(extractPage(html, citizen).slots.main?.[0]?.props, { instance });
  assertEquals(composePage(extractPage(html, citizen), citizen), html);
  const files = new Map<string, string>();
  const deps = { write: (key: string, val: string) => void files.set(key, val), commit: () => {} };
  const read = (slug: string) => files.get(`aside/${slug}/index.html`) ?? "";
  assert(saveSite("sample", model, deps).ok);
  assertEquals(loadSite("sample", read).model?.slots.main?.[0]?.props, { instance });
  assert(publishSite("sample", "sample~about", model, ["about"], read, deps).ok);
  for (const slug of ["sample", "sample~about"]) assertEquals(loadSite(slug, read).model?.slots.main?.[0]?.props.instance, instance);
});

Deno.test("Canon sizing host is included once, only when a frame is rendered", () => {
  const page = (main: NonNullable<typeof model.slots.main>) => composePage({ ...model, slots: { main } }, citizen);
  assertEquals(page([section, section]).match(/<script data-canon-sizing>/g)?.length, 1);
  assert(!page([{ ...section, hidden: true }]).includes("data-canon-sizing"));
  assert(!page([]).includes("data-canon-frame"));
});

Deno.test("Canon validation rejects malformed editable payloads before save or compose", () => {
  for (const [patch, field] of [[{ css: null }, "css"], [{ js: {} }, "js"], [{ name: "" }, "name"], [{ tokens: { bad: 42 } }, "tokens"]] as const) {
    const bad = { ...model, slots: { main: [{ ...section, props: { instance: { ...instance, ...patch } } }] } };
    const result = composeHandler(bad);
    assert(!result.ok && !result.html);
    assert(result.error?.includes(`slots.main[0].props.instance.${field}`));
    assert(!saveSite("sample", bad, { write: () => { throw Error("unexpected write"); }, commit: () => {} }).ok);
  }
  assertMatch(composeHandler({ ...model, slots: { main: [{ ...section, variant: "invalid" }] } }).error ?? "", /variant/);
});

Deno.test("large editable source fits file/KV budgets, measured in UTF-8 with existing limits for other data", () => {
  const large = { ...section, props: { instance: { ...instance, css: "a".repeat(7_788_325) } } };
  const m = { ...model, slots: { main: [large] } };
  checkStudioStorage(m, { model: m }, canonSections(m), 2_000_000, "page");
  const libs = [{ assets: [{ model: large }] }];
  checkStudioStorage(libs, { libraries: libs }, canonAssets(libs), 512_000, "library");
  const unrelated = { ...m, note: "é".repeat(1_000_010) };
  assertThrows(() => checkStudioStorage(unrelated, unrelated, canonSections(unrelated), 2_000_000, "page"), StudioSizeError, "non-Canon");
  const oversized = { ...m, slots: { main: [large, large, large] } };
  assertThrows(() => checkStudioStorage(oversized, { model: oversized }, canonSections(oversized), 2_000_000, "page"), StudioSizeError, "20000000");
  assertThrows(() => checkStudioStorage("é".repeat(300_000), {}, [], 512_000, "library"), StudioSizeError, "512000");
});

Deno.test("published tenant serves edited sandboxed Canon from its stored model without Studio assets", async () => {
  const response = await worker.fetch(new Request("https://canon-example.nanonetes.com/", { headers: { host: "canon-example.nanonetes.com" } }), {
    ASSETS: { fetch: () => Promise.resolve(new Response(null, { status: 404 })) },
    STUDIO_SITES: { get: key => Promise.resolve(key === "site:canon-example" ? JSON.stringify({ model }) : null), put: () => Promise.resolve() },
  });
  assertEquals(response.status, 200);
  const html = await response.text();
  assertEquals(unesc(/<iframe data-canon-frame[^>]+srcdoc="([^"]+)"/.exec(html)![1]!), canonDocument(instance));
});
