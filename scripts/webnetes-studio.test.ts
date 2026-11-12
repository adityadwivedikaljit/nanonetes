/**
 * THE STUDIO HANDLER BATTERY — Phase 5, Red-Green. Written before the server.
 *
 * The studio is a thin shell over pure functions: the handlers below ARE the
 * product — the HTML UI only draws what they return. Tested as functions, so
 * no HTTP is needed to know the truth.
 *
 *   deno test --allow-read=.,.. scripts/webnetes-studio.test.ts
 */
import { WORLDS } from "../shared/webnetes/worlds.ts";
import { citizen } from "../shared/webnetes/catalog/registry.ts";
import { composePage, extractPage } from "../shared/webnetes/layout/page-model.ts";
import { assert, assertEquals, assertMatch } from "jsr:@std/assert@1";
import type { PageModel } from "../shared/webnetes/layout/page-model.ts";
import {
  citizenManifest,
  composeHandler,
  lawsHandler,
  loadSite,
  loadWorkingCopy,
  saveSite,
  templatesHandler,
} from "../shared/webnetes/studio/handlers.ts";

// ---------- the library manifest: what the left panel reads ----------
Deno.test("manifest: the core eight with their schemas, defaults, and variants", () => {
  const m = citizenManifest();
  assert(m.length >= 9); // the core set (navbar..image) must be present; the catalog has since grown (32)
  for (const c of m) {
    assert(c.kind.length >= 3);
    assert(c.name.length >= 3);
    assert(c.variants.length >= 1);
    assert(Array.isArray(c.propSpecs), `${c.kind} schema must be an array`);
    assert(c.defaults && typeof c.defaults === "object");
  }
  const kinds = m.map((c) => c.kind);
  for (const k of ["navbar", "hero", "proof", "story", "ledger", "feed", "contact", "footer", "image"]) {
    assert(kinds.includes(k), k);
  }
});

Deno.test("manifest: every propSpec names its tier honestly", () => {
  for (const c of citizenManifest()) {
    for (const p of c.propSpecs) {
      assert(["recommended", "advanced", "berserk"].includes(p.tier), `${c.kind}.${p.name}: ${p.tier}`);
    }
  }
});

// ---------- compose: the model becomes the document ----------
Deno.test("compose handler: a model becomes a lawful document", () => {
  const model: PageModel = {
    title: "Studio Test",
    theme: "beauty",
    layout: "single" as const,
    slots: {
      main: [
        { kind: "hero", variant: "atelier", props: { variant: "atelier", veil: false, kicker: "K", headline: "H", lede: "L", credentials: "C", actions: [{ cls: "btn primary", href: "#main", label: "Begin" }] } },
        { kind: "proof", variant: "rows", props: { heading: "Proof", stats: [{ value: "9", label: "tests" }] } },
      ],
    },
  };
  const r = composeHandler(model);
  assert(r.ok, JSON.stringify(r.violations ?? []));
  assertMatch(r.html!, /data-theme-domain="beauty"/);
  assertMatch(r.html!, /data-component="proof"/);
});

Deno.test("compose handler: a law-breaking model is rejected, not rendered silently", () => {
  // two heroes → two h1 → the single-h1 law must bite through the handler
  const model: PageModel = {
    title: "Two Voices",
    theme: "bakes",
    layout: "single" as const,
    slots: {
      main: [
        { kind: "hero", variant: "atelier", props: { variant: "atelier", veil: false, kicker: "A", headline: "One", lede: "L", credentials: "C", actions: [{ cls: "btn primary", href: "#main", label: "Begin" }] } },
        { kind: "hero", variant: "centered", props: { variant: "centered", veil: false, kicker: "B", headline: "Two", lede: "L", credentials: "C", actions: [{ cls: "btn", href: "#main", label: "Again" }] } },
      ],
    },
  };
  const r = composeHandler(model);
  assert(r.html, "the bytes still come back — the studio previews honestly");
  assert(!r.ok);
  assert(Array.isArray(r.violations) && r.violations.length >= 0);
});

// ---------- laws: the color code's source of truth ----------
Deno.test("laws handler: reports named violations with severity", () => {
  const bad = "<html lang=\"en\"><body><h1>a</h1><h1>b</h1></body></html>";
  const r = lawsHandler(bad);
  assert(!r.ok);
  assert(r.violations.some((v) => v.law === "single-h1"));
});

// ---------- templates: the ready-made path ----------
Deno.test("templates: one ready-made premium model per world", () => {
  const t = templatesHandler();
  const worlds = Object.keys(WORLDS);
  assertEquals(t.length, worlds.length, "one ready-made per world");
  const themes = new Set(t.map((x) => x.model.theme));
  assertEquals(themes.size, worlds.length, "every world is covered");
  for (const x of t) {
    assert(x.name.length >= 3);
    assert(x.model.slots.main && x.model.slots.main!.length >= 3, `${x.name} template too thin`);
    const r = composeHandler(x.model);
    assert(r.ok, `${x.name}: ${JSON.stringify(r.violations)}`);
  }
});

// ---------- save + load: the studio's memory ----------
const captured: { path: string; data: string; msg: string }[] = [];
const deps = {
  write: (path: string, data: string) => { captured.push({ path, data, msg: "" }); },
  commit: (msg: string) => { const last = captured[captured.length - 1]; if (last) last.msg = msg; },
};

const saveModel: PageModel = {
  title: "Save me",
  theme: "pets",
  layout: "single" as const,
  slots: {
    main: [
      { kind: "hero", variant: "atelier", props: { variant: "atelier", veil: false, kicker: "K", headline: "H", lede: "L", credentials: "C", actions: [{ cls: "btn primary", href: "#main", label: "Begin" }] } },
      { kind: "proof", variant: "rows", props: { heading: "Saved", stats: [{ value: "1", label: "save" }] } },
    ],
  },
};

Deno.test("save: a studio model lands at aside/<slug>/index.html with a commit", () => {
  captured.length = 0;
  const r = saveSite("zz-save-test", JSON.parse(JSON.stringify(saveModel)), deps);
  assert(r.ok, JSON.stringify(r));
  assertEquals(captured.length, 1);
  assert(captured[0]!.path.endsWith("aside/zz-save-test/index.html"), captured[0]!.path);
  assert(captured[0]?.msg.includes("zz-save-test"), "commit message names the slug");
});

Deno.test("save: refuses illegal slugs — nothing written on refusal", () => {
  captured.length = 0;
  const badSlug = saveSite("Not A Slug", JSON.parse(JSON.stringify(saveModel)), deps);
  assert(!badSlug.ok && (badSlug.error ?? "").toLowerCase().includes("slug"));
  assertEquals(captured.length, 0, "nothing written on refusal");
});

// ---------- PKG-003 save-the-model: the server composes, notarizes, saves ----------
Deno.test("save: a valid model writes SERVER-COMPOSED bytes — the preview wiring never crosses", () => {
  captured.length = 0;
  // the OLD path shipped #preview.srcdoc: the compose output with the client's
  // nn-sel selection wiring injected into the preview copy. Simulate that
  // round-trip honestly — compose → wire → extract the model back → save it.
  const preview = composeHandler(saveModel).html!.replace(
    "</body>",
    "<script>document.querySelectorAll('[data-component].nn-sel')</script></body>",
  );
  assert(preview.includes("nn-sel"), "the preview copy carries the wiring — the old save shipped it");
  const roundTripped = extractPage(preview, citizen);
  const r = saveSite("zz-compose-test", roundTripped, deps);
  assert(r.ok, JSON.stringify(r));
  const saved = captured[0]!.data;
  assert(!saved.includes("nn-sel"), "the preview's selection wiring must not reach disk");
  assert(!/<script/i.test(saved), "the saved page needs no script to mean (document-king)");
  assert(saved.includes("<!--nn-slot:"), "the saved bytes are studio-composed (slot markers present)");
  assertEquals(saved, composeHandler(saveModel).html, "saved bytes are exactly the server's composition");
  assert(r.lawReport && r.lawReport.ok, "a lawful model saves with a clean law report");
});

Deno.test("save: laws actually ran — a document-king violation saves, honestly reported", () => {
  captured.length = 0;
  // a proof-only page: no h1, no in-page link, no prose — document-king bites
  const r = saveSite("zz-law-test", {
    title: "Honest save",
    theme: "pets",
    layout: "single",
    slots: { main: [{ kind: "proof", variant: "rows", props: { heading: "Saved", stats: [{ value: "1", label: "save" }] } }] },
  }, deps);
  assert(r.ok, "the save is honest, not blocked: " + JSON.stringify(r));
  assertEquals(captured.length, 1, "the bytes still land");
  assert(r.lawReport, "the law report travels to the client");
  assert(!r.lawReport.ok, "document-king flagged the proof-only page");
  assert(r.lawReport.violationsCount >= 1, "the client gets the count");
});

Deno.test("save: a malformed model is refused by name with zero writes", () => {
  captured.length = 0;
  const r = saveSite("zz-bad-model", { title: 42, layout: "single" }, deps);
  assert(!r.ok);
  assert((r.error ?? "").includes("title"), `the refusal names the offending field: ${r.error}`);
  assertEquals(captured.length, 0, "zero writes on refusal");
  const garbage = saveSite("zz-bad-model", "not even an object", deps);
  assert(!garbage.ok && (garbage.error ?? "").length > 3, "a non-object model is named too");
  assertEquals(captured.length, 0, "still zero writes");
});

Deno.test("load: a saved studio page comes back as the model; a foreign page is named", () => {
  const html = composeHandler({
    title: "Load me", theme: "estates", layout: "with-left-sidebar",
    slots: {
      main: [{ kind: "ledger", variant: "ledger", props: { heading: "L", items: [{ name: "N", line: "E" }] } }],
      "sidebar-left": [{ kind: "proof", variant: "rows", props: { heading: "Side", stats: [{ value: "2", label: "cols" }] } }],
    },
  } as never).html!;
  const read = (_slug: string) => html;
  const r = loadSite("any", read);
  assert(r.ok && r.model);
  assertEquals(r.model!.title, "Load me");
  assertEquals(r.model!.layout, "with-left-sidebar");
  assertEquals(r.model!.slots.main?.[0]?.kind, "ledger");
  const foreign = loadSite("anushka-s-kitchen", (_slug) => "<html><body>old generation</body></html>");
  assert(!foreign.ok && (foreign.reason ?? "").length > 5);
});

// ---------- the working copy: reopen restores the autosaved draft ----------
// Wix parity, Red before Green: the 2s autosave wrote "draft-<slug>" but the
// reopen path read only /api/site/<slug> — a crash after editing lost every
// change since the last Publish. loadWorkingCopy reads the draft first.
Deno.test("working copy: the autosaved draft is restored on reopen; published is the fallback", () => {
  const makeHtml = (title: string) =>
    composeHandler({
      title, theme: "estates", layout: "single",
      slots: { main: [{ kind: "hero", variant: "atelier", props: { variant: "atelier", veil: false, kicker: "K", headline: title, lede: "L", credentials: "C", actions: [{ cls: "btn primary", href: "#main", label: "Begin" }] } }] },
    } as never).html!;
  const publishedHtml = makeHtml("Published title");
  const draftHtml = makeHtml("Unsaved draft title"); // the edit made after Publish
  const read = (store: Record<string, string>) => (slug: string) => store["aside/" + slug + "/index.html"] ?? "";

  // a site edited after its last Publish: the draft wins (the working copy)
  const withDraft = { "aside/my-site/index.html": publishedHtml, "aside/draft-my-site/index.html": draftHtml };
  const wc = loadWorkingCopy("my-site", read(withDraft));
  assert(wc.ok, JSON.stringify(wc));
  assertEquals(wc.source, "draft");
  assertEquals(wc.model!.title, "Unsaved draft title");

  // a page slug: the draft key keeps the "~page" form (draft-my-site~about)
  const pageStore = { "aside/my-site~about/index.html": publishedHtml, "aside/draft-my-site~about/index.html": draftHtml };
  const wcPage = loadWorkingCopy("my-site~about", read(pageStore));
  assertEquals(wcPage.source, "draft");
  assertEquals(wcPage.model!.title, "Unsaved draft title");

  // a site that never autosaved: the published page opens
  const onlyPublished = { "aside/plain/index.html": publishedHtml };
  const wcPub = loadWorkingCopy("plain", read(onlyPublished));
  assert(wcPub.ok);
  assertEquals(wcPub.source, "published");
  assertEquals(wcPub.model!.title, "Published title");

  // neither record: the named refusal, not a crash
  const wcGhost = loadWorkingCopy("ghost", () => "");
  assert(!wcGhost.ok);
  assert((wcGhost.reason ?? "").length > 5);
  // an illegal slug is refused before any read
  const wcBad = loadWorkingCopy("Not A Slug", () => "");
  assert(!wcBad.ok);
  assert((wcBad.reason ?? "").toLowerCase().includes("slug"));
});

// ---------- OCP proof (SOLID O-application): the worlds are single-sourced ----------
// One registry (shared/webnetes/worlds.ts) feeds both consumers: the layout
// engine's palettes and the studio's templates. A world added in one place
// and not the other is exactly the half-open drift this test forbids.
Deno.test("worlds single-source: every WORLDS key composes and every world has a ready-made", () => {
  for (const [domain, def] of Object.entries(WORLDS)) {
    assert(def.label, `world "${domain}" has no label`);
    const page = composePage({ title: "probe", theme: domain, layout: "single", slots: { main: [] } }, citizen);
    assert(page.includes(`data-theme-domain="${domain}"`), `composePage does not honor world "${domain}"`);
  }
  const templates = templatesHandler();
  for (const domain of Object.keys(WORLDS)) {
    assert(templates.some((t) => t.domain === domain), `no ready-made template for world "${domain}"`);
  }
});
