// shared/webnetes/catalog/citizens/popup.ts — the Popup citizen (Wix Studio's
// Layout Tools > Popups); the lightbox/modal element. Wix's control surface:
//  · Set Triggers: "Automatically display popup on Pages" Yes/No; when Yes, a
//    Delay slider in seconds; "How does the popup close?" — the X icon and the
//    Close button are independent toggles, and when BOTH are off a click
//    outside closes.
//  · Scheduling (+ Set schedule, start/end date-time) is offered only for an
//    automatically displayed popup.
//  · Overlay: black by default; Set Overlay toggles close-on-click; the
//    Inspector sets the overlay colour and opacity (0% removes the overlay).
//  · Wix's limits: at most one popup per page, and it displays once per visitor
//    on the first relevant page. The page-level limit is enforced by
//    pageModelFromRaw (validate.ts); the once-per-visitor rule is the small
//    enhancement script below (localStorage), while the static markup stays
//    meaningful with no script at all.
//
// The dialog is a native <dialog>: native focus trapping, Escape and a real
// modal layer. A manually-triggered popup renders its own opener button; an
// automatic one opens after the delay, inside the optional schedule window.
import { esc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { color, encodeSettings, int, onOff, oneOf, readSettings, str, token } from "./settings.ts";

const VARIANTS = ["modal"] as const;
type Variant = (typeof VARIANTS)[number];

const popupSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Popup title", description: "The one line the popup opens with — the reason it appeared." },
  { name: "body", tier: "recommended", type: "longtext", label: "Popup text", description: "The message inside the popup; a blank line starts a new paragraph." },
  { name: "autoDisplay", tier: "recommended", type: "enum", label: "Automatically display", options: ["no", "yes"], description: "No keeps a trigger button on the page; Yes opens the popup by itself." },
  { name: "delay", tier: "advanced", type: "range", label: "Delay", range: [0, 30], step: 1, unit: "s", whenVariant: "modal", description: "Automatic popups only — how many seconds pass before the popup appears." },
  { name: "schedule", tier: "advanced", type: "enum", label: "Set schedule", options: ["off", "on"], description: "Automatic popups only — show the popup between a start and an end." },
  { name: "scheduleStart", tier: "advanced", type: "text", label: "Start", description: "The schedule's start, as 2026-11-12T09:00 — the popup waits until then." },
  { name: "scheduleEnd", tier: "advanced", type: "text", label: "End", description: "The schedule's end, as 2026-11-19T18:00 — after it the popup stops appearing." },
  { name: "closeX", tier: "recommended", type: "enum", label: "X icon", options: ["on", "off"], description: "Shows the X in the corner; with the Close button off too, clicking outside closes." },
  { name: "closeButton", tier: "recommended", type: "enum", label: "Close button", options: ["on", "off"], description: "Shows a labelled Close button under the message." },
  { name: "overlayClose", tier: "advanced", type: "enum", label: "Set overlay", options: ["on", "off"], description: "Turns the dim overlay into a close target — a click on it closes the popup." },
  { name: "overlayColor", tier: "advanced", type: "color", label: "Overlay color", description: "The colour of the dim layer behind the popup; black by default." },
  { name: "overlayOpacity", tier: "advanced", type: "range", label: "Overlay opacity", range: [0, 100], step: 5, unit: "%", description: "How dark the overlay sits; 0% removes the overlay entirely." },
  { name: "openLabel", tier: "advanced", type: "text", label: "Trigger label", description: "The words on the page that open a manual popup." },
];

interface PopupSettings {
  heading: string;
  body: string;
  autoDisplay: "no" | "yes";
  delay: number;
  schedule: "on" | "off";
  scheduleStart: string;
  scheduleEnd: string;
  closeX: "on" | "off";
  closeButton: "on" | "off";
  overlayClose: "on" | "off";
  overlayColor: string;
  overlayOpacity: number;
  openLabel: string;
}

const read = (p: Record<string, unknown>): PopupSettings => ({
  heading: str(p["heading"], "A word before you go"),
  body: str(p["body"], "One honest note, kept short. It displays once per visitor, then leaves the page in peace."),
  autoDisplay: oneOf(p["autoDisplay"], ["no", "yes"], "no"),
  delay: int(p["delay"], 2, 0, 30),
  schedule: oneOf(p["schedule"], ["off", "on"], "off"),
  scheduleStart: str(p["scheduleStart"]),
  scheduleEnd: str(p["scheduleEnd"]),
  closeX: oneOf(p["closeX"], ["on", "off"], "on"),
  closeButton: oneOf(p["closeButton"], ["on", "off"], "on"),
  overlayClose: oneOf(p["overlayClose"], ["on", "off"], "on"),
  overlayColor: color(p["overlayColor"], "#000000"),
  overlayOpacity: int(p["overlayOpacity"], 60, 0, 100),
  openLabel: str(p["openLabel"], "Open the note"),
});

const AUTO_KEYS = new Set([
  "heading", "body", "autoDisplay", "delay", "schedule", "scheduleStart",
  "scheduleEnd", "closeX", "closeButton", "overlayClose", "overlayColor",
  "overlayOpacity",
]);
const MANUAL_KEYS = new Set([
  "heading", "body", "autoDisplay", "closeX", "closeButton", "overlayClose",
  "overlayColor", "overlayOpacity", "openLabel",
]);

const paragraphs = (body: string): string =>
  body.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join("\n        ");

export const popup: CitizenDef = {
  kind: "popup",
  name: "Popup",
  category: "Layout Tools",
  variants: [...VARIANTS],
  propSpecs: popupSpecs,
  defaults: () => ({
    heading: "A word before you go",
    body: "One honest note, kept short. It displays once per visitor, then leaves the page in peace.",
    autoDisplay: "no",
    delay: 2,
    schedule: "off",
    scheduleStart: "",
    scheduleEnd: "",
    closeX: "on",
    closeButton: "on",
    overlayClose: "on",
    overlayColor: "#000000",
    overlayOpacity: 60,
    openLabel: "Open the note",
  }),
  render: (p, v) => {
    const variant = (v ?? "modal") as Variant;
    if (!VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "popup": unknown variant "${v}" (known: ${VARIANTS.join(", ")})`);
    }
    const all = read(p as Record<string, unknown>);
    const auto = all.autoDisplay === "yes";
    const keep = auto ? AUTO_KEYS : MANUAL_KEYS;
    const s = Object.fromEntries(Object.entries(all).filter(([k]) => keep.has(k))) as Partial<PopupSettings> & Record<string, unknown>;
    const settings = encodeSettings(s);
    const key = "nn-popup-" + token(settings);
    // Wix: with both close affordances off, click-outside closes. Set Overlay
    // additionally makes the overlay a close target.
    const outside = s.overlayClose === "on" || (s.closeX === "off" && s.closeButton === "off");
    const xBtn = s.closeX === "on"
      ? `\n        <form method="dialog" class="pp-x-form"><button class="pp-x" type="submit" aria-label="Close popup">&times;</button></form>`
      : "";
    const closeBtn = s.closeButton === "on"
      ? `\n        <form method="dialog" class="pp-close-form"><button class="pp-close" type="submit">Close</button></form>`
      : "";
    const trigger = auto
      ? ""
      : `\n  <button class="pp-open" type="button">${esc(s.openLabel ?? "Open")}</button>`;
    const scheduleOn = auto && s.schedule === "on";
    const start = scheduleOn ? String(s.scheduleStart ?? "").trim() : "";
    const end = scheduleOn ? String(s.scheduleEnd ?? "").trim() : "";
    let script = "";
    {
      const guards: string[] = [];
      if (auto) {
        guards.push(`var t=setTimeout(open,${s.delay ?? 0}*1000);`);
        if (scheduleOn) {
          guards.push(`var st=${start ? `Date.parse(${JSON.stringify(start)})` : "0"},en=${end ? `Date.parse(${JSON.stringify(end)})` : "0"},now=Date.now();if((st&&now<st)||(en&&now>en))clearTimeout(t);`);
        }
      } else {
        guards.push(`if(o)o.addEventListener("click",open);`);
      }
      script = `\n  <script>(function(){var r=document.currentScript.closest(".nn-popup");if(!r)return;var d=r.querySelector("dialog");if(!d)return;var o=r.querySelector(".pp-open");var key=${JSON.stringify(key)},seen=false;try{seen=localStorage.getItem(key)==="1"}catch(e){}function remember(){try{localStorage.setItem(key,"1")}catch(e){}}function open(){${auto ? "if(seen)return;" : ""}try{d.showModal()}catch(e){d.setAttribute("open","")}${auto ? "remember();" : ""}}${guards.join("")}d.addEventListener("click",function(e){if(e.target===d&&${outside ? "true" : "false"})d.close()});})();</script>`;
    }
    return spine("popup", `.nn-popup {
  & { --pp-ov: ${s.overlayColor ?? "#000000"}; --pp-ov-op: ${s.overlayOpacity ?? 60}%; }
  & .pp-open { display: inline-block; margin: 0; padding: 0 0 2px; border: 0; border-bottom: 1px solid currentColor; background: none; color: inherit; font: inherit; cursor: pointer; }
  & .pp-open:hover { color: var(--accent, currentColor); }
  & .pp-dialog { width: min(560px, calc(100vw - 32px)); margin: auto; padding: 0; border: 1px solid var(--line, rgba(0,0,0,.16)); border-radius: 10px; background: var(--paper, #fff); color: var(--ink, #161616); box-shadow: 0 30px 80px -30px rgba(0,0,0,.5); }
  & .pp-dialog::backdrop { background: color-mix(in srgb, var(--pp-ov, #000) var(--pp-ov-op, 60%), transparent); }
  & .pp-box { position: relative; padding: 30px 30px 26px; }
  & .pp-title { margin: 0 0 10px; font-family: var(--display, Georgia, serif); font-weight: 400; font-size: 1.4rem; line-height: 1.15; }
  & .pp-body p { margin: 0 0 10px; line-height: 1.7; font-size: .97rem; color: var(--soft, rgba(0,0,0,.72)); }
  & .pp-body p:last-child { margin-bottom: 0; }
  & .pp-x-form { position: absolute; top: 10px; right: 10px; margin: 0; }
  & .pp-x { width: 30px; height: 30px; border: 0; border-radius: 50%; background: none; color: inherit; font-size: 1.2rem; line-height: 1; cursor: pointer; }
  & .pp-x:hover { background: var(--accent-soft, rgba(0,0,0,.06)); }
  & .pp-close-form { margin: 18px 0 0; }
  & .pp-close { padding: 9px 20px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: none; color: inherit; font: .82rem var(--label, system-ui, sans-serif); letter-spacing: .06em; cursor: pointer; }
  & .pp-close:hover { border-color: var(--accent, currentColor); color: var(--accent, currentColor); }
  @media (max-width: 559px) { & .pp-box { padding: 24px 20px 20px; } }
}`)
      + `${trigger}\n  <dialog class="pp-dialog" data-nn-settings="${settings}" aria-label="${esc(String(s.heading ?? "Popup"))}">\n    <div class="pp-box">${xBtn}\n        <h2 class="pp-title">${esc(String(s.heading ?? ""))}</h2>\n        <div class="pp-body">\n        ${paragraphs(String(s.body ?? ""))}\n        </div>${closeBtn}\n    </div>\n  </dialog>${script}\n${foot("popup")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="popup"')) {
      throw new WebnetesError(`citizen "popup" extract: the data-component="popup" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "popup");
  },
};
