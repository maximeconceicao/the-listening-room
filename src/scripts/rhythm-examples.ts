/**
 * The listen keys of a rhythm's examples (RhythmExamples.astro): a key plays its video in the
 * frame above the list, made the first time, and turns mint; pressed again, it closes the video;
 * another key swaps it for its own. Without this script, the titles still link to YouTube.
 */
import { autoplayEmbedUrl } from '../lib/youtube';

const section = document.querySelector<HTMLElement>('[data-rhythm-examples]');
if (section) setUp(section);

function setUp(section: HTMLElement): void {
  const frame = section.querySelector<HTMLElement>('[data-frame]');
  const keys = [...section.querySelectorAll<HTMLButtonElement>('button[data-youtube]')];
  if (!frame) return;

  const close = () => {
    frame.replaceChildren();
    frame.hidden = true;
    for (const key of keys) delete key.dataset.state;
  };

  for (const key of keys) {
    key.dataset.ready = '';
    key.addEventListener('click', () => {
      const wasPlaying = key.dataset.state === 'playing';
      close();
      if (wasPlaying) return;

      const iframe = document.createElement('iframe');
      iframe.src = autoplayEmbedUrl(key.dataset.youtube ?? '', Number(key.dataset.start ?? 0));
      iframe.title = `Vidéo YouTube : ${key.dataset.title ?? ''}`;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.append(iframe);
      frame.hidden = false;
      key.dataset.state = 'playing';
    });
  }
}
