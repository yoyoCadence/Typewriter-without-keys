/** What the page offers to try. Around the turn of the year that is something for the turn of the year, by the visitor's own calendar. */
import {yearFor} from '../shared';
import type {Tongue} from './tongue';

const ANY: Record<Tongue, readonly string[]> = {zh: ['早點回家', '等你回信', '生日快樂', '好久不見'], en: ['想你', '晚安', '生日快樂', '謝謝你', '好久不見', '早點回家']};
const ENDING: typeof ANY = {zh: ['新年新希望', '新年快樂', '謝謝你', '明年見'], en: ['新年快樂', '今年謝謝你', '明年見', '新年新希望', '想你', '晚安']};
const BEGINNING: typeof ANY = {zh: ['新年新希望', '新年快樂', '謝謝你', '好久不見'], en: ['新年快樂', '新年新希望', '今年也要平安', '好久不見', '想你', '謝謝你']};

/** From 20 December to the end of January: the year that wishes are made for. Otherwise null, and the page does not ask for any. */
export const wishing = (now: Date): number | null => (now.getMonth() === 11 && now.getDate() >= 20) || now.getMonth() === 0 ? yearFor(now) : null;
export function offered(now: Date, tongue: Tongue): readonly string[] {
  return (wishing(now) === null ? ANY : now.getMonth() === 11 ? ENDING : BEGINNING)[tongue];
}
