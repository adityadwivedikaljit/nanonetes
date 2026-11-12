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
  addSitePage,
  citizenManifest,
  composeHandler,
  lawsHandler,
  loadSite,
  loadWorkingCopy,
  publishSite,
  readSiteCustom,
  readSitePages,
  removeSitePage,
  saveSite,
  saveSiteCustom,
  templatesHandler,
} from "../shared/webnetes/studio/handlers.ts";
import type { SiteCustomCode } from "../shared/webnetes/layout/page-model.ts";
import {
  addPage,
  applySiteMenu,
  MAX_STATIC_PAGES,
  MAX_TOTAL_PAGES,
  menuLinksFor,
  parsePageRegistry,
} from "../shared/webnetes/studio/pages.ts";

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

// ---------- the page registry: the site's page list, server-held ----------
// Parity gap "Pages — page registry and publish scope": the list lived only
// in localStorage, a page added in one browser was invisible in another, and
// Publish wrote one page. Wix: "New pages are automatically displayed on the
// site's main menu"; "up to 298 pages, including 100 static pages"; Publish
// "make[s] your changes live" site-wide.
//   https://support.wix.com/en/article/studio-editor-adding-and-managing-pages
//   https://support.wix.com/en/article/studio-editor-saving-previewing-and-
//   publishing-your-site

const pageModel = (): PageModel => ({
  title: "Registry page",
  theme: "estates",
  layout: "single",
  slots: {
    header: [{
      kind: "navbar",
      variant: "site",
      props: {
        brandHref: "#top", mark: "RG", name: "Registry Co", craftUpper: "TEST",
        navLabel: "Site", links: [{ label: "Work", href: "#main" }],
      },
    }],
    main: [{
      kind: "hero", variant: "atelier",
      props: { variant: "atelier", veil: false, kicker: "K", headline: "H", lede: "L", credentials: "C", actions: [{ cls: "btn primary", href: "#main", label: "Begin" }] },
    }],
  },
});

/** an in-memory disk: deps.write lands in `files`; readRaw reads them back */
const memStore = () => {
  const files: Record<string, string> = {};
  const commits: string[] = [];
  const deps = {
    write: (path: string, data: string) => { files[path] = data; },
    commit: (msg: string) => { commits.push(msg); },
  };
  const readRaw = (path: string) => files[path] ?? "";
  const readSlug = (slug: string) => files["aside/" + slug + "/index.html"] ?? "";
  return { files, commits, deps, readRaw, readSlug };
};

Deno.test("page registry: names are normalized; home is reserved; duplicates refused", () => {
  assertEquals(addPage([], "About Us"), { ok: true, pages: ["about-us"], slug: "about-us" });
  const dup = addPage(["about-us"], "about us");
  assert(!dup.ok && dup.error.includes("already exists"), JSON.stringify(dup));
  const home = addPage([], "home");
  assert(!home.ok && home.error.includes("home"), JSON.stringify(home));
  const empty = addPage([], "   ");
  assert(!empty.ok);
});

Deno.test("page registry: the Wix ceilings are enforced (298 total / 100 static)", () => {
  assertEquals(MAX_TOTAL_PAGES, 298);
  assertEquals(MAX_STATIC_PAGES, 100);
  const ninetyNine = Array.from({ length: MAX_STATIC_PAGES - 1 }, (_, i) => "p" + i);
  const last = addPage(ninetyNine, "page-100");
  assert(last.ok, "the 100th static page is allowed");
  const over = addPage(last.pages, "page-101");
  assert(!over.ok && over.error.includes("298") && over.error.includes("100"), JSON.stringify(over));
});

Deno.test("page registry: stored shapes parse; a malformed record never hides pages", () => {
  assertEquals(parsePageRegistry('{"site":"s","pages":["about","contact"],"savedAt":1}'), ["about", "contact"]);
  assertEquals(parsePageRegistry('["about","about","Bad Name"]'), ["about"]);
  assertEquals(parsePageRegistry("not json"), []);
  assertEquals(parsePageRegistry(null), []);
});

Deno.test("page registry: addSitePage persists aside/<site>/pages.json and it is readable cross-request", () => {
  const mem = memStore();
  const added = addSitePage("zz-pages-site", "About Us", mem.deps, mem.readRaw);
  assert(added.ok, JSON.stringify(added));
  assert(added.ok && added.slug === "zz-pages-site~about-us");
  assert(mem.files["aside/zz-pages-site/pages.json"] !== undefined, "the registry is server state, not localStorage");
  assertEquals(readSitePages("zz-pages-site", mem.readRaw), ["about-us"]);
  assert(mem.commits.some((m) => m.includes("about-us")), "the add is committed");
  // a second request sees the same list (the cross-browser guarantee)
  assertEquals(readSitePages("zz-pages-site", mem.readRaw), ["about-us"]);
  // duplicate is refused by name, zero writes
  const before = mem.files["aside/zz-pages-site/pages.json"];
  const dup = addSitePage("zz-pages-site", "about-us", mem.deps, mem.readRaw);
  assert(!dup.ok);
  assertEquals(mem.files["aside/zz-pages-site/pages.json"], before);
  // remove
  const removed = removeSitePage("zz-pages-site", "about-us", mem.deps, mem.readRaw);
  assert(removed.ok);
  assertEquals(readSitePages("zz-pages-site", mem.readRaw), []);
});

Deno.test("site menu: registered pages are appended to the navbar, idempotently, without mutating the model", () => {
  const base = pageModel();
  const withMenu = applySiteMenu(base, ["about", "contact-us"]);
  const nav = withMenu.slots.header!.find((s) => s.kind === "navbar")!;
  const links = nav.props["links"] as Array<{ label: string; href: string }>;
  assertEquals(links.filter((l) => l.href.startsWith("/")).map((l) => l.href), ["/about", "/contact-us"]);
  // the authored section link survives
  assert(links.some((l) => l.href === "#main"));
  // the input model was not mutated
  const inputLinks = base.slots.header![0]!.props["links"] as unknown[];
  assertEquals(inputLinks.length, 1);
  // re-applying is a no-op (no duplicate links)
  const twice = applySiteMenu(withMenu, ["about", "contact-us"]);
  const twiceLinks = twice.slots.header!.find((s) => s.kind === "navbar")!.props["links"] as unknown[];
  assertEquals(twiceLinks.length, links.length);
  assertEquals(menuLinksFor(["about-us"]), [{ label: "About Us", href: "/about-us" }]);
});

Deno.test("site publish: every registered page is written, each carrying the site menu", () => {
  const mem = memStore();
  const home = pageModel();
  // the about page was saved before the registry existed (no page link yet)
  const about = pageModel();
  about.title = "About";
  const homeSave = saveSite("zz-site", home, mem.deps);
  const aboutSave = saveSite("zz-site~about", about, mem.deps);
  assert(homeSave.ok && aboutSave.ok, JSON.stringify([homeSave, aboutSave]));
  const added = addSitePage("zz-site", "about", mem.deps, mem.readRaw);
  assert(added.ok);

  // publish with the home page open; the server-side registry drives the rest
  const result = publishSite("zz-site", "zz-site", home, readSitePages("zz-site", mem.readRaw), mem.readSlug, mem.deps);
  assert(result.ok, JSON.stringify(result));
  assertEquals(result.published.sort(), ["zz-site", "zz-site~about"]);
  assertEquals(result.skipped, []);

  // both saved pages now carry the documented automatic menu entry
  for (const slug of ["zz-site", "zz-site~about"]) {
    const html = mem.readSlug(slug);
    assert(html.includes('href="/about"'), `${slug} menu is missing the registered page`);
    assert(html.includes("<!--nn-slot:"), `${slug} is studio-composed`);
  }
  // the home page's model, recomposed, carries the menu link
  const extracted = extractPage(mem.readSlug("zz-site"), citizen);
  const nav = extracted.slots.header!.find((s) => s.kind === "navbar")!;
  const links = nav.props["links"] as Array<{ href: string }>;
  assert(links.some((l) => l.href === "/about"));
});

Deno.test("site publish: a page of another site is refused; a page with no saved model is named", () => {
  const mem = memStore();
  const bad = publishSite("zz-site", "other-site~about", pageModel(), [], mem.readSlug, mem.deps);
  assert(!bad.ok && (bad.error ?? "").includes("not a page"), JSON.stringify(bad));

  const home = saveSite("zz-two", pageModel(), mem.deps);
  assert(home.ok);
  // "ghost" is registered but has never been saved — it is skipped, not invented
  const added = addSitePage("zz-two", "ghost", mem.deps, mem.readRaw);
  assert(added.ok);
  const result = publishSite("zz-two", "zz-two", pageModel(), ["ghost"], mem.readSlug, mem.deps);
  assert(result.ok, JSON.stringify(result));
  assertEquals(result.published, ["zz-two"]);
  assertEquals(result.skipped, ["zz-two~ghost"]);
  assert(!mem.files["aside/zz-two~ghost/index.html"], "a skipped page is never faked");
});

Deno.test("site custom: Publish applies All pages everywhere and specific pages only where chosen", () => {
  const mem = memStore();
  const siteCustom: SiteCustomCode[] = [
    { name: "Site tag", code: '<meta name="site-tag" content="yes">', placement: "head", category: "analytic", scope: "all-pages", load: "each-page-view" },
    { name: "About only", code: '<meta name="about-only" content="1">', placement: "body-end", category: "functional", scope: "specific-pages", pages: ["about"] },
  ];
  const registered = saveSiteCustom("zz-custom", siteCustom, mem.deps);
  assert(registered.ok, JSON.stringify(registered));
  assert(saveSite("zz-custom", pageModel(), mem.deps).ok);
  assert(saveSite("zz-custom~about", pageModel(), mem.deps).ok);
  assert(saveSite("zz-custom~contact", pageModel(), mem.deps).ok);
  assert(addSitePage("zz-custom", "about", mem.deps, mem.readRaw).ok);
  assert(addSitePage("zz-custom", "contact", mem.deps, mem.readRaw).ok);

  const pages = readSitePages("zz-custom", mem.readRaw);
  const custom = readSiteCustom("zz-custom", mem.readRaw);
  assertEquals(custom, siteCustom, "the registry is the source the publish reads");

  const result = publishSite("zz-custom", "zz-custom", pageModel(), pages, mem.readSlug, mem.deps, custom);
  assert(result.ok, JSON.stringify(result));

  const home = mem.readSlug("zz-custom");
  const about = mem.readSlug("zz-custom~about");
  const contact = mem.readSlug("zz-custom~contact");
  for (const [slug, html] of [["home", home], ["about", about], ["contact", contact]] as const) {
    assert(html.includes('name="site-tag"'), `${slug} carries the All pages snippet`);
  }
  assert(!home.includes("about-only"), "home is not in the specific-pages list");
  assert(!contact.includes("about-only"), "contact is not in the specific-pages list");
  assert(about.includes("about-only"), "about carries its specific-pages snippet");

  // The page model is still a page model: a reopened page does not absorb the
  // site's code, so the next publish cannot duplicate it.
  const back = extractPage(about, citizen);
  assertEquals(back.custom, undefined, "site code never lands in the page model");
  const again = publishSite("zz-custom", "zz-custom~about", back, pages, mem.readSlug, mem.deps, custom);
  assert(again.ok, JSON.stringify(again));
  const republished = mem.readSlug("zz-custom~about");
  assertEquals((republished.match(/name="about-only"/g) ?? []).length, 1, "republish is idempotent — one copy, not two");
  assertEquals((republished.match(/name="site-tag"/g) ?? []).length, 1, "the All pages snippet appears exactly once");
});
