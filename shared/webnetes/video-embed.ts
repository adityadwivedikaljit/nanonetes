// shared/webnetes/video-embed.ts — the web-address side of the Video element.
//
// Wix Studio's Single Video Player is "Upload your own video or embed one from
// a social network." Clicking a social-network icon reveals the field
// "What's the video's web address?" (e.g. "YouTube, Vimeo, Facebook, etc."):
//   https://support.wix.com/en/article/studio-editor-adding-and-customizing-videos
//
// This module is the pure, shared reading of that address: ONE parser used by
// the citizen's render, the page-model door (validate.ts) and the offline-law
// allowance, so a URL admitted at one boundary can never be a different URL at
// another. The manual names YouTube, Vimeo, Facebook and Dailymotion (the last
// in its loop-limit note); those four are the providers this build embeds. A
// bare address without a scheme is accepted the way a person pastes one.
//
// The canonical embed URLs are the providers' own public player URLs — we
// never echo author input into an attribute we did not build ourselves.

export type VideoProvider = "youtube" | "vimeo" | "facebook" | "dailymotion";

export interface VideoRef {
  readonly provider: VideoProvider;
  /** the provider's own video id (for Facebook, the watch/reel id when one exists) */
  readonly id: string;
  /** the human-facing page URL, normalised to https */
  readonly page: string;
}

/** The hosts whose iframes the offline law admits: an embedded video is the
 *  one external subresource the author explicitly asked for. Kept in sync with
 *  parseVideoAddress below — the law and the parser share this list. */
export const VIDEO_EMBED_HOSTS: readonly string[] = [
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "www.facebook.com",
  "www.dailymotion.com",
];

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{5,}$/;
const FB_ID = /^[A-Za-z0-9._-]{3,}$/;
const DM_ID = /^[A-Za-z0-9]{6,}$/;

const segments = (pathname: string): string[] => pathname.split("/").filter((s) => s.length > 0);

function youtube(host: string, u: URL): VideoRef | null {
  if (host !== "youtu.be" && host !== "youtube.com" && host !== "youtube-nocookie.com") return null;
  const parts = segments(u.pathname);
  let id = "";
  if (host === "youtu.be") {
    id = parts[0] ?? "";
  } else {
    const v = u.searchParams.get("v");
    if (v) id = v;
    else if (["embed", "shorts", "live", "v"].includes(parts[0] ?? "")) id = parts[1] ?? "";
  }
  if (!YT_ID.test(id)) return null;
  return { provider: "youtube", id, page: `https://www.youtube.com/watch?v=${id}` };
}

function vimeo(host: string, u: URL): VideoRef | null {
  if (host !== "vimeo.com" && host !== "player.vimeo.com") return null;
  const id = segments(u.pathname).find((s) => VIMEO_ID.test(s)) ?? "";
  if (!id) return null;
  return { provider: "vimeo", id, page: `https://vimeo.com/${id}` };
}

function facebook(host: string, u: URL): VideoRef | null {
  const parts = segments(u.pathname);
  if (host === "fb.watch" || host === "fb.com") {
    const id = parts[0] ?? "";
    if (!FB_ID.test(id)) return null;
    return { provider: "facebook", id, page: `https://fb.watch/${parts.join("/")}/` };
  }
  if (host !== "facebook.com") return null;
  let id = u.searchParams.get("v") ?? "";
  if (!id && parts[0] === "watch") id = parts.find((s, i) => i > 0 && FB_ID.test(s)) ?? "";
  if (!id && parts[0] === "reel") id = parts[1] ?? "";
  if (!id && parts[1] === "videos") id = parts[2] ?? "";
  if (!FB_ID.test(id)) return null;
  const path = u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`;
  return { provider: "facebook", id, page: `https://www.facebook.com${path}` };
}

function dailymotion(host: string, u: URL): VideoRef | null {
  const parts = segments(u.pathname);
  if (host === "dai.ly") {
    const id = parts[0] ?? "";
    return DM_ID.test(id) ? { provider: "dailymotion", id, page: `https://www.dailymotion.com/video/${id}` } : null;
  }
  if (host !== "dailymotion.com") return null;
  const id = parts[0] === "video" ? parts[1] ?? "" : parts.find((s) => DM_ID.test(s)) ?? "";
  if (!DM_ID.test(id)) return null;
  return { provider: "dailymotion", id, page: `https://www.dailymotion.com/video/${id}` };
}

/**
 * Read a pasted web address into a provider reference, or null when it is not
 * one of the four documented video sources. Accepts a bare `youtu.be/...`,
 * `https://` and `http://`; anything else (javascript:, data:, another host,
 * a malformed path) is refused — the caller names the refusal.
 */
export function parseVideoAddress(raw: string): VideoRef | null {
  const s = raw.trim();
  if (!s || s.length > 2000) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(s)
    ? s
    : `https://${s.replace(/^\/+/, "")}`;
  let u: URL;
  try {
    u = new URL(withScheme);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (u.username || u.password) return null;
  const host = u.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
  return youtube(host, u) ?? vimeo(host, u) ?? facebook(host, u) ?? dailymotion(host, u);
}

export interface EmbedOptions {
  /** start playing with the page (the manual's Autoplay toggle) */
  readonly autoplay?: boolean;
  /** restart when it ends (the manual notes some sources refuse this) */
  readonly loop?: boolean;
  /** the browser's autoplay law: an autoplaying player starts muted */
  readonly muted?: boolean;
  /** false asks the player to hide its controls ("When playing, controls show: Never") */
  readonly controls?: boolean;
}

/** The provider's canonical embed URL for a parsed address. */
export function videoEmbedUrl(ref: VideoRef, opts: EmbedOptions = {}): string {
  const p = new URLSearchParams();
  if (ref.provider === "youtube") {
    if (opts.autoplay) { p.set("autoplay", "1"); if (opts.muted) p.set("mute", "1"); }
    // YouTube loops through a one-item playlist of the same id
    if (opts.loop) { p.set("loop", "1"); p.set("playlist", ref.id); }
    if (opts.controls === false) p.set("controls", "0");
    const q = p.toString();
    return `https://www.youtube.com/embed/${ref.id}${q ? `?${q}` : ""}`;
  }
  if (ref.provider === "vimeo") {
    if (opts.autoplay) { p.set("autoplay", "1"); if (opts.muted) p.set("muted", "1"); }
    if (opts.loop) p.set("loop", "1");
    if (opts.controls === false) p.set("controls", "0");
    const q = p.toString();
    return `https://player.vimeo.com/video/${ref.id}${q ? `?${q}` : ""}`;
  }
  if (ref.provider === "facebook") {
    // the plugin takes the page URL itself; loop is unavailable from Facebook
    // (the manual: "not available for all external sources (e.g., Facebook,
    // Dailymotion)")
    p.set("href", ref.page);
    p.set("show_text", "false");
    if (opts.autoplay) p.set("autoplay", "1");
    return `https://www.facebook.com/plugins/video.php?${p.toString()}`;
  }
  if (opts.autoplay) { p.set("autoplay", "1"); if (opts.muted) p.set("mute", "1"); }
  const q = p.toString();
  return `https://www.dailymotion.com/embed/video/${ref.id}${q ? `?${q}` : ""}`;
}

/** The player host an embed URL points at (used by the offline-law allowance). */
export function isVideoEmbedHost(host: string): boolean {
  const h = host.toLowerCase();
  return VIDEO_EMBED_HOSTS.includes(h);
}
