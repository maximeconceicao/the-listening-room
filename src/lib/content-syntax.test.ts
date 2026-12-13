import { describe, expect, it } from 'vitest';
import { ContentSyntaxError, fencedBlock } from './content-syntax';

class TestSyntaxError extends ContentSyntaxError {
  override name = 'TestSyntaxError';
}

describe('fencedBlock', () => {
  it('gives the trimmed lines of the block, blank ones included, with their number in the file', () => {
    const source = ['# Title', '', '```demo', '  one  ', '', 'two', '```', 'after'].join('\n');
    expect(fencedBlock(source, 'demo', TestSyntaxError)).toEqual([
      { text: 'one', number: 4 },
      { text: '', number: 5 },
      { text: 'two', number: 6 },
    ]);
  });

  it('reads Windows line endings and spaces around the fences', () => {
    expect(fencedBlock(' ```demo \r\none\r\n ``` \r\n', 'demo', TestSyntaxError)).toEqual([{ text: 'one', number: 2 }]);
  });

  it('reads the first block of that name only', () => {
    const source = ['```other', 'no', '```', '```demo', 'yes', '```', '```demo', 'later', '```'].join('\n');
    expect(fencedBlock(source, 'demo', TestSyntaxError)).toEqual([{ text: 'yes', number: 5 }]);
  });

  it.each([
    ['no block', 'just text', /no ```demo block found/],
    ['a block of another name', '```other\none\n```', /no ```demo block found/],
    ['an unclosed block', '```demo\none', /the ```demo block is not closed/],
  ])('rejects %s with the given error', (_case, source, message) => {
    expect(() => fencedBlock(source, 'demo', TestSyntaxError)).toThrow(TestSyntaxError);
    expect(() => fencedBlock(source, 'demo', TestSyntaxError)).toThrow(message);
  });
});

describe('ContentSyntaxError', () => {
  it('prefixes the message with the line number when there is one', () => {
    expect(new TestSyntaxError('oops', 3).message).toBe('line 3: oops');
    expect(new TestSyntaxError('oops').message).toBe('oops');
    expect(new TestSyntaxError('oops').name).toBe('TestSyntaxError');
  });
});
