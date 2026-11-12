// shared/webnetes/catalog/citizens/table.ts — the Table citizen (Wix Studio's
// Layout Tools > Tables). Wix's control surface maps to the model:
//  · Settings: "Clicking selects" Nothing | Rows | Cells; "Links open in"
//    new / current window; Date format.
//  · Layout: Table height; Column width Equal | Custom (px / % / Auto);
//    Show header + Header height; Row height; Direction LTR / RTL; Alignment.
//  · Settings and Layout apply to every breakpoint — the citizen has one set.
//
// The table data is two transparent longtext controls — one header per line,
// one row per line with " | " between cells — so the Inspector's existing
// textarea edits it without a bespoke grid widget. A cell may carry the house
// link convention [label](https://url). ISO dates (2026-11-12) are reformatted
// by the Date format control; a non-date cell passes through untouched.
import { esc, spine, foot, mdLinks } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { encodeSettings, int, lines, onOff, oneOf, readSettings, str } from "./settings.ts";

const VARIANTS = ["table"] as const;
type Variant = (typeof VARIANTS)[number];

const DATE_FORMATS = ["YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY", "D MMM YYYY"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const tableSpecs: PropSpec[] = [
  { name: "caption", tier: "recommended", type: "text", label: "Caption", description: "The table's caption line — what the grid holds, said once above it." },
  { name: "columns", tier: "recommended", type: "longtext", label: "Columns", description: "One header label per line; the first line is the first column." },
  { name: "rows", tier: "recommended", type: "longtext", label: "Rows", description: "One row per line, cells split by ' | '; a cell may use [label](https://url) for a link." },
  { name: "selectMode", tier: "recommended", type: "enum", label: "Clicking selects", options: ["nothing", "rows", "cells"], description: "What a click selects — nothing at all, a whole row, or one cell." },
  { name: "linkTarget", tier: "advanced", type: "enum", label: "Links open in", options: ["new", "current"], description: "Whether a link in a cell opens a new window or the current one." },
  { name: "dateFormat", tier: "advanced", type: "enum", label: "Date format", options: [...DATE_FORMATS], description: "How ISO dates read — 2026-11-12 becomes 12/11/2026, 11/12/2026, or 12 Nov 2026." },
  { name: "tableHeight", tier: "advanced", type: "number", label: "Table height", range: [0, 2000], step: 10, unit: "px", description: "The scroll viewport's height in pixels; 0 lets the table take its natural height." },
  { name: "columnWidth", tier: "advanced", type: "enum", label: "Column width", options: ["equal", "custom"], description: "Equal shares the width evenly; custom reads the width value below." },
  { name: "columnWidthValue", tier: "advanced", type: "text", label: "Set column width", description: "A custom width in px or %, or 'auto' — applied when Column width is Custom." },
  { name: "showHeader", tier: "advanced", type: "enum", label: "Show header", options: ["off", "on"], description: "Shows the header row built from the Columns lines." },
  { name: "headerHeight", tier: "advanced", type: "number", label: "Header height", range: [24, 120], step: 2, unit: "px", description: "The header row's height in pixels." },
  { name: "rowHeight", tier: "advanced", type: "number", label: "Row height", range: [24, 200], step: 2, unit: "px", description: "Each body row's height in pixels." },
  { name: "direction", tier: "advanced", type: "enum", label: "Direction", options: ["ltr", "rtl"], description: "The reading direction — left-to-right, or right-to-left for RTL scripts." },
  { name: "align", tier: "advanced", type: "enum", label: "Alignment", options: ["left", "center", "right"], description: "How cell text sits inside its column." },
];

interface TableSettings {
  caption: string;
  columns: string;
  rows: string;
  selectMode: "nothing" | "rows" | "cells";
  linkTarget: "new" | "current";
  dateFormat: (typeof DATE_FORMATS)[number];
  tableHeight: number;
  columnWidth: "equal" | "custom";
  columnWidthValue: string;
  showHeader: "on" | "off";
  headerHeight: number;
  rowHeight: number;
  direction: "ltr" | "rtl";
  align: "left" | "center" | "right";
}

// The CMS door: a section's `bind` replaces a prop with the collection's
// records (objects). The table flattens those records back into its line
// grammar, so "Connect to CMS" is real on the same envelope the studio's
// ISSUE-46 binding already carries — no bespoke table dataset widget needed.
const textOf = (v: unknown, fallback: string): string => {
  if (!Array.isArray(v)) return str(v, fallback);
  return v.map((entry) => {
    if (entry && typeof entry === "object") {
      return Object.values(entry as Record<string, unknown>).map((x) => String(x ?? "")).join(" | ");
    }
    return String(entry ?? "");
  }).join("\n");
};

const read = (p: Record<string, unknown>): TableSettings => ({
  caption: str(p["caption"], "Hours and fees"),
  columns: textOf(p["columns"], "Service\nLength\nFee"),
  rows: textOf(p["rows"], "First visit | 50 min | Rs 1,800\nFollow-up | 40 min | Rs 1,400"),
  selectMode: oneOf(p["selectMode"], ["nothing", "rows", "cells"], "nothing"),
  linkTarget: oneOf(p["linkTarget"], ["new", "current"], "new"),
  dateFormat: oneOf(p["dateFormat"], DATE_FORMATS, "YYYY-MM-DD"),
  tableHeight: int(p["tableHeight"], 0, 0, 2000),
  columnWidth: oneOf(p["columnWidth"], ["equal", "custom"], "equal"),
  columnWidthValue: str(p["columnWidthValue"], "auto"),
  showHeader: onOff(p["showHeader"]),
  headerHeight: int(p["headerHeight"], 40, 24, 120),
  rowHeight: int(p["rowHeight"], 36, 24, 200),
  direction: oneOf(p["direction"], ["ltr", "rtl"], "ltr"),
  align: oneOf(p["align"], ["left", "center", "right"], "left"),
});

const fmtDate = (cell: string, format: TableSettings["dateFormat"]): string => {
  const m = cell.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return cell;
  const y = m[1] ?? "", mo = m[2] ?? "", d = m[3] ?? "";
  const month = Number(mo);
  if (month < 1 || month > 12) return cell;
  if (format === "DD/MM/YYYY") return `${d}/${mo}/${y}`;
  if (format === "MM/DD/YYYY") return `${mo}/${d}/${y}`;
  if (format === "D MMM YYYY") return `${Number(d)} ${MONTHS[month - 1]} ${y}`;
  return cell;
};

const widthValue = (v: string): string =>
  /^(\d+(\.\d+)?(px|%|rem|em)?|auto)$/i.test(v.trim()) ? v.trim() : "auto";

const cellHtml = (raw: string, s: TableSettings): string => {
  const text = fmtDate(raw, s.dateFormat);
  let html = mdLinks(esc(text));
  if (s.linkTarget === "new") html = html.replace(/<a /g, '<a target="_blank" ');
  return html;
};

export const table: CitizenDef = {
  kind: "table",
  name: "Table",
  category: "Layout Tools",
  variants: [...VARIANTS],
  propSpecs: tableSpecs,
  defaults: () => ({
    caption: "Hours and fees",
    columns: "Service\nLength\nFee",
    rows: "First visit | 50 min | Rs 1,800\nFollow-up | 40 min | Rs 1,400",
    selectMode: "nothing",
    linkTarget: "new",
    dateFormat: "YYYY-MM-DD",
    tableHeight: 0,
    columnWidth: "equal",
    columnWidthValue: "auto",
    showHeader: "on",
    headerHeight: 40,
    rowHeight: 36,
    direction: "ltr",
    align: "left",
  }),
  render: (p, v) => {
    const variant = (v ?? "table") as Variant;
    if (!VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "table": unknown variant "${v}" (known: ${VARIANTS.join(", ")})`);
    }
    const s = read(p as Record<string, unknown>);
    const settings = encodeSettings(s);
    const cols = lines(s.columns);
    const rows = lines(s.rows).map((line) => line.split("|").map((c) => c.trim()));
    const head = s.showHeader === "on" && cols.length
      ? `\n      <thead><tr>${cols.map((c) => `<th scope="col">${cellHtml(c, s)}</th>`).join("")}</tr></thead>`
      : "";
    const body = rows.length
      ? `\n      <tbody>${rows.map((r) => `\n        <tr>${r.map((c) => `<td>${cellHtml(c, s)}</td>`).join("")}</tr>`).join("")}\n      </tbody>`
      : "";
    const empty = rows.length ? "" : `\n    <p class="tb-empty">No rows yet — add one per line in the Inspector.</p>`;
    const caption = s.caption.trim() ? `\n      <caption class="tb-caption">${esc(s.caption)}</caption>` : "";
    const scrollStyle = s.tableHeight > 0 ? ` style="max-height:${s.tableHeight}px;overflow:auto"` : "";
    const tableStyle = `--tb-row:${s.rowHeight}px;--tb-head:${s.headerHeight}px;${s.columnWidth === "custom" ? `--tb-col:${widthValue(s.columnWidthValue)};` : ""}`;
    const headerRule = s.columnWidth === "custom"
      ? `  & .tb-table th { width: var(--tb-col, auto); }`
      : `  & .tb-table { table-layout: fixed; }`;
    return spine("table", `.nn-table {
  & .tb { margin: 0; }
  & .tb-scroll { width: 100%; }
  & .tb-table { width: 100%; border-collapse: collapse; font-size: .95rem; }
  & .tb-caption { caption-side: top; text-align: ${s.align}; font-family: var(--display, Georgia, serif); font-size: 1.02rem; padding: 0 0 8px; }
  & .tb-table th, & .tb-table td { text-align: ${s.align}; padding: 0 12px; height: var(--tb-row, 36px); border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); vertical-align: middle; }
  & .tb-table th { height: var(--tb-head, 40px); font-family: var(--label, system-ui, sans-serif); font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.62)); border-bottom-color: var(--line, rgba(0,0,0,.2)); }
  ${headerRule}
  & .tb-select-rows tbody tr { cursor: pointer; }
  & .tb-select-cells td { cursor: cell; }
  & .tb-select-nothing th, & .tb-select-nothing td { user-select: none; }
  & .tb-select-rows tbody tr:hover, & .tb-select-cells td:hover { background: var(--accent-soft, rgba(0,0,0,.04)); }
  & .tb-empty { margin: 10px 0 0; font-size: .9rem; color: var(--soft, rgba(0,0,0,.55)); }
  @media (max-width: 559px) { & .tb-table { font-size: .88rem; } & .tb-table th, & .tb-table td { padding: 0 8px; } }
}`)
      + `\n  <div class="tb" data-nn-settings="${settings}">\n    <div class="tb-scroll"${scrollStyle}>\n      <table class="tb-table tb-select-${s.selectMode}" dir="${s.direction}" style="${esc(tableStyle)}">${caption}${head}${body}\n      </table>\n    </div>${empty}\n  </div>\n${foot("table")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="table"')) {
      throw new WebnetesError(`citizen "table" extract: the data-component="table" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "table");
  },
};
