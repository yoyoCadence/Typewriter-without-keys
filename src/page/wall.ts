/** The page's side of the counting and of the wall. Everything else goes on when the server is away. */
import type {How, Posts, Totals, Wall} from '../shared';

/** Why the server would not: a word that SAY[..].no knows. */
export class Refused extends Error {constructor(readonly why: string) {super(why);}}
export const keep = {get(k: string): string | null {try {return localStorage.getItem(`jianzi.${k}`);} catch {return null;}}, set(k: string, v: string): void {try {localStorage.setItem(`jianzi.${k}`, v);} catch {/* Nothing is kept, then */}}};
let me = ''; /** A number this browser made up, so that it counts once and can take back what it hung. It says nothing about anybody. */
const who = (): string => {if (!me) {me = keep.get('who') ?? ''; if (!/^[0-9a-f-]{36}$/.test(me)) {me = crypto.randomUUID?.() ?? '00000000-0000-4000-8000-000000000000'.replace(/0/g, () => (Math.random() * 16 | 0).toString(16)); keep.set('who', me);}} return me;};
/** Long, for a slow phone is busy building the machine while the first answers come in. */
const PATIENCE = 30_000;
let owner = ''; export const isOwner = (): boolean => !!owner;

async function ask<T>(path: string, body?: Record<string, unknown>): Promise<T> {
  let answer: Response, said: {why?: string} & T; try {
    answer = await fetch(`/api${path}`, {method: body ? 'POST' : 'GET', headers: {...body && {'content-type': 'application/json'}, ...owner && {'x-owner-key': owner}}, body: body && JSON.stringify({who: who(), ...body}), signal: AbortSignal.timeout(PATIENCE)}); said = await answer.json();
  } catch {throw new Refused('closed');} if (!answer.ok) throw new Refused(said.why ?? 'closed'); return said;
}
export const visit = (): Promise<Totals & {number: number | null}> => ask('/visit', {});
export const typed = (n: number): Promise<Totals> => ask('/typed', {n});
export const wall = (before = 0): Promise<Wall> => ask(`/wall${before ? `?before=${before}` : ''}`);
export const report = (id: number): Promise<unknown> => ask(`/letters/${id}/report`, {});
export const show = (id: number): Promise<unknown> => ask(`/letters/${id}/show`, {});

const mine = (): Record<string, number> => {try {return JSON.parse(keep.get('hung') ?? '{}') ?? {};} catch {return {};}};
/** The letter this browser hung there with these words, if there is one. */
export const hungBefore = (words: string): number | null => mine()[words] ?? null;
export async function hang(words: string, how: How): Promise<number> {const {id} = await ask<{id: number}>('/letters', {words, how}); keep.set('hung', JSON.stringify({...mine(), [words]: id})); return id;}
export async function take(id: number): Promise<void> {await ask(`/letters/${id}/take`, {}); keep.set('hung', JSON.stringify(Object.fromEntries(Object.entries(mine()).filter(([, i]) => i !== id))));}
/** The lines that this browser asked to have sent back. The address is not kept here, only that there is one. */
const kept = (): string[] => {try {const all: unknown = JSON.parse(keep.get('sealed') ?? '[]'); return Array.isArray(all) ? all : [];} catch {return [];}};
export const sealedBefore = (words: string): boolean => kept().includes(words);
export async function seal(words: string, email: string, tongue: string): Promise<void> {await ask('/capsules', {words, email, tongue}); keep.set('sealed', JSON.stringify([...new Set([...kept(), words])]));}
export async function unseal(words: string): Promise<void> {await ask('/capsules/take', {words}); keep.set('sealed', JSON.stringify(kept().filter((w) => w !== words)));}
/** For the owner: under which posts on Threads and X people are led to put their lines. An empty address takes that one away. */
export const place = (post: string, postX: string): Promise<Posts> => ask('/post', {post, postX});
/** Only for this visit: the key is not kept. Tells which posts are set, so that none is forgotten. */
export async function own(key: string): Promise<Posts> {owner = key; try {return await ask<Posts>('/post');} catch (error) {owner = ''; throw error;}}
