// Objetos propios de "La bombilla que nadie enchufó": el cable cortado, el calcetín, el cubo,
// las notas del tablero, el brillo de la bombilla según la luz y la ventana-faro del final.
import * as THREE from 'three';
import { textura, mat } from '../lib/lugares/piezas.js';
import { clamp } from '../lib/motor/util.js';

const golpe = (t, t0, dur = 0.22) => {
  const k = clamp((t - t0) / dur, 0, 1);
  return k === 0 ? 0.0001 : 1 + Math.sin(k * Math.PI) * 0.3;
};
const visible = (t, desde, hasta) => (t < desde || t >= hasta ? 0.0001 : golpe(t, desde));

// Ambientes de luz de esta historia (multiplican las luces del desván)
export const AMBIENTES = {
  normal: { bombilla: 0.45, luna: 0.8, relleno: 1.0, niebla: '#1a1311', exposicion: 1.1 },
  noche: { bombilla: 0.35, luna: 1.3, relleno: 0.75, niebla: '#12101f', exposicion: 1.0 },
  bostezo: { bombilla: 0.08, luna: 0.2, relleno: 0.2, niebla: '#05060d', exposicion: 0.6 },   // la luz baja cuando bosteza
  pregunta: { bombilla: 0.75, luna: 0.6, relleno: 1.2, niebla: '#2b1a0f', exposicion: 1.12 },  // y sube con cada pregunta
  maximo: { bombilla: 4, luna: 0.4, relleno: 2.6, niebla: '#fff1cf', exposicion: 2.0 },         // ¡más que nunca!
};

export const PUNTOS = {
  bombilla: [1.3, 2.1, -2.7],
  corte: [1.3, 2.66, -2.7],
  bajoCubo: [1.3, 1.98, -2.7],
  dosAlaVez: [0.82, 1.55, -2.2],          // Quico y la bombilla en la misma toma
  notaBostezo: [-3.84, 1.6, -2.05],
  notaPregunta: [-3.84, 1.45, -1.1],
};

// La bombilla: cable cortado que no llega al techo, casquillo, calcetín, cubo y brillo que sigue a la luz
export function bombillaMagica(s, lugar, { soplo, calcetin, cubo, quitar }) {
  const luz = lugar.luces.bombilla, g = luz.parent;
  const [cableLargo, bulbo] = g.children;           // bombilla() pone primero el cable y luego el cristal
  cableLargo.visible = false;
  const negro = mat('#151515', { roughness: 0.6 });
  // cable corto que acaba cortado en el aire, con los hilos de cobre al descubierto
  const [x, y, z] = PUNTOS.bombilla;
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.5, 8), negro); cable.position.set(x, y + 0.37, z); g.add(cable);
  for (const [dx, dz, inc] of [[0.006, 0, 0.5], [-0.005, 0.004, -0.4], [0, -0.006, 0.2]]) {
    const cobre = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 6), mat('#d27d2d', { metalness: 0.8, roughness: 0.3 }));
    cobre.position.set(x + dx, y + 0.64, z + dz); cobre.rotation.z = inc; g.add(cobre);
  }
  const casquillo = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.08, 16), mat('#8a8f98', { metalness: 0.8, roughness: 0.35 }));
  casquillo.position.set(x, y + 0.11, z); g.add(casquillo);

  // calcetín de rayas: la luz lo atraviesa
  const rayas = textura(64, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f5f0e1' : '#c0392b'; c.fillRect(0, i * 16, w, 16); } });
  const matCalcetin = new THREE.MeshStandardMaterial({ map: rayas, emissiveMap: rayas, emissive: '#ffffff', emissiveIntensity: 0.8, roughness: 0.9 });
  const calc = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.1, 6, 16), matCalcetin); calc.position.set(x, y - 0.01, z); g.add(calc);
  // cubo boca abajo: la luz se escapa por debajo
  const lata = mat('#7f8c8d', { metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide });
  const balde = new THREE.Group(); balde.position.set(x, y - 0.02, z); g.add(balde);
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.28, 24, 1, true), lata); cuerpo.castShadow = true; balde.add(cuerpo);
  const fondo = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), lata); fondo.rotation.x = -Math.PI / 2; fondo.position.y = 0.14; balde.add(fondo);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 6, 24, Math.PI), lata); asa.position.y = 0.02; asa.rotation.y = 0.3; balde.add(asa);
  const escape = new THREE.Mesh(new THREE.CircleGeometry(0.185, 24), new THREE.MeshBasicMaterial({ color: '#fff0b8' }));
  escape.rotation.x = Math.PI / 2; escape.position.y = -0.135; balde.add(escape);

  bulbo.scale.set(1, 1.25, 1);
  luz.position.y = PUNTOS.bombilla[1];               // la luz, dentro del cristal (si no, lo quema por fuera)                       // forma de pera
  const base = 1.5, fuerza0 = 22;                    // brillo del cristal (bajo para que se vea su forma de cerca)
  return t => {
    // el cristal brilla tanto como la luz que da (baja al bostezar, sube con las preguntas)
    const f = clamp(luz.intensity / fuerza0 / 0.45, 0.1, 9);   // 1 = luz normal de esta historia
    bulbo.material.emissiveIntensity = base * f;
    matCalcetin.emissiveIntensity = 0.5 + f * 0.6;
    // al soplar, la bombilla se balancea mucho
    const ds = t - soplo;
    if (ds > 0) g.position.x += Math.sin(ds * 9) * 0.13 * Math.exp(-ds * 1.6);
    calc.scale.setScalar(visible(t, calcetin, cubo + 0.1));
    balde.scale.setScalar(visible(t, cubo, quitar));
  };
}

// Notas del tablero: "BOSTEZO = − LUZ" y "PREGUNTA = + LUZ"
function dibujoNota(tipo) {
  return textura(320, 260, (c, w, h) => {
    c.fillStyle = '#fbf6e4'; c.fillRect(0, 0, w, h);
    c.lineWidth = 9; c.strokeStyle = '#151515'; c.lineCap = 'round';
    c.save(); c.translate(w / 2, 100);
    if (tipo === 'bostezo') {
      c.fillStyle = '#f6d7b8'; c.beginPath(); c.arc(0, 0, 62, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.arc(-24, -14, 12, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(24, -14, 12, Math.PI, 0); c.stroke();   // ojos cerrados
      c.fillStyle = '#5a1a1a'; c.beginPath(); c.ellipse(0, 26, 18, 24, 0, 0, 7); c.fill(); c.stroke();                      // boca de bostezo
      c.fillStyle = '#151515'; c.font = '900 44px Inter, sans-serif'; c.fillText('z', 70, -30); c.font = '900 30px Inter, sans-serif'; c.fillText('z', 98, -58);
    } else {
      c.fillStyle = '#ffe14d'; c.font = '900 150px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.strokeText('?', 0, 6); c.fillText('?', 0, 6);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * 78, Math.sin(a) * 78); c.lineTo(Math.cos(a) * 100, Math.sin(a) * 100); c.stroke(); }
    }
    c.restore();
    c.fillStyle = tipo === 'bostezo' ? '#2e5c8a' : '#c0392b'; c.font = '900 38px Inter, sans-serif'; c.textAlign = 'center';
    c.fillText(tipo === 'bostezo' ? 'BOSTEZO = − LUZ' : 'PREGUNTA = + LUZ', w / 2, h - 22);
  });
}

export function notasDeLaLuz(s, aparece) {
  const notas = [['bostezo', PUNTOS.notaBostezo, 0.08], ['pregunta', PUNTOS.notaPregunta, -0.06]].map(([tipo, [x, y, z], giro]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.34), mat('#ffffff', { map: dibujoNota(tipo) }));
    m.position.set(x, y, z); m.rotation.set(0, Math.PI / 2, giro); s.add(m);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), mat('#d62828')); ch.position.set(x + 0.01, y + 0.15, z); s.add(ch);
    return { m, ch, t: aparece[tipo] };
  });
  return t => notas.forEach(n => { n.m.scale.setScalar(golpe(t, n.t)); n.ch.visible = t > n.t + 0.1; });
}

// La ventana redonda del desván vista desde la calle: brilla como un faro y su haz barre el pueblo
export const VENTANA_CALLE = [6.42, 6.0, -10.5];
export function ventanaFaro(s) {
  const [x, y, z] = VENTANA_CALLE;
  const g = new THREE.Group(); g.position.set(x, y, z); s.add(g);
  const marco = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 12, 48), mat('#3b2414')); marco.rotation.y = Math.PI / 2; g.add(marco);
  const cristal = new THREE.Mesh(new THREE.CircleGeometry(0.6, 40), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffe08a', emissiveIntensity: 0.85 }));
  cristal.rotation.y = -Math.PI / 2; cristal.position.x = -0.02; g.add(cristal);
  for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.2, 0.05), mat('#3b2414')); b.rotation.x = r; b.position.x = -0.04; g.add(b); }
  const sombra = mat('#1a1210');
  const cabeza = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), sombra); cabeza.rotation.y = -Math.PI / 2; cabeza.position.set(-0.05, -0.12, 0.12); g.add(cabeza);
  for (const dz of [-0.1, 0, 0.1]) { const pico = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 3), sombra); pico.position.set(-0.05, 0.1, 0.12 + dz); g.add(pico); }   // el pelo de punta
  const cuerpo = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24, 0, Math.PI), sombra); cuerpo.rotation.y = -Math.PI / 2; cuerpo.position.set(-0.05, -0.62, 0.12); g.add(cuerpo);
  const luz = new THREE.PointLight('#ffd890', 5, 12, 1.6); luz.position.x = -0.8; g.add(luz);
  // el haz de faro: un cono de luz suave que sale de la ventana y se mueve
  const largo = 16, geo = new THREE.ConeGeometry(2.2, largo, 32, 1, true); geo.translate(0, -largo / 2, 0);
  const haz = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffe7a3', transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  const giro = new THREE.Group(); g.add(giro); haz.rotation.z = -Math.PI / 2; giro.add(haz);
  return t => {
    giro.rotation.y = Math.sin(t * 0.9) * 0.55; giro.rotation.z = -0.12;
    cristal.material.emissiveIntensity = 0.85 + Math.sin(t * 6) * 0.12;
  };
}
