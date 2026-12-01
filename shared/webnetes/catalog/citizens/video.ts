// shared/webnetes/catalog/citizens/video.ts — the Video citizen: the Media
// shelf's player, modelled on the Wix Studio video element. The three Wix
// video types are the three variants: Single Video Players ("single"),
// VideoBox ("videobox"), Transparent Video ("transparent").
//
// Wix's Inspector controls that the model carries:
//  · Single: Change Video (src), Autoplay, Loop, Show video title, Play-button
//    size, "When playing, controls show" (hover | never), plus Design Fill
//    colour/opacity, Border, Shadow and Text.
//  · VideoBox: start on click/hover/automatically, loop continuously / replay
//    on click / stop once it ends, slow motion or sound (when the recording
//    was made so), Focal Point, Cover image, Pattern overlay, Border, Shadow,
//    a mask (none | shape | uploaded SVG's silhouette).
//  · Transparent: the single-player grammar without a fill.
//
// Autoplay-with-sound is browser-blocked (Chrome 61+, Firefox 66+, Safari 11+),
// so an autoplaying video renders `muted` — the only autoplay a browser will
// honour. No file-size/format/duration limits are stated by Wix; a file source
// is site-relative by the offline law (upload it through the Kiln).
//
// The element has TWO sources, exactly as the manual states: "Upload your own
// video or embed one from a social network." The social-network door is the
// "What's the video's web address?" field (YouTube, Vimeo, Facebook, etc.),
// read by the shared parser in ../../video-embed.ts. A web address wins when
// both are present; the file renders when the address is empty.
import { esc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { parseVideoAddress, videoEmbedUrl } from "../../video-embed.ts";
import { color, encodeSettings, int, onOff, oneOf, readSettings, str } from "./settings.ts";

const VARIANTS = ["single", "videobox", "transparent"] as const;
type Variant = (typeof VARIANTS)[number];

const SINGLE = new Set([
  "src", "url", "title", "poster", "autoplay", "loop", "showTitle", "playButtonSize",
  "controlsShow", "fillColor", "fillOpacity", "borderWidth", "shadow", "textColor",
]);
const VIDEOBOX = new Set([
  "src", "title", "poster", "start", "loopBehavior", "playback", "focal",
  "patternOverlay", "mask", "borderWidth", "contour", "shadow", "textColor",
]);
const TRANSPARENT = new Set([
  "src", "title", "autoplay", "loop", "showTitle", "playButtonSize",
  "controlsShow", "shadow", "textColor",
]);

const videoSpecs: PropSpec[] = [
  { name: "src", tier: "recommended", type: "media", label: "Change video", accept: ["video/*"], description: "The video file — upload it through the Kiln (a site path) or let it embed as a data URL; the offline law keeps the page alive on a plane." },
  { name: "url", tier: "recommended", type: "text", label: "What's the video's web address?", whenVariant: "single", description: "Paste a YouTube, Vimeo, Facebook or Dailymotion address to embed the player — Wix's other door beside Change Video. An address takes precedence over an uploaded file." },
  { name: "title", tier: "recommended", type: "text", label: "Video title", description: "The title the player can show above the frame; leave it empty for a silent player." },
  { name: "poster", tier: "advanced", type: "media", label: "Cover image", accept: ["image/*"], description: "The still shown before playback starts — the VideoBox cover image; a site path or data URL." },
  { name: "autoplay", tier: "recommended", type: "enum", label: "Autoplay", options: ["off", "on"], whenVariant: "single", description: "Single player only — starts with the page. Browsers block autoplay with sound, so the player starts muted." },
  { name: "loop", tier: "recommended", type: "enum", label: "Plays in a loop", options: ["off", "on"], whenVariant: "single", description: "Single player only — restarts when it ends; Wix notes not every external source allows it." },
  { name: "showTitle", tier: "advanced", type: "enum", label: "Show video title", options: ["off", "on"], whenVariant: "single", description: "Single player only — the title line sits above the frame while the video plays." },
  { name: "playButtonSize", tier: "advanced", type: "range", label: "Play-button size", range: [32, 96], step: 4, unit: "px", whenVariant: "single", description: "Single player only — the round play button's diameter in pixels." },
  { name: "controlsShow", tier: "advanced", type: "enum", label: "When playing, controls show", options: ["hover", "never"], whenVariant: "single", description: "Single player only — controls appear while the pointer is over the frame, or never." },
  { name: "fillColor", tier: "advanced", type: "color", label: "Fill color", whenVariant: "single", description: "The player's backdrop color behind the picture." },
  { name: "fillOpacity", tier: "advanced", type: "range", label: "Fill opacity", range: [0, 100], step: 5, unit: "%", whenVariant: "single", description: "How solid the fill color sits — 0 lets the page's paper show through." },
  { name: "borderWidth", tier: "advanced", type: "number", label: "Border width", range: [0, 12], step: 1, unit: "px", description: "The frame's border weight in pixels; 0 removes the border." },
  { name: "contour", tier: "advanced", type: "enum", label: "Contour", options: ["off", "on"], whenVariant: "videobox", description: "VideoBox only — a fine outline inside the frame; unavailable while a video mask is on." },
  { name: "shadow", tier: "advanced", type: "enum", label: "Enable shadow", options: ["off", "on"], description: "A soft drop shadow under the player, for lift off the page." },
  { name: "textColor", tier: "advanced", type: "color", label: "Text color", description: "The title and control text color over the video." },
  { name: "start", tier: "recommended", type: "enum", label: "Behavior", options: ["click", "hover", "automatic"], whenVariant: "videobox", description: "VideoBox only — whether playback starts on click, on hover, or automatically." },
  { name: "loopBehavior", tier: "recommended", type: "enum", label: "At the end", options: ["loop", "replay", "stop"], whenVariant: "videobox", description: "VideoBox only — loop continuously, replay on click, or stop once it ends." },
  { name: "playback", tier: "advanced", type: "enum", label: "Slow motion or sound", options: ["normal", "slow-motion", "sound"], whenVariant: "videobox", description: "VideoBox only — slow motion or sound, offered only when the recording supports it." },
  { name: "focal", tier: "advanced", type: "text", label: "Focal point", whenVariant: "videobox", description: "VideoBox only — the crop centre, 'X% Y%'; set it per breakpoint to keep a face in frame." },
  { name: "patternOverlay", tier: "advanced", type: "enum", label: "Apply pattern overlay", options: ["off", "on"], whenVariant: "videobox", description: "VideoBox only — a fine pattern sits over the cover image for texture." },
  { name: "mask", tier: "advanced", type: "enum", label: "Video mask", options: ["none", "shape", "svg"], whenVariant: "videobox", description: "VideoBox only — no mask, the house shape, or the silhouette of the SVG you uploaded." },
];

interface VideoSettings {
  src: string;
  url: string;
  title: string;
  poster: string;
  autoplay: "on" | "off";
  loop: "on" | "off";
  showTitle: "on" | "off";
  playButtonSize: number;
  controlsShow: "hover" | "never";
  fillColor: string;
  fillOpacity: number;
  borderWidth: number;
  contour: "on" | "off";
  shadow: "on" | "off";
  textColor: string;
  start: "click" | "hover" | "automatic";
  loopBehavior: "loop" | "replay" | "stop";
  playback: "normal" | "slow-motion" | "sound";
  focal: string;
  patternOverlay: "on" | "off";
  mask: "none" | "shape" | "svg";
}

const read = (p: Record<string, unknown>): VideoSettings => ({
  src: str(p["src"]),
  url: str(p["url"]),
  title: str(p["title"], "Untitled video"),
  poster: str(p["poster"]),
  autoplay: onOff(p["autoplay"]),
  loop: onOff(p["loop"]),
  showTitle: onOff(p["showTitle"]),
  playButtonSize: int(p["playButtonSize"], 56, 32, 96),
  controlsShow: oneOf(p["controlsShow"], ["hover", "never"], "hover"),
  fillColor: color(p["fillColor"], "#111111"),
  fillOpacity: int(p["fillOpacity"], 60, 0, 100),
  borderWidth: int(p["borderWidth"], 1, 0, 12),
  contour: onOff(p["contour"]),
  shadow: onOff(p["shadow"]),
  textColor: color(p["textColor"], "#f7f4ef"),
  start: oneOf(p["start"], ["click", "hover", "automatic"], "click"),
  loopBehavior: oneOf(p["loopBehavior"], ["loop", "replay", "stop"], "loop"),
  playback: oneOf(p["playback"], ["normal", "slow-motion", "sound"], "normal"),
  focal: str(p["focal"]),
  patternOverlay: onOff(p["patternOverlay"]),
  mask: oneOf(p["mask"], ["none", "shape", "svg"], "none"),
});

const applicable = (variant: Variant): Set<string> =>
  variant === "single" ? SINGLE : variant === "videobox" ? VIDEOBOX : TRANSPARENT;

const typeOf = (src: string): string =>
  /\.webm$/i.test(src) ? "video/webm" : /\.og[gv]$/i.test(src) ? "video/ogg" : "video/mp4";

const focalOf = (focal: string): string => {
  const s = focal.trim();
  return /^-?\d+(\.\d+)?%\s+-?\d+(\.\d+)?%$/.test(s) ? `;object-position:${s}` : "";
};

export const video: CitizenDef = {
  kind: "video",
  name: "Video",
  category: "Media",
  variants: [...VARIANTS],
  propSpecs: videoSpecs,
  defaults: () => ({
    src: "",
    url: "",
    title: "A film from the house",
    poster: "",
    autoplay: "off",
    loop: "off",
    showTitle: "on",
    playButtonSize: 56,
    controlsShow: "hover",
    fillColor: "#111111",
    fillOpacity: 60,
    borderWidth: 1,
    contour: "off",
    shadow: "off",
    textColor: "#f7f4ef",
    start: "click",
    loopBehavior: "loop",
    playback: "normal",
    focal: "",
    patternOverlay: "off",
    mask: "none",
  }),
  render: (p, v) => {
    const variant = (v ?? "single") as Variant;
    if (!VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "video": unknown variant "${v}" (known: ${VARIANTS.join(", ")})`);
    }
    const all = read(p as Record<string, unknown>);
    const keep = applicable(variant);
    const isBox = variant === "videobox";
    const scoped = Object.entries(all).filter(([k]) => keep.has(k));
    // Wix: "Border/Contour unavailable with a video mask" — a mask removes
    // both controls, so they write nothing into the masked bytes (dormancy).
    const masked = isBox && all.mask !== "none";
    const s = Object.fromEntries(scoped.filter(([k]) => !(masked && (k === "borderWidth" || k === "contour")))) as Partial<VideoSettings> & Record<string, unknown>;
    const settings = encodeSettings(s);
    const src = s.src ?? "";
    const title = s.title ?? "";
    const autoplayOn = !isBox && s.autoplay === "on";
    // the manual's second door: "Upload your own video or embed one from a
    // social network." Only the Single player documents the web-address field,
    // so the other variants never read it (dormancy, same as their siblings).
    const webAddress = variant === "single" ? (s.url ?? "").trim() : "";
    const ref = webAddress ? parseVideoAddress(webAddress) : null;
    const embed = ref
      ? videoEmbedUrl(ref, {
        autoplay: autoplayOn,
        muted: autoplayOn,
        loop: s.loop === "on",
        controls: s.controlsShow !== "never",
      })
      : "";
    const loopAttr = !isBox && s.loop === "on" ? " loop" : isBox && s.loopBehavior === "loop" ? " loop" : "";
    const autoAttr = autoplayOn || (isBox && s.start === "automatic") ? " autoplay muted" : "";
    const poster = s.poster ? ` poster="${esc(s.poster)}"` : "";
    const showTitle = isBox ? title.length > 0 : s.showTitle === "on" && title.length > 0;
    const titleLine = showTitle ? `\n  <p class="vd-title">${esc(title)}</p>` : "";
    const focal = isBox ? focalOf(s.focal ?? "") : "";
    const maskClass = isBox && s.mask !== "none" ? ` vd-masked vd-mask-${s.mask}` : "";
    const pattern = isBox && s.patternOverlay === "on" ? `\n    <span class="vd-pattern" aria-hidden="true"></span>` : "";
    const controls = !isBox && s.controlsShow === "hover";
    const playBtn = !embed && (controls || (isBox && s.start !== "automatic")) && src
      ? `\n    <button class="vd-play" type="button" aria-label="Play video">Play</button>`
      : "";
    const media = embed
      ? `<iframe class="vd-el vd-embed" src="${esc(embed)}" title="${esc(title || "Video")}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`
      : src
      ? `<video class="vd-el"${poster}${autoAttr}${loopAttr} playsinline preload="metadata" style="width:100%;display:block;${isBox && s.poster ? "object-fit:cover;" : ""}${focal}">\n      <source src="${esc(src)}" type="${typeOf(src)}">\n    </video>`
      : `<div class="vd-empty" role="img" aria-label="${esc(title || "A video, not yet added")}"><span class="vd-empty-mark" aria-hidden="true">&#9654;</span></div>`;
    const frameClass = `vd-frame vd-frame-${variant}${maskClass}${s.contour === "on" && !masked ? " vd-contour" : ""}${s.shadow === "on" ? " vd-shadow" : ""}`;
    // the fill belongs to the Single player's Design group; VideoBox dresses
    // its cover differently, so the non-scoped props never reach its bytes.
    const frameStyle = variant === "transparent"
      ? ""
      : isBox
      ? ` style="border-width:${s.borderWidth ?? 0}px;color:${s.textColor}"`
      : ` style="background:color-mix(in srgb, ${s.fillColor} ${s.fillOpacity}%, transparent);border-width:${s.borderWidth}px;color:${s.textColor}"`;
    const wrapStyle = isBox
      ? `color:${s.textColor}`
      : `--vd-play:${s.playButtonSize}px;color:${s.textColor}`;
    // the enhancement: controls + VideoBox behaviours. Static markup keeps the
    // player, poster and title; the script only adds the interaction Wix names.
    let script = "";
    if (src && !embed) {
      const parts: string[] = [];
      if (controls || (isBox && s.start !== "automatic")) {
        parts.push(`if(b)b.addEventListener("click",function(){if(v.paused){v.play().catch(function(){})}else{v.pause()}});function set(){if(b)b.textContent=v.paused?"Play":"Pause"}v.addEventListener("play",set);v.addEventListener("pause",set);`);
      }
      if (isBox && s.start === "hover") {
        parts.push(`r.addEventListener("mouseenter",function(){if(v.paused)v.play().catch(function(){})});r.addEventListener("mouseleave",function(){v.pause()});`);
      }
      if (isBox && s.start === "automatic") parts.push(`v.play().catch(function(){});`);
      if (isBox && s.loopBehavior === "replay") parts.push(`v.addEventListener("ended",function(){v.currentTime=0;v.play().catch(function(){})});`);
      if (isBox && s.playback === "slow-motion") parts.push(`v.playbackRate=0.5;`);
      if (isBox && s.playback === "sound") parts.push(`r.addEventListener("click",function(){v.muted=false});`);
      if (parts.length) {
        script = `\n  <script>(function(){var r=document.currentScript.closest(".nn-video");if(!r)return;var v=r.querySelector("video");if(!v)return;var b=r.querySelector(".vd-play");${parts.join("")}})();</script>`;
      }
    }
    return spine("video", `.nn-video {
  & .vd { margin: 0; }
  & .vd-title { margin: 0 0 10px; font-family: var(--display, Georgia, serif); font-size: 1.05rem; color: var(--vd-text, inherit); }
  & .vd-frame { position: relative; border-style: solid; border-color: var(--line, rgba(0,0,0,.14)); border-radius: 6px; overflow: hidden; }
  & .vd-frame-transparent { background: transparent; border: 0; }
  & .vd-el { aspect-ratio: 16 / 9; background: transparent; }
  & .vd-embed { display: block; width: 100%; border: 0; }
  & .vd-empty { aspect-ratio: 16 / 9; display: flex; align-items: center; justify-content: center; background: repeating-linear-gradient(45deg, transparent 0 10px, var(--accent-soft, rgba(0,0,0,.05)) 10px 20px); }
  & .vd-empty-mark { font-size: 1.4rem; opacity: .55; }
  & .vd-shadow { box-shadow: 0 14px 34px -18px rgba(0,0,0,.5); }
  & .vd-contour::after { content: ""; position: absolute; inset: 5px; border: 1px solid currentColor; border-radius: inherit; pointer-events: none; opacity: .55; }
  & .vd-masked.vd-mask-shape { border-radius: 999px; }
  & .vd-masked.vd-mask-svg { border-radius: 0; clip-path: polygon(50% 0, 100% 38%, 82% 100%, 18% 100%, 0 38%); }
  & .vd-pattern { position: absolute; inset: 0; pointer-events: none; background-image: repeating-linear-gradient(45deg, rgba(255,255,255,.08) 0 2px, transparent 2px 9px); }
  & .vd-play { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: var(--vd-play, 56px); height: var(--vd-play, 56px); border-radius: 50%; border: 1px solid currentColor; background: rgba(0,0,0,.45); color: inherit; font: .72rem/1 var(--label, system-ui, sans-serif); letter-spacing: .08em; cursor: pointer; opacity: 0; transition: opacity .2s; }
  & .vd-frame:hover .vd-play, & .vd-play:focus-visible { opacity: 1; }
  & .vd-frame-transparent .vd-play { position: static; transform: none; margin-top: 12px; opacity: 1; width: auto; height: auto; padding: 8px 16px; border-radius: 999px; }
}`)
      + `${titleLine}\n  <div class="vd" data-nn-settings="${settings}" style="${esc(wrapStyle)}">\n    <div class="${frameClass}"${frameStyle}>${pattern}\n    ${media}${playBtn}\n    </div>\n  </div>${script}\n${foot("video")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="video"')) {
      throw new WebnetesError(`citizen "video" extract: the data-component="video" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "video");
  },
};
