// Regenerates demo.gif: yarn build && node static-resources/generate-demo-gif.js
// Needs ffmpeg and Google Chrome (override the path with CHROME=...).
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Table } = require('../dist');

const CHROME =
  process.env.CHROME ||
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const rows = [
  {
    rank: 1,
    item: 'Pizza',
    price: 12.99,
    orders: 1250,
    rating: '5/5',
    level: 'Master',
  },
  {
    rank: 2,
    item: 'Burger',
    price: 8.99,
    orders: 1180,
    rating: '4/5',
    level: 'Expert',
  },
  {
    rank: 3,
    item: 'Ramen',
    price: 15.99,
    orders: 1050,
    rating: '5/5',
    level: 'Advanced',
  },
  {
    rank: 4,
    item: 'Salad',
    price: 6.99,
    orders: 920,
    rating: '3/5',
    level: 'Intermediate',
  },
];
const rowColors = {
  Pizza: 'red',
  Burger: 'green',
  Ramen: 'yellow',
  Salad: 'cyan',
};

// Each step adds one feature on top of the previous ones.
const steps = [
  ['Just your data', {}],
  ['Title', { title: '🍔 Food Menu' }],
  [
    'Custom headers & alignment',
    {
      columns: [
        { name: 'rank' },
        { name: 'item', title: 'Dish', alignment: 'left' },
        { name: 'price', title: 'Price' },
        { name: 'orders', title: 'Orders' },
        { name: 'rating', title: 'Rating', alignment: 'center' },
        { name: 'level', title: 'Level', alignment: 'left' },
      ],
    },
  ],
  ['Row colors', { colored: true }],
  ['Format values', { format: true }],
  [
    'Computed columns',
    {
      computedColumns: [
        {
          name: 'Revenue',
          function: (r) =>
            `$${Math.round(r.price * r.orders).toLocaleString('en-US')}`,
        },
      ],
    },
  ],
  ['Sorting by price', { sort: (a, b) => b.price - a.price }],
  ['Filtering by rating', { filter: (row) => row.rating !== '3/5' }],
  ['Hide columns', { disabledColumns: ['rank'] }],
  ['Row separators', { rowSeparator: true }],
  [
    'Custom border style',
    {
      style: {
        headerTop: { left: '╔', mid: '╦', right: '╗', other: '═' },
        headerBottom: { left: '╠', mid: '╬', right: '╣', other: '═' },
        rowSeparator: { left: '╠', mid: '╬', right: '╣', other: '═' },
        tableBottom: { left: '╚', mid: '╩', right: '╝', other: '═' },
        vertical: '║',
      },
    },
  ],
];

const render = ({ colored, format, ...options }) => {
  if (format) {
    options.columns = options.columns.map((c) =>
      c.name === 'price' ? { ...c, transform: (v) => `$${v.toFixed(2)}` } : c
    );
  }
  const table = new Table(options);
  rows.forEach((row) =>
    // separator is repeated here: addRow options without it override rowSeparator
    table.addRow(
      row,
      colored
        ? { color: rowColors[row.item], separator: options.rowSeparator }
        : undefined
    )
  );
  return table.render();
};

const ANSI_CSS = {
  '01': 'font-weight:bold;color:#fff',
  31: 'color:#ff6b6b',
  32: 'color:#5fd38d',
  33: 'color:#f2d06b',
  36: 'color:#56d4dd',
  37: 'color:#d8dee9',
};

const toHtml = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\x1b\[0m/g, '</span>')
    .replace(/\x1b\[(\d+)m/g, (match, code) => {
      if (!ANSI_CSS[code]) throw new Error(`No CSS for ANSI code ${code}`);
      return `<span style="${ANSI_CSS[code]}">`;
    });

const page = (label, table) => `<meta charset="utf-8">
<style>
  body { margin: 0; padding: 20px; background: #1e222a; color: #d8dee9;
         font: 15px/1.17 Menlo, monospace; }
  h1 { margin: 0 0 14px; font-size: 20px; color: #fff; text-align: center; }
  pre { margin: 0; font: inherit; width: max-content; margin-inline: auto; }
</style>
<h1>${label}</h1>
<pre>${toHtml(table)}</pre>`;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'table-gif-'));
let options = {};
steps.forEach((step, i) => {
  options = { ...options, ...step[1] };
  const html = path.join(dir, `${i}.html`);
  fs.writeFileSync(html, page(step[0], render(options)));
  execFileSync(
    CHROME,
    [
      '--headless',
      '--hide-scrollbars',
      '--window-size=700,290',
      `--screenshot=${path.join(dir, `frame-${String(i).padStart(2, '0')}.png`)}`,
      `file://${html}`,
    ],
    { stdio: 'ignore' }
  );
});

const output = path.join(__dirname, 'demo.gif');
execFileSync(
  'ffmpeg',
  [
    '-y',
    '-framerate',
    '1/2', // seconds per step: 2
    '-i',
    path.join(dir, 'frame-%02d.png'),
    '-vf',
    'split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none',
    '-loop',
    '0',
    output,
  ],
  { stdio: 'ignore' }
);
console.log(`Wrote ${output}; frames in ${dir}`);
