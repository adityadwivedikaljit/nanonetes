#!/usr/bin/env -S deno run --allow-net=127.0.0.1:8772 --allow-read=.,..
/**
 * THE STUDIO SERVER — a thin shell over the pure handlers. No logic lives
 * here; it only carries bytes between the browser and the functions the
 * batteries gate.
 *
 *   deno task studio        → http://127.0.0.1:8772
 */
import { citizenManifest, composeHandler, lawsHandler, templatesHandler } from "../shared/webnetes/studio/handlers.ts";
import type { PageModel } from "../shared/webnetes/layout/page-model.ts";

const STUDIO_HTML = new URL("../public/studio/index.html", import.meta.url).pathname;

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

Deno.serve({ port: 8772, hostname: "127.0.0.1" }, async (req) => {
  const url = new URL(req.url);
  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    return new Response(Deno.readTextFileSync(STUDIO_HTML), { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  if (req.method === "GET" && url.pathname === "/api/citizens") return json(citizenManifest());
  if (req.method === "GET" && url.pathname === "/api/templates") return json(templatesHandler());
  if (req.method === "POST" && url.pathname === "/api/compose") {
    const model = await req.json() as PageModel;
    const r = composeHandler(model);
    return json(r);
  }
  if (req.method === "POST" && url.pathname === "/api/laws") {
    const { html } = await req.json() as { html: string };
    return json(lawsHandler(html));
  }
  return json({ error: "not found" }, 404);
});
