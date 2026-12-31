import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {inflateSync} from 'node:zlib';
import {hangs, pack, yearFor, type Wall} from '../src/shared';
import server, {type Env} from '../src/worker';
import {OBJECTIONS, OFTEN, SEALS, blocked} from '../src/worker/rules';

const HERE = 'https://jianzi.example', KEY = 'the-owner', drizzle = new URL('../drizzle/', import.meta.url);
/** What the server uses of D1, over the SQLite that Node has, with the same migrations. */
function site(more: Partial<Env> = {}) {
  const lite = new DatabaseSync(':memory:'); for (const f of readdirSync(drizzle).filter((n) => n.endsWith('.sql')).sort()) for (const s of readFileSync(new URL(f, drizzle), 'utf8').split('--> statement-breakpoint')) lite.exec(s);
  const prepare = (sql: string, args: any[] = []): any => {const all = () => {const s = lite.prepare(sql); if (/^\s*select|returning/i.test(sql)) return {results: s.all(...args), meta: {changes: 0}}; return {results: [], meta: {changes: Number(s.run(...args).changes)}};}; return {bind: (...a: any[]) => prepare(sql, a), all: async () => all(), run: async () => all(), first: async (k?: string) => {const [r] = all().results as any[]; return r ? k ? r[k] : r : null;}, now: all};};
  const env = {DB: {prepare, batch: async (l: any[]) => l.map((s) => s.now())}, OWNER_KEY: KEY, ...more} as unknown as Env;
  const ask = async (path: string, body?: object, headers: Record<string, string> = {}) => {const r = await server.fetch(new Request(`${HERE}/api${path}`, {method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: {...body && {origin: HERE}, ...headers}}), env); return {status: r.status, ...await r.json() as any};};
  return {ask, lite, wall: async (headers = {}) => (await ask('/wall', undefined, headers)) as Wall};
}
const who = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

test('ten lines hang there from the beginning, marked as the maker\'s, and count for nobody', async () => {
  const {wall} = site(), w = await wall(); assert.equal(w.letters.length, 10); assert.ok(w.letters.every((l) => l.at === 0 && hangs(l.words) && !blocked(l.words))); assert.deepEqual([w.visitors, w.characters, w.more], [0, 0, false]);
});
test('a visitor counts once, however often they come, and gets a number', async () => {
  const {ask, wall, lite} = site(); assert.equal((await ask('/visit', {who: who(1)})).number, 1); assert.equal((await ask('/visit', {who: who(2)})).number, 2); assert.equal((await ask('/visit', {who: who(1)})).number, 1); assert.equal((await ask('/visit', {who: who(3)})).number, 3); assert.equal((await wall()).visitors, 3);
  assert.ok(!JSON.stringify(lite.prepare('SELECT * FROM visitors').all()).includes(who(1)), 'the number of the browser is not kept as it is'); assert.equal((await ask('/visit', {who: 'me'})).status, 400);
});
test('characters are counted, and not what they were', async () => {
  const {ask} = site(); await ask('/typed', {who: who(1), n: 4}); assert.equal((await ask('/typed', {who: who(2), n: 12})).characters, 16); for (const n of [0, 25, 1.5, '4', -3, null]) assert.equal((await ask('/typed', {who: who(1), n})).status, 400);
});
test('a line hangs where all see it, newest first, and its writer can take it back', async () => {
  const {ask, wall, lite} = site(), {id, status} = await ask('/letters', {who: who(1), words: ' 想 你 ', how: 'sea'}); assert.equal(status, 201); const [first] = (await wall()).letters; assert.deepEqual([first.id, first.words, first.how], [id, '想你', 'sea']); assert.deepEqual(Object.keys(first).sort(), ['at', 'how', 'id', 'words'], 'nothing is told of who wrote it');
  assert.equal((await ask('/letters', {who: who(1), words: '想你', how: 'sea'})).id, id, 'the same line twice is one'); assert.equal((await ask(`/letters/${id}/take`, {who: who(2)})).status, 403); assert.equal((await ask(`/letters/${id}/take`, {who: who(1)})).ok, true); assert.equal((await wall()).letters.length, 10); assert.equal(lite.prepare("SELECT count(*) AS n FROM letters WHERE words = '想你'").get()!.n, 0, 'gone for good');
  assert.equal((await ask('/letters/10/take', {who: who(1)})).status, 403);
});
test('no Latin letters, telephone numbers, links, abuse or long texts hang there; marks and a year do', async () => {
  const {ask, wall} = site({BLOCKED: '芋頭, 香菜'}); for (const words of ['0912345678', '打我0912', 'LINE加我', '你好@', '2027', '字'.repeat(25), '', '零九一二三四五六七八', 7, null]) assert.equal((await ask('/letters', {who: who(1), words, how: 'type'})).why, 'chinese', String(words));
  for (const words of ['你是白痴', '你是白，痴！', '芋頭真好吃', '我不要香菜']) assert.equal((await ask('/letters', {who: who(1), words, how: 'type'})).why, 'words', words); assert.equal((await wall()).letters.length, 10);
  await ask('/letters', {who: who(1), words: '2027,身體健康!', how: 'type'}); assert.equal((await wall()).letters[0].words, '2027，身體健康！');
});
test('when enough different people object, a line is hidden; the owner sees why, and decides', async () => {
  const {ask, wall} = site(), {id} = await ask('/letters', {who: who(1), words: '某某某很壞', how: 'type'}), key = {'x-owner-key': KEY}; for (let i = 0; i < 5; i++) await ask(`/letters/${id}/report`, {who: who(2)}); assert.equal((await wall()).letters[0].id, id, 'one person is one person');
  for (let i = 3; i < 2 + OBJECTIONS; i++) await ask(`/letters/${id}/report`, {who: who(i)}); assert.notEqual((await wall()).letters[0].id, id); const seen = (await wall(key)).letters[0]; assert.deepEqual([seen.id, seen.hidden, seen.reports], [id, true, OBJECTIONS]);
  assert.equal((await ask(`/letters/${id}/show`, {who: who(1)})).status, 403); await ask(`/letters/${id}/show`, {who: who(1)}, key); assert.equal((await wall()).letters[0].id, id); await ask(`/letters/${id}/take`, {who: who(9)}, key); assert.notEqual((await wall()).letters[0].id, id);
  for (let i = 1; i < 9; i++) await ask('/letters/10/report', {who: who(i)}); assert.ok((await wall()).letters.some((l) => l.id === 10), 'the maker\'s own stay');
});
test('a line to be sent back is kept with its address, which only the owner sees whole', async () => {
  const {ask, wall, lite} = site(), key = {'x-owner-key': KEY}, email = 'Somebody.New@Example.com', sealed = await ask('/capsules', {who: who(1), words: '新年新希望', email: ` ${email} `, tongue: 'zh'}); assert.deepEqual([sealed.status, sealed.sealed], [201, 's•••@e•••']);
  assert.equal((await wall()).letters.length, 10, 'it does not hang on the wall by that'); const {id} = await ask('/letters', {who: who(1), words: '新年新希望', how: 'type'}); await ask('/letters', {who: who(2), words: '新年新希望', how: 'type'}); const [other, mine] = (await wall()).letters; assert.deepEqual([mine.id, mine.sealed, other.sealed], [id, 's•••@e•••', undefined]);
  const all = JSON.stringify([sealed, await wall(), await ask('/wall?before=99')]).toLowerCase(); assert.ok(!all.includes('somebody') && !all.includes('example')); for (const headers of [{}, {'x-owner-key': 'guess'}] as Record<string, string>[]) {const no = await ask('/capsules', undefined, headers); assert.equal(no.status, 403); assert.ok(!('capsules' in no));}
  assert.equal((await wall(key)).letters[1].sealed, 's•••@e•••', 'not even the owner has it on the wall'); const {capsules} = await ask('/capsules', undefined, key); assert.equal(capsules.length, 1); assert.deepEqual([capsules[0].words, capsules[0].email, capsules[0].tongue], ['新年新希望', email.toLowerCase(), 'zh']); assert.ok(!('who' in capsules[0]));
  await ask('/capsules', {who: who(1), words: '新年新希望', email: 'b@c.tw'}); assert.deepEqual(lite.prepare('SELECT email FROM capsules').all().map((r) => r.email), ['b@c.tw'], 'the same line again only changes the address'); await ask('/capsules/take', {who: who(2), words: '新年新希望'}); assert.equal((await ask('/capsules', undefined, key)).capsules.length, 1, 'nobody takes back another\'s'); await ask('/capsules/take', {who: who(1), words: '新年新希望'}); assert.equal((await ask('/capsules', undefined, key)).capsules.length, 0); assert.equal((await wall()).letters[1].sealed, undefined);
});
test('what is no address is not kept, and nobody\'s letter box can be filled', async () => {
  const {ask} = site(); for (const email of ['', 'me', 'me@', '@x.tw', 'a b@x.tw', 'a@x', '=1+1@x.tw', 'a@x.tw,b@x.tw', '<a@x.tw>', 'a@-x.tw', `${'a'.repeat(200)}@x.tw`, 7, null]) assert.equal((await ask('/capsules', {who: who(1), words: '平安', email})).why, 'email', String(email)); assert.equal((await ask('/capsules', {who: who(1), words: '你好@', email: 'a@x.tw'})).status, 400);
  let n = 0; for (let i = 0; i < SEALS + 3; i++) if ((await ask('/capsules', {who: who(i + 1), words: '平安', email: 'a@x.tw'})).status === 201) n++; assert.equal(n, SEALS); assert.equal((await ask('/capsules', {who: who(1), words: '平安', email: 'a@x.tw'})).status, 201, 'but one\'s own can be changed');
  assert.deepEqual([yearFor(new Date(2026, 11, 19)), yearFor(new Date(2026, 11, 31)), yearFor(new Date(2027, 0, 1))], [2026, 2027, 2027]);
});
test('nobody is the owner without the key, or where none has been set', async () => {
  const wrong = {'x-owner-key': 'guess'}; assert.equal((await site().ask('/wall', undefined, wrong)).status, 403); for (const OWNER_KEY of [undefined, '']) for (const k of ['', 'undefined', KEY]) assert.notEqual((await site({OWNER_KEY}).wall({'x-owner-key': k}) as any).letters?.[0].hidden, false);
});
test('one browser, and one address, can only do so much in an hour', async () => {
  const {ask} = site(), at = {'cf-connecting-ip': '192.0.2.1'}; let n = 0; const lines = [...'春夏秋冬山水風雨日月星雲花草樹木鳥魚牛羊'].flatMap((a) => [...'東西南北'].map((b) => a + b)); for (const words of lines.slice(0, OFTEN.hang[0] + 3)) if ((await ask('/letters', {who: who(1), words, how: 'type'})).status === 201) n++; assert.equal(n, OFTEN.hang[0]);
  n = 0; for (let i = 0; i < OFTEN.hang[1] + 5; i++) if ((await ask('/letters', {who: who(100 + i), words: lines[i % lines.length], how: 'type'}, at)).status === 201) n++; assert.equal(n, OFTEN.hang[1]); assert.equal((await ask('/letters', {who: who(9000), words: '還有位子', how: 'type'}, {'cf-connecting-ip': '192.0.2.2'})).status, 201);
});
test('another site cannot write in a visitor\'s name, and long or broken messages are refused', async () => {
  const {ask} = site(); assert.equal((await ask('/visit', {who: who(1)}, {origin: 'https://elsewhere.example'})).status, 403); assert.equal((await ask('/visit', {who: who(1), more: 'x'.repeat(3000)})).status, 413); assert.equal((await ask('/nothing')).status, 404); assert.equal((await ask('/letters/1%20or%201/report', {who: who(1)})).status, 404);
});
test('the wall comes in pages', async () => {
  const {wall, lite, ask} = site(); for (let i = 0; i < 66; i++) lite.exec(`INSERT INTO letters (words, how, at, who) VALUES ('字', 'type', ${i + 1}, 'x${i}')`); const one = await wall(); assert.deepEqual([one.letters.length, one.more], [60, true]); const two = await ask(`/wall?before=${one.letters.at(-1)!.id}`); assert.deepEqual([two.letters.length, two.more], [16, false]); assert.equal(new Set([...one.letters, ...two.letters].map((l) => l.id)).size, 76);
});
test('without its database it says so, and the page itself still comes, its preview with a whole address', async () => {
  const none = await server.fetch(new Request(`${HERE}/api/wall`), {}); assert.equal(none.status, 503); for (const at of ['', 'https://elsewhere.example']) {const ASSETS = {fetch: async () => new Response(`<meta property="og:image" content="${at}/preview.jpg">`, {headers: {'content-type': 'text/html'}})}; assert.equal(await (await server.fetch(new Request(HERE), {ASSETS})).text(), `<meta property="og:image" content="${HERE}/preview.jpg">`);}
});
test('the link of a line shows it to whoever makes a preview, by the rules of the wall; in a private chat it stays a surprise', async () => {
  const file = (name: string) => readFileSync(new URL(`..${name === '/' ? '/index.html' : `/public${name}`}`, import.meta.url)), ASSETS = {fetch: async (r: Request) => {const {pathname} = new URL(r.url); return new Response(new Uint8Array(file(pathname)), {headers: {'content-type': pathname === '/' ? 'text/html' : 'application/octet-stream'}});}};
  const get = (path: string, agent = 'facebookexternalhit/1.1') => server.fetch(new Request(HERE + path, {headers: {'user-agent': agent}}), {ASSETS, BLOCKED: '芋頭'} as Env), said = async (words: string, agent?: string) => /og:title" content="([^"]*)[^]*og:image" content="([^"]*)/.exec(await (await get(`/w/${pack(words)}`, agent)).text())!.slice(1);
  assert.deepEqual(await said('身體健康！'), ['「身體健康！」', `${HERE}/w/${pack('身體健康！')}.png?2`]); for (const agent of ['Twitterbot/1.0', 'meta-externalagent/1.1', 'Mozilla/5.0']) assert.equal((await said('身體健康！', agent))[0], '「身體健康！」', agent);
  const quiet = [/^有人打了一句話給你/, `${HERE}/preview.jpg`] as const; for (const [words, agent] of [['身體健康', 'facebookexternalhit/1.1;line-poker/1.0'], ['身體健康', 'Mozilla/5.0 (Macintosh) facebookexternalhit/1.1 Facebot Twitterbot/1.0'], ['你是白痴'], ['芋頭真好吃'], ['打我0912345678'], ['"><script>'], ['Amy']] as [string, string?][]) {const [title, image] = await said(words, agent); assert.match(title, quiet[0], words); assert.equal(image, quiet[1], words);}
  const png = await get(`/w/${pack('2027，身體健康！')}.png?2`), b = Buffer.from(await png.arrayBuffer()); assert.equal(png.headers.get('content-type'), 'image/png'); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1200, 630]); const at = b.indexOf('IDAT'), pixels = inflateSync(b.subarray(at + 4, at + 4 + b.readUInt32BE(at - 4))); assert.equal(pixels.length, 1201 * 630, 'its checksum is right, too, or this would not open'); assert.ok(pixels.filter((v) => v > 10 && v < 16).length > 9000, 'there is ink on it');
  for (const no of ['你是白痴', '龘龘']) {const r = await get(`/w/${pack(no)}.png`); assert.deepEqual([r.status, r.headers.get('location')], [302, `${HERE}/preview.jpg`], no);}
});
test('a short address for sharing is set as the post it leads to, if Threads tells, and nothing is lost if not', async () => {
  const {ask} = site(), key = {'x-owner-key': KEY}, share = 'https://www.threads.com/share/IeZngA5UI', post = 'https://www.threads.com/@some.body/post/DKx1abcDE', page = (html: string) => new Response(html), to = (location: string) => new Response(null, {status: 302, headers: {location}}), real = globalThis.fetch; let asked: string[] = [];
  const given = async (...answers: (Response | Error)[]) => {asked = []; globalThis.fetch = (async (at: string) => {asked.push(at); const a = answers.shift(); if (!a || a instanceof Error) throw a ?? new Error('asked too often'); return a;}) as typeof fetch; try {return await ask('/post', {post: share, postX: ''}, key);} finally {globalThis.fetch = real;}};
  for (const [name, ...answers] of [['a redirect', to(`${post}?xmt=AQF`)], ['two', to('/share/IeZngA5UI/'), to('/@some.body/post/DKx1abcDE')], ['signing in first', to(`https://www.threads.com/login?next=${encodeURIComponent(post)}`)], ['its own address', page('<a href="https://www.threads.com/@other/post/DKx9other">x</a><meta property="og:url" content="https://www.threads.com/&#064;some.body/post/DKx1abcDE" />')], ['another way to write that', page('<link href="https://www.threads.com/%40some.body/post/DKx1abcDE" rel="canonical">')]] as [string, ...Response[]][]) {
    await ask('/post', {post: '', postX: ''}, key); assert.deepEqual((await given(...answers)).at, {post}, name); assert.equal(asked[0], share);
  }
  for (const [name, ...answers] of [['no answer', new Error('away')], ['no word of it', page('<meta property="og:url" content="https://www.threads.com/share/IeZngA5UI"><a href="https://www.threads.com/@other/post/DKx9other">x</a>')], ['somewhere else', to('https://evil.example/@a/post/DKx1abc')], ['round and round', to(share), to(share), to(share), to(share)]] as [string, ...(Response | Error)[]][]) assert.equal((await given(...answers)).why, 'share', name);
  assert.deepEqual((await ask('/post', undefined, key)).at, {post}); globalThis.fetch = (async () => {throw new Error('nobody but the owner has this asked');}) as typeof fetch; try {assert.equal((await ask('/post', {post: share, postX: ''})).status, 403);} finally {globalThis.fetch = real;}
});
test('only the owner says under which posts on Threads and X people are led, sees which are set, and takes both away at once', async () => {
  const {ask, lite} = site(), key = {'x-owner-key': KEY}, post = 'https://www.threads.com/@some.body/post/DKx1abcDE', postX = 'https://x.com/some_body/status/2006012345678901234', seen = async () => {const {status, ...t} = await ask('/visit', {who: who(1)}); assert.equal(t.at, undefined, 'the whole addresses are the owner\'s'); return [t.post, t.postX];}, at = async () => (await ask('/post', undefined, key)).at;
  assert.equal((await ask('/post', {post, postX})).status, 403); assert.equal((await ask('/post')).status, 403); assert.equal((await ask('/post', undefined, {'x-owner-key': 'guess'})).status, 403); assert.deepEqual([await seen(), await at()], [[undefined, undefined], {}]);
  const both = await ask('/post', {post: ` ${post}?xmt=AQF `, postX: `${postX}?s=46`}, key); assert.deepEqual([both.post, both.postX, both.at], ['DKx1abcDE', '2006012345678901234', {post, postX}]); assert.deepEqual([await seen(), await at()], [['DKx1abcDE', '2006012345678901234'], {post, postX}]);
  for (const no of [{post: 'https://example.com', postX}, {post: postX, postX: post}, {post, postX: post}, {post}, {url: ''}, {post: 1, postX: ''}]) assert.equal((await ask('/post', no, key)).why, 'post', JSON.stringify(no)); assert.deepEqual(await at(), {post, postX}, 'nothing is lost by a slip');
  await ask('/post', {post: '', postX}, key); assert.deepEqual([await seen(), await at()], [[undefined, '2006012345678901234'], {postX}]); await ask('/post', {post, postX: ''}, key); assert.deepEqual(await at(), {post}); assert.equal((await ask('/post', {post: '', postX: ''})).status, 403); await ask('/post', {post: '', postX: ''}, key); assert.deepEqual([await seen(), await at()], [[undefined, undefined], {}]);
  assert.deepEqual(lite.prepare('SELECT name FROM secrets').all().map((r: any) => r.name), ['salt']); lite.exec("INSERT INTO secrets (name, value) VALUES ('post', 'DKx0older'), ('postX', '2005012345678901234')"); assert.deepEqual(await at(), {post: 'https://www.threads.com/t/DKx0older', postX: 'https://x.com/i/status/2005012345678901234'}, 'set before the addresses were kept');
});
