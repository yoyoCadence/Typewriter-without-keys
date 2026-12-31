// Makes the picture of three phones for a post: the page, a typed line, the time capsule. It is taken from the running site, so it is to be made again whenever the page looks different.
//   node tools/post-picture.mjs <address of the running site> <folder of @fontsource/noto-serif-tc> <folder for zh-4.jpg and en-4.jpg>
// Needs playwright-core in the folder it is run from, and Chrome, or the browser at CHROME_PATH. Not for the public site: what it types hangs on the wall.
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const [site, fonts, out] = process.argv.slice(2), {chromium} = createRequire(pathToFileURL(process.cwd() + '/').href)('playwright-core'), own = mkdtempSync(join(tmpdir(), 'post-'));
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(site)) throw new Error('Only for a site on this computer: what is typed here hangs on the wall');
const TEXT = {
  zh: {words: '身體健康，多陪家人', head: '打一句，傳出去，封起來', under: ['打下新希望', '傳給朋友', '年中、年底<br>寄還給你'], foot: '免費・不用註冊・手機打開就能玩', size: 34},
  en: {words: '平安', head: 'Type it. Share it. Seal it.', under: ['Type your wish', 'Send it to a friend', 'It comes back in June and December'], foot: 'Free. No sign-up. No Chinese needed.', size: 31},
};
const browser = await chromium.launch({...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'}), args: ['--no-sandbox', '--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
async function make(tongue) {
  const {words, head, under, foot, size} = TEXT[tongue], context = await browser.newContext({viewport: {width: 390, height: 780}, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: tongue === 'zh' ? 'zh-TW' : 'en-US'}), page = await context.newPage(), press = (id) => page.evaluate((i) => document.getElementById(i).click(), id), rest = async (ms) => {await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(ms);}; let n = 0; const shoot = () => page.screenshot({path: join(own, `${tongue}-${++n}.png`)});
  page.setDefaultTimeout(120000); await page.goto(new URL('?from=threads', site).href); await page.waitForFunction(() => document.querySelector('#stage canvas') && document.querySelector('#wait').hidden); if (tongue === 'en') await page.waitForSelector('#tries small'); await page.fill('#words', words); await rest(1500); await shoot();
  await press('go'); await page.waitForTimeout(1500); await press('skip'); await page.waitForSelector('#sure[open]'); await press('leap'); await page.waitForSelector('#after:not([hidden])'); await rest(3000); await shoot(); await press('seal'); await rest(2500); await shoot(); await context.close();
  const file = join(own, `${tongue}.html`); writeFileSync(file, `<!doctype html><meta charset="utf-8">${[500, 700, 900].map((w) => `<link rel="stylesheet" href="${pathToFileURL(resolve(fonts, `${w}.css`)).href}">`).join('')}<style>html,body{margin:0;width:1080px;height:1350px;overflow:hidden;font-family:'Noto Serif TC',serif;color:#fff2d8;text-align:center;background:radial-gradient(circle at 50% 20%,#1d4438,#0d2119)}h1{position:absolute;top:130px;left:0;right:0;margin:0;font-weight:900;font-size:${tongue === 'zh' ? 74 : 70}px;line-height:normal;color:#ffe2a8}main{position:absolute;top:310px;left:44px;right:44px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px}figure{margin:0}img{display:block;width:100%;box-sizing:border-box;border-radius:34px;border:7px solid #090d0b;box-shadow:0 26px 60px #0009,0 0 0 2px #c79a4a66}figcaption{margin-top:34px;font-weight:700;font-size:${size}px;line-height:1.4}footer{position:absolute;left:0;right:0;bottom:78px;font-weight:500;font-size:38px}</style><h1>${head}</h1><main>${under.map((u, i) => `<figure><img src="${tongue}-${i + 1}.png"><figcaption>${u}</figcaption></figure>`).join('')}</main><footer>${foot}</footer>`);
  const sheet = await browser.newPage({viewport: {width: 1080, height: 1350}}); await sheet.goto(pathToFileURL(file).href); await sheet.evaluate(() => document.fonts.ready); await sheet.waitForTimeout(400); await sheet.screenshot({path: join(out, `${tongue}-4.jpg`), type: 'jpeg', quality: 93}); console.log(`${tongue}-4.jpg`);
}
try {await Promise.all(Object.keys(TEXT).map(make));} finally {await browser.close(); rmSync(own, {recursive: true, force: true});}
