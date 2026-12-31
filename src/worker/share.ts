/**
 * The button for sharing in the Threads app gives a short address, /share/…, that says nothing of the post. Threads is asked where it
 * leads: by a redirect, by the page to come back to after signing in, or by what the page says its own address is. Nothing else on the
 * page is looked at, for there are other people's posts on it. The owner alone can have this asked.
 */
import {postIn, shareIn} from '../shared';

type Post = NonNullable<ReturnType<typeof postIn>>;
const HOPS = 4, PATIENCE = 8000, THREADS = /^https:\/\/(www\.)?threads\.(com|net)\//;
const plain = (html: string): string => html.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
const read = (address: string): Post | null => {const p = postIn(address.replace(/%40/gi, '@')); return p?.on === 'post' ? p : null;};

/** The post that a short address leads to, or null if Threads does not tell. */
export async function follow(address: string): Promise<Post | null> {
  try {
    for (let at = shareIn(address), i = 0; at && THREADS.test(at) && i < HOPS; i++) {
      const r: Response = await fetch(at, {redirect: 'manual', headers: {accept: 'text/html', 'user-agent': 'Mozilla/5.0 (compatible)'}, signal: AbortSignal.timeout(PATIENCE)}), to: string | null = r.headers.get('location');
      if (to) {const next: URL = new URL(to, at), post = read(next.href) ?? read(next.searchParams.get('next') ?? ''); if (post) return post; at = next.href; continue;}
      for (const tag of (await r.text()).match(/<(?:meta|link)\b[^>]*(?:og:url|canonical|refresh)[^>]*>/gi) ?? []) {const post = read(/https:\/\/[^"'\s>]+/.exec(plain(tag))?.[0] ?? ''); if (post) return post;} return null;
    }
  } catch (error) {console.error('Threads was not reached', (error as Error).name);} return null;
}
