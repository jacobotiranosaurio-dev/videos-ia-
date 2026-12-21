// SONIDO: mezcla la voz, la música, los ambientes y los efectos, y los pone en el video ya hecho.
// Así, cambiar un sonido no obliga a volver a dibujar el video (tarda segundos, no minutos).
// Uso: node motor/mezclar.mjs videos/mi-video [borrador|final]
//
// En escena.js:
//   sonido: {
//     voz: 'historias/audio/voz.mp3',                       // relativo a la carpeta del video
//     musica: { archivo: 'musica/x.mp3', vol: 0.2, desde: 0 },   // relativo a sonidos/ ; baja sola cuando habla la voz
//     ambientes: [{ archivo: 'propios/grillos.wav', desde: 0, hasta: 9.8, vol: 0.2 }],   // se repiten en bucle
//     efectos: [{ t: 4.0, archivo: 'kenney/drop_002.ogg', vol: 0.8 }],
//     viajes: { archivo: 'propios/whoosh.wav', vol: 0.3 },  // un "fiu" en cada viaje rápido de la cámara (automático)
//   }
import { existsSync, mkdirSync } from 'fs';
import { execFileSync } from 'child_process';
import { join } from 'path';

const raiz = new URL('..', import.meta.url).pathname;
const carpeta = process.argv[2], modo = process.argv[3] || 'borrador';
const dir = join(raiz, carpeta);
const escena = (await import(join(dir, 'escena.js'))).default;
const S = escena.sonido;
if (!S) { console.log('esta escena no tiene sonido'); process.exit(0); }
const dur = escena.duracion;
const lib = f => join(raiz, 'sonidos', f);

// los viajes de cámara salen solos del plan de cámara de cada tramo
const efectos = [...(S.efectos || [])];
if (S.viajes) {
  escena.tramos.forEach((tr, i) => {
    if (i > 0) efectos.push({ t: Math.max(0, (tr.desde ?? 0) - 0.25), archivo: S.viajes.largo || S.viajes.archivo, vol: S.viajes.vol * 1.2 });
    for (const c of tr.camara || []) if (c.llegar > 0) efectos.push({ t: Math.max(0, c.t - 0.1), archivo: S.viajes.archivo, vol: S.viajes.vol * (0.8 + 0.4 * ((c.t * 7.13) % 1)) });
  });
}

// cada archivo distinto entra una vez y se copia (asplit) tantas veces como suene
const entradas = [], idx = new Map();
const entrada = (ruta, bucle = false) => {
  const clave = ruta + (bucle ? '#bucle' : '');
  if (!idx.has(clave)) { idx.set(clave, entradas.length); entradas.push(bucle ? ['-stream_loop', '-1', '-i', ruta] : ['-i', ruta]); }
  return idx.get(clave);
};
const usos = [];   // [indice de entrada, filtro de esa copia]
const ms = t => Math.round(t * 1000);

const iVoz = entrada(join(dir, S.voz));
for (const a of S.ambientes || []) {
  const largo = (a.hasta ?? dur) - a.desde;
  usos.push([entrada(lib(a.archivo), true), `atrim=0:${largo.toFixed(3)},afade=t=in:d=0.4,afade=t=out:st=${Math.max(0, largo - 0.5).toFixed(3)}:d=0.5,adelay=${ms(a.desde)}:all=1,volume=${a.vol}`]);
}
for (const e of efectos) usos.push([entrada(lib(e.archivo)), `adelay=${ms(e.t)}:all=1,volume=${e.vol ?? 1}`]);

const partes = [], grupos = new Map();
usos.forEach(([i], n) => { if (!grupos.has(i)) grupos.set(i, []); grupos.get(i).push(n); });
for (const [i, ns] of grupos) {
  const nombres = ns.map(n => `c${n}`);
  partes.push(ns.length > 1 ? `[${i}:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=${ns.length}${nombres.map(x => `[${x}r]`).join('')}` : `[${i}:a]aformat=sample_rates=44100:channel_layouts=stereo[${nombres[0]}r]`);
  ns.forEach(n => partes.push(`[c${n}r]${usos[n][1]}[c${n}]`));
}
partes.push(`[${iVoz}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=${S.vozVol ?? 1},asplit=2[voz][vozsc]`);
let mezcla = '[voz]' + usos.map((_, n) => `[c${n}]`).join('');
let n = 1 + usos.length;
if (S.musica) {
  const iM = entrada(lib(S.musica.archivo));
  partes.push(`[${iM}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=${S.musica.desde ?? 0}:${(S.musica.desde ?? 0) + dur},asetpts=PTS-STARTPTS,volume=${S.musica.vol ?? 0.2},afade=t=in:d=0.3,afade=t=out:st=${(dur - 1.2).toFixed(2)}:d=1.2[mus0]`);
  partes.push(`[mus0][vozsc]sidechaincompress=threshold=0.04:ratio=3:attack=15:release=350[mus]`);   // la música baja cuando habla la voz
  mezcla += '[mus]'; n++;
} else partes.push('[vozsc]anullsink');
partes.push(`${mezcla}amix=inputs=${n}:normalize=0:duration=longest,atrim=0:${dur},alimiter=limit=0.95,loudnorm=I=-14:TP=-1.5:LRA=11[sal]`);

mkdirSync(join(dir, 'sonido'), { recursive: true });
const wav = join(dir, 'sonido', 'mezcla.wav');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...entradas.flat(), '-filter_complex', partes.join(';'), '-map', '[sal]', '-ar', '44100', wav], { stdio: 'inherit' });
console.log(`mezcla: ${efectos.length} efectos, ${(S.ambientes || []).length} ambientes${S.musica ? ', música' : ''} → ${wav}`);

// juntar con el video (si ya está hecho): la imagen se copia tal cual
const video = join(dir, 'renders', `${modo}.mp4`);
if (existsSync(video)) {
  const sal = join(dir, 'renders', `${modo}-con-sonido.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', sal], { stdio: 'inherit' });
  console.log('video con sonido:', sal);
}
