/**
 * The address that carries a letter. What may hang on the wall stands in its path, so that the server can show it in the previews
 * other sites make of a link; anything else stands after the #, which browsers do not send to any server.
 */
import {hangs, pack, unpack, writes, type How} from '../shared';
import type {Place} from './world';

export interface Letter {words: string; how: How}

/** With where it is put, so that whoever opens it there is led back there. A link for a friend says nothing of it: who sends it uses X, and the friend may not. */
export function linkTo(page: string, {words, how}: Letter, from: Place | null = null): string {
  const {origin} = new URL(page), sea = how === 'sea' ? 'm=sea' : '', at = from ? `from=${from}` : '', ask = (...q: string[]) => q.some(Boolean) ? `?${q.filter(Boolean).join('&')}` : '';
  return hangs(words) ? `${origin}/w/${pack(words)}${ask(sea, at)}` : `${origin}/${ask(at)}#w=${pack(words)}${sea && `&${sea}`}`;
}
/** The letter in an address, or null. Whatever somebody wrote there by hand is checked like anything that is typed. */
export function letterIn(address: string): Letter | null {
  const url = new URL(address), path = /^\/w\/([\w-]+)$/.exec(url.pathname)?.[1], q = path ? url.searchParams : new URLSearchParams(url.hash.slice(1)), text = path ?? q.get('w'); if (!text) return null;
  const said = unpack(text), how: How = q.get('m') === 'sea' && said !== null && writes(said, 'sea') ? 'sea' : 'type', words = said === null ? null : writes(said, how); return words ? {words, how} : null;
}
