import { describe, expect, it } from 'vitest';
import { compareNewestFirst } from './order';

const track = (id: string, added: string) => ({ id, data: { added: new Date(added) } });

describe('compareNewestFirst', () => {
  it('puts the most recently added track first', () => {
    const tracks = [track('old', '2026-01-01'), track('new', '2026-03-01'), track('mid', '2026-02-01')];
    expect(tracks.sort(compareNewestFirst).map((t) => t.id)).toEqual(['new', 'mid', 'old']);
  });

  it('orders tracks added the same day by id, whatever their input order', () => {
    const sameDay = () => [track('b-track', '2026-12-10'), track('a-track', '2026-12-10'), track('c-track', '2026-12-10')];
    const expected = ['a-track', 'b-track', 'c-track'];
    expect(sameDay().sort(compareNewestFirst).map((t) => t.id)).toEqual(expected);
    expect(sameDay().reverse().sort(compareNewestFirst).map((t) => t.id)).toEqual(expected);
  });

  it('compares same-day ids by code point, independently of the locale', () => {
    const tracks = [track('évasion', '2026-12-10'), track('zeta', '2026-12-10'), track('Zeta', '2026-12-10')];
    expect(tracks.sort(compareNewestFirst).map((t) => t.id)).toEqual(['Zeta', 'zeta', 'évasion']);
  });

  it('sorts by date first, then same-day tracks by id', () => {
    const tracks = [track('b', '2026-12-10'), track('z', '2026-12-01'), track('a', '2026-12-10')];
    expect(tracks.sort(compareNewestFirst).map((t) => t.id)).toEqual(['a', 'b', 'z']);
  });
});
