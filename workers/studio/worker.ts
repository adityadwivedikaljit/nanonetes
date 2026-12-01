import { type AssetBinding, checkReleaseBindings, routeStudio } from "./router.ts";
import { createStateAdapters, type StudioNamespace } from "./state.ts";
export { StudioState } from "./state.ts";

export default {
  fetch(request: Request, env: { ASSETS: AssetBinding; STUDIO_STATE: StudioNamespace; PUBLIC_PLATFORM?:string; PUBLIC_LIMIT?:{limit(o:{key:string}):Promise<{success:boolean}>}; MEMBER_PUBLISHING?:string; CUSTOM_HOSTNAME_TOKEN?:string;CUSTOM_HOSTNAME_ZONE?:string;SAAS_CNAME?:string;CUSTOM_ROUTING_ACTIVE?:string }) {
    // The first deployment is exercised with synthetic assets on this narrow route.
    // No separate Studio hostname, auth shortcut, or public staging directory exists.
    const probe = "/__webnetes-release/";
    const url = new URL(request.url);
    if (url.origin === "https://studio.nanonetes.com" && url.pathname.startsWith(probe)) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405 });
      }
      if (url.pathname === probe + "bindings") {
        const { state, sessions } = createStateAdapters(env.STUDIO_STATE);
        return checkReleaseBindings({ ASSETS: env.ASSETS, state, STUDIO_SITES: sessions });
      }
      if (url.pathname === probe + "ready") {
        return new Response(null, {
          status: 204,
          headers: { "cache-control": "no-store", "x-webnetes-gate": "worker-first-v1" },
        });
      }
      url.pathname = "/" + url.pathname.slice(probe.length);
      request = new Request(url, request);
    }
    const { state, sessions, expiring } = createStateAdapters(env.STUDIO_STATE);
    return routeStudio(request, { ...env, ASSETS: env.ASSETS, state, expiring, STUDIO_SITES: sessions, publicPlatformEnabled:env.PUBLIC_PLATFORM==='1',memberPublishing:env.MEMBER_PUBLISHING==='1' });
  },
};
