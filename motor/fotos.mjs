// Saca fotos de un video en los segundos que digas, sin hacer el render completo (para revisar rápido).
// Uso: node motor/fotos.mjs videos/mi-video 0,1.5,3 [salida.png] [ancho]
import { createRequire } from 'module';
import { spawn } from 'child_process';
import { join } from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const dir = join(raiz, process.argv[2]);
const tiempos = (process.argv[3] || '0').split(',').map(Number);
const salida = process.argv[4] || join(dir, 'fotos.png');
const ancho = +(process.argv[5] || 270), alto = Math.round(ancho * 16 / 9);
const puerto = 8790 + Math.floor(Math.random() * 100);
const srv = spawn('python3', ['-m', 'http.server', String(puerto), '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 700));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', e => console.log('error:', e.message, e.stack));
p.on('console', m => /aviso|error/i.test(m.text()) && console.log(m.text()));
await p.goto(`http://127.0.0.1:${puerto}/index.html?prueba=1`);
await p.waitForFunction('window.__mundoListo === true || window.__error', null, { timeout: 180000 });
const err = await p.evaluate('window.__error'); if (err) { console.log(err); process.exit(1); }
const fotos = [];
for (const t of tiempos) {
  fotos.push(await p.evaluate(async ([t, w, h]) => {
    window.__dibujar(t);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.drawImage(document.querySelector('#mundo'), 0, 0, w, h);
    g.drawImage(document.querySelector('#letras-lienzo') || c, 0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, 70, 26); g.fillStyle = '#ff0'; g.font = 'bold 18px sans-serif'; g.fillText(t.toFixed(1) + 's', 6, 19);
    return c.toDataURL('image/png');
  }, [t, ancho, alto]));
}
await p.setViewportSize({ width: Math.min(tiempos.length, 8) * ancho, height: Math.ceil(tiempos.length / 8) * alto });
await p.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;width:${Math.min(tiempos.length, 8) * ancho}px">${fotos.map(f => `<img src="${f}" width="${ancho}" height="${alto}">`).join('')}</body>`);
await p.screenshot({ path: salida, fullPage: true });
await b.close(); srv.kill();
console.log('fotos en', salida);
