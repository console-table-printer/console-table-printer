import { Table } from '../../../index';
import { getTableBody, getTableHeader } from '../../testUtils/getRawData';

describe('Character Length Tests: Rendering', () => {
  it('should align emoji values using configured character widths', () => {
    const table = new Table({
      shouldDisableColors: true,
      charLength: {
        '🎯': 2,
        '🎨': 2,
        '🎲': 2,
      },
      columns: [
        { name: 'leftTask', alignment: 'left' },
        { name: 'centerIcon', alignment: 'center' },
        { name: 'rightIcon', alignment: 'right' },
      ],
    });

    table.addRows([
      { leftTask: '🎯 Target', centerIcon: '🎨 Art', rightIcon: '🎲 Game' },
      { leftTask: 'Target 🎯', centerIcon: 'Art 🎨', rightIcon: 'Game 🎲' },
    ]);

    expect(getTableHeader(table)).toEqual(
      '│ leftTask  │ centerIcon │ rightIcon │'
    );
    expect(getTableBody(table)).toEqual([
      '│ 🎯 Target │   🎨 Art   │   🎲 Game │',
      '│ Target 🎯 │   Art 🎨   │   Game 🎲 │',
    ]);
  });

  it('should use custom widths for different wide symbols', () => {
    const table = new Table({
      shouldDisableColors: true,
      charLength: {
        '🌍': 3,
        '📱': 2,
      },
      columns: [{ name: 'symbol' }, { name: 'description' }],
    });

    table.addRows([
      { symbol: '🌍', description: 'Globe width three' },
      { symbol: '📱', description: 'Phone width two' },
    ]);

    expect(getTableHeader(table)).toEqual('│ symbol │       description │');
    expect(getTableBody(table)).toEqual([
      '│    🌍 │ Globe width three │',
      '│     📱 │   Phone width two │',
    ]);
  });

  it('should apply charLength when rendering column headers with emojis', () => {
    const table = new Table({
      shouldDisableColors: true,
      rows: [
        {
          file: 'All files',
          '% score': 87.87,
          '✅ killed': 158,
          '⏳ timeout': 4,
          '👽 survived': 15,
          '🙈 no cov': 8,
          '💥 error': 0,
        },
      ],
      charLength: { '⏳': 3, '✅': 2, '👽': 2, '🙈': 2, '💥': 2 },
    });

    expect(getTableHeader(table)).toEqual(
      '│      file │ % score │ ✅ killed │ ⏳ timeout │ 👽 survived │ 🙈 no cov │ 💥 error │'
    );
    expect(getTableBody(table)).toEqual([
      '│ All files │   87.87 │       158 │           4 │          15 │         8 │        0 │',
    ]);
  });

  it('should align VS16 and ZWJ emojis in column headers without mis-padding or wrapping', () => {
    const table = new Table({
      shouldDisableColors: true,
      charLength: {
        '❤️': 2,
        '⚠️': 2,
        '👨‍👩‍👧‍👦': 2,
      },
      rows: [
        {
          '❤️ likes': 42,
          '⚠️ warns': 3,
          '👨‍👩‍👧‍👦 group': 5,
        },
      ],
    });

    const lines = table.render().split('\n');
    expect(lines).toEqual([
      '┌──────────┬──────────┬──────────┐',
      '│ ❤️ likes │ ⚠️ warns │ 👨‍👩‍👧‍👦 group │',
      '├──────────┼──────────┼──────────┤',
      '│       42 │        3 │        5 │',
      '└──────────┴──────────┴──────────┘',
    ]);
  });

  it('should apply charLength when centering the table title', () => {
    const table = new Table({
      shouldDisableColors: true,
      title: '❤️ Status',
      charLength: {
        '❤️': 2,
      },
      rows: [{ item: 'abcdefghij' }],
    });

    // Table width is 14 (1 + 10 + 2 + 1); title width with charLength is 9 (2 + 7)
    // Centering adds 2 leading spaces and 3 trailing spaces.
    expect(table.render().split('\n')[0]).toEqual('  ❤️ Status   ');
  });

  it('should account for repeated overridden characters in headers and cells', () => {
    const table = new Table({
      shouldDisableColors: true,
      charLength: {
        '⭐': 1,
      },
      rows: [{ '⭐⭐ stars': '⭐⭐⭐' }, { '⭐⭐ stars': '⭐' }],
    });

    expect(getTableHeader(table)).toEqual('│ ⭐⭐ stars │');
    expect(getTableBody(table)).toEqual(['│      ⭐⭐⭐ │', '│        ⭐ │']);
  });
});
