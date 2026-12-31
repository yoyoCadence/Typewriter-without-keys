/**
 * Telling a line to everybody, at one press: whoever comes from Threads goes to Threads, whoever comes from X goes to X, without being
 * asked where. Only if nothing tells where somebody comes from, as with a friend who got a link, is there a button for each. Both have a
 * page that opens with a text already written, also as a reply to a post. Neither takes a picture that way, and in a list of replies
 * Threads shows only the text of a link: so the line comes first in the text, and its picture is saved with the same press, for whoever
 * wants to put it there. Not on Apple's phones and tablets: they save a picture only through the menu for sharing, which asks again.
 */
import {hangs, pack, pictureOf, type Totals} from '../shared';

export type Place = 'threads' | 'x';
const HOSTS: [Place, RegExp][] = [['threads', /(^|\.)(threads\.(com|net)|com\.instagram\.barcelona)$/], ['x', /(^|\.)(x\.com|twitter\.com|t\.co|com\.twitter\.android)$/]], APPS: [Place, RegExp][] = [['threads', /Barcelona/], ['x', /Twitter(?!bot)/]];
const known = (all: [Place, RegExp][], what: string): Place | null => all.find(([, by]) => by.test(what))?.[0] ?? null, place = (what: string | null): Place | null => what === 'threads' || what === 'x' ? what : null;
/**
 * Where somebody comes from: the page or the app that led here, else what the address says, else what was known in this window. Null if
 * nothing tells. The address comes second, for a link made for Threads may be put on X.
 */
export function cameFrom(address: string, kept: string | null, referrer: string, agent: string): Place | null {
  let host = ''; try {host = new URL(referrer).hostname;} catch {/* Nobody says who led here */}
  return known(HOSTS, host) ?? known(APPS, agent) ?? place(new URL(address).searchParams.get('from')) ?? place(kept);
}
/** Kept until the window is closed, for the address says it only at first. */
export function origin(): Place | null {
  const KEY = 'jianzi.from'; let kept: string | null = null; try {kept = sessionStorage.getItem(KEY);} catch {/* Nothing is kept, then */}
  const from = cameFrom(location.href, kept, document.referrer, navigator.userAgent); if (from) try {sessionStorage.setItem(KEY, from);} catch {/* As above */} return from;
}

const page = (at: string, says: Record<string, string | undefined>): string => `${at}?${Object.entries(says).flatMap(([k, v]) => v ? [`${k}=${encodeURIComponent(v)}`] : []).join('&')}`;
export const onThreads = (text: string, to: Partial<Totals>): string => page('https://www.threads.com/intent/post', {text, reply_post_shortcode: to.post});
export const onX = (text: string, to: Partial<Totals>): string => page('https://x.com/intent/tweet', {text, in_reply_to: to.postX});

/** Apple's phones and tablets. The tablets say that they are a Mac. */
const apple = (): boolean => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/** Where the server has the picture of a line, or null: there is one of what may hang on the wall. */
export const pictureAt = (words: string): string | null => hangs(words) ? pictureOf(pack(words)) : null;
let saved = '';
/**
 * For whoever asks for the picture. An iPhone puts it among the photos only through the menu for sharing, which wants the file itself at
 * the moment of the press: so it is fetched before. Where there is no such menu, as in the browsers inside other apps, one can still press
 * and hold the picture. Everywhere else it is a download.
 */
export function print(words: string, link: HTMLAnchorElement): 'share' | 'download' | 'hold' {
  const at = pictureAt(words)!, name = link.download, can = (file: File) => !!navigator.canShare?.({files: [file]}); link.href = at; link.onclick = () => {saved = at;}; if (!apple()) return 'download'; if (!can(new File([], name, {type: 'image/png'}))) return 'hold';
  let file: File | null = null; void fetch(at).then(async (r) => {if (r.ok) file = new File([await r.blob()], name, {type: 'image/png'});}, () => undefined);
  link.onclick = (e) => {if (!file) return; e.preventDefault(); void navigator.share({files: [file]}).catch(() => undefined);}; return 'share';
}
/** Saves the picture of a line, once. By its address, not out of memory: the browsers inside other apps save nothing else. */
export function savePicture(words: string): void {
  const at = pictureAt(words); if (!at || at === saved || apple()) return; saved = at;
  const a = document.createElement('a'); a.href = at; a.download = 'typewriter-without-keys.png'; document.body.append(a); a.click(); a.remove();
}
