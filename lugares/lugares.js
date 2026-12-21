// Los 3 lugares propuestos para Quico. Cada uno devuelve: niebla, tomas de cámara y dónde va Quico.
import * as THREE from 'three';
import { caja, cilindro, esfera, plano, hilo, textura, madera, cartel, bombilla, mat } from './piezas.js';

// ---------------------------------------------------------------- 1. EL DESVÁN
function desvan(s) {
  const fondo = '#1a1311';
  const suelo = madera('#7a4b2c', '#4a2a16', 10); suelo.wrapS = suelo.wrapT = THREE.RepeatWrapping; suelo.repeat.set(2, 2);
  plano(s, 8, 8, mat('#ffffff', { map: suelo }), 0, 0, 0, [-Math.PI / 2, 0, 0]);
  const pared = madera('#b98a5e', '#6e4a2c', 6); pared.wrapS = pared.wrapT = THREE.RepeatWrapping;
  const mPared = mat('#ffffff', { map: pared });
  // paredes laterales bajas y techo inclinado
  caja(s, 0.1, 2.2, 8, mPared, -4, 1.1, 0); caja(s, 0.1, 2.2, 8, mPared, 4, 1.1, 0);
  const ang = Math.atan2(2.3, 4), largo = Math.hypot(4, 2.3);
  caja(s, largo, 0.1, 8, mPared, -2, 3.35, 0, [0, 0, ang]);
  caja(s, largo, 0.1, 8, mPared, 2, 3.35, 0, [0, 0, -ang]);
  // pared del fondo con forma de casita
  const forma = new THREE.Shape();
  forma.moveTo(-4, 0); forma.lineTo(4, 0); forma.lineTo(4, 2.2); forma.lineTo(0, 4.5); forma.lineTo(-4, 2.2); forma.lineTo(-4, 0);
  const hueco = new THREE.Path(); hueco.absarc(0, 3.2, 0.55, 0, Math.PI * 2, true); forma.holes.push(hueco);
  const fondoPared = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.1, bevelEnabled: false }), mPared);
  fondoPared.position.z = -4.05; fondoPared.receiveShadow = true; s.add(fondoPared);
  // ventana redonda con la luna
  const marco = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 12, 48), mat('#3b2414')); marco.position.set(0, 3.2, -3.95); s.add(marco);
  caja(s, 1.1, 0.05, 0.05, '#3b2414', 0, 3.2, -3.97); caja(s, 0.05, 1.1, 0.05, '#3b2414', 0, 3.2, -3.97);
  plano(s, 1.2, 1.2, new THREE.MeshBasicMaterial({ color: '#3d6bd6' }), 0, 3.2, -4.3);
  esfera(s, 0.18, new THREE.MeshBasicMaterial({ color: '#fff6d8' }), 0.22, 3.38, -4.25);
  const luna = new THREE.DirectionalLight('#7fa8ff', 1.6);
  luna.position.set(0, 5.5, -9); luna.target.position.set(0, 0, 1); luna.castShadow = true;
  luna.shadow.mapSize.set(2048, 2048); Object.assign(luna.shadow.camera, { left: -5, right: 5, top: 6, bottom: -6 }); luna.shadow.bias = -0.001;
  s.add(luna, luna.target);
  // vigas
  for (const z of [-2.6, 0, 2.6]) {
    caja(s, 5.2, 0.18, 0.2, '#4a2c18', 0, 3.1, z);
    caja(s, largo, 0.16, 0.18, '#4a2c18', -2, 3.3, z, [0, 0, ang]);
    caja(s, largo, 0.16, 0.18, '#4a2c18', 2, 3.3, z, [0, 0, -ang]);
  }
  // mesa de trabajo
  caja(s, 2.0, 0.08, 0.9, '#6b3f22', 1.4, 0.85, -3.0);
  for (const [dx, dz] of [[-0.9, -0.38], [0.9, -0.38], [-0.9, 0.38], [0.9, 0.38]]) caja(s, 0.08, 0.85, 0.08, '#4a2a16', 1.4 + dx, 0.42, -3.0 + dz);
  const colores = ['#c0392b', '#2e86de', '#27ae60', '#f1c40f', '#8e44ad'];
  colores.forEach((c, i) => caja(s, 0.32, 0.07, 0.24, c, 0.8, 0.93 + i * 0.07, -3.1, [0, i * 0.2, 0]));
  plano(s, 0.5, 0.36, mat('#f5f0e1'), 1.55, 0.895, -2.85, [-Math.PI / 2, 0, 0.2]);
  // lupa
  const lupa = new THREE.Group(); lupa.position.set(1.9, 0.93, -2.8); lupa.rotation.set(-Math.PI / 2, 0, 0.6); s.add(lupa);
  lupa.add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 12, 32), mat('#d4a017', { metalness: 0.6, roughness: 0.3 })));
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.25, 12), mat('#3b2414')); mango.position.set(0, -0.25, 0); lupa.add(mango);
  bombilla(s, 1.3, 2.1, -2.7, '#ffc477', 22, 10, true, 3.2);
  // tablero de corcho con hilos rojos
  const corcho = caja(s, 0.06, 1.3, 2.0, '#b07b4a', -3.92, 1.5, -1.6);
  const notas = [[1.85, -2.3], [1.2, -2.2], [1.6, -1.6], [1.15, -1.25], [1.8, -0.9], [1.4, -0.75]];
  notas.forEach(([y, z], i) => plano(s, 0.3, 0.24, mat(i % 2 ? '#fff3b0' : '#f8f8f2'), -3.88, y, z, [0, Math.PI / 2, (i % 3 - 1) * 0.08]));
  for (let i = 0; i < notas.length - 1; i++) hilo(s, [-3.86, notas[i][0] + 0.08, notas[i][1]], [-3.86, notas[i + 1][0] + 0.08, notas[i + 1][1]], 0.008, mat('#d62828', { emissive: '#5a0000' }));
  // globo terráqueo, baúl, libros en el suelo, alfombra
  cilindro(s, 0.05, 0.18, 0.9, '#3b2414', -2.7, 0.45, -3.0);
  const mapa = textura(512, 256, (g, w, h) => { g.fillStyle = '#2e7fc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5fbf5f';
    for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse((i * 97) % w, 60 + (i * 53) % 140, 40, 26, i, 0, 7); g.fill(); } });
  esfera(s, 0.3, mat('#ffffff', { map: mapa }), -2.7, 1.2, -3.0).rotation.z = 0.4;
  caja(s, 1.1, 0.6, 0.6, '#7a3b1e', 3.0, 0.3, -0.5); caja(s, 1.12, 0.08, 0.62, '#d4a017', 3.0, 0.45, -0.5);
  [0, 1, 2, 3].forEach(i => caja(s, 0.4, 0.08, 0.3, colores[(i + 2) % 5], -3.2, 0.04 + i * 0.08, 0.6, [0, i * 0.3, 0]));
  const alfombra = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), mat('#8c2f39')); alfombra.rotation.x = -Math.PI / 2; alfombra.position.set(0, 0.01, -0.6); alfombra.receiveShadow = true; s.add(alfombra);
  s.add(new THREE.HemisphereLight('#ffd9a8', '#1c2340', 0.35));
  return {
    fondo, niebla: new THREE.Fog(fondo, 7, 18),
    quico: { pos: [-0.3, 0, -0.9], cara: 'curioso' },
    tomas: {
      lejos: { cam: [2.6, 2.3, 5.2], mira: [0, 1.4, -1.6], fov: 62 },
      cerca: { cam: [0.4, 1.25, 1.3], mira: [-0.1, 1.15, -1.2], fov: 45 },
    },
  };
}

// ---------------------------------------------------------------- 2. LA CALLE DE NOCHE
function ventanas(semilla) {
  let r = semilla; const azar = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  return textura(256, 512, (g, w, h) => {
    g.fillStyle = '#20243a'; g.fillRect(0, 0, w, h);
    for (let y = 16; y < h - 20; y += 40) for (let x = 14; x < w - 20; x += 46) {
      const v = azar(); g.fillStyle = v > 0.72 ? '#ffcf73' : v > 0.62 ? '#9fd3ff' : '#0e1120';
      g.fillRect(x, y, 28, 24);
    }
  });
}
function calle(s) {
  const fondo = '#0b1630';
  plano(s, 7, 80, mat('#1c2233', { roughness: 0.35, metalness: 0.35 }), 0, 0, -30, [-Math.PI / 2, 0, 0]);
  for (let z = 2; z > -60; z -= 5) plano(s, 0.18, 2.2, mat('#d9d2a6'), 0, 0.005, z, [-Math.PI / 2, 0, 0]);
  caja(s, 3, 0.18, 80, '#3a3f52', -5, 0.09, -30); caja(s, 3, 0.18, 80, '#3a3f52', 5, 0.09, -30);
  const colores = ['#2c3e66', '#5a2d4f', '#2f4f4f', '#4b3b6b', '#3d3557'];
  for (let i = 0; i < 9; i++) {
    for (const lado of [-1, 1]) {
      const alto = 7 + ((i * 7 + (lado > 0 ? 3 : 0)) % 6) * 1.4, z = 4 - i * 7.2;
      const t = ventanas(i * 31 + (lado > 0 ? 7 : 1)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, alto / 6);
      const m = new THREE.MeshStandardMaterial({ color: colores[(i + (lado > 0)) % 5], map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 1.2, roughness: 0.9 });
      caja(s, 4, alto, 7, m, lado * 8.5, alto / 2, z);
    }
  }
  // quiosco de Quico
  const k = new THREE.Group(); k.position.set(4.3, 0.18, -1.2); s.add(k);
  caja(k, 1.8, 1.0, 1.4, '#b83227', 0, 0.5, 0);
  caja(k, 1.8, 0.1, 1.5, '#e8d9b5', 0, 1.05, 0.03);
  for (const x of [-0.85, 0.85]) caja(k, 0.1, 1.1, 0.1, '#7a1f17', x, 1.6, 0.6);
  caja(k, 1.8, 1.1, 0.1, '#7a1f17', 0, 1.6, -0.65);
  [0, 1, 2, 3].forEach(i => caja(k, 0.3, 0.4, 0.05, ['#f1c40f', '#2e86de', '#27ae60', '#f5f0e1'][i], -0.6 + i * 0.4, 1.5, -0.58));
  const rayas = textura(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f5f0e1' : '#e74c3c'; g.fillRect(i * 32, 0, 32, h); } });
  caja(k, 2.1, 0.06, 0.9, mat('#ffffff', { map: rayas }), 0, 2.2, 0.75, [0.35, 0, 0]);
  const rotulo = cartel('QUICO INVESTIGA', { w: 1024, h: 200, fondo: '#151515', color: '#ffe27a', fuente: 'bold 110px Inter, sans-serif', borde: '#ffe27a' });
  caja(k, 2.0, 0.42, 0.08, new THREE.MeshStandardMaterial({ map: rotulo, emissiveMap: rotulo, emissive: '#ffffff', emissiveIntensity: 1.6 }), 0, 2.55, 0.35);
  const luzQ = new THREE.PointLight('#ffd27a', 2.5, 4, 1.5); luzQ.position.set(0, 1.7, 0.3); k.add(luzQ);
  // farola junto al quiosco
  cilindro(s, 0.06, 0.09, 4.2, '#20232c', 3.7, 2.1, 1.2);
  caja(s, 0.9, 0.08, 0.08, '#20232c', 3.3, 4.15, 1.2);
  cilindro(s, 0.12, 0.28, 0.3, '#20232c', 2.85, 4.0, 1.2);
  esfera(s, 0.13, new THREE.MeshStandardMaterial({ color: '#ffd08a', emissive: '#ffd08a', emissiveIntensity: 8 }), 2.85, 3.85, 1.2);
  const foco = new THREE.SpotLight('#ffcf80', 45, 14, 0.8, 0.7, 1.5);
  foco.position.set(2.85, 3.8, 1.2); foco.target.position.set(2.1, 0, -0.2); foco.castShadow = true; foco.shadow.mapSize.set(2048, 2048); foco.shadow.bias = -0.0015;
  s.add(foco, foco.target);
  // neón
  const neon = cartel('ABIERTO 24 H', { w: 1024, h: 200, fondo: '#1a0820', color: '#ff4fd8', fuente: 'bold 120px Inter, sans-serif', borde: '#ff4fd8' });
  caja(s, 2.4, 0.5, 0.08, new THREE.MeshStandardMaterial({ map: neon, emissiveMap: neon, emissive: '#ffffff', emissiveIntensity: 2.5 }), -6.4, 3.2, -6, [0, Math.PI / 2, 0]);
  const rosa = new THREE.PointLight('#ff4fd8', 12, 8, 1.5); rosa.position.set(-5.6, 3.0, -6); s.add(rosa);
  const luna = new THREE.DirectionalLight('#6f8dff', 0.9); luna.position.set(6, 12, -10); luna.castShadow = true;
  luna.shadow.mapSize.set(2048, 2048); Object.assign(luna.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); s.add(luna);
  s.add(new THREE.HemisphereLight('#3b4f9a', '#100812', 0.5));
  return {
    fondo, niebla: new THREE.Fog(fondo, 10, 55),
    quico: { pos: [2.2, 0, -0.1], cara: 'picaro' },
    tomas: {
      lejos: { cam: [-0.8, 3.4, 8], mira: [2.0, 1.4, -3], fov: 62 },
      cerca: { cam: [0.5, 1.3, 2.9], mira: [2.6, 1.35, -0.7], fov: 45 },
    },
  };
}

// ---------------------------------------------------------------- 3. EL ARCHIVO INFINITO
function archivo(s) {
  const fondo = '#0c1712';
  const suelo = madera('#4a2c1a', '#2a170c', 12); suelo.wrapS = suelo.wrapT = THREE.RepeatWrapping; suelo.repeat.set(1, 8);
  plano(s, 6, 60, mat('#ffffff', { map: suelo }), 0, 0, -25, [-Math.PI / 2, 0, 0]);
  plano(s, 1.6, 60, mat('#8c1c24'), 0, 0.01, -25, [-Math.PI / 2, 0, 0]);
  plano(s, 6, 60, mat('#16110d'), 0, 3.8, -25, [Math.PI / 2, 0, 0]);
  const cajones = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#6b4226'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const px = x * 128, py = y * 128; g.fillStyle = '#7e5131'; g.fillRect(px + 8, py + 8, 112, 112);
      g.strokeStyle = '#2a170c'; g.lineWidth = 6; g.strokeRect(px + 8, py + 8, 112, 112);
      g.fillStyle = '#f2e6c8'; g.fillRect(px + 40, py + 34, 48, 24);
      g.fillStyle = '#d4a017'; g.beginPath(); g.arc(px + 64, py + 84, 9, 0, 7); g.fill();
    }
  });
  cajones.wrapS = cajones.wrapT = THREE.RepeatWrapping; cajones.repeat.set(8, 2.5);
  const mC = mat('#ffffff', { map: cajones });
  for (const lado of [-1, 1]) caja(s, 0.8, 3.6, 50, mC, lado * 2.6, 1.8, -22);
  // escalera con ruedas apoyada a la izquierda
  hilo(s, [-1.9, 0, -3.2], [-2.15, 3.4, -3.6], 0.035, '#a0703f'); hilo(s, [-1.9, 0, -4.0], [-2.15, 3.4, -4.4], 0.035, '#a0703f');
  for (let i = 1; i < 9; i++) { const f = i / 9; hilo(s, [-1.9 - 0.25 * f, 3.4 * f, -3.2 - 0.4 * f], [-1.9 - 0.25 * f, 3.4 * f, -4.0 - 0.4 * f], 0.02, '#a0703f'); }
  // mesa de lectura con lámpara verde
  caja(s, 1.6, 0.07, 0.8, '#5a341c', 0, 0.8, -3.0);
  for (const [dx, dz] of [[-0.7, -0.32], [0.7, -0.32], [-0.7, 0.32], [0.7, 0.32]]) caja(s, 0.07, 0.8, 0.07, '#3a2010', dx, 0.4, -3.0 + dz);
  cilindro(s, 0.02, 0.02, 0.35, '#d4a017', 0.4, 1.0, -3.15);
  const pantalla = cilindro(s, 0.16, 0.16, 0.12, mat('#1e7a46', { emissive: '#0b3d22' }), 0.4, 1.2, -3.1, [Math.PI / 2, 0, 0], 24);
  pantalla.scale.set(1, 1, 0.5);
  const verde = new THREE.PointLight('#fff0c0', 6, 4, 1.5); verde.position.set(0.4, 1.05, -3.05); verde.castShadow = true; s.add(verde);
  for (let i = 0; i < 5; i++) plano(s, 0.2, 0.28, mat('#f2e6c8'), -0.4 + i * 0.12, 0.84 + i * 0.002, -2.9, [-Math.PI / 2, 0, i * 0.3]);
  caja(s, 0.4, 0.2, 0.5, '#7e5131', -0.5, 0.94, -3.1);
  // lámparas colgantes a lo largo del pasillo
  for (let i = 0; i < 8; i++) {
    const z = 1 - i * 5.5;
    cilindro(s, 0.05, 0.3, 0.22, mat('#1e7a46'), 0, 3.0, z);
    const l = bombilla(s, 0, 2.86, z, '#ffc477', i < 3 ? 22 : 14, 9, true, 3.8);
    l.castShadow = i < 2;
  }
  // puerta azul al fondo (luz fría)
  plano(s, 1.4, 2.6, new THREE.MeshBasicMaterial({ color: '#4fa3ff' }), 0, 1.3, -46.8);
  const azul = new THREE.PointLight('#4fa3ff', 30, 20, 1.2); azul.position.set(0, 1.6, -45); s.add(azul);
  s.add(new THREE.HemisphereLight('#ffd9a8', '#0d1f2a', 0.25));
  return {
    fondo, niebla: new THREE.Fog(fondo, 8, 40),
    quico: { pos: [0.55, 0, -1.3], cara: 'sorpresa' },
    tomas: {
      lejos: { cam: [0.6, 2.9, 6.5], mira: [0, 1.3, -10], fov: 58 },
      cerca: { cam: [-0.5, 1.25, 1.2], mira: [0.6, 1.15, -1.6], fov: 45 },
    },
  };
}

export const LUGARES = {
  desvan: { nombre: 'El desván-laboratorio', crear: desvan },
  calle: { nombre: 'La calle de noche (con su quiosco)', crear: calle },
  archivo: { nombre: 'El archivo infinito', crear: archivo },
};
