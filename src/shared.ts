/** What the page and the server have to agree on. */
export type How = 'type' | 'sea';
/** How many characters go under each other on the paper, and how many can stand up in the tray. */
export const MOST = 12, STANDS = 4;

/** A letter on the wall, as everybody may see it. */
export interface Hung {id: number; words: string; how: How; /** Milliseconds; 0 for the ones the maker hung there first. */ at: number; /** Whoever wrote it will be sent it again: their address, all but its first letters covered. */ sealed?: string; /** For the owner alone. */ hidden?: boolean; reports?: number}
/** A line that is sent back to whoever wrote it, in June and in December of that year. Only the owner ever gets to see one. */
export interface Capsule {id: number; words: string; email: string; year: number; tongue: string; at: number}
export interface Totals {visitors: number; characters: number}
export interface Wall extends Totals {letters: Hung[]; /** There are older ones. */ more: boolean}

/** What of a text can be written: its letters, characters and figures, or null when there is anything else in it, or too few or too many. Spaces do not count. */
export function sayable(typed: string, least: number, most: number): string | null {
  const all = [...typed.normalize('NFC').replace(/\s/gu, '')]; return all.length >= least && all.length <= most && all.every((c) => /^[\p{L}\p{N}]$/u.test(c)) ? all.join('') : null;
}
/** The year that a wish made now is for: in the last days of December already the next one. */
export const yearFor = (now: Date): number => now.getFullYear() + (now.getMonth() === 11 && now.getDate() >= 20 ? 1 : 0);
/** An address that a letter can go to, or null. */
export const address = (typed: string): string | null => {const a = typed.trim(); return a.length <= 200 && /^[a-z0-9][a-z0-9._%+-]*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i.test(a) && !a.includes('..') ? a.toLowerCase() : null;};
/** What can be written of what was typed, that way. */
export const writes = (typed: string, how: How): string | null => sayable(typed, 1, how === 'sea' ? STANDS : MOST);
/** What may hang where everybody sees it: Chinese characters only, so no telephone number, address or link. */
export const hangs = (words: string): boolean => /^\p{Script=Han}{1,12}$/u.test(words) && !/[零〇一二三四五六七八九]{6,}/u.test(words);
