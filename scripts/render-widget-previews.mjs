// Renders widgets/month/preview-{light,dark}.png (store previews of the dashboard widget).
// Store guideline 1.10: simplified representation, simple shapes, no text, no screenshot,
// transparent background, few colours, soft shadow, 1024 x 1024.
// Usage: RESVG_FROM=<path to a package.json next to node_modules/@resvg/resvg-js> node scripts/render-widget-previews.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(process.env.RESVG_FROM || import.meta.url);
const { Resvg } = require('@resvg/resvg-js');
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'widgets', 'month');

const bars = [0.08, 0.3, 0.06, 0.2, 0.38, 1];
const svg = (dark) => {
  const card = dark ? '#2B2C31' : '#FFFFFF';
  const soft = dark ? '#43454C' : '#E6E8EC';
  const strong = dark ? '#C9CBD1' : '#3A3C42';
  const accent = '#0E9F7E';
  const shadow = dark ? 0.5 : 0.14;
  const x0 = 152;
  const chart = bars.map((v, i) => {
    const h = Math.max(14, v * 200);
    return `<rect x="${x0 + 64 + i * 102}" y="${790 - h}" width="64" height="${h}" rx="14" fill="${i === 5 ? accent : soft}"/>`;
  }).join('');
  const stat = (x, value) => `<rect x="${x}" y="476" width="110" height="20" rx="10" fill="${soft}"/>`
    + `<rect x="${x}" y="512" width="160" height="30" rx="15" fill="${value}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#000000" flood-opacity="${shadow}"/></filter></defs>
  <rect x="${x0}" y="202" width="720" height="640" rx="48" fill="${card}" filter="url(#s)"/>
  <rect x="${x0 + 64}" y="266" width="260" height="24" rx="12" fill="${soft}"/>
  <rect x="${x0 + 64}" y="316" width="300" height="64" rx="20" fill="${strong}"/>
  <rect x="${x0 + 64}" y="406" width="380" height="22" rx="11" fill="${soft}"/>
  ${stat(x0 + 64, strong)}${stat(x0 + 284, strong)}${stat(x0 + 504, accent)}
  ${chart}
</svg>`;
};

for (const mode of ['light', 'dark']) {
  writeFileSync(join(out, `preview-${mode}.png`), new Resvg(svg(mode === 'dark'), { fitTo: { mode: 'width', value: 1024 } }).render().asPng());
  console.log(`preview-${mode}.png`);
}
