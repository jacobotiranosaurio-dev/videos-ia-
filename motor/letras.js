// LETRAS: una palabra a la vez, blanca con borde negro, sin tapar caras.
//
// palabras = [{ texto: 'ladrón', t: 1.2, hasta: 1.5, fuerte: true }, ...]
//   (del audio de la voz; mientras no hay audio, motor/tiempos.js las estima)
// "fuerte" = palabra importante: sale un poco más grande y amarilla.
import { clamp, curvas } from './util.js';

export class Letras {
  constructor(lienzo, palabras, { ancho, alto, tam = 0.085, fuente = 'Inter', zonas = [0.6, 0.5, 0.3, 0.7] } = {}) {
    this.c = lienzo; this.c.width = ancho; this.c.height = alto;
    this.g = lienzo.getContext('2d');
    this.palabras = palabras; this.W = ancho; this.H = alto;
    this.tam = tam; this.fuente = fuente; this.zonas = zonas;
  }

  actual(t) {
    for (let i = this.palabras.length - 1; i >= 0; i--) {
      const p = this.palabras[i];
      if (t >= p.t) return t < (p.hasta ?? p.t + 0.6) ? p : null;
    }
    return null;
  }

  dibujar(t, caras = []) {
    const g = this.g, W = this.W, H = this.H;
    g.clearRect(0, 0, W, H);
    const p = this.actual(t);
    if (!p) return;
    const texto = p.texto.toUpperCase();
    let px = Math.round(W * this.tam * (p.fuerte ? 1.18 : 1));
    g.font = `900 ${px}px ${this.fuente}, sans-serif`;
    const maxW = W * 0.8;
    const w0 = g.measureText(texto).width;
    if (w0 > maxW) { px = Math.floor(px * maxW / w0); g.font = `900 ${px}px ${this.fuente}, sans-serif`; }
    const w = g.measureText(texto).width, h = px;
    // cuánto sitio libre queda entre la palabra (a la altura y) y la cara más cercana (negativo = la tapa)
    const holgura = y => Math.min(Infinity, ...caras.map(c => {
      const cx = c.x * W, cy = c.y * H, r = c.radio * H + h * 0.3;
      const dx = Math.max(Math.abs(cx - W / 2) - w / 2, 0), dy = Math.max(Math.abs(cy - y) - h / 2, 0);
      return Math.hypot(dx, dy) - r;
    }));
    // primero las alturas preferidas; luego justo encima/debajo de cada cara; luego los bordes de la zona segura
    const huecos = caras.flatMap(c => [c.y * H - c.radio * H - h * 0.9, c.y * H + c.radio * H + h * 0.9]);
    const candidatas = [...this.zonas.map(z => z * H), ...huecos, H * 0.14, H * 0.84].filter(y => y >= H * 0.13 && y <= H * 0.86);
    let y = candidatas.find(y => holgura(y) > 0);
    if (y === undefined) y = candidatas.reduce((a, b) => (holgura(b) > holgura(a) ? b : a));   // la que menos tapa
    this.ultimo = { texto, y: y / H, caras };
    // aparece con un pequeño golpe (más grande → normal)
    const k = clamp((t - p.t) / 0.09, 0, 1);
    const esc = 1.18 - 0.18 * curvas.sale(k);
    g.save(); g.translate(W / 2, y); g.scale(esc, esc);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = px * 0.2; g.strokeStyle = '#000';
    g.strokeText(texto, 0, 0);
    g.fillStyle = p.fuerte ? '#ffe14d' : '#ffffff';
    g.fillText(texto, 0, 0);
    g.restore();
  }
}
