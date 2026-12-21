import { describe, expect, it } from 'vitest';
import { autoplayEmbedUrl } from './youtube';

describe('autoplayEmbedUrl', () => {
  it('plays the video at once, on the privacy-enhanced domain', () => {
    expect(autoplayEmbedUrl('dH3GSrCmzC8')).toBe('https://www.youtube-nocookie.com/embed/dH3GSrCmzC8?autoplay=1&rel=0');
  });

  it('starts at the given second', () => {
    expect(autoplayEmbedUrl('dH3GSrCmzC8', 75)).toBe(
      'https://www.youtube-nocookie.com/embed/dH3GSrCmzC8?autoplay=1&rel=0&start=75',
    );
  });

  it('ignores a start at zero', () => {
    expect(autoplayEmbedUrl('dH3GSrCmzC8', 0)).not.toContain('start');
  });
});
