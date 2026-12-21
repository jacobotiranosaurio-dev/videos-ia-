// Saca fotos de los lugares (lejos y cerca) con Quico dentro.  Uso: node lugares/fotos.mjs
import { createRequire } from 'module';
import { spawn } from 'child_process';
import { mkdirSync } from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const OUT = raiz + 'lugares/imagenes/'; mkdirSync(OUT, { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', '8765', '--bind', '127.0.0.1'], { cwd: raiz, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } });
p.on('console', m => m.type() === 'error' && console.log('consola:', m.text()));
p.on('pageerror', e => console.log('error:', e.message));
for (const lugar of (process.argv[2] || 'desvan,calle,archivo').split(','))
  for (const toma of ['lejos', 'cerca']) {
    await p.goto(`http://127.0.0.1:8765/lugares/vista.html?lugar=${lugar}&toma=${toma}`);
    await p.waitForFunction('window.listo === true', null, { timeout: 120000 });
    await p.screenshot({ path: `${OUT}${lugar}-${toma}.png` });
    console.log('foto', lugar, toma);
  }
await b.close(); srv.kill();
