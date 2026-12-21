// LUZ: el ambiente cambia a medida que avanza la historia.
//
// Cada lugar trae sus luces con nombre (bombilla, luna, relleno...) y sus AMBIENTES:
//   ambientes.misterio = { bombilla: 0.4, luna: 1.6, relleno: 0.5, niebla: '#0e1424', exposicion: 0.95 }
// (los números multiplican la fuerza normal de cada luz).
// El plan de la historia dice cuándo cambiar: [{ t: 0, ambiente: 'calma' }, { t: 9, ambiente: 'misterio', cambio: 1.5 }]
import * as THREE from 'three';
import { claveEn, curvas, clamp, ondas } from './util.js';

export class Luz {
  constructor(lugar, plan, renderer, escena) {
    this.lugar = lugar; this.renderer = renderer; this.escena = escena;
    this.plan = [...plan].sort((a, b) => a.t - b.t);
    this.base = {};
    for (const [n, l] of Object.entries(lugar.luces)) this.base[n] = { i: l.intensity, color: l.color.clone() };
    this.c1 = new THREE.Color(); this.c2 = new THREE.Color();
  }

  valor(amb, n) { const v = this.lugar.ambientes[amb]?.[n]; return v === undefined ? 1 : v; }

  actualizar(t) {
    const P = this.plan, i = Math.max(0, claveEn(P, t));
    const ahora = P[i].ambiente, antes = P[Math.max(0, i - 1)].ambiente;
    const k = i === 0 ? 1 : curvas.suave(clamp((t - P[i].t) / (P[i].cambio ?? 1), 0, 1));
    for (const [n, l] of Object.entries(this.lugar.luces)) {
      const f = this.valor(antes, n) * (1 - k) + this.valor(ahora, n) * k;
      // las bombillas tiemblan un poquito, como una luz de verdad
      const vibra = n.startsWith('bombilla') ? 1 + ondas(t * 3, n.length) * 0.03 : 1;
      l.intensity = this.base[n].i * f * vibra;
    }
    const A = this.lugar.ambientes[antes] || {}, B = this.lugar.ambientes[ahora] || {};
    if (this.escena.fog && (A.niebla || B.niebla)) {
      this.c1.set(A.niebla || B.niebla); this.c2.set(B.niebla || A.niebla);
      this.escena.fog.color.copy(this.c1).lerp(this.c2, k);
      this.escena.background.copy(this.escena.fog.color);
    }
    this.renderer.toneMappingExposure = (A.exposicion ?? 1.1) * (1 - k) + (B.exposicion ?? 1.1) * k;
  }
}
