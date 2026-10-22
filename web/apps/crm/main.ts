// web/apps/crm/main.ts — the CRM lead workspace (Phase 5 port).
// Faithful port of the deleted brand crm.js asset (sales-ops rewrite v2,
// 2026-10-01; git history keeps it): identical DOM ids, message strings, chip
// labels, column registry, sort rules, 350 ms save debounce, save-pill states,
// offline-outbox branch and edge cases — only the module system and types
// changed. Priya's §18 laws hold: crm has NO auth dialog — signed-out renders
// the inline #auth-panel (wired by brand auth.js, which loads BEFORE this
// bundle); `body[data-crm-open]` semantics live in auth.js/style.css and are
// only touched through the same two statements the original had.
//
// Shared vocabulary (anti-drift law): the stage/priority unions and
// LEAD_STAGE_RANK come from shared/mod.ts. The kanban DISPLAY order
// (new → lost) stays local — shared LEAD_STAGES is rank order (paying → lost);
// both induce the identical sort order, and the original's unknown-stage
// fallback (rank 9) is preserved by stageRank() below.
//
// Data: rows arrive merged (seed + D1 overlay) from /api/admin/crm/leads and
// from the nn-crm-cache-v3 localStorage copy. leadRowFromRaw() parses them
// through the shared Lead model, with a lenient fallback for rows the model
// rejects — the original rendered ANY JSON it was handed, and behavior-first
// means odd rows must still render (see the hydrate notes).

/// <reference path="../../shared/globals.d.ts" />
/// <reference lib="dom" />

// Browser-only bundle: brand auth.js publishes window.NN_AUTH before this
// module runs; `window.*` is the ported source's own idiom.
// deno-lint-ignore-file no-window no-window-prefix

import {
  interactionFromRaw,
  INTERACTION_PLATFORMS,
  INTERACTION_PLATFORM_LABELS,
  isLeadStage,
  isObj,
  leadFromRaw,
  LEAD_PRIORITIES,
  LEAD_STAGE_RANK,
  type Interaction,
  type InteractionPlatform,
  type LeadPriority,
  type LeadStage,
} from "../../../shared/mod.ts";
import {
  discoverAdapter,
  type WebnetesStorefront,
  webnetesStorefrontFromRaw,
} from "../../../shared/webnetes.ts";
import {
  WEBNETES_GALLERY_LAYOUTS,
  type WebnetesGalleryLayout,
} from "../../../shared/models/webnetes.ts";
import { applyStorefrontWithParts } from "../../../shared/components/parts.ts";
import { NAVBAR_VARIANTS } from "../../../shared/components/navbar.ts";
import { HERO_VARIANTS } from "../../../shared/components/hero.ts";

const HOST = (() => {
  try { return localStorage.getItem("nn-crm-api") || window.NN_AUTH_HOST || "https://auth.nanonetes.com"; }
  catch { return window.NN_AUTH_HOST || "https://auth.nanonetes.com"; }
})();
// the harness sets nn-crm-api to point us at a local stub — also gates the
// external favicon fetches so offline tooling stays quiet
const TEST_MODE = (() => { try { return !!localStorage.getItem("nn-crm-api"); } catch { return false; } })();
const PAGE = 200;

// ---- the pipeline (colour carries meaning — the Stroop discipline) --------
// Local kanban DISPLAY order (new → lost). Ids are compile-checked against
// the shared LeadStage union; the shared LEAD_STAGES tuple is rank-ordered
// (paying first), NOT display order, so the display list stays local.
// COLOR LAW (2026-10-10): stages own the COOL family — one hue, slate→green,
// deepening as the sale matures; lost is gray (dead, not urgent). Priorities
// own the WARM family — red/amber/gray urgency only. The families never share
// a hue, so a stage chip can never be mistaken for a priority chip.
// BUILT-INS stay compile-checked against the shared union; the RUNTIME lists
// are data (D1 crm_vocab, edited from the column header) merged over these.
const BUILTIN_STAGES = [
  { id: "new",         label: "New",         sw: "var(--soft)" },
  { id: "queued",      label: "Queued",      sw: "var(--stim-blue)" },
  { id: "contacted",   label: "Contacted",   sw: "#0E7490" },
  { id: "negotiating", label: "Negotiating", sw: "#0F766E" },
  { id: "built",       label: "Site built",  sw: "var(--stim-green)" },
  { id: "paying",      label: "Paying",      sw: "#166534" },
  { id: "lost",        label: "Lost",        sw: "var(--mark)" },
] as const satisfies ReadonlyArray<{ id: LeadStage; label: string; sw: string }>;

type VocabValue = { id: string; label: string; sw: string };
let STAGES: VocabValue[] = [...BUILTIN_STAGES];

type StageMeta = { readonly id: string; readonly label: string; readonly sw: string };
let STAGE_BY_ID: Readonly<Record<string, StageMeta>> = Object.fromEntries(
  STAGES.map((s) => [s.id, s] as const),
);

// Shared union for the priority vocabulary; local display consts keep the
// labels/sort order the UI renders.
const BUILTIN_PRIORITIES = [
  { id: "high", label: "High", sw: "var(--stim-red)" },
  { id: "normal", label: "Normal", sw: "#B45309" },
  { id: "low", label: "Low", sw: "var(--mark)" },
] as const satisfies ReadonlyArray<{ id: LeadPriority; label: string; sw: string }>;
let PRIORITIES: VocabValue[] = [...BUILTIN_PRIORITIES];
let PRIORITIES_BY_ID: Readonly<Record<string, VocabValue>> = Object.fromEntries(PRIORITIES.map((p) => [p.id, p] as const));

// apply the fetched vocabulary over the built-ins: same id → override label +
// color; new ids → appended (rank-ordered). Then rebuild the lookup maps and
// repaint — every surface (chips, kanban, dropdowns, filters) reads these.
function applyVocab(vocab: { stage?: VocabValue[]; priority?: VocabValue[] }): void {
  const merge = (base: VocabValue[], over?: VocabValue[]): VocabValue[] => {
    if (!over || !over.length) return base;
    const merged = base.map((b) => {
      const o = over.find((x) => x.id === b.id);
      return o ? { id: b.id, label: o.label || b.label, sw: o.sw || b.sw } : b;
    });
    for (const o of [...over].sort((a, b) => (a.sw === b.sw ? 0 : 0))) if (!merged.some((m) => m.id === o.id)) merged.push(o);
    return merged;
  };
  STAGES = merge([...BUILTIN_STAGES], vocab.stage);
  PRIORITIES = merge([...BUILTIN_PRIORITIES], vocab.priority);
  STAGE_BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s] as const));
  PRIORITIES_BY_ID = Object.fromEntries(PRIORITIES.map((p) => [p.id, p] as const));
  PRI_RANK = Object.fromEntries(PRIORITIES.map((p, i) => [p.id, i] as const));
  renderAll();
}

async function loadVocab(): Promise<void> {
  if (TEST_MODE) return;
  try {
    const r = await fetch(HOST + "/api/admin/crm/vocab", { credentials: "include" });
    if (!r.ok) return; // built-ins carry the day when the vocab is unreachable
    const j = (await r.json()) as { vocab?: { stage?: { id: string; label: string; color: string }[]; priority?: { id: string; label: string; color: string }[] } };
    const stage = (j.vocab?.stage || []).map((v) => ({ id: v.id, label: v.label, sw: v.color || "var(--soft)" }));
    const priority = (j.vocab?.priority || []).map((v) => ({ id: v.id, label: v.label, sw: v.color || "var(--soft)" }));
    const next: { stage?: VocabValue[]; priority?: VocabValue[] } = {};
    if (stage.length) next.stage = stage;
    if (priority.length) next.priority = priority;
    if (next.stage || next.priority) applyVocab(next);
  } catch { /* built-ins carry the day */ }
}

// The old local STAGE_RANK was { new:0 … lost:6 } in display order. The shared
// LEAD_STAGE_RANK numbers differ but induce the IDENTICAL total order
// (paying < built < negotiating < queued < contacted < new < lost; lost last),
// which is all the sort comparators observe. Unknown/missing stages keep the
// original `?? 9` fallback.
const stageRank = (s: string | undefined): number =>
  s !== undefined && isLeadStage(s) ? LEAD_STAGE_RANK[s] : 9;

// Same mapping as the original literal { high:0, normal:1, low:2 } — derived
// from the shared union order so there is one source per fact.
let PRI_RANK: Readonly<Record<string, number>> = Object.fromEntries(
  PRIORITIES.map((p, i) => [p.id, i] as const),
);

// ---- icons (inline, zero dependencies) ------------------------------------
const NN_MARK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%231D1D1B'/%3E%3Cpath d='M19 47V27a13 13 0 0 1 26 0v20' stroke='%23F5F5F1' stroke-width='10' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";
const IC = {
  wa: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>`,
  tel: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>`,
  ig: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none"/></svg>`,
  maps: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>`,
  mail: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 6.5 9 6.5 9-6.5"/></svg>`,
  globe: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.7 2.6 4.2 6 4.2 9.5s-1.5 6.9-4.2 9.5c-2.7-2.6-4.2-6-4.2-9.5S9.3 5.1 12 2.5Z"/></svg>`,
  fb: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.6l.4-3h-3V9.1c0-.87.24-1.46 1.49-1.46h1.6V4.95c-.28-.04-1.23-.12-2.34-.12-2.32 0-3.9 1.41-3.9 4v2.17H7.7v3h2.65v7Z"/></svg>`,
  ln: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 5a1.94 1.94 0 1 1-3.88 0 1.94 1.94 0 0 1 3.88 0ZM3.4 8.5h3.16V21H3.4Zm5.72 0h3.03v1.65h.04c.42-.79 1.46-1.93 3.35-1.93 2.5 0 3.9 1.63 3.9 4.72V21h-3.15v-6.5c0-1.55-.55-2.6-1.94-2.6-1.06 0-1.69.71-1.97 1.4-.1.24-.12.58-.12.92V21H9.12Z"/></svg>`,
  practo: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#E4573D"/><text x="12" y="17" text-anchor="middle" font-family="Arial, sans-serif" font-size="13.5" font-weight="700" fill="#fff">p</text></svg>`,
  x: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>`,
  grip: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>`,
  open: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/></svg>`,
  pencil: (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Zm-2.83 5.17 4 4"/></svg>`,
};

// ---- tiny dom + format helpers --------------------------------------------
// $ and el stay generic over the tag so the ported call sites keep their
// element-typed members (input.value, button.disabled, …) with zero runtime
// change — the casts are compile-time only, exactly like the old JS assumed.
const $ = <T extends HTMLElement = HTMLElement>(id: string): T | null =>
  document.getElementById(id) as T | null;
const el = <T extends keyof HTMLElementTagNameMap>(
  tag: T,
  cls?: string,
  text?: unknown,
): HTMLElementTagNameMap[T] => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = String(text);
  return n;
};
const esc = (s: unknown): string => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])!);
const digitsOf = (s?: string | null): string => (s || "").replace(/[^0-9]/g, "");
const phoneFull = (s?: string | null): string => { const d = digitsOf(s); return d ? (d.length === 10 ? "91" + d : d) : ""; };
const waLink = (s?: string | null): string | null => { const f = phoneFull(s); return f ? "https://wa.me/" + f : null; };
const telLink = (s?: string | null): string | null => { const f = phoneFull(s); return f ? "tel:+" + f : null; };
const external = (u: unknown): string | null => {
  const s = String(u || "").trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^@|instagram\.com/i.test(s)) return "https://instagram.com/" + s.replace(/^@/, "").replace(/^.*instagram\.com\//i, "");
  return "https://" + s.replace(/^\/+/, "");
};
const hostOf = (u: unknown): string => { try { return new URL(external(u) as string).hostname.replace(/^www\./, ""); } catch { return ""; } };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const todayISO = (): string => {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};
const fmtDate = (iso: unknown): string => {
  if (!iso) return "";
  const [y, m, d] = String(iso).split("-");
  if (!y || !m || !d) return String(iso);
  return +d + " " + String(MONTHS[+m - 1]);
};
const inr = (n: unknown): string => "₹" + Number(n || 0).toLocaleString("en-IN");
const dueState = (l: LeadRow): "overdue" | "today" | "future" | null => {
  if (!l.nextFollowUp) return null;
  const t = todayISO();
  if (l.nextFollowUp < t) return "overdue";
  if (l.nextFollowUp === t) return "today";
  return "future";
};
const isDue = (l: LeadRow): boolean => { const d = dueState(l); return d === "overdue" || d === "today"; };
const nameKey = (s: unknown): string => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const phone10 = (s?: string | null): string => { const d = digitsOf(s); return d.length >= 10 ? d.slice(-10) : (d.length ? d : ""); };

// ---- the lead row shape -----------------------------------------------------
// One CRM lead as the app actually touches it: the merged ocean shape plus the
// open index every typed cell / sort key / dynamic field reads through. Rows
// are MUTATED in place (editLead, undo, cross-tab merges), so nothing here is
// readonly. Declared members model the well-formed API row; the index signature
// keeps every dynamic read (l[col.field], patch keys, sort keys) legal, with
// the same coercive guards (`||`, `+`, String()) the original JS relied on.
interface LeadRow {
  id: string;
  name?: string;
  business?: string;
  profession?: string;
  city?: string;
  rating?: string;
  phone?: string;
  instagram?: string;
  website?: string;
  facebook?: string;
  linkedin?: string;
  practo?: string;
  email?: string;
  digitalGap?: string;
  pitch?: string;
  notes?: string;
  source?: string;
  stage?: string;
  priority?: string;
  value?: number;
  nextFollowUp?: string | null;
  lastContact?: string | null;
  edited?: boolean | number;
  [field: string]: unknown;
}

// Parse one row through the shared Lead model — the compile-time contract the
// worker serves. Rows the model rejects (legacy cache entries, hand-made D1
// overlays, fields beyond schema bounds) fall back to the raw object with
// defaults only where a declared member would be missing: every consumer here
// already guards with `||`/truthiness, so odd rows render exactly as the
// original rendered them instead of throwing.
function leadRowFromRaw(raw: unknown): LeadRow {
  try {
    // Shallow copy of the parsed model row: same shape the old code held (the
    // raw object itself) — reads/writes hit the copy identically.
    const row: LeadRow = { ...leadFromRaw(raw) };
    // The source read `edited` truthily (fillDrawer's "edited · " prefix);
    // keep that exact truthiness instead of the model's strict 1/true rule.
    if (isObj(raw)) row.edited = Boolean(raw["edited"]);
    return row;
  } catch {
    return lenientRow(raw);
  }
}
function lenientRow(raw: unknown): LeadRow {
  const o = isObj(raw) ? raw : {};
  const row: LeadRow = {
    id: typeof o["id"] === "string" ? o["id"] : o["id"] == null ? "" : String(o["id"]),
    name: "", business: "", profession: "", city: "", rating: "", phone: "",
    instagram: "", website: "", facebook: "", linkedin: "", practo: "", email: "",
    digitalGap: "", pitch: "", notes: "", source: "", stage: "", priority: "",
    value: 0, nextFollowUp: null, lastContact: null, edited: false,
  };
  return Object.assign(row, o);
}

// ---- state -----------------------------------------------------------------
const state = {
  leads: new Map<string, LeadRow>(), // id → lead
  view: "table" as "table" | "pipeline",
  shown: PAGE,
  f: { q: "", stage: "", priority: "", city: "", due: false },
  valueFilters: {} as Record<string, string[]>,
  sort: { key: "", dir: 1 },
  selected: "",              // drawer lead id
  admin: false,
};
// ---- W1 multi-select (Notion/GitHub-Projects model) -----------------------
// plain click = select this row alone · Ctrl/Cmd+click = toggle · Shift+click =
// range from the anchor. The bar offers bulk stage/priority/export/delete.
const sel = new Set<string>();
let selAnchor: string | null = null;
// ---- W2 interaction timeline cache ----------------------------------------
const interactions = new Map<string, Interaction[]>();
type Patch = Record<string, unknown>;
type OutboxItem = { id: string; patch: Patch };
type Timer = ReturnType<typeof setTimeout> | 0;
const pending = new Map<string, { patch: Patch; timer: Timer }>(); // id → debounced saves
const outbox: OutboxItem[] = [];
const undoStack: { id: string; inverse: Patch }[] = []; // Ctrl+Z material
type CellRef = { id: string; colId: string };
let editingCell: CellRef | null = null; // while a cell editor is open
let cursor: CellRef | null = null;      // the focused cell

const bc: BroadcastChannel | null = ("BroadcastChannel" in window) ? new BroadcastChannel("nn-crm") : null;

// ---- columns: the registry + per-user layout prefs --------------------------
// Every column is typed; widths/order/visibility are YOUR layout, persisted
// locally per device (nn-crm-prefs). Lead is pinned first — the anchor.
type ColType = "lead" | "links" | "nn" | "select" | "date" | "money" | "location" | "url" | "text";
type MenuOption = { readonly id: string; readonly label: string; readonly sw: string };
interface ColDef {
  readonly id: string;
  readonly label: string;
  readonly type: ColType;
  readonly w: number;
  readonly min: number;
  readonly max: number;
  readonly pinned?: boolean;
  readonly opts?: readonly MenuOption[];
  readonly field?: string;
  readonly hidden?: boolean;
}
const COLS: readonly ColDef[] = [
  { id: "lead",     label: "Lead",       type: "lead",   w: 250, min: 150, max: 480, pinned: true },
  { id: "hyperlinks", label: "HyperLinks", type: "links", w: 196, min: 160, max: 340 },
  { id: "nanonetes", label: "Nanonetes", type: "nn",     w: 104, min: 84,  max: 150 },
  { id: "stage",    label: "Stage",      type: "select", w: 116, min: 92,  max: 180, opts: STAGES, field: "stage" },
  { id: "priority", label: "Priority",   type: "select", w: 102, min: 86,  max: 160, opts: PRIORITIES, field: "priority" },
  { id: "nextFollowUp", label: "Follow-up", type: "date", w: 114, min: 96, max: 170, field: "nextFollowUp" },
  { id: "value",    label: "Value",      type: "money",  w: 96,  min: 74,  max: 160, field: "value" },
  { id: "location", label: "Location",   type: "location", w: 172, min: 116, max: 300, field: "city" },
  { id: "profession", label: "Profession", type: "text", w: 148, min: 90,  max: 260, field: "profession" },
  { id: "source",   label: "Source",     type: "text",   w: 124, min: 80,  max: 220, field: "source" },
  { id: "business", label: "Business",   type: "text",   w: 160, min: 90,  max: 300, field: "business", hidden: true },
  { id: "phone",    label: "Phone",      type: "text",   w: 118, min: 90,  max: 170, field: "phone", hidden: true },
  { id: "rating",   label: "Rating",     type: "text",   w: 76,  min: 58,  max: 120, field: "rating", hidden: true },
  { id: "digitalGap", label: "Digital gap", type: "text", w: 170, min: 90, max: 340, field: "digitalGap", hidden: true },
  { id: "pitch",    label: "Pitch",      type: "text",   w: 200, min: 90,  max: 420, field: "pitch", hidden: true },
  { id: "instagram", label: "Instagram", type: "url",    w: 150, min: 90,  max: 280, field: "instagram", hidden: true },
  { id: "website",  label: "Website",    type: "url",    w: 170, min: 90,  max: 300, field: "website", hidden: true },
  { id: "linkedin", label: "LinkedIn",   type: "url",    w: 150, min: 90,  max: 280, field: "linkedin", hidden: true },
  { id: "practo",   label: "Practo",     type: "url",    w: 150, min: 90,  max: 280, field: "practo", hidden: true },
  { id: "facebook", label: "Facebook",   type: "url",    w: 150, min: 90,  max: 280, field: "facebook", hidden: true },
  { id: "email",    label: "Email",      type: "text",   w: 170, min: 90,  max: 280, field: "email", hidden: true },
  { id: "lastContact", label: "Last contact", type: "date", w: 118, min: 96, max: 170, field: "lastContact", hidden: true },
  { id: "notes",    label: "Notes",      type: "text",   w: 240, min: 100, max: 520, field: "notes", hidden: true },
];
const COL_BY_ID: Readonly<Record<string, ColDef>> = Object.fromEntries(COLS.map((c) => [c.id, c] as const));

type Prefs = { order: string[]; hidden: string[] | null; w: Record<string, number>; density: string };
const PREFS_KEY = "nn-crm-prefs-v1";
let prefs: Prefs = { order: [], hidden: null, w: {}, density: "compact" };
try { const p = JSON.parse(localStorage.getItem(PREFS_KEY) as string); if (p && Array.isArray(p.order)) prefs = { ...prefs, ...p }; } catch { /* corrupt/unavailable prefs: keep defaults */ }
const savePrefs = (): void => { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* storage full/disabled: prefs stay in memory */ } };

function orderedCols(): string[] {
  const known = prefs.order.filter((id) => COL_BY_ID[id]);
  for (const c of COLS) if (!known.includes(c.id)) known.push(c.id);
  const leadFirst = known.filter((id) => COL_BY_ID[id]!.pinned);
  return [...leadFirst, ...known.filter((id) => !COL_BY_ID[id]!.pinned)];
}
// hidden = null → the registry's defaults; any user toggle materializes the list
const isHidden = (id: string): boolean => (prefs.hidden === null ? !!COL_BY_ID[id]!.hidden : prefs.hidden.includes(id));
function setHidden(id: string, hide: boolean): void {
  const cur = orderedCols().filter((x) => x !== id && isHidden(x));
  prefs.hidden = hide ? [...cur, id] : cur;
  savePrefs();
}
const colWidth = (c: ColDef): number => Math.max(c.min, Math.min(c.max, prefs.w[c.id] ?? c.w));
function visibleCols(): ColDef[] { return orderedCols().filter((id) => !isHidden(id)).map((id) => COL_BY_ID[id]!); }

// ---- persistence: pill, cache, outbox --------------------------------------
function pill(kind: "saving" | "saved" | "offline" | "", detail?: number): void {
  const p = $("save-pill");
  if (!p) return;
  const t = new Date();
  const hh = String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0");
  if (kind === "saving") { p.dataset.state = "saving"; p.textContent = "Saving…"; }
  else if (kind === "saved") { p.dataset.state = "saved"; p.textContent = "Saved · " + hh; }
  else if (kind === "offline") { p.dataset.state = "offline"; p.textContent = "Offline — " + detail + " queued"; }
  else { p.dataset.state = ""; p.textContent = "Live"; }
}

const CACHE_KEY = "nn-crm-cache-v3", OUTBOX_KEY = "nn-crm-outbox-v3";
const store = (k: string, v: unknown): void => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full/disabled: cache write skipped */ } };
const load_ = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) as string); } catch { return null; } };
let cacheTimer: Timer = 0;
function cacheWrite(): void {
  clearTimeout(cacheTimer);
  cacheTimer = setTimeout(() => store(CACHE_KEY, { ts: Date.now(), leads: [...state.leads.values()] }), 1200);
}

function queueSave(id: string, patch: Patch): void {
  const p = pending.get(id) || { patch: {}, timer: 0 };
  Object.assign(p.patch, patch);
  clearTimeout(p.timer);
  p.timer = setTimeout(() => sendPatch(id), 350);
  pending.set(id, p);
  pill("saving");
  cacheWrite();
}

function patchRequest(id: string, patch: Patch, keepalive?: boolean): Promise<Response> {
  return fetch(HOST + "/api/admin/crm/leads/" + encodeURIComponent(id), {
    method: "PATCH",
    credentials: "include",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(patch),
    keepalive: !!keepalive,
  });
}

async function sendPatch(id: string): Promise<void> {
  const p = pending.get(id);
  if (!p) return;
  pending.delete(id);
  try {
    const r = await patchRequest(id, p.patch);
    if (!r.ok) throw new Error("HTTP " + r.status);
    if (outbox.length === 0 && pending.size === 0) pill("saved");
    else if (outbox.length === 0) pill("saving");
    bc && bc.postMessage({ type: "patch", id, patch: p.patch });
  } catch (e) {
    // A 4xx (minus timeouts/limits) is permanent — the server rejected THIS
    // patch. Re-queueing it would poison the outbox and flip the badge to
    // "Offline" on every load (the Ld413wi lesson). Network/5xx still queues.
    const msg = (e as Error).message || "";
    const m = msg.match(/^HTTP (4\d\d)$/);
    if (m && m[1] !== "408" && m[1] !== "429") { toast("Change rejected by the server (" + m[1] + ") — not queued."); pill("saved"); return; }
    outbox.push({ id, patch: p.patch });
    store(OUTBOX_KEY, outbox);
    pill("offline", outbox.length);
  }
}

async function flushOutbox(): Promise<void> {
  if (!state.admin || outbox.length === 0) return;
  const batch = outbox.splice(0, outbox.length);
  for (const item of batch) {
    try {
      const r = await patchRequest(item.id, item.patch);
      if (!r.ok) {
        // same poison-pill guard: permanent 4xx drops the item instead of
        // retrying it on every load forever
        if (r.status >= 400 && r.status < 500 && r.status !== 408 && r.status !== 429) continue;
        throw new Error("HTTP " + r.status);
      }
    } catch { outbox.push(item); }
  }
  store(OUTBOX_KEY, outbox);
  if (outbox.length === 0) { pill("saved"); toast("Back online — every queued change is saved."); }
  else pill("offline", outbox.length);
}

// flush before the tab goes anywhere — a change made must never be lost
function flushNow(): void {
  for (const [id, p] of pending) { clearTimeout(p.timer); sendPatch(id); }
}
window.addEventListener("pagehide", flushNow);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushNow(); });
window.addEventListener("online", flushOutbox);

if (bc) bc.addEventListener("message", (ev: MessageEvent) => {
  const { type, id, patch } = (ev.data || {}) as { type?: string; id?: string; patch?: Patch };
  if (type !== "patch" || !id) return;
  const lead = state.leads.get(id);
  if (!lead) return;
  Object.assign(lead, patch);
  if (editingCell) return; // editor open: merge silently, rerender on commit
  renderAll();
  if (state.selected === id) fillDrawer(lead, true);
});

// ---- auth + load ------------------------------------------------------------
function say(msg: string): void {
  const note = $("crm-gate-note")!;
  note.hidden = false;
  note.textContent = msg;
}

/** /api/me over the SSO cookie — the merged row comes back as { user }. */
type Me = { email?: string; isAdmin?: boolean } | null;

async function cookieMe(): Promise<Me> {
  try {
    const r = await fetch(HOST + "/api/me", { credentials: "include" });
    if (!r.ok) return null;
    return ((await r.json()) as { user?: Me }).user || null;
  } catch { return null; }
}

async function load(): Promise<void> {
  let me = await cookieMe();
  if (!me && window.NN_AUTH && window.NN_AUTH.user) {
    try {
      // The real identity is a Firebase Auth User (a superset); the ambient
      // globals.d.ts models the narrow shared surface and is owned by another
      // agent this wave, so the bearer mint casts to the one method it needs.
      const token = await (window.NN_AUTH.user as unknown as { getIdToken(): Promise<string> }).getIdToken();
      await fetch(HOST + "/api/me", {
        method: "POST",
        headers: { authorization: "Bearer " + token },
        credentials: "include",
      });
      me = await cookieMe();
    } catch { /* fall through to the gate */ }
  }
  if (!me) {
    // Firebase signed out: if the CRM was open, reset to the sign-in screen;
    // otherwise reveal the panel — it IS the sign-in screen.
    delete document.body.dataset.crmOpen;
    const panel = document.getElementById("auth-panel");
    if (panel) panel.hidden = false;
    return;
  }
  if (!me.isAdmin) {
    // Product decision (Priya, 2026-10-05 — closes the crash-for-crash flag in
    // report 018 §3): a signed-in non-admin sees the refusal wall. The original
    // threw ReferenceError("panel is not defined") here, leaving non-admins a
    // silent blank gate; the port preserved that byte-for-byte until now.
    delete document.body.dataset.crmOpen;
    const panel = document.getElementById("auth-panel");
    if (panel) panel.hidden = true;
    say("This account does not carry the administrator claim — the CRM stays closed, server-side.");
    return;
  }

  state.admin = true;
  const savedOutbox = load_(OUTBOX_KEY);
  if (Array.isArray(savedOutbox)) outbox.push(...(savedOutbox as OutboxItem[]));

  const cached: unknown = load_(CACHE_KEY);
  if (isObj(cached) && Array.isArray(cached["leads"]) && (cached["leads"] as unknown[]).length) {
    hydrate(cached["leads"] as unknown[]);
    show();
    flushOutbox();
  }

  let res: Response;
  try { res = await fetch(HOST + "/api/admin/crm/leads", { credentials: "include" }); }
  catch (e) {
    if (!cached) say("Could not reach the API: " + (e as Error).message);
    else toast("Offline — showing saved data; changes queue until the API answers.");
    return;
  }
  if (res.status === 403) { say("The server refused: this session is not an administrator."); return; }
  if (!res.ok) { say("The API returned " + res.status + "."); return; }
  const data = (await res.json()) as { leads?: unknown[] };
  await loadVocab(); // the vocabulary colors/labels before the table paints
  hydrate(data.leads || []);
  show();
  store(CACHE_KEY, { ts: Date.now(), leads: data.leads || [] });
  flushOutbox();
}

function hydrate(rows: readonly unknown[]): void {
  state.leads = new Map(rows.map((row) => {
    const lead = leadRowFromRaw(row);
    return [lead.id, lead] as const;
  }));
}

function show(): void {
  document.body.dataset.crmOpen = "1";
  const panel = document.getElementById("auth-panel");
  if (panel) panel.hidden = true;
  $("crm-gate")!.hidden = true;
  $("crm-shell")!.hidden = false;
  applyDensity();
  renderAll();
}

// ---- filtering + sorting ----------------------------------------------------
function visibleLeads(): LeadRow[] {
  const f = state.f;
  const q = f.q.toLowerCase();
  let rows = [...state.leads.values()];
  for (const [colId, allowed] of Object.entries(state.valueFilters)) {
    if (!allowed.length) continue;
    rows = rows.filter((l) => allowed.includes(String((l as unknown as Record<string, unknown>)[colId] ?? "")));
  }
  if (f.stage) rows = rows.filter((l) => l.stage === f.stage);
  if (f.priority) rows = rows.filter((l) => (l.priority || "normal") === f.priority);
  if (f.city) rows = rows.filter((l) => (l.city || "") === f.city);
  if (f.due) rows = rows.filter((l) => isDue(l) && l.stage !== "paying" && l.stage !== "lost");
  if (q) rows = rows.filter((l) => {
    const hay = [l.name, l.business, l.profession, l.city, l.phone, l.notes, l.digitalGap, l.pitch, l.source, l.instagram, l.website]
      .join(" ").toLowerCase() + " " + digitsOf(l.phone);
    return hay.includes(q);
  });
  const { key, dir } = state.sort;
  if (key) {
    rows.sort((a, b) => {
      let c = 0;
      if (key === "stage") c = stageRank(a.stage) - stageRank(b.stage);
      else if (key === "priority") c = (PRI_RANK[a.priority ?? ""] ?? 1) - (PRI_RANK[b.priority ?? ""] ?? 1);
      else if (key === "value") c = (+a.value! || 0) - (+b.value! || 0);
      else if (key.startsWith("link:")) {
        const f = key.slice(5);
        const av = linkSortValue(a, f), bv = linkSortValue(b, f);
        c = av < bv ? -1 : av > bv ? 1 : 0;
      } else if (key === "nn") c = (isNanonetesSite(a) ? 0 : 1) - (isNanonetesSite(b) ? 0 : 1);
      else if (key === "nextFollowUp" || key === "lastContact") {
        const A = String(a[key] || "9999"), B = String(b[key] || "9999");
        c = A < B ? -1 : A > B ? 1 : 0;
      } else c = String(a[key] || "").localeCompare(String(b[key] || ""));
      return c * dir;
    });
  } else {
    rows.sort((a, b) =>
      stageRank(a.stage) - stageRank(b.stage) ||
      (PRI_RANK[a.priority ?? ""] ?? 1) - (PRI_RANK[b.priority ?? ""] ?? 1) ||
      String(a.name || "").localeCompare(String(b.name || "")));
  }
  return rows;
}

function anyFilter(): boolean {
  const f = state.f;
  return !!(f.q || f.stage || f.priority || f.city || f.due);
}

// ---- render -----------------------------------------------------------------
function renderAll(): void {
  renderStats();
  renderFilterOptions();
  if (state.view === "table") renderTable();
  else renderPipeline();
}

function renderStats(): void {
  const rows = [...state.leads.values()];
  const due = rows.filter((l) => isDue(l) && l.stage !== "paying" && l.stage !== "lost").length;
  const pipeVal = rows.filter((l) => ["new", "contacted", "queued", "negotiating"].includes(l.stage ?? ""))
    .reduce((s, l) => s + (+l.value! || 0), 0);
  const built = rows.filter((l) => l.stage === "built").length;
  const paying = rows.filter((l) => l.stage === "paying");
  const collected = paying.reduce((s, l) => s + (+l.value! || 0), 0);
  const hot = rows.filter((l) => l.priority === "high" && !["paying", "lost"].includes(l.stage ?? "")).length;

  const strip = $("stats")!;
  strip.replaceChildren();
  const add = (v: string, label: string, sub: string, accent: string, onClick?: () => void, tip?: string): void => {
    const d = el("div", "crm-stat");
    if (accent) d.dataset.accent = accent;
    if (onClick) { d.classList.add("is-clickable"); d.title = tip || "click to filter"; d.addEventListener("click", onClick); }
    d.append(el("dd", "", v), el("dt", "", label));
    if (sub) d.appendChild(el("small", "", sub));
    strip.appendChild(d);
  };
  add(String(rows.length), "leads", "in the ocean", "", () => clearFilters(), "show everything");
  add(String(hot), "high priority", "active work queue", hot > 0 ? "red" : "", () => quickFilter({ priority: "high" }), "high-priority active leads");
  add(String(due), "follow-ups due", "today or earlier", due > 0 ? "red" : "", () => quickFilter({ due: true }), "due follow-ups");
  add(inr(pipeVal), "pipeline value", "pre-close deals", pipeVal > 0 ? "blue" : "", () => quickFilter({ stage: "negotiating" }), "negotiating stage");
  add(String(built), "sites built", "nanonetes live", built > 0 ? "green" : "", () => quickFilter({ stage: "built" }), "site-built leads");
  add(String(paying.length), "paying clients", collected ? inr(collected) + " collected" : "₹0 collected", paying.length ? "green" : "", () => quickFilter({ stage: "paying" }), "paying clients");
}

function quickFilter(patch: Partial<{ q: string; stage: string; priority: string; city: string; due: boolean }>): void {
  state.f = { q: "", stage: "", priority: "", city: "", due: false, ...patch };
  syncFilterInputs();
  state.shown = PAGE;
  renderAll();
}
function clearFilters(): void { quickFilter({}); }
function syncFilterInputs(): void {
  const f = state.f;
  $<HTMLInputElement>("crm-search")!.value = f.q;
  $<HTMLSelectElement>("filter-stage")!.value = f.stage;
  $<HTMLSelectElement>("filter-priority")!.value = f.priority;
  $<HTMLSelectElement>("filter-city")!.value = f.city;
  $<HTMLInputElement>("filter-due")!.checked = !!f.due;
  $("crm-clear")!.hidden = !anyFilter();
}

function renderFilterOptions(): void {
  const stageSel = $<HTMLSelectElement>("filter-stage")!;
  const keep = stageSel.value;
  const counts: Record<string, number> = {};
  for (const l of state.leads.values()) counts[l.stage ?? ""] = (counts[l.stage ?? ""] || 0) + 1;
  stageSel.replaceChildren(el("option", "", "All stages"));
  for (const s of STAGES) {
    const o = el("option", "", s.label + (counts[s.id] ? "  ·  " + counts[s.id] : ""));
    o.value = s.id;
    stageSel.appendChild(o);
  }
  stageSel.value = keep;

  const citySel = $<HTMLSelectElement>("filter-city")!;
  const keepCity = citySel.value;
  const cities = new Map<string, number>();
  for (const l of state.leads.values()) { const c = (l.city || "").trim(); if (c) cities.set(c, (cities.get(c) || 0) + 1); }
  citySel.replaceChildren(el("option", "", "All cities"));
  [...cities.keys()].sort((a, b) => (cities.get(b)! - cities.get(a)!) || a.localeCompare(b)).slice(0, 60).forEach((c) => {
    const o = el("option", "", c + "  ·  " + cities.get(c));
    o.value = c;
    citySel.appendChild(o);
  });
  citySel.value = keepCity;
  $("crm-clear")!.hidden = !anyFilter();
}

// ---- link icons -------------------------------------------------------------
// The HyperLinks column is sectioned: WhatsApp | Call | Instagram | LinkedIn |
// Practo — one icon each, shown only when the lead has one. The same sections
// reappear in the column header on hover, and clicking one there sorts by it.
const LINK_SECTIONS: ReadonlyArray<{ field: string; label: string }> = [
  { field: "whatsapp", label: "WhatsApp" },
  { field: "phone", label: "Call" },
  { field: "instagram", label: "Instagram" },
  { field: "linkedin", label: "LinkedIn" },
  { field: "practo", label: "Practo" },
];
type LinkFields = { phone?: string; instagram?: string; linkedin?: string; practo?: string };
type SectionLink = { cls: string; href: string | null; html: string; title: string } | null;
function sectionLink(lead: LinkFields, field: string, s: number): SectionLink {
  if (field === "whatsapp") {
    const href = waLink(lead.phone);
    return href ? { cls: "wa", href, html: IC.wa(s), title: "WhatsApp " + (lead.phone || "") } : null;
  }
  if (field === "phone") return lead.phone ? { cls: "tel", href: telLink(lead.phone), html: IC.tel(s), title: "Call " + lead.phone } : null;
  if (field === "instagram") return lead.instagram ? { cls: "ig", href: external(lead.instagram), html: IC.ig(s), title: "Instagram" } : null;
  if (field === "linkedin") return lead.linkedin ? { cls: "ln", href: external(lead.linkedin), html: IC.ln(s), title: "LinkedIn" } : null;
  if (field === "practo") return lead.practo ? { cls: "pr", href: external(lead.practo), html: IC.practo(s), title: "Practo" } : null;
  return null;
}
function sectionSortIcon(field: string): string {
  const probe = sectionLink({ phone: "9", instagram: "x", linkedin: "x", practo: "x" }, field, 13);
  return probe ? probe.html : "";
}
function hyperlinkIcons(lead: LeadRow, compact?: boolean): HTMLElement {
  const row = el("span", "linkrow");
  const s = compact ? 14 : 15;
  for (const sec of LINK_SECTIONS) {
    const l = sectionLink(lead, sec.field, s);
    if (!l) continue;
    const a = el("a", "linkbtn " + l.cls);
    // href may legitimately be null for a malformed phone (tel: only) — the
    // DOM stringifies it exactly as the original's assignment did.
    a.href = l.href as string;
    a.target = "_blank";
    a.rel = "noopener";
    a.title = l.title;
    a.tabIndex = -1;
    a.innerHTML = l.html;
    row.appendChild(a);
  }
  if (!row.children.length) row.appendChild(el("span", "nonelink", "—"));
  return row;
}
const linkSortValue = (lead: LeadRow, field: string): string => {
  if (field === "whatsapp") return lead.phone ? phoneFull(lead.phone) : "zzz";
  const v = String(lead[field] || "").toLowerCase();
  return v || "zzz"; // leads without the link sort last (direction flips on re-click)
};
const isNanonetesSite = (lead: LeadRow): string | null => {
  const h = hostOf(lead.website);
  return h && /(^|\.)nanonetes\.com$/i.test(h) ? external(lead.website) : null;
};

// VERBATIM-COMPAT: dead in the source too — no call site exists in crm.js.
// Kept byte-for-byte (it owns TEST_MODE's only read) with a lint waiver.
// deno-lint-ignore no-unused-vars
function faviconFor(lead: LeadRow): Node | null {
  const url = external(lead.website);
  if (!url) return null;
  let host = "";
  try { host = new URL(url).hostname; } catch { return null; }
  if (/(^|\.)nanonetes\.com$/i.test(host)) {
    const img = document.createElement("img");
    img.alt = "site";
    img.src = NN_MARK;
    return img;
  }
  // external favicons (the CEO's Notion ask): real logos where they exist;
  // skipped when the test harness points us at a local stub (keeps tooling
  // offline-quiet) and replaced by the globe on error
  if (TEST_MODE) return Object.assign(document.createElement("span"), { innerHTML: IC.globe(18), className: "fav-globe" }).firstChild;
  const img = document.createElement("img");
  img.alt = "site";
  img.loading = "lazy";
  img.referrerPolicy = "no-referrer";
  img.src = "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(host) + "&sz=64";
  img.onerror = () => { img.replaceWith(Object.assign(document.createElement("span"), { innerHTML: IC.globe(18) }).firstChild!); };
  return img;
}

// ---- the column menu (the CEO, 2026-10-10: sort / hide / filter / manage
// values right within the column header) -------------------------------
function columnMenu(anchor: HTMLElement, col: ColDef): void {
  document.querySelector(".col-menu")?.remove();
  const menu = el("div", "col-menu");
  const categorical = col.type === "select";
  const item = (label: string, fn: () => void): HTMLButtonElement => {
    const b = el("button", "col-menu-item", label);
    b.type = "button";
    b.addEventListener("click", () => { menu.remove(); fn(); });
    return b;
  };
  const key = col.field || col.id;
  const active = state.sort.key === key;
  menu.append(
    item((active ? "Re-sort" : "Sort") + " ↑ ascending", () => { state.sort = { key, dir: 1 }; state.shown = PAGE; renderTable(); }),
    item((active ? "Re-sort" : "Sort") + " ↓ descending", () => { state.sort = { key, dir: -1 }; state.shown = PAGE; renderTable(); }),
    item("Hide column", () => { setHidden(col.id, true); renderTable(); }),
  );
  const values = [...new Set([...state.leads.values()].map((l) => String((l as unknown as Record<string, unknown>)[key] ?? "")))].filter(Boolean).sort();
  if (categorical && values.length) {
    menu.append(el("div", "col-menu-sep"));
    const allowed = state.valueFilters[col.id];
    const all = el("button", "col-menu-item col-menu-all", allowed?.length ? "● Show all values" : "○ Show all values");
    all.type = "button";
    all.addEventListener("click", () => { delete state.valueFilters[col.id]; menu.remove(); renderTable(); });
    menu.append(all);
    const counts: Record<string, number> = {};
    for (const l of state.leads.values()) {
      const v = String((l as unknown as Record<string, unknown>)[key] ?? "");
      counts[v] = (counts[v] || 0) + 1;
    }
    for (const v of values) {
      const label = col.id === "stage" ? STAGE_BY_ID[v]?.label ?? v : col.id === "priority" ? PRIORITIES_BY_ID[v]?.label ?? v : v;
      const on = allowed?.includes(v);
      const b = el("button", "col-menu-item col-menu-value" + (on ? " on" : ""), (on ? "● " : "○ ") + label + "  ·  " + (counts[v] || 0));
      b.type = "button";
      b.addEventListener("click", () => {
        const cur = state.valueFilters[col.id] || [];
        const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
        if (next.length) state.valueFilters[col.id] = next;
        else delete state.valueFilters[col.id];
        menu.remove(); state.shown = PAGE; renderTable();
      });
      menu.append(b);
    }
    if (col.id === "stage" || col.id === "priority") {
      menu.append(el("div", "col-menu-sep"));
      menu.append(item("Manage values…", () => valuesEditor(col.id === "stage" ? "stage" : "priority")));
    }
  }
  document.body.appendChild(menu);
  const r = anchor.getBoundingClientRect();
  menu.style.top = r.bottom + 4 + "px";
  menu.style.left = Math.min(r.left, window.innerWidth - 240) + "px";
  const close = (ev: Event): void => { if (!menu.contains(ev.target as Node)) { menu.remove(); document.removeEventListener("click", close, true); } };
  setTimeout(() => document.addEventListener("click", close, true), 0);
}

// ---- the values editor: rename · recolor · add · remove · reorder ----------
function valuesEditor(kind: "stage" | "priority"): void {
  const current = kind === "stage" ? [...STAGES] : [...PRIORITIES];
  const dlg = document.createElement("dialog");
  dlg.className = "vocab-editor";
  dlg.innerHTML = `<h3>Manage ${kind} values</h3><p class="vocab-note">Renaming or recoloring applies everywhere the moment you save. Removing a value keeps its leads — they fall back to the first value.</p>`;
  const rowsBox = el("div", "vocab-rows");
  const renderRows = (): void => {
    rowsBox.replaceChildren();
    current.forEach((v, i) => {
      const row = el("div", "vocab-row");
      const lab = el("input") as HTMLInputElement;
      lab.type = "text"; lab.value = v.label; lab.placeholder = "Label";
      lab.addEventListener("input", () => { current[i] = { ...current[i]!, label: lab.value }; });
      const color = el("input") as HTMLInputElement;
      color.type = "color"; color.value = /^#([0-9a-f]{6})$/i.test(v.sw) ? v.sw : "#64748B";
      color.addEventListener("input", () => { current[i] = { ...current[i]!, sw: color.value }; });
      const up = el("button", "vocab-move", "↑"); up.type = "button";
      up.addEventListener("click", () => { if (i > 0) { [current[i - 1], current[i]] = [current[i]!, current[i - 1]!]; renderRows(); } });
      const down = el("button", "vocab-move", "↓"); down.type = "button";
      down.addEventListener("click", () => { if (i < current.length - 1) { [current[i], current[i + 1]] = [current[i + 1]!, current[i]!]; renderRows(); } });
      const rm = el("button", "vocab-rm", "✕"); rm.type = "button"; rm.title = "Remove this value";
      rm.addEventListener("click", () => { if (current.length > 1) { current.splice(i, 1); renderRows(); } else rm.title = "The last value cannot be removed"; });
      row.append(lab, color, up, down, rm);
      rowsBox.appendChild(row);
    });
  };
  renderRows();
  dlg.appendChild(rowsBox);
  const add = el("button", "vocab-add", "+ Add value"); add.type = "button";
  add.addEventListener("click", () => { current.push({ id: "", label: "New value", sw: "#64748B" }); renderRows(); });
  dlg.appendChild(add);
  const actions = el("div", "vocab-actions");
  const cancel = el("button", "vocab-cancel", "Cancel"); cancel.type = "button";
  cancel.addEventListener("click", () => dlg.close());
  const save = el("button", "vocab-save", "Save"); save.type = "button";
  save.addEventListener("click", async () => {
    const values = current.map((v, i) => ({
      id: v.id || v.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "value-" + (i + 1),
      label: v.label, color: /^#([0-9a-f]{6})$/i.test(v.sw) ? v.sw : "#64748B", rank: i,
    }));
    save.disabled = true;
    try {
      const r = await fetch(HOST + "/api/admin/crm/vocab", {
        method: "PUT", credentials: "include", headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, values }),
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      dlg.close();
      await loadVocab(); // refetch from D1 → applyVocab → repaint everywhere
      toast("Values saved — every surface updated.");
    } catch (e) { toast("Save failed: " + (e as Error).message, true); }
    finally { save.disabled = false; }
  });
  actions.append(cancel, save);
  dlg.appendChild(actions);
  document.body.appendChild(dlg);
  (dlg as HTMLDialogElement).showModal();
}

function stageChip(lead: LeadRow): HTMLButtonElement {
  const meta = STAGE_BY_ID[lead.stage || "new"] || STAGE_BY_ID["new"]!;
  const b = el("button", "chip chip-stage");
  b.type = "button";
  b.tabIndex = -1;
  b.style.setProperty("--chip-c", meta.sw);
  b.dataset.v = meta.id;
  if (meta.id === "lost") b.classList.add("is-lost");
  b.append(el("span", "dot"), el("span", "", meta.label));
  b.addEventListener("click", (e) => { e.stopPropagation(); openMenu(b, STAGES, meta.id, "Stage", (v) => editLead(lead.id, { stage: v })); });
  return b;
}
function priChip(lead: LeadRow): HTMLButtonElement {
  const pri = lead.priority || "normal";
  const meta = PRIORITIES_BY_ID[pri] || PRIORITIES_BY_ID["normal"]!;
  const b = el("button", "chip chip-pri");
  b.type = "button";
  b.tabIndex = -1;
  b.style.setProperty("--chip-c", meta.sw);
  b.dataset.v = meta.id;
  b.textContent = meta.label;
  b.addEventListener("click", (e) => { e.stopPropagation(); openMenu(b, PRIORITIES, pri, "Priority", (v) => editLead(lead.id, { priority: v })); });
  return b;
}
function fuChip(lead: LeadRow): HTMLButtonElement {
  const due = dueState(lead);
  const b = el("button", "chip chip-fu " + (due || "add"));
  b.type = "button";
  b.tabIndex = -1;
  b.textContent = lead.nextFollowUp ? fmtDate(lead.nextFollowUp) : "follow-up";
  if (due === "overdue") b.title = "Overdue — was " + fmtDate(lead.nextFollowUp);
  b.addEventListener("click", (e) => { e.stopPropagation(); editDateAt(e.currentTarget as HTMLElement, lead, "nextFollowUp", "Follow-up date"); });
  return b;
}

// ---- floating select menu ----------------------------------------------------
let menuEl: HTMLElement | null = null;
function closeMenu(): void { if (menuEl) { menuEl.remove(); menuEl = null; } }
function openMenu(anchor: HTMLElement, items: readonly MenuOption[], current: string, title: string, onPick: (v: string) => void): void {
  closeMenu();
  const m = el("div", "crm-menu");
  m.setAttribute("role", "menu");
  m.appendChild(el("div", "mtitle", title));
  const btns: HTMLButtonElement[] = [];
  for (const it of items) {
    const b = el("button", "mi");
    b.type = "button";
    b.setAttribute("role", "menuitem");
    b.append(el("span", "sw"), el("span", "", it.label));
    b.querySelector<HTMLElement>(".sw")!.style.background = it.sw;
    if (it.id === current) b.appendChild(el("span", "ck", "✓"));
    b.addEventListener("click", () => { closeMenu(); onPick(it.id); });
    m.appendChild(b);
    btns.push(b);
  }
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  const mw = m.offsetWidth, mh = m.offsetHeight;
  m.style.left = Math.min(Math.max(8, r.left), window.innerWidth - mw - 8) + "px";
  m.style.top = (r.bottom + 6 + mh > window.innerHeight ? Math.max(8, r.top - mh - 6) : r.bottom + 6) + "px";
  menuEl = m;
  const first = m.querySelector<HTMLElement>(".mi"); if (first) first.focus();
  m.addEventListener("keydown", (e) => {
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" && i < btns.length - 1) btns[i + 1]!.focus();
    if (e.key === "ArrowUp" && i > 0) btns[i - 1]!.focus();
    e.stopPropagation();
  });
  setTimeout(() => {
    document.addEventListener("click", menuOutside, { capture: true, once: true });
    document.addEventListener("keydown", menuEsc, { once: true });
  });
}
function menuOutside(e: MouseEvent): void { if (menuEl && !menuEl.contains(e.target as Node)) closeMenu(); }
function menuEsc(e: KeyboardEvent): void { if (e.key === "Escape") closeMenu(); }

// ---- edits: every change flows through here (undo, autosave, rerender) -------
function editLead(id: string, patch: Patch, opts: { noUndo?: boolean } = {}): void {
  const lead = state.leads.get(id);
  if (!lead) return;
  if (!opts.noUndo) {
    const inverse: Patch = {};
    for (const k of Object.keys(patch)) inverse[k] = lead[k] ?? "";
    undoStack.push({ id, inverse });
    if (undoStack.length > 50) undoStack.shift();
  }
  Object.assign(lead, patch);
  if (editingCell && editingCell.id === id) { /* editor still open: state only */ }
  else renderAll();
  if (state.selected === id) fillDrawer(lead, true);
  queueSave(id, patch);
}

function undoLast(): void {
  const u = undoStack.pop();
  if (!u) { toast("Nothing to undo."); return; }
  const lead = state.leads.get(u.id);
  if (!lead) return;
  Object.assign(lead, u.inverse);
  renderAll();
  if (state.selected === u.id) fillDrawer(lead, true);
  queueSave(u.id, u.inverse);
  toast("Undone.");
}

// ---- cell editors -------------------------------------------------------------
function openCellEditor(lead: LeadRow, col: ColDef, seed?: string): void {
  closeCellEditor();
  const td = cellTd(lead.id, col.id);
  if (!td) return;
  editingCell = { id: lead.id, colId: col.id };

  if (col.type === "select") {
    editingCell = null;
    const chip = td.querySelector<HTMLElement>(".chip");
    if (chip) chip.click();
    return;
  }
  if (col.type === "lead") { editingCell = null; openDrawer(lead.id); return; }
  if (col.type === "links") { editingCell = null; return; }

  const cur = String((col.field === undefined ? undefined : lead[col.field]) ?? "");
  const input = el("input", "crm-edit-input");
  if (col.type === "date") { input.type = "date"; input.className = "crm-edit-input crm-edit-date"; }
  if (col.type === "money") { input.type = "number"; input.min = "0"; }
  input.value = seed !== undefined ? seed : cur;
  input.setAttribute("aria-label", col.label);
  td.replaceChildren(input);
  td.classList.add("is-editing");
  input.focus();
  if (seed === undefined && input.type === "text" || seed === undefined && col.type === "url") input.select();
  if (col.type === "date" && !cur) input.showPicker && input.showPicker();

  let done = false;
  const commit = (apply: boolean): void => {
    if (done) return;
    done = true;
    editingCell = null;
    const raw = input.value;
    let next: string | number = raw.trim();
    if (col.type === "money") next = Math.max(0, Math.round(+raw || 0));
    if (col.type === "date") next = raw; // ISO or empty
    if (!apply) { renderTable(); refocusCursor(); return; }
    const prevStr = String((col.field === undefined ? undefined : lead[col.field]) ?? (col.type === "money" ? 0 : ""));
    if (String(next) === prevStr) { renderTable(); refocusCursor(); return; }
    editLead(lead.id, { [col.field as string]: next });
    renderTable();
    refocusCursor();
  };
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") { ev.preventDefault(); commit(true); }
    else if (ev.key === "Escape") { ev.preventDefault(); commit(false); }
    else if (ev.key === "Tab") { ev.preventDefault(); commit(true); moveCursor(0, ev.shiftKey ? -1 : 1); }
    ev.stopPropagation();
  });
  input.addEventListener("blur", () => commit(true));
}

function closeCellEditor(): void {
  if (!editingCell) return;
  editingCell = null;
  renderTable();
}

function editDateAt(anchor: HTMLElement, lead: LeadRow, field: string, title: string): void {
  const cur = lead[field] || "";
  const input = el("input", "crm-edit-date");
  input.type = "date";
  input.value = String(cur);
  input.setAttribute("aria-label", title);
  anchor.replaceWith(input);
  input.focus();
  let finished = false;
  const done = (keep: boolean): void => {
    if (finished) return;
    finished = true;
    const v = input.value;
    if (!keep || v === cur) { renderTable(); refocusCursor(); return; }
    editLead(lead.id, { [field]: v });
    renderTable();
    refocusCursor();
  };
  input.addEventListener("change", () => done(true));
  input.addEventListener("blur", () => done(true));
  input.addEventListener("keydown", (ev) => { if (ev.key === "Escape") done(false); ev.stopPropagation(); });
}

// ---- the grid -----------------------------------------------------------------
function rowsSlice(): LeadRow[] { return visibleLeads().slice(0, state.shown); }
function cellTd(id: string, colId: string): Element | null {
  const tr = $("crm-body")!.querySelector('tr[data-id="' + ("" + id).replace(/"/g, '\\"') + '"]');
  if (!tr) return null;
  return tr.querySelector('td[data-col="' + colId + '"]');
}

function renderTable(): void {
  $("table-wrap")!.hidden = false;
  $("pipeline")!.hidden = true;
  const cols = visibleCols();
  const rows = visibleLeads();
  const slice = rows.slice(0, state.shown);

  // colgroup drives widths (table-layout: fixed = crisp resizing). When the
  // viewport is wider than the columns' set widths, the surplus goes ONLY to
  // the flexible text columns — icon/chip columns (Nanonetes, HyperLinks,
  // Stage…) keep their compact set width instead of inflating with the table.
  const FLEX = new Set(["lead", "profession", "source", "business", "notes", "pitch", "digitalGap", "website", "instagram", "linkedin", "practo", "facebook", "email"]);
  const cg = $("crm-colgroup")!;
  cg.replaceChildren();
  const base = new Map(cols.map((c) => [c.id, colWidth(c)]));
  const wrap = $("table-wrap");
  const surplus = Math.max(0, (wrap?.clientWidth || 0) - 14 - [...base.values()].reduce((a, b) => a + b, 0));
  const flexCols = cols.filter((c) => FLEX.has(c.id));
  const flexTotal = flexCols.reduce((a, c) => a + base.get(c.id)!, 0) || 1;
  const renderW = new Map([...base].map(([id, w]) => [id, w + (surplus > 0 ? Math.round(surplus * (base.get(id)! / flexTotal)) : 0)]));
  for (const c of cols) {
    const col = el("col");
    col.style.width = renderW.get(c.id)! + "px";
    col.dataset.col = c.id;
    cg.appendChild(col);
  }

  // header: label (sort) + drag-to-reorder + resize handle
  const headRow = $("crm-head-row")!;
  headRow.replaceChildren();
  for (const c of cols) {
    const th = el("th");
    th.dataset.col = c.id;
    th.className = "col-" + c.id;
    const handle = el("span", "resize-h");
    handle.title = "Drag to resize · double-click to fit";

    if (c.id === "hyperlinks") {
      // hover the header → it becomes the section icons; click one to sort by it
      const label = el("span", "thlabel", c.label);
      th.appendChild(label);
      const icons = el("span", "hicons");
      icons.setAttribute("aria-label", "Sort by contact link");
      for (const sec of LINK_SECTIONS) {
        const key = "link:" + sec.field;
        const b = el("button", "hicon");
        b.type = "button";
        b.title = "Sort by " + sec.label;
        b.setAttribute("aria-label", "Sort by " + sec.label);
        b.innerHTML = sectionSortIcon(sec.field);
        if (state.sort.key === key) {
          b.classList.add("on");
          b.insertAdjacentHTML("beforeend", '<span class="dir">' + (state.sort.dir === 1 ? "▲" : "▼") + "</span>");
        }
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          if (state.sort.key === key) state.sort.dir *= -1;
          else state.sort = { key, dir: 1 };
          state.shown = PAGE;
          renderTable();
        });
        icons.appendChild(b);
      }
      th.appendChild(icons);
    } else if (c.id === "nanonetes") {
      const logo = el("button", "nn-logo");
      logo.type = "button";
      logo.title = "Nanonetes sites — click to sort";
      const img = document.createElement("img");
      img.src = NN_MARK;
      img.alt = "Nanonetes";
      logo.appendChild(img);
      if (state.sort.key === "nn") {
        logo.classList.add("on");
        logo.insertAdjacentHTML("beforeend", '<span class="dir">' + (state.sort.dir === 1 ? "▲" : "▼") + "</span>");
      }
      logo.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.sort.key === "nn") state.sort.dir *= -1;
        else state.sort = { key: "nn", dir: 1 };
        state.shown = PAGE;
        renderTable();
      });
      th.appendChild(logo);
    } else {
      if (c.id !== "lead") th.dataset.sort = c.field || c.id;
      const label = el("span", "thlabel", c.label);
      th.appendChild(label);
      if (state.sort.key === (th.dataset.sort || "")) {
        const dir = el("span", "dir", state.sort.dir === 1 ? "▲" : "▼");
        th.appendChild(dir);
      }
      th.addEventListener("click", (e) => {
        if (e.target === handle) return;
        if ((e.target as HTMLElement).closest(".thcaret")) return;
        const key = th.dataset.sort;
        if (!key) return;
        if (state.sort.key === key) state.sort.dir *= -1;
        else state.sort = { key, dir: 1 };
        state.shown = PAGE;
        renderTable();
      });
      // the column menu: sort · hide · filter-by-value · manage values
      if (c.id !== "lead" && c.id !== "select") {
        const caret = el("button", "thcaret");
        caret.type = "button";
        caret.title = "Column menu";
        caret.setAttribute("aria-label", "Menu for " + c.label);
        caret.innerHTML = "▾";
        caret.addEventListener("click", (e) => { e.stopPropagation(); columnMenu(caret, c); });
        th.appendChild(caret);
      }
    }
    th.appendChild(handle);
    if (!c.pinned) {
      th.draggable = true;
      th.addEventListener("dragstart", (e) => { e.dataTransfer!.setData("text/plain", "col:" + c.id); e.dataTransfer!.effectAllowed = "move"; th.classList.add("is-dragsrc"); });
      th.addEventListener("dragend", () => th.classList.remove("is-dragsrc"));
      th.addEventListener("dragover", (e) => {
        e.preventDefault();
        const r = th.getBoundingClientRect();
        const after = e.clientX > r.left + r.width / 2;
        th.classList.toggle("drop-after", after);
        th.classList.toggle("drop-before", !after);
      });
      th.addEventListener("dragleave", () => th.classList.remove("drop-after", "drop-before"));
      th.addEventListener("drop", (e) => {
        e.preventDefault();
        th.classList.remove("drop-after", "drop-before");
        const data = e.dataTransfer!.getData("text/plain");
        if (!data.startsWith("col:")) return;
        const moved = data.slice(4);
        if (moved === c.id) return;
        const after = th.classList.contains("drop-after");
        reorderCol(moved, c.id, after);
      });
    }
    // resize: pointer events, live width on <col>
    handle.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const startX = e.clientX;
      const startW = colWidth(c);
      const colEl = cg.querySelector<HTMLTableColElement>('col[data-col="' + c.id + '"]')!;
      document.body.classList.add("is-resizing");
      const move = (ev: PointerEvent): void => {
        const w = Math.max(c.min, Math.min(c.max, startW + ev.clientX - startX));
        colEl.style.width = w + "px";
        handle.dataset.w = String(w);
      };
      const up = (): void => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        document.body.classList.remove("is-resizing");
        if (handle.dataset.w) { prefs.w[c.id] = +handle.dataset.w; savePrefs(); }
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
    handle.addEventListener("dblclick", (e) => { e.stopPropagation(); autoFit(c); });
    headRow.appendChild(th);
  }

  // body
  const body = $("crm-body")!;
  const scroll = $("table-wrap")!.scrollTop;
  body.replaceChildren();
  const frag = document.createDocumentFragment();

  for (let ri = 0; ri < slice.length; ri++) {
    const l = slice[ri]!;
    const tr = el("tr");
    tr.dataset.id = l.id;
    if (state.selected === l.id) tr.classList.add("is-selected");

    for (const c of cols) {
      const td = el("td", "col-" + c.id);
      td.dataset.col = c.id;
      td.dataset.lead = l.id;
      renderCell(td, l, c);
      td.addEventListener("click", () => { cursor = { id: l.id, colId: c.id }; paintCursor(); });
      td.addEventListener("dblclick", () => { cursor = { id: l.id, colId: c.id }; openCellEditor(l, c); });
      tr.appendChild(td);
    }
    // W1 selection: plain click selects alone, Ctrl/Cmd toggles, Shift ranges.
    tr.classList.toggle("is-selected", sel.has(l.id));
    tr.addEventListener("click", (e) => selectClick(l.id, e.ctrlKey || e.metaKey, e.shiftKey));
    frag.appendChild(tr);
  }
  body.appendChild(frag);
  $("table-wrap")!.scrollTop = scroll;
  paintCursor(true);

  $("crm-count")!.textContent = slice.length + " of " + rows.length + (rows.length !== state.leads.size ? " · " + state.leads.size + " total" : "");
  const more = $("load-more")!;
  if (rows.length > slice.length) {
    more.hidden = false;
    more.textContent = "Show " + Math.min(PAGE, rows.length - slice.length) + " more";
  } else more.hidden = true;
}

function renderCell(td: HTMLElement, l: LeadRow, c: ColDef): void {
  const t = c.type;
  if (t === "lead") {
    const name = el("span", "cellwrap lead-name" + (l.name ? "" : " empty"), l.name || "Unnamed lead");
    name.title = "Double-click to rename · Enter opens the lead";
    name.addEventListener("dblclick", (e) => { e.stopPropagation(); startTextEdit(name, l, "name"); });
    td.appendChild(name);
    const sub = el("span", "cellwrap lead-biz", l.business || l.profession || "");
    if (l.business) {
      sub.title = "Double-click to edit business";
      sub.addEventListener("dblclick", (e) => { e.stopPropagation(); startTextEdit(sub, l, "business"); });
    }
    td.appendChild(sub);
    const openBtn = el("button", "row-open");
    openBtn.type = "button";
    openBtn.title = "Open lead (Enter)";
    openBtn.setAttribute("aria-label", "Open " + (l.name || "lead"));
    openBtn.innerHTML = IC.open(13);
    openBtn.addEventListener("click", (e) => { e.stopPropagation(); openDrawer(l.id); });
    td.appendChild(openBtn);
    return;
  }
  if (t === "links") { td.appendChild(hyperlinkIcons(l)); return; }
  if (t === "nn") {
    const site = isNanonetesSite(l);
    if (site) {
      const a = el("a", "nn-link");
      a.href = site;
      a.target = "_blank"; a.rel = "noopener";
      a.title = site.replace(/^https?:\/\//, "") + " — click to visit";
      a.tabIndex = -1;
      const img = document.createElement("img");
      img.src = NN_MARK;
      img.alt = "nanonetes site";
      a.appendChild(img);
      td.appendChild(a);
      // the pencil IS the editor door: one click from the grid to editing
      // this lead's storefront (drawer + auto-expanded site editor)
      const edit = el("button", "nn-edit");
      edit.type = "button";
      edit.title = "Edit this site";
      edit.setAttribute("aria-label", "Edit the site of " + (l.business || l.name));
      edit.innerHTML = IC.pencil(13);
      edit.addEventListener("click", (e) => {
        e.stopPropagation();
        openDrawer(l.id);
        (document.querySelector("#drawer .wnm-toggle") as HTMLButtonElement | null)?.click(); // expands: fetches the live storefront
        document.querySelector("#drawer .drawer-site-slot")?.scrollIntoView({ block: "center", behavior: "instant" });
      });
      td.appendChild(edit);
    } else td.appendChild(el("span", "cellwrap empty", "—"));
    return;
  }
  if (t === "location") {
    const q = [l.business || l.name, l.city].filter(Boolean).join(" ");
    if (q) {
      const a = el("a", "loc-pin");
      a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
      a.target = "_blank"; a.rel = "noopener";
      a.title = "Map — " + (l.city || q);
      a.tabIndex = -1;
      a.innerHTML = IC.maps(13);
      td.appendChild(a);
    }
    td.appendChild(el("span", "cellwrap" + (l.city ? "" : " empty"), l.city || "—"));
    return;
  }
  if (t === "select") {
    td.appendChild(c.id === "stage" ? stageChip(l) : priChip(l));
    return;
  }
  if (c.field === "nextFollowUp") { td.appendChild(fuChip(l)); return; }
  if (t === "date") {
    const s = el("span", "cellwrap mono" + (l[c.field!] ? "" : " empty"), l[c.field!] ? fmtDate(l[c.field!]) : "—");
    td.appendChild(s);
    return;
  }
  if (t === "money") {
    const s = el("span", "cellwrap mono" + (l.value ? "" : " empty"), l.value ? inr(l.value) : "—");
    td.appendChild(s);
    return;
  }
  if (t === "url") {
    const v = l[c.field!];
    if (v) {
      const a = el("a", "cellwrap url", hostOf(v));
      a.href = external(v) as string;
      a.target = "_blank"; a.rel = "noopener";
      a.tabIndex = -1;
      td.appendChild(a);
    } else td.appendChild(el("span", "cellwrap empty", "—"));
    return;
  }
  // text
  td.appendChild(el("span", "cellwrap" + (l[c.field!] ? "" : " empty"), l[c.field!] || "—"));
}

function startTextEdit(span: HTMLElement, lead: LeadRow, field: string): void {
  if (span.parentElement!.querySelector("input")) return;
  const cur = String(lead[field] ?? "");
  const input = el("input", "crm-edit-input");
  input.value = cur;
  input.setAttribute("aria-label", field);
  span.replaceWith(input);
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
  let done = false;
  const commit = (keep: boolean): void => {
    if (done) return;
    done = true;
    const v = input.value.trim();
    if (!keep || v === cur) { renderTable(); refocusCursor(); return; }
    editLead(lead.id, { [field]: v });
    renderTable();
    refocusCursor();
  };
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") commit(true);
    if (ev.key === "Escape") commit(false);
    ev.stopPropagation();
  });
  input.addEventListener("blur", () => commit(true));
  input.addEventListener("click", (ev) => ev.stopPropagation());
}

// auto-fit: measure true content width (the .cellwrap spans), clamp, persist
function autoFit(c: ColDef): void {
  const tds = [...$("crm-body")!.querySelectorAll('td[data-col="' + c.id + '"]')];
  let max = 0;
  for (const td of tds.slice(0, 300)) {
    const inner = td.querySelector(".cellwrap, .chip, .linkrow");
    if (inner) max = Math.max(max, inner.scrollWidth);
  }
  const w = Math.max(c.min, Math.min(c.max, Math.ceil(max) + 26));
  prefs.w[c.id] = w;
  savePrefs();
  renderTable();
}

function reorderCol(movedId: string, targetId: string, after: boolean): void {
  const order = orderedCols();
  const from = order.indexOf(movedId);
  if (from >= 0) order.splice(from, 1);
  let to = order.indexOf(targetId);
  if (to < 0) return;
  if (after) to += 1;
  // never land before the pinned lead column
  const minIdx = order.findIndex((id) => COL_BY_ID[id]!.pinned) + 1;
  order.splice(Math.max(to, minIdx), 0, movedId);
  prefs.order = order;
  savePrefs();
  renderTable();
}

// ---- cursor + keyboard ---------------------------------------------------------
function paintCursor(scroll?: boolean): void {
  $("crm-body")!.querySelectorAll("td.is-cursor").forEach((x) => x.classList.remove("is-cursor"));
  if (!cursor) return;
  const td = cellTd(cursor.id, cursor.colId);
  if (td) {
    td.classList.add("is-cursor");
    if (scroll) td.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}
function refocusCursor(): void { paintCursor(true); }

function moveCursor(dr: number, dc: number): void {
  const rows = rowsSlice();
  const cols = visibleCols();
  if (!rows.length || !cols.length) return;
  let ri = rows.findIndex((l) => l.id === (cursor && cursor.id));
  let ci = cols.findIndex((c) => c.id === (cursor && cursor.colId));
  if (ri < 0) ri = 0;
  if (ci < 0) ci = 0;
  ri = Math.max(0, Math.min(rows.length - 1, ri + dr));
  ci = Math.max(0, Math.min(cols.length - 1, ci + dc));
  cursor = { id: rows[ri]!.id, colId: cols[ci]!.id };
  paintCursor(true);
}

document.addEventListener("keydown", (e) => {
  const inMenu = menuEl && menuEl.contains(document.activeElement);
  const active = document.activeElement as HTMLElement | null;
  const typing = active && (/^(input|textarea|select)$/i.test(active.tagName) || active.isContentEditable);
  if (document.querySelector("dialog[open]") || typing || inMenu) return;

  if (e.key === "/" ) { e.preventDefault(); $<HTMLInputElement>("crm-search")!.focus(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undoLast(); return; }
  if (!cursor) {
    if (["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Enter"].includes(e.key)) {
      const rows = rowsSlice(), cols = visibleCols();
      if (rows.length && cols.length) { cursor = { id: rows[0]!.id, colId: cols[0]!.id }; paintCursor(true); e.preventDefault(); }
    }
    return;
  }
  const lead = state.leads.get(cursor.id);
  const col = COL_BY_ID[cursor.colId];
  if (!lead || !col) { cursor = null; return; }

  switch (e.key) {
    case "ArrowDown": e.preventDefault(); moveCursor(1, 0); break;
    case "ArrowUp": e.preventDefault(); moveCursor(-1, 0); break;
    case "ArrowLeft": e.preventDefault(); moveCursor(0, -1); break;
    case "ArrowRight": e.preventDefault(); moveCursor(0, 1); break;
    case "Tab": e.preventDefault(); moveCursor(0, e.shiftKey ? -1 : 1); break;
    case "Home": e.preventDefault(); moveCursor(0, -999); break;
    case "End": e.preventDefault(); moveCursor(0, 999); break;
    case "PageDown": e.preventDefault(); moveCursor(10, 0); break;
    case "PageUp": e.preventDefault(); moveCursor(-10, 0); break;
    case "Enter":
    case "F2":
      e.preventDefault(); openCellEditor(lead, col); break;
    case "Backspace":
    case "Delete":
      if (["text", "url", "money"].includes(col.type) || col.type === "date") {
        e.preventDefault(); editLead(lead.id, { [col.field as string]: col.type === "money" ? 0 : "" });
      }
      break;
    default:
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (["text", "url", "money"].includes(col.type)) {
          e.preventDefault(); openCellEditor(lead, col, e.key); // type-over: Sheets muscle memory
        }
      }
  }
  if (e.key === "Escape") {
    if (sel.size > 0) { clearSelection(); return; }
    if (state.selected) closeDrawer();
  }
});

// ---- columns panel ---------------------------------------------------------------
let panelEl: HTMLElement | null = null;
function closePanel(): void { if (panelEl) { panelEl.remove(); panelEl = null; } }
function togglePanel(): void {
  if (panelEl) { closePanel(); return; }
  closeMenu();
  const p = el("div", "crm-menu crm-colpanel");
  p.setAttribute("role", "dialog");
  p.appendChild(el("div", "mtitle", "Columns — drag to reorder"));
  const order = orderedCols();
  order.forEach((id) => {
    const c = COL_BY_ID[id]!;
    const row = el("div", "colrow");
    const grip = el("span", "colgrip");
    grip.innerHTML = IC.grip(13);
    const cb = el("input");
    cb.type = "checkbox";
    cb.checked = !isHidden(id);
    cb.id = "cb-" + id;
    if (c.pinned) cb.disabled = true;
    cb.addEventListener("change", () => {
      setHidden(id, !cb.checked);
      renderTable();
    });
    const label = el("label", "collabel", c.label + (c.pinned ? "  ·  pinned" : ""));
    label.htmlFor = cb.id;
    row.append(grip, cb, label);
    if (!c.pinned) {
      row.draggable = true;
      row.addEventListener("dragstart", (e) => { e.dataTransfer!.setData("text/plain", "col:" + id); row.classList.add("is-dragsrc"); });
      row.addEventListener("dragend", () => row.classList.remove("is-dragsrc"));
      row.addEventListener("dragover", (e) => {
        e.preventDefault();
        const r = row.getBoundingClientRect();
        row.classList.toggle("drop-after", e.clientY > r.top + r.height / 2);
      });
      row.addEventListener("dragleave", () => row.classList.remove("drop-after"));
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        row.classList.remove("drop-after");
        const data = e.dataTransfer!.getData("text/plain");
        if (data.startsWith("col:")) reorderCol(data.slice(4), id, row.classList.contains("drop-after") || e.clientY > row.getBoundingClientRect().top);
        closePanel(); togglePanel(); // rebuild panel in new order
      });
    }
    p.appendChild(row);
  });
  const foot = el("div", "colfoot");
  const reset = el("button", "colfoot-act", "Reset layout");
  reset.type = "button";
  reset.addEventListener("click", () => { prefs = { order: [], hidden: null, w: {}, density: prefs.density }; savePrefs(); closePanel(); renderTable(); toast("Layout reset."); });
  const all = el("button", "colfoot-act", "Show all");
  all.type = "button";
  all.addEventListener("click", () => { prefs.hidden = []; savePrefs(); renderTable(); closePanel(); togglePanel(); });
  foot.append(all, reset);
  p.appendChild(foot);

  document.body.appendChild(p);
  const btn = $("btn-columns")!.getBoundingClientRect();
  p.style.left = Math.min(btn.left, window.innerWidth - p.offsetWidth - 8) + "px";
  p.style.top = (btn.bottom + 8 + p.offsetHeight > window.innerHeight ? Math.max(8, btn.top - p.offsetHeight - 8) : btn.bottom + 8) + "px";
  panelEl = p;
  setTimeout(() => {
    document.addEventListener("click", panelOutside, { capture: true, once: true });
    document.addEventListener("keydown", panelEsc, { once: true });
  });
}
function panelOutside(e: MouseEvent): void { if (panelEl && !panelEl.contains(e.target as Node) && e.target !== $("btn-columns")) closePanel(); }
function panelEsc(e: KeyboardEvent): void { if (e.key === "Escape") closePanel(); }

// ---- density -----------------------------------------------------------------
function applyDensity(): void {
  const d = prefs.density === "comfy" ? "comfy" : "compact";
  $("crm-shell")!.dataset.density = d;
  const lbl = $("density-label");
  if (lbl) lbl.textContent = d === "compact" ? "Compact" : "Comfy";
}
function toggleDensity(): void {
  prefs.density = prefs.density === "comfy" ? "compact" : "comfy";
  savePrefs();
  applyDensity();
}

// ---- pipeline view ---------------------------------------------------------------
function renderPipeline(): void {
  $("pipeline")!.hidden = false;
  $("table-wrap")!.hidden = true;
  const rows = visibleLeads();
  const board = $("pipeline")!;
  board.replaceChildren();

  for (const s of STAGES) {
    const cards = rows.filter((l) => (l.stage || "new") === s.id);
    const col = el("div", "pipe-col");
    col.dataset.stage = s.id;

    const head = el("div", "pipe-head");
    const sw = el("span", "sw"); sw.style.background = s.sw;
    head.append(sw, el("h3", "", s.label), el("span", "n", String(cards.length)));
    col.appendChild(head);

    const sum = cards.reduce((a, l) => a + (+l.value! || 0), 0);
    if (sum || cards.some((l) => l.value)) col.appendChild(el("div", "pipe-sum", inr(sum)));

    const list = el("div", "pipe-cards");
    for (const l of cards.slice(0, 200)) {
      const card = el("div", "pipe-card");
      card.draggable = true;
      card.dataset.id = l.id;

      const top = el("div", "pc-top");
      const dot = el("span", "pri-dot " + (l.priority || "normal"));
      dot.title = "Priority: " + (l.priority || "normal");
      const name = el("span", "pc-name" + (l.name ? "" : " empty"), l.name || "Unnamed lead");
      top.append(dot, name);
      card.appendChild(top);

      const sub = [l.profession, l.city, l.business].filter(Boolean).join(" · ");
      if (sub) card.appendChild(el("div", "pc-sub", sub));

      const rowEl = el("div", "pc-row");
      rowEl.appendChild(fuChip(l));
      if (l.value) rowEl.appendChild(el("span", "pc-val", inr(l.value)));
      const links = el("span", "pc-links");
      links.appendChild(hyperlinkIcons(l, true));
      rowEl.appendChild(links);
      card.appendChild(rowEl);

      card.addEventListener("click", () => openDrawer(l.id));
      card.addEventListener("dragstart", (e) => {
        e.dataTransfer!.setData("text/plain", "lead:" + l.id);
        e.dataTransfer!.effectAllowed = "move";
        card.classList.add("is-dragging");
      });
      card.addEventListener("dragend", () => card.classList.remove("is-dragging"));
      list.appendChild(card);
    }
    col.appendChild(list);

    col.addEventListener("dragover", (e) => { e.preventDefault(); e.dataTransfer!.dropEffect = "move"; col.classList.add("is-target"); });
    col.addEventListener("dragleave", () => col.classList.remove("is-target"));
    col.addEventListener("drop", (e) => {
      e.preventDefault();
      col.classList.remove("is-target");
      const data = e.dataTransfer!.getData("text/plain");
      if (data.startsWith("lead:")) {
        const id = data.slice(5);
        if (state.leads.get(id) && (state.leads.get(id)!.stage || "new") !== s.id) {
          editLead(id, { stage: s.id });
          toast("Moved to " + s.label);
        }
      }
    });

    board.appendChild(col);
  }
  $("crm-count")!.textContent = rows.length + " in view · " + state.leads.size + " total";
}

// ---- the Instagram card (the social-proof layer, ig-index) -----------------
async function buildInstagramCard(container: HTMLElement, slug: string): Promise<void> {
  const box = el("div", "wnm wnm-ig");
  const head = el("div", "wnm-head");
  head.append(el("span", "wnm-title", "Instagram — " + slug));
  box.appendChild(head);
  const body = el("div", "wnm-ig-body");
  body.textContent = "Loading the harvest…";
  box.appendChild(body);
  container.appendChild(box);
  try {
    const r = await fetch(HOST + "/api/admin/crm/ig/" + encodeURIComponent(slug), { credentials: "include" });
    if (r.status === 404) {
      body.textContent = "No Instagram harvest for this site yet — the crawl holds 39 profiles; this one isn't among them.";
      return;
    }
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = (await r.json()) as { ig?: Record<string, unknown> };
    const ig = j.ig;
    if (!ig) { body.textContent = "No harvest."; return; }
    const s = (k: string) => String(ig[k] ?? "");
    const n = (k: string) => Number(ig[k] ?? 0);
    const facts = (ig["facts"] as { caption: string; likes: number; type: string }[]) ?? [];
    const media = (ig["media"] as { images: string[]; reels: string[] }) ?? { images: [], reels: [] };

    body.replaceChildren();
    const name = el("div", "wnm-ig-name", [s("businessName"), s("city")].filter(Boolean).join(" · "));
    const handle = el("div", "wnm-ig-handle", "@" + s("handle"));
    body.append(name, handle);
    if (s("fullName")) body.append(el("div", "wnm-ig-owner", "Owned by " + s("fullName")));

    const stats = el("div", "wnm-ig-stats");
    const stat = (label: string, v: number | string) => {
      const d = el("div", "wnm-ig-stat");
      d.append(el("strong", undefined, String(v)), el("span", undefined, label));
      return d;
    };
    stats.append(
      stat("followers", n("followers").toLocaleString("en-IN")),
      stat("likes", n("likes").toLocaleString("en-IN")),
      stat("posts caught", n("capturedPosts")),
      stat("reels on file", media.reels.length),
    );
    body.appendChild(stats);

    if (facts.length) {
      body.append(el("div", "wnm-ig-sub", "Top posts"));
      for (const f of facts.slice(0, 3)) {
        const q = el("blockquote", "wnm-ig-fact", f.caption.replace(/\s+/g, " ").trim());
        const meta = el("div", "wnm-ig-fact-meta", (f.likes || 0) + " likes · " + f.type);
        body.append(q, meta);
      }
    }

    if (ig["pic"] || media.images.length) {
      body.append(el("div", "wnm-ig-sub", "Media"));
      const strip = el("div", "wnm-ig-media");
      const add = (src: string | undefined) => {
        if (!src) return;
        const im = el("img", "wnm-ig-thumb") as HTMLImageElement;
        im.src = "https://" + slug + ".nanonetes.com/" + src;
        im.loading = "lazy";
        im.alt = "Instagram media";
        strip.appendChild(im);
      };
      add(String(ig["pic"] ?? ""));
      for (const im of media.images.slice(0, 3)) add(im);
      if (media.reels.length) strip.append(el("span", "wnm-ig-reels", media.reels.length + " reels captured"));
      body.appendChild(strip);
    }
  } catch (e) {
    body.textContent = "Instagram card unreachable: " + ((e as Error).message || "the worker did not answer");
  }
}

// ---- drawer (the lead's page) ---------------------------------------------------
const DRAWER_FIELDS: ReadonlyArray<readonly [string, string, "text" | "number" | "date"]> = [
  ["business", "Business", "text"],
  ["profession", "Profession", "text"],
  ["city", "City", "text"],
  ["phone", "Phone", "text"],
  ["rating", "Rating", "text"],
  ["instagram", "Instagram", "text"],
  ["website", "Website", "text"],
  ["linkedin", "LinkedIn", "text"],
  ["practo", "Practo", "text"],
  ["email", "Email", "text"],
  ["facebook", "Facebook", "text"],
  ["digitalGap", "Digital gap", "text"],
  ["pitch", "Pitch angle", "text"],
  ["value", "Value (₹)", "number"],
  ["nextFollowUp", "Follow-up", "date"],
  ["lastContact", "Last contact", "date"],
];

// ---- W1 selection engine + bar ---------------------------------------------
function selectClick(id: string, additive: boolean, rangeMode: boolean): void {
  if (rangeMode && selAnchor) {
    const rows = rowsSlice().map((l) => l.id);
    const a = rows.indexOf(selAnchor), b = rows.indexOf(id);
    if (a >= 0 && b >= 0) {
      sel.clear();
      for (let i = Math.min(a, b); i <= Math.max(a, b); i++) sel.add(rows[i]!);
    } else sel.add(id);
  } else if (additive) {
    if (sel.has(id)) sel.delete(id); else sel.add(id);
    selAnchor = id;
  } else {
    sel.clear();
    sel.add(id);
    selAnchor = id;
  }
  updateSelectionUI();
}

function updateSelectionUI(): void {
  // prune ids that no longer exist (bulk delete, recompile)
  for (const id of [...sel]) if (!state.leads.has(id)) sel.delete(id);
  document.querySelectorAll("#crm-body tr").forEach((tr) => {
    tr.classList.toggle("is-selected", sel.has((tr as HTMLElement).dataset.id || ""));
  });
  let bar = document.getElementById("sel-bar");
  if (sel.size === 0) { bar?.remove(); return; }
  if (!bar) {
    bar = el("div", "sel-bar");
    bar.id = "sel-bar";
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", "Bulk actions");
    document.body.appendChild(bar);
  }
  bar.replaceChildren(el("strong", "", String(sel.size)), el("span", "", "selected"));

  const stageBtn = el("button", "selb");
  stageBtn.type = "button";
  stageBtn.textContent = "Stage →";
  stageBtn.addEventListener("click", () => openMenu(stageBtn, STAGES, "", "Set stage for " + sel.size, (v) => bulkEdit({ stage: v })));
  const priBtn = el("button", "selb");
  priBtn.type = "button";
  priBtn.textContent = "Priority →";
  priBtn.addEventListener("click", () => openMenu(priBtn, PRIORITIES, "", "Set priority for " + sel.size, (v) => bulkEdit({ priority: v })));
  const exp = el("button", "selb", "Export");
  exp.type = "button";
  exp.addEventListener("click", exportSelected);
  const del = el("button", "selb selb-danger", "Delete");
  del.type = "button";
  del.addEventListener("click", async () => {
    const ok = await confirmAsk("Delete " + sel.size + " leads?!", "Each disappears from the CRM (seed copies return on recompile only if they exist there).");
    if (!ok) return;
    let n = 0;
    for (const id of [...sel]) {
      try {
        const r = await fetch(HOST + "/api/admin/crm/leads/" + encodeURIComponent(id), { method: "DELETE", credentials: "include" });
        if (!r.ok) throw new Error("HTTP " + r.status);
        state.leads.delete(id);
        sel.delete(id);
        n++;
      } catch (e) { toast("Delete failed for one lead: " + (e as Error).message, true); }
    }
    cacheWrite();
    updateSelectionUI();
    renderAll();
    toast(n + " leads deleted.");
  });
  const clear = el("button", "selb selb-clear");
  clear.type = "button";
  clear.setAttribute("aria-label", "Clear selection");
  clear.innerHTML = IC.x(13);
  clear.addEventListener("click", clearSelection);
  bar.append(stageBtn, priBtn, exp, del, clear);
}

function clearSelection(): void {
  sel.clear();
  selAnchor = null;
  updateSelectionUI();
}

function bulkEdit(patch: { stage?: string; priority?: string }): void {
  for (const id of sel) editLead(id, patch);
  toast(sel.size + " leads updated.");
}

function exportSelected(): void {
  const rows = visibleLeads().filter((l) => sel.has(l.id));
  const cols = ["name", "business", "profession", "city", "phone", "instagram", "website", "linkedin", "practo", "email", "facebook", "rating", "digitalGap", "pitch", "stage", "priority", "value", "nextFollowUp", "lastContact", "notes", "source"];
  const q = (v: unknown) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const lines = [cols.map(q).join(",")];
  for (const l of rows) lines.push(cols.map((c) => q((l as unknown as Record<string, unknown>)[c])).join(","));
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "nanonetes-selection-" + todayISO() + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(rows.length + " selected leads exported.");
}

// ---- Webnetes site editor (in the CRM drawer) ------------------------------
type WnDraft = Omit<WebnetesStorefront, "slug">; // the storefront minus the slug (it IS the slug)

function buildSiteEditor(container: HTMLElement, _lead: LeadRow, slug: string): void {
  const box = el("div", "wnm");
  const head = el("div", "wnm-head");
  head.append(el("span", "wnm-title", "Site content — Webnetes"));
  const editBtn = el("button", "wnm-toggle", "Edit");
  editBtn.type = "button";
  head.appendChild(editBtn);
  // THE STUDIO DOOR: full editing — every citizen, every tier — lives there
  const studioLink = el("a", "wnm-studio", "Open in Studio ↗");
  studioLink.href = "http://127.0.0.1:8772/?slug=" + encodeURIComponent(slug);
  studioLink.target = "_blank";
  studioLink.rel = "noopener";
  studioLink.title = "Full editing in the Studio — every citizen, every tier";
  head.appendChild(studioLink);
  box.appendChild(head);

  let originalHtml = "";
  let draft: WnDraft | null = null;
  let expanded = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const status = (msg: string, err = false): void => {
    const s = box.querySelector(".wnm-status") as HTMLElement | null;
    if (s) { s.textContent = msg; s.style.color = err ? "var(--stim-red, #C6392E)" : ""; }
  };

  const schedulePreview = (): void => {
    clearTimeout(timer);
    timer = setTimeout(rebuildPreview, 300);
  };

  const rebuildPreview = (): void => {
    if (!draft) return;
    const frame = box.querySelector(".wnm-preview") as HTMLIFrameElement | null;
    if (!frame) return;
    const candidate = collect(); // the FIELDS are the truth — a preview of the
    if (!candidate) return;      // untouched draft would be decorative, not live
    try {
      // the DISCOVERED adapter applies — the raw family engine throws on sites
      // it declines (bespoke universal-text claims, therapists without the
      // family's brand-mark span); the plane already routes this way
      const adapter = discoverAdapter(originalHtml);
      if (!adapter) { status("No adapter claims this site yet.", true); return; }
      // parts named → the catalog orchestrates (content first, structure last);
      // bespoke pages (no parts) keep the pure adapter path
      const hasParts = Boolean(candidate.parts.navbar || candidate.parts.hero);
      const rendered = hasParts
        ? applyStorefrontWithParts(originalHtml, candidate as unknown as WebnetesStorefront, slug)
        : adapter.apply(originalHtml, candidate as unknown as WebnetesStorefront, slug);
      // relative assets (gallery images) must resolve against the SITE, not
      // this page — a srcdoc iframe inherits the editor's origin otherwise
      frame.srcdoc = rendered.replace(/<head>/i, `<head><base href="https://${slug}.nanonetes.com/">`);
      status("Preview in memory — not saved.");
    } catch (e) { status((e as Error).message, true); }
  };

  const collect = (): WnDraft | null => {
    if (!draft) return null;
    const read = (sel: string): string => (box.querySelector(sel) as HTMLInputElement | HTMLTextAreaElement)?.value ?? "";
    return {
      identity: { name: read(".wnm-f-name"), craft: read(".wnm-f-craft"), city: read(".wnm-f-city"), mark: read(".wnm-f-mark") },
      channel: draft.channel,
      pitch: { headline: read(".wnm-f-headline"), lede: read(".wnm-f-lede") },
      story: draft.story.map((s, i) => ({
        id: s.id,
        heading: read(`.wnm-f-sh-${i}`),
        lines: read(`.wnm-f-sl-${i}`).split("\n\n").map((l) => l.trim()).filter((l) => l.length > 0), // blank line = paragraph break
      })),
      description: read(".wnm-f-description"),
      gallery: {
        enabled: (box.querySelector(".wnm-f-gallery-on") as HTMLInputElement | null)?.checked ?? false,
        heading: read(".wnm-f-gallery-heading") || "Gallery",
        afterSection: read(".wnm-f-gallery-after"),
        layout: (read(".wnm-f-gallery-layout") || "grid") as WebnetesGalleryLayout,
        cols: Math.min(4, Math.max(1, Math.round(+(read(".wnm-f-gallery-cols")) || 3))),
        images: [...box.querySelectorAll(".wnm-gallery-row")].map((row) => ({
          src: (row.querySelector(".wnm-g-src") as HTMLInputElement).value.trim(),
          alt: (row.querySelector(".wnm-g-alt") as HTMLInputElement).value.trim(),
        })).filter((im) => im.src.length > 0),
      },
      parts: {
        navbar: read(".wnm-f-parts-navbar") || draft.parts.navbar,
        hero: read(".wnm-f-parts-hero") || draft.parts.hero,
      },
    };
  };

  const save = async (): Promise<void> => {
    const candidate = collect();
    if (!candidate) return;
    status("Saving…");
    try {
      // the plane verifies an admin Bearer (same token class as the worker) —
      // without it the save 401s and looks like a missing control plane
      const auth = (window as unknown as { NN_AUTH?: { user?: { getIdToken(): Promise<string> } } }).NN_AUTH;
      const token = auth?.user ? await auth.user.getIdToken() : null;
      const r = await fetch("http://127.0.0.1:8788/api/webnetes/" + encodeURIComponent(slug) + "/apply", {
        method: "POST",
        headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) },
        body: JSON.stringify({ content: candidate }),
      });
      if (!r.ok) {
        const j = (await r.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error || "HTTP " + r.status);
      }
      const j = (await r.json()) as { html: string; deploying?: boolean };
      originalHtml = j.html;
      status(j.deploying ? "Saved — shipping live now (a few minutes)." : "Saved to the site (committed).");
    } catch (e) {
      const msg = (e as Error).message || "";
      status(/401|token|Administrator/i.test(msg)
        ? "Sign in as admin in this browser first — the plane verifies your admin token before it touches a site."
        : "Save needs the control plane on this machine — open the CRM at 127.0.0.1:8770/crm/ and save there (Chrome blocks production pages from reaching the local plane).", true);
    }
  };

  const renderFields = (): void => {
    if (!draft) return;
    const grid = box.querySelector(".wnm-fields") as HTMLElement;
    grid.replaceChildren();
    const field = (cls: string, label: string, value: string, max = 200): HTMLElement => {
      const row = el("div", "wnm-field");
      row.appendChild(el("label", undefined, label));
      const input = el("input") as HTMLInputElement;
      input.className = cls;
      input.value = value;
      input.maxLength = max;
      input.addEventListener("input", () => schedulePreview());
      row.appendChild(input);
      return row;
    };
    const area = (cls: string, label: string, value: string, rows: number): HTMLElement => {
      const row = el("div", "wnm-field");
      row.appendChild(el("label", undefined, label));
      const ta = el("textarea") as HTMLTextAreaElement;
      ta.className = cls;
      ta.rows = rows;
      ta.value = value;
      ta.addEventListener("input", () => schedulePreview());
      row.appendChild(ta);
      return row;
    };
    grid.append(
      field("wnm-f-name", "Name", draft.identity.name),
      field("wnm-f-craft", "Craft", draft.identity.craft),
      field("wnm-f-city", "City", draft.identity.city),
      field("wnm-f-mark", "Mark (initials)", draft.identity.mark, 4),
      field("wnm-f-whatsapp", "WhatsApp number", draft.channel.routes[0]?.value ?? "", 16),
      field("wnm-f-headline", "Headline", draft.pitch.headline),
    );
    grid.appendChild(area("wnm-f-lede", "Lede", draft.pitch.lede, 3));
    grid.appendChild(area("wnm-f-description", "Description", draft.description, 2));
    draft.story.forEach((sec, i) => {
      grid.appendChild(el("div", "wnm-section-id", `Section — ${sec.id}`));
      grid.appendChild(field(`wnm-f-sh-${i}`, "Heading", sec.heading));
      grid.appendChild(area(`wnm-f-sl-${i}`, "Lines (blank line = new paragraph)", sec.lines.join("\n\n"), Math.max(2, sec.lines.length)));
    });

    // ---- W4: the gallery card (brief 016: photos, layouts, section order) ----
    const g = draft.gallery;
    grid.appendChild(el("div", "wnm-section-id", "Gallery"));
    const on = el("input") as HTMLInputElement;
    on.type = "checkbox";
    on.className = "wnm-f-gallery-on";
    on.checked = g.enabled;
    on.addEventListener("change", () => schedulePreview());
    const onRow = el("div", "wnm-field");
    onRow.appendChild(el("label", undefined, "Show gallery"));
    onRow.appendChild(on);
    grid.appendChild(onRow);
    grid.appendChild(field("wnm-f-gallery-heading", "Gallery heading", g.heading, 80));
    const after = el("select") as HTMLSelectElement;
    after.className = "wnm-f-gallery-after";
    for (const [value, label] of [["", "End of page"], ...draft.story.map((sec) => [sec.id, `After ${sec.heading}`])] as const) {
      const o = el("option", "", label) as HTMLOptionElement;
      o.value = value;
      after.appendChild(o);
    }
    after.value = g.afterSection;
    after.addEventListener("change", () => schedulePreview());
    const afterRow = el("div", "wnm-field");
    afterRow.appendChild(el("label", undefined, "Position"));
    afterRow.appendChild(after);
    grid.appendChild(afterRow);
    const layoutSel = el("select") as HTMLSelectElement;
    layoutSel.className = "wnm-f-gallery-layout";
    for (const l of WEBNETES_GALLERY_LAYOUTS) {
      const o = el("option", "", l) as HTMLOptionElement;
      o.value = l;
      layoutSel.appendChild(o);
    }
    layoutSel.value = g.layout;
    layoutSel.addEventListener("change", () => schedulePreview());
    const layoutRow = el("div", "wnm-field");
    layoutRow.appendChild(el("label", undefined, "Layout (grid · masonry · carousel)"));
    layoutRow.appendChild(layoutSel);
    grid.appendChild(layoutRow);
    grid.appendChild(field("wnm-f-gallery-cols", "Columns (1–4)", String(g.cols), 1));
    grid.appendChild(el("div", "wnm-section-id", "Gallery images (site folder paths)"));
    const rows = el("div", "wnm-gallery-rows");
    const addRow = (src: string, alt: string): void => {
      const row = el("div", "wnm-gallery-row");
      const srcIn = el("input") as HTMLInputElement;
      srcIn.className = "wnm-g-src";
      srcIn.value = src;
      srcIn.placeholder = "assets/gallery/photo.jpg";
      srcIn.maxLength = 300;
      srcIn.addEventListener("input", () => schedulePreview());
      const altIn = el("input") as HTMLInputElement;
      altIn.className = "wnm-g-alt";
      altIn.value = alt;
      altIn.placeholder = "What it shows (also the alt text)";
      altIn.maxLength = 300;
      altIn.addEventListener("input", () => schedulePreview());
      const up = el("button", "wnm-g-upload", "↑") as HTMLButtonElement;
      up.type = "button";
      up.title = "Upload a photo from this machine";
      up.addEventListener("click", () => {
        const pick = document.createElement("input");
        pick.type = "file";
        pick.accept = "image/jpeg,image/png,image/webp";
        pick.addEventListener("change", async () => {
          const file = pick.files?.[0];
          if (!file) return;
          up.disabled = true;
          up.textContent = "…";
          try {
            const auth = (window as unknown as { NN_AUTH?: { user?: { getIdToken(): Promise<string> } } }).NN_AUTH;
            const token = auth?.user ? await auth.user.getIdToken() : null;
            const r = await fetch("http://127.0.0.1:8788/api/webnetes/" + encodeURIComponent(slug) + "/gallery-image?name=" + encodeURIComponent(file.name), {
              method: "POST",
              headers: { "content-type": "text/plain", ...(token ? { authorization: "Bearer " + token } : {}) },
              body: file,
            });
            const j = (await r.json().catch(() => ({}))) as { path?: string; error?: string };
            if (!r.ok || !j.path) throw new Error(j.error || "HTTP " + r.status);
            srcIn.value = j.path;
            schedulePreview();
            up.textContent = "↑";
          } catch (e) {
            up.textContent = "✕";
            up.title = "Upload failed: " + ((e as Error).message || "the plane could not be reached");
          } finally { up.disabled = false; }
        });
        pick.click();
      });
      const rm = el("button", "wnm-g-rm", "✕");
      rm.type = "button";
      rm.title = "Remove this image";
      rm.addEventListener("click", () => { row.remove(); schedulePreview(); });
      row.append(srcIn, altIn, up, rm);
      rows.appendChild(row);
    };
    g.images.forEach((im) => addRow(im.src, im.alt));
    grid.appendChild(rows);
    const add = el("button", "wnm-g-add", "+ Add image");
    add.type = "button";
    add.addEventListener("click", () => { addRow("assets/gallery/", ""); schedulePreview(); });
    grid.appendChild(add);

    // ---- the palette: named-part variants (the component catalog) ----
    if (draft.parts && (draft.parts.navbar || draft.parts.hero)) {
      const mkSel = (cls: string, label: string, variants: readonly string[], current: string): HTMLElement => {
        const sel = el("select", cls) as HTMLSelectElement;
        for (const v of variants) {
          const o = el("option", "", v) as HTMLOptionElement;
          o.value = v;
          sel.appendChild(o);
        }
        sel.value = current;
        sel.addEventListener("change", () => { schedulePreview(); });
        const row = el("div", "wnm-field");
        row.appendChild(el("label", undefined, label));
        row.appendChild(sel);
        return row;
      };
      grid.appendChild(el("div", "wnm-section-id", "Parts"));
      grid.appendChild(mkSel("wnm-f-parts-navbar", "Navbar", NAVBAR_VARIANTS, draft.parts.navbar));
      grid.appendChild(mkSel("wnm-f-parts-hero", "Hero", HERO_VARIANTS, draft.parts.hero));
    }
  };

  const expand = async (): Promise<void> => {
    if (expanded) {
      expanded = false;
      $("drawer")!.classList.remove("site-editing");
      (box.querySelector(".wnm-body") as HTMLElement).hidden = true;
      editBtn.textContent = "Edit";
      return;
    }
    editBtn.disabled = true;
    status("Loading the storefront…");
    try {
      const r = await fetch(HOST + "/api/admin/webnetes/" + encodeURIComponent(slug), { credentials: "include" });
      const j = (await r.json()) as { content?: unknown; html?: string; error?: { message?: string } };
      if (!r.ok) throw new Error(j.error?.message || "HTTP " + r.status);
      draft = webnetesStorefrontFromRaw(j.content);
      originalHtml = j.html!;
      expanded = true;
      $("drawer")!.classList.add("site-editing");
      (box.querySelector(".wnm-body") as HTMLElement).hidden = false;
      renderFields();
      editBtn.textContent = "Close";
      rebuildPreview();
    } catch (e) { status((e as Error).message, true); }
    finally { editBtn.disabled = false; }
  };

  editBtn.addEventListener("click", () => void expand());

  const body = el("div", "wnm-body") as HTMLElement;
  body.hidden = true;
  const statusLine = el("div", "wnm-status");
  statusLine.textContent = "";
  const fields = el("div", "wnm-fields");
  const actions = el("div", "wnm-actions");
  const saveBtn = el("button", "wnm-save", "Save to site");
  saveBtn.type = "button";
  saveBtn.addEventListener("click", () => void save());
  const dashBtn = el("button", "wnm-dash", "Open in dashboard");
  dashBtn.type = "button";
  dashBtn.addEventListener("click", () => {
    try { sessionStorage.setItem("wn-slug", slug); } catch { /* private mode */ }
    window.open("https://nanonetes.com/admin/#webnetes-section", "_blank", "noopener");
  });
  actions.append(saveBtn, dashBtn);
  const previewLabel = el("div", "wnm-preview-label", "Live preview — the real site with your edits, in memory");
  const frame = el("iframe", "wnm-preview");
  frame.setAttribute("title", "Storefront live preview");
  body.append(statusLine, fields, actions, previewLabel, frame);
  box.appendChild(body);
  container.appendChild(box);
}

// ---- W2 interaction timeline ----------------------------------------------
type InteractionRow = Interaction;

const PLATFORM_GLYPH: Record<InteractionPlatform, (s: number) => string> = {
  whatsapp: IC.wa, call: IC.tel, instagram: IC.ig, linkedin: IC.ln,
  practo: IC.practo, email: IC.mail, meet: (s) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>`,
  inperson: IC.maps, other: IC.globe,
};

async function loadInteractions(leadId: string): Promise<void> {
  try {
    const r = await fetch(HOST + "/api/admin/crm/leads/" + encodeURIComponent(leadId) + "/interactions", { credentials: "include" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = (await r.json()) as { interactions: unknown[] };
    interactions.set(leadId, j.interactions.map((x) => interactionFromRaw(x)));
  } catch {
    interactions.set(leadId, []); // an empty timeline beats a broken drawer
  }
}

function renderTimeline(body: HTMLElement, lead: LeadRow): void {
  const rows = interactions.get(lead.id) ?? [];
  body.replaceChildren();
  if (!rows.length) {
    body.appendChild(el("div", "tl-empty", "No touches logged yet. The first one is usually the pitch."));
    return;
  }
  for (const it of rows) {
    const item = el("div", "tl-item" + (it.done ? "" : " tl-planned"));
    const top = el("div", "tl-top");
    const glyph = el("span", "tl-glyph tl-p-" + it.platform);
    glyph.innerHTML = (PLATFORM_GLYPH[it.platform] ?? IC.globe)(13);
    top.appendChild(glyph);
    top.appendChild(el("span", "tl-platform", INTERACTION_PLATFORM_LABELS[it.platform] ?? it.platform));
    top.appendChild(el("span", "tl-dir", it.direction === "in" ? "← they wrote" : "→ we reached out"));
    top.appendChild(el("span", "tl-date", fmtDate(it.occurredAt)));
    const done = el("input", "tl-done");
    done.type = "checkbox";
    done.checked = it.done;
    done.title = it.done ? "Happened" : "Planned — tick when it happens";
    done.addEventListener("change", () => void patchInteraction(lead.id, it.id, { done: done.checked }));
    top.appendChild(done);
    item.appendChild(top);
    if (it.subject) item.appendChild(el("div", "tl-subject", it.subject));
    const notes = el("div", "tl-notes" + (it.notes ? "" : " empty"), it.notes || "no notes");
    notes.title = "Click to edit notes";
    notes.addEventListener("click", () => {
      if (item.querySelector("textarea")) return;
      const ta = el("textarea", "tl-notes-edit");
      ta.rows = 2;
      ta.value = it.notes;
      notes.replaceWith(ta);
      ta.focus();
      const commit = (keep: boolean): void => {
        const v = ta.value.trim();
        if (!keep || v === it.notes) { renderTimeline(body, lead); return; }
        void patchInteraction(lead.id, it.id, { notes: v });
      };
      ta.addEventListener("blur", () => commit(true));
      ta.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) commit(true); if (ev.key === "Escape") commit(false); });
    });
    item.appendChild(notes);
    const del = el("button", "tl-del");
    del.type = "button";
    del.title = "Delete this touch";
    del.setAttribute("aria-label", "Delete interaction");
    del.innerHTML = IC.x(11);
    del.addEventListener("click", async (e) => {
      e.stopPropagation();
      const ok = await confirmAsk("Delete this touch?", "The " + (INTERACTION_PLATFORM_LABELS[it.platform] ?? it.platform) + " entry and its notes disappear for good.");
      if (!ok) return;
      try {
        const r = await fetch(HOST + "/api/admin/crm/interactions/" + encodeURIComponent(it.id), { method: "DELETE", credentials: "include" });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const rows2 = interactions.get(lead.id) ?? [];
        interactions.set(lead.id, rows2.filter((x) => x.id !== it.id));
        renderTimeline(body, lead);
      } catch (err) { toast("Delete failed: " + (err as Error).message, true); }
    });
    item.appendChild(del);
    body.appendChild(item);
  }
}

function buildInteractionForm(lead: LeadRow, onSaved: () => void): HTMLElement {
  const form = el("form", "tl-form");
  const sel = el("select", "tlf-platform");
  sel.setAttribute("aria-label", "Platform");
  for (const p of INTERACTION_PLATFORMS) {
    const o = el("option", "", INTERACTION_PLATFORM_LABELS[p]);
    o.value = p;
    if (p === "whatsapp") o.selected = true;
    sel.appendChild(o);
  }
  const dir = el("select", "tlf-dir");
  dir.setAttribute("aria-label", "Direction");
  for (const [v, label] of [["out", "We reached out"], ["in", "They contacted us"]] as const) {
    const o = el("option", "", label);
    o.value = v;
    dir.appendChild(o);
  }
  const date = el("input", "tlf-date") as HTMLInputElement;
  date.type = "date";
  date.value = todayISO();
  const subject = el("input", "tlf-subject") as HTMLInputElement;
  subject.placeholder = "Subject — e.g. M1 sent, price call…";
  subject.maxLength = 140;
  const notes = el("textarea", "tlf-notes");
  notes.rows = 2;
  notes.placeholder = "Notes for THIS touch — what was said, what happens next…";
  const err = el("output", "tlf-error");
  const save = el("button", "tlf-save", "Log it");
  save.type = "submit";
  const cancel = el("button", "tlf-cancel", "Cancel");
  cancel.type = "button";
  const rowA = el("div", "tlf-row");
  rowA.append(sel, dir, date);
  const rowB = el("div", "tlf-row");
  rowB.append(subject);
  form.append(rowA, rowB, notes, err, save, cancel);

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    err.textContent = "";
    save.disabled = true;
    try {
      const r = await fetch(HOST + "/api/admin/crm/leads/" + encodeURIComponent(lead.id) + "/interactions", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          platform: sel.value,
          direction: dir.value,
          subject: subject.value.trim(),
          notes: notes.value.trim(),
          occurredAt: date.value || todayISO(),
          done: true,
        }),
      });
      if (!r.ok) {
        const j = (await r.json().catch(() => ({}))) as { error?: { message?: string } };
        throw new Error(j.error?.message || "HTTP " + r.status);
      }
      const row = interactionFromRaw(await r.json());
      const list = interactions.get(lead.id) ?? [];
      list.unshift(row);
      interactions.set(lead.id, list);
      onSaved();
    } catch (e) { err.textContent = (e as Error).message; }
    finally { save.disabled = false; }
  });
  cancel.addEventListener("click", () => form.remove());
  return form;
}

async function patchInteraction(leadId: string, id: string, patch: { done?: boolean; notes?: string }): Promise<void> {
  try {
    const r = await fetch(HOST + "/api/admin/crm/interactions/" + encodeURIComponent(id), {
      method: "PATCH",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const row = interactionFromRaw(await r.json());
    const list = interactions.get(leadId) ?? [];
    interactions.set(leadId, list.map((x) => (x.id === id ? row : x)));
    const body = document.getElementById("drawer-timeline")?.querySelector(".tl-body");
    const lead = state.leads.get(leadId);
    if (body && lead) renderTimeline(body as HTMLElement, lead);
  } catch (e) { toast("Save failed: " + (e as Error).message, true); }
}

function openDrawer(id: string): void {
  state.selected = id;
  const lead = state.leads.get(id);
  if (!lead) return;
  $("drawer")!.hidden = false;
  fillDrawer(lead, false);
  renderAll();
}

function closeDrawer(): void {
  state.selected = "";
  $("drawer")!.classList.remove("site-editing");
  $("drawer")!.hidden = true;
  renderAll();
}

function fillDrawer(lead: LeadRow, soft: boolean): void {
  const d = $("drawer")!;
  if (soft && d.contains(document.activeElement)) return; // never clobber typing
  d.classList.remove("site-editing");
  d.dataset.id = lead.id;
  d.replaceChildren();

  const head = el("div", "crm-drawer-head");
  const name = el("div", "crm-drawer-name" + (lead.name ? "" : " empty"), lead.name || "Unnamed lead");
  name.title = "Click to rename";
  name.addEventListener("click", () => {
    if (d.querySelector(".crm-edit-input")) return;
    const input = el("input", "crm-edit-input");
    input.value = lead.name || "";
    input.style.fontSize = "17px";
    name.replaceWith(input);
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    let done = false;
    const commit = (keep: boolean): void => {
      if (done) return;
      done = true;
      const v = input.value.trim();
      if (!keep || v === (lead.name || "")) { input.replaceWith(name); return; }
      editLead(lead.id, { name: v });
    };
    input.addEventListener("keydown", (ev) => { if (ev.key === "Enter") commit(true); if (ev.key === "Escape") commit(false); });
    input.addEventListener("blur", () => commit(true));
  });
  const close = el("button", "crm-drawer-close");
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  close.innerHTML = IC.x(15);
  close.addEventListener("click", closeDrawer);
  head.append(name, close);
  d.appendChild(head);

  const chips = el("div", "crm-drawer-chips");
  chips.append(stageChip(lead), priChip(lead), fuChip(lead));
  d.appendChild(chips);

  const quick = el("div", "dquick");
  const qa = (cls: string, href: string, icon: (s: number) => string, label: string): void => {
    const a = el("a", "qa " + cls);
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    a.innerHTML = icon(14) + "<span>" + esc(label) + "</span>";
    quick.appendChild(a);
  };
  if (waLink(lead.phone)) qa("wa", waLink(lead.phone) as string, IC.wa, "WhatsApp");
  if (lead.phone) { const a = el("a", "qa tel"); a.href = telLink(lead.phone) as string; a.innerHTML = IC.tel(14) + "<span>Call</span>"; quick.appendChild(a); }
  if (lead.instagram) qa("ig", external(lead.instagram) as string, IC.ig, "Instagram");
  if (lead.linkedin) qa("ln", external(lead.linkedin) as string, IC.ln, "LinkedIn");
  if (lead.practo) { const a = el("a", "qa"); a.href = external(lead.practo) as string; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = IC.practo(14) + "<span>Practo</span>"; quick.appendChild(a); }
  if (isNanonetesSite(lead)) { const a = el("a", "qa"); a.href = isNanonetesSite(lead) as string; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = '<img src="' + NN_MARK + '" width="14" height="14" alt="nanonetes"><span>' + esc(hostOf(lead.website)) + "</span>"; quick.appendChild(a); }
  else if (lead.website) { const a = el("a", "qa"); a.href = external(lead.website) as string; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = IC.globe(14) + "<span>" + esc(hostOf(lead.website)) + "</span>"; quick.appendChild(a); }
  const mq = [lead.business || lead.name, lead.city].filter(Boolean).join(" ");
  if (mq) qa("", "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mq), IC.maps, "Maps");
  d.appendChild(quick);

  // ---- W3 mount point: drawer site-editing (Ishita sections / Diya features /
  // Nisha embeds) mounts its SAVE-gated cards HERE, below quick actions and
  // above the record fields. Lead fields autosave; site changes are
  // SAVE-button-gated — the two semantics must never share a state path.
  const siteSlot = el("div", "drawer-site-slot");
  siteSlot.id = "drawer-site-slot";
  // Webnetes IN the CRM (brief 016: the right panel carries site editing):
  // the lead's storefront, extracted live, edited here, previewed live.
  // Save goes to the control plane (git-committed) when this machine has it;
  // the dashboard editor stays one click away for the wide view.
  const asideHost = (lead.website || "").match(/([a-z0-9-]+)\.nanonetes\.com/i);
  if (asideHost) {
    buildSiteEditor(siteSlot, lead, asideHost[1]!);
    void buildInstagramCard(siteSlot, asideHost[1]!);
  } else {
    // never silent: a lead without a site says so, or the whole editing suite
    // looks missing (the Anjali Boutique lesson — 12 phantom builds hid it)
    siteSlot.appendChild(el("div", "drawer-no-site", "No site linked yet — this is where you edit one once we build it."));
  }
  d.appendChild(siteSlot);

  // ---- W2 timeline: every touch, with its own notes -----------------------
  const tl = el("div", "d-timeline");
  tl.id = "drawer-timeline";
  const tlHead = el("div", "tl-head");
  tlHead.append(el("h3", "", "Timeline"));
  const logBtn = el("button", "tl-add", "+ Log touch");
  logBtn.type = "button";
  tlHead.appendChild(logBtn);
  tl.appendChild(tlHead);
  const tlBody = el("div", "tl-body");
  tlBody.appendChild(el("div", "tl-loading", "Loading…"));
  tl.appendChild(tlBody);
  d.appendChild(tl);
  logBtn.addEventListener("click", () => {
    const existing = tl.querySelector(".tl-form");
    if (existing) { existing.remove(); return; }
    const form = buildInteractionForm(lead, () => renderTimeline(tlBody, lead));
    tl.insertBefore(form, tlBody);
    (form.querySelector("select") as HTMLSelectElement | null)?.focus();
  });
  void loadInteractions(lead.id).then(() => {
    // only render into the timeline that is still on screen (drawer may have
    // moved to another lead while the fetch was in flight)
    if (state.selected === lead.id) renderTimeline(tlBody, lead);
  });

  const fields = el("div", "dfields");
  const commit = (input: HTMLInputElement | HTMLTextAreaElement, field: string, type: "text" | "number" | "date"): void => {
    const v = input.value.trim();
    const next = type === "number" ? Math.max(0, Math.round(+v || 0)) : v;
    if (next === (lead[field] ?? (type === "number" ? 0 : ""))) return;
    editLead(lead.id, { [field]: next });
  };
  for (const [field, label, type] of DRAWER_FIELDS) {
    const row = el("div", "dfield" + (field === "pitch" || field === "digitalGap" ? " dnotes" : ""));
    row.appendChild(el("label", "", label));
    let input: HTMLInputElement | HTMLTextAreaElement;
    if (type === "date") {
      input = el("input");
      input.type = "date";
      input.className = "mono";
    } else if (field === "pitch" || field === "digitalGap") {
      input = el("textarea");
      input.rows = field === "pitch" ? 2 : 1;
    } else {
      input = el("input");
      input.type = type === "number" ? "number" : "text";
      if (type === "number" || field === "phone") input.className = "mono";
      if (type === "number") input.min = "0";
    }
    input.value = String(lead[field] ?? "");
    input.setAttribute("aria-label", label);
    input.addEventListener("change", () => commit(input, field, type));
    if (input.tagName === "TEXTAREA") input.addEventListener("blur", () => commit(input, field, type));
    row.appendChild(input);
    fields.appendChild(row);
  }

  const notesRow = el("div", "dfield dnotes");
  notesRow.appendChild(el("label", "", "Notes"));
  const notes = el("textarea");
  notes.rows = 4;
  notes.placeholder = "Conversation history, objections, next move…";
  notes.value = lead.notes || "";
  notes.addEventListener("change", () => { if (notes.value.trim() !== (lead.notes || "")) editLead(lead.id, { notes: notes.value.trim() }); });
  notesRow.appendChild(notes);
  fields.appendChild(notesRow);

  const srcRow = el("div", "dfield");
  srcRow.appendChild(el("label", "", "Source"));
  srcRow.appendChild(el("span", "static", lead.source || "—"));
  fields.appendChild(srcRow);
  d.appendChild(fields);

  const foot = el("div", "crm-drawer-foot");
  foot.appendChild(el("span", "crm-drawer-meta", (lead.edited ? "edited · " : "seed · ") + (lead.id || "")));
  const del = el("button", "crm-delete", "Delete lead");
  del.type = "button";
  del.addEventListener("click", async () => {
    const ok = await confirmAsk("Delete “" + (lead.name || "this lead") + "”?!", "It disappears from the CRM (the seed copy returns on the next recompile only if it exists there).");
    if (!ok) return;
    try {
      const r = await fetch(HOST + "/api/admin/crm/leads/" + encodeURIComponent(lead.id), { method: "DELETE", credentials: "include" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      state.leads.delete(lead.id);
      closeDrawer();
      renderAll();
      cacheWrite();
      toast("Lead deleted.");
    } catch (e) { toast("Delete failed: " + (e as Error).message, true); }
  });
  foot.append(del);
  d.appendChild(foot);
}

// ---- toast + confirm -------------------------------------------------------------
let toastTimer: Timer = 0;
function toast(msg: string, err?: boolean): void {
  const t = $("toast")!;
  t.textContent = msg;
  t.classList.toggle("err", !!err);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, err ? 5200 : 3200);
}

let confirmResolve: ((v: boolean) => void) | null = null;
function confirmAsk(title: string, body: string): Promise<boolean> {
  $("confirm-title")!.textContent = title;
  $("confirm-body")!.textContent = body;
  $<HTMLDialogElement>("confirm-dialog")!.showModal();
  return new Promise((res) => { confirmResolve = res; });
}

// ---- CSV import -------------------------------------------------------------------
function parseCsvText(text: string): Record<string, string>[] {
  const t = String(text || "").replace(/^\uFEFF/, "");
  const lines: string[] = [];
  let row = "", inQ = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i]!;
    if (ch === '"') {
      row += ch;
      if (inQ && t[i + 1] === '"') { row += ch; i++; }
      else inQ = !inQ;
    } else if (ch === "\n") {
      if (inQ) row += " ";
      else { lines.push(row); row = ""; }
    } else if (ch !== "\r" || inQ) row += ch;
  }
  if (row) lines.push(row);
  const split = (l: string): string[] => {
    const out: string[] = []; let f = "", q = false;
    for (let i = 0; i < l.length; i++) {
      const ch = l[i]!;
      if (q) {
        if (ch === '"' && l[i + 1] === '"') { f += '"'; i++; }
        else if (ch === '"') q = false;
        else f += ch;
      } else if (ch === '"') q = true;
      else if (ch === ",") { out.push(f); f = ""; }
      else f += ch;
    }
    out.push(f);
    return out.map((s) => s.trim());
  };
  if (!lines.length) return [];
  const header = split(lines[0]!);
  return lines.slice(1).filter((l) => l.trim() !== "").map((l) => {
    const cells = split(l);
    const o: Record<string, string> = {};
    header.forEach((h, i) => { if (h) o[h] = cells[i] ?? ""; });
    return o;
  });
}

const HEADER_MAP: Record<string, readonly string[]> = {
  name: ["name", "lead", "targetname", "namebusiness", "fullname", "client", "contactname"],
  business: ["business", "businessname", "company", "companyname", "shopname", "brand"],
  phone: ["phone", "phonewhatsapp", "whatsapp", "whatsappphone", "mobile", "contact", "phonenumber", "phone1"],
  profession: ["profession", "niche", "category", "type", "specialty", "vertical"],
  city: ["city", "location", "area", "locality"],
  instagram: ["instagram", "instagramlink", "instagramurl", "insta", "ig", "iglink"],
  website: ["website", "websiteurl", "site", "url", "web", "weblink"],
  facebook: ["facebook", "facebooklink", "fb", "fblink"],
  linkedin: ["linkedin", "linkedinlink", "linkedinurl", "li"],
  practo: ["practo", "practolink", "practourl", "practoprofile"],
  email: ["email", "emailaddress", "mail"],
  digitalGap: ["digitalgap", "gap", "gapnote"],
  pitch: ["pitchstrategy", "pitch", "strategy", "angle", "play"],
  rating: ["rating", "googlerating", "stars"],
  stage: ["stage", "status", "state"],
  priority: ["priority", "prio"],
  source: ["source", "origin", "campaign"],
  notes: ["notes", "remarks", "note", "comment"],
  value: ["value", "dealvalue", "amount", "price"],
  nextFollowUp: ["nextfollowup", "followup", "followupdate", "nextfollowupdate", "nexttouch"],
  lastContact: ["lastcontact", "lastcontacted", "lasttouch"],
};
const HEADER_LOOKUP: Record<string, string> = {};
for (const [field, names] of Object.entries(HEADER_MAP)) for (const n of names) HEADER_LOOKUP[n] = field;

function normImportStage(s: unknown): string {
  const v = String(s || "").toLowerCase();
  for (const st of STAGES) if (v.includes(st.id) || v.includes(st.label.toLowerCase())) return st.id;
  if (/built/.test(v)) return "built";
  if (/queued|repli/.test(v)) return "queued";
  if (/pitch|contact|messag|sent/.test(v)) return "contacted";
  if (/pay|client/.test(v)) return "paying";
  if (/lost|dead/.test(v)) return "lost";
  return "new";
}
function normImportPriority(s: unknown): LeadPriority {
  const v = String(s || "").toLowerCase();
  if (/^hig|highest|^1$/.test(v)) return "high";
  if (/^low|^3$/.test(v)) return "low";
  return "normal";
}

// keep imported values inside the API schema (enums, ints, ISO dates, maxes)
const FIELD_MAX: Record<string, number> = { name: 140, business: 140, profession: 120, city: 120, rating: 8, phone: 24, instagram: 300, website: 300, facebook: 300, linkedin: 300, practo: 300, email: 160, digitalGap: 200, pitch: 500, notes: 4000, source: 120 };
function sanitizeRow(r: Record<string, string>): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [k, v0] of Object.entries(r)) {
    let v: string | number = v0;
    if (k === "stage") v = normImportStage(v);
    else if (k === "priority") v = normImportPriority(v);
    else if (k === "value") v = Math.min(2000000000, Math.max(0, Math.round(parseFloat(String(v).replace(/[^0-9.]/g, "")) || 0)));
    else if ((k === "nextFollowUp" || k === "lastContact")) {
      const m = String(v).match(/(\d{4})-(\d{2})-(\d{2})/);
      if (!m) continue;
      v = m[0]!;
    } else v = String(v);
    if (v === "" || v === undefined) continue;
    const max = FIELD_MAX[k];
    out[k] = max ? String(v).slice(0, max) : v;
  }
  return out;
}

function mapRow(obj: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [h, v] of Object.entries(obj)) {
    const field = HEADER_LOOKUP[h.toLowerCase().replace(/[^a-z0-9]/g, "")];
    if (field && v !== undefined && String(v).trim() !== "") out[field] = String(v).trim();
  }
  return out;
}

type ImportPlanItem =
  | { kind: "enrich"; lead: LeadRow; patch: Record<string, string | number>; row: Record<string, string | number> }
  | { kind: "create"; row: Record<string, string | number> };
let importPlan: ImportPlanItem[] | null = null;
function planImport(text: string): void {
  importPlan = null;
  const box = $("import-preview")!;
  const go = $<HTMLButtonElement>("import-go")!;
  if (!text.trim()) { box.replaceChildren(); go.disabled = true; return; }
  let rows: Record<string, string>[];
  try { rows = parseCsvText(text); } catch { rows = []; }
  const mapped = rows.map(mapRow).filter((r) => r.name || r.phone);
  if (!mapped.length) {
    box.replaceChildren(el("div", "pv-line pv-skip", "No usable rows — the first line must be a header (name, phone, …)."));
    go.disabled = true;
    return;
  }
  const byPhone = new Map<string, LeadRow>(), byName = new Map<string, LeadRow>();
  for (const l of state.leads.values()) {
    const p = phone10(l.phone); if (p) byPhone.set(p, l);
    const n = nameKey(l.name); if (n) byName.set(n, l);
  }
  const plan: ImportPlanItem[] = [];
  for (const raw of mapped) {
    const r = sanitizeRow(raw);
    const p = phone10(String(r.phone ?? ""));
    const hit = (p && byPhone.get(p)) || byName.get(nameKey(r.name));
    if (hit) {
      const fill: Record<string, string | number> = {};
      for (const [k, v] of Object.entries(r)) if (v && !hit[k]) fill[k] = v;
      plan.push({ kind: "enrich", lead: hit, patch: fill, row: r });
    } else {
      plan.push({ kind: "create", row: r });
    }
  }
  const creates = plan.filter((x) => x.kind === "create").length;
  const enrich = plan.filter((x) => x.kind === "enrich" && Object.keys(x.patch).length).length;
  const skips = plan.filter((x) => x.kind === "enrich" && !Object.keys(x.patch).length).length;

  box.replaceChildren();
  const line = el("div", "pv-line");
  line.innerHTML = "<strong>" + mapped.length + " rows parsed</strong> — "
    + '<span class="pv-new">' + creates + " new</span> · "
    + '<span class="pv-enrich">' + enrich + " enriched</span> · "
    + '<span class="pv-skip">' + skips + " already complete</span>";
  box.appendChild(line);
  const sample = el("div", "pv-rows");
  plan.slice(0, 12).forEach((x) => {
    sample.appendChild(el("div", "",
      (x.kind === "create" ? "+ new: " : "↺ " + (Object.keys(x.patch).length ? "enrich: " : "skip: "))
      + String(x.row.name || x.row.phone || "(no name)")));
  });
  box.appendChild(sample);
  importPlan = plan;
  go.disabled = false;
  go.textContent = "Import " + creates + " new" + (enrich ? " · enrich " + enrich : "");
}

async function runImport(): Promise<void> {
  if (!importPlan) return;
  const go = $<HTMLButtonElement>("import-go")!;
  go.disabled = true;
  let made = 0, enriched = 0, failed = 0;
  const total = importPlan.length;
  for (let i = 0; i < importPlan.length; i++) {
    const x = importPlan[i]!;
    go.textContent = "Importing " + (i + 1) + "/" + total + "…";
    try {
      if (x.kind === "create") {
        const r = await fetch(HOST + "/api/admin/crm/leads", {
          method: "POST",
          credentials: "include",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ source: "csv import", ...x.row }),
        });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const { id } = (await r.json()) as { id: string };
        state.leads.set(id, { id, stage: "new", priority: "normal", source: "csv import", ...x.row });
        made++;
      } else if (Object.keys(x.patch).length) {
        const r = await patchRequest(x.lead.id, x.patch);
        if (!r.ok) throw new Error("HTTP " + r.status);
        Object.assign(x.lead, x.patch);
        enriched++;
      }
    } catch { failed++; }
  }
  store(CACHE_KEY, { ts: Date.now(), leads: [...state.leads.values()] });
  renderAll();
  $<HTMLDialogElement>("import-dialog")!.close();
  importPlan = null;
  toast("Imported " + made + " new · enriched " + enriched + (failed ? " · " + failed + " failed" : ""), failed > 0);
}

// ---- export -------------------------------------------------------------------------
function exportCsv(): void {
  const rows = visibleLeads();
  const cols = ["name", "business", "profession", "city", "phone", "instagram", "website", "linkedin", "practo", "email", "facebook", "rating", "digitalGap", "pitch", "stage", "priority", "value", "nextFollowUp", "lastContact", "notes", "source"];
  const q = (v: unknown): string => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const lines = [cols.map(q).join(",")];
  for (const l of rows) lines.push(cols.map((c) => q(l[c])).join(","));
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "nanonetes-leads-" + todayISO() + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(rows.length + " leads exported.");
}

// ---- new lead -------------------------------------------------------------------------
async function newLead(): Promise<void> {
  try {
    const r = await fetch(HOST + "/api/admin/crm/leads", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Untitled lead", stage: "new", priority: "normal", source: "manual" }),
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const { id } = (await r.json()) as { id: string };
    state.leads.set(id, { id, name: "Untitled lead", stage: "new", priority: "normal", source: "manual" });
    clearFilters();
    openDrawer(id);
    cursor = { id, colId: "lead" };
    renderTable();
    toast("Lead created — name it, stage it, work it.");
  } catch (e) { toast("Could not create: " + (e as Error).message, true); }
}

// ---- wiring ------------------------------------------------------------------------------
$<HTMLInputElement>("crm-search")!.addEventListener("input", (e) => { state.f.q = (e.target as HTMLInputElement).value.trim(); state.shown = PAGE; renderAll(); });
$<HTMLSelectElement>("filter-stage")!.addEventListener("change", (e) => { state.f.stage = (e.target as HTMLSelectElement).value; state.shown = PAGE; renderAll(); });
$<HTMLSelectElement>("filter-priority")!.addEventListener("change", (e) => { state.f.priority = (e.target as HTMLSelectElement).value; state.shown = PAGE; renderAll(); });
$<HTMLSelectElement>("filter-city")!.addEventListener("change", (e) => { state.f.city = (e.target as HTMLSelectElement).value; state.shown = PAGE; renderAll(); });
$<HTMLInputElement>("filter-due")!.addEventListener("change", (e) => { state.f.due = (e.target as HTMLInputElement).checked; state.shown = PAGE; renderAll(); });
$("crm-clear")!.addEventListener("click", clearFilters);
$("view-table")!.addEventListener("click", () => setView("table"));
$("view-pipeline")!.addEventListener("click", () => setView("pipeline"));
function setView(v: "table" | "pipeline"): void {
  state.view = v;
  $("view-table")!.classList.toggle("is-active", v === "table");
  $("view-pipeline")!.classList.toggle("is-active", v === "pipeline");
  $("view-table")!.setAttribute("aria-selected", String(v === "table"));
  $("view-pipeline")!.setAttribute("aria-selected", String(v === "pipeline"));
  renderAll();
}
$("load-more")!.addEventListener("click", () => { state.shown += PAGE; renderTable(); });
let resizeTimer: Timer = 0;
window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (state.admin && state.view === "table") renderTable(); }, 150); });
$("btn-columns")!.addEventListener("click", (e) => { e.stopPropagation(); togglePanel(); });
$("btn-density")!.addEventListener("click", toggleDensity);
$("btn-export")!.addEventListener("click", exportCsv);
$("btn-new")!.addEventListener("click", newLead);
$("btn-import")!.addEventListener("click", () => { planImport($<HTMLTextAreaElement>("import-text")!.value); $<HTMLDialogElement>("import-dialog")!.showModal(); });
$("import-file")!.addEventListener("change", async (e) => {
  const t = e.target as HTMLInputElement;
  const f = t.files && t.files[0];
  if (!f) return;
  $<HTMLTextAreaElement>("import-text")!.value = await f.text();
  planImport($<HTMLTextAreaElement>("import-text")!.value);
});
$<HTMLTextAreaElement>("import-text")!.addEventListener("input", (e) => planImport((e.target as HTMLTextAreaElement).value));
$("import-go")!.addEventListener("click", runImport);
$("import-close")!.addEventListener("click", () => $<HTMLDialogElement>("import-dialog")!.close());
$("confirm-yes")!.addEventListener("click", () => { $<HTMLDialogElement>("confirm-dialog")!.close(); if (confirmResolve) confirmResolve(true); });
$("confirm-no")!.addEventListener("click", () => { $<HTMLDialogElement>("confirm-dialog")!.close(); if (confirmResolve) confirmResolve(false); });
$<HTMLDialogElement>("confirm-dialog")!.addEventListener("close", () => { if (confirmResolve) { confirmResolve(false); confirmResolve = null; } });

window.NN_AUTH.onAuth(() => load());
