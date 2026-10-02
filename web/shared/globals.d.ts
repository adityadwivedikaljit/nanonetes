// web/shared/globals.d.ts — typed ambient declarations for the shared plain-JS
// runtimes the pages load BEFORE the app bundle (auth.js, nn-results.js,
// firebase-config.js). Phase 4 seam: apps are TypeScript while these runtimes
// stay JS; their migration (or bundle-in) is a later wave. Shapes mirror the
// public surfaces inventoried in context.md §21.F.

export {};

declare global {
  interface Window {
    /** firebase-config.js — public by design. */
    NN_FIREBASE: {
      apiKey: string;
      authDomain: string;
      projectId: string;
      appId: string;
      storageBucket?: string;
      messagingSenderId?: string;
    };
    NN_API_BASE: string;
    NN_AUTH_HOST: string;
    /** auth.js — identity, admin claim, sign-in dialog. */
    NN_AUTH: {
      readonly user: { email: string; uid: string } | null;
      isAdmin(): boolean;
      open(): void;
      onAuth(cb: (user: { email: string } | null) => void): void;
    };
    /** nn-results.js — the sole client→API bridge (bearer / view-as cookie). */
    NN_RESULTS: {
      api(path: string, opts?: { method?: string; body?: unknown }): Promise<Record<string, unknown>>;
      apiRaw(path: string): Promise<Response>;
      viewAsActive(): boolean;
      clearViewAsFlag(): void;
      VIEWAS_KEY: string;
    };
    /** nn-embed.js — mounts .nn-embed placeholders (lazy via IntersectionObserver
        + a MutationObserver that picks up placeholders added after load, e.g. the
        admin console's embed preview). Stays a page global; never imported. */
    NN_EMBED: {
      mount(el: HTMLElement): void;
      mountAll(root?: ParentNode): void;
    };
  }
}
