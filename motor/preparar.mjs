// Copia el motor, los lugares, los personajes y Three.js dentro de la carpeta de un video (en lib/),
// porque HyperFrames solo ve los archivos de la carpeta del video.
// Uso: node motor/preparar.mjs videos/mi-video
import { cpSync, mkdirSync, rmSync } from 'fs';
import { join } from 'path';
const raiz = new URL('..', import.meta.url).pathname;
const destino = join(raiz, process.argv[2], 'lib');
rmSync(destino, { recursive: true, force: true }); mkdirSync(destino, { recursive: true });
for (const d of ['motor', 'lugares', 'personajes']) cpSync(join(raiz, d), join(destino, d), { recursive: true, filter: f => !/imagenes|\.mjs$|vista\.html/.test(f) });
const three = join(raiz, 'node_modules/three');
cpSync(join(three, 'build/three.module.js'), join(destino, 'three/three.module.js'));
cpSync(join(three, 'build/three.core.js'), join(destino, 'three/three.core.js'));
for (const d of ['postprocessing', 'shaders']) cpSync(join(three, 'examples/jsm', d), join(destino, 'three/addons', d), { recursive: true });
// la historia del video (textos y objetos propios), si la escena dice cuál es: historia.txt
import { existsSync, readFileSync } from 'fs';
const fh = join(raiz, process.argv[2], 'historia.txt');
if (existsSync(fh)) cpSync(join(raiz, readFileSync(fh, 'utf8').trim()), join(raiz, process.argv[2], 'historias'), { recursive: true });
console.log('motor copiado en', destino);
