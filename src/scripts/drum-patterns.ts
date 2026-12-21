/**
 * The listen keys of the drum patterns on a track's or a rhythm's page (DrumPatterns.astro): a
 * key loops its pattern at the page's tempo and swing, and lights the step that sounds; pressed
 * again, or when another pattern starts, it stops. The snare sticker of a rhythm's masthead, if
 * any, plays along.
 */
import type { DrumPattern } from '../lib/drums';
import { DrumMachine } from './drum-machine';
import { stepLight } from './drum-sheet';
import { snarePlayer } from './snare-sticker';

const section = document.querySelector<HTMLElement>('[data-drum-patterns]');
if (section) setUp(section);

function setUp(section: HTMLElement): void {
  const machine = new DrumMachine();
  const bpm = Number(section.dataset.bpm);
  const swing = Number(section.dataset.swing ?? 0);
  const sticker = document.querySelector('[data-snare]');
  const snare = sticker ? snarePlayer(sticker) : undefined;

  for (const article of section.querySelectorAll<HTMLElement>('[data-drum-pattern]')) {
    const pattern = JSON.parse(article.dataset.drumPattern ?? '') as DrumPattern;
    const key = article.querySelector<HTMLButtonElement>('[data-action="listen"]');
    const sheet = article.querySelector<HTMLElement>('[data-drum-sheet]');
    if (!key || !sheet) continue;
    const light = stepLight(sheet);

    key.addEventListener('click', () => {
      const wasPlaying = key.dataset.state === 'playing';
      machine.stop();
      if (wasPlaying) return;

      key.dataset.state = 'playing';
      machine.play(
        pattern,
        bpm,
        (step) => {
          light(step);
          if (step === undefined) delete key.dataset.state;
          else snare?.(pattern, step, bpm);
        },
        swing,
      );
    });
  }
}
