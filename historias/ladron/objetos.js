// Objetos propios de "El ladrón que dejaba cosas" (fotos viejas, cosas de la mesa, la bolsa del final).
// Cada función los añade a la escena y devuelve animar(t, personajes) para que aparezcan o se muevan.
import * as THREE from 'three';
import { textura, mat } from '../lib/lugares/piezas.js';
import { clamp, lerp } from '../lib/motor/util.js';

// aparece con un golpe: de nada → más grande → su tamaño
export const golpe = (t, t0, dur = 0.22) => {
  const k = clamp((t - t0) / dur, 0, 1);
  return k === 0 ? 0.0001 : 1 + Math.sin(k * Math.PI) * 0.3;
};

// --- fotos viejas en el tablero (Don Tacho joven con su paraguas; Mina niña con su reloj)
function dibujoFoto(quien) {
  return textura(300, 340, (g, w, h) => {
    g.fillStyle = '#f4ead2'; g.fillRect(0, 0, w, h);                       // marco blanco de foto
    g.fillStyle = '#c9a66b'; g.fillRect(18, 18, w - 36, h - 90);            // foto sepia
    g.lineWidth = 7; g.strokeStyle = '#3a2614'; g.fillStyle = '#e8cf9c'; g.lineCap = 'round';
    g.save(); g.translate(w / 2, 150);
    if (quien === 'tacho') {
      g.fillStyle = '#7a1f17'; g.beginPath(); g.arc(-30, -70, 70, Math.PI, 0); g.closePath(); g.fill(); g.stroke();   // paraguas abierto
      g.beginPath(); g.moveTo(-30, -70); g.lineTo(-30, 10); g.stroke();
      g.fillStyle = '#e8cf9c'; g.beginPath(); g.arc(25, 0, 36, 0, 7); g.fill(); g.stroke();                              // cabeza
      g.beginPath(); g.moveTo(8, 12); g.quadraticCurveTo(25, 4, 42, 12); g.stroke();                                    // bigote joven
      g.fillStyle = '#5c3b1e'; g.fillRect(-3, -45, 56, 12); g.strokeRect(-3, -45, 56, 12);                              // sombrero
      g.fillRect(10, 36, 30, 60); g.strokeRect(10, 36, 30, 60);
      for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-110 + i * 26, -100 + (i % 3) * 30); g.lineTo(-118 + i * 26, -80 + (i % 3) * 30); g.stroke(); }  // lluvia
    } else {
      g.beginPath(); g.arc(0, -10, 34, 0, 7); g.fill(); g.stroke();                                                      // cabeza de niña
      g.beginPath(); g.arc(0, -52, 12, 0, 6); g.stroke();                                                                 // su rizo
      g.fillStyle = '#5c3b1e'; g.fillRect(-20, 26, 40, 60); g.strokeRect(-20, 26, 40, 60);
      g.fillStyle = '#d4a017'; g.beginPath(); g.arc(48, 50, 22, 0, 7); g.fill(); g.stroke();                              // el reloj en la mano
      g.fillStyle = '#f4ead2'; g.beginPath(); g.arc(48, 50, 13, 0, 7); g.fill();
    }
    g.restore();
    g.fillStyle = '#3a2614'; g.font = '900 34px Inter, sans-serif'; g.textAlign = 'center';
    g.fillText(quien === 'tacho' ? 'HACE 40 AÑOS' : 'MINA, 7 AÑOS', w / 2, h - 28);
  });
}

export function fotosViejas(s, aparece) {
  const sitios = { tacho: [1.03, -2.2, -0.06], mina: [1.0, -0.82, 0.07] };
  const fotos = Object.entries(sitios).map(([quien, [y, z, giro]]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.34), mat('#ffffff', { map: dibujoFoto(quien) }));
    m.position.set(-3.85, y, z); m.rotation.set(0, Math.PI / 2, giro); s.add(m);
    const chincheta = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), mat('#2e86de'));
    chincheta.scale.setScalar(0.6); chincheta.position.set(-3.835, y + 0.155, z); s.add(chincheta);
    return { m, chincheta, t: aparece[quien] };
  });
  return t => fotos.forEach(f => { f.m.scale.setScalar(golpe(t, f.t)); f.chincheta.visible = t > f.t + 0.1; });
}

// --- la mesa de vigilancia: linterna y bocadillo; al despertar, el bocadillo ya no está y hay unas gafas y una nota
function dibujoNota() {
  return textura(400, 280, (g, w, h) => {
    g.fillStyle = '#fbf6e4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#151515'; g.font = 'italic 900 64px Inter, sans-serif'; g.textAlign = 'center';
    g.fillText('AHORA TE', w / 2, 110); g.fillText('TOCA A TI', w / 2, 190);
    g.strokeStyle = '#c0392b'; g.lineWidth = 8; g.beginPath(); g.moveTo(90, 225); g.lineTo(310, 225); g.stroke();
  });
}

// La bombilla cuelga justo encima de la mesa: en los primeros planos de la mesa se baja mucho
export const AMBIENTES_MESA = {
  vigilia: { bombilla: 0.1, luna: 1.7, relleno: 0.9, niebla: '#0d1426', exposicion: 1.0 },
  manana: { bombilla: 0.22, luna: 0.6, relleno: 1.3, niebla: '#2b1a0f', exposicion: 1.05 },
  hallazgo: { bombilla: 0.18, luna: 0.5, relleno: 1.1, niebla: '#2b1a0f', exposicion: 1.05 },
};

export const MESA = { linterna: [1.15, 0.94, -2.72], bocadillo: [1.55, 0.95, -2.68], gafas: [2.18, 0.925, -2.64], nota: [0.8, 0.9, -2.72] };

export function cosasDeLaMesa(s, { linterna: tL, bocadillo: tB, despertar }) {
  const sobre = 0.89;   // altura de la mesa
  // linterna: tubo tumbado con el cristal encendido
  const lint = new THREE.Group(); lint.position.set(MESA.linterna[0], sobre + 0.05, MESA.linterna[2]); lint.rotation.y = 0.5; s.add(lint);
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.24, 20), mat('#c0392b', { roughness: 0.4 })); tubo.rotation.z = Math.PI / 2; tubo.castShadow = true; lint.add(tubo);
  const cabeza = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.048, 0.07, 20), mat('#20232c', { metalness: 0.5 })); cabeza.rotation.z = Math.PI / 2; cabeza.position.x = 0.15; lint.add(cabeza);
  const cristal = new THREE.Mesh(new THREE.CircleGeometry(0.056, 20), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffe48a', emissiveIntensity: 1.2 }));
  cristal.rotation.y = Math.PI / 2; cristal.position.x = 0.186; lint.add(cristal);
  // bocadillo: pan con lechuga y tomate
  const boca = new THREE.Group(); boca.position.set(MESA.bocadillo[0], sobre + 0.05, MESA.bocadillo[2]); boca.rotation.y = -0.4; s.add(boca);
  const pan = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.2, 6, 16), mat('#d9a25f', { roughness: 0.8 })); pan.rotation.z = Math.PI / 2; pan.scale.set(1, 1, 0.8); pan.castShadow = true; boca.add(pan);
  const lechuga = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.09), mat('#5cb85c')); lechuga.position.y = 0.005; boca.add(lechuga);
  const tomate = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.085), mat('#e74c3c')); tomate.position.y = 0.018; boca.add(tomate);
  // gafas pequeñas (las de Quico de niño)
  const gafas = new THREE.Group(); gafas.position.set(MESA.gafas[0], sobre + 0.035, MESA.gafas[2]); gafas.rotation.set(-0.35, 0.15, 0); s.add(gafas);
  const negro = mat('#151515', { roughness: 0.4 });
  for (const dx of [-0.055, 0.055]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 10, 32), negro); aro.position.x = dx; aro.castShadow = true; gafas.add(aro);
    const lente = new THREE.Mesh(new THREE.CircleGeometry(0.04, 24), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.15, roughness: 0.5 })); lente.position.x = dx; gafas.add(lente);
  }
  const puente = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.006, 8, 16, Math.PI), negro); gafas.add(puente);
  for (const dx of [-0.097, 0.097]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.1), negro); p.position.set(dx, 0, -0.05); gafas.add(p); }
  // la nota
  const nota = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.14), mat('#ffffff', { map: dibujoNota() }));
  nota.position.set(MESA.nota[0], sobre + 0.004, MESA.nota[2]); nota.rotation.set(-Math.PI / 2, 0, 0.12); nota.receiveShadow = true; s.add(nota);

  return t => {
    lint.scale.setScalar(golpe(t, tL));
    boca.scale.setScalar(t < despertar ? golpe(t, tB) : 0.0001);   // al despertar, ¡el bocadillo ha desaparecido!
    gafas.scale.setScalar(t < despertar ? 0.0001 : 1);
    nota.visible = t >= despertar;
  };
}

// --- la bolsa llena de cosas perdidas que lleva Quico al final
export function bolsaDeQuico(s) {
  const bolsa = new THREE.Group(); s.add(bolsa);
  const saco = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), mat('#8b5a2b', { roughness: 0.9 })); saco.scale.set(1, 1.15, 0.9); saco.castShadow = true; bolsa.add(saco);
  const nudo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.14, 12), mat('#6b4423')); nudo.position.y = 0.38; bolsa.add(nudo);
  const asoma1 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 8), mat('#c0392b')); asoma1.position.set(-0.08, 0.5, 0); asoma1.rotation.z = 0.4; bolsa.add(asoma1);   // un paraguas
  const asoma2 = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 8, 16), mat('#2e86de')); asoma2.position.set(0.1, 0.47, 0.02); bolsa.add(asoma2);              // un aro
  return (t, personajes) => {
    const g = personajes.quico.grupo.position;
    bolsa.position.set(g.x + 0.42, g.y + 0.62 + Math.abs(Math.sin(t * 7)) * 0.04, g.z + 0.05);
    bolsa.rotation.z = Math.sin(t * 7) * 0.08;
  };
}

// --- la luna cruza la ventana redonda mientras pasan las horas
export function lunaQueSeMueve(lugar, desde, hasta) {
  const b = lugar.objetos.lunaBola, y0 = b.position.y;
  return t => { const k = clamp((t - desde) / (hasta - desde), 0, 1); b.position.x = lerp(0.3, -0.32, k); b.position.y = y0 - Math.sin(k * Math.PI) * -0.06; };
}
