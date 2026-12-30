/**
 * Cuts characters that are not in the case of 見字: with the type the machine has that this is shown on. Words that are all in the
 * case are cut from it, so that they look like the rest of the tray; one that is not brings all of them over, so that they look alike.
 */
import {CASE, CHARACTERS, type Cutter} from './glyphs';

const SERIF = '"Noto Serif TC","Songti TC","Source Han Serif TC",PMingLiU,"Noto Serif CJK TC","Noto Serif SC","Songti SC",SimSun,serif', SANS = '"Noto Sans TC","PingFang TC","Microsoft JhengHei","Noto Sans CJK TC","PingFang SC","Microsoft YaHei",sans-serif', EM = 100;

/** How much of each place of a field is covered by a character, the top row first. It is drawn on a field `fill` of whose size is one em; what is small in its em, as Latin letters are, is drawn up to half as large again. */
function covered(c: string, wide: number, tall: number, font: string, fill: number, fine: number): Float32Array {
  const canvas = document.createElement('canvas'), w = canvas.width = wide * fine, h = canvas.height = tall * fine, d = canvas.getContext('2d', {willReadFrequently: true}), out = new Float32Array(wide * tall); if (!d) return out;
  d.font = font; d.textBaseline = 'alphabetic'; const m = d.measureText(c), left = m.actualBoundingBoxLeft, right = m.actualBoundingBoxRight, up = m.actualBoundingBoxAscent, down = m.actualBoundingBoxDescent, k = Math.min(1.5, Math.max(1, 0.86 * EM / Math.max(left + right, up + down, 1))) * fill / EM;
  const han = /\p{Script=Han}/u.test(c), middle = han ? 0 : (up - down) / 2; if (han) d.textBaseline = 'middle'; // A character keeps its place in its em: 一 stands where it stands; a letter is put in the middle
  const low = han ? (() => {const n = d.measureText('國'); return (n.actualBoundingBoxAscent - n.actualBoundingBoxDescent) / 2;})() : middle, side = han ? d.measureText(c).width / 2 : (right - left) / 2;
  d.setTransform(w * k, 0, 0, h * k, w / 2 - side * w * k, h / 2 + low * h * k); d.fillText(c, 0, 0);
  const {data} = d.getImageData(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[Math.floor(y / fine) * wide + Math.floor(x / fine)] += data[(y * w + x) * 4 + 3] / 255 / (fine * fine); return out;
}

const BRUSH: Cutter = {
  print: (c, n, put) => covered(c, n, n, `700 ${EM}px ${SERIF}`, 0.94, 3).forEach((v, i) => {if (v > 0.004) put(i % n, Math.floor(i / n), Math.min(1, v));}),
  stands: (c, wide, tall) => {
    const all = covered(c, wide, tall, `400 ${EM}px ${SANS}`, 1.06, 8), out = new Uint8Array(wide * tall), at = (limit: number) => {let n = 0; for (const v of all) if (v > limit) n++; return n / all.length;}; let limit = 0.42; while (at(limit) > 0.46 && limit < 0.8) limit += 0.04; // A crowded character keeps some air between its strokes
    all.forEach((v, i) => {if (v > limit) out[(tall - 1 - Math.floor(i / wide)) * wide + i % wide] = 1;}); return out;
  },
};
export const cutterFor = (words: string): Cutter => [...words].every((c) => CHARACTERS.includes(c)) ? CASE : BRUSH;
