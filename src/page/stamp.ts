/**
 * Who made this: the mascot of 佑man, a parrot on the head of a cat, on a stamp at the corner of the picture, for this is a letter. It
 * goes along with what happens there. Pressed, it leads to where to follow whoever made it. The drawings are never redrawn or recoloured.
 */
import celebrate from './stamp/celebrate.webp';
import love from './stamp/love.webp';
import thinking from './stamp/thinking.webp';
import wave from './stamp/wave.webp';

const MOODS = {wave, thinking, celebrate, love}; export type Mood = keyof typeof MOODS;
export function show(on: HTMLImageElement, mood: Mood): void {
  if (on.dataset.mood === mood) return; const first = !on.dataset.mood; on.dataset.mood = mood; on.src = MOODS[mood];
  if (!first && !matchMedia('(prefers-reduced-motion: reduce)').matches) on.animate([{transform: 'none'}, {transform: 'translateY(-5px) scale(1.05)', offset: 0.4}, {transform: 'none'}], {duration: 380, easing: 'ease-out'});
}
/** The others are fetched when there is nothing else to do, or the stamp would be empty for a moment. */
export const ready = (): void => {for (const src of Object.values(MOODS)) new Image().src = src;};
