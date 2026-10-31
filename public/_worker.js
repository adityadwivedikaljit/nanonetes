/**
 * Nanonetes edge router.
 *
 * One Cloudflare Pages project serves the apex brand site and every
 * therapist subdomain. The worker reads the Host header and rewrites
 *  <sub>.nanonetes.com/*  ->  /therapists/<slug>/*
 * then hands the rewritten request to the platform's static asset
 * server (env.ASSETS), so all files stay CDN-cached and free.
 *
 * The slug is validated against the generated roster map before use,
 * which also makes path traversal impossible. The apex, www, and
 * non-zone hosts get the brand site; an unrecognised *.nanonetes.com
 * hostname gets the 404 page — never brand content.
 */
import { SITES, APEX } from "../roster/site-map.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = (request.headers.get("host") || "").toLowerCase().split(":")[0];

    const suffix = "." + APEX;
    const candidate = host.endsWith(suffix) ? host.slice(0, -suffix.length) : null;

    // The studio's boot APIs are prebuilt static JSON (deploy-time artifacts
    // from scripts/studio-boot-api.ts): the same bytes the local studio
    // server serves, CDN-cached, zero compute on the edge.
    if (url.pathname === "/api/citizens" || url.pathname === "/api/templates") {
      const file = "/assets/studio/" + url.pathname.slice(5) + ".json";
      return env.ASSETS.fetch(new Request(new URL(file, url.origin), request));
    }

    if (candidate === null || candidate === "" || candidate === "www") {
      return env.ASSETS.fetch(request);
    }

    // First-class platform hosts served by this same project (not therapist
    // sites): crm.nanonetes.com → /crm/. Only the page path is rewritten —
    // assets live at the project root and must pass through untouched
    // (rewriting /assets/* into /crm/assets/* 404s the whole page: A13 lesson).
    if (candidate === "crm") {
      if (url.pathname === "/" || url.pathname === "") {
        return env.ASSETS.fetch(new Request(new URL("/crm/", url.origin), request));
      }
      return env.ASSETS.fetch(request);
    }

    let slug = null;
    if (!candidate.includes(".") && SITES[candidate]) {
      slug = candidate;
    }

    if (!slug) {
      const notFound = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
      return new Response(notFound.body, { status: 404, headers: notFound.headers });
    }

    const rewritten = new URL(request.url);
    rewritten.pathname = "/therapists/" + SITES[slug] + (url.pathname === "/" ? "/" : url.pathname);
    const response = await env.ASSETS.fetch(new Request(rewritten, request));

    if (response.status !== 404) {
      return response;
    }
    // A missing subdomain asset should not reveal the brand site's
    // content — serve the brand 404 page with a 404 status.
    const notFound = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
    return new Response(notFound.body, { status: 404, headers: notFound.headers });
  },
};
