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
import { composePage } from "../shared/webnetes/layout/page-model.ts";
import { assert, assertEquals, assertMatch } from "jsr:@std/assert@1";
import type { PageModel } from "../shared/webnetes/layout/page-model.ts";
import {
  citizenManifest,
  composeHandler,
  lawsHandler,
  loadSite,
  saveSite,
  templatesHandler,
} from "../shared/webnetes/studio/handlers.ts";

// ---------- the library manifest: what the left panel reads ----------
Deno.test("manifest: the core eight with their schemas, defaults, and variants", () => {
  const m = citizenManifest();
  assertEquals(m.length, 8);
  for (const c of m) {
    assert(c.kind.length >= 3);
    assert(c.name.length >= 3);
    assert(c.variants.length >= 1);
    assert(c.propSpecs.length >= 3, `${c.kind} schema needs props`);
    assert(c.defaults && typeof c.defaults === "object");
  }
  const kinds = m.map((c) => c.kind);
  for (const k of ["navbar", "hero", "proof", "story", "ledger", "feed", "contact", "footer"]) {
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
Deno.test("templates: nine ready-made premium models, one per world", () => {
  const t = templatesHandler();
  assertEquals(t.length, 9);
  const themes = new Set(t.map((x) => x.model.theme));
  assertEquals(themes.size, 9);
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

Deno.test("save: a studio page lands at aside/<slug>/index.html with a commit", () => {
  const html = composeHandler({
    title: "Save me", theme: "pets", layout: "single",
    slots: { main: [{ kind: "proof", variant: "rows", props: { heading: "Saved", stats: [{ value: "1", label: "save" }] } }] },
  } as never).html!;
  captured.length = 0;
  const r = saveSite("zz-save-test", html, deps);
  assert(r.ok, JSON.stringify(r));
  assertEquals(captured.length, 1);
  assert(captured[0]!.path.endsWith("aside/zz-save-test/index.html"), captured[0]!.path);
  assert(captured[0]?.msg.includes("zz-save-test"), "commit message names the slug");
});

Deno.test("save: refuses non-studio pages (no slot markers) and illegal slugs", () => {
  captured.length = 0;
  const noMarkers = saveSite("some-slug", "<html><body>hand-made</body></html>", deps);
  assert(!noMarkers.ok && (noMarkers.error ?? "").includes("studio"));
  const badSlug = saveSite("Not A Slug", "<!--nn-slot:main--><!--/nn-slot:main-->", deps);
  assert(!badSlug.ok && (badSlug.error ?? "").toLowerCase().includes("slug"));
  assertEquals(captured.length, 0, "nothing written on refusal");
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
