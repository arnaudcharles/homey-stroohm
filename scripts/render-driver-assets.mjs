// Renders the driver icon (drivers/driver/assets/icon.svg) and driver images (small/large/xlarge).
// Driver = the user's home wall charger, so it gets its own picture (store guideline 1.4.3 / 1.6):
// never the app icon. Icon: line-and-shape drawing, transparent, fills only (Homey recolors it).
// Usage: RESVG_FROM=<path to a package.json next to node_modules/@resvg/resvg-js> node scripts/render-driver-assets.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(process.env.RESVG_FROM || import.meta.url);
const { Resvg } = require('@resvg/resvg-js');
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'drivers', 'driver', 'assets');

const r2 = (v) => Math.round(v * 100) / 100;
const P = (cx, cy, r, deg) => [r2(cx + r * Math.cos((deg * Math.PI) / 180)), r2(cy + r * Math.sin((deg * Math.PI) / 180))];
// Rounded rectangle as a path (clockwise).
const rr = (x, y, w, h, r) => `M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r} `
  + `A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;
// Outline of a rounded rectangle (even-odd ring).
const rrRing = (x, y, w, h, r, t) => `${rr(x, y, w, h, r)} ${rr(x + t, y + t, w - 2 * t, h - 2 * t, Math.max(0, r - t))}`;
const ring = (cx, cy, ro, ri) => `M ${cx} ${cy - ro} A ${ro} ${ro} 0 1 1 ${cx} ${cy + ro} A ${ro} ${ro} 0 1 1 ${cx} ${cy - ro} Z `
  + `M ${cx} ${cy - ri} A ${ri} ${ri} 0 1 0 ${cx} ${cy + ri} A ${ri} ${ri} 0 1 0 ${cx} ${cy - ri} Z`;
// Thick arc with round caps, as filled shapes.
const thickArc = (cx, cy, r, w, a1, a2) => {
  const [ro, ri] = [r + w / 2, r - w / 2];
  const large = a2 - a1 > 180 ? 1 : 0;
  const [o1, o2, i2, i1] = [P(cx, cy, ro, a1), P(cx, cy, ro, a2), P(cx, cy, ri, a2), P(cx, cy, ri, a1)];
  const [e1, e2] = [P(cx, cy, r, a1), P(cx, cy, r, a2)];
  return { arc: `M ${o1} A ${ro} ${ro} 0 ${large} 1 ${o2} L ${i2} A ${ri} ${ri} 0 ${large} 0 ${i1} Z`, caps: [e1, e2] };
};
const BOLT = (x, y, s) => `M ${x + 3 * s} ${y} L ${x - 5 * s} ${y + 11 * s} L ${x} ${y + 11 * s} L ${x - 3 * s} ${y + 20 * s} `
  + `L ${x + 5 * s} ${y + 8 * s} L ${x} ${y + 8 * s} Z`;

// --- Icon (100 x 100, full canvas) ---------------------------------------------------------------
const ink = '#0B2A3A';
const cable = thickArc(56, 76, 14, 5, 90, 180);
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <path d="${rrRing(20, 4, 44, 72, 9, 5)}" fill="${ink}" fill-rule="evenodd"/>
  <path d="M 64 12 L 74 17 L 74 64 L 64 70 Z M 68 19.5 L 68 63.5 L 70 62.2 L 70 20.5 Z" fill="${ink}" fill-rule="evenodd"/>
  <path d="${BOLT(42, 16, 1.2)}" fill="${ink}"/>
  <path d="${ring(42, 56, 9, 5)}" fill="${ink}" fill-rule="evenodd"/>
  <circle cx="39.5" cy="55" r="1.6" fill="${ink}"/><circle cx="44.5" cy="55" r="1.6" fill="${ink}"/>
  <path d="${cable.arc}" fill="${ink}"/>
  <circle cx="${cable.caps[1][0]}" cy="${cable.caps[1][1]}" r="2.5" fill="${ink}"/>
  <rect x="56" y="87.5" width="26" height="5" fill="${ink}"/>
  <path d="${rr(80, 83, 14, 14, 3)}" fill="${ink}"/>
  <rect x="94" y="86" width="5" height="2.6" rx="1.3" fill="${ink}"/><rect x="94" y="92" width="5" height="2.6" rx="1.3" fill="${ink}"/>
</svg>
`;
writeFileSync(join(dir, 'icon.svg'), icon);

// --- Image (white background, the device in colour) ----------------------------------------------
const C = { teal: '#0E9F7E', tealDark: '#0A7A61', deep: '#0B2A3A', mint: '#5EE6B8', wall: '#F2F5F4', floor: '#E4EAE8', amber: '#FFB547' };
const cab = thickArc(560, 760, 140, 34, 90, 180);
const image = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">
  <rect width="1000" height="1000" fill="#FFFFFF"/>
  <ellipse cx="520" cy="930" rx="380" ry="28" fill="${C.floor}"/>
  <path d="M 640 120 L 740 170 L 740 640 L 640 700 Z" fill="${C.tealDark}"/>
  <path d="${rr(200, 40, 440, 720, 80)}" fill="${C.teal}"/>
  <path d="${rr(250, 110, 340, 190, 36)}" fill="${C.deep}"/>
  <path d="${BOLT(420, 140, 6.5)}" fill="${C.mint}"/>
  <path d="${ring(420, 540, 98, 62)}" fill="${C.deep}" fill-rule="evenodd"/>
  <circle cx="420" cy="540" r="62" fill="#FFFFFF" fill-opacity="0.18"/>
  <circle cx="392" cy="528" r="15" fill="${C.deep}"/><circle cx="448" cy="528" r="15" fill="${C.deep}"/>
  <circle cx="420" cy="572" r="11" fill="${C.deep}"/>
  <path d="${cab.arc}" fill="${C.deep}"/>
  <circle cx="${cab.caps[1][0]}" cy="${cab.caps[1][1]}" r="17" fill="${C.deep}"/>
  <rect x="560" y="883" width="250" height="34" fill="${C.deep}"/>
  <path d="${rr(790, 840, 120, 120, 26)}" fill="${C.deep}"/>
  <circle cx="850" cy="900" r="30" fill="${C.amber}"/>
</svg>`;
for (const [name, size] of [['small', 75], ['large', 500], ['xlarge', 1000]]) {
  writeFileSync(join(dir, 'images', `${name}.png`), new Resvg(image, { fitTo: { mode: 'width', value: size } }).render().asPng());
}
// Preview of the icon on the brand colour (as Homey shows it), for visual checks only.
const preview = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="#0E9F7E"/>`
  + `<g transform="translate(20 20) scale(0.8)">${icon.replace(/<\/?svg[^>]*>/g, '').replaceAll(ink, '#FFFFFF')}</g></svg>`;
if (process.env.PREVIEW_OUT) writeFileSync(process.env.PREVIEW_OUT, new Resvg(preview, { fitTo: { mode: 'width', value: 360 } }).render().asPng());
console.log('driver icon + images written');
