/**
 * A WAV file of mono audio, as 16-bit PCM: the format every player, DAW and sampler opens. The
 * sequencer uses it to export a pattern as a loop (src/scripts/render-pattern.ts).
 */

/** The RIFF header and the format chunk, before the samples. */
const HEADER_SIZE = 44;
const BYTES_PER_SAMPLE = 2;

/** Encodes `samples`, between -1 and 1, as a mono WAV file. Samples out of range are clipped. */
export function encodeWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const dataSize = samples.length * BYTES_PER_SAMPLE;
  const buffer = new ArrayBuffer(HEADER_SIZE + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, HEADER_SIZE - 8 + dataSize, true);
  writeAscii(view, 8, 'WAVE');

  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Size of the format chunk.
  view.setUint16(20, 1, true); // PCM.
  view.setUint16(22, 1, true); // One channel.
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * BYTES_PER_SAMPLE, true); // Bytes per second.
  view.setUint16(32, BYTES_PER_SAMPLE, true); // Bytes per frame.
  view.setUint16(34, BYTES_PER_SAMPLE * 8, true); // Bits per sample.

  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);
  samples.forEach((sample, index) => {
    const clipped = Math.max(-1, Math.min(1, sample));
    // The negative side has one step more than the positive one: -32768 to 32767.
    const value = Math.round(clipped < 0 ? clipped * 0x8000 : clipped * 0x7fff);
    view.setInt16(HEADER_SIZE + index * BYTES_PER_SAMPLE, value, true);
  });

  return buffer;
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let index = 0; index < text.length; index++) view.setUint8(offset + index, text.charCodeAt(index));
}
