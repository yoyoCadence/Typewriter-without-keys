// Makes what the server puts the pictures of typed lines together from: public/letter.bin, the picture with its empty sheet, and
// public/letter-type.bin, every character. Only needed again when that picture is to look different; after tools/stamp.mjs, if the stamp is.
//   node tools/letter.mjs <folder of @fontsource/noto-serif-tc>
// Needs playwright-core in the folder it is run from, and Chrome, or the browser at CHROME_PATH.
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {constants, deflateRawSync} from 'node:zlib';
import {MARKS} from '../src/shared.ts';
import {TRAY} from '../src/machine/type/tray.ts';

const [fonts] = process.argv.slice(2), {chromium} = createRequire(pathToFileURL(process.cwd() + '/').href)('playwright-core'), here = (p) => new URL(`../public/${p}`, import.meta.url);
const W = 1200, H = 630, SHEET = {x: 676, y: 34, w: 468, h: 562}, CELL = 96, characters = [...TRAY.join(''), ...MARKS, ...'0123456789'];
const browser = await chromium.launch({...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'}), args: ['--no-sandbox', '--allow-file-access-from-files']}), page = await browser.newPage({viewport: {width: W, height: H}});
const css = readFileSync(`${fonts}/700.css`, 'utf8').replaceAll('url(./', `url(${pathToFileURL(fonts).href}/`), photo = readFileSync(here('../media/preview-bare.jpg')).toString('base64'), stamp = readFileSync(here('../media/stamp.png')).toString('base64');
const own = mkdtempSync(join(tmpdir(), 'letter-')), sheet = join(own, 'sheet.html'); writeFileSync(sheet, `<!doctype html><meta charset="utf-8"><style>${css} body{margin:0;width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#1d1522;font-family:"Noto Serif TC"} .pic{position:absolute;inset:0 auto 0 0;width:648px;background:url(data:image/jpeg;base64,${photo}) -20px 0;-webkit-mask-image:linear-gradient(90deg,#000 78%,transparent)}
.name{position:absolute;left:0;right:0;bottom:0;padding:70px 0 22px 34px;background:linear-gradient(transparent,#120c16e6 60%);color:#ffd98a;font-weight:700;font-size:27px}.name b{font-size:40px;color:#f5ecd9;margin-right:14px}
.stamp{position:absolute;left:512px;top:424px;width:140px;transform:rotate(-5deg);filter:drop-shadow(0 8px 16px #000b)}
.under{position:absolute;left:${SHEET.x}px;top:${SHEET.y}px;width:${SHEET.w}px;height:${SHEET.h}px;box-shadow:0 14px 40px #000c;background:#f3e7cd}</style><div class="pic"></div><div class="name"><b>見字</b>Typewriter Without Keys</div><img class="stamp" src="data:image/png;base64,${stamp}"><div class="under"></div>`); await page.goto(pathToFileURL(sheet).href); rmSync(own, {recursive: true});
await page.evaluate(() => document.fonts.load('700 40px "Noto Serif TC"', '見字Typewriter')); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300); const shot = (await page.screenshot()).toString('base64');

// At most 256 colours: 0 to 15 are the paper with more and more ink, 16 is the red of its rules, the rest is the picture
const text = (bytes) => {let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s);}; await page.addScriptTag({content: `const text = ${text}`});
const {palette, pixels} = await page.evaluate(async ({shot, W, H}) => {
  const image = new Image(); image.src = `data:image/png;base64,${shot}`; await image.decode(); const c = Object.assign(document.createElement('canvas'), {width: W, height: H}), d = c.getContext('2d', {willReadFrequently: true}); d.drawImage(image, 0, 0); const {data} = d.getImageData(0, 0, W, H);
  // Median cut, then the error is spread to the neighbours
  let boxes = [[]]; for (let i = 0; i < data.length; i += 4 * 3) boxes[0].push([data[i], data[i + 1], data[i + 2]]); const widest = (b) => [0, 1, 2].map((k) => {let lo = 255, hi = 0; for (const p of b) {lo = Math.min(lo, p[k]); hi = Math.max(hi, p[k]);} return hi - lo;});
  while (boxes.length < 239) {let best = 0, much = -1, along = 0; boxes.forEach((b, i) => {const w = widest(b), k = w.indexOf(Math.max(...w)), v = w[k] * Math.sqrt(b.length); if (v > much) {much = v; best = i; along = k;}}); const b = boxes[best].sort((p, q) => p[along] - q[along]), half = b.length >> 1; boxes.splice(best, 1, b.slice(0, half), b.slice(half));}
  const mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t)), paper = [243, 231, 205], ink = [43, 26, 18], palette = [...Array.from({length: 16}, (_, i) => mix(paper, ink, i / 15)), [201, 86, 63], ...boxes.map((b) => [0, 1, 2].map((k) => Math.round(b.reduce((s, p) => s + p[k], 0) / Math.max(1, b.length))))];
  const error = new Float32Array((W + 2) * (H + 1) * 3), pixels = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, e = (y * (W + 2) + x + 1) * 3, want = [0, 1, 2].map((k) => data[i + k] + error[e + k]); let best = 17, far = Infinity; for (let n = 17; n < palette.length; n++) {const p = palette[n], q = (p[0] - want[0]) ** 2 + (p[1] - want[1]) ** 2 + (p[2] - want[2]) ** 2; if (q < far) {far = q; best = n;}}
    pixels[y * W + x] = best; for (let k = 0; k < 3; k++) {const off = want[k] - palette[best][k]; error[e + 3 + k] += off * 7 / 16; error[e + (W + 2) * 3 - 3 + k] += off * 3 / 16; error[e + (W + 2) * 3 + k] += off * 5 / 16; error[e + (W + 2) * 3 + 3 + k] += off / 16;}
  }
  return {palette, pixels: text(pixels)};
}, {shot, W, H}).then((all) => ({...all, pixels: Buffer.from(all.pixels, 'base64')})), glyphs = [];
for (let i = 0; i < characters.length; i += 200) glyphs.push(...(await page.evaluate(async ({characters, CELL}) => {
  const c = Object.assign(document.createElement('canvas'), {width: CELL, height: CELL}), d = c.getContext('2d', {willReadFrequently: true}), glyphs = []; await document.fonts.load(`700 ${CELL}px "Noto Serif TC"`, characters.join(''));
  for (const ch of characters) {
    d.clearRect(0, 0, CELL, CELL); d.save(); d.font = `700 ${CELL * 0.94}px "Noto Serif TC"`; d.textAlign = 'center'; const m = d.measureText('國'), own = d.measureText(ch), han = /\p{Script=Han}/u.test(ch); d.translate(CELL / 2, CELL / 2); if ('～…「」'.includes(ch)) d.rotate(Math.PI / 2);
    d.fillText(ch, han ? 0 : (own.actualBoundingBoxLeft - own.actualBoundingBoxRight) / 2, ((han ? m : own).actualBoundingBoxAscent - (han ? m : own).actualBoundingBoxDescent) / 2); d.restore();
    const a = d.getImageData(0, 0, CELL, CELL).data, out = new Uint8Array(CELL * CELL / 2); for (let i = 0; i < CELL * CELL; i += 2) out[i >> 1] = Math.round(a[i * 4 + 3] / 17) << 4 | Math.round(a[i * 4 + 7] / 17); glyphs.push(text(out));
  }
  return glyphs;
}, {characters: characters.slice(i, i + 200), CELL})).map((g) => Buffer.from(g, 'base64'))); await browser.close();

/** What stands before the bytes says how to read them: its length, then JSON. */
const file = (name, head, parts) => {const said = Buffer.from(JSON.stringify(head)), long = Buffer.alloc(4); long.writeUInt32LE(said.length); const all = Buffer.concat([long, said, ...parts]); writeFileSync(here(name), all); console.log(name, all.length);};
const adler = (b) => {let s = 1, t = 0; for (const v of b) {s = (s + v) % 65521; t = (t + s) % 65521;} return (t * 65536 + s) >>> 0;};
// The picture around the sheet is packed beforehand in pieces, between which the rows of the sheet are put as they are
const raw = Buffer.alloc((W + 1) * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) raw[y * (W + 1) + 1 + x] = pixels[y * W + x];
const pieces = []; let from = 0; for (let r = 0; r <= SHEET.h; r++) {const to = r < SHEET.h ? (SHEET.y + r) * (W + 1) + 1 + SHEET.x : raw.length; pieces.push(raw.subarray(from, to)); from = to + SHEET.w;}
const packed = pieces.map((p) => deflateRawSync(p, {level: 9, finishFlush: constants.Z_SYNC_FLUSH})); file('letter.bin', {width: W, height: H, sheet: SHEET, palette: palette.flat(), pieces: pieces.map((p, i) => [p.length, packed[i].length, adler(p)])}, packed);
const drawn = glyphs.map((g) => deflateRawSync(g, {level: 9})); file('letter-type.bin', {cell: CELL, characters: characters.join(''), long: drawn.map((g) => g.length)}, drawn);
