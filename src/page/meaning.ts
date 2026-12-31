/** Chinese for those who cannot read it: what a line says, and which characters say what somebody has in mind. */
import {bare} from '../shared';
import {MEANINGS} from './meanings';
import {LINES, WORDS} from './words';

export {LINES};

export interface Gloss {words: string; pinyin: string; english: string}
const gloss = ([words, pinyin, english]: readonly [string, string, string]): Gloss => ({words, pinyin, english});
const EACH = new Map(MEANINGS.split('\n').map((l) => {const [c, pinyin, english] = l.split('\t'); return [c, {words: c, pinyin, english}] as const;})), WHOLE = new Map(LINES.map((l) => [l[0], gloss(l)])), PARTS = new Map(WORDS.map((w) => [w[0], gloss(w)]));

/** A line cut into its words, each with its meaning; what is not known stands without one. */
export function read(text: string): Gloss[] {
  const all = [...text], out: Gloss[] = []; for (let i = 0; i < all.length;) {let n = Math.min(3, all.length - i); while (n > 1 && !PARTS.has(all.slice(i, i + n).join(''))) n--; const words = all.slice(i, i + n).join(''); out.push(PARTS.get(words) ?? EACH.get(words) ?? {words, pinyin: '', english: ''}); i += n;} return out;
}
/** What the whole of a line says, where somebody has put it into English. */
export const says = (text: string): Gloss | null => WHOLE.get(bare(text)) ?? null;
/** The sound of each character, under which it can be spelt out. */
export const sounds = (text: string): string[] => {const whole = WHOLE.get(text); return whole ? whole.pinyin.split(' ') : read(text).flatMap(({words, pinyin}) => {const p = pinyin.split(' '); return [...words].map((_, i) => p[i] ?? '');});};

const plain = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
interface Filed {it: Gloss; senses: string[]; sound: string; weight: number}
/** What people type is looked for among whole lines first, then words, then characters, the common ones first. */
const FILED: Filed[] = [...LINES.map((l) => ({it: gloss(l), weight: 0})), ...WORDS.map((w) => ({it: gloss(w), weight: 1})), ...[...EACH.values()].map((it, i) => ({it, weight: 2 + i / 500}))].map(({it, weight}) => ({it, weight, senses: it.english.split(/[,;(?]/).map((s) => plain(s).replace(/^(to|a|an|the|i am|be) /, '')).filter(Boolean), sound: plain(it.pinyin).replace(/ /g, '')}));
/** The likeliest Chinese for an English word, or for how it sounds. `can` says what the machine has. */
export function find(typed: string, most = 8, can: (words: string) => boolean = () => true): Gloss[] {
  const q = plain(typed).replace(/^(to|a|an|the|i am) (?=.)/, ''), sound = q.replace(/ /g, ''); if (!q) return []; const found: [number, Gloss][] = [], had = new Set<string>();
  for (const {it, senses, sound: s, weight} of FILED) {
    const at = senses.indexOf(q), rank = at === 0 ? 0 : at > 0 ? 1 : s === sound && sound.length > 1 ? 1.5 : q.length > 1 && senses.some((x) => x.startsWith(`${q} `) || x.endsWith(` ${q}`)) ? 3 : q.length > 2 && senses.some((x) => x.startsWith(q)) ? 4 : q.length > 3 && senses.some((x) => x.includes(` ${q}`)) ? 5 : -1;
    if (rank >= 0 && can(it.words)) found.push([rank + weight * 0.4, it]);
  }
  return found.sort((a, b) => a[0] - b[0]).map(([, it]) => it).filter(({words}) => !had.has(words) && had.add(words)).slice(0, most);
}
