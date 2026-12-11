import { describe, expect, it } from 'vitest';
import { vinylTransitionName } from './view-transition';

/** A CSS identifier that starts with a letter and holds only ASCII word characters and hyphens. */
const CSS_IDENT = /^[a-z][\w-]*$/i;

describe('vinylTransitionName', () => {
  it('prefixes the track id', () => {
    expect(vinylTransitionName('cannonball-adderley--autumn-leaves')).toBe(
      'vinyl-cannonball-adderley--autumn-leaves',
    );
  });

  it.each(['2pac--changes', 'sigur-rós--hoppípolla', 'st.-germain--rose-rouge', 'a b'])(
    'gives a valid CSS identifier for "%s"',
    (id) => {
      expect(vinylTransitionName(id)).toMatch(CSS_IDENT);
    },
  );

  it('gives different names for different tracks', () => {
    expect(vinylTransitionName('bill-evans--waltz-for-debby')).not.toBe(
      vinylTransitionName('bill-evans--peace-piece'),
    );
  });

  it('encodes the characters it replaces', () => {
    expect(vinylTransitionName('st.-germain')).toBe('vinyl-st_2e_-germain');
  });

  // A shared name on one page would make the browser skip the whole transition.
  it.each([
    ['a.b', 'a_b'],
    ['a.b', 'a_2e_b'],
    ['sigur-rós', 'sigur-rús'],
    ['a b', 'a.b'],
  ])('gives different names to "%s" and "%s"', (first, second) => {
    expect(vinylTransitionName(first)).not.toBe(vinylTransitionName(second));
  });
});
