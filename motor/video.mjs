// Hace el video con HyperFrames.
// Uso: node motor/video.mjs videos/mi-video [borrador|final]
//   borrador: 540x960, rápido, para revisar      final: 1080x1920, calidad alta
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { execFileSync } from 'child_process';
import { join } from 'path';
const raiz = new URL('..', import.meta.url).pathname;
const carpeta = process.argv[2], modo = process.argv[3] || 'borrador';
const dir = join(raiz, carpeta);
const escena = (await import(join(dir, 'escena.js').replace('/lib/', '/lib/'))).default;
const [w, h] = modo === 'final' ? [1080, 1920] : [540, 960];
let html = readFileSync(join(raiz, 'motor/plantilla.html'), 'utf8')
  .replaceAll('__DURACION__', String(escena.duracion))
  .replaceAll('1080', String(w)).replaceAll('1920', String(h));
if (escena.extraHTML) html = html.replace('<!--EXTRA-->', escena.extraHTML);
writeFileSync(join(dir, 'index.html'), html);
execFileSync('node', [join(raiz, 'motor/preparar.mjs'), carpeta], { stdio: 'inherit' });
mkdirSync(join(dir, 'renders'), { recursive: true });
const salida = join(dir, 'renders', `${modo}.mp4`);
execFileSync('npx', ['hyperframes', 'render', dir, '-o', salida, '-q', modo === 'final' ? 'delivery' : 'draft', '--quiet'],
  { stdio: 'inherit', cwd: raiz, env: { ...process.env, DO_NOT_TRACK: '1', HYPERFRAMES_NO_TELEMETRY: '1' } });
console.log('video:', salida);
// si la escena tiene sonido, se mezcla y se pone en el video (renders/<modo>-con-sonido.mp4)
if (escena.sonido) execFileSync('node', [join(raiz, 'motor/mezclar.mjs'), carpeta, modo], { stdio: 'inherit', cwd: raiz });
