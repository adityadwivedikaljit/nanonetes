// The studio engine's browser entry — bundled to public/studio/js/engine.js
// by scripts/build-studio-engine.ts. composeHandler is the EXACT function the
// studio server's /api/compose runs (validate → compose → laws): one composer,
// two runtimes. The edge deployment has no server to POST to, so the studio
// composes in the browser; the server keeps the route for the CLI and tests.
import { composeHandler } from "../shared/webnetes/studio/handlers.ts";
import * as media from "../shared/webnetes/studio/media-library.ts";

// The browser global is deliberately typed here: the studio's classic scripts
// read StudioEngine.composeHandler and StudioEngine.media off window.
(window as unknown as { StudioEngine: unknown }).StudioEngine = { composeHandler, media };
