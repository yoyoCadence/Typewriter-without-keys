/**
 * The picture of a typed line, for the previews that other sites show of its link. There is nothing here that can draw text, so it
 * is put together: a picture with an empty sheet, and the characters, both made beforehand by tools/letter.mjs. All that is packed
 * is packed already; only the rows of the sheet are new, and stand in the file as they are. That is little work for a server.
 */
import {MARKS} from '../shared';

interface Sheet {width: number; height: number; sheet: {x: number; y: number; w: number; h: number}; palette: number[]; /** Of each piece of the picture around the sheet: its length, how long it is packed, its checksum. */ pieces: [number, number, number][]}
interface Type {cell: number; characters: string; long: number[]}
interface Made<T> {head: T; body: Uint8Array}
export type Fetch = (file: string) => Promise<ArrayBuffer>;

const open = <T>(all: ArrayBuffer): Made<T> => {const long = new DataView(all).getUint32(0, true); return {head: JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, long))) as T, body: new Uint8Array(all, 4 + long)};};
let kept: Promise<{sheet: Made<Sheet>; type: Made<Type>; at: Map<string, [number, number]>}> | null = null;
const material = (get: Fetch) => kept ??= Promise.all([get('/letter.bin'), get('/letter-type.bin')]).then(([a, b]) => {
  const type = open<Type>(b), at = new Map<string, [number, number]>(); let from = 0; [...type.head.characters].forEach((c, i) => {at.set(c, [from, from += type.head.long[i]]);}); return {sheet: open<Sheet>(a), type, at};
}).catch((error) => {kept = null; throw error;});

/** The columns of a line, from the right: broken after its marks, so that the characters are as large as they can be in a space so wide and high. */
export function lines(words: string, wide: number, high: number): {columns: string[]; size: number} {
  const clauses = words.match(new RegExp(`[^${MARKS}]+[${MARKS}]*|[${MARKS}]+`, 'gu')) ?? [words]; let best = {columns: [words], size: 0}, much = 0;
  for (let most = 1; most <= [...words].length; most++) {
    const columns: string[] = []; let cut = 0; for (const clause of clauses) {const all = [...clause]; if (all.length > most) cut++; if (columns.length && all.length + [...columns.at(-1)!].length <= most) columns[columns.length - 1] += clause; else for (let i = 0; i < all.length; i += most) columns.push(all.slice(i, i + most).join(''));}
    const size = Math.floor(Math.min(150, high / Math.max(...columns.map((c) => [...c].length)), wide / (columns.length * WIDE - (WIDE - 1)))), good = size * (cut ? 0.78 : 1); if (good > much) {much = good; best = {columns, size};}
  }
  return best;
}
/** How far the columns stand apart, in characters. */
const WIDE = 1.34, EDGE = 26;

let table: Uint32Array | null = null;
function crc(bytes: Uint8Array, from: number, to: number): number {
  table ??= Uint32Array.from({length: 256}, (_, n) => {let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1; return c >>> 0;}); let c = 0xffffffff; for (let i = from; i < to; i++) c = table[(c ^ bytes[i]) & 255] ^ c >>> 8; return (c ^ 0xffffffff) >>> 0;
}
const BASE = 65521;
/** The checksum of two texts of bytes after each other, from the checksum of each and the length of the second. */
const joined = (a: number, b: number, long: number): number => {const rest = long % BASE, a1 = a % 65536, s = (a1 + b % 65536 + BASE - 1) % BASE, t = (rest * a1 + Math.floor(a / 65536) + Math.floor(b / 65536) + BASE - rest) % BASE; return t * 65536 + s;};
const sum = (bytes: Uint8Array): number => {let s = 1, t = 0; for (const v of bytes) {s += v; t += s;} return t % BASE * 65536 + s % BASE;}; // Short enough not to run over

/** A PNG with that line on the sheet, or null where it has a character that the tray does not. */
export async function picture(words: string, get: Fetch): Promise<Uint8Array<ArrayBuffer> | null> {
  const {sheet: {head, body}, type, at} = await material(get), all = [...words]; if (!all.every((c) => at.has(c))) return null;
  const {w, h} = head.sheet, {cell} = type.head, paper = new Uint8Array(w * h), {columns, size} = lines(words, w - EDGE * 2 - 26, h - EDGE * 2 - 26), step = size * WIDE, block = step * (columns.length - 1) + size, right = Math.round((w + block) / 2 - size), top = Math.round((h - Math.max(...columns.map((c) => [...c].length)) * size) / 2);
  const across = (y: number, from: number, to: number) => paper.fill(16, y * w + from, y * w + to), down = (x: number, from: number, to: number) => {for (let y = from; y < to; y++) paper[y * w + x] = 16;};
  for (const [edge, thick] of [[16, 3], [22, 1]]) for (let k = 0; k < thick; k++) {const e = edge + k; across(e, edge, w - edge); across(h - 1 - e, edge, w - edge); down(e, edge, h - edge); down(w - 1 - e, edge, h - edge);}
  for (let c = 0; c <= columns.length; c++) {const x = Math.round(right + size + (step - size) / 2 - c * step); if (x > 30 && x < w - 30) down(x, 23, h - 23);}
  const shapes = new Map(await Promise.all([...new Set(all)].map(async (c) => [c, new Uint8Array(await new Response(new Blob([type.body.slice(...at.get(c)!)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())] as const)));
  columns.forEach((column, c) => [...column].forEach((character, r) => {
    const shape = shapes.get(character)!, value = (x: number, y: number) => {if (x < 0 || y < 0 || x >= cell || y >= cell) return 0; const i = y * cell + x; return i & 1 ? shape[i >> 1] & 15 : shape[i >> 1] >> 4;}, x0 = Math.round(right - c * step), y0 = top + r * size, k = cell / size;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = (x + 0.5) * k - 0.5, v = (y + 0.5) * k - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, ink = (value(i, j) * (1 - a) + value(i + 1, j) * a) * (1 - b) + (value(i, j + 1) * (1 - a) + value(i + 1, j + 1) * a) * b; if (ink >= 0.5) paper[(y0 + y) * w + x0 + x] = Math.round(ink);
    }
  }));

  // The file: its size, its colours, and the picture, whose rows go in between the pieces that are packed already
  const packed = head.pieces.reduce((n, [, long]) => n + long, 0), data = 2 + packed + h * (5 + w) + 5 + 4, colours = Uint8Array.from(head.palette), out = new Uint8Array(8 + 25 + 12 + colours.length + 12 + data + 12), view = new DataView(out.buffer); let o = 0;
  const bytes = (b: ArrayLike<number>) => {out.set(b, o); o += b.length;}, number = (n: number) => {view.setUint32(o, n); o += 4;}, chunk = (name: string, long: number, fill: () => void) => {number(long); const from = o; bytes([...name].map((c) => c.charCodeAt(0))); fill(); number(crc(out, from, o));};
  bytes([137, 80, 78, 71, 13, 10, 26, 10]); chunk('IHDR', 13, () => {number(head.width); number(head.height); bytes([8, 3, 0, 0, 0]);}); chunk('PLTE', colours.length, () => bytes(colours));
  chunk('IDAT', data, () => {
    bytes([0x78, 0x01]); let from = 0, check = 1; head.pieces.forEach(([long, short, own], r) => {bytes(body.subarray(from, from += short)); check = joined(check, own, long); if (r < h) {const row = paper.subarray(r * w, (r + 1) * w); bytes([0, w & 255, w >> 8, ~w & 255, ~w >> 8 & 255]); bytes(row); check = joined(check, sum(row), w);}});
    bytes([1, 0, 0, 255, 255]); number(check);
  }); chunk('IEND', 0, () => undefined); return out;
}
