// Puts the stamp of whoever made this on the pictures that links are shown with: makes media/stamp.png, and public/preview.jpg out of
// media/preview-bare.jpg. Then run tools/letter.mjs, which puts the same stamp beside the sheet of a typed line.
//   node tools/stamp.mjs <folder of @fontsource/noto-serif-tc>
// Needs playwright-core in the folder it is run from, and Chrome, or the browser at CHROME_PATH.
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {MAKER} from '../src/page/site.ts';

const [fonts] = process.argv.slice(2), {chromium} = createRequire(pathToFileURL(process.cwd() + '/').href)('playwright-core'), at = (p) => new URL(`../${p}`, import.meta.url), data = (p, type) => `data:image/${type};base64,${readFileSync(at(p)).toString('base64')}`, own = mkdtempSync(join(tmpdir(), 'stamp-'));
const browser = await chromium.launch({...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'}), args: ['--no-sandbox', '--allow-file-access-from-files']}), page = await browser.newPage({viewport: {width: 1200, height: 630}});
const draw = async (body) => {const file = join(own, 'page.html'); writeFileSync(file, `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${pathToFileURL(resolve(fonts, '900.css')).href}"><style>html,body{margin:0;background:transparent}${body}`); await page.goto(pathToFileURL(file).href); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);};
try {
  // Twice the size at which it is shown. The same holes as on the page, 16 px apart
  await draw(`div{position:relative;display:grid;grid-template-rows:1fr auto;justify-items:center;box-sizing:border-box;width:288px;height:352px;padding:26px 20px 20px;background:#f3e7cd;-webkit-mask:radial-gradient(circle at 50%,#0000 8.6px,#000 9.6px) -16px -16px/32px 32px,linear-gradient(#000 0 0) 50%/calc(100% - 22px) calc(100% - 22px) no-repeat}img{height:246px}b{font:900 40px/1.2 "Noto Serif TC";color:#2b1a12}</style><div><img src="${data('media/mascot.png', 'png')}"><b>${MAKER} 製</b></div>`);
  await page.locator('div').screenshot({path: at('media/stamp.png').pathname, omitBackground: true}); console.log('media/stamp.png');
  await draw(`body{width:1200px;height:630px;overflow:hidden;background:url(${data('media/preview-bare.jpg', 'jpeg')})}img{position:absolute;right:58px;bottom:16px;width:116px;transform:rotate(4deg);filter:drop-shadow(0 6px 12px #000a)}</style><img src="${data('media/stamp.png', 'png')}">`);
  await page.screenshot({path: at('public/preview.jpg').pathname, type: 'jpeg', quality: 88}); console.log('public/preview.jpg');
} finally {await browser.close(); rmSync(own, {recursive: true, force: true});}
