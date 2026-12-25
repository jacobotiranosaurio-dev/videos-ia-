// Objetos propios de "El reloj que va hacia atrás".
// Cada función los añade a la escena y devuelve animar(t) para que aparezcan o se muevan.
import * as THREE from 'three';
import { textura, cartel, mat } from '../lib/lugares/piezas.js';
import { clamp, lerp } from '../lib/motor/util.js';

// aparece con un golpe: de nada → más grande → su tamaño
export const golpe = (t, t0, dur = 0.22) => {
  const k = clamp((t - t0) / dur, 0, 1);
  return k === 0 ? 0.0001 : 1 + Math.sin(k * Math.PI) * 0.3;
};
const entre = (t, a, b) => (t >= a && t < b ? golpe(t, a) : 0.0001);

// ─── EL RELOJ de Mina (en el alféizar de su ventana). La aguja pequeña marca AÑOS:
// arriba un 7 rojo y, siguiendo las agujas, 10, 20, 30… 110. Va hacia atrás.
const R = 0.17;                                   // radio
export const RELOJ = { pos: [-6.25, 1.4, -4.0], giro: Math.PI / 2 - 0.35 };   // mira a la calle
// un punto de la esfera (en metros desde el centro: x a la derecha, y hacia arriba) en el mundo
export function puntoReloj(x = 0, y = 0, fuera = 0.05) {
  const [cx, cy, cz] = RELOJ.pos, g = RELOJ.giro;
  return [cx + Math.sin(g) * fuera + Math.cos(g) * x, cy + y, cz + Math.cos(g) * fuera - Math.sin(g) * x];
}
// en qué ángulo (grados, como las agujas) está una edad
const anguloDe = edad => (edad >= 10 ? edad / 10 * 30 : (edad - 7) / 3 * 30);
// edad que marca la aguja pequeña en el segundo t (claves [t, edad])
function edadEn(claves, t) {
  if (t <= claves[0][0]) return claves[0][1];
  for (let i = 1; i < claves.length; i++) if (t < claves[i][0]) {
    const [t0, e0] = claves[i - 1], [t1, e1] = claves[i];
    return lerp(e0, e1, (t - t0) / (t1 - t0));
  }
  return claves.at(-1)[1];
}
// dónde está la punta de la aguja pequeña (para mirar la huella)
export function puntaAguja(claves, t, r = 0.075) {
  const a = anguloDe(edadEn(claves, t)) * Math.PI / 180;
  return puntoReloj(Math.sin(a) * r, Math.cos(a) * r, 0.06);
}

function esfera() {
  return textura(512, 512, (g, w) => {
    const c = w / 2;
    g.fillStyle = '#f8f4e8'; g.beginPath(); g.arc(c, c, 250, 0, 7); g.fill();
    g.strokeStyle = '#151515'; g.lineWidth = 14; g.stroke();
    for (let i = 0; i < 60; i++) {   // rayitas de minutos
      const a = i * Math.PI / 30, r1 = i % 5 ? 222 : 212;
      g.lineWidth = i % 5 ? 3 : 6; g.beginPath(); g.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.lineTo(c + Math.sin(a) * 236, c - Math.cos(a) * 236); g.stroke();
    }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, n = i === 0 ? '7' : String(i * 10);
      g.fillStyle = i === 0 ? '#d62828' : '#151515';
      g.font = `900 ${i === 0 ? 74 : n.length > 2 ? 40 : 50}px Inter, sans-serif`;
      g.fillText(n, c + Math.sin(a) * 170, c - Math.cos(a) * 170 + 3);
    }
  });
}
function dibujoHuella() {
  return textura(128, 128, (g, w) => {
    g.strokeStyle = 'rgba(240,232,210,0.95)'; g.lineWidth = 5;
    for (let r = 8; r < 56; r += 10) { g.beginPath(); g.ellipse(w / 2, w / 2 + 4, r * 0.75, r, 0, 0.3, Math.PI * 2 - 0.3); g.stroke(); }
  });
}

export function relojAtras(s, lugar, { anos, huella, para, claves }) {
  lugar.objetos.reloj.visible = false;                 // el reloj pequeño de la calle se cambia por este
  const g = new THREE.Group(); g.position.set(...RELOJ.pos); g.rotation.y = RELOJ.giro; s.add(g);
  const oro = mat('#d4a017', { metalness: 0.5, roughness: 0.35 });
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.02, R + 0.02, 0.09, 40), oro); cuerpo.rotation.x = Math.PI / 2; cuerpo.castShadow = true; g.add(cuerpo);
  const cara = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshStandardMaterial({ map: esfera(), emissive: '#ffffff', emissiveMap: esfera(), emissiveIntensity: 0.25 })); cara.position.z = 0.047; g.add(cara);
  for (const dx of [-0.11, 0.11]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), oro); c.position.set(dx, R + 0.03, -0.01); g.add(c); }   // campanas
  for (const dx of [-0.1, 0.1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.06, 8), oro); p.position.set(dx, -R - 0.02, 0); g.add(p); }   // patas
  const aguja = (largo, ancho, color, z) => {
    const geo = new THREE.BoxGeometry(ancho, largo, 0.006); geo.translate(0, largo / 2 - 0.015, 0);
    const m = new THREE.Mesh(geo, mat(color)); m.position.z = z; g.add(m); return m;
  };
  const grande = aguja(0.14, 0.012, '#151515', 0.056);
  const pequena = aguja(0.095, 0.03, '#2b2b33', 0.052);
  const punta = new THREE.Mesh(new THREE.CircleGeometry(0.022, 20), mat('#2b2b33')); punta.position.set(0, 0.075, 0); pequena.add(punta);
  const marca = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.04), new THREE.MeshBasicMaterial({ map: dibujoHuella(), transparent: true, depthWrite: false }));
  marca.position.set(0, 0.07, 0.0045); pequena.add(marca);
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 16), oro); eje.rotation.x = Math.PI / 2; eje.position.z = 0.06; g.add(eje);
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.035), new THREE.MeshBasicMaterial({ map: cartel('AÑOS', { w: 256, h: 80, fondo: '#f8f4e8', color: '#d62828', fuente: '900 60px Inter, sans-serif', borde: null }) }));
  letrero.position.set(0, -0.075, 0.049); g.add(letrero);
  const vueltas = Math.max(1, Math.round(para * 0.55));          // la aguja grande gira hacia atrás y para justo arriba
  return t => {
    const ta = Math.min(t, para);
    grande.rotation.z = (vueltas * Math.PI * 2) * (ta / para);    // positivo = al revés que un reloj normal
    let a = anguloDe(edadEn(claves, t)) * Math.PI / 180;
    const dp = t - para; if (dp > 0 && dp < 0.6) a += Math.sin(dp * 30) * 0.12 * (1 - dp / 0.6);   // al pararse, tiembla
    pequena.rotation.z = -a;
    if (t > para && t - para < 0.25) g.rotation.z = Math.sin((t - para) * 50) * 0.04; else g.rotation.z = 0;
    letrero.scale.setScalar(golpe(t, anos));
    marca.scale.setScalar(golpe(t, huella));
  };
}

// ─── La puerta de Mina con su timbre (demasiado alto para una niña)
export const TIMBRE = [-6.42, 1.5, -1.55];
export function puertaDeMina(s) {
  const z = -2.35;
  const m = (c, o) => mat(c, o);
  const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 1.0), m('#2f6f8f')); puerta.position.set(-6.45, 1.23, z); puerta.receiveShadow = true; s.add(puerta);
  const marco = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.3, 1.2), m('#1d3b4a')); marco.position.set(-6.48, 1.3, z); s.add(marco);
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), m('#d4a017', { metalness: 0.6, roughness: 0.3 })); pomo.position.set(-6.36, 1.15, z + 0.35); s.add(pomo);
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), new THREE.MeshStandardMaterial({ map: cartel('MINA', { w: 300, h: 100, fondo: '#f4e9d0', color: '#151515', fuente: '900 64px Inter, sans-serif' }) }));
  placa.position.set(-6.39, 1.72, z); placa.rotation.y = Math.PI / 2; s.add(placa);
  const caja = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.08), m('#e8d9b5')); caja.position.set(TIMBRE[0] - 0.01, TIMBRE[1], TIMBRE[2]); s.add(caja);
  const boton = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16), new THREE.MeshStandardMaterial({ color: '#d62828', emissive: '#ff5a3a', emissiveIntensity: 0.6 }));
  boton.rotation.z = Math.PI / 2; boton.position.set(TIMBRE[0] + 0.01, TIMBRE[1], TIMBRE[2]); s.add(boton);
  const farolito = new THREE.PointLight('#ffc477', 10, 5, 1.5); farolito.position.set(-6.0, 2.6, z + 0.7); s.add(farolito);   // luz de la puerta
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffd08a', emissive: '#ffd08a', emissiveIntensity: 5 })); bola.position.set(-6.32, 2.6, z + 0.7); s.add(bola);
  const felpudo = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.9), m('#c0392b')); felpudo.rotation.x = -Math.PI / 2; felpudo.position.set(-6.0, 0.19, z); s.add(felpudo);
}

// ─── La lupa de Quico, delante del reloj
export function lupa(s, { desde, hasta }) {
  const g = new THREE.Group(); g.position.set(...puntoReloj(0.03, 0.02, 0.32)); g.rotation.set(0, RELOJ.giro, -0.25); s.add(g);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.016, 12, 40), mat('#3b2414')); g.add(aro);
  const cristal = new THREE.Mesh(new THREE.CircleGeometry(0.13, 40), new THREE.MeshStandardMaterial({ color: '#d9f3ff', transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2, depthWrite: false }));
  g.add(cristal);
  const brillo = new THREE.Mesh(new THREE.RingGeometry(0.085, 0.1, 24, 1, 2.0, 0.9), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }));
  brillo.position.z = 0.002; g.add(brillo);
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.22, 12), mat('#3b2414')); mango.position.set(0, -0.25, 0); g.add(mango);
  return t => { g.scale.setScalar(entre(t, desde, hasta)); g.position.y = puntoReloj(0, 0.02)[1] + Math.sin(t * 2.3) * 0.006; };
}

// ─── Banqueta para que Mina (niña) llegue al reloj
export const BANQUETA = { pos: [-5.85, -3.45], alto: 0.45 };
export function banqueta(s) {
  const [x, z] = BANQUETA.pos, h = BANQUETA.alto;
  const asiento = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 24), mat('#8c2f39')); asiento.position.set(x, 0.18 + h - 0.03, z); asiento.castShadow = true; s.add(asiento);
  for (const a of [0.4, 2.5, 4.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, h, 8), mat('#3b2414')); p.position.set(x + Math.cos(a) * 0.17, 0.18 + h / 2 - 0.03, z + Math.sin(a) * 0.17); s.add(p); }
}

// ─── La tarta de cumpleaños: primero con 80 velas, luego con 7
export const TARTA = [-5.15, 0.98, -4.3];
export function tarta(s, { aparece, siete }) {
  const [x, y, z] = TARTA;
  const mesa = new THREE.Group(); s.add(mesa);
  const tablero = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 28), mat('#e8d9b5')); tablero.position.set(x, 0.84, z); mesa.add(tablero);
  const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.66, 10), mat('#3b2414')); pata.position.set(x, 0.51, z); mesa.add(pata);
  const g = new THREE.Group(); g.position.set(x, 0.86, z); s.add(g);
  const piso = (r, h, y0, color) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), mat(color)); m.position.y = y0 + h / 2; m.castShadow = true; g.add(m); return y0 + h; };
  let arriba = piso(0.3, 0.1, 0, '#f3a6c4'); arriba = piso(0.3, 0.025, arriba, '#ffffff'); arriba = piso(0.22, 0.08, arriba, '#f3a6c4'); arriba = piso(0.22, 0.02, arriba, '#ffffff');
  const llama = new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ff9a2e', emissiveIntensity: 0.7 });
  const colores = ['#4aa3df', '#ffd23f', '#5cc46b', '#e74c3c', '#9b7fc4'];
  const vela = (px, pz, i) => {
    const v = new THREE.Group(); v.position.set(px, arriba, pz);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 6), mat(colores[i % 5])); c.position.y = 0.03; v.add(c);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), llama); f.scale.set(0.8, 1.4, 0.8); f.position.y = 0.075; v.add(f);
    g.add(v); return v;
  };
  const muchas = new THREE.Group(), pocas = new THREE.Group(); g.add(muchas, pocas);
  let n = 0;
  for (const [r, k] of [[0.19, 36], [0.14, 26], [0.085, 14], [0.03, 4]]) for (let i = 0; i < k; i++) {
    const a = i / k * Math.PI * 2 + r * 7; muchas.add(vela(Math.cos(a) * r, Math.sin(a) * r, n++));
  }
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; pocas.add(vela(Math.cos(a) * 0.12, Math.sin(a) * 0.12, i)); }
  const luz = new THREE.PointLight('#ffb347', 0, 3, 1.6); luz.position.set(x + 0.4, 1.9, z + 0.4); s.add(luz);
  return t => {
    const k = golpe(t, aparece);
    g.scale.setScalar(k); mesa.scale.setScalar(t >= aparece ? 1 : 0.0001);
    muchas.visible = t < siete; pocas.visible = t >= siete; pocas.scale.setScalar(golpe(t, siete));
    luz.intensity = t < aparece ? 0 : t < siete ? 0.35 + Math.sin(t * 13) * 0.04 : 0.2 + Math.sin(t * 11) * 0.02;
  };
}

// ─── Notas del tablero del desván: Mina cada día más pequeña, y la cuenta: 1 semana = bebé
export const NOTAS = { lunes: [-3.84, 1.68, -2.25], martes: [-3.84, 1.68, -1.75], ayer: [-3.84, 1.68, -1.25], bebe: [-3.84, 1.27, -1.75] };
function dibujoNota(cual) {
  return textura(300, 320, (c, w, h) => {
    c.fillStyle = '#fbf6e4'; c.fillRect(0, 0, w, h);
    c.lineWidth = 8; c.strokeStyle = '#151515'; c.lineCap = 'round'; c.lineJoin = 'round';
    const cara = (cx, cy, r, pelo, arrugas) => {
      c.fillStyle = pelo; c.beginPath(); c.arc(cx, cy, r * 1.12, Math.PI, 0); c.lineTo(cx + r * 1.12, cy + r * 0.7); c.lineTo(cx - r * 1.12, cy + r * 0.7); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#c98f65'; c.beginPath(); c.arc(cx, cy + r * 0.1, r, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#151515'; for (const d of [-0.35, 0.35]) { c.beginPath(); c.arc(cx + d * r, cy + r * 0.05, r * 0.09, 0, 7); c.fill(); }
      c.beginPath(); c.arc(cx, cy + r * 0.35, r * 0.3, 0.2, Math.PI - 0.2); c.stroke();
      if (arrugas) { c.lineWidth = 4; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(cx + d * r * 0.62, cy); c.lineTo(cx + d * r * 0.8, cy - r * 0.08); c.moveTo(cx + d * r * 0.62, cy + r * 0.14); c.lineTo(cx + d * r * 0.8, cy + r * 0.16); c.stroke(); } c.lineWidth = 8; }
    };
    c.textAlign = 'center';
    if (cual === 'bebe') {
      cara(w / 2, 120, 62, '#2b1d3a', false);
      c.fillStyle = '#f48fb1'; c.beginPath(); c.ellipse(w / 2, 162, 30, 18, 0, 0, 7); c.fill(); c.stroke();   // chupete
      c.beginPath(); c.arc(w / 2, 186, 14, 0, 7); c.stroke();
      c.fillStyle = '#d62828'; c.font = '900 44px Inter, sans-serif'; c.fillText('1 SEMANA', w / 2, 252); c.fillText('= BEBÉ', w / 2, 298);
    } else {
      const [r, pelo, arr, edad, dia] = { lunes: [70, '#d9d6e0', true, '80', 'LUNES'], martes: [56, '#2b1d3a', true, '40', 'MARTES'], ayer: [40, '#2b1d3a', false, '9', 'AYER'] }[cual];
      cara(w / 2, 200 - r, r, pelo, arr);
      c.fillStyle = '#d62828'; c.font = '900 64px Inter, sans-serif'; c.fillText(edad, w / 2, 262);
      c.fillStyle = '#2e5c8a'; c.font = '900 34px Inter, sans-serif'; c.fillText(dia, w / 2, 302);
    }
  });
}
export function notasDeMina(s, aparece) {
  const notas = Object.entries(NOTAS).map(([cual, [x, y, z]], i) => {
    const grande = cual === 'bebe';
    const m = new THREE.Mesh(new THREE.PlaneGeometry(grande ? 0.4 : 0.3, grande ? 0.43 : 0.32), mat('#ffffff', { map: dibujoNota(cual) }));
    m.position.set(x, y, z); m.rotation.set(0, Math.PI / 2, [0.06, -0.05, 0.08, -0.04][i]); s.add(m);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), mat('#d62828')); ch.position.set(x + 0.01, y + (grande ? 0.19 : 0.14), z); s.add(ch);
    return { m, ch, t: aparece[cual] };
  });
  return t => notas.forEach(n => { n.m.scale.setScalar(golpe(t, n.t)); n.ch.visible = t > n.t + 0.1; });
}
