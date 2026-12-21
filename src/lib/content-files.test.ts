import { describe, expect, it } from 'vitest';
import { entryFilePath, hasNotes, loadDrumFile } from './content-files';

const entry = { id: 'reggae-one-drop', filePath: 'src/content/rhythms/caraibes/reggae-one-drop/index.md' };

describe('entryFilePath', () => {
  it('gives the path of a file beside the index.md, as glob keys write it', () => {
    expect(entryFilePath(entry, 'drums.md')).toBe('/src/content/rhythms/caraibes/reggae-one-drop/drums.md');
    expect(entryFilePath(entry, './tabs/theme.txt')).toBe('/src/content/rhythms/caraibes/reggae-one-drop/tabs/theme.txt');
  });

  it('fails on an entry without a source file', () => {
    expect(() => entryFilePath({ id: 'nowhere' }, 'drums.md')).toThrow(/"nowhere" has no source file/);
  });
});

describe('loadDrumFile', () => {
  const file = '/src/content/rhythms/caraibes/reggae-one-drop/drums.md';

  it('parses the drums.md found among the files', () => {
    const source = ['```drums', '[Base]', 'BD | .... | .... | x... | .... |', '```'].join('\n');
    expect(loadDrumFile({ [file]: source }, file)?.map((pattern) => pattern.label)).toEqual(['Base']);
  });

  it('gives undefined when there is no such file', () => {
    expect(loadDrumFile({}, file)).toBeUndefined();
  });

  it('names the file when it is malformed', () => {
    const source = ['```drums', '[Base]', 'BD | x |', '```'].join('\n');
    expect(() => loadDrumFile({ [file]: source }, file)).toThrow(`Invalid drum patterns in ${file}`);
  });
});

describe('hasNotes', () => {
  it('is true when the body has text', () => {
    expect(hasNotes({ ...entry, body: '\nUne note.\n' })).toBe(true);
  });

  it('is false for an empty or blank body', () => {
    expect(hasNotes(entry)).toBe(false);
    expect(hasNotes({ ...entry, body: '  \n' })).toBe(false);
  });
});
