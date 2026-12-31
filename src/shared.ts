/** What the page and the server have to agree on. */
export type How = 'type' | 'sea';
/** How many characters go under each other on the paper, and how many can stand up in the tray. */
export const MOST = 24, STANDS = 4;
/** The marks that can be written between them. */
export const MARKS = '，。！？、：；～…「」';
/** The same marks as a keyboard may give them. */
const AS: Record<string, string> = {',': '，', '.': '。', '!': '！', '?': '？', ':': '：', ';': '；', '~': '～', '〜': '～', '“': '「', '”': '」'};
export const bare = (words: string): string => [...words].filter((c) => !MARKS.includes(c)).join('');

/** A letter on the wall, as everybody may see it. */
export interface Hung {id: number; words: string; how: How; /** Milliseconds; 0 for the ones the maker hung there first. */ at: number; /** Whoever wrote it will be sent it again: their address, all but its first letters covered. */ sealed?: string; /** For the owner alone. */ hidden?: boolean; reports?: number}
/** A line that is sent back to whoever wrote it, in June and in December of that year. Only the owner ever gets to see one. */
export interface Capsule {id: number; words: string; email: string; year: number; tongue: string; at: number}
/** Where the picture of a line is, by its packed characters. Browsers keep it for a year: whenever the picture looks different, the number goes up. */
export const pictureOf = (packed: string): string => `/w/${packed}.png?2`;
export interface Totals {visitors: number; characters: number; /** The owner's posts on Threads and on X, under which lines are put: the last part of their addresses. */ post?: string; postX?: string}
export interface Wall extends Totals {letters: Hung[]; /** There are older ones. */ more: boolean}

/** What of a text can be written: its letters, characters, figures and marks, or null when there is anything else in it, nothing but marks, or too few or too many. Spaces do not count. */
export function sayable(typed: string, least: number, most: number): string | null {
  const all = [...typed.normalize('NFC').replace(/\s/gu, '').replace(/\.{2,}|[…⋯]+/g, '…').replace(/[,.!?:;~〜“”]/g, (c) => AS[c])], said = all.filter((c) => !MARKS.includes(c));
  return all.length >= least && all.length <= most && said.length && said.every((c) => /^[\p{L}\p{N}]$/u.test(c)) ? all.join('') : null;
}
/** A line as it stands in an address, and back. It is not a secret, but nobody can read it there before the machine has typed it. */
export const pack = (words: string): string => btoa(String.fromCharCode(...new TextEncoder().encode(words))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function unpack(text: string): string | null {
  try {return new TextDecoder('utf-8', {fatal: true, ignoreBOM: false}).decode(Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));} catch {return null;}
}
/** Which post an address leads to, on Threads or on X, or null; and that address without what the apps hang on it. */
export function postIn(address: string): {on: 'post' | 'postX'; id: string; at: string} | null {
  const at = address.trim(), threads = /^(?:https:\/\/)?(?:www\.)?threads\.(?:com|net)\/(?:@[\w.]+\/post|t)\/([\w-]{5,40})(?:[/?#]|$)/.exec(at), x = /^(?:https:\/\/)?(?:(?:www|mobile)\.)?(?:x|twitter)\.com\/(?:i\/web|i|\w{1,20})\/status\/(\d{5,25})(?:[/?#]|$)/.exec(at);
  const found = threads ?? x; return found && {on: threads ? 'post' : 'postX', id: found[1], at: `https://${found[0].replace(/^https:\/\//, '').replace(/[/?#]$/, '')}`};
}
/** The short address that the Threads app gives for sharing, or null. Which post it leads to only Threads knows. */
export const shareIn = (address: string): string | null => {const id = /^(?:https:\/\/)?(?:www\.)?threads\.(?:com|net)\/share\/([\w-]{5,40})(?:[/?#]|$)/.exec(address.trim())?.[1]; return id ? `https://www.threads.com/share/${id}` : null;};
/** What only the owner sees: the whole addresses of these posts. */
export interface Posts extends Totals {at: {post?: string; postX?: string}}
/** The year that a wish made now is for: in the last days of December already the next one. */
export const yearFor = (now: Date): number => now.getFullYear() + (now.getMonth() === 11 && now.getDate() >= 20 ? 1 : 0);
/** An address that a letter can go to, or null. */
export const address = (typed: string): string | null => {const a = typed.trim(); return a.length <= 200 && /^[a-z0-9][a-z0-9._%+-]*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i.test(a) && !a.includes('..') ? a.toLowerCase() : null;};
/** What can be written of what was typed, that way. */
export const writes = (typed: string, how: How): string | null => sayable(typed, 1, how === 'sea' ? STANDS : MOST);
/** What may hang where everybody sees it: Chinese characters, with marks and a number as short as a year, so no telephone number, address or link. */
export function hangs(words: string): boolean {
  const said = bare(words), figures = said.match(/[0-9]+/g) ?? []; return [...words].length <= MOST && /^[\p{Script=Han}0-9]+$/u.test(said) && /\p{Script=Han}/u.test(said) && figures.join('').length <= 4 && !figures.some((f) => /^0./.test(f)) && !/[0-9零〇一二三四五六七八九]{6,}/u.test(said);
}
