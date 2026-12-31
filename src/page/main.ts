/** The page: somebody types a line and sends it to a friend, who sees the machine type it, and types one in turn. The line also goes on the wall, where everybody finds it. */
import type {LibraryModel} from '../machine/kit';
import type {Act, Stage} from '../machine/stage';
import {fullTray, type Tray} from '../machine/type';
import {MOST, STANDS, address, bare, hangs, postIn, shareIn, writes, type How, type Hung, type Posts, type Totals} from '../shared';
import {letterIn, linkTo, type Letter} from './link';
import {post} from './posts';
import {offered, wishing} from './season';
import {CODE, FOLLOW, MAKER} from './site';
import * as stamp from './stamp';
import {SAY, ago, first, type Tongue} from './tongue';
import * as server from './wall';
import {onThreads, onX, origin, pictureAt, print, savePicture} from './world';

type State = 'write' | 'wait' | 'play' | 'done' | 'seal' | 'wall' | 'about';
/** Whose line it is that the machine types. */
type Whose = 'own' | 'friend' | 'wall';
const OWN = '見字如面', el = <T extends HTMLElement = HTMLButtonElement>(id: string): T => document.getElementById(id) as T, put = (on: Element, text: string): void => {if (on.textContent !== text) on.textContent = text;};
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, ...inside: (Node | string)[]): HTMLElementTagNameMap[K] => {const e = document.createElement(tag); e.append(...inside); return e;}, button = (press: () => void, ...inside: (Node | string)[]): HTMLButtonElement => {const b = make('button', ...inside); b.type = 'button'; b.onclick = press; return b;};
const head = el('head'), cells = el('cells'), means = el('means'), field = el<HTMLInputElement>('words'), finds = el('finds'), slips = el('slips'), sure = el<HTMLDialogElement>('sure'), vowed = el<HTMLDialogElement>('vowed'), printed = el<HTMLDialogElement>('print');
/** The two posts of the owner's: which, its field, what is said of it, and on what. */
const SPOTS = [['post', 'atThreads', 'nowThreads', 'Threads'], ['postX', 'atX', 'nowX', 'X']] as const; let led: Posts['at'] = {};
/** Whether somebody comes from Threads or from X: the button that tells the world leads back there. If nothing tells, there is a button for each. */
const from = origin();
/** A longer text goes a little faster, or nobody would wait for it. */
const acts = (count: number): Act[] => [{id: 'type', seconds: count <= 4 ? count * 5 : Math.min(count * 3.4, 36 + count / 2)}, {id: 'sea', seconds: 9}, {id: 'lamp', seconds: 2}];

let tongue: Tongue = first(location.href, server.keep.get('tongue'), navigator.languages), S = SAY[tongue], know: typeof import('./meaning') | null = null;
let stage: Stage | null = null, model: LibraryModel | null = null, letter: Letter = {words: OWN, how: 'type'}, whose: Whose = 'own', hungAs: Hung | null = null, how: How = 'type', state: State = 'write', job = 0, totals: Totals & {number: number | null} = {visitors: 0, characters: 0, number: null}, spoken: () => string = () => '';
/** Which of the sentences stands ready for a post: drawn anew for each line typed. */
let draw = 0;
/** The machine is fetched beside the page, which can be read and typed on meanwhile; its table is set while the typeface is still on its way, and its type is cut a little at a time. */
interface Shop {m: typeof import('./machine'); full: Tray | null; table: Stage}
let shop: Promise<Shop> | null = null;
const nearer = (share: number): void => el('wait').style.setProperty('--share', String(share));
const fetched = (): Promise<Shop> => shop ??= (async () => {
  let at = 0.08; nearer(at); const more = () => nearer(at += 0.3), coming = import('./machine'), type = fullTray(); coming.then(more, () => undefined); void type.then(more);
  const m = await coming, table = stage ??= new m.Stage(el('stage')), full = await type; if (full) await m.layOut(full, (done) => nearer(0.68 + done * 0.22)); else shop = null; nearer(0.94); return {m, full, table};
})().catch((error) => {shop = null; throw error;});
/** The machine stands there, drawn: the picture that was shown meanwhile goes. */
const arrived = (): void => {el('wait').hidden = true; el('stage').dataset.up = ''; if (el('stamp').hidden) {el('stamp').hidden = false; stamp.ready();}};
/** What is said under the picture; said again in the other language when that is chosen. */
const say = (text: () => string): void => {spoken = text; put(el('say'), text());};
/** Whoever types is told beforehand where it goes. */
const quiet = (): void => say(() => state === 'write' && totals.visitors ? S.goes : '');
const fault = (error: unknown): void => say(() => S.no[error instanceof server.Refused ? error.why : 'closed'] ?? S.no.closed);

/** What is to be seen of the panel in each state. */
function show(next: State): void {
  state = next; document.body.dataset.state = next; const at = (...s: State[]) => s.includes(next);
  el('form').hidden = el('how').hidden = !at('write'); cells.hidden = !at('wait', 'play', 'done', 'seal'); el('capsule').hidden = !at('seal'); el('skip').hidden = !at('play'); el('after').hidden = !at('done'); el('wall').hidden = !at('wall'); el('about').hidden = !at('about'); el('back').hidden = !at('wall', 'about'); el('say').hidden = at('about'); el('see').hidden = !at('write', 'done'); if (!at('play')) sure.close(); if (!at('done')) {vowed.close(); printed.close();} el('tell').hidden = at('about'); if (at('write', 'wall', 'about', 'seal')) quiet(); if (!cells.hidden) fill(at('done', 'seal') ? [...letter.words].length : 0); dress();
}
/** Everything that is written on the page, in the language chosen. */
function dress(): void {
  document.documentElement.lang = tongue === 'zh' ? 'zh-Hant' : 'en'; document.title = S.title; for (const e of document.querySelectorAll<HTMLElement>('[data-say]')) put(e, S[e.dataset.say as 'wait']);
  const year = wishing(new Date()); put(head, state === 'write' ? year ? S.wish(year) : S.write : state === 'seal' ? S.sealHead(year ?? new Date().getFullYear()) : state === 'wall' ? S.wall : state === 'about' ? S.about : state === 'done' ? S.done[whose] : S.playing[whose]); put(el('say'), spoken()); field.placeholder = S.hint; field.ariaLabel = S.field; el('stage').ariaLabel = S.stage; el('panel').ariaLabel = S.panel; el('how').ariaLabel = S.how; el('tries').ariaLabel = finds.ariaLabel = S.tries; put(el('go'), S.go[how]); put(el('back'), state === 'about' ? S.close : S.turn);
  const {visitors, number, characters} = totals; el('count').hidden = !visitors || !(state === 'write' || state === 'wall'); put(el('count'), state === 'wall' ? S.crowd(visitors, characters) : S.count(number, characters));
  el('about').querySelectorAll('p').forEach((p, i) => {if (S.story[i]) put(p, S.story[i]);});
  const {words} = letter, up = hung(); put(el('next'), whose === 'own' ? S.send : S.turn); put(el('other'), whose === 'own' ? S.change : whose === 'friend' ? S.pass : S.next);
  const ask = whose === 'own' && !from; el('loud').hidden = el('postX').hidden = !ask; el('after').toggleAttribute('data-ask', ask); el('post').hidden = whose !== 'own'; put(el('loud'), S.world(year));
  for (const [id, onto] of [['post', from ?? 'threads'], ['postX', 'x']] as const) {
    const a = el<HTMLAnchorElement>(id), x = onto === 'x', name = x ? 'X' : 'Threads'; put(a, ask ? S.onto(name) : S.world(year)); a.title = name; a.href = (x ? onX : onThreads)(`${post(words, tongue, year, draw)}\n${linkTo(location.href, letter, onto)}`, totals);
  }
  el('next').classList.toggle('main', whose !== 'own');
  // The seal in the picture: a post of one's own, never a reply. Only while the page asks for wishes, for only of those can one say that they will come true
  const vow = el('vow'); vow.hidden = state !== 'done' || whose !== 'own' || !year; if (vow.textContent !== S.vow.join('')) vow.replaceChildren(...S.vow.map((part) => make('span', part))); vow.ariaLabel = S.vow.join(tongue === 'zh' ? '' : ' ');
  if (year) for (const [id, onto, name] of [['vowPost', 'threads', 'Threads'], ['vowPostX', 'x', 'X']] as const) {const a = el<HTMLAnchorElement>(id); put(a, S.onto(name)); a.href = (onto === 'x' ? onX : onThreads)(`${post(words, tongue, year, draw, true)}\n${linkTo(location.href, letter, onto)}`, {});}
  el('place').hidden = !server.isOwner(); el('back').classList.toggle('main', !(server.isOwner() && state === 'wall')); el('placeOff').hidden = !led.post && !led.postX; for (const [on, at, now] of SPOTS) {const a = el<HTMLAnchorElement>(now), to = led[on]; el<HTMLInputElement>(at).placeholder = S.place; put(a, S.led(!!to)); if (to) a.href = to; else a.removeAttribute('href');}
  const seal = el('seal'); seal.hidden = whose !== 'own' || !year || !totals.visitors || !writes(words, 'type'); put(seal, server.sealedBefore(words) ? S.unseal : S.seal); el<HTMLInputElement>('email').placeholder = el<HTMLInputElement>('email').ariaLabel = S.email;
  el('save').hidden = whose !== 'own' || words === refused || !pictureAt(words);
  const object = el('object'); object.hidden = state !== 'done' || whose !== 'wall' || !hungAs; if (hungAs) put(object, server.isOwner() ? hungAs.hidden ? S.put : S.take : up ? S.unhang : S.report);
  const follow = el<HTMLAnchorElement>('follow'); if (FOLLOW) {follow.hidden = false; follow.href = (FOLLOW as {url: string}).url; put(follow, S.follow((FOLLOW as {name: string}).name));}
  const by = el<HTMLAnchorElement>('stamp'); if (FOLLOW) by.href = (FOLLOW as {url: string}).url; by.ariaLabel = by.title = S.maker(MAKER); put(by.querySelector('b')!, S.made(MAKER)); stamp.show(by.querySelector('img')!, state === 'wait' || state === 'play' ? 'thinking' : state !== 'done' ? 'wave' : whose === 'own' ? 'celebrate' : 'love');
  const star = el<HTMLAnchorElement>('star'); if (CODE) {star.hidden = false; star.href = CODE; put(star, S.star);}
  tries(); look(); explain(); if (state === 'wall') for (const li of slips.children) (li as HTMLElement & {again?: () => void}).again?.();
}
/** For the owner: where the red button leads people now. What is set stands in its field, so that nobody forgets it, and an empty field means none. */
function leads({post, postX, at}: Posts): void {totals = {...totals, post, postX}; led = at; for (const [on, field] of SPOTS) el<HTMLInputElement>(field).value = at[on] ?? '';}
const place = (post: string, postX: string): void => void ask(el(post || postX ? 'placeGo' : 'placeOff'), async () => leads(await server.place(post, postX)), () => led.post || led.postX ? S.placed : S.unplaced);
/** Which letter on the wall is this one, if this browser hung it. */
const hung = (): number | null => server.hungBefore(letter.words);

/** A square for each character; what has not been typed yet stands empty, so that nobody knows it before the machine has said it. */
function fill(count: number): void {
  const all = [...letter.words], sounds = know?.sounds(letter.words); while (cells.children.length > all.length) cells.lastChild!.remove(); while (cells.children.length < all.length) cells.append(make('span'));
  cells.toggleAttribute('data-many', all.length > 6); cells.toggleAttribute('data-lots', all.length > 12); cells.toggleAttribute('data-sound', !!sounds); cells.style.maxWidth = all.length > 7 && all.length <= 12 ? `${Math.ceil(all.length / 2) * 46}px` : '';
  all.forEach((c, i) => {const s = cells.children[i], shown = i < count, text = shown ? c : '', sound = shown ? sounds?.[i] ?? '' : ''; if (s.textContent !== text + sound) s.replaceChildren(text, ...sound ? [make('rt', sound)] : []);}); cells.ariaLabel = count >= all.length ? letter.words : S.cells(all.length, count);
}
/** For whoever cannot read it: what the line says. Only when it has been typed. */
function explain(): void {
  means.hidden = !(know && state === 'done'); if (means.hidden || !know) return; const whole = know.says(letter.words), parts = know.read(letter.words).filter((g, i, all) => g.english && all.findIndex((x) => x.words === g.words) === i); means.replaceChildren(...whole ? [make('b', whole.english)] : [], ...parts.length && !(whole && parts.length === 1) ? [make('small', parts.map((g) => `${g.words} ${g.english}`).join(' · '))] : []); means.lang = 'en';
}

/** Puts a clean sheet in the machine and lets it type. */
async function play(next: Letter, by: Whose, from: Hung | null = null): Promise<void> {
  const mine = ++job; letter = next; whose = by; hungAs = from; draw = Math.random(); show('wait'); say(() => el('wait').hidden ? S.wait : ''); field.blur();
  try {
    const [{m, full, table}] = await Promise.all([fetched(), new Promise((go) => setTimeout(go, 30))]); if (mine !== job) return;
    if (!full && [...next.words].length !== STANDS) throw new Error('The small case writes four characters');
    model = m.createJianzi(next.words, m.cutterFor(next.words), full); table.show(model, acts([...next.words].length)); table.spin = false; table.asked = {[next.how]: 1, lamp: 1}; await table.ready(); arrived(); if (mine !== job) return;
  } catch (error) {if (mine !== job) return; console.error('The machine did not start', error); lame(); show('done'); return;} // The words can still be read, and answered
  show('play'); if (matchMedia('(prefers-reduced-motion: reduce)').matches) stage?.leap();
}
const lame = (): void => {model = null; const w = el('what'); w.dataset.say = 'failed'; put(w, S.failed); el('stamp').hidden = false; el('wait').dataset.lame = ''; el('wait').hidden = false;};

/** What the machine is doing, read from the machine itself. A letter from a friend does not say beforehand which character comes. */
function watch(): void {
  if (state !== 'play' || !stage || !model?.finds) return; const {done} = stage, all = [...letter.words], secret = whose === 'friend';
  if (letter.how === 'sea') {if (done.sea > 0.999) {show('done'); say(() => whose === 'own' ? hung() ? S.hung : S.readySea : S.stood);} else {const late = done.sea > 0.56; say(() => late ? S.rising : S.waves);} return;}
  if (done.type > 0.999) {show('done'); say(() => whose === 'own' ? hung() ? S.hung : S.ready : S.back); return;}
  const i = Math.min(all.length - 1, Math.floor(done.type * all.length)), t = done.type * all.length - i, {row, col, cut} = model.finds[i]; fill(i + (t > 0.65 ? 1 : 0));
  say(() => t < 0.38 ? cut ? secret ? S.cutNth(i + 1) : S.cut(all[i]) : secret ? S.seekNth(i + 1, row + 1, col + 1) : S.seek(all[i], row + 1, col + 1) : t < 0.49 ? S.lift : t < 0.64 ? S.inking : t < 0.8 ? S.strike(all[i]) : S.putDown);
}

function choose(next: How): void {how = next; for (const k of ['type', 'sea'] as const) el(k).ariaPressed = String(k === next); put(el('go'), S.go[next]);}
/** What stands at the end of the field in Latin letters: a word to look up, where the page speaks English. */
const asked = (): string => know ? /[a-z][a-z' ]*$/i.exec(field.value)?.[0].trim() ?? '' : '';
function pick(words: string): void {field.value = field.value.replace(/[a-z][a-z' ]*$/i, '').trimEnd() + words; look(); quiet(); field.focus();}
function look(): void {
  const q = state === 'write' ? asked() : '', found = q ? know!.find(q, 6, (w) => writes(w, 'type') !== null && (!tray || [...w].every((c) => tray!.has(c)))) : []; finds.hidden = !found.length; el('tries').hidden = state !== 'write' || !!q;
  finds.replaceChildren(...found.map((g) => button(() => pick(g.words), make('span', make('b', g.words), ` ${g.pinyin}`, make('small', g.english))))); if (q && !found.length) say(() => S.none(q)); else if (q) say(() => S.pick);
}
let tray: Set<string> | null = null;
function tries(): void {const words = offered(new Date(), tongue).map((t) => know?.LINES.find(([w]) => w === t) ?? [t, '', ''] as const); const as = `${tongue}${know ? ' explained' : ''}`; if (el('tries').dataset.in === as) return; el('tries').dataset.in = as; el('tries').replaceChildren(...words.map(([w, , english]) => button(() => send2machine(w), english ? make('span', english, make('small', w)) : w)));}
/** What the server would not hang: of that it has no picture either. */
let refused = '';
function send2machine(typed: string): void {
  const q = typed === field.value ? asked() : ''; if (q) {const [best] = finds.children; if (best) (best as HTMLButtonElement).click(); return;}
  const words = writes(typed || OWN, how); if (words) {field.value = words; server.keep.set('words', words); void play({words, how}, 'own'); if (typed && hangs(words)) void server.hang(words, how).then(() => {dress(); void pass();}, (error) => {if (error instanceof server.Refused && error.why === 'words') {refused = words; dress();}}); void server.typed([...words].length).then((t) => {totals = {...totals, ...t};}, () => undefined); return;}
  const long = how === 'sea' && writes(typed, 'type'); say(() => long ? S.tooMuch : S.cannot(how === 'sea' ? STANDS : MOST)); field.focus();
}
/** The address goes back to the bare page, so that whoever types in turn does not find the old letter there again. */
function turn(): void {job++; if (whose !== 'own') field.value = ''; whose = 'own'; hungAs = null; choose('type'); history.replaceState(null, '', '/'); show('write'); if (matchMedia('(pointer: fine)').matches) field.focus();}
async function send(): Promise<void> {
  const url = linkTo(location.href, letter), data = {title: S.share.title, text: whose === 'own' ? S.share.own : S.share.other, url};
  if (matchMedia('(pointer: coarse)').matches && navigator.share) {try {await navigator.share(data); say(() => S.sent); return;} catch (error) {if ((error as Error).name === 'AbortError') return;}} // On a computer a copied link is what people expect
  try {await navigator.clipboard.writeText(url); say(() => S.copied);} catch {window.prompt(S.copy, url);}
}
/** Does what a button asks of the server, once at a time, and says how it went. */
async function ask(by: HTMLButtonElement, what: () => Promise<unknown>, well: () => string): Promise<void> {by.disabled = true; try {await what(); dress(); say(well);} catch (error) {fault(error);} finally {by.disabled = false;}}

/** One letter on the wall: a slip of ruled paper. Pressed, the machine types it. */
function slip(l: Hung): HTMLElement {
  const all = [...l.words], b = make('b', ...all.map((c) => make('span', c))), small = make('small'), press = button(() => void play({words: l.words, how: l.how}, 'wall', l), b, small), li: HTMLElement & {again?: () => void} = make('li', press); b.lang = 'zh-Hant'; b.style.gridTemplateRows = `repeat(${all.length > 12 ? Math.ceil(all.length / 3) : all.length > 6 ? Math.ceil(all.length / 2) : all.length}, auto)`; b.toggleAttribute('data-lots', all.length > 12);
  const decide: HTMLButtonElement | null = server.isOwner() ? button(() => void ask(decide!, async () => {await (l.hidden ? server.show(l.id) : server.take(l.id)); l.hidden = !l.hidden;}, () => l.hidden ? S.taken : S.putBack)) : null; if (decide) li.append(decide);
  li.again = () => {press.toggleAttribute('data-hidden', !!l.hidden); if (decide) put(decide, l.hidden ? S.put : S.take); const known = know?.says(l.words)?.english ?? know?.read(l.words).map((g) => g.english.split(/[,(]/)[0].trim()).filter(Boolean).join(' · '); small.textContent = l.hidden ? S.hidden(l.reports ?? 0) : known || (l.at ? ago(l.at, Date.now(), tongue) : S.opening); if (l.sealed) small.append(make('br'), Object.assign(make('span', S.capsule, make('br'), l.sealed), {className: 'sealed'})); press.ariaLabel = `${l.words}, ${small.innerText || small.textContent}`;}; return li;
}
let oldest = 0; const there = new Set<string>();
/** The same line from many people is one slip, the newest; the owner sees every one of them. */
const others = (letters: Hung[], had = new Set<string>()): Hung[] => letters.filter((l) => server.isOwner() || (!had.has(bare(l.words)) && had.add(bare(l.words))));
/** What people typed last passes by on the button that leads to the wall. */
async function pass(): Promise<void> {
  const w = await server.wall().catch(() => null), line = el('passing').firstElementChild as HTMLElement; if (!w) return; const some = others(w.letters).slice(0, 12).map((l) => l.words); if (some.length < 3 || line.dataset.in === some.join()) return;
  line.dataset.in = some.join(); line.replaceChildren(...[...some, ...some].map((words) => make('i', words))); line.style.animationDuration = `${some.join('').length * 0.42 + some.length * 0.9}s`; el('passing').hidden = false;
}
async function visitWall(more = false): Promise<void> {
  if (server.isOwner()) history.replaceState(null, '', '/#owner'); // A phone loads the page again when one comes back from another app: then it asks for the key, and does not begin with an empty sheet
  if (!more) {job++; oldest = 0; there.clear(); slips.replaceChildren(); el('older').hidden = true; show('wall');} const mine = job;
  try {
    let fresh = 0, w; do {w = await server.wall(oldest); if (mine !== job) return; const next = others(w.letters, there); fresh += next.length; slips.append(...next.map(slip)); oldest = w.letters.at(-1)?.id ?? 0;} while (w.more && fresh < 6); // A page can be the same line over and over
    totals = {...totals, visitors: w.visitors || totals.visitors, characters: w.characters}; el('older').hidden = !w.more; dress();
  } catch (error) {if (mine === job) {fault(error); if (!slips.childElementCount) say(() => S.closed);}}
}

async function speak(next: Tongue): Promise<void> {
  tongue = next; S = SAY[next]; know = next === 'en' ? await import('./meaning').then((m) => m, () => null) : null; if (tongue !== next) return; dress(); if (!cells.hidden && state !== 'play') fill(state === 'done' ? [...letter.words].length : 0);
}
el<HTMLFormElement>('form').onsubmit = (e) => {e.preventDefault(); send2machine(field.value);}; field.oninput = (e) => {field.toggleAttribute('data-long', [...field.value].length > 9); if (!(e as InputEvent).isComposing) {quiet(); look();}}; field.addEventListener('compositionend', look);
el('type').onclick = () => choose('type'); el('sea').onclick = () => choose('sea'); el('home').onclick = el('back').onclick = turn; el('see').onclick = () => void visitWall(); el('older').onclick = () => void visitWall(true); el('tell').onclick = () => {job++; show('about');};
el('tongue').onclick = () => {const next = tongue === 'zh' ? 'en' : 'zh'; server.keep.set('tongue', next); void speak(next);};
el('skip').onclick = () => sure.showModal(); el('stay').onclick = () => sure.close(); el('save').onclick = () => {
  const {words} = letter, picture = el<HTMLImageElement>('printed'), go = el<HTMLAnchorElement>('printGo'), way = print(words, go); picture.src = pictureAt(words)!; picture.alt = `「${words}」`; go.hidden = way === 'hold'; put(go, way === 'share' ? S.printShare : S.printLoad); put(el('printHow'), way === 'hold' ? S.printHold : S.printHow); el('printHow').hidden = !matchMedia('(pointer: coarse)').matches; printed.showModal();
}; el('printNot').onclick = () => printed.close();
el('vow').onclick = () => vowed.showModal(); el('vowNot').onclick = () => vowed.close();
for (const id of ['post', 'postX', 'vowPost', 'vowPostX']) el(id).onclick = () => {vowed.close(); if (letter.words !== refused) savePicture(letter.words);};
 el('leap').onclick = () => {sure.close(); stage?.leap(); watch();}; el('again').onclick = () => void play(letter, whose, hungAs); el('next').onclick = () => whose === 'own' ? void send() : turn();
el('other').onclick = () => {if (whose === 'friend') void send(); else if (whose === 'wall') void visitWall(); else {show('write'); if (matchMedia('(pointer: fine)').matches) {field.focus(); field.select();}}};
el('seal').onclick = () => {const {words} = letter; if (server.sealedBefore(words)) void ask(el('seal'), () => server.unseal(words), () => S.unsealed); else {show('seal'); if (matchMedia('(pointer: fine)').matches) el('email').focus();}};
el('notNow').onclick = () => {show('done');};
el<HTMLFormElement>('capsule').onsubmit = (e) => {
  e.preventDefault(); const typed = el<HTMLInputElement>('email').value, year = wishing(new Date()) ?? new Date().getFullYear(), {words} = letter; if (!address(typed)) {say(() => S.no.email); el('email').focus(); return;}
  void ask(el('sealGo'), async () => {await server.seal(words, typed, tongue); show('done');}, () => S.sealed(year));
};
el<HTMLFormElement>('place').onsubmit = (e) => {
  e.preventDefault(); const [post, postX] = SPOTS.map(([, at]) => el<HTMLInputElement>(at).value.trim()), wrong = SPOTS.find(([on], i) => {const said = [post, postX][i]; return said && postIn(said)?.on !== on && !(on === 'post' && shareIn(said));});
  if (wrong) {say(() => S.notThere(wrong[3])); el(wrong[1]).focus(); return;} place(post, postX);
}; el('placeOff').onclick = () => place('', '');
el('object').onclick = () => {const l = hungAs!, up = hung(); void ask(el('object'), async () => {if (server.isOwner()) {await (l.hidden ? server.show(l.id) : server.take(l.id)); l.hidden = !l.hidden;} else if (up) {await server.take(up); hungAs = null; void pass();} else {await server.report(l.id); hungAs = null;}}, () => server.isOwner() ? l.hidden ? S.taken : S.putBack : up ? S.unhung : S.reported);};
setInterval(watch, 100);

/** Begins with what the address says: a friend's letter, the owner's key, or an empty sheet. */
async function begin(): Promise<void> {
  const sent = letterIn(location.href); field.value = sent ? '' : server.keep.get('words') ?? ''; if (sent) {void play(sent, 'friend'); return;} show('write');
  if (location.hash === '#owner') {const key = window.prompt(S.key), no = () => history.replaceState(null, '', '/'); if (key) try {leads(await server.own(key)); void visitWall();} catch (error) {no(); fault(error);} else no();}
}
void speak(tongue).then(begin); window.addEventListener('hashchange', () => {if (location.hash.length > 1) void begin();});
void server.visit().then((t) => {totals = t; if (state === 'write' && !spoken()) quiet(); dress();}, () => undefined); void pass();
void fetched().then(async ({m, full, table}) => {
  tray = full && new Set(full.characters); if (model || state === 'wait') return; table.show(m.createJianzi(OWN, undefined, full), acts(4)); table.asked = {lamp: 1}; await table.ready(); arrived();
}).catch((error) => {if (state === 'wait') return; console.error('The machine did not start', error); lame();});
