// shared/webnetes/breakpoints.ts — the Wix Studio breakpoint model, ONE home.
//
// Wix ships three built-in breakpoints, quoted from the manual:
//   Desktop: "1001px and up"
//   Tablet:  "751px - 1000px"
//   Mobile:  "320px - 750px"
// "You can add up to 3 additional breakpoints" and "You can define up to 6
// different breakpoints for each page / master section on your site." The
// site "must have at least one breakpoint ... it is not possible to remove the
// top breakpoint from the list."
// (https://support.wix.com/en/article/studio-editor-designing-across-breakpoints,
//  https://support.wix.com/en/article/studio-editor-managing-breakpoints)
//
// The emitted override query for every non-desktop breakpoint is
// `@media (max-width:<its upper bound>px)`, largest bound FIRST, so the
// manual's cascade holds by construction: "Changes you make on larger
// breakpoints trickle down to smaller breakpoints, but changes on smaller
// breakpoints don't affect larger breakpoints." Desktop is the base layer —
// it has no override query of its own.
//
// Where the manual is silent, this file says so: it publishes no default
// editing width per breakpoint, and no numeric range for a newly added
// breakpoint. The preview widths below are this engine's own, chosen INSIDE
// each documented range; the add-breakpoint bounds are this engine's own and
// are documented at `additionalMaxOK`.

/** One breakpoint: an inclusive viewport range, plus the editing preview
 *  width the device toggle snaps the canvas to (null = Desktop's fluid width). */
export interface Breakpoint {
  /** stable id: a built-in ("desktop" | "tablet" | "mobile") or an additional
   *  breakpoint's author slug. Doubles as the `bp` override layer's key
   *  (Desktop is the base layer, `sec.style`, and is never a key). */
  id: string;
  /** the manual's label ("Desktop"/"Tablet"/"Mobile"), or "<max>px and down". */
  label: string;
  /** inclusive lower bound in px. */
  min: number;
  /** inclusive upper bound in px; null on the top breakpoint (unbounded). */
  max: number | null;
  /** the canvas preview width (px); null = the desktop's fluid width. */
  editingWidth: number | null;
}

/** "Desktop: 1001px and up" — the top breakpoint cannot be removed. */
export const DESKTOP_MIN = 1001;
/** "Mobile: 320px - 750px" — the viewport floor the manual names. */
export const MIN_VIEWPORT = 320;
/** "You can define up to 6 different breakpoints for each page / master section." */
export const MAX_BREAKPOINTS_PER_PAGE = 6;
/** "You can add up to 3 additional breakpoints." */
export const MAX_ADDITIONAL_BREAKPOINTS = 3;

/** The three built-ins, top first (the manual's own order). The ids a `bp`
 *  override layer may be keyed by are the two non-desktop ones. */
export const BUILTIN_BREAKPOINTS: readonly Breakpoint[] = [
  { id: "desktop", label: "Desktop", min: DESKTOP_MIN, max: null, editingWidth: null },
  { id: "tablet", label: "Tablet", min: 751, max: 1000, editingWidth: 768 },
  { id: "mobile", label: "Mobile", min: 320, max: 750, editingWidth: 390 },
];

/** The ids the built-ins own — an additional breakpoint may not squat on them. */
export const RESERVED_BREAKPOINT_IDS: readonly string[] = BUILTIN_BREAKPOINTS.map((b) => b.id);

/** An additional breakpoint the author adds. Wix's "Add Breakpoint" control
 *  ("enter the pixels") sets exactly its upper bound; the lower bound is the
 *  next-smaller breakpoint's upper bound + 1, so the ranges always complete
 *  the gap (managing-breakpoints: "it changes the px range of the other
 *  breakpoints to complete the gap"). */
export interface AdditionalBreakpoint {
  id: string;
  max: number;
}

/** The manual gives no numeric range for a new breakpoint, so this is the
 *  engine's own, and it is documented: an additional breakpoint partitions the
 *  sub-desktop range, so its upper bound sits strictly above the viewport floor
 *  and strictly below Desktop's 1001px floor. It can never equal a built-in or
 *  another breakpoint's bound (that would leave two rules fighting at one
 *  width). */
export function additionalMaxOK(max: number, taken: readonly number[] = []): boolean {
  return Number.isInteger(max) && max > MIN_VIEWPORT && max < DESKTOP_MIN && !taken.includes(max);
}

/** The non-desktop breakpoints an override layer can target, largest bound
 *  first — the exact order the @media rules must be emitted in for the Wix
 *  cascade ("larger trickles down to smaller"). Built-ins always present. */
export function overrideBreakpoints(additional: AdditionalBreakpoint[] | undefined): Array<{ id: string; max: number }> {
  const list: Array<{ id: string; max: number }> = [
    { id: "tablet", max: 1000 },
    { id: "mobile", max: 750 },
  ];
  for (const a of additional ?? []) list.push({ id: a.id, max: a.max });
  // largest range first, so a smaller breakpoint's later rule wins (the cascade)
  return list.sort((a, b) => b.max - a.max);
}

/** The full breakpoint set for the editor chrome: Desktop first, then every
 *  non-desktop breakpoint from widest to narrowest (the manual's top-down bar). */
export function allBreakpoints(additional: AdditionalBreakpoint[] | undefined): Breakpoint[] {
  const rest = overrideBreakpoints(additional);
  const out: Breakpoint[] = [
    { id: "desktop", label: "Desktop", min: DESKTOP_MIN, max: null, editingWidth: null },
  ];
  rest.forEach((bp, i) => {
    const builtin = BUILTIN_BREAKPOINTS.find((b) => b.id === bp.id);
    const nextSmaller = rest[i + 1]?.max ?? (MIN_VIEWPORT - 1);
    out.push({
      id: bp.id,
      label: builtin ? builtin.label : `${bp.max}px and down`,
      min: nextSmaller + 1,
      max: bp.max,
      editingWidth: builtin ? builtin.editingWidth : bp.max,
    });
  });
  return out;
}
