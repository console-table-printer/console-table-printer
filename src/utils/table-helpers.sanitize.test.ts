import { sanitizeText, evaluateCellText } from './table-helpers';

describe('sanitizeText', () => {
  it('strips ESC, BEL and C1 controls but keeps newlines', () => {
    expect(sanitizeText('a\x1b[2K\x1b[1A\x9bb')).toBe('a[2K[1Ab');
    expect(sanitizeText('x\x07y\x08z')).toBe('xyz');
    expect(sanitizeText('a\r\nb\rc\nd')).toBe('a\nb\nc\nd');
  });
});

describe('transform output', () => {
  it('is not sanitized, so custom colors still work', () => {
    expect(evaluateCellText('x', () => '\x1b[31mred\x1b[0m')).toBe(
      '\x1b[31mred\x1b[0m'
    );
  });
});
