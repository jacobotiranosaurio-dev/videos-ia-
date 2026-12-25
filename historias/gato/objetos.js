// Objetos propios de "El gato que vuelve más gordo".
// Cada función los añade a la escena y devuelve animar(t) para que aparezcan o se muevan.
import * as THREE from 'three';
import { textura, cartel, mat } from '../lib/lugares/piezas.js';
import { clamp } from '../lib/motor/util.js';

// aparece con un golpe: de nada → más grande → su tamaño
export const golpe = (t, t0, dur = 0.22) => {
  const k = clamp((t - t0) / dur, 0, 1);
  return k === 0 ? 0.0001 : 1 + Math.sin(k * Math.PI) * 0.3;
};
const entre = (t, a, b = 1e9) => (t >= a && t < b ? golpe(t, a) : 0.0001);

// un cartel que siempre mira a la cámara (bocadillo con un nombre, un corazón…)
function bocadillo(s, texto, pos, ancho = 0.62, color = '#151515') {
  const w = Math.max(640, texto.length * 80);         // los nombres largos, en un cartel más ancho
  const tex = cartel(texto, { w, h: 170, fondo: '#fffdf2', color, fuente: '900 86px Inter, sans-serif', borde: '#151515' });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, color: '#c8c8c8', fog: false }));   // gris: así no deslumbra
  sp.position.set(...pos); sp.scale.set(ancho, ancho * 170 / w, 1); s.add(sp);
  return sp;
}

// ─── La puerta de Mina con su GATERA (en la acera izquierda, junto a su ventana)
export const GATERA = [-6.38, 0.36, -2.35];
export function puertaConGatera(s) {
  const z = -2.35;
  const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 1.0), mat('#2f6f8f')); puerta.position.set(-6.45, 1.23, z); s.add(puerta);
  const marco = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.3, 1.2), mat('#1d3b4a')); marco.position.set(-6.48, 1.3, z); s.add(marco);
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mat('#d4a017', { metalness: 0.6, roughness: 0.3 })); pomo.position.set(-6.36, 1.15, z + 0.35); s.add(pomo);
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), new THREE.MeshStandardMaterial({ map: cartel('MINA', { w: 300, h: 100, fondo: '#f4e9d0', color: '#151515', fuente: '900 64px Inter, sans-serif' }) }));
  placa.position.set(-6.38, 1.72, z); placa.rotation.y = Math.PI / 2; s.add(placa);
  // la gatera: un hueco pequeño con su trampilla
  const hueco = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.26), mat('#0b0d14')); hueco.position.set(-6.385, 0.36, z); hueco.rotation.y = Math.PI / 2; s.add(hueco);
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.24, 0.28), mat('#c9b48a')); tapa.position.set(-6.37, 0.36, z); s.add(tapa);
  const borde = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.02, 6, 4), mat('#151515')); borde.rotation.set(0, Math.PI / 2, Math.PI / 4); borde.scale.set(1, 0.85, 1); borde.position.set(-6.38, 0.36, z); s.add(borde);
  const farolito = new THREE.PointLight('#ffc477', 10, 5, 1.5); farolito.position.set(-6.0, 2.6, z + 0.7); s.add(farolito);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffd08a', emissive: '#ffd08a', emissiveIntensity: 5 })); bola.position.set(-6.32, 2.6, z + 0.7); s.add(bola);
  const felpudo = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.9), mat('#c0392b')); felpudo.rotation.x = -Math.PI / 2; felpudo.position.set(-6.0, 0.19, z); s.add(felpudo);
  return t => { tapa.rotation.z = Math.sin(t * 7) * 0.08; };
}

// ─── El cuenco de la dieta (tres bolitas) y el saco de pienso que Mina esconde
export const CUENCO = [-4.6, 0.24, -3.25];
export function dieta(s, { cuenco, saco, esconde }) {
  const g = new THREE.Group(); g.position.set(...CUENCO); s.add(g);
  const taza = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.1, 24, 1, true), mat('#4aa3df', { side: THREE.DoubleSide })); g.add(taza);
  const fondo = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), mat('#2e6f9c')); fondo.rotation.x = -Math.PI / 2; fondo.position.y = -0.045; g.add(fondo);
  for (const [x, z] of [[-0.04, 0.01], [0.03, -0.03], [0.02, 0.05]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), mat('#8b5a2b')); b.position.set(x, -0.025, z); g.add(b); }
  const pienso = new THREE.Group(); pienso.position.set(-5.1, 0.18, -3.75); s.add(pienso);
  const bolsa = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.18), mat('#e74c3c')); bolsa.position.y = 0.225; pienso.add(bolsa);
  const rot = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.12), new THREE.MeshStandardMaterial({ map: cartel('MIAU', { w: 260, h: 120, fondo: '#ffd23f', color: '#151515', fuente: '900 70px Inter, sans-serif' }) }));
  rot.position.set(0, 0.27, 0.091); pienso.add(rot); pienso.rotation.y = 0.9;
  return t => {
    g.scale.setScalar(entre(t, cuenco));
    // el saco aparece y, al esconderlo, se encoge y desaparece
    const k = t < esconde ? golpe(t, saco) : clamp(1 - (t - esconde) / 0.3, 0.0001, 1);
    pienso.scale.setScalar(k);
  };
}

// ─── La cornisa del tejado con tres ventanas: cada una con su vecino, su plato y su nombre
export const CORNISA = 3.6;                          // altura donde camina el gato
export const VENTANAS = [
  { z: -1.0, quien: 'senora', plato: 'sardinas', nombre: '«BIGOTES»' },
  { z: -5.5, quien: 'nino', plato: 'leche', nombre: '«¡PELUSA!»' },
  { z: -10.0, quien: 'panadero', plato: 'cruasan', nombre: '«COMANDANTE»' },
];
export const ventana = i => [6.42, CORNISA + 0.65, VENTANAS[i].z];
export const plato = i => [6.3, CORNISA + 0.08, VENTANAS[i].z - 0.3];
export const sitioGato = i => [6.18, VENTANAS[i].z + 0.42];
function comida(tipo) {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.03, 24), mat('#f4f1e8')); g.add(p);
  if (tipo === 'sardinas') for (let i = 0; i < 3; i++) {
    const pez = new THREE.Group(); pez.position.set(-0.05 + i * 0.05, 0.03, -0.06 + i * 0.06); pez.rotation.y = 0.4 + i * 0.5;
    const cu = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mat('#9fb3c8', { metalness: 0.1, roughness: 0.6 })); cu.scale.set(1.6, 0.4, 0.6); pez.add(cu);
    const co = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.05, 3), mat('#7f93a8')); co.rotation.z = Math.PI / 2; co.position.x = -0.1; pez.add(co);
    g.add(pez);
  }
  if (tipo === 'leche') {
    const taza = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.08, 24), mat('#e74c3c')); taza.position.y = 0.05; g.add(taza);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.105, 24), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.2 })); l.rotation.x = -Math.PI / 2; l.position.y = 0.085; g.add(l);
  }
  if (tipo === 'cruasan') {
    const c = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.04, 10, 20, Math.PI * 1.25), mat('#d99a3e')); c.rotation.x = -Math.PI / 2; c.position.y = 0.05; c.scale.set(1, 1, 1.2); g.add(c);
  }
  return g;
}
function silueta(quien) {
  const g = new THREE.Group(), m = mat('#1a1210');
  const cara = (r, y) => { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 24), m); c.position.y = y; g.add(c); };
  const cuerpo = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24, 0, Math.PI), m); cuerpo.position.y = -0.48; g.add(cuerpo);
  if (quien === 'senora') { cara(0.15, -0.05); cara(0.08, 0.14); }                                       // moño
  if (quien === 'nino') { cuerpo.scale.setScalar(0.7); cuerpo.position.y = -0.5; cara(0.12, -0.2); const g2 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.05), m); g2.position.set(0.06, -0.09, 0); g.add(g2); }   // gorra
  if (quien === 'panadero') { cara(0.15, -0.05); const gorro = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.24), m); gorro.position.y = 0.2; g.add(gorro); cara(0.13, 0.32); }
  g.rotation.y = -Math.PI / 2;
  return g;
}
export function tejado(s, { ventanas, comidas, nombres }) {
  const cornisa = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 13), mat('#8a8f9e')); cornisa.position.set(6.22, CORNISA - 0.06, -5.5); cornisa.receiveShadow = true; s.add(cornisa);
  const tejas = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 13), mat('#a5482f')); tejas.position.set(6.25, CORNISA + 1.65, -5.5); tejas.rotation.z = 0.35; s.add(tejas);
  const todo = VENTANAS.map((v, i) => {
    const g = new THREE.Group(); g.position.set(...ventana(i)); s.add(g);
    const cristal = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.95), new THREE.MeshStandardMaterial({ color: '#ffcf73', emissive: '#ffb347', emissiveIntensity: 0.0 }));
    cristal.rotation.y = -Math.PI / 2; g.add(cristal);
    for (const [w, h, y, z] of [[0.08, 1.05, 0, -0.46], [0.08, 1.05, 0, 0.46], [0.08, 0.08, 0.5, 0], [0.08, 0.08, -0.5, 0]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, w === h ? 1.0 : 0.08), mat('#3b2414')); b.position.set(-0.03, y, z); g.add(b);
    }
    const sil = silueta(v.quien); sil.position.set(-0.02, 0, 0.12); g.add(sil);
    const luz = new THREE.PointLight('#ffb347', 0, 3.5, 1.6); luz.position.set(-0.6, 0.1, 0); g.add(luz);
    const c = comida(v.plato); c.position.set(...plato(i)); s.add(c);
    const [x, z] = sitioGato(i);
    const b = bocadillo(s, v.nombre, [x - 0.2, CORNISA + 0.78, z + 0.07], v.nombre.length > 10 ? 0.66 : 0.5);
    return { cristal, luz, sil, c, b, i, bw: b.scale.x, bh: b.scale.y };
  });
  const animar = t => todo.forEach(o => {
    const enc = clamp((t - ventanas[o.i]) / 0.25, 0, 1);              // la ventana se enciende
    o.cristal.material.emissiveIntensity = 0.05 + enc * 0.22; o.luz.intensity = enc * 1.5;
    o.sil.scale.setScalar(t >= ventanas[o.i] ? 1 : 0.0001);
    o.c.scale.setScalar(entre(t, comidas[o.i]));
    const k = entre(t, nombres[o.i]); o.b.scale.set(o.bw * k, o.bh * k, 1);
  });
  // las letras grandes no tapan los bocadillos que se ven
  animar.evitar = t => todo.filter(o => t >= nombres[o.i]).map(o => ({ punto: o.b.position.toArray(), alto: 1.3 }));
  return animar;
}

// ─── Notas del tablero del desván: siete casas, siete nombres
export const NOMBRES = ['BIGOTES', 'PELUSA', 'COMANDANTE', 'MICHI', 'TIGRE', 'PANTUFLA', 'BOLITA'];
export const SITIOS_NOTAS = [[1.78, -2.3], [1.78, -1.85], [1.78, -1.4], [1.78, -0.95], [1.32, -2.07], [1.32, -1.62], [1.32, -1.17]].map(([y, z]) => [-3.84, y, z]);
function dibujoNota(n, nombre) {
  return textura(300, 300, (c, w, h) => {
    c.fillStyle = '#fbf6e4'; c.fillRect(0, 0, w, h);
    c.lineWidth = 7; c.strokeStyle = '#151515'; c.lineJoin = 'round';
    c.save(); c.translate(w / 2, 112);
    c.fillStyle = '#f39c34';
    c.beginPath(); c.moveTo(-58, -30); c.lineTo(-48, -92); c.lineTo(-14, -56); c.lineTo(14, -56); c.lineTo(48, -92); c.lineTo(58, -30); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 70, 58, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#151515'; for (const d of [-26, 26]) { c.beginPath(); c.arc(d, -6, 7, 0, 7); c.fill(); }
    c.fillStyle = '#e8738a'; c.beginPath(); c.moveTo(-8, 12); c.lineTo(8, 12); c.lineTo(0, 21); c.closePath(); c.fill();
    c.lineWidth = 4; for (const l of [-1, 1]) { c.beginPath(); c.moveTo(l * 34, 20); c.lineTo(l * 80, 12); c.moveTo(l * 34, 30); c.lineTo(l * 80, 34); c.stroke(); }
    c.restore();
    c.fillStyle = '#d62828'; c.font = `900 ${nombre.length > 8 ? 38 : 48}px Inter, sans-serif`; c.textAlign = 'center';
    c.fillText(nombre, w / 2, 230);
    c.fillStyle = '#2e5c8a'; c.font = '900 32px Inter, sans-serif'; c.fillText(`CASA ${n}`, w / 2, 278);
  });
}
export function notasDeNombres(s, aparece) {
  const notas = NOMBRES.map((nombre, i) => {
    const [x, y, z] = SITIOS_NOTAS[i];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), mat('#ffffff', { map: dibujoNota(i + 1, nombre) }));
    m.position.set(x, y, z); m.rotation.set(0, Math.PI / 2, [0.06, -0.05, 0.08, -0.04, 0.05, -0.07, 0.03][i]); s.add(m);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), mat('#d62828')); ch.position.set(x + 0.01, y + 0.13, z); s.add(ch);
    return { m, ch, t: aparece[i] };
  });
  return t => notas.forEach(n => { n.m.scale.setScalar(golpe(t, n.t)); n.ch.visible = t > n.t + 0.1; });
}

// ─── Un corazón que sale sobre Mina y el gato
export function corazon(s, pos, cuando) {
  const tex = textura(256, 256, (c) => {
    c.fillStyle = '#e8435a'; c.strokeStyle = '#151515'; c.lineWidth = 12; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(128, 214); c.bezierCurveTo(20, 140, 20, 50, 80, 50); c.bezierCurveTo(108, 50, 124, 72, 128, 88);
    c.bezierCurveTo(132, 72, 148, 50, 176, 50); c.bezierCurveTo(236, 50, 236, 140, 128, 214); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(82, 92, 14, 22, -0.5, 0, 7); c.fill();
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false })); sp.position.set(...pos); s.add(sp);
  return t => { const k = entre(t, cuando); sp.scale.setScalar(0.32 * k); sp.position.y = pos[1] + Math.max(0, t - cuando) * 0.06; };
}

// ─── La ventana redonda del desván de Quico vista desde la calle, con su repisa y un plato
export const VENTANA_QUICO = [6.42, 6.0, -10.5];
export const REPISA = VENTANA_QUICO[1] - 0.68;       // donde se sienta el gato
export const PLATO_QUICO = [6.28, REPISA + 0.03, -10.95];
export function ventanaDeQuico(s, { plato: cuandoPlato, nombre }) {
  const [x, y, z] = VENTANA_QUICO;
  const g = new THREE.Group(); g.position.set(x, y, z); s.add(g);
  const marco = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 12, 48), mat('#3b2414')); marco.rotation.y = Math.PI / 2; g.add(marco);
  const cristal = new THREE.Mesh(new THREE.CircleGeometry(0.6, 40), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffe08a', emissiveIntensity: 0.22 }));
  cristal.rotation.y = -Math.PI / 2; cristal.position.x = -0.02; g.add(cristal);
  for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.2, 0.05), mat('#3b2414')); b.rotation.x = r; b.position.x = -0.04; g.add(b); }
  const sombra = mat('#1a1210');
  const cabeza = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), sombra); cabeza.rotation.y = -Math.PI / 2; cabeza.position.set(-0.05, -0.05, -0.18); g.add(cabeza);
  for (const dz of [-0.1, 0, 0.1]) { const pico = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 3), sombra); pico.position.set(-0.05, 0.17, -0.18 + dz); g.add(pico); }   // el pelo de punta de Quico
  const cuerpo = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24, 0, Math.PI), sombra); cuerpo.rotation.y = -Math.PI / 2; cuerpo.position.set(-0.05, -0.55, -0.18); g.add(cuerpo);
  const luz = new THREE.PointLight('#ffd890', 1.2, 5, 1.6); luz.position.x = -0.8; g.add(luz);
  const repisa = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 1.5), mat('#6b3f22')); repisa.position.set(6.3, REPISA - 0.03, z); s.add(repisa);
  const c = comida('sardinas'); c.position.set(...PLATO_QUICO); s.add(c);
  const b = bocadillo(s, '«¡SEÑOR GATO!»', [6.1, y + 0.78, z + 0.3], 0.75, '#d62828');
  const [bw, bh] = [b.scale.x, b.scale.y];
  const animar = t => { c.scale.setScalar(entre(t, cuandoPlato)); const k = entre(t, nombre); b.scale.set(bw * k, bh * k, 1); };
  animar.evitar = t => (t >= nombre ? [{ punto: b.position.toArray(), alto: 1.6 }] : []);
  return animar;
}
