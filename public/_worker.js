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
    // ISSUE: the edge save — the studio's own sites in KV. The gate is the
    // owner's Firebase ID token, verified against Google's public certs:
    // signature, audience, issuer, freshness, AND the admin claim. Read is
    // public (the studio's own law: a site is read-only until it is built).
    const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*(~[a-z0-9]+(-[a-z0-9]+)*)?$/;
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
    const decSeg = (s) => JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - (s.length % 4)) % 4)));
    // Firebase publishes X.509 CERTIFICATES — Web Crypto imports the SPKI
    // inside them, never the whole cert. A minimal DER TLV reader: the SPKI
    // is the tbsCertificate child whose algorithm OID is rsaEncryption.
    const derTLV = (der, pos) => {
      const tag = der[pos];
      let len = der[pos + 1];
      let hdr = 2;
      if (len & 0x80) {
        const n = len & 0x7f;
        len = 0;
        for (let k = 0; k < n; k++) len = len * 256 + der[pos + 2 + k];
        hdr = 2 + n;
      }
      return { tag, start: pos, contentStart: pos + hdr, end: pos + hdr + len };
    };
    const certToSpki = (pem) => {
      const b64 = pem.split("\n").filter((l) => l && !l.includes("-----")).join("");
      const der = new Uint8Array(atob(b64).split("").map((ch) => ch.charCodeAt(0)));
      const root = derTLV(der, 0); // Certificate SEQUENCE
      const tbs = derTLV(der, root.contentStart); // tbsCertificate SEQUENCE
      let pos = tbs.contentStart;
      while (pos < tbs.end) {
        const t = derTLV(der, pos);
        if (t.tag === 0x30) {
          // a SEQUENCE child: the algorithm OID inside tells SPKI from the rest
          // (the alg SEQUENCE's content opens with the OID TLV: 06 09 2a 86 …)
          const alg = derTLV(der, t.contentStart);
          const o = alg.contentStart + 2;
          const isRsa = der.length - o > 8
            && der[o] === 0x2a && der[o + 1] === 0x86 && der[o + 2] === 0x48
            && der[o + 3] === 0x86 && der[o + 4] === 0xf7 && der[o + 5] === 0x0d
            && der[o + 6] === 0x01 && der[o + 7] === 0x01 && der[o + 8] === 0x01;
          if (isRsa) return der.buffer.slice(t.start, t.end);
        }
        pos = t.end;
      }
      throw new Error("no RSA SPKI in the cert");
    };
    const verifyAdmin = async () => {
      try {
        const auth = request.headers.get("authorization") || "";
        if (!auth.startsWith("Bearer ")) return null;
        const token = auth.slice(7);
        const parts = token.split(".");
        if (parts.length !== 3) return null;
        const header = decSeg(parts[0]);
        const claims = decSeg(parts[1]);
        if (claims.aud !== "nanonetes" || claims.iss !== "https://securetoken.google.com/nanonetes") return null;
        if ((claims.exp ?? 0) * 1000 < Date.now()) return null;
        if (claims.admin !== true) return null; // the studio is the owner's
        const certs = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com").then((r) => r.json());
        const pem = certs[header.kid];
        if (!pem) return null;
        const key = await crypto.subtle.importKey("spki", certToSpki(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
        const sig = Uint8Array.from(atob(parts[2].replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - (parts[2].length % 4)) % 4)), (ch) => ch.charCodeAt(0));
        const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, new TextEncoder().encode(parts[0] + "." + parts[1]));
        return ok ? claims : null;
      } catch {
        return null;
      }
    };
    if (url.pathname === "/api/save" && request.method === "POST") {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to save" }, 401);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
      const slug = String(body.slug ?? "");
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      const model = body.model;
      if (!model || typeof model !== "object" || !model.slots) return json({ ok: false, error: "the model carries no slots" }, 400);
      const bytes = JSON.stringify(model);
      if (bytes.length > 2_000_000) return json({ ok: false, error: "the model is over 2 MB" }, 413);
      await env.STUDIO_SITES.put("site:" + slug, JSON.stringify({ slug, model, savedAt: Date.now() }));
      // no lawReport here: the edge runs no law battery — the client says "saved · edge" honestly
      return json({ ok: true, slug });
    }
    if (url.pathname.startsWith("/api/site/") && request.method === "GET") {
      const slug = decodeURIComponent(url.pathname.slice("/api/site/".length));
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      const raw = await env.STUDIO_SITES.get("site:" + slug);
      if (!raw) return json({ ok: false, reason: `"${slug}" was not built by the studio — it opens read-only until it is` }, 404);
      return json({ ok: true, slug, model: JSON.parse(raw).model });
    }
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
