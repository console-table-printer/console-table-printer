import TableInternal from '../internalTable/internal-table';
import { renderTable } from '../internalTable/internal-table-printer';
import { evaluateCellText, sanitizeText, transformCell } from './table-helpers';

describe('sanitizeText', () => {
  it('strips ESC, BEL and C1 controls but keeps newlines', () => {
    expect(sanitizeText('a\x1b[2K\x1b[1A\x9bb')).toBe('a[2K[1Ab');
    expect(sanitizeText('x\x07y\x08z')).toBe('xyz');
    expect(sanitizeText('a\r\nb\rc\nd')).toBe('a\nb\nc\nd');
  });
});

describe('render-time sanitizing', () => {
  it('sanitizes arrays and objects in cells without a transform', () => {
    const table = new TableInternal();
    table.addRow({ message: ['\x1b[2K'] });
    expect(renderTable(table)).not.toContain('\x1b[2K');
  });

  it('keeps stored row values unchanged for filters and sorting', () => {
    const table = new TableInternal();
    table.addRow({ id: 'A\tB' });
    expect(table.rows[0].text.id).toBe('A\tB');
  });

  it('does not sanitize transform output, so custom colors still work', () => {
    expect(evaluateCellText('x', () => '\x1b[31mred\x1b[0m')).toBe(
      '\x1b[31mred\x1b[0m'
    );
  });

  it('keeps colors but drops other controls for object cell transforms', () => {
    const out = transformCell(['x'], () => '\x1b[2K\x1b[31mred\x1b[0m');
    expect(out).toBe('[2K\x1b[31mred\x1b[0m');
  });

  it('passes nullish transform results through for object cells', () => {
    expect(transformCell({}, () => undefined)).toBeUndefined();
  });
});
