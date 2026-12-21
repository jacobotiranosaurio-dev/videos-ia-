// ALINEAR: junta el texto del guion (bien escrito) con los tiempos que saca Whisper del audio.
// Whisper a veces escribe distinto ("Kiko", "40") o pega palabras ("Ytodos"); aquí se emparejan igual.
// Uso: node motor/alinear.mjs historias/x/texto.js historias/x/audio/whisper.json historias/x/audio/tiempos.json
import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { estimarTiempos } from './tiempos.js';

const [, , fTexto, fWhisper, fSalida] = process.argv;
const { TEXTO } = await import(resolve(fTexto));
const guion = estimarTiempos(TEXTO);                   // palabras con su forma bonita y si son "fuertes"
const oido = JSON.parse(readFileSync(fWhisper, 'utf8'));
const limpia = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
const numeros = { 40: 'cuarenta', 1: 'uno', 2: 'dos', 3: 'tres' };
const g = guion.map(p => limpia(p.texto)), o = oido.map(w => { const x = limpia(w.text); return numeros[x] || x; });
const parecido = (a, b) => { if (a === b) return 0; const n = Math.max(a.length, b.length); let d = 0; for (let i = 0; i < n; i++) if (a[i] !== b[i]) d++; return d / n; };

// programación dinámica: 1↔1, 2 del guion ↔ 1 oída (pegadas), saltar una de cada lado
const N = g.length, M = o.length, C = Array.from({ length: N + 1 }, () => new Array(M + 1).fill(Infinity)), P = C.map(f => f.map(() => null));
C[0][0] = 0;
for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
  const c = C[i][j]; if (c === Infinity) continue;
  const prueba = (ni, nj, coste, paso) => { if (ni <= N && nj <= M && c + coste < C[ni][nj]) { C[ni][nj] = c + coste; P[ni][nj] = [i, j, paso]; } };
  if (i < N && j < M) prueba(i + 1, j + 1, parecido(g[i], o[j]) * 1.5, '1');
  if (i + 1 < N && j < M) prueba(i + 2, j + 1, parecido(g[i] + g[i + 1], o[j]) * 1.5 + 0.2, '2');
  if (i < N) prueba(i + 1, j, 1, 'g');
  if (j < M) prueba(i, j + 1, 1, 'o');
}
const tiempos = new Array(N).fill(null);
let avisos = [];
for (let i = N, j = M; i > 0 || j > 0;) {
  const [pi, pj, paso] = P[i][j];
  if (paso === '1') { tiempos[pi] = [oido[pj].start, oido[pj].end]; if (parecido(g[pi], o[pj]) > 0.5) avisos.push(`"${guion[pi].texto}" ≈ "${oido[pj].text}"`); }
  if (paso === '2') { const { start: a, end: b } = oido[pj], k = g[pi].length / (g[pi].length + g[pi + 1].length); tiempos[pi] = [a, a + (b - a) * k]; tiempos[pi + 1] = [a + (b - a) * k, b]; }
  if (paso === 'g') avisos.push(`falta en el audio: "${guion[pi].texto}"`);
  if (paso === 'o') avisos.push(`sobra en el audio: "${oido[pj].text}"`);
  i = pi; j = pj;
}
// las que falten se reparten entre sus vecinas
for (let i = 0; i < N; i++) if (!tiempos[i]) { const a = tiempos[i - 1]?.[1] ?? 0, b = tiempos.slice(i + 1).find(Boolean)?.[0] ?? a + 0.3; tiempos[i] = [a, b]; }
const palabras = guion.map((p, i) => ({ texto: p.texto.replace(/[«»"]/g, ''), t: +tiempos[i][0].toFixed(3), hasta: +tiempos[i][1].toFixed(3), fuerte: p.fuerte }));
writeFileSync(fSalida, JSON.stringify(palabras, null, 1));
writeFileSync(fSalida.replace(/\.json$/, '.js'), '// Hecho por motor/alinear.mjs: en qué segundo empieza cada palabra de la voz\nexport const PALABRAS = ' + JSON.stringify(palabras) + ';\n');
console.log(`${palabras.length} palabras alineadas; fin de la voz: ${palabras.at(-1).hasta} s`);
avisos.reverse().forEach(a => console.log('aviso:', a));
