// Makes media/steps-zh.jpg and media/steps-en.jpg, the four steps in the README, from the running site. To be made again whenever the page looks different.
//   node tools/steps-picture.mjs <address of the running site> <folder of @fontsource/noto-serif-tc> <folder for steps-zh.jpg and steps-en.jpg>
// Needs playwright-core in the folder it is run from, and Chrome, or the browser at CHROME_PATH. Not for the public site: what it types hangs on the wall.
// Best with a new database, so that nothing but the opening lines and these two is on the wall. How many came to that one says nothing about the site, so it is left out.
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {MOST} from '../src/shared.ts';

const [site, fonts, out] = process.argv.slice(2), {chromium} = createRequire(pathToFileURL(process.cwd() + '/').href)('playwright-core'), own = mkdtempSync(join(tmpdir(), 'steps-'));
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(site)) throw new Error('Only for a site on this computer: what is typed here hangs on the wall');
const TEXT = {
  zh: {words: '身體健康，多陪家人', size: 44, steps: [['打一句', `最多 ${MOST} 個字`], ['看它找字', '夾起、上墨、打下去'], ['傳給他', '他會看到它打出來'], ['逛逛別人的', '點一句，打給你看']]},
  en: {words: '平安', size: 42, steps: [['Say it', 'English works too'], ['Watch it hunt', 'Grip, ink, strike'], ['Send it', 'They see it typed'], ['Look around', 'What others typed']]},
};
const browser = await chromium.launch({...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'}), args: ['--no-sandbox', '--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
async function make(tongue) {
  const {words, size, steps} = TEXT[tongue], context = await browser.newContext({viewport: {width: 390, height: 780}, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: tongue === 'zh' ? 'zh-TW' : 'en-US'}), page = await context.newPage(), press = (id) => page.evaluate((i) => document.getElementById(i).click(), id), rest = async (ms) => {await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(ms);}; let n = 0; const shoot = () => page.screenshot({path: join(own, `${tongue}-${++n}.png`)});
  page.setDefaultTimeout(120000); await page.goto(new URL('?from=threads', site).href); await page.addStyleTag({content: '#count{display:none!important}'}); await page.waitForFunction(() => document.querySelector('#stage canvas') && document.querySelector('#wait').hidden && document.querySelector('#say').textContent); if (tongue === 'en') await page.waitForSelector('#tries small'); await page.fill('#words', words); await rest(1500); await shoot();
  await press('go'); await page.waitForFunction((c) => document.querySelector('#cells span')?.textContent.startsWith(c), [...words][0]); await shoot();
  await press('skip'); await page.waitForSelector('#sure[open]'); await press('leap'); await page.waitForSelector('#after:not([hidden])'); await rest(3000); await shoot();
  await press('see'); await page.waitForSelector('#slips li'); await rest(1500); await shoot(); await context.close();
  const file = join(own, `${tongue}.html`); writeFileSync(file, `<!doctype html><meta charset="utf-8">${[500, 900].map((w) => `<link rel="stylesheet" href="${pathToFileURL(resolve(fonts, `${w}.css`)).href}">`).join('')}<style>html,body{margin:0;width:2000px;height:1130px;overflow:hidden;font-family:'Noto Serif TC',serif;color:#fff2d8;text-align:center;background:radial-gradient(circle at 50% 0,#1d4438,#0d2119)}main{position:absolute;top:69px;left:59px;right:59px;display:grid;grid-template-columns:repeat(4,1fr);gap:41px}figure{margin:0}img{display:block;width:100%;box-sizing:border-box;border-radius:48px;border:10px solid #090d0b;box-shadow:0 26px 60px #0009,0 0 0 2px #c79a4a66}figcaption{margin-top:32px;font-weight:500;font-size:29px;line-height:1.4}b{display:block;margin-bottom:10px;font-weight:900;font-size:${size}px;color:#ffe2a8}i{margin-right:1em;font-style:normal}</style><main>${steps.map(([what, how], i) => `<figure><img src="${tongue}-${i + 1}.png"><figcaption><b><i>${i + 1}</i>${what}</b>${how}</figcaption></figure>`).join('')}</main>`);
  const sheet = await browser.newPage({viewport: {width: 2000, height: 1130}}); await sheet.goto(pathToFileURL(file).href); await sheet.evaluate(() => document.fonts.ready); await sheet.waitForTimeout(400); await sheet.screenshot({path: join(out, `steps-${tongue}.jpg`), type: 'jpeg', quality: 90}); console.log(`steps-${tongue}.jpg`);
}
try {await Promise.all(Object.keys(TEXT).map(make));} finally {await browser.close(); rmSync(own, {recursive: true, force: true});}
