import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {hangs, yearFor, type Wall} from '../src/shared';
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
  const {ask} = site(); await ask('/typed', {who: who(1), n: 4}); assert.equal((await ask('/typed', {who: who(2), n: 12})).characters, 16); for (const n of [0, 13, 1.5, '4', -3, null]) assert.equal((await ask('/typed', {who: who(1), n})).status, 400);
});
test('a line hangs where all see it, newest first, and its writer can take it back', async () => {
  const {ask, wall, lite} = site(), {id, status} = await ask('/letters', {who: who(1), words: ' 想 你 ', how: 'sea'}); assert.equal(status, 201); const [first] = (await wall()).letters; assert.deepEqual([first.id, first.words, first.how], [id, '想你', 'sea']); assert.deepEqual(Object.keys(first).sort(), ['at', 'how', 'id', 'words'], 'nothing is told of who wrote it');
  assert.equal((await ask('/letters', {who: who(1), words: '想你', how: 'sea'})).id, id, 'the same line twice is one'); assert.equal((await ask(`/letters/${id}/take`, {who: who(2)})).status, 403); assert.equal((await ask(`/letters/${id}/take`, {who: who(1)})).ok, true); assert.equal((await wall()).letters.length, 10); assert.equal(lite.prepare("SELECT count(*) AS n FROM letters WHERE words = '想你'").get()!.n, 0, 'gone for good');
  assert.equal((await ask('/letters/10/take', {who: who(1)})).status, 403);
});
test('no Latin letters, numbers, links, abuse or long texts hang there', async () => {
  const {ask, wall} = site({BLOCKED: '芋頭, 香菜'}); for (const words of ['0912345678', '打我0912', 'LINE加我', '你好！', '字'.repeat(13), '', '零九一二三四五六七八', 7, null]) assert.equal((await ask('/letters', {who: who(1), words, how: 'type'})).why, 'chinese', String(words));
  for (const words of ['你是白痴', '芋頭真好吃', '我不要香菜']) assert.equal((await ask('/letters', {who: who(1), words, how: 'type'})).why, 'words', words); assert.equal((await wall()).letters.length, 10);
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
  const {ask} = site(); for (const email of ['', 'me', 'me@', '@x.tw', 'a b@x.tw', 'a@x', '=1+1@x.tw', 'a@x.tw,b@x.tw', '<a@x.tw>', 'a@-x.tw', `${'a'.repeat(200)}@x.tw`, 7, null]) assert.equal((await ask('/capsules', {who: who(1), words: '平安', email})).why, 'email', String(email)); assert.equal((await ask('/capsules', {who: who(1), words: '你好！', email: 'a@x.tw'})).status, 400);
  let n = 0; for (let i = 0; i < SEALS + 3; i++) if ((await ask('/capsules', {who: who(i + 1), words: '平安', email: 'a@x.tw'})).status === 201) n++; assert.equal(n, SEALS); assert.equal((await ask('/capsules', {who: who(1), words: '平安', email: 'a@x.tw'})).status, 201, 'but one\'s own can be changed');
  assert.deepEqual([yearFor(new Date(2026, 11, 19)), yearFor(new Date(2026, 11, 31)), yearFor(new Date(2027, 0, 1))], [2026, 2027, 2027]);
});
test('nobody is the owner without the key, or where none has been set', async () => {
  const wrong = {'x-owner-key': 'guess'}; assert.equal((await site().ask('/wall', undefined, wrong)).status, 403); for (const OWNER_KEY of [undefined, '']) for (const k of ['', 'undefined', KEY]) assert.notEqual((await site({OWNER_KEY}).wall({'x-owner-key': k}) as any).letters?.[0].hidden, false);
});
test('one browser, and one address, can only do so much in an hour', async () => {
  const {ask} = site(), at = {'cf-connecting-ip': '192.0.2.1'}; let n = 0; const lines = [...'春夏秋冬山水風雨日月星雲花草樹木鳥魚牛羊'].flatMap((a) => [...'東西南北'].map((b) => a + b)); for (const words of lines.slice(0, 9)) if ((await ask('/letters', {who: who(1), words, how: 'type'})).status === 201) n++; assert.equal(n, OFTEN.hang[0]);
  n = 0; for (const [i, words] of lines.slice(9, 60).entries()) if ((await ask('/letters', {who: who(100 + i), words, how: 'type'}, at)).status === 201) n++; assert.equal(n, OFTEN.hang[1]); assert.equal((await ask('/letters', {who: who(200), words: '還有位子', how: 'type'}, {'cf-connecting-ip': '192.0.2.2'})).status, 201);
});
test('another site cannot write in a visitor\'s name, and long or broken messages are refused', async () => {
  const {ask} = site(); assert.equal((await ask('/visit', {who: who(1)}, {origin: 'https://elsewhere.example'})).status, 403); assert.equal((await ask('/visit', {who: who(1), more: 'x'.repeat(3000)})).status, 413); assert.equal((await ask('/nothing')).status, 404); assert.equal((await ask('/letters/1%20or%201/report', {who: who(1)})).status, 404);
});
test('the wall comes in pages', async () => {
  const {wall, lite, ask} = site(); for (let i = 0; i < 30; i++) lite.exec(`INSERT INTO letters (words, how, at, who) VALUES ('字', 'type', ${i + 1}, 'x${i}')`); const one = await wall(); assert.deepEqual([one.letters.length, one.more], [24, true]); const two = await ask(`/wall?before=${one.letters.at(-1)!.id}`); assert.deepEqual([two.letters.length, two.more], [16, false]); assert.equal(new Set([...one.letters, ...two.letters].map((l) => l.id)).size, 40);
});
test('without its database it says so, and the page itself still comes, its preview with a whole address', async () => {
  const none = await server.fetch(new Request(`${HERE}/api/wall`), {}); assert.equal(none.status, 503); const ASSETS = {fetch: async () => new Response('<meta property="og:image" content="/preview.jpg">', {headers: {'content-type': 'text/html'}})}; assert.equal(await (await server.fetch(new Request(HERE), {ASSETS})).text(), `<meta property="og:image" content="${HERE}/preview.jpg">`);
});
