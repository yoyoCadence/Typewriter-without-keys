/** The full tray of 見字: 2,160 different characters, cut from a typeface that is fetched only for this machine. */
import {TRAY} from './tray';

export interface Tray {
  /** What lies in it, row by row from the nearest, each from the left. */
  characters: readonly string[];
  /** Characters side by side on a sheet, `across` in each row, each on a field of `cell` by `cell`: how much of each place is covered, the top row first. */
  sheet(characters: readonly string[], cell: number, across: number): Float32Array;
}
/** Marks that lie on their side where one writes downwards. */
const LAID = '～…「」';
const FAMILY = 'Jianzi Type', EM = 0.92, OTHERS = '"Noto Serif TC","Songti TC","Source Han Serif TC",PMingLiU,"Noto Serif CJK TC","Songti SC",SimSun,serif';

/** Draws with the machine's own typeface; what that does not have, with the serif of the device. */
function sheet(characters: readonly string[], cell: number, across: number): Float32Array {
  const canvas = document.createElement('canvas'), w = canvas.width = cell * across, h = canvas.height = cell * Math.ceil(characters.length / across), d = canvas.getContext('2d', {willReadFrequently: true}), out = new Float32Array(w * h); if (!d) return out;
  d.font = `700 ${cell * EM}px "${FAMILY}",${OTHERS}`; d.textAlign = 'center'; const m = d.measureText('國'), low = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  characters.forEach((c, i) => {
    const x = (i % across + 0.5) * cell, y = (Math.floor(i / across) + 0.5) * cell; if (/\p{Script=Han}/u.test(c)) {d.fillText(c, x, y + low); return;}
    const own = d.measureText(c); d.save(); d.translate(x, y); if (LAID.includes(c)) d.rotate(Math.PI / 2); d.fillText(c, (own.actualBoundingBoxLeft - own.actualBoundingBoxRight) / 2, (own.actualBoundingBoxAscent - own.actualBoundingBoxDescent) / 2); d.restore(); // A letter, a figure or a mark stands in the middle of its piece
  });
  const {data} = d.getImageData(0, 0, w, h); for (let i = 0; i < out.length; i++) out[i] = data[i * 4 + 3] / 255; return out;
}
let made: Promise<Tray | null> | null = null;
/** The tray with its typeface; null where there is nothing to draw with, or the typeface cannot be had: the machine then has the characters that are drawn by hand. */
export function fullTray(): Promise<Tray | null> {
  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return Promise.resolve(null);
  return made ??= new FontFace(FAMILY, `url(${new URL('./serif.woff2', import.meta.url).href})`, {weight: '700'}).load().then((face): Tray => {document.fonts.add(face); return {characters: [...TRAY.join('')], sheet};}).catch((error) => {console.error('The typeface of the tray did not come', error); made = null; return null;});
}
