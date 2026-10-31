// The studio engine's browser entry — bundled to public/studio/js/engine.js
// by scripts/build-studio-engine.ts. composeHandler is the EXACT function the
// studio server's /api/compose runs (validate → compose → laws): one composer,
// two runtimes. The edge deployment has no server to POST to, so the studio
// composes in the browser; the server keeps the route for the CLI and tests.
import { composeHandler } from "../shared/webnetes/studio/handlers.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(window as any).StudioEngine = { composeHandler };
