/**
 * The search of the rhythm library (pages/rythmes/index.astro): as one types, only the rhythms
 * whose title or genre match stay, with their shelves and genre tags; the others hide.
 */
import { matchesSearch } from '../lib/rhythm-library';

const library = document.querySelector<HTMLElement>('[data-rhythm-library]');
if (library) setUp(library);

function setUp(library: HTMLElement): void {
  const field = library.querySelector<HTMLElement>('[data-search-field]');
  const input = library.querySelector<HTMLInputElement>('[data-search]');
  const noMatch = library.querySelector<HTMLElement>('[data-no-match]');
  if (!field || !input || !noMatch) return;
  const shelves = [...library.querySelectorAll<HTMLElement>('[data-shelf]')];

  const filter = () => {
    let shown = 0;
    for (const shelf of shelves) {
      let shelfShown = 0;
      for (const row of shelf.querySelectorAll<HTMLElement>('[data-rhythm]')) {
        const match = matchesSearch(input.value, row.dataset.search ?? '');
        row.hidden = !match;
        if (match) shelfShown++;
      }
      shelf.hidden = shelfShown === 0;
      // The genre's tag follows its shelf: hidden with it, counting the rows still shown.
      const link = library.querySelector<HTMLElement>(`[data-genre-link="${shelf.id}"]`);
      const tag = link?.closest('li');
      if (tag) tag.hidden = shelfShown === 0;
      const count = link?.querySelector('[data-genre-count]');
      if (count) count.textContent = String(shelfShown);
      shown += shelfShown;
    }
    noMatch.hidden = shown > 0;
  };

  field.hidden = false;
  input.addEventListener('input', filter);
  // The browser may bring back what was typed before a reload or a return to the page.
  if (input.value) filter();
}
