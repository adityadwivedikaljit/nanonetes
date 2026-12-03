/**
 * api.ts — the studio's one way of talking to its server.
 *
 * Until 2026-12-02 every editor script that called the server did it alone:
 * forty-two `fetch(` calls across nine files, five copies of "read the author's
 * token and make a Bearer header", and two different things called ok - the
 * HTTP status in one file, a field inside the JSON body in another. Each call
 * site decided for itself what a refusal looked like, and most swallowed every
 * error, so a server that said no and a network that said nothing read the same.
 *
 * This module owns that. One interface, a handful of named operations; behind
 * it the endpoints, the headers, the token, the server's envelope, the boot
 * retry, and one error type for every way a call can fail:
 *
 *   http       the server answered with a status that is not ok
 *   refused    it answered and its envelope did not say yes
 *   not-json   it answered with something that is not JSON (an HTML 404 page)
 *   malformed  it answered JSON that is not the shape the operation promised
 *   network    nothing answered
 *
 * An operation returns its payload or throws ApiError. A caller with a local
 * fallback catches ApiError and keeps its local truth; a bug is no longer
 * mistaken for a refusal. The transport and the token source are inputs, so the
 * client is tested with a recorder and run with fetch.
 */
export type Refusal = "http" | "refused" | "not-json" | "malformed" | "network";

export class ApiError extends Error {
  constructor(
    /** What was asked for, in the author's words: "the asset library". */
    readonly label: string,
    /** The HTTP status, or 0 when nothing answered. */
    readonly status: number,
    readonly refusal: Refusal,
    /** What the server or the network said, when it said anything. */
    readonly detail = "",
  ) {
    super(`${label} failed (${refusal}${status ? `, HTTP ${status}` : ""})${detail ? `: ${detail}` : ""}`);
    this.name = "ApiError";
  }
}

export interface StudioApiOptions {
  /** Sends a request. The browser passes fetch; a test passes a recorder. */
  readonly send?: typeof fetch;
  /** The signed-in author's token, or null when signed out. It must not throw. */
  readonly token?: () => Promise<string | null>;
  /** Waits between boot retries. */
  readonly pause?: (ms: number) => Promise<void>;
}

/** The wait before each retry of a boot API - the ladder state.js has always used. */
export const BOOT_RETRY_MS: readonly number[] = [400, 1200, 2500];

export interface StudioApi {
  /** The studio's floor. Public JSON, never sent with a token, retried on a transient failure. */
  readonly boot: {
    citizens(): Promise<unknown>;
    templates(): Promise<unknown>;
  };
  /** The author's saved-section libraries, kept per site behind the admin gate. */
  readonly assets: {
    /** The remote libraries. Throws when the server refuses or has none to say. */
    pull(site: string): Promise<{ readonly libraries: readonly unknown[] }>;
    push(site: string, libraries: readonly unknown[]): Promise<void>;
  };
  /** The author's feedback threads, kept per site behind the admin gate. */
  readonly comments: {
    pull(site: string): Promise<{ readonly comments: readonly unknown[] }>;
    push(site: string, comments: readonly unknown[]): Promise<void>;
  };
  /** The save and publish path. */
  readonly site: {
    /** Write the working copy under `slug`. The draft autosave uses "draft-<slug>". */
    save(slug: string, model: unknown): Promise<void>;
    /**
     * Make the site live in one act: the open page and every registered page.
     * Resolves with the server's envelope whatever it said — a publish that ran
     * and skipped every page is HTTP 200 and `ok: false`, and the caller tells
     * the author which it was. Throws only when the server refused the request.
     */
    publish(site: string, slug: string, model: unknown, siteCustom: readonly unknown[]): Promise<PublishEnvelope>;
    /** The working copy for the editor to open: the autosaved draft over the published page. */
    working(slug: string): Promise<{ readonly source: string; readonly model: unknown }>;
    /** The published page, for a deployment that has no working copy. */
    published(slug: string): Promise<{ readonly model: unknown }>;
    /** Drop a saved page's model. Its registry entry is `pages.remove`'s job. */
    removePage(slug: string): Promise<void>;
  };
  /** The site-wide custom-code list (Wix: Settings > Custom Code). */
  readonly siteCustom: {
    pull(site: string): Promise<{ readonly custom: readonly unknown[] }>;
    push(site: string, custom: readonly unknown[]): Promise<{ readonly custom: readonly unknown[] }>;
  };
  /**
   * The media shelf. Two of these are not JSON: an upload's body is the file
   * itself, and a copy's read is the picture's bytes.
   */
  readonly media: {
    /** The site's uploaded files and folders. */
    list(site: string, folder?: string): Promise<{ readonly files: readonly unknown[]; readonly folders: readonly string[] }>;
    /** The account's other sites, for the "My Wix Account" picker. */
    sites(): Promise<{ readonly sites: readonly unknown[] }>;
    /** The site's Instagram harvest, where the deployment carries one. */
    instagram(site: string): Promise<unknown>;
    /** Paste an address and let the server fetch it onto the shelf. */
    import(site: string, url: string, folder?: string): Promise<{ readonly path: string; readonly name: string; readonly size: number }>;
    /**
     * Put a file's own bytes on the shelf. The body is the file and the
     * content-type is the file's - never a JSON envelope, so a 25 MB picture
     * never has to be base64'd twice.
     */
    upload(site: string, filename: string, file: Blob, folder?: string): Promise<{ readonly path: string }>;
    /** Read a picture back as bytes - a copy's source, not the API's own answer. */
    read(url: string): Promise<Blob>;
  };
  /**
   * The site's notarized versions. The local studio server carries these; the
   * Pages edge does not, so a hosted studio finds them unavailable - which the
   * caller reports, it never invents history.
   */
  readonly history: {
    /** The site's versions, newest first. */
    list(slug: string): Promise<readonly unknown[]>;
    /** The site's bytes as they were at `hash`. */
    read(slug: string, hash: string): Promise<string>;
    /** Put the site back the way it was. Refusals are named and nothing is written. */
    restore(slug: string, hash: string): Promise<unknown>;
  };
  /** The site's page registry: which pages exist, held by the server. */
  readonly pages: {
    /** The registered page names. Public: the listing needs no token to read. */
    list(site: string): Promise<{ readonly pages: readonly string[] }>;
    /** Add a page; resolves with the new list and the page's full slug. */
    add(site: string, name: string): Promise<{ readonly pages: readonly string[]; readonly slug: string }>;
    /** Remove a page; resolves with the new list. */
    remove(site: string, name: string): Promise<{ readonly pages: readonly string[]; readonly slug: string }>;
    /** Record Wix's automatic 301: the old page name now refers to the new one. */
    redirect(site: string, from: string, to: string): Promise<{ readonly count: number }>;
  };
}

/** What a publish answered. `ok` is false when it ran and nothing published. */
export interface PublishEnvelope {
  readonly ok: boolean;
  readonly error?: string;
  readonly published?: readonly string[];
  readonly skipped?: readonly string[];
  readonly lawReport?: unknown;
}

interface Ask {
  readonly label: string;
  readonly path: string;
  readonly method?: "GET" | "POST" | "PATCH" | "DELETE";
  readonly body?: unknown;
  /** Whether to offer the author's token. Off for the boot APIs, which are public. */
  readonly auth?: boolean;
  /** Whether the server wraps its answer in an envelope that must say yes. */
  readonly envelope?: boolean;
  /** Whether a transient failure is worth asking again. */
  readonly boot?: boolean;
  /** A body that is the bytes themselves, sent under `type` rather than as JSON. */
  readonly raw?: { readonly body: Blob; readonly type: string };
  /** Ask for bytes back rather than JSON. */
  readonly bytes?: boolean;
}

interface Answered {
  readonly raw: unknown;
  readonly status: number;
}

/** unknown in, the two fields out: the server's envelope. */
function envelopeOf(raw: unknown): { ok: unknown; error: unknown } {
  if (!raw || typeof raw !== "object") return { ok: undefined, error: undefined };
  const record = raw as Record<string, unknown>;
  return { ok: record["ok"], error: record["error"] };
}

const said = (value: unknown): string => (typeof value === "string" ? value : "");

export function createStudioApi(options: StudioApiOptions = {}): StudioApi {
  const send = options.send ?? ((input, init) => fetch(input, init));
  const token = options.token ?? (() => Promise.resolve(null));
  const pause = options.pause ?? ((ms) => new Promise<void>((resolve) => setTimeout(resolve, ms)));

  async function answer(ask: Ask): Promise<Response> {
    const headers = new Headers();
    if (ask.raw) headers.set("content-type", ask.raw.type);
    else if (ask.body !== undefined) headers.set("content-type", "application/json");
    if (ask.auth !== false) {
      const tok = await token();
      if (tok) headers.set("authorization", "Bearer " + tok);
    }
    return send(ask.path, {
      method: ask.method ?? "GET",
      headers,
      ...(ask.raw ? { body: ask.raw.body } : ask.body !== undefined ? { body: JSON.stringify(ask.body) } : {}),
      ...(ask.boot ? { cache: "no-cache" } : {}),
    });
  }

  /** Asks, and turns every way the server can decline into an ApiError. */
  async function read(ask: Ask): Promise<Answered> {
    let response: Response;
    try {
      response = await answer(ask);
    } catch (e) {
      throw new ApiError(ask.label, 0, "network", e instanceof Error ? e.message : String(e));
    }
    if (ask.bytes) {
      // A copy's read: the server answers with the picture, not with JSON.
      if (!response.ok) throw new ApiError(ask.label, response.status, "http", "the read was refused");
      try {
        return { raw: await response.blob(), status: response.status };
      } catch (e) {
        throw new ApiError(ask.label, response.status, "malformed", e instanceof Error ? e.message : String(e));
      }
    }
    const text = await response.text().catch(() => "");
    if (!response.ok) {
      let detail = text.slice(0, 200);
      try {
        const error = said(envelopeOf(JSON.parse(text)).error);
        if (error) detail = error;
      } catch {
        /* not JSON: the text stands */
      }
      throw new ApiError(ask.label, response.status, "http", detail);
    }
    const type = response.headers.get("content-type") ?? "";
    if (!type.includes("json")) throw new ApiError(ask.label, response.status, "not-json", type || "no content-type");
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch (e) {
      throw new ApiError(ask.label, response.status, "not-json", e instanceof Error ? e.message : String(e));
    }
    if (ask.envelope && envelopeOf(raw).ok !== true) {
      throw new ApiError(ask.label, response.status, "refused", said(envelopeOf(raw).error) || "the server did not say yes");
    }
    return { raw, status: response.status };
  }

  /** A boot API: asked again after a transient failure, given up on a permanent one. */
  async function boot(ask: Ask): Promise<unknown> {
    for (let attempt = 0; ; attempt++) {
      try {
        return (await read(ask)).raw;
      } catch (e) {
        if (!(e instanceof ApiError)) throw e;
        const transient = e.refusal === "network" ||
          (e.refusal === "http" && (e.status >= 500 || e.status === 408 || e.status === 429)) ||
          (e.refusal === "not-json" && e.status < 400);
        if (!transient || attempt >= BOOT_RETRY_MS.length) throw e;
        await pause(BOOT_RETRY_MS[attempt] ?? 0);
      }
    }
  }

  /** The list an operation promised, or a malformed refusal. */
  function listOf(ask: Ask, answered: Answered, field: string): readonly unknown[] {
    const value = answered.raw && typeof answered.raw === "object"
      ? (answered.raw as Record<string, unknown>)[field]
      : undefined;
    if (!Array.isArray(value)) throw new ApiError(ask.label, answered.status, "malformed", `${field}: expected a list`);
    return value;
  }

  const at = (path: string, site: string): string => `${path}${encodeURIComponent(site)}`;

  return {
    boot: {
      citizens: () => boot({ label: "the element catalog", path: "/api/citizens", auth: false, boot: true }),
      templates: () => boot({ label: "the template gallery", path: "/api/templates", auth: false, boot: true }),
    },
    assets: {
      async pull(site) {
        const ask: Ask = { label: "the asset library", path: at("/api/assets/", site), envelope: true };
        return { libraries: listOf(ask, await read(ask), "libraries") };
      },
      async push(site, libraries) {
        await read({ label: "the asset library", path: at("/api/assets/", site), method: "POST", body: { libraries }, envelope: true });
      },
    },
    comments: {
      async pull(site) {
        const ask: Ask = { label: "the comments", path: at("/api/comments/", site), envelope: true };
        const answered = await read(ask);
        // A site with no threads yet answers without the field: that is an empty list, not a malformed one.
        const value = answered.raw && typeof answered.raw === "object" ? (answered.raw as Record<string, unknown>)["comments"] : undefined;
        return { comments: value === undefined ? [] : listOf(ask, answered, "comments") };
      },
      async push(site, comments) {
        await read({ label: "the comments", path: at("/api/comments/", site), method: "POST", body: { comments }, envelope: true });
      },
    },
    site: {
      async save(slug, model) {
        const ask: Ask = { label: "the save", path: "/api/save", method: "POST", body: { slug, model }, envelope: true };
        await read(ask);
      },
      async publish(site, slug, model, siteCustom) {
        // No envelope gate here: the server's "ok: false" is an answer to report, not a refusal to throw.
        const ask: Ask = { label: "the publish", path: at("/api/publish/", site), method: "POST", body: { slug, model, siteCustom } };
        const answered = await read(ask);
        const raw = answered.raw && typeof answered.raw === "object" ? answered.raw as Record<string, unknown> : {};
        return {
          ok: raw["ok"] === true,
          ...(typeof raw["error"] === "string" ? { error: raw["error"] } : {}),
          ...(Array.isArray(raw["published"]) ? { published: raw["published"] as readonly string[] } : {}),
          ...(Array.isArray(raw["skipped"]) ? { skipped: raw["skipped"] as readonly string[] } : {}),
          ...(raw["lawReport"] !== undefined ? { lawReport: raw["lawReport"] } : {}),
        };
      },
      async working(slug) {
        const ask: Ask = { label: "the working copy", path: at("/api/working/", slug), envelope: true };
        const answered = await read(ask);
        const raw = answered.raw as Record<string, unknown>;
        if (!("model" in raw)) throw new ApiError(ask.label, answered.status, "malformed", "model: expected a page");
        return { source: said(raw["source"]) || "published", model: raw["model"] };
      },
      async published(slug) {
        const ask: Ask = { label: "the published page", path: at("/api/site/", slug), envelope: true };
        const answered = await read(ask);
        const raw = answered.raw as Record<string, unknown>;
        if (!("model" in raw)) throw new ApiError(ask.label, answered.status, "malformed", "model: expected a page");
        return { model: raw["model"] };
      },
      async removePage(slug) {
        // The route answers with a body; this operation promises only that it happened.
        await read({ label: "the page's saved model", path: at("/api/site/", slug), method: "DELETE" });
      },
    },
    siteCustom: {
      async pull(site) {
        const ask: Ask = { label: "the site custom code", path: at("/api/site-custom/", site), envelope: true };
        const answered = await read(ask);
        const value = (answered.raw as Record<string, unknown>)["custom"];
        // A site with no snippets answers with an empty list; a missing field is malformed.
        return { custom: value === undefined ? [] : listOf(ask, answered, "custom") };
      },
      async push(site, custom) {
        const ask: Ask = { label: "the site custom code", path: at("/api/site-custom/", site), method: "POST", body: { custom }, envelope: true };
        const answered = await read(ask);
        return { custom: listOf(ask, answered, "custom") };
      },
    },
    media: {
      async list(site, folder) {
        const ask: Ask = {
          label: "the media shelf",
          path: `/api/studio/media-list?${new URLSearchParams({ slug: site, ...(folder ? { folder } : {}) })}`,
          envelope: true,
        };
        const answered = await read(ask);
        const raw = answered.raw as Record<string, unknown>;
        return {
          files: Array.isArray(raw["files"]) ? raw["files"] : [],
          folders: Array.isArray(raw["folders"]) ? raw["folders"] as readonly string[] : [],
        };
      },
      async sites() {
        const ask: Ask = { label: "the account's sites", path: "/api/studio/sites", envelope: true };
        const answered = await read(ask);
        const raw = answered.raw as Record<string, unknown>;
        return { sites: Array.isArray(raw["sites"]) ? raw["sites"] : [] };
      },
      async instagram(site) {
        const ask: Ask = { label: "the Instagram harvest", path: at("/api/studio/ig/", site), envelope: true };
        return (await read(ask)).raw;
      },
      async import(site, url, folder) {
        const ask: Ask = {
          label: "the media import",
          path: "/api/studio/media-import",
          method: "POST",
          body: { slug: site, url, ...(folder ? { folder } : {}) },
          envelope: true,
        };
        const answered = await read(ask);
        const raw = answered.raw as Record<string, unknown>;
        if (typeof raw["path"] !== "string") throw new ApiError(ask.label, answered.status, "malformed", "path: expected a stored file");
        return { path: raw["path"], name: said(raw["name"]), size: Number(raw["size"] ?? 0) };
      },
      async upload(site, filename, file, folder) {
        const ask: Ask = {
          label: "the media store",
          path: `/api/studio/media?${new URLSearchParams({ slug: site, filename, ...(folder ? { folder } : {}) })}`,
          method: "POST",
          raw: { body: file, type: file.type || "application/octet-stream" },
          envelope: true,
        };
        const answered = await read(ask);
        const raw = answered.raw as Record<string, unknown>;
        if (typeof raw["path"] !== "string") throw new ApiError(ask.label, answered.status, "malformed", "path: expected a stored file");
        return { path: raw["path"] };
      },
      async read(url) {
        const ask: Ask = { label: "the picture", path: url, auth: false, bytes: true };
        return (await read(ask)).raw as Blob;
      },
    },
    history: {
      async list(slug) {
        // The route answers a bare array: no envelope to inspect.
        const ask: Ask = { label: "the history", path: at("/api/history/", slug) };
        const raw = (await read(ask)).raw;
        if (!Array.isArray(raw)) throw new ApiError(ask.label, 200, "malformed", "versions: expected a list");
        return raw as readonly unknown[];
      },
      async read(slug, hash) {
        // The route answers the bytes as a JSON string.
        const ask: Ask = { label: "the version", path: `${at("/api/history/", slug)}/${encodeURIComponent(hash)}` };
        const raw = (await read(ask)).raw;
        if (typeof raw !== "string") throw new ApiError(ask.label, 200, "malformed", "the version's bytes: expected a string");
        return raw;
      },
      async restore(slug, hash) {
        const ask: Ask = { label: "the restore", path: `${at("/api/history/", slug)}/restore`, method: "POST", body: { hash } };
        return (await read(ask)).raw;
      },
    },
    pages: {
      async list(site) {
        // The registry route reads without a gate; the token is offered only where it stands.
        const ask: Ask = { label: "the page list", path: at("/api/pages/", site), envelope: true, auth: false };
        const answered = await read(ask);
        return { pages: listOf(ask, answered, "pages") as readonly string[] };
      },
      async add(site, name) {
        const ask: Ask = { label: "the page list", path: at("/api/pages/", site), method: "POST", body: { name }, envelope: true };
        const answered = await read(ask);
        return { pages: listOf(ask, answered, "pages") as readonly string[], slug: said((answered.raw as Record<string, unknown>)["slug"]) };
      },
      async remove(site, name) {
        const ask: Ask = { label: "the page list", path: `${at("/api/pages/", site)}/${encodeURIComponent(name)}`, method: "DELETE", envelope: true };
        const answered = await read(ask);
        return { pages: listOf(ask, answered, "pages") as readonly string[], slug: said((answered.raw as Record<string, unknown>)["slug"]) };
      },
      async redirect(site, from, to) {
        const ask: Ask = { label: "the redirect", path: at("/api/redirects/", site), method: "POST", body: { from, to }, envelope: true };
        const answered = await read(ask);
        return { count: Number((answered.raw as Record<string, unknown>)["count"] ?? 0) };
      },
    },
  };
}
