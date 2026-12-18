/**
 * The tab editor page (src/pages/tab-editor.astro): write a transcription a note at a time, with
 * the keyboard or the pad of a touch screen, and export it as the `.txt` of a track's `tabs/`.
 *
 * The tab comes, in that order, from the URL (`#tab=…&file=…`, set by the "Modifier" key of a
 * transcription on a track's page), from this browser's storage (the last session), or starts
 * empty. Every change is saved to the storage and can be undone.
 */
import {
  BARLINE,
  clearSymbol,
  deleteColumn,
  EMPTY,
  emptyTab,
  extendTo,
  insertColumn,
  isBarline,
  isNoteSymbol,
  parseTab,
  serializeTab,
  tabWidth,
  writeSymbol,
  type Tab,
} from '../lib/tab';
import { guitarPlayer } from './guitar-sticker';

const STORAGE_KEY = 'the-listening-room:tab-editor';
/** The name of the exported file, unless the tab was opened from a track's transcription. */
const DEFAULT_FILE = 'releve.txt';
const FILE_NAME = /^[\w.-]+\.txt$/;
/** Edits kept to undo. */
const UNDO_LIMIT = 200;

interface State {
  tab: Tab;
  /** The name of the exported file. */
  file: string;
}

interface Cursor {
  string: number;
  column: number;
}

const root = document.querySelector<HTMLElement>('[data-tab-editor]');
if (root) setUp(root);

function setUp(root: HTMLElement): void {
  const find = <T extends Element>(selector: string): T => {
    const element = root.querySelector<T>(selector);
    if (!element) throw new Error(`Tab editor: missing ${selector}`);
    return element;
  };

  const message = find<HTMLElement>('[data-message]');
  const undoKey = find<HTMLButtonElement>('[data-command="undo"]');
  const names = find<HTMLElement>('[data-names]');
  const strings = find<HTMLElement>('[data-strings]');
  const lines = find<HTMLElement>('[data-lines]');
  const cursorMark = find<HTMLElement>('.cursor');
  const position = find<HTMLElement>('[data-position]');
  /** The guitar sticker of the masthead, whose strings ring as notes are written. */
  const sticker = document.querySelector('[data-guitar]');
  const ring = sticker ? guitarPlayer(sticker) : undefined;

  const initial = initialState();
  let { tab, file } = initial.state;
  let cursor: Cursor = { string: 0, column: 0 };
  const undos: (State & { cursor: Cursor })[] = [];

  // Opened from a track over another tab in progress: that one stays a press of Annuler away.
  if (initial.replaced) {
    undos.push({ ...initial.replaced, cursor });
    say('Relevé ouvert. Annuler rétablit celui en cours.');
  }
  render();
  if (initial.error) say(initial.error, 'error');

  // ---------- Commands ----------

  /** What a key of the keyboard or of the pad does. */
  function run(command: string): void {
    if (command.startsWith('write:')) return write(command.slice('write:'.length));
    switch (command) {
      case 'left':
        return moveTo({ ...cursor, column: Math.max(0, cursor.column - 1) });
      case 'right':
        return forward();
      case 'up':
        return moveTo({ ...cursor, string: Math.max(0, cursor.string - 1) });
      case 'down':
        return moveTo({ ...cursor, string: Math.min(tab.names.length - 1, cursor.string + 1) });
      case 'home':
        return moveTo({ ...cursor, column: 0 });
      case 'end':
        return moveTo({ ...cursor, column: tabWidth(tab) - 1 });
      case 'backspace':
        if (cursor.column === 0) return;
        return edit(clearSymbol(tab, cursor.string, cursor.column - 1), { ...cursor, column: cursor.column - 1 });
      case 'delete':
        return edit(clearSymbol(tab, cursor.string, cursor.column), cursor);
      case 'bar': {
        // On a barline already: step over it rather than double it.
        const next = isBarline(tab, cursor.column) ? tab : insertColumn(tab, cursor.column, BARLINE);
        return edit(next, { ...cursor, column: cursor.column + 1 });
      }
      case 'insert':
        return edit(insertColumn(tab, cursor.column), cursor);
      case 'remove': {
        const next = deleteColumn(tab, cursor.column);
        return edit(next, { ...cursor, column: Math.min(cursor.column, tabWidth(next) - 1) });
      }
      case 'undo':
        return undo();
      case 'clear':
        edit(emptyTab(tab.names), { string: 0, column: 0 });
        return say('Relevé effacé. Annuler le rétablit.');
      case 'download':
        return download();
      case 'copy':
        return copy();
    }
  }

  /** Writes a symbol under the cursor, then moves to the next column. */
  function write(symbol: string): void {
    const { string, column } = cursor;
    const next = symbol === EMPTY ? clearSymbol(tab, string, column) : writeSymbol(tab, string, column, symbol);
    edit(extendTo(next, column + 1), { string, column: column + 1 });
    if (symbol === EMPTY) return;
    ring?.(string, tab.names.length);
    // Heard after the move, the position alone would name the next column: say what was written.
    position.textContent = `${symbol} écrit, corde ${tab.names[string]}, colonne ${column + 1}`;
  }

  /** The next column, the tab growing by a bar past its end. */
  function forward(): void {
    edit(extendTo(tab, cursor.column + 1), { ...cursor, column: cursor.column + 1 });
  }

  function edit(next: Tab, nextCursor: Cursor): void {
    if (next !== tab) {
      undos.push({ tab, file, cursor });
      if (undos.length > UNDO_LIMIT) undos.shift();
      tab = next;
      save({ tab, file });
    }
    moveTo(nextCursor);
  }

  function undo(): void {
    const previous = undos.pop();
    if (!previous) return;
    tab = previous.tab;
    file = previous.file;
    save({ tab, file });
    // The last undo disables its key: the focus goes back to the sheet rather than to the page.
    if (undos.length === 0 && document.activeElement === undoKey) strings.focus();
    moveTo(previous.cursor);
  }

  function moveTo(next: Cursor): void {
    cursor = next;
    render();
    cursorMark.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  // ---------- Keyboard, pad, pointer ----------

  const KEYS: Record<string, string> = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ' ': 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    Home: 'home',
    End: 'end',
    Backspace: 'backspace',
    Delete: 'delete',
    '|': 'bar',
    '+': 'insert',
  };

  strings.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'z' && !event.shiftKey) {
      event.preventDefault();
      return undo();
    }
    // Other shortcuts (copy, paste, the browser's own) go through. Option alone stays: on a French
    // Mac keyboard it types `|`, `~` and `\`; Ctrl with Alt is AltGr, which types them on Windows.
    if (event.metaKey || (event.ctrlKey && !event.altKey)) return;

    const command =
      event.key === 'Backspace' && event.shiftKey
        ? 'remove'
        : (KEYS[event.key] ?? (isNoteSymbol(event.key) || event.key === EMPTY ? `write:${event.key}` : undefined));
    if (!command) return;
    event.preventDefault();
    run(command);
  });

  root.addEventListener('click', (event) => {
    const command = (event.target as Element).closest<HTMLElement>('[data-command]')?.dataset.command;
    if (command) run(command);
  });

  // A tap or a click on the sheet puts the cursor on the string and column under it. A click, not
  // a press: a finger scrolling the sheet sideways leaves the cursor where it was.
  strings.addEventListener('click', (event) => {
    const box = lines.getBoundingClientRect();
    if (box.width === 0) return;
    const column = Math.floor(((event.clientX - box.left) / box.width) * tabWidth(tab));
    const string = Math.floor(((event.clientY - box.top) / box.height) * tab.names.length);
    moveTo({
      string: Math.min(tab.names.length - 1, Math.max(0, string)),
      column: Math.min(tabWidth(tab) - 1, Math.max(0, column)),
    });
  });

  // Pasting a tab, an export of Guitar Pro for instance, replaces the sheet; Annuler brings it back.
  strings.addEventListener('paste', (event) => {
    const text = event.clipboardData?.getData('text/plain');
    if (!text) return;
    event.preventDefault();
    try {
      edit(parseTab(text), { string: 0, column: 0 });
      say('Tablature collée.');
    } catch (error) {
      say(`Ce texte n'est pas une tablature (${reason(error)}).`, 'error');
    }
  });

  // Copying from the sheet copies the whole tab, as the Copy key does.
  strings.addEventListener('copy', (event) => {
    if (!event.clipboardData) return;
    event.preventDefault();
    event.clipboardData.setData('text/plain', serializeTab(tab));
    say('Copié dans le presse-papiers.');
  });

  // ---------- Export ----------

  function download(): void {
    const url = URL.createObjectURL(new Blob([serializeTab(tab)], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = file;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say(`Fichier ${file} téléchargé.`);
  }

  function copy(): void {
    // No clipboard API outside a secure origin (e.g. the dev server opened from another device).
    if (!navigator.clipboard) {
      say('La copie est indisponible ici : téléchargez le fichier.', 'error');
      return;
    }
    navigator.clipboard.writeText(serializeTab(tab)).then(
      () => say('Copié dans le presse-papiers.'),
      () => say('La copie a échoué : téléchargez le fichier.', 'error'),
    );
  }

  function say(text: string, tone?: 'error'): void {
    message.textContent = text;
    if (tone) message.dataset.tone = tone;
    else delete message.dataset.tone;
  }

  // ---------- Rendering ----------

  function render(): void {
    const nameWidth = Math.max(...tab.names.map((name) => name.length));
    names.textContent = tab.names.map((name) => `${name.padEnd(nameWidth)}${BARLINE}`).join('\n');
    lines.textContent = tab.rows.join('\n');

    strings.style.setProperty('--column', String(cursor.column));
    strings.style.setProperty('--string', String(cursor.string));
    undoKey.disabled = undos.length === 0;

    const symbol = tab.rows[cursor.string][cursor.column];
    const what = symbol === BARLINE ? 'barre de mesure' : symbol === EMPTY ? 'vide' : symbol;
    position.textContent = `Corde ${tab.names[cursor.string]}, colonne ${cursor.column + 1} : ${what}`;
  }
}

// ---------- State ----------

/**
 * The tab to start with, and when it comes from the URL, the one in progress it replaces in the
 * storage, if any and different, so that it can be brought back.
 */
function initialState(): { state: State; replaced?: State; error?: string } {
  const params = new URLSearchParams(location.hash.slice(1));
  const text = params.get('tab');
  const stored = readStorage();
  if (text === null) return { state: stored ?? fresh() };

  // Loaded once and saved at once: a reload then finds this tab, and its edits, in the storage.
  history.replaceState(null, '', location.pathname + location.search);
  try {
    const state = { tab: parseTab(text), file: fileName(params.get('file')) };
    save(state);
    const replaced = stored && serializeTab(stored.tab) !== serializeTab(state.tab) ? stored : undefined;
    return { state, replaced };
  } catch (error) {
    return {
      state: stored ?? fresh(),
      error: `Ce lien ne contient pas une tablature lisible (${reason(error)}).`,
    };
  }
}

function reason(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function fresh(): State {
  return { tab: emptyTab(), file: DEFAULT_FILE };
}

function readStorage(): State | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as { tab: string; file: string } | null;
    if (!saved) return undefined;
    return { tab: parseTab(saved.tab), file: fileName(saved.file) };
  } catch {
    return undefined;
  }
}

function save({ tab, file }: State): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ tab: serializeTab(tab), file }));
  } catch {
    // Storage blocked or full: the session still works, it just won't be there next time.
  }
}

/** A plain `.txt` file name, or the default one. */
function fileName(value: string | null): string {
  return value && FILE_NAME.test(value) ? value : DEFAULT_FILE;
}
