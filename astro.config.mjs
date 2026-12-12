// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://maximeconceicao.github.io',
  base: '/the-listening-room',
  trailingSlash: 'always',
  fonts: [
    {
      // Rounded and chunky, like the stickers: headings, labels, tags and keys.
      provider: fontProviders.fontsource(),
      name: 'Fredoka',
      cssVariable: '--font-display',
      weights: ['400 700'],
      styles: ['normal'],
      fallbacks: ['ui-rounded', 'Arial Rounded MT Bold', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Archivo',
      cssVariable: '--font-sans',
      weights: ['400 800'],
      styles: ['normal', 'italic'],
      fallbacks: ['Helvetica Neue', 'Arial', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-mono',
      weights: [400, 500, 600],
      styles: ['normal'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
});
