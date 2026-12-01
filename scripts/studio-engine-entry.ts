// The studio engine's browser entry — bundled to public/studio/js/engine.js
// by scripts/build-studio-engine.ts. composeHandler is the EXACT function the
// studio server's /api/compose runs (validate → compose → laws): one composer,
// two runtimes. The edge deployment has no server to POST to, so the studio
// composes in the browser; the server keeps the route for the CLI and tests.
import { composeHandler } from "../shared/webnetes/studio/handlers.ts";
import { rebuildSection } from "../shared/webnetes/studio/section-rebuild.ts";
import { ApiError, createStudioApi } from "../shared/webnetes/studio/api.ts";
import * as media from "../shared/webnetes/studio/media-library.ts";
import { canonDocument } from "../shared/webnetes/canon-document.ts";
import { canonInstanceFromRaw } from "../shared/webnetes/canon-instance.ts";

(window as unknown as { CanonRuntime: unknown }).CanonRuntime = { document: canonDocument };
import {
  allBreakpoints,
  BUILTIN_BREAKPOINTS,
  DESKTOP_MIN,
  MAX_ADDITIONAL_BREAKPOINTS,
  MAX_BREAKPOINTS_PER_PAGE,
  MIN_VIEWPORT,
  overrideBreakpoints,
} from "../shared/webnetes/breakpoints.ts";

// The browser global is deliberately typed here: the studio's classic scripts
// read StudioEngine.composeHandler and StudioEngine.media off window. The
// breakpoints export is the single source the device toggles, the editing-context
// thresholds and the "Customize Breakpoints" panel read — the chrome never
// re-hardcodes the Wix ranges.
// The studio's one way of talking to its server. The browser adapter reads the
// author's token off NN_AUTH; signed out, it offers none and lets the gate answer.
const browserUser = () =>
  (window as unknown as { NN_AUTH?: { user?: { getIdToken?: () => Promise<string> } } }).NN_AUTH?.user;
const api = createStudioApi({
  send: (input, init) => fetch(input, init),
  token: async () => {
    try {
      return (await browserUser()?.getIdToken?.()) ?? null;
    } catch {
      return null; // signed out, or the session is still warming up
    }
  },
});

(window as unknown as { StudioEngine: unknown }).StudioEngine = {
  composeHandler,
  api,
  // The one error the client throws: a script with a local fallback catches it and lets a bug surface.
  ApiError,
  // the writer's rebuild (§88): compose.js builds every section through this
  rebuildSection,
  canonInstanceFromRaw,
  media,
  breakpoints: {
    builtins: BUILTIN_BREAKPOINTS,
    minViewport: MIN_VIEWPORT,
    desktopMin: DESKTOP_MIN,
    maxPerPage: MAX_BREAKPOINTS_PER_PAGE,
    maxAdditional: MAX_ADDITIONAL_BREAKPOINTS,
    all: allBreakpoints,
    overrides: overrideBreakpoints,
  },
};
