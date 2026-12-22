/**
 * The sequencer page (src/pages/sequencer.astro): edit one drum pattern on the grid, listen to
 * it, and export it as a `drums.md`, or as a WAV file of one bar that loops seamlessly.
 *
 * The pattern comes, in that order, from the URL (`#tempo=…&drums=…`, set by the "Modifier" key
 * of a pattern on a track's page), from this browser's storage (the last session), or starts
 * empty. Every change is saved to the storage.
 */
import {
  cycleStep,
  DEFAULT_BPM,
  emptyPattern,
  INSTRUMENTS,
  isInstrumentCode,
  MAX_BPM,
  MIN_BPM,
  parseDrumPatterns,
  serializeDrumPatterns,
  silentSteps,
  STEP_COUNT,
  playsPercussion,
  visibleRows,
  withAllInstruments,
  type DrumPattern,
} from '../lib/drums';
import { encodeWav } from '../lib/wav';
import { DrumMachine } from './drum-machine';
import { stepLight } from './drum-sheet';
import { isPageSpace } from './keyboard';
import { renderLoop, SAMPLE_RATE } from './render-pattern';
import { drumMachineStickerPlayer } from './drum-machine-sticker';

const STORAGE_KEY = 'the-listening-room:sequencer';

interface State {
  /** One row per instrument, in the order of `INSTRUMENTS`. */
  pattern: DrumPattern;
  bpm: number;
}

const root = document.querySelector<HTMLElement>('[data-sequencer]');
if (root) setUp(root);

function setUp(root: HTMLElement): void {
  const find = <T extends Element>(selector: string): T => {
    const element = root.querySelector<T>(selector);
    if (!element) throw new Error(`Sequencer: missing ${selector}`);
    return element;
  };

  const playKey = find<HTMLButtonElement>('[data-action="play"]');
  const bpmInput = find<HTMLInputElement>('[data-field="bpm"]');
  const message = find<HTMLElement>('[data-message]');
  const download = find<HTMLElement>('[data-download]');
  const menuKey = find<HTMLButtonElement>('[data-action="download"]');
  const menu = find<HTMLElement>('[role="menu"]');
  const menuItems = [...menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
  const sheet = find<HTMLElement>('[data-drum-sheet]');
  const cells = [...sheet.querySelectorAll<HTMLButtonElement>('button.step')];
  const light = stepLight(sheet);
  /** The drum machine sticker of the masthead, which plays along. */
  const sticker = document.querySelector('[data-drum-machine-sticker]');
  const stickerPlayer = sticker ? drumMachineStickerPlayer(sticker) : undefined;
  const machine = new DrumMachine();

  /** The key that unfolds the hand percussions, and their rows. */
  const percussionKey = sheet.querySelector<HTMLButtonElement>('[data-action="percussion"]');
  const percussionRows = [...sheet.querySelectorAll<HTMLElement>('[data-percussion]')];

  const state = initialState();
  let focused = 0;

  render();
  // A pattern that plays percussions shows them; otherwise they stay folded until asked for.
  showPercussions(playsPercussion(state.pattern));

  root.addEventListener('click', (event) => {
    const action = (event.target as Element).closest<HTMLElement>('[data-action]')?.dataset.action;
    switch (action) {
      case 'clear':
        for (const row of state.pattern.rows) row.steps = silentSteps();
        return changed();
      case 'play':
        return togglePlay();
      case 'download':
        // Opened with the keyboard, the focus goes to the first item. Clicked with the mouse, the key
        // lets go of the focus, as a cell of the grid does: on the key, Space would open and close
        // the menu, and in it download a file, instead of playing the pattern.
        if (menu.hidden) openMenu(event.detail === 0 ? 0 : undefined);
        else closeMenu(event.detail === 0);
        if (event.detail > 0) menuKey.blur();
        return;
      case 'download-text':
        // Chosen with the keyboard, the focus goes back to the key; with the mouse, it lets go, so
        // that Space plays the pattern again.
        closeMenu(event.detail === 0);
        return downloadText();
      case 'download-audio':
        closeMenu(event.detail === 0);
        return void downloadAudio();
      case 'copy':
        return copy();
      case 'percussion':
        return showPercussions(percussionKey?.getAttribute('aria-expanded') !== 'true');
    }
  });

  /** Unfolds or folds the percussions. Folded, the cell in the tab order goes back to the kit. */
  function showPercussions(show: boolean): void {
    if (!percussionKey) return;
    percussionKey.setAttribute('aria-expanded', String(show));
    for (const row of percussionRows) row.hidden = !show;
    if (!show && !rowsOnScreen().includes(Math.floor(focused / STEP_COUNT))) focus(focused % STEP_COUNT, false);
    markFoldedPercussions();
  }

  function percussionsShown(): boolean {
    return percussionKey?.getAttribute('aria-expanded') === 'true';
  }

  /** The indexes of the rows on screen: the kit, and the percussions when unfolded. */
  function rowsOnScreen(): number[] {
    return visibleRows(state.pattern, percussionsShown());
  }

  /** Folded percussions that still play put a dot on their key, so the loop holds no hidden sound. */
  function markFoldedPercussions(): void {
    if (!percussionKey) return;
    percussionKey.toggleAttribute('data-playing', !percussionsShown() && playsPercussion(state.pattern));
  }

  bpmInput.addEventListener('change', () => {
    state.bpm = bpmInput.value ? tempo(bpmInput.value) : state.bpm;
    machine.update(state.pattern, { bpm: state.bpm });
    changed();
  });

  // ---------- Grid ----------

  sheet.addEventListener('click', (event) => {
    const target = event.target as Element;
    const audition = target.closest<HTMLElement>('[data-audition]')?.dataset.audition;
    if (audition !== undefined) {
      if (isInstrumentCode(audition)) machine.trigger(audition);
      return;
    }

    const cell = target.closest<HTMLButtonElement>('button.step');
    if (!cell) return;
    const row = state.pattern.rows[Number(cell.dataset.row)];
    const step = Number(cell.dataset.step);
    row.steps[step] = cycleStep(row.steps[step]);
    const value = row.steps[step];
    if (!machine.playing && value !== 'rest') machine.trigger(row.instrument, value);
    focus(cells.indexOf(cell), false);
    // Clicked with the mouse: let go of the focus, so that Space plays the pattern again.
    if (event.detail > 0) cell.blur();
    changed();
  });

  // Arrows move through the grid; only the cell last reached is in the tab order.
  sheet.addEventListener('keydown', (event) => {
    const index = cells.indexOf(event.target as HTMLButtonElement);
    if (index === -1) return;
    const row = Math.floor(index / STEP_COUNT);
    const step = index % STEP_COUNT;
    // Up and down skip the folded percussions, and wrap around the rows on screen.
    const rows = rowsOnScreen();
    const at = Math.max(0, rows.indexOf(row));
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [row, (step + STEP_COUNT - 1) % STEP_COUNT],
      ArrowRight: [row, (step + 1) % STEP_COUNT],
      ArrowUp: [rows[(at + rows.length - 1) % rows.length], step],
      ArrowDown: [rows[(at + 1) % rows.length], step],
      Home: [row, 0],
      End: [row, STEP_COUNT - 1],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    focus(move[0] * STEP_COUNT + move[1], true);
  });

  function focus(index: number, moveFocus: boolean): void {
    cells[focused].tabIndex = -1;
    focused = index;
    cells[focused].tabIndex = 0;
    if (moveFocus) cells[focused].focus();
  }

  // ---------- Playback ----------

  function togglePlay(): void {
    if (machine.playing) {
      machine.stop();
      return;
    }
    playKey.dataset.state = 'playing';
    machine.play(state.pattern, { bpm: state.bpm }, (step) => {
      light(step);
      if (step === undefined) {
        delete playKey.dataset.state;
        return;
      }
      stickerPlayer?.(state.pattern, step, state.bpm);
    });
  }

  // Space plays and stops, as on the track page's transport.
  document.addEventListener('keydown', (event) => {
    if (!isPageSpace(event)) return;
    event.preventDefault();
    togglePlay();
  });

  // ---------- Download menu ----------

  /** Opens the menu of the formats, the focus on its item at `index` (-1: the last), if any. */
  function openMenu(index: number | undefined): void {
    menu.hidden = false;
    menuKey.setAttribute('aria-expanded', 'true');
    if (index !== undefined) menuItems.at(index)?.focus();
  }

  function closeMenu(focusKey: boolean): void {
    if (menu.hidden) return;
    menu.hidden = true;
    menuKey.setAttribute('aria-expanded', 'false');
    if (focusKey) menuKey.focus();
  }

  // Down and Up open the menu from its key, on the first item and on the last.
  menuKey.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    openMenu(event.key === 'ArrowDown' ? 0 : -1);
  });

  // Escape closes it, wherever the focus is: opened with the mouse, the menu doesn't hold it. The
  // focus goes back to the key only from the menu, so that Space plays again after the mouse.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.hidden) return;
    event.preventDefault();
    closeMenu(download.contains(document.activeElement));
  });

  // In the menu, the arrows move through the items; Tab closes it, and goes on from the key.
  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      closeMenu(true);
      return;
    }
    const index = menuItems.indexOf(event.target as HTMLButtonElement);
    const count = menuItems.length;
    const moves: Record<string, number> = {
      ArrowDown: (index + 1) % count,
      ArrowUp: (index + count - 1) % count,
      Home: 0,
      End: count - 1,
    };
    const move = moves[event.key];
    if (move === undefined) return;
    event.preventDefault();
    menuItems[move].focus();
  });

  // A click anywhere else closes it.
  document.addEventListener('click', (event) => {
    if (!download.contains(event.target as Node)) closeMenu(false);
  });

  // ---------- Export ----------

  function exported(): string {
    return serializeDrumPatterns([state.pattern]);
  }

  function downloadText(): void {
    saveFile(new Blob([exported()], { type: 'text/markdown' }), 'drums.md');
  }

  /** Whether a bar is being rendered: chosen again meanwhile, Audio does nothing. */
  let rendering = false;

  /** Renders one bar of the pattern, offline, and saves it as a WAV file named after its tempo. */
  async function downloadAudio(): Promise<void> {
    if (rendering) return;
    if (typeof OfflineAudioContext === 'undefined') {
      say("L'export audio est indisponible dans ce navigateur.", 'error');
      return;
    }
    const name = `drums-${state.bpm}bpm.wav`;
    rendering = true;
    say('Rendu de la boucle…');
    try {
      const samples = await renderLoop(state.pattern, state.bpm);
      saveFile(new Blob([encodeWav(samples, SAMPLE_RATE)], { type: 'audio/wav' }), name);
    } catch {
      say("L'export audio a échoué.", 'error');
    } finally {
      rendering = false;
    }
  }

  function saveFile(blob: Blob, name: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say(`Fichier ${name} téléchargé.`);
  }

  function copy(): void {
    // No clipboard API outside a secure origin (e.g. the dev server opened from another device).
    if (!navigator.clipboard) {
      say('La copie est indisponible ici : téléchargez le fichier.', 'error');
      return;
    }
    navigator.clipboard.writeText(exported()).then(
      () => say('Copié dans le presse-papiers.'),
      () => say('La copie a échoué : téléchargez le fichier.', 'error'),
    );
  }

  function say(text: string, tone?: 'error'): void {
    message.textContent = text;
    if (tone) message.dataset.tone = tone;
    else delete message.dataset.tone;
  }

  // ---------- State ----------

  function changed(): void {
    render();
    save(state);
  }

  function render(): void {
    bpmInput.value = String(state.bpm);
    markFoldedPercussions();

    state.pattern.rows.forEach((row, rowIndex) => {
      row.steps.forEach((step, stepIndex) => {
        const cell = cells[rowIndex * STEP_COUNT + stepIndex];
        cell.dataset.state = step;
        cell.setAttribute('aria-pressed', String(step !== 'rest'));
        const name = INSTRUMENTS[rowIndex].name;
        cell.setAttribute('aria-label', `${name}, pas ${stepIndex + 1}${step === 'accent' ? ', accent' : ''}`);
      });
    });
  }
}

function initialState(): State {
  const fromUrl = readUrl();
  if (fromUrl) {
    // Loaded once and saved at once: a reload then finds this pattern, and its edits, in the storage.
    history.replaceState(null, '', location.pathname + location.search);
    save(fromUrl);
    return fromUrl;
  }
  return readStorage() ?? { pattern: emptyPattern(), bpm: DEFAULT_BPM };
}

function readUrl(): State | undefined {
  const params = new URLSearchParams(location.hash.slice(1));
  const drums = params.get('drums');
  if (!drums) return undefined;
  try {
    return { pattern: firstPattern(drums), bpm: tempo(params.get('tempo')) };
  } catch {
    return undefined;
  }
}

function readStorage(): State | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as { drums: string; bpm: number } | null;
    if (!saved) return undefined;
    return { pattern: firstPattern(saved.drums), bpm: tempo(String(saved.bpm)) };
  } catch {
    return undefined;
  }
}

/** The first pattern of a `drums.md`, in the sequencer's shape. Throws if the text is invalid. */
function firstPattern(drums: string): DrumPattern {
  return withAllInstruments(parseDrumPatterns(drums)[0]);
}

function save({ pattern, bpm }: State): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ drums: serializeDrumPatterns([pattern]), bpm }));
  } catch {
    // Storage blocked or full: the session still works, it just won't be there next time.
  }
}

function tempo(value: string | null): number {
  const bpm = Math.round(Number(value));
  return Number.isFinite(bpm) && bpm > 0 ? Math.min(MAX_BPM, Math.max(MIN_BPM, bpm)) : DEFAULT_BPM;
}
