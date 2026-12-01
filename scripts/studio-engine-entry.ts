// The studio engine's browser entry — bundled to public/studio/js/engine.js
// by scripts/build-studio-engine.ts. composeHandler is the EXACT function the
// studio server's /api/compose runs (validate → compose → laws): one composer,
// two runtimes. The edge deployment has no server to POST to, so the studio
// composes in the browser; the server keeps the route for the CLI and tests.
import { composeHandler } from "../shared/webnetes/studio/handlers.ts";
import { rebuildSection } from "../shared/webnetes/studio/section-rebuild.ts";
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
(window as unknown as { StudioEngine: unknown }).StudioEngine = {
  composeHandler,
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
