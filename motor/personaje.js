// PERSONAJE: un dibujo plano dentro del mundo 3D, con caras que cambian, saltos y gestos.
//
// Guion del personaje (todo en segundos del video):
//   posiciones: [{ t, pos: [x, z], llegar: 0.6 }]   dónde está; si llegar > 0, camina hasta allí
//   caras:      [{ t, cara: 'sorpresa' }]            normal, feliz, sorpresa, curioso, preocupado, picaro
//   saltos:     [t, t, ...]                          un saltito (alegría, susto)
//   habla:      [[desde, hasta], ...]                mientras habla se mueve un poco
//   dibujos:    [{ t, dibujo: 'minaAbuela' }]        cambia de dibujo (p. ej. se hace más joven); con un rebote
//   tamanos:    [{ t, tam: 0.55, llegar: 0.5 }]      cambia de tamaño (1 = normal), de golpe o poco a poco
import * as THREE from 'three';
import { personajeSVG } from '../personajes/personajes.js';
import { claveEn, curvas, clamp, lerp, azar } from './util.js';

const CARAS = ['normal', 'feliz', 'sorpresa', 'curioso', 'preocupado', 'picaro', 'parpadeo'];

async function dibujar(id, cara) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500" width="900" height="1500">${personajeSVG(id, cara)}</svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas'); c.width = 900; c.height = 1500;
  c.getContext('2d').drawImage(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

export class Personaje {
  static async crear(id, guion = {}, { alto = 1.6, brillo = 0.35 } = {}) {
    const p = new Personaje();
    p.id = id; p.alto = alto;
    p.guion = { posiciones: [{ t: 0, pos: [0, 0] }], caras: [{ t: 0, cara: 'normal' }], saltos: [], habla: [], ...guion };
    p.texturasDe = {};
    for (const d of new Set([id, ...(p.guion.dibujos || []).map(x => x.dibujo)])) {
      p.texturasDe[d] = {};
      for (const c of CARAS) p.texturasDe[d][c] = await dibujar(d, c);
    }
    p.texturas = p.texturasDe[id];
    const mat = new THREE.MeshStandardMaterial({
      map: p.texturas.normal, emissive: '#ffffff', emissiveMap: p.texturas.normal, emissiveIntensity: brillo,
      transparent: true, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide,
    });
    p.malla = new THREE.Mesh(new THREE.PlaneGeometry(alto * 0.6, alto), mat);
    p.malla.castShadow = true;
    p.sombraProf = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: p.texturas.normal, alphaTest: 0.5 });
    p.sombraDist = new THREE.MeshDistanceMaterial({ map: p.texturas.normal, alphaTest: 0.5 });
    p.malla.customDepthMaterial = p.sombraProf; p.malla.customDistanceMaterial = p.sombraDist;
    p.pivote = new THREE.Group();   // gira para mirar a la cámara; la malla dentro se estira y salta
    p.pivote.add(p.malla);
    p.grupo = new THREE.Group(); p.grupo.add(p.pivote);
    p.parpadeos = (() => { const r = azar(id.length * 97 + 7); const out = []; for (let t = 1.2; t < 600; t += 2.6 + r() * 2.5) out.push(t); return out; })();
    return p;
  }

  // Dónde está el personaje en el segundo t (x, z en el suelo)
  posicion(t) {
    const P = this.guion.posiciones, i = Math.max(0, claveEn(P, t));
    const actual = P[i], antes = P[Math.max(0, i - 1)];
    const llegar = actual.llegar || 0;
    if (i === 0 || llegar <= 0 || t >= actual.t + llegar) return { x: actual.pos[0], z: actual.pos[1], andando: 0 };
    const k = curvas.suave((t - actual.t) / llegar);
    return { x: lerp(antes.pos[0], actual.pos[0], k), z: lerp(antes.pos[1], actual.pos[1], k), andando: 1 };
  }

  // Tamaño en el segundo t (1 = normal)
  tamano(t) {
    const T = this.guion.tamanos; if (!T?.length) return 1;
    const i = claveEn(T, t); if (i < 0) return 1;
    const a = T[i], antes = i > 0 ? T[i - 1].tam : 1, ll = a.llegar || 0;
    return ll > 0 && t < a.t + ll ? lerp(antes, a.tam, curvas.suave((t - a.t) / ll)) : a.tam;
  }

  // Dibujo en el segundo t (y desde cuándo)
  dibujoEn(t) {
    const D = this.guion.dibujos; if (!D?.length) return { dibujo: this.id, desde: -99 };
    const i = claveEn(D, t); return i < 0 ? { dibujo: this.id, desde: -99 } : { dibujo: D[i].dibujo, desde: D[i].t };
  }

  // Punto de la cara, para que la cámara pueda mirarla
  cabeza(t) { const p = this.posicion(t); return [p.x, (this.guion.suelo ?? 0) + this.alto * 0.74 * this.tamano(t), p.z]; }

  actualizar(t, camara) {
    const g = this.guion, pos = this.posicion(t);
    this.grupo.position.set(pos.x, g.suelo ?? 0, pos.z);   // suelo = altura del piso (p. ej. una acera)
    // siempre mira hacia la cámara (es un dibujo plano)
    this.pivote.rotation.y = Math.atan2(camara.position.x - pos.x, camara.position.z - pos.z);

    // cara actual (+ parpadeo si está tranquilo)
    const ic = Math.max(0, claveEn(g.caras, t));
    let cara = g.caras[ic].cara;
    const desdeCambio = t - g.caras[ic].t;
    if ((cara === 'normal' || cara === 'curioso') && this.parpadeos.some(p => t >= p && t < p + 0.12)) cara = 'parpadeo';
    const dib = this.dibujoEn(t);
    const tex = this.texturasDe[dib.dibujo][cara];
    if (this.malla.material.map !== tex) {
      this.malla.material.map = tex; this.malla.material.emissiveMap = tex;
      this.sombraProf.map = tex; this.sombraDist.map = tex;
    }

    // gesto al cambiar de cara: se encoge un poco, cambia y rebota (0,3 s)
    let sx = 1, sy = 1, y = 0, giro = 0;
    const cambio = Math.min(ic > 0 ? desdeCambio : 99, t - dib.desde);   // al cambiar de cara o de dibujo
    if (cambio >= 0 && cambio < 0.3) {
      const k = cambio / 0.3;
      const s = k < 0.35 ? -0.07 * curvas.sale(k / 0.35) : -0.07 + 0.1 * curvas.rebote((k - 0.35) / 0.65) - 0.03 * clamp((k - 0.7) / 0.3, 0, 1);
      sy += s; sx -= s * 0.6;
    }
    // saltito
    for (const ts of g.saltos) {
      const k = (t - ts) / 0.45;
      if (k >= 0 && k < 1) { y += Math.sin(Math.PI * k) * 0.28; sy += k < 0.2 ? -0.08 : 0.05 * Math.sin(Math.PI * k); }
    }
    // caminar: bota y se balancea
    if (pos.andando) { y += Math.abs(Math.sin(t * 11)) * 0.06; giro += Math.sin(t * 11) * 0.06; }
    // hablar: se mueve un poquito al ritmo
    if (g.habla.some(([a, b]) => t >= a && t < b)) { sy += Math.sin(t * 17) * 0.012; giro += Math.sin(t * 5.3) * 0.025; }
    // respirar siempre
    sy += Math.sin(t * 2.2) * 0.006;

    this.pivote.scale.setScalar(this.tamano(t));
    this.malla.scale.set(sx, sy, 1);
    this.malla.position.y = (this.alto * sy) / 2 - this.alto * 0.02 + y;
    this.malla.rotation.z = giro;
  }
}
