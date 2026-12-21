// Dibuja las hojas de personajes en PNG.  Uso: node personajes/hoja.mjs
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { PERSONAJES, CARAS, NOMBRES_CARAS, personajeSVG, cabezaSVG } from './personajes.js';
import { mkdirSync } from 'fs';

const OUT = new URL('./imagenes/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const FONT = `font-family="Inter, DejaVu Sans, sans-serif"`;

function hoja(id) {
  const p = PERSONAJES[id];
  const W = 1080, H = 1560;
  const cuerpos = ['normal', 'feliz'].map((c, i) =>
    `<g transform="translate(${90 + i * 480} 200) scale(1.15)">${personajeSVG(id, c)}</g>`).join('');
  const caras = CARAS.map((c, i) => {
    const x = 30 + (i % 3) * 345, y = 850 + Math.floor(i / 3) * 350;
    return `<rect x="${x}" y="${y}" width="330" height="335" rx="26" fill="#fff" opacity="0.75"/>
      <g transform="translate(${x + 15} ${y - 5})">${cabezaSVG(id, c)}</g>
      <text x="${x + 165}" y="${y + 318}" text-anchor="middle" font-size="30" font-weight="700" ${FONT} fill="#222">${NOMBRES_CARAS[c]}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="${p.fondo}"/>
    <text x="40" y="82" font-size="64" font-weight="800" ${FONT} fill="#151515">${p.nombre}</text>
    <text x="40" y="128" font-size="30" ${FONT} fill="#333">${p.idea}</text>
    <text x="40" y="170" font-size="27" font-weight="700" ${FONT} fill="#8a3b12">${p.unico}</text>
    ${cuerpos}${caras}</svg>`;
}

function resumen() {
  const ids = Object.keys(PERSONAJES), W = 1080, H = 820;
  const g = ids.map((id, i) => `<rect x="${12 + i * 356}" y="20" width="344" height="780" rx="28" fill="${PERSONAJES[id].fondo}"/>
    <g transform="translate(${12 + i * 356} 150) scale(1.15)">${personajeSVG(id, ['curioso', 'sorpresa', 'picaro'][i])}</g>
    <text x="${184 + i * 356}" y="95" text-anchor="middle" font-size="52" font-weight="800" ${FONT} fill="#151515">${i + 1}. ${PERSONAJES[id].nombre}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fafafa"/>${g}</svg>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
async function png(svg, file) {
  const m = svg.match(/width="(\d+)" height="(\d+)"/);
  await page.setViewportSize({ width: +m[1], height: +m[2] });
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await page.screenshot({ path: OUT + file });
}
await png(resumen(), '0-los-tres.png');
let n = 1;
for (const id of Object.keys(PERSONAJES)) await png(hoja(id), `${n++}-${id}.png`);
await browser.close();
console.log('listo:', OUT);
