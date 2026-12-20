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
  { id: 1, product: 'Keyboard', price: 49, sold: 120, status: 'ok' },
  { id: 2, product: 'Monitor', price: 229, sold: 45, status: 'low' },
  { id: 3, product: 'Mouse', price: 19, sold: 310, status: 'ok' },
  { id: 4, product: 'Webcam', price: 89, sold: 8, status: 'out' },
  { id: 5, product: 'Headset', price: 75, sold: 96, status: 'ok' },
];
const rowColors = { ok: 'green', low: 'yellow', out: 'red' };

// Each step adds one feature on top of the previous ones.
const steps = [
  ['Just your data', 'printTable(rows)', {}],
  ['Title', "title: '🛒 Store Inventory'", { title: '🛒 Store Inventory' }],
  [
    'Custom headers & alignment',
    "{ name: 'product', title: 'Product Name', alignment: 'left' }",
    {
      columns: [
        { name: 'id' },
        { name: 'product', title: 'Product Name', alignment: 'left' },
        { name: 'price', title: 'Price' },
        { name: 'sold', title: 'Units Sold' },
        { name: 'status', title: 'Stock', alignment: 'center' },
      ],
    },
  ],
  ['Row colors', "table.addRow(row, { color: 'green' })", { colored: true }],
  [
    'Format values',
    'transform: (value) => `$${value.toFixed(2)}`',
    { format: true },
  ],
  [
    'Computed columns',
    "computedColumns: [{ name: 'Revenue', function: (r) => r.price * r.sold }]",
    {
      computedColumns: [
        {
          name: 'Revenue',
          function: (r) => `$${(r.price * r.sold).toLocaleString('en-US')}`,
        },
      ],
    },
  ],
  [
    'Sorting',
    'sort: (a, b) => b.sold - a.sold',
    { sort: (a, b) => b.sold - a.sold },
  ],
  [
    'Filtering',
    "filter: (row) => row.status !== 'out'",
    { filter: (row) => row.status !== 'out' },
  ],
  ['Hide columns', "disabledColumns: ['id']", { disabledColumns: ['id'] }],
  ['Row separators', 'rowSeparator: true', { rowSeparator: true }],
  [
    'Custom border style',
    "style: { vertical: '║', headerTop: { left: '╔', other: '═', ... } }",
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
        ? { color: rowColors[row.status], separator: options.rowSeparator }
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

const page = ([label, code], table, i) => `<meta charset="utf-8">
<style>
  body { margin: 0; padding: 24px; background: #1e222a; color: #d8dee9;
         font: 15px/1.17 Menlo, monospace; }
  h1 { margin: 0 0 8px; font-size: 20px; color: #fff; }
  h1 small { float: right; font-size: 14px; color: #6b7385; }
  code { display: block; margin-bottom: 20px; color: #7fb4ff; font: inherit; }
  pre { margin: 0; font: inherit; width: max-content; margin-inline: auto; }
</style>
<h1>${label}<small>${i + 1}/${steps.length}</small></h1>
<code>${toHtml(code)}</code>
<pre>${toHtml(table)}</pre>`;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'table-gif-'));
let options = {};
steps.forEach((step, i) => {
  options = { ...options, ...step[2] };
  const html = path.join(dir, `${i}.html`);
  fs.writeFileSync(html, page(step, render(options), i));
  execFileSync(
    CHROME,
    [
      '--headless',
      '--hide-scrollbars',
      '--window-size=760,440',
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
