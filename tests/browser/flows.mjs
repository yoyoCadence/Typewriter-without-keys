// The site as people use it, in a real browser and against the real server: one types and sends, the other opens the link, sees
// it typed, and types in turn; one hangs a line on the wall, another finds it there; in Chinese and in English.
//   npm run build && npm run db && npx wrangler dev --port 4300 --var OWNER_KEY:test-key
//   node tests/browser/flows.mjs http://127.0.0.1:4300/ <outDir> [p390 s360 l844 d1280]
// Sizes may run side by side against one server: each has an opening line of its own for the owner to take down.
// Needs playwright-core in the folder it is run from. Uses installed Chrome, or the browser at CHROME_PATH.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const [base, out, ...rest] = process.argv.slice(2), VIEWPORTS = {p390: {width: 390, height: 844, mobile: true}, s360: {width: 360, height: 640, mobile: true}, l844: {width: 844, height: 390, mobile: true}, d1280: {width: 1280, height: 800, mobile: false}}; mkdirSync(out, {recursive: true});
const {chromium} = createRequire(pathToFileURL(process.cwd() + '/').href)('playwright-core');
const browser = await chromium.launch({...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'}), args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}); let failed = 0;

for (const name of rest.length ? rest : ['p390', 'd1280']) {
  const {width, height, mobile} = VIEWPORTS[name], opener = ['那年夏天真好', '慢慢來比較快', '你吃飯了沒', '路上小心'][Object.keys(VIEWPORTS).indexOf(name)], errors = [], line = [...'春夏秋冬山水風雨'][Math.floor(Math.random() * 8)] + [...'東西南北'][Math.floor(Math.random() * 4)] + '好風光';
  // The sheet a phone shares with is not there in a test: what would have been sent is kept
  const person = async (locale) => {const c = await browser.newContext({viewport: {width, height}, hasTouch: mobile, isMobile: mobile, locale}); await c.addInitScript(() => {window.sent = []; navigator.share = async (d) => {window.sent.push(d.url);}; Object.defineProperty(navigator, 'clipboard', {value: {writeText: async (t) => {window.sent.push(t);}}});}); return c;};
  const open = async (who, url) => {const p = await who.newPage(); p.setDefaultTimeout(60_000); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => {if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errors.push(m.text().slice(0, 200));}); await p.goto(url); return p;};
  const step = async (what, page, run) => {try {await run(); console.log(`ok   ${name} ${what}`);} catch (e) {failed++; console.log(`FAIL ${name} ${what}: ${String(e.message).split('\n').slice(0, 3).join(' ')}`); await page.screenshot({path: join(out, `${name}-fail-${failed}.png`)}).catch(() => {});}};
  const press = (p, id) => p.evaluate((i) => {const b = document.getElementById(i); if (!b.offsetParent) throw new Error(`${i} is not to be seen`); b.click();}, id), head = (p, text) => p.waitForFunction((t) => document.querySelector('#head').textContent === t, text), says = (p, text) => p.waitForFunction((t) => document.querySelector('#say').textContent === t, text), cells = (p) => p.evaluate(() => [...document.querySelectorAll('#cells span')].map((c) => c.firstChild?.textContent || '_').join('')), leap = async (p) => {await p.waitForSelector('#skip:not([hidden])'); await press(p, 'skip'); await p.waitForSelector('#after:not([hidden])');};
  const fits = async (p) => {const r = await p.evaluate(() => {const panel = document.querySelector('#panel'), scrolls = getComputedStyle(panel).overflowY === 'auto'; return {wide: document.documentElement.scrollWidth - innerWidth, low: [...document.querySelectorAll('#panel button,#panel input,#panel a')].filter((b) => b.offsetParent && !b.closest('#wall,#about')).map((b) => [b.id || b.textContent, b.getBoundingClientRect()]).filter(([, b]) => (!scrolls && b.bottom > innerHeight + 1) || b.right > innerWidth + 1 || b.left < -1).map(([n]) => n), stage: document.querySelector('#stage').clientHeight};}); assert.deepEqual([r.wide, r.low], [0, []], JSON.stringify(r)); assert.ok(r.stage > 150, `the machine has ${r.stage} px`);}, shot = (p, n) => p.screenshot({path: join(out, `${name}-${n}.png`)});

  const zh = await person('zh-TW'), a = await open(zh, base); let link = '';
  await step('opens in Chinese, and says which visitor one is', a, async () => {await a.waitForFunction(() => document.querySelector('#stage canvas') && document.querySelector('#wait').hidden); await head(a, '打一句話，傳給一個人'); await a.waitForFunction(() => /你是第 \d/.test(document.querySelector('#count').textContent)); await fits(a); await shot(a, '1-write');});
  await step('says what cannot be typed', a, async () => {for (const [text, how] of [['想你！', 'type'], ['這一句話實在是太長太長了啦', 'type'], ['今天早點回家', 'sea']]) {await press(a, how); await a.fill('#words', text); await press(a, 'go'); assert.match(await a.textContent('#say'), /請打 1 到|最多 4 個字/);} await press(a, 'type');});
  await step('types six characters, counts them, and gives a link that does not say what it carries', a, async () => {
    await a.fill('#words', '今天早點回家'); await a.press('#words', 'Enter'); await head(a, '正在打你的話'); await a.waitForFunction(() => /「今」在第 \d+ 排第 \d+ 格/.test(document.querySelector('#say').textContent)); await fits(a); await leap(a); await head(a, '打好了，要傳給誰？'); assert.equal(await cells(a), '今天早點回家'); await fits(a); await shot(a, '2-done');
    await press(a, 'next'); await a.waitForFunction(() => window.sent.length); link = await a.evaluate(() => window.sent[0]); assert.ok(link.startsWith(`${base}#w=`) && !decodeURIComponent(link).includes('家')); await press(a, 'other'); await a.waitForFunction(() => /一共打了 \d/.test(document.querySelector('#count').textContent));
  });
  await step('hangs a line where all can see it', a, async () => {await a.fill('#words', line); await press(a, 'go'); await leap(a); await press(a, 'hang'); await says(a, '貼好了，現在大家都看得到'); assert.equal(await a.textContent('#hang'), '從牆上收回');}); await a.close();

  const en = await person('en-US'), b = await open(en, link || base);
  await step('a friend abroad sees it typed, is not told before, and reads what it means', b, async () => {
    await head(b, 'Someone typed you a message'); await b.waitForFunction(() => /Character 1 is in row/.test(document.querySelector('#say').textContent)); assert.equal(await cells(b), '______'); assert.ok(!/今天|回家|early/.test(await b.evaluate(() => document.querySelector('#panel').innerText + document.querySelector('#cells').ariaLabel))); await leap(b); await head(b, 'This was typed for you'); assert.equal(await cells(b), '今天早點回家'); assert.match(await b.textContent('#means'), /Come home early today.*回家 to come home/); assert.equal(await b.textContent('#cells rt'), 'jīn'); await fits(b); await b.waitForTimeout(1200); await shot(b, '3-read');
  });
  await step('finds the Chinese for an English word, and types it', b, async () => {
    await press(b, 'next'); await head(b, 'Type a line. Send it to one person.'); assert.equal(new URL(b.url()).hash, ''); await b.locator('#words').pressSequentially('moon'); await b.waitForSelector('#finds button'); await fits(b); await shot(b, '4-find'); await b.locator('#finds button', {hasText: '月 yuè'}).click(); assert.equal(await b.inputValue('#words'), '月'); await b.locator('#words').pressSequentially('home'); await b.press('#words', 'Enter'); assert.equal(await b.inputValue('#words'), '月家'); await b.fill('#words', 'xyzzy'); await says(b, 'No character found for “xyzzy”. Try a simpler word');
    await press(b, 'sea'); await b.fill('#words', '想你'); await press(b, 'go'); await leap(b); assert.match(await b.textContent('#means'), /Miss you/); await b.waitForTimeout(1500); await shot(b, '5-risen');
  });
  await step('sees what others typed, has it typed again, and reports it', b, async () => {
    await press(b, 'see'); await head(b, 'See what others typed'); const slip = b.locator('#slips button', {hasText: line}); await slip.waitFor(); assert.ok(await b.locator('#slips li').count() > 10); assert.match(await b.textContent('#count'), /\d+ visitors?, \d+ characters typed/); await fits(b); await b.waitForTimeout(600); await shot(b, '6-wall');
    await b.evaluate((l) => [...document.querySelectorAll('#slips button')].find((x) => x.ariaLabel.startsWith(l)).click(), line); await leap(b); await head(b, 'A line from the wall'); assert.equal(await cells(b), line); await fits(b); await press(b, 'object'); await says(b, 'Thank you for telling us');
  });
  await step('changes the language, and keeps it', b, async () => {await press(b, 'tongue'); await head(b, '牆上的一句話'); assert.equal(await b.evaluate(() => document.documentElement.lang), 'zh-Hant'); assert.ok(await b.isHidden('#means')); await press(b, 'tell'); await head(b, '關於這台機器'); await fits(b); await shot(b, '7-about'); await b.goto(base); await head(b, '打一句話，傳給一個人'); await press(b, 'tongue'); await head(b, 'Type a line. Send it to one person.');}); await en.close();

  const d = await open(zh, base);
  await step('whoever hung it takes it back', d, async () => {await press(d, 'see'); await d.locator('#slips button', {hasText: line}).waitFor(); await d.evaluate((l) => [...document.querySelectorAll('#slips button')].find((x) => x.ariaLabel.startsWith(l)).click(), line); await leap(d); assert.equal(await d.textContent('#object'), '從牆上收回'); await press(d, 'object'); await says(d, '收回來了，牆上已經沒有這一句'); await press(d, 'other'); await d.locator('#slips li').first().waitFor(); assert.equal(await d.locator('#slips button', {hasText: line}).count(), 0);});
  await step('the owner takes a line down and puts it back', d, async () => {d.once('dialog', (x) => x.accept('test-key')); await d.goto('about:blank'); await d.goto(`${base}#owner`); const take = d.locator('#slips li', {hasText: opener}).locator('button').nth(1); await take.waitFor(); await d.waitForFunction(() => document.querySelectorAll('#slips li button').length > 10); assert.equal(await take.textContent(), '站主：拿下來'); await take.evaluate((x) => x.click()); await says(d, '拿下來了'); assert.equal(await take.textContent(), '站主：放回去'); await take.evaluate((x) => x.click()); await says(d, '放回去了');});
  await step('the owner is nobody without the key', d, async () => {d.once('dialog', (x) => x.accept('wrong')); await d.goto('about:blank'); await d.goto(`${base}#owner`); await says(d, '這不是你能拿下來的');});
  await step('goes on without its server', d, async () => {await d.route('**/api/**', (r) => r.abort()); await d.goto('about:blank'); await d.goto(base); await d.fill('#words', '等我'); await press(d, 'sea'); await press(d, 'go'); await leap(d); assert.ok(await d.isHidden('#hang')); await press(d, 'see'); await says(d, '現在連不到牆，等一下再試；打字和傳給朋友不受影響。');});
  if (errors.length) {failed++; console.log(`FAIL ${name} errors: ${[...new Set(errors)].join(' | ')}`);} await zh.close();
}
await browser.close(); console.log(failed ? `${failed} failed` : 'All flows pass'); process.exit(failed ? 1 : 0);
