import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import test from 'node:test';
import {find, read, says, sounds, LINES} from '../src/page/meaning';
import {letterIn, linkTo} from '../src/page/link';
import {FOLLOW} from '../src/page/site';
import {post, sentences} from '../src/page/posts';
import {offered, wishing} from '../src/page/season';
import {SAY, ago, first} from '../src/page/tongue';
import {WORDS} from '../src/page/words';
import {cameFrom, onThreads, onX, pictureAt} from '../src/page/world';
import {MOST, STANDS, hangs, pack, postIn, shareIn, writes} from '../src/shared';
import {TRAY} from '../src/machine/type/tray';

const PAGE = 'https://jianzi.example/', tray = new Set(TRAY.join('')), page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('a letter comes out of its address as it went in; nobody can read it there, and only what may hang on the wall is told to the server', () => {
  for (const words of ['見字如面', '想', '今天早點回家吃飯', 'LOVE', '2027', '𠮷野家', '一二三四五六七八九十百千', '願長輩健康自在，孩子平安成長，全家順心如意。']) for (const how of ['type', 'sea'] as const) {
    if (!writes(words, how)) continue; const link = linkTo(`${PAGE}?lang=en#old`, {words, how}); assert.deepEqual(letterIn(link), {words, how}); const {pathname, hash} = new URL(link); assert.deepEqual([pathname, hash.startsWith('#w=')], hangs(words) ? [`/w/${pack(words)}`, false] : ['/', true]); for (const c of words) assert.ok(!/\p{Script=Han}/u.test(c) || !decodeURIComponent(link).includes(c));
  }
});
test('the owner\'s posts are known by any address that Threads and X give for them', () => {
  for (const a of ['https://www.threads.com/@some.body_1/post/DKx-1_abcDE', ' https://www.threads.net/@a/post/DKx-1_abcDE?xmt=AQF&slof=1 ', 'threads.com/t/DKx-1_abcDE/']) {const {at, ...p} = postIn(a)!; assert.deepEqual(p, {on: 'post', id: 'DKx-1_abcDE'}, a); assert.match(at, /^https:\/\/(www\.)?threads\.(com|net)\/(@[\w.]+\/post|t)\/DKx-1_abcDE$/);}
  for (const a of ['https://x.com/some_body/status/2006012345678901234', ' https://twitter.com/a/status/2006012345678901234?s=46&t=abc ', 'https://mobile.x.com/a/status/2006012345678901234/photo/1', 'x.com/i/status/2006012345678901234', 'https://x.com/i/web/status/2006012345678901234']) {const {at, ...p} = postIn(a)!; assert.deepEqual(p, {on: 'postX', id: '2006012345678901234'}, a); assert.match(at, /^https:\/\/[\w.]+\/[\w/]+\/status\/2006012345678901234$|^https:\/\/x\.com\/i\/status\/2006012345678901234$/);}
  for (const no of ['', 'https://www.threads.com/@a', 'https://evil.example/https://threads.com/@a/post/DKx1abc', 'https://threads.com.evil.example/@a/post/DKx1abc', 'javascript:alert(1)', 'https://x.com/a', 'https://x.com/a/status/abcdefgh', 'https://x.com.evil.example/a/status/2006012345678901234', 'https://evilx.com/a/status/2006012345678901234']) assert.equal(postIn(no), null, no);
});
test('the short address that the Threads app shares is known, but is no post', () => {
  for (const a of ['https://www.threads.com/share/IeZngA5UI', ' threads.net/share/IeZngA5UI/?igsh=1 ']) {assert.equal(shareIn(a), 'https://www.threads.com/share/IeZngA5UI', a); assert.equal(postIn(a), null);} for (const no of ['', 'https://www.threads.com/share/', 'https://threads.com.evil.example/share/IeZngA5UI', 'http://www.threads.com/share/IeZngA5UI', 'https://x.com/share/IeZngA5UI', 'https://www.threads.com/@a/post/DKx-1_abcDE']) assert.equal(shareIn(no), null, no);
});
test('there are many sentences to post with a wish, no two alike, and what they say of studies is what was found', () => {
  for (const tongue of ['zh', 'en'] as const) {
    const all = sentences(tongue, 2027), more = sentences(tongue, null); assert.ok(all.length >= 30 && more.length >= 8); assert.equal(new Set([...all, ...more]).size, all.length + more.length); assert.equal(new Set(all.map((s) => s.split('\n')[0])).size, all.length); assert.ok(!/聽說|保證|undefined|\$\{|\d%/.test(all.join())); assert.ok(!/20\d\d/.test(more.join()));
    assert.deepEqual([0, 0.5, 0.999999, 1].map((d) => post('平安', tongue, 2027, d).split('\n').slice(1).join('\n')), [all[0], all[Math.floor(all.length / 2)], all.at(-1), all.at(-1)]);
    assert.match(post('平安', tongue, 2027, 0, true), tongue === 'zh' ? /^「平安」\n2027，我一定要實現！\n/ : /^「平安」\nI will make it happen in 2027!\n/); assert.equal(post('平安', tongue, null, 0, true), post('平安', tongue, null, 0));
  }
});
test('Threads and X open with the line, its meaning and its link in the text, under the owner\'s post if there is one', () => {
  const says = (address: string) => {const u = new URL(address); return [u.origin + u.pathname, Object.fromEntries(u.searchParams)];}, link = linkTo(PAGE, {words: '身體健康！', how: 'type'});
  for (const tongue of ['zh', 'en'] as const) for (const year of [2027, null]) for (const vow of [false, true]) for (let i = 0, all = sentences(tongue, year).length; i < all; i++) {
    const text = `${post('字'.repeat(MOST), tongue, year, i / all, vow)}\n${link}`; assert.ok(text.includes(`「${'字'.repeat(MOST)}」`)); const weight = [...text.replace(link, 'u'.repeat(23))].reduce((n, c) => n + (c.charCodeAt(0) < 0x1100 ? 1 : 2), 0); assert.ok(weight <= 280, `X takes no more than 280: ${weight}`); assert.ok(text.startsWith('「'), 'in a list of replies the line itself comes first');
    assert.deepEqual(says(onThreads(text, {visitors: 1, characters: 1})), ['https://www.threads.com/intent/post', {text}]); assert.deepEqual(says(onThreads(text, {visitors: 1, characters: 1, post: 'DKx1abcDE', postX: '200601234567'})), ['https://www.threads.com/intent/post', {text, reply_post_shortcode: 'DKx1abcDE'}]);
    assert.deepEqual(says(onX(text, {visitors: 1, characters: 1, post: 'DKx1abcDE'})), ['https://x.com/intent/tweet', {text}]); assert.deepEqual(says(onX(text, {visitors: 1, characters: 1, postX: '200601234567'})), ['https://x.com/intent/tweet', {text, in_reply_to: '200601234567'}]);
  }
  assert.equal(pictureAt('身體健康！'), `/w/${pack('身體健康！')}.png?2`); assert.equal(pictureAt('打我0912345678'), null);
});
test('whoever comes from X is led back to X, whoever comes from Threads to Threads, and a friend\'s link tells nothing of it', () => {
  const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', from = (address = PAGE, kept: string | null = null, referrer = '', agent = SAFARI) => cameFrom(address, kept, referrer, agent);
  for (const r of ['https://t.co/', 'https://x.com/', 'https://mobile.twitter.com/a', 'android-app://com.twitter.android/']) assert.equal(from(PAGE, null, r), 'x', r); for (const r of ['https://www.threads.com/', 'https://l.threads.com/?u=x', 'https://threads.net/@a', 'android-app://com.instagram.barcelona']) assert.equal(from(PAGE, null, r), 'threads', r);
  for (const r of ['', 'https://jianzi.example/', 'https://www.google.com/', 'https://netflix.com/', 'https://x.com.evil.example/', 'https://notthreads.com/', 'about:client']) assert.equal(from(PAGE, null, r), null, r); assert.equal(from(PAGE, null, '', `${SAFARI} Barcelona 390.0.0`), 'threads'); assert.equal(from(PAGE, null, '', `${SAFARI} Twitter for iPhone/11.1`), 'x'); assert.equal(from(PAGE, null, '', 'TwitterAndroid'), 'x');
  assert.equal(from(`${PAGE}?from=x`), 'x'); assert.equal(from(`${PAGE}?lang=en&from=threads`), 'threads'); assert.equal(from(`${PAGE}?from=elsewhere`), null); assert.equal(from(PAGE, 'x'), 'x'); assert.equal(from(PAGE, 'nonsense'), null); assert.equal(from(`${PAGE}?from=threads`, 'x'), 'threads'); assert.equal(from(`${PAGE}?from=threads`, 'threads', 'https://t.co/'), 'x', 'a link made for Threads, put on X');
  for (const words of ['想你', 'LOVE']) for (const how of ['type', 'sea'] as const) for (const place of ['threads', 'x'] as const) {const link = linkTo(`${PAGE}?from=x#old`, {words, how}, place); assert.deepEqual(letterIn(link), {words, how}); assert.equal(from(link), place); assert.ok(!link.includes(words)); assert.equal(from(linkTo(PAGE, {words, how})), null);}
});
test('an address that somebody made up is no letter', () => {
  const packed = (text: string) => Buffer.from(text).toString('base64url'); assert.deepEqual(letterIn(`${PAGE}#w=${packed('晚安')}&fbclid=1`), {words: '晚安', how: 'type'}); for (const q of ['', '#owner', '#w=', '#w=%%%', '#w=____', `#w=${packed('<img src=x>')}`, `#w=${packed('字'.repeat(MOST + 1))}`, '#w=5pep6bue5Zue5a6', '#m=sea']) assert.equal(letterIn(PAGE + q), null, q); for (const path of ['w/', 'w/____', `w/${packed('<img src=x>')}`, `w/${packed('字'.repeat(MOST + 1))}`, `x/${packed('晚安')}`]) assert.equal(letterIn(PAGE + path), null, path); assert.deepEqual(letterIn(`${PAGE}w/${packed('晚安')}?m=sea&fbclid=1`), {words: '晚安', how: 'sea'});
  assert.deepEqual(letterIn(`${PAGE}#w=${packed('今天早點回家')}&m=sea`), {words: '今天早點回家', how: 'type'}, 'too many to stand up are typed on paper');
});
test('only letters, characters, figures and marks are typed, and only Chinese hangs on the wall', () => {
  assert.equal(writes(' 早點 回家 ', 'type'), '早點回家'); assert.equal(writes('字'.repeat(MOST), 'type')!.length, MOST); for (const no of ['', '   ', '字'.repeat(MOST + 1), '！！', '你好🌙', '你好@', '🌙', '<b>x</b>', 'a\u0000b']) assert.equal(writes(no, 'type'), null, no); assert.equal(writes('字'.repeat(STANDS + 1), 'sea'), null);
  for (const [typed, written] of [['你好!', '你好！'], ['平安, 健康.', '平安，健康。'], ['然後......', '然後…'], ['真的?~', '真的？～'], ['“好”', '「好」'], ['加油！', '加油！']]) assert.equal(writes(typed, 'type'), written);
  for (const yes of ['今天早點回家', '身體健康，萬事如意！', '2027平安', '希望家人平安健康，工作順利，每天都有好心情。']) assert.ok(hangs(yes), yes); for (const no of ['Amy生日快樂', '0912345678', '打我0912', '打我12，34，56', '零九一二三四五六七八', '零九一，二三四，五六七八', '2027', '！', '', '字'.repeat(MOST + 1)]) assert.ok(!hangs(no), no);
});
test('both languages say everything, and everything the page asks for', () => {
  const shape = (o: object): unknown => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'object' ? shape(v) : typeof v])); assert.deepEqual(shape(SAY.en), shape(SAY.zh)); for (const [, k] of page.matchAll(/data-say="(\w+)"/g)) assert.equal(typeof SAY.zh[k as 'wait'], 'string', k);
  const walk = (o: object, at: string): void => {for (const [k, v] of Object.entries(o)) if (typeof v === 'object') walk(v, `${at}.${k}`); else if (typeof v === 'string' && !['.name', '.other'].includes(`${at}.${k}`)) assert.ok(!/\p{Script=Han}/u.test(v), `English ${at}.${k}: ${v}`);}; walk(SAY.en, '');
  assert.match(SAY.en.count(1234, 5678), /1,234.*5,678/); assert.ok(!SAY.zh.count(null, 0).includes('null'));
});
test('it begins in the language that was asked for, then the one chosen before, then the browser\'s', () => {
  assert.equal(first(`${PAGE}?lang=en`, 'zh', ['zh-TW']), 'en'); assert.equal(first(PAGE, 'zh', ['en']), 'zh'); assert.equal(first(PAGE, null, ['zh-TW', 'en']), 'zh'); assert.equal(first(PAGE, null, ['zh']), 'zh'); assert.equal(first(PAGE, 'x', ['fr-FR', 'zh']), 'en'); assert.equal(first(PAGE, null, []), 'en');
  assert.equal(ago(0, 60_000, 'en'), 'Just now'); assert.match(ago(0, 3 * 3_600_000, 'en'), /3 hr/); assert.match(ago(0, 3 * 3_600_000, 'zh'), /3 小時/);
});
test('somebody who only knows English finds the Chinese', () => {
  const best = (q: string) => find(q, 6, (w) => [...w].every((c) => tray.has(c))).map((g) => g.words); for (const [q, words] of [['moon', '月'], ['love', '愛'], ['Miss you', '想你'], ['home', '家'], ['thank you', '謝謝你'], ['dog', '狗'], ['rain', '雨'], ['sorry', '對不起'], ['ni hao', '你好'], ['good', '好'], ['red', '紅'], ['mother', '媽'], ['to eat', '吃']]) assert.ok(best(q).slice(0, 4).includes(words), `${q}: ${best(q)}`); assert.equal(best('love')[0], '愛'); assert.deepEqual(best('xyzzy'), []); assert.deepEqual(best(''), []);
});
test('what is offered can be typed, and is spelt out one sound for each character', () => {
  for (const [words, pinyin, english] of [...LINES, ...WORDS]) {assert.equal(pinyin.split(' ').length, [...words].length, words); assert.ok(english && !/\p{Script=Han}/u.test(english)); for (const c of words) assert.ok(tray.has(c), `${c} of ${words} is not in the tray`);}
  assert.equal(says('今天早點回家')!.english, 'Come home early today'); assert.deepEqual(read('我想喝咖啡').map((g) => g.words), ['我', '想', '喝', '咖啡']); assert.deepEqual(sounds('昨天下雨'), ['zuó', 'tiān', 'xià', 'yǔ']); assert.equal(sounds('龘A').length, 2);
  for (const c of tray) assert.ok(read(c)[0].english, c); const opening = readFileSync(new URL('../drizzle/0001_opening.sql', import.meta.url), 'utf8'); const all = [...opening.matchAll(/\('(\p{Script=Han}+)'/gu)].map((m) => m[1]); assert.equal(all.length, 10); for (const w of all) assert.ok(says(w), `${w} has no English`);
});
test('the page has what a preview shows, and what the owner fills in is an address', () => {
  for (const p of ['og:title', 'og:description', 'twitter:card']) assert.ok(page.includes(`"${p}"`), p); assert.equal(page.match(/content="https:\/\/[a-z0-9.-]+\/preview\.jpg"/g)?.length, 2, 'whole addresses, for hosts that give out the page without asking the server'); assert.ok(statSync(new URL('../public/preview.jpg', import.meta.url)).size < 300_000); if (FOLLOW) assert.equal(new URL((FOLLOW as {url: string}).url).protocol, 'https:');
});
test('what is offered goes with the time of the year, and says in English what it means', () => {
  for (const [y, m, d, year] of [[2026, 11, 19, null], [2026, 11, 20, 2027], [2026, 11, 31, 2027], [2027, 0, 1, 2027], [2027, 0, 31, 2027], [2027, 1, 1, null]] as const) assert.equal(wishing(new Date(y, m, d)), year);
  assert.ok(offered(new Date(2026, 11, 31), 'zh').includes('明年見')); assert.ok(!offered(new Date(2027, 0, 1), 'zh').includes('明年見')); assert.ok(offered(new Date(2027, 0, 1), 'zh').includes('新年新希望')); assert.ok(!offered(new Date(2027, 5, 1), 'zh').join('').includes('新年'));
  for (const day of [new Date(2026, 11, 31), new Date(2027, 0, 1), new Date(2027, 5, 1)]) for (const [tongue, many] of [['zh', 4], ['en', 6]] as const) {const all = offered(day, tongue); assert.equal(new Set(all).size, many); for (const words of all) {assert.ok(writes(words, 'type')); assert.ok(LINES.some(([w]) => w === words), words);}}
});
