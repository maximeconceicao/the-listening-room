/**
 * What the parsers of a track's files (`chords.md`, `drums.md`, `structure.md`) share: the error
 * they throw, the fenced block they read, and the `[Label]` lines that start a section of the grid
 * or a drum pattern.
 */

/** A mistake in a content file, its message prefixed with the line number when it points at one. */
export class ContentSyntaxError extends Error {
  constructor(message: string, line?: number) {
    super(line ? `line ${line}: ${message}` : message);
  }
}

export interface BlockLine {
  /** The line, trimmed. */
  text: string;
  /** Its number in the file, from 1. */
  number: number;
}

/**
 * The lines inside the first ```<name> fenced block of `source`, blank ones included. Throws an
 * `error` if the file has no such block or the block is not closed.
 */
export function fencedBlock(
  source: string,
  name: string,
  error: new (message: string, line?: number) => ContentSyntaxError,
): BlockLine[] {
  const lines = source.split(/\r?\n/).map((line) => line.trim());
  const start = lines.indexOf(`\`\`\`${name}`);
  if (start === -1) throw new error(`no \`\`\`${name} block found`);
  const end = lines.indexOf('```', start + 1);
  if (end === -1) throw new error(`the \`\`\`${name} block is not closed`);
  return lines.slice(start + 1, end).map((text, index) => ({ text, number: start + index + 2 }));
}

/** `[Label]`: starts a section of the grid or a drum pattern. */
export const LABEL_LINE = /^\[([^\]]*)\]$/;

/** Labels are single words: `form:` lists sections separated by spaces. */
export const LABEL = /^\S+$/;
