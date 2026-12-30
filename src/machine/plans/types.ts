/**
 * What a design sheet and its model share. An asset is drawn before it is modelled: its plan (this folder) holds the
 * numbers, tools/library/sheets.ts draws the sheet from them, and src/library/models builds the model from the same ones.
 * Millimetres: +x to the right of the side view, +y up, +z towards whoever looks at the side view.
 */
export type Vec = [number, number, number];
export type Curve = (x: number) => number;

/** Where the straight-on views stand on a sheet of 1600 by 1000: pixels to the millimetre, and where the plan's origin falls. */
export interface SheetViews {px: number; side: SheetView; top: SheetView; front: SheetView | null}
export interface SheetView {
  /** The plan's origin on the sheet. */
  at: [number, number];
  /** The part of the sheet the view takes up: x, y, width, height. */
  area: [number, number, number, number];
  /** Pixels to the millimetre, where this view is drawn at a scale of its own. */
  px?: number;
}
export const SHEET = {width: 1600, height: 1000} as const;

type Area = SheetView['area'];
/** The two layouts: long things have their plan under the side view, tall ones the front beside it. */
const WIDE: Record<'side' | 'top' | 'front' | 'action', Area> = {side: [40, 104, 820, 406], top: [40, 546, 820, 424], front: [880, 104, 360, 406], action: [880, 546, 360, 424]};
const TALL: Record<'side' | 'top' | 'front' | 'action' | 'closed', Area> = {side: [40, 104, 420, 476], top: [40, 616, 420, 354], front: [480, 104, 400, 476], closed: [480, 616, 400, 354], action: [900, 104, 340, 866]};
export const LAYOUT = {wide: WIDE, tall: TALL};

/** Views on a layout: `left` and `ground` are where the origin stands in the side view, from its area's left and top edges. */
export function views(layout: 'wide' | 'tall', px: number, left: number, ground: number, middle = 0.5): SheetViews & {front: SheetView} {
  const a = LAYOUT[layout];
  return {px,
    side: {at: [a.side[0] + left, a.side[1] + ground], area: a.side},
    top: {at: [a.top[0] + left, a.top[1] + a.top[3] * middle], area: a.top},
    front: {at: [a.front[0] + a.front[2] / 2, a.front[1] + ground], area: a.front}};
}
