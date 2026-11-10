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
import { SITES, APEX } from "../../roster/site-map.js";
import { composePage } from "../../shared/webnetes/layout/page-model.ts";
import { citizen } from "../../shared/webnetes/catalog/registry.ts";

type Env = {
  ASSETS: { fetch: (r: Request) => Promise<Response> };
  STUDIO_SITES: { get: (k: string) => Promise<string | null>; put: (k: string, v: string) => Promise<void> };
  CF_GLOBAL_KEY?: string;
  CF_EMAIL?: string;
};

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    const host = ((request.headers.get("host") || "").toLowerCase().split(":")[0]) ?? "";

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
    const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
    const decSeg = (s: string) => JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - (s.length % 4)) % 4)));
    // Firebase publishes X.509 CERTIFICATES — Web Crypto imports the SPKI
    // inside them, never the whole cert. A minimal DER TLV reader: the SPKI
    // is the tbsCertificate child whose algorithm OID is rsaEncryption.
    const derTLV = (der: Uint8Array, pos: number) => {
      const tag = der[pos];
      let len = der[pos + 1] ?? 0;
      let hdr = 2;
      if (len & 0x80) {
        const n = len & 0x7f;
        len = 0;
        for (let k = 0; k < n; k++) len = len * 256 + (der[pos + 2 + k] ?? 0);
        hdr = 2 + n;
      }
      return { tag, start: pos, contentStart: pos + hdr, end: pos + hdr + len };
    };
    const certToSpki = (pem: string) => {
      const b64 = pem.split("\n").filter((l: string) => l && !l.includes("-----")).join("");
      const der = new Uint8Array(atob(b64).split("").map((ch: string) => ch.charCodeAt(0)));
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
        const header = decSeg(parts[0] ?? "");
        const claims = decSeg(parts[1] ?? "");
        if (claims.aud !== "nanonetes" || claims.iss !== "https://securetoken.google.com/nanonetes") return null;
        if ((claims.exp ?? 0) * 1000 < Date.now()) return null;
        if (claims.admin !== true) return null; // the studio is the owner's
        const certs = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com").then((r) => r.json());
        const pem = certs[header.kid];
        if (!pem) return null;
        const key = await crypto.subtle.importKey("spki", certToSpki(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
        const sigB64 = parts[2] ?? "";
        const sig = Uint8Array.from(atob(sigB64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - (sigB64.length % 4)) % 4)), (ch: string) => ch.charCodeAt(0));
        const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, new TextEncoder().encode((parts[0] ?? "") + "." + (parts[1] ?? "")));
        return ok ? claims : null;
      } catch {
        return null;
      }
    };
    // THE PUBLISHED SITE: a saved model, composed server-side, served to the
    // world. This is the other half of the edge save — a site the world can
    // finally see at its own URL.
    if (url.pathname.startsWith("/site/") && request.method === "GET") {
      const slug = decodeURIComponent(url.pathname.slice("/site/".length));
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      const raw = await env.STUDIO_SITES.get("site:" + slug);
      if (!raw) {
        const nf = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
        return new Response(nf.body, { status: 404, headers: nf.headers });
      }
      try {
        const stored = JSON.parse(raw);
        const html = composePage(stored.model, citizen);
        // G8: the client feedback widget rides the PUBLISHED page only (never
        // the studio preview) — the visitors post, the author reads in the panel
        const widget = `<script data-nn-feedback>(function(){
          var bar=document.createElement("div");
          bar.style.cssText="position:fixed;bottom:14px;right:14px;z-index:2147483000";
          var btn=document.createElement("button");
          btn.textContent="Leave feedback";
          btn.style.cssText="padding:9px 16px;border:0;border-radius:999px;background:#116dff;color:#fff;font:14px system-ui;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)";
          var form=document.createElement("div");
          form.style.cssText="display:none;position:fixed;bottom:60px;right:14px;z-index:2147483000;background:#fff;border-radius:10px;padding:14px;box-shadow:0 8px 30px rgba(0,0,0,.3);width:min(320px,90vw)";
          form.innerHTML='<textarea placeholder="Your feedback…" style="width:100%;box-sizing:border-box;height:80px;font:14px system-ui;border:1px solid #ddd;border-radius:6px;padding:8px"></textarea><button style="margin-top:8px;padding:8px 16px;border:0;border-radius:999px;background:#116dff;color:#fff;font:14px system-ui;cursor:pointer">Send</button><div class="nn-fb-done" style="display:none;color:#2ba45e;font:14px system-ui;padding:8px 0">Thank you — the author will see this.</div>';
          var ta=form.querySelector("textarea"), send=form.querySelector("button"), done=form.querySelector(".nn-fb-done");
          btn.addEventListener("click",function(){form.style.display=form.style.display==="none"?"block":"none"});
          send.addEventListener("click",function(){
            var t=ta.value.trim();if(!t)return;
            fetch("/api/feedback" + location.pathname.replace("/site/", "/") , {method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text:t})}).then(function(){ta.value="";form.style.display="none";done.style.display="block";setTimeout(function(){done.style.display="none"},2500)});
          });
          bar.append(btn);document.body.append(bar,form);
        })();</script>`;
        const withWidget = html.replace("</body>", widget + "</body>");
        return new Response(withWidget, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
      } catch (e) {
        return json({ ok: false, error: "the stored model failed to compose: " + String(e).slice(0, 120) }, 500);
      }
    }
    // G8-v1: the comments — the author's feedback threads per section, in KV.
    // Both ends admin-gated: the notes are the studio's, the spam stays out.
    if (url.pathname.startsWith("/api/comments/") && (request.method === "GET" || request.method === "POST")) {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner" }, 401);
      const slug = decodeURIComponent(url.pathname.slice("/api/comments/".length));
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      const key = "comments:" + slug;
      if (request.method === "POST") {
        let body;
        try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
        const list = Array.isArray(body.comments) ? body.comments.slice(0, 200) : null;
        if (!list) return json({ ok: false, error: "comments: expected a list" }, 400);
        for (const [i, cm] of list.entries()) {
          if (typeof cm !== "object" || cm === null) throw new TypeError(`comments[${i}]: expected an object`);
        }
        await env.STUDIO_SITES.put(key, JSON.stringify({ slug, comments: list, savedAt: Date.now() }));
        return json({ ok: true, slug, count: list.length });
      }
      const raw = await env.STUDIO_SITES.get(key);
      return json({ ok: true, slug, comments: raw ? (JSON.parse(raw).comments ?? []) : [] });
    }
    // G8: the CLIENT feedback — open (the visitors aren't logged in), the
    // caps keep the spam bounded, the feedback rides the same comments store
    // flagged "client: true" so the panel shows whose words they are
    if (url.pathname.startsWith("/api/feedback/") && request.method === "POST") {
      const slug = decodeURIComponent(url.pathname.slice("/api/feedback/".length));
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
      const text = String(body.text ?? "").trim().slice(0, 2000);
      if (!text) return json({ ok: false, error: "the feedback is empty" }, 400);
      const key = "comments:" + slug;
      const raw = await env.STUDIO_SITES.get(key);
      const list = raw ? ((JSON.parse(raw).comments ?? []) as unknown[]) : [];
      if (list.length >= 200) return json({ ok: false, error: "the feedback is full — the author will clear it" }, 409);
      list.push({ section: "from a visitor", text, client: true, at: Date.now() });
      await env.STUDIO_SITES.put(key, JSON.stringify({ slug, comments: list, savedAt: Date.now() }));
      return json({ ok: true });
    }
    // G5 completion: the asset library rides the edge — the saved-section
    // snapshots live in KV per site. Both ends admin-gated: the assets are
    // the author's design work, the visitors never see them.
    if (url.pathname.startsWith("/api/assets/") && (request.method === "GET" || request.method === "POST")) {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner" }, 401);
      const slug = decodeURIComponent(url.pathname.slice("/api/assets/".length));
      if (!SLUG_RE.test(slug)) return json({ ok: false, error: `illegal slug "${slug}"` }, 400);
      const key = "assets:" + slug;
      if (request.method === "POST") {
        let body;
        try { body = await request.json(); } catch { return json({ ok: false, error: "the body is not JSON" }, 400); }
        const libs = Array.isArray(body.libraries) ? body.libraries.slice(0, 24) : null;
        if (!libs) return json({ ok: false, error: "libraries: expected a list" }, 400);
        for (const [i, lib] of libs.entries()) {
          if (typeof lib !== "object" || lib === null || !Array.isArray(lib.assets)) {
            throw new TypeError(`libraries[${i}]: expected an object with an assets list`);
          }
          if (lib.assets.length > 40) lib.assets = lib.assets.slice(0, 40);
        }
        const bytes = JSON.stringify(libs);
        if (bytes.length > 512_000) return json({ ok: false, error: "the asset library is over 512 KB" }, 413);
        await env.STUDIO_SITES.put(key, JSON.stringify({ slug, libraries: libs, savedAt: Date.now() }));
        return json({ ok: true, slug, count: libs.length });
      }
      const raw = await env.STUDIO_SITES.get(key);
      return json({ ok: true, slug, libraries: raw ? (JSON.parse(raw).libraries ?? []) : [] });
    }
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
      // G9: the domain attach — every saved site lives at <slug>.nanonetes.com.
      // The DNS record + the Pages domain, via the CF API with the project's
      // own credentials (server-side only, behind the admin gate). A failure
      // never blocks the save — the next save retries the attach.
      if (env.CF_GLOBAL_KEY && env.CF_EMAIL) {
        const siteHost = slug + ".nanonetes.com";
        const cfHeaders = { "X-Auth-Email": env.CF_EMAIL, "X-Auth-Key": env.CF_GLOBAL_KEY, "content-type": "application/json" };
        const zoneId = "295c60d741d85526055460881b2d77e0";
        const cfCall = (method: string, path: string, body?: unknown) =>
          fetch("https://api.cloudflare.com/client/v4" + path, {
            method, headers: cfHeaders, body: body ? JSON.stringify(body) : null,
          }).then((r) => r.json()).catch(() => null);
        const dns = await cfCall("POST", `/zones/${zoneId}/dns_records`, {
          type: "CNAME", name: siteHost, content: "nanonetes.pages.dev", proxied: true,
          comment: "the studio site: " + slug,
        });
        if (dns?.success === true) {
          const acctId = "87126963bd48f158786778253ca7c398";
          await cfCall("POST", `/accounts/${acctId}/pages/projects/nanonetes/domains`, { name: siteHost });
        }
      }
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

    // The studio's own home: studio.nanonetes.com serves the editor exactly as
    // nanonetes.com/studio does (same SPA, same boot APIs at the project root).
    if (candidate === "studio") {
      if (url.pathname === "/" || url.pathname === "") {
        return env.ASSETS.fetch(new Request(new URL("/studio/", url.origin), request));
      }
      return env.ASSETS.fetch(request);
    }

    let slug = null;
    const SITES_MAP: Record<string, string> = SITES;
    if (!candidate.includes(".") && SITES_MAP[candidate]) {
      slug = candidate;
    }

    // THE PUBLISHED SUBDOMAIN: an unknown *.nanonetes.com that names a saved
    // site composes it from KV — every studio site lives at its own URL,
    // Wix's wixstudio.io pattern. Nothing found = the honest 404, never
    // brand content.
    if (!slug && !candidate.includes(".") && SLUG_RE.test(candidate)) {
      const raw = await env.STUDIO_SITES.get("site:" + candidate);
      if (raw) {
        try {
          const stored = JSON.parse(raw);
          const html = composePage(stored.model, citizen);
          return new Response(html, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
        } catch (e) {
          return json({ ok: false, error: "the stored model failed to compose: " + String(e).slice(0, 120) }, 500);
        }
      }
    }

    if (!slug) {
      const notFound = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
      return new Response(notFound.body, { status: 404, headers: notFound.headers });
    }

    const rewritten = new URL(request.url);
    rewritten.pathname = "/therapists/" + SITES_MAP[slug] + (url.pathname === "/" ? "/" : url.pathname);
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
