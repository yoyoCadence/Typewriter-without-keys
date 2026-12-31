/**
 * 見字: a Chinese typewriter, half as big as a real one. There are no keys: 2,160 pieces of type lie in a tray, and whoever
 * writes (at +x, looking along -x) leads a pointer over a small chart; a pantograph, its fixed point between the two, moves the
 * tray twice as far the other way, so that the piece wanted comes to the one place where it can be taken. The lever goes down: a
 * rod lifts the piece out from below, two jaws take it, the arm swings up past the ink, and strikes the paper from the front.
 */
import {CASE, type Cutter} from '../glyphs';
import {type SheetView, type SheetViews, type Vec} from './types';

type P = [number, number];
/** Where a piece is taken from the tray (x; z is 0); the shaft of the arm, and how far from it the piece is held. */
const PICK = -15, SHAFT: P = [-65, 52], REACH = 50;
/** The tray: rows along x, columns along z, and from piece to piece. */
const TYPE = {rows: 30, cols: 72, step: 2.6, long: 10, rest: 33, face: 2.4};
const HALF: P = [TYPE.rows * TYPE.step / 2, TYPE.cols * TYPE.step / 2]; // 39 and 93.6
/** The platen: its radius, and its middle: the paper round it is `FACE` before the shaft when the arm stands upright. */
const PLATEN = 13, FACE = 3;

const px = 1.62, area = (x: number, y: number, w: number, h: number): SheetView['area'] => [x, y, w, h];
/** The straight-on views stand side by side here, since it is as wide as it is deep; the rest of the sheet is for the arm and the type. */
const VIEWS: SheetViews & {front: SheetView} = {px, side: {at: [238, 436], area: area(40, 130, 400, 330)}, front: {at: [666, 436], area: area(452, 130, 430, 330)}, top: {at: [238, 760], area: area(40, 546, 400, 424)}};

export const JIANZI = {
  views: VIEWS, pick: PICK, type: TYPE, half: HALF, shaft: SHAFT, reach: REACH, ahead: FACE,
  /** The walnut board it stands on, with a drawer for envelopes in its front; the casting on it. */
  board: {x: [-120, 120] as P, z: 128, h: 12}, drawer: {z: 52, y: [2, 9.6] as P, x: [58, 118] as P, out: 46},
  base: {x: [-114, 70] as P, z: 124, y: [12, 20] as P},
  /** The column behind, and the nose that goes from it over the tray and under the platen, with the shafts of arm and lever. */
  /** The column, and where its two brass words stand on its face: (y, z) of each, and their size. */
  column: {x: [-114, -98] as P, z: 40, top: 92, words: [[72, 21], [58, 21]] as P[], size: 11}, nose: {z: 8, thick: 3, lever: [-65, 82] as P},
  /** The tray's walls: how far out, from, to; its floor. It rolls along x on the rails of the frame, which slides along z on two rods. */
  tray: {wall: 2, y: [30.6, 40] as P, floor: 1.8, wheels: {x: 14, z: 98.6, r: 2.6, y: 30}},
  frame: {x: 52, z: 102, y: [22.6, 27.4] as P, rail: 98.6}, rods: {x: 52, y: 23.4, r: 1.7, half: 121, bush: 25},
  /** The rod that lifts a piece: it ends under the tray, and goes up by so much. */
  lift: {r: 0.95, up: 12}, jaws: {long: 9, open: 1.3},
  /** The ink: the wheel lies in the way of the face at so many degrees, and swings out before it. */
  ink: {at: 52, r: 5, hinge: [-59, 86] as P, away: 42},
  /** The lever: from its shaft to the knob, how far it goes down (radians); `up`: how far the handle alone goes up, freely, out of the way of the tray; its toothed sector and the pinion on the arm's shaft. */
  lever: {knob: [44, 66] as P, z: -15, down: Math.PI / 2 / 6.5, up: 0.84, sector: 26, pinion: 4},
  platen: {at: [SHAFT[0] - FACE - PLATEN, SHAFT[1] + REACH] as P, r: PLATEN, half: 45, knob: {r: 8, long: 9}},
  /** The carriage runs along z on two rods; `start`: how far to the writer's left it stands for the first column. */
  carriage: {rods: [[-104, 104], [-104, 96]] as P[], r: 1.8, half: 62, start: 26, bail: {at: 21, roll: 14}, beam: [86, 93] as P},
  /** The paper: the first word stands `first` under its top edge, the next ones a line further each; red rules, `rule` apart, inside a margin. */
  paper: {wide: 74, long: 105, line: 3.1, first: 12, rule: 8, margin: 7},
  /** The pantograph: its fixed point, where it holds the tray (when the tray is in the middle), the chart under the pointer, half as big as the tray; the bars, from the fixed point to the tray's side, and how far the second pair stands from the first. */
  pantograph: {fixed: 72, tray: 27, y: 47, bar: 66, apart: 22}, chart: {x: 94.5, y: 22, half: [HALF[0] / 2, HALF[1] / 2] as P},
  /** The lamp beside the paper: its foot, elbow and head (x, y), how far to the writer's left foot and head are, and what it shines on. Its switch is a chain hanging by the bulb: how far it hangs, and how far it is pulled. */
  lamp: {foot: [-112, 20] as P, elbow: [-113, 126] as P, head: [-52, 150] as P, z: [70, 34] as P, r: 11, on: [-62, 100, 0] as Vec, chain: {ahead: 5, long: 23, pull: 4}},
  envelope: {wide: 40, tall: 80},
  /** The brass rack on the board where a letter waits for the postman: its place (x, z), half as wide as this, how far it leans back (radians). */
  rack: {at: [100, 92] as P, half: 17, lean: 0.2, high: 26},
  /** How far each layer stands from its place when it is all apart. */
  apart: {paper: 92, carriage: 66, nose: 40, type: 30, tray: 8, frame: -2, chart: 26, linkage: 44, lamp: 64},
  /** What it writes: 「見字如面」, the way old letters begin: to read these words is to see my face. */
  words: '見字如面',
  box: [[-120, 0, -128], [124.3, 155, 128]] as [Vec, Vec], // To the pull of the drawer
};

/** The four pieces that are written with stand near the middle, where the hand finds what it needs most: row, column. */
export const PLACES: P[] = [[17, 30], [10, 41], [19, 45], [12, 28]];
/** Where on the paper each character of a text stands, and last where the next one would. Up to twelve are one column. More of them go on in the next where a mark ends a clause, in three columns at most; where that cannot be, in two that are as long as each other. */
export function columns(text: string): {col: number; row: number}[] {
  const n = [...text].length, half = Math.ceil(n / 2), long: number[] = []; for (const clause of text.match(/[\p{L}\p{N}]+[^\p{L}\p{N}]*|[^\p{L}\p{N}]+/gu) ?? []) {const l = [...clause].length; if (long.length && long.at(-1)! + l <= DOWN) long[long.length - 1] += l; else long.push(l);}
  const each = n <= DOWN ? [n] : long.length <= 3 && Math.max(...long) <= DOWN ? long : [half, n - half], at = each.flatMap((l, col) => Array.from({length: l}, (_, row) => ({col, row}))), last = at[n - 1]; return [...at, {col: last.col, row: last.row + 1}];
}
const DOWN = 12;
/** Where in the tray (what each place of it says, row by row) the characters of a text are taken from: each from the place with it nearest to the middle, and once more from there if it comes again. One the tray does not have is put in the free place nearest to the middle, the four above first. */
export function seek(text: string, tray: readonly string[]): P[] {
  const {rows, cols} = TYPE, far = ([r, c]: P) => Math.hypot(r - rows / 2 + 0.5, c - cols / 2 + 0.5), places = tray.map((_, i): P => [Math.floor(i / cols), i % cols]), nearest = (keep: (i: number) => boolean) => places.filter((_, i) => keep(i)).sort((a, b) => far(a) - far(b));
  const found = new Map<string, P>(), used = new Set<number>(), take = (c: string, q: P) => {found.set(c, q); used.add(q[0] * cols + q[1]);};
  for (const c of new Set(text)) {const [q] = nearest((i) => tray[i] === c); if (q) take(c, q);}
  for (const c of new Set(text)) if (!found.has(c)) take(c, PLACES.find(([r, k]) => !used.has(r * cols + k)) ?? nearest((i) => !used.has(i))[0]);
  return [...text].map((c) => found.get(c)!);
}
/** Where a piece lies while the tray is in the middle (x, z). Rows go away from whoever writes, columns from their left to their right. */
export const seat = (row: number, col: number): P => [PICK + (TYPE.rows / 2 - row - 0.5) * TYPE.step, (TYPE.cols / 2 - col - 0.5) * TYPE.step];
/** How far the tray has to go for a piece to stand in the one place where it is taken. */
export const travel = (row: number, col: number): P => {const [x, z] = seat(row, col); return [PICK - x, -z];};

/**
 * The bars of the pantograph for where the tray is: the places it holds the tray and the pointer, its two elbows, and the ends of
 * the bar that keeps the elbows alike. Seen from above (x, z).
 */
export function pantograph([dx, dz]: P): {fixed: P; tray: P; pointer: P; far: P; near: P; far2: P; near2: P} {
  const {fixed: fx, tray, bar, apart} = JIANZI.pantograph, w: P = [tray + dx - fx, dz], d = Math.hypot(...w), a = Math.atan2(w[1], w[0]) - Math.acos(Math.min(1, d / 2 / bar)); // Its elbow goes to the writer's left
  const u: P = [Math.cos(a), Math.sin(a)], v: P = [(w[0] - u[0] * bar) / bar, (w[1] - u[1] * bar) / bar], at = (p: number, q: number): P => [fx + u[0] * p + v[0] * q, u[1] * p + v[1] * q];
  return {fixed: [fx, 0], tray: at(bar, bar), pointer: at(-bar / 2, -bar / 2), far: at(bar, 0), near: at(-bar / 2, 0), far2: at(bar, apart), near2: at(-bar / 2, apart)};
}

/** Where a place on the arm is when it is swung up by an angle (radians): along it, and ahead of it. */
export const onArm = (angle: number, along = REACH, ahead = 0): P => [SHAFT[0] + Math.cos(angle) * along - Math.sin(angle) * ahead, SHAFT[1] + Math.sin(angle) * along + Math.cos(angle) * ahead];
const step = (v: number, a: number, b: number) => {const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t);};
/** How far the piece on the arm is from a place: the piece reaches a little either side of `reach`, from its face to its foot. */
function clear(angle: number, [x, y]: P): number {
  const c = Math.cos(angle), s = Math.sin(angle), dx = x - SHAFT[0], dy = y - SHAFT[1], along = Math.abs(dx * c + dy * s - REACH) - TYPE.step / 2, ahead = dy * c - dx * s;
  return Math.hypot(Math.max(0, along), Math.max(0, ahead - FACE, FACE - TYPE.long - ahead));
}
/** How far the ink wheel is swung out of the way for an angle of the arm (degrees), 0 to 1: it rolls over the face as the face comes by, and springs back behind the piece. */
export function inkAside(degrees: number): number {
  if (degrees <= 34 || degrees >= 90) return 0;
  if (degrees > 63) return 1 - step(degrees, 76, 89);
  let low = 0; const a = degrees * Math.PI / 180, free = (v: number) => clear(a, inkWheel(v)) >= JIANZI.ink.r; if (free(0)) return 0;
  let high = 1; for (let i = 0; i < 14; i++) {const mid = (low + high) / 2; if (free(mid)) high = mid; else low = mid;} return high;
}
/** The middle of the ink wheel, swung out by a share. */
export function inkWheel(aside: number): P {
  const {at, hinge: [hx, hy], away} = JIANZI.ink, [x, y] = onArm(at * Math.PI / 180), l = Math.hypot(x - hx, y - hy), a = Math.atan2(y - hy, x - hx) + aside * away * Math.PI / 180;
  return [hx + Math.cos(a) * l, hy + Math.sin(a) * l];
}

/** One stroke, 0 to 1: the rod's lift, the jaws' grip, the arm's swing and the lever, 0 to 1 each. It strikes at a half. */
export function stroke(t: number): {lift: number; grip: number; swing: number; lever: number} {
  const swing = t < 0.5 ? step(t, 0.2, 0.52) / step(0.5, 0.2, 0.52) : 1 - step(t, 0.52, 0.8), sharp = t < 0.5 ? swing ** 1.4 : swing;
  return {lift: step(t, 0, 0.12) * (1 - step(t, 0.88, 1)), grip: step(t, 0.12, 0.18) * (1 - step(t, 0.82, 0.88)), swing: sharp, lever: sharp};
}

/**
 * The way of the paper round the platen (x, y), for a place along it: `s` is measured up from where the type strikes. It comes
 * down from behind, goes round underneath, and stands up before the platen, leaning back a little. Also which way its front looks.
 */
export function onPlaten(s: number): {at: P; look: P} {
  const [cx, cy] = JIANZI.platen.at, r = PLATEN, up = 0.22, back = Math.PI - 0.45; // The angles where it leaves the platen, in front and behind
  const a = s / r; if (a <= up && -a <= back) return {at: [cx + Math.cos(a) * r, cy + Math.sin(a) * r], look: [Math.cos(a), Math.sin(a)]};
  const e = a > up ? up : -back, l = Math.abs(a - e) * r, dir: P = a > up ? [-Math.sin(e), Math.cos(e)] : [Math.sin(e), -Math.cos(e)];
  return {at: [cx + Math.cos(e) * r + dir[0] * l, cy + Math.sin(e) * r + dir[1] * l], look: [Math.cos(e), Math.sin(e)]};
}

/** Four words as the tray itself shows them, its pieces standing up: for each place (row × columns + column) whether it belongs to a stroke. */
export function written(words: string = JIANZI.words, cutter: Cutter = CASE): Uint8Array {
  const {rows, cols} = TYPE, wide = 16, tall = 25, low = 2, out = new Uint8Array(rows * cols);
  const all = [...words], first = (4 - all.length) * cols / 8; if (all.length > 4) return out; // More than four do not fit where each can still be read; fewer stand in the middle
  all.forEach((c, i) => {const up = cutter.stands(c, wide, tall); for (let r = 0; r < tall; r++) for (let k = 0; k < wide; k++) if (up[r * wide + k]) out[(low + r) * cols + first + i * cols / 4 + 1 + k] = 1;});
  return out;
}
/** The letter after it has been written: two folds, then into the envelope. Where a place on the paper is, by how far up it is from its middle line (-0.5 to 0.5), as the outer thirds are folded over by `down` and `up` (0 to 1): up the sheet, and out of it. */
export function folded(v: number, up: number, down: number): P {
  const l = JIANZI.paper.long, third = 1 / 6, over = Math.abs(v) - third; if (over <= 0) return [v * l, 0];
  const a = (v > 0 ? up : down) * Math.PI, gap = v > 0 ? 0.5 : 0.25; return [Math.sign(v) * (third + over * Math.cos(a)) * l, over * Math.sin(a) * l + gap * (a > 0 ? (1 - Math.cos(a)) / 2 : 0)];
}
