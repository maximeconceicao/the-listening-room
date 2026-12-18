import { describe, expect, it } from 'vitest';
import { encodeWav } from './wav';

const ascii = (view: DataView, offset: number, length: number) =>
  String.fromCharCode(...Array.from({ length }, (_, index) => view.getUint8(offset + index)));

describe('encodeWav', () => {
  it('writes the header of a mono 16-bit PCM file', () => {
    const view = new DataView(encodeWav(new Float32Array(3), 44100));

    expect(view.byteLength).toBe(44 + 3 * 2);
    expect(ascii(view, 0, 4)).toBe('RIFF');
    expect(view.getUint32(4, true)).toBe(36 + 3 * 2);
    expect(ascii(view, 8, 4)).toBe('WAVE');
    expect(ascii(view, 12, 4)).toBe('fmt ');
    expect(view.getUint32(16, true)).toBe(16);
    expect(view.getUint16(20, true)).toBe(1); // PCM
    expect(view.getUint16(22, true)).toBe(1); // mono
    expect(view.getUint32(24, true)).toBe(44100);
    expect(view.getUint32(28, true)).toBe(88200);
    expect(view.getUint16(32, true)).toBe(2);
    expect(view.getUint16(34, true)).toBe(16);
    expect(ascii(view, 36, 4)).toBe('data');
    expect(view.getUint32(40, true)).toBe(3 * 2);
  });

  it('writes each sample as a 16-bit integer, clipping those out of range', () => {
    const view = new DataView(encodeWav(Float32Array.of(0, 1, -1, 0.5, 1.5, -2), 44100));
    const samples = Array.from({ length: 6 }, (_, index) => view.getInt16(44 + index * 2, true));

    expect(samples).toEqual([0, 32767, -32768, 16384, 32767, -32768]);
  });
});
