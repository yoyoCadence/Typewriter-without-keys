/** What the page offers to try. Around the turn of the year that is something for the turn of the year, by the visitor's own calendar. */
import type {Tongue} from './tongue';

const ANY: Record<Tongue, readonly string[]> = {zh: ['早點回家', '等你回信', '生日快樂', '好久不見'], en: ['想你', '晚安', '生日快樂', '謝謝你', '好久不見', '早點回家']};
const ENDING: typeof ANY = {zh: ['新年新希望', '新年快樂', '謝謝你', '明年見'], en: ['新年快樂', '今年謝謝你', '明年見', '新年新希望', '想你', '晚安']};
const BEGINNING: typeof ANY = {zh: ['新年新希望', '新年快樂', '謝謝你', '好久不見'], en: ['新年快樂', '新年新希望', '今年也要平安', '好久不見', '想你', '謝謝你']};

export function offered(now: Date, tongue: Tongue): readonly string[] {
  const month = now.getMonth(), day = now.getDate(); return (month === 11 && day >= 20 ? ENDING : month === 0 && day <= 10 ? BEGINNING : ANY)[tongue];
}
