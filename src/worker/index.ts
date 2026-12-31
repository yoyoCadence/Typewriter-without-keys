/**
 * The server of 見字. It counts who came and how many characters were typed, and keeps the lines that were typed, without a name,
 * for the wall where everybody sees them; the page says so where one types. A line that somebody wants to be sent again later is
 * kept with their address, and only the owner gets to see that.
 */
import type {D1Database} from '@cloudflare/workers-types';
import {MOST, address, bare, hangs, pictureOf, postIn, shareIn, unpack, writes, yearFor, type Capsule, type How, type Hung, type Posts, type Totals, type Wall} from '../shared';
import {picture} from './picture';
import {OBJECTIONS, OFTEN, SEALS, blocked, covered} from './rules';
import {follow} from './share';

export interface Env {
  DB?: D1Database;
  /** The built page, where the host leaves that to the server. */
  ASSETS?: {fetch(request: Request): Promise<Response>};
  /** Whoever has this may take down any letter. Without it nobody can be the owner. */
  OWNER_KEY?: string;
  /** More words that do not hang on the wall, with commas between them. */
  BLOCKED?: string;
}
const PAGE = 60, HOUR = 3_600_000, HEADERS = {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff'};
/** The address that the writer of a letter left with the same words. It does not go to the wall uncovered, not even for the owner. */
const SEALED = '(SELECT email FROM capsules WHERE capsules.who = letters.who AND capsules.words = letters.words) AS sealed';
const json = (body: unknown, status = 200): Response => new Response(JSON.stringify(body), {status, headers: HEADERS});
/** Why something was not done, in a word the page knows how to say in both languages. */
class No extends Error {constructor(readonly status: number, readonly why: string) {super(why);}}

const hash = async (text: string): Promise<string> => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
/** Compared by their digests, so that how long it takes says nothing about the key. */
const same = async (a: string, b: string): Promise<boolean> => (await hash(a)) === (await hash(b));

async function totals(db: D1Database): Promise<Totals> {
  const [v, c, p, x] = await db.batch<{n: number | string | null}>([db.prepare('SELECT max(number) AS n FROM visitors'), db.prepare("SELECT n FROM totals WHERE name = 'characters'"), db.prepare("SELECT (SELECT value FROM secrets WHERE name = 'post') AS n"), db.prepare("SELECT (SELECT value FROM secrets WHERE name = 'postX') AS n")]), post = p.results[0]?.n, postX = x.results[0]?.n; return {visitors: Number(v.results[0]?.n ?? 0), characters: Number(c.results[0]?.n ?? 0), ...post ? {post: String(post)} : {}, ...postX ? {postX: String(postX)} : {}};
}
async function body(request: Request): Promise<Record<string, unknown>> {
  if (Number(request.headers.get('content-length') ?? 0) > 2000) throw new No(413, 'long'); const text = await request.text(); if (text.length > 2000) throw new No(413, 'long');
  try {const b: unknown = JSON.parse(text); if (b && typeof b === 'object') return b as Record<string, unknown>;} catch {/* Said below */} throw new No(400, 'unclear');
}
interface Known {who: string; from: string | null}
/** Neither the browser's own number nor the address is kept, only what cannot be turned back into them. */
async function known(db: D1Database, request: Request, who: unknown): Promise<Known> {
  if (typeof who !== 'string' || !/^[0-9a-f-]{36}$/.test(who)) throw new No(400, 'unclear'); const salt = await db.prepare("SELECT value FROM secrets WHERE name = 'salt'").first<string>('value') ?? '', ip = request.headers.get('cf-connecting-ip'), me = await hash(`${salt}:${who}`);
  return {who: me, from: ip ? `@${await hash(`${salt}:${Math.floor(Date.now() / HOUR / 24)}:${ip}`)}` : null}; // A host that does not say the address must not make everybody one and the same
}
async function often(db: D1Database, {who, from}: Known, what: keyof typeof OFTEN): Promise<void> {
  const now = Date.now(), all = [[who, OFTEN[what][0]], ...from ? [[from, OFTEN[what][1]]] : []] as [string, number][];
  const counts = await db.batch<{n: number}>(all.map(([one]) => db.prepare('SELECT count(*) AS n FROM recent WHERE who = ? AND what = ? AND at > ?').bind(one, what, now - HOUR))); if (counts.some((c, i) => c.results[0].n >= all[i][1])) throw new No(429, 'often');
  await db.batch([...all.map(([one]) => db.prepare('INSERT INTO recent (who, what, at) VALUES (?, ?, ?)').bind(one, what, now)), db.prepare('DELETE FROM recent WHERE at < ?').bind(now - HOUR)]);
}

async function api(request: Request, env: Env, url: URL): Promise<Response> {
  const {method} = request, path = url.pathname.slice(4), db = env.DB; if (!db) throw new No(503, 'closed');
  // Only this page writes here: another one that a visitor has open cannot do it in their name
  if (method !== 'GET' && request.headers.get('origin') !== url.origin && request.headers.get('sec-fetch-site') !== 'same-origin') throw new No(403, 'unclear');
  const key = request.headers.get('x-owner-key'), owner = !!key && !!env.OWNER_KEY && await same(key, env.OWNER_KEY); if (key && !owner) throw new No(403, 'owner');

  if (method === 'GET' && path === '/wall') {
    const before = Number(url.searchParams.get('before')) || Number.MAX_SAFE_INTEGER;
    const {results} = await db.prepare(owner ? `SELECT id, words, how, at, hidden, (SELECT count(*) FROM reports WHERE letter = id) AS reports, ${SEALED} FROM letters WHERE id < ? ORDER BY id DESC LIMIT ?` : `SELECT id, words, how, at, ${SEALED} FROM letters WHERE hidden = 0 AND id < ? ORDER BY id DESC LIMIT ?`).bind(before, PAGE + 1).all<Hung>();
    return json({...await totals(db), letters: results.slice(0, PAGE).map(({sealed, ...l}) => ({...l, ...owner && {hidden: !!l.hidden}, ...sealed && {sealed: covered(sealed)}})), more: results.length > PAGE} satisfies Wall);
  }
  if (method === 'POST' && path === '/visit') {
    const me = await known(db, request, (await body(request)).who); let number = await db.prepare('SELECT number FROM visitors WHERE who = ?').bind(me.who).first<number>('number');
    if (number === null) {await often(db, me, 'visit'); await db.prepare('INSERT INTO visitors (who, at) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(me.who, Date.now()).run(); number = await db.prepare('SELECT number FROM visitors WHERE who = ?').bind(me.who).first<number>('number');}
    return json({number, ...await totals(db)});
  }
  if (method === 'POST' && path === '/typed') { // How many, and nothing about which
    const b = await body(request), n = b.n; if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > MOST) throw new No(400, 'unclear'); await often(db, await known(db, request, b.who), 'typed');
    await db.prepare("UPDATE totals SET n = n + ? WHERE name = 'characters'").bind(n).run(); return json(await totals(db));
  }
  if (method === 'POST' && path === '/letters') {
    const b = await body(request), how: How = b.how === 'sea' ? 'sea' : 'type', words = typeof b.words === 'string' ? writes(b.words, how) : null; if (!words || !hangs(words)) throw new No(400, 'chinese'); if (blocked(bare(words), env.BLOCKED)) throw new No(422, 'words');
    const me = await known(db, request, b.who); await often(db, me, 'hang'); const twin = await db.prepare('SELECT id FROM letters WHERE who = ? AND words = ? AND hidden = 0').bind(me.who, words).first<number>('id'); if (twin !== null) return json({id: twin});
    const id = await db.prepare('INSERT INTO letters (words, how, at, who) VALUES (?, ?, ?, ?) RETURNING id').bind(words, how, Date.now(), me.who).first<number>('id'); return json({id}, 201);
  }
  if ((method === 'GET' || method === 'POST') && path === '/post') { // Under which posts on Threads and X people are led to put their lines; where there is none, they write one of their own
    if (!owner) throw new No(403, 'owner');
    if (method === 'POST') { // Both at once, and an empty one is taken away
      const b = await body(request), short = typeof b.post === 'string' && shareIn(b.post) ? await follow(b.post) : undefined; if (short === null) throw new No(400, 'share');
      const posts = (['post', 'postX'] as const).flatMap((on) => {const said = b[on]; if (typeof said !== 'string') throw new No(400, 'post'); if (!said.trim()) return []; const p = (on === 'post' && short) || postIn(said); if (p?.on !== on) throw new No(400, 'post'); return [p];});
      await db.batch([db.prepare("DELETE FROM secrets WHERE name IN ('post', 'postX', 'postAt', 'postXAt')"), ...posts.flatMap((p) => [[p.on, p.id], [`${p.on}At`, p.at]]).map(([name, value]) => db.prepare('INSERT INTO secrets (name, value) VALUES (?1, ?2)').bind(name, value))]);
    }
    const t = await totals(db), {results} = await db.prepare("SELECT name, value FROM secrets WHERE name IN ('postAt', 'postXAt')").all<{name: string; value: string}>();
    const whole = (on: 'post' | 'postX', short: string) => {const id = t[on], at = results.find((r) => r.name === `${on}At`)?.value ?? ''; return id && {[on]: postIn(at)?.id === id ? at : short + id};}; // One that was set before the address was kept has a short one
    return json({...t, at: {...whole('post', 'https://www.threads.com/t/'), ...whole('postX', 'https://x.com/i/status/')}} satisfies Posts);
  }
  if (method === 'GET' && path === '/capsules') {if (!owner) throw new No(403, 'owner'); const {results} = await db.prepare('SELECT id, words, email, year, tongue, at FROM capsules ORDER BY id').all<Capsule>(); return json({capsules: results});}
  if (method === 'POST' && path === '/capsules') { // To be sent again in June and in December. The same line again only changes the address
    const b = await body(request), words = typeof b.words === 'string' ? writes(b.words, 'type') : null, email = typeof b.email === 'string' ? address(b.email) : null; if (!words) throw new No(400, 'unclear'); if (!email) throw new No(400, 'email');
    const me = await known(db, request, b.who); await often(db, me, 'seal'); if ((await db.prepare('SELECT count(*) AS n FROM capsules WHERE email = ? AND NOT (who = ? AND words = ?)').bind(email, me.who, words).first<number>('n') ?? 0) >= SEALS) throw new No(429, 'full');
    const now = Date.now(); await db.prepare('INSERT INTO capsules (words, email, year, tongue, at, who) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (who, words) DO UPDATE SET email = excluded.email').bind(words, email, yearFor(new Date(now + 8 * HOUR)), b.tongue === 'en' ? 'en' : 'zh', now, me.who).run(); return json({sealed: covered(email)}, 201);
  }
  if (method === 'POST' && path === '/capsules/take') {const b = await body(request), me = await known(db, request, b.who); await db.prepare('DELETE FROM capsules WHERE who = ? AND words = ?').bind(me.who, String(b.words)).run(); return json({ok: true});}
  const [, id, what] = /^\/letters\/(\d{1,12})(?:\/(report|show|take))?$/.exec(path) ?? []; if (method === 'POST' && id && what) {
    if (what === 'show' || (what === 'take' && owner)) { // The owner takes one down, or puts it back and forgets the objections
      if (!owner) throw new No(403, 'owner'); await db.batch([db.prepare('UPDATE letters SET hidden = ? WHERE id = ?').bind(what === 'take' ? 1 : 0, id), ...what === 'show' ? [db.prepare('DELETE FROM reports WHERE letter = ?').bind(id)] : []]); return json({ok: true});
    }
    const me = await known(db, request, (await body(request)).who);
    if (what === 'take') {const {meta} = await db.prepare('DELETE FROM letters WHERE id = ? AND who = ?').bind(id, me.who).run(); if (!meta.changes) throw new No(403, 'owner'); return json({ok: true});} // Whoever wrote it takes it back for good
    await often(db, me, 'report'); await db.batch([db.prepare('INSERT INTO reports (letter, who) SELECT id, ? FROM letters WHERE id = ? ON CONFLICT DO NOTHING').bind(me.who, id), db.prepare('UPDATE letters SET hidden = 1 WHERE id = ? AND opening = 0 AND (SELECT count(*) FROM reports WHERE letter = ?) >= ?').bind(id, id, OBJECTIONS)]); return json({ok: true});
  }
  throw new No(404, 'unclear');
}

/** The address of a line, and of its picture. */
const LINE = /^\/w\/([\w-]{2,200}?)(\.png)?$/;
/** Programs that show links in a private chat. There it stays a surprise what somebody typed; on Threads, X and the like it is what makes others look. */
const CHAT = /line-poker|Facebot Twitterbot|WhatsApp|TelegramBot|Discordbot|Slackbot|Viber/i;
/** A line that may be shown, by the same rules as on the wall. */
const shown = (packed: string, env: Env): string | null => {const said = unpack(packed); return said && writes(said, 'type') === said && hangs(said) && !blocked(bare(said), env.BLOCKED) ? said : null;};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {return await api(request, env, url);} catch (error) {if (error instanceof No) return json({why: error.why}, error.status); console.error(error); return json({why: 'closed'}, 503);}
    }
    const {ASSETS} = env; if (!ASSETS) return new Response('Not found', {status: 404}); const [, packed, png] = LINE.exec(url.pathname) ?? [], words = packed ? shown(packed, env) : null;
    if (png) {
      const made = words && await picture(words, async (file) => {const a = await ASSETS.fetch(new Request(url.origin + file)); if (!a.ok) throw new Error(`${file}: ${a.status}`); return a.arrayBuffer();}).catch((error) => {console.error(error); return null;});
      return made ? new Response(made, {headers: {'content-type': 'image/png', 'cache-control': 'public, max-age=31536000, immutable'}}) : Response.redirect(`${url.origin}/preview.jpg`, 302);
    }
    const answer = await ASSETS.fetch(packed ? new Request(`${url.origin}/`, {method: request.method}) : request);
    if (!answer.headers.get('content-type')?.startsWith('text/html') || request.method !== 'GET' || answer.status !== 200) return answer;
    // The picture in a link's preview needs its whole address. It stands in the page already, for hosts that give out `/` without asking the server; what comes through here gets the address of this very site, or the picture of the line
    const headers = new Headers(answer.headers); headers.delete('content-length'); headers.delete('etag'); const own = words && !CHAT.test(request.headers.get('user-agent') ?? ''), page = (await answer.text()).replace(/content="[^"]*\/preview\.jpg"/g, `content="${url.origin}${own ? pictureOf(packed!) : '/preview.jpg'}"`);
    return new Response(own ? page.replace(/(<meta property="og:title" content=")[^"]*/, `$1「${words}」`).replace(/(<meta property="og:description" content=")[^"]*/, '$1一台沒有鍵盤的中文打字機打的。點開看它怎麼打，再換你打一句。 Typed on a Chinese typewriter without keys. Watch it, then type yours.') : page, {status: 200, headers});
  },
};
