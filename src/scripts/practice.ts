/**
 * Practicing passages with the page's YouTube player (see YouTubePlayer.astro).
 *
 * Each passage key (`[data-passage]`, Transcriptions.astro) plays its passage and pauses it when
 * pressed again. The transport (`[data-transport]`, Transport.astro) appears with the first
 * passage played and controls the current one: previous and next, back to its start, play and
 * pause (also the Space bar), loop, speed. A passage pauses at its end, or starts over when
 * looping; moving the video elsewhere through the YouTube controls lets it go.
 *
 * Until the YouTube API is ready, or if it fails to load, the passage keys stay links that open
 * the passage on YouTube; `data-player="ready"` on the root swaps them for buttons.
 */
import {
  formatSpeed,
  isJump,
  isOutside,
  nextSpeed,
  progress,
  resumeFrom,
  tickAction,
  type Passage,
} from '../lib/passage';
import { formatTimecode } from '../lib/timecode';

/** The subset of the YouTube IFrame API used here. */
interface YouTubePlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getPlaybackRate(): number;
  setPlaybackRate(rate: number): void;
}

interface YouTubePlayerOptions {
  events: {
    onReady: () => void;
    onStateChange: (event: { data: number }) => void;
    onPlaybackRateChange: (event: { data: number }) => void;
  };
}

interface YouTubeNamespace {
  Player: new (element: HTMLIFrameElement, options: YouTubePlayerOptions) => YouTubePlayer;
}

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** Player states (`YT.PlayerState`) used here. */
const ENDED = 0;
const PLAYING = 1;
const BUFFERING = 3;

/** How often the position is checked while playing, in ms: the overshoot past a passage's end. */
const TICK_MS = 100;

/** How long a seek may take to show in `getCurrentTime`, in ms, before ticks trust it anyway. */
const SEEK_TIMEOUT_MS = 2000;

interface PassageEntry extends Passage {
  title: string;
  /** Start and end as written on the key. */
  range: string;
  article: HTMLElement | null;
  key: HTMLButtonElement;
  verb: HTMLElement | null;
}

const iframe = document.querySelector<HTMLIFrameElement>('#youtube-player');
const transport = document.querySelector<HTMLElement>('[data-transport]');
const passages = [...document.querySelectorAll<HTMLElement>('[data-passage]')].flatMap((root) => {
  const key = root.querySelector<HTMLButtonElement>('[data-action="toggle"]');
  if (!key) return [];
  const start = Number(root.dataset.start);
  const end = root.dataset.end ? Number(root.dataset.end) : undefined;
  const entry: PassageEntry = {
    start,
    end,
    title: root.dataset.title ?? '',
    range: end === undefined ? `à partir de ${formatTimecode(start)}` : `${formatTimecode(start)} → ${formatTimecode(end)}`,
    article: root.closest('article'),
    key,
    verb: key.querySelector('[data-verb]'),
  };
  return [entry];
});

if (iframe && transport && passages.length > 0) {
  setUp(iframe, transport, passages);
}

function setUp(iframe: HTMLIFrameElement, transport: HTMLElement, passages: PassageEntry[]) {
  const find = <T extends HTMLElement>(selector: string) => transport.querySelector<T>(selector);
  const ui = {
    title: find('[data-now-title]'),
    current: find('[data-current]'),
    range: find('[data-range]'),
    progress: find('[data-progress]'),
    progressTrack: find('.progress'),
    toggle: find<HTMLButtonElement>('[data-action="toggle"]'),
    restart: find<HTMLButtonElement>('[data-action="restart"]'),
    close: find<HTMLButtonElement>('[data-action="close"]'),
    previous: find<HTMLButtonElement>('[data-action="previous"]'),
    next: find<HTMLButtonElement>('[data-action="next"]'),
    loop: find<HTMLButtonElement>('[data-action="loop"]'),
    speed: find<HTMLButtonElement>('[data-action="speed"]'),
    speedLabel: find('[data-speed]'),
    status: document.querySelector<HTMLElement>('[data-transport-status]'),
  };

  let player: YouTubePlayer | undefined;
  let active: PassageEntry | undefined;
  let playing = false;
  /** The video has played to its very end: playing again would restart it from 0:00. */
  let ended = false;
  let loop = false;
  let rate = 1;
  let ticker: number | undefined;
  /** The position at the previous tick, to tell a jump through the YouTube controls from playing on. */
  let last: { time: number; at: number } | undefined;
  /** A seek not yet visible in `getCurrentTime`: ticks wait for it instead of reading the old position. */
  let pendingSeek: { to: number; until: number } | undefined;

  window.onYouTubeIframeAPIReady = () => {
    if (!window.YT) return;
    const instance = new window.YT.Player(iframe, {
      events: {
        onReady: () => {
          player = instance;
          rate = instance.getPlaybackRate();
          renderSpeed();
          document.documentElement.dataset.player = 'ready';
        },
        onStateChange: ({ data }) => {
          playing = data === PLAYING || data === BUFFERING;
          ended = data === ENDED;
          // Played from the YouTube controls after moving the video out of the passage: let go.
          if (data === PLAYING && active && !pendingSeek && isOutside(instance.getCurrentTime(), active)) {
            activate(undefined);
          }
          if (playing) startTicking();
          else stopTicking();
          render();
        },
        onPlaybackRateChange: ({ data }) => {
          rate = data;
          renderSpeed();
        },
      },
    });
  };

  const api = document.createElement('script');
  api.src = 'https://www.youtube.com/iframe_api';
  api.async = true;
  document.head.append(api);

  // ---------- Actions ----------

  function seek(seconds: number) {
    player?.seekTo(seconds, true);
    pendingSeek = { to: seconds, until: performance.now() + SEEK_TIMEOUT_MS };
    renderPosition(seconds);
  }

  /** Plays a passage: from its start when it is new or finished, else where it was paused. */
  function play(entry: PassageEntry) {
    if (!player) return;
    if (entry !== active || ended) {
      activate(entry);
      seek(entry.start);
    } else {
      const from = resumeFrom(player.getCurrentTime(), entry);
      if (from !== undefined) seek(from);
    }
    player.playVideo();
  }

  function toggle(entry: PassageEntry | undefined = active) {
    if (!entry || !player) return;
    if (entry === active && playing) player.pauseVideo();
    else play(entry);
  }

  function restart() {
    if (!active || !player) return;
    seek(active.start);
    player.playVideo();
  }

  /** Plays the passage before or after the current one, and brings its tab into view. */
  function step(offset: -1 | 1) {
    if (!active) return;
    const entry = passages[passages.indexOf(active) + offset];
    if (!entry) return;
    play(entry);
    reveal(entry);
  }

  function close() {
    player?.pauseVideo();
    activate(undefined);
  }

  function activate(entry: PassageEntry | undefined) {
    // The focus would vanish with the transport: it goes back to the passage's key.
    if (!entry && active && transport.contains(document.activeElement)) {
      active.key.focus({ preventScroll: true });
    }
    const changed = entry !== active;
    active = entry;
    last = undefined;
    transport.hidden = entry === undefined;
    if (entry) {
      if (ui.title) ui.title.textContent = entry.title;
      if (ui.range) ui.range.textContent = entry.range;
      ui.progressTrack?.toggleAttribute('data-open', entry.end === undefined);
      const index = passages.indexOf(entry);
      setDisabled(ui.previous, index === 0);
      setDisabled(ui.next, index === passages.length - 1);
      // A passage without an end plays on to the end of the video: nothing to loop.
      setDisabled(ui.loop, entry.end === undefined);
      renderPosition(entry.start);
    }
    if (changed && ui.status) ui.status.textContent = entry ? `Passage : ${entry.title}` : 'Lecteur fermé';
    reserveSpace();
    render();
  }

  /** Disables a key; the focus it held moves to the play key instead of getting lost. */
  function setDisabled(button: HTMLButtonElement | null, disabled: boolean) {
    if (!button) return;
    if (disabled && document.activeElement === button) ui.toggle?.focus();
    button.disabled = disabled;
  }

  /** Room under the page for the transport and its offset (safe area included), so it never hides the notes. */
  function reserveSpace() {
    const offset = parseFloat(getComputedStyle(transport).bottom) || 0;
    const space = transport.hidden ? 0 : transport.offsetHeight + offset + 8;
    document.documentElement.style.setProperty('--transport-space', `${space}px`);
  }

  new ResizeObserver(reserveSpace).observe(transport);

  // ---------- Following the video ----------

  function startTicking() {
    if (ticker === undefined) ticker = window.setInterval(tick, TICK_MS);
  }

  function stopTicking() {
    window.clearInterval(ticker);
    ticker = undefined;
    tick();
  }

  function tick() {
    if (!player || !active) return;
    const now = performance.now();
    const time = player.getCurrentTime();
    if (pendingSeek) {
      const arrived = Math.abs(time - pendingSeek.to) < 1.5;
      if (!arrived && now < pendingSeek.until) return;
      // Landed, or too slow to wait for: either way, the position from here on is the baseline.
      pendingSeek = undefined;
      last = undefined;
    }
    const jumped = last !== undefined && isJump(last.time, time, (now - last.at) / 1000, rate);
    last = { time, at: now };

    switch (tickAction(time, active, loop, jumped)) {
      case 'loop':
        seek(active.start);
        return;
      case 'stop':
        if (playing) player.pauseVideo();
        break;
      case 'leave':
        activate(undefined);
        return;
      case 'continue':
        break;
    }
    renderPosition(time);
  }

  // ---------- Rendering ----------

  function render() {
    for (const entry of passages) {
      const state = entry !== active ? 'idle' : playing ? 'playing' : 'paused';
      entry.key.dataset.state = state;
      if (entry.verb) entry.verb.textContent = state === 'playing' ? 'Mettre en pause, ' : 'Écouter, ';
    }
    if (ui.toggle) {
      ui.toggle.dataset.state = playing ? 'playing' : 'paused';
      ui.toggle.setAttribute('aria-label', playing ? 'Pause' : 'Lecture');
    }
    ui.loop?.setAttribute('aria-pressed', String(loop));
  }

  function renderPosition(time: number) {
    if (!active) return;
    if (ui.current) ui.current.textContent = formatTimecode(time);
    if (ui.progress) ui.progress.style.transform = `scaleX(${progress(time, active) ?? 0})`;
  }

  function renderSpeed() {
    if (ui.speedLabel) ui.speedLabel.textContent = formatSpeed(rate);
    ui.speed?.toggleAttribute('data-on', rate !== 1);
  }

  /** Scrolls a passage's tab into view, unless its heading is already on screen. */
  function reveal(entry: PassageEntry) {
    const heading = entry.article?.querySelector('h3');
    if (!heading || !entry.article) return;
    const { top, bottom } = heading.getBoundingClientRect();
    if (top >= 0 && bottom <= window.innerHeight - transport.offsetHeight) return;
    const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    entry.article.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' });
  }

  // ---------- Controls ----------

  for (const entry of passages) {
    entry.key.addEventListener('click', () => toggle(entry));
  }

  ui.toggle?.addEventListener('click', () => toggle());
  ui.restart?.addEventListener('click', restart);
  ui.previous?.addEventListener('click', () => step(-1));
  ui.next?.addEventListener('click', () => step(1));
  ui.close?.addEventListener('click', close);
  ui.loop?.addEventListener('click', () => {
    loop = !loop;
    render();
  });
  ui.speed?.addEventListener('click', () => {
    player?.setPlaybackRate(nextSpeed(rate));
  });

  // Space plays and pauses the current passage, unless something focusable has the focus
  // (a control, a field, a tab, which Space scrolls).
  document.addEventListener('keydown', (event) => {
    if (event.key !== ' ' || event.repeat || !active || !player) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('a, button, input, select, textarea, summary, iframe, [tabindex], [contenteditable]')) return;
    event.preventDefault();
    toggle();
  });
}
