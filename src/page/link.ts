/** The address that carries a letter. It does not show what it says: that is for the machine to write. It stands after the #, which browsers do not send to any server. */
import {writes, type How} from '../shared';

export interface Letter {words: string; how: How}

const pack = (words: string): string => btoa(String.fromCharCode(...new TextEncoder().encode(words))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function unpack(text: string): string | null {
  try {return new TextDecoder('utf-8', {fatal: true}).decode(Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));} catch {return null;}
}

export function linkTo(page: string, {words, how}: Letter): string {
  const url = new URL(page); url.search = ''; url.hash = `w=${pack(words)}${how === 'sea' ? '&m=sea' : ''}`; return url.href;
}
/** The letter in an address, or null. Whatever somebody wrote there by hand is checked like anything that is typed. */
export function letterIn(address: string): Letter | null {
  const q = new URLSearchParams(new URL(address).hash.slice(1)), text = q.get('w'); if (!text) return null; const said = unpack(text), how: How = q.get('m') === 'sea' && said !== null && writes(said, 'sea') ? 'sea' : 'type', words = said === null ? null : writes(said, how); return words ? {words, how} : null;
}
