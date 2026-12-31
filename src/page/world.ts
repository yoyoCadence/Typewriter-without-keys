/**
 * Telling a line to everybody: Threads and X each have a page that opens with a text already written, also as a reply to a post.
 * Neither takes a picture that way, and in a list of replies Threads shows only the text of a link. So the picture of the line is
 * saved on the way, for whoever posts to put with it.
 */
import {hangs, pack, type Totals} from '../shared';

const page = (at: string, says: Record<string, string | undefined>): string => `${at}?${Object.entries(says).flatMap(([k, v]) => v ? [`${k}=${encodeURIComponent(v)}`] : []).join('&')}`;
export const onThreads = (text: string, to: Totals): string => page('https://www.threads.com/intent/post', {text, reply_post_shortcode: to.post});
export const onX = (text: string, to: Totals): string => page('https://x.com/intent/tweet', {text, in_reply_to: to.postX});

/** Apple's phones and tablets let no page save a picture: whoever holds it has to choose that in the menu for sharing. */
export const apple = (): boolean => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/** Where the server has the picture of a line, or null: there is one of what may hang on the wall. */
export const pictureAt = (words: string): string | null => hangs(words) ? `/w/${pack(words)}.png` : null;
export async function picture(at: string): Promise<File | null> {
  try {const r = await fetch(at); return r.ok && !r.redirected && r.headers.get('content-type') === 'image/png' ? new File([await r.blob()], 'typewriter-without-keys.png', {type: 'image/png'}) : null;} catch {return null;}
}
/** By its address, not out of memory: the browsers inside other apps save nothing else. */
export function download(at: string): void {const a = document.createElement('a'); a.href = at; a.download = 'typewriter-without-keys.png'; document.body.append(a); a.click(); a.remove();}
