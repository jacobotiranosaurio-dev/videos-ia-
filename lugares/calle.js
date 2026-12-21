// LUGAR: la calle de noche del pueblo de Quico (con su quiosco, la puerta de Don Tacho y la ventana de Mina).
import * as THREE from 'three';
import { caja, cilindro, esfera, plano, textura, cartel, mat } from './piezas.js';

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

export function crear(s) {
  const solidos = [];
  const solido = (m, n) => { m.name = n; solidos.push(m); return m; };
  const fondo = '#0b1630';

  // calzada mojada, líneas y aceras
  plano(s, 7, 90, mat('#1c2233', { roughness: 0.35, metalness: 0.35 }), 0, 0, -30, [-Math.PI / 2, 0, 0]);
  for (let z = 12; z > -70; z -= 5) plano(s, 0.18, 2.2, mat('#d9d2a6'), 0, 0.005, z, [-Math.PI / 2, 0, 0]);
  caja(s, 3, 0.18, 90, '#3a3f52', -5, 0.09, -30); caja(s, 3, 0.18, 90, '#3a3f52', 5, 0.09, -30);

  // edificios a los dos lados
  const colores = ['#2c3e66', '#5a2d4f', '#2f4f4f', '#4b3b6b', '#3d3557'];
  for (let i = 0; i < 11; i++) for (const lado of [-1, 1]) {
    const alto = 7 + ((i * 7 + (lado > 0 ? 3 : 0)) % 6) * 1.4, z = 11 - i * 7.2;
    const t = ventanas(i * 31 + (lado > 0 ? 7 : 1)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, alto / 6);
    const m = new THREE.MeshStandardMaterial({ color: colores[(i + (lado > 0)) % 5], map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 1.2, roughness: 0.9 });
    solido(caja(s, 4, alto, 7, m, lado * 8.5, alto / 2, z), 'edificio');
  }

  // --- puerta de Don Tacho (acera izquierda) con su lámpara, felpudo y el PARAGUAS que no es suyo
  caja(s, 0.12, 2.2, 1.2, '#7a3b1e', -6.45, 1.28, 1.0);
  caja(s, 0.14, 2.4, 1.4, '#3b2414', -6.48, 1.3, 1.0);
  esfera(s, 0.05, mat('#d4a017', { metalness: 0.6, roughness: 0.3 }), -6.36, 1.25, 1.4);
  plano(s, 0.9, 0.6, mat('#8c2f39'), -5.9, 0.19, 1.0, [-Math.PI / 2, 0, 0]);
  const farolillo = new THREE.PointLight('#ffc477', 9, 6, 1.6); farolillo.position.set(-6.1, 2.7, 1.0); farolillo.castShadow = true; s.add(farolillo);
  esfera(s, 0.1, new THREE.MeshStandardMaterial({ color: '#ffd08a', emissive: '#ffd08a', emissiveIntensity: 6 }), -6.3, 2.7, 1.0);
  const paraguas = new THREE.Group(); paraguas.position.set(-6.15, 0.18, 1.85); paraguas.rotation.set(0.0, 0, 0.18); s.add(paraguas);
  const lona = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.75, 8), mat('#c0392b')); lona.position.y = 0.55; lona.castShadow = true; paraguas.add(lona);
  const baston = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.95, 8), mat('#151515')); baston.position.y = 0.5; paraguas.add(baston);
  const puno = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 16, Math.PI), mat('#3b2414')); puno.position.y = 0.98; paraguas.add(puno);

  // --- ventana de Mina con el RELOJ en el alféizar
  const vidrio = new THREE.MeshStandardMaterial({ color: '#ffcf73', emissive: '#ffb347', emissiveIntensity: 0.35 });
  caja(s, 0.06, 1.0, 1.2, vidrio, -6.45, 1.7, -4.2);
  caja(s, 0.1, 1.1, 0.06, '#3b2414', -6.42, 1.7, -4.2); caja(s, 0.1, 0.06, 1.3, '#3b2414', -6.42, 1.7, -4.2);
  solido(caja(s, 0.35, 0.08, 1.4, '#e8d9b5', -6.3, 1.16, -4.2), 'alféizar');
  const esfReloj = textura(256, 256, (g, w) => {
    g.fillStyle = '#f8f4e8'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
    g.strokeStyle = '#151515'; g.lineWidth = 12; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillStyle = '#151515'; g.fillRect(128 + Math.sin(a) * 92 - 5, 128 - Math.cos(a) * 92 - 5, 10, 10); }
    g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.moveTo(128, 128); g.lineTo(178, 140); g.stroke();
  });
  const reloj = new THREE.Group(); reloj.position.set(-6.25, 1.36, -4.0); reloj.rotation.y = Math.PI / 2 - 0.35; s.add(reloj);
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 32), mat('#d4a017', { metalness: 0.5, roughness: 0.35 })); cuerpo.rotation.x = Math.PI / 2; cuerpo.castShadow = true; reloj.add(cuerpo);
  const cara = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), mat('#ffffff', { map: esfReloj })); cara.position.z = 0.045; reloj.add(cara);
  for (const dx of [-0.09, 0.09]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), mat('#d4a017', { metalness: 0.5 })); c.position.set(dx, 0.16, 0); reloj.add(c); }
  const luzVentana = new THREE.PointLight('#ffb347', 3, 5, 1.6); luzVentana.position.set(-5.3, 2.2, -4.6); s.add(luzVentana);

  // --- quiosco de Quico (acera derecha)
  const k = new THREE.Group(); k.position.set(4.3, 0.18, -1.2); s.add(k);
  solido(caja(k, 1.8, 1.0, 1.4, '#b83227', 0, 0.5, 0), 'quiosco');
  caja(k, 1.8, 0.1, 1.5, '#e8d9b5', 0, 1.05, 0.03);
  for (const x of [-0.85, 0.85]) caja(k, 0.1, 1.1, 0.1, '#7a1f17', x, 1.6, 0.6);
  caja(k, 1.8, 1.1, 0.1, '#7a1f17', 0, 1.6, -0.65);
  const rayas = textura(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f5f0e1' : '#e74c3c'; g.fillRect(i * 32, 0, 32, h); } });
  caja(k, 2.1, 0.06, 0.9, mat('#ffffff', { map: rayas }), 0, 2.2, 0.75, [0.35, 0, 0]);
  const rotulo = cartel('QUICO INVESTIGA', { w: 1024, h: 200, fondo: '#151515', color: '#ffe27a', fuente: 'bold 104px Inter, sans-serif', borde: '#ffe27a' });
  caja(k, 2.0, 0.42, 0.08, new THREE.MeshStandardMaterial({ map: rotulo, emissiveMap: rotulo, emissive: '#ffffff', emissiveIntensity: 1.6 }), 0, 2.55, 0.35);

  // --- farola
  solido(cilindro(s, 0.06, 0.09, 4.2, '#20232c', 3.7, 2.1, 1.2), 'farola');
  caja(s, 0.9, 0.08, 0.08, '#20232c', 3.3, 4.15, 1.2);
  cilindro(s, 0.12, 0.28, 0.3, '#20232c', 2.85, 4.0, 1.2);
  esfera(s, 0.13, new THREE.MeshStandardMaterial({ color: '#ffd08a', emissive: '#ffd08a', emissiveIntensity: 8 }), 2.85, 3.85, 1.2);
  const farola = new THREE.SpotLight('#ffcf80', 45, 14, 0.8, 0.7, 1.5);
  farola.position.set(2.85, 3.8, 1.2); farola.target.position.set(2.1, 0, -0.2); farola.castShadow = true; farola.shadow.mapSize.set(2048, 2048); farola.shadow.bias = -0.0015;
  s.add(farola, farola.target);

  // --- neón y luna
  const neon = cartel('ABIERTO 24 H', { w: 1024, h: 200, fondo: '#1a0820', color: '#ff4fd8', fuente: 'bold 120px Inter, sans-serif', borde: '#ff4fd8' });
  caja(s, 2.4, 0.5, 0.08, new THREE.MeshStandardMaterial({ map: neon, emissiveMap: neon, emissive: '#ffffff', emissiveIntensity: 2.5 }), -6.4, 3.4, -9, [0, Math.PI / 2, 0]);
  const rosa = new THREE.PointLight('#ff4fd8', 12, 8, 1.5); rosa.position.set(-5.6, 3.2, -9); s.add(rosa);
  const luna = new THREE.DirectionalLight('#6f8dff', 0.9); luna.position.set(6, 12, -10); luna.castShadow = true;
  luna.shadow.mapSize.set(2048, 2048); Object.assign(luna.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); s.add(luna);
  const relleno = new THREE.HemisphereLight('#3b4f9a', '#100812', 0.6); s.add(relleno);

  return {
    nombre: 'La calle de noche',
    fondo, niebla: new THREE.Fog(fondo, 12, 60),
    luces: { farola, farolillo, luzVentana, rosa, luna, relleno },
    ambientes: {
      noche: { farola: 1.15, farolillo: 1.4, luzVentana: 1.2, luna: 1.4, relleno: 2.0, exposicion: 1.3 },
      misterio: { farola: 0.6, farolillo: 0.9, luzVentana: 0.8, luna: 2.6, relleno: 1.4, niebla: '#081026', exposicion: 1.15 },
      calida: { farola: 1.3, farolillo: 1.5, luzVentana: 1.6, luna: 0.6, relleno: 1.1, niebla: '#1b1630', exposicion: 1.15 },
    },
    puntos: {
      calle: { pos: [0, 2.0, -6], ang: 0 },
      puerta: { pos: [-6.3, 1.3, 1.0], ang: 70 },
      paraguas: { pos: [-6.1, 0.75, 1.85], ang: 60 },
      ventana: { pos: [-6.3, 1.6, -4.2], ang: 70 },
      reloj: { pos: [-6.25, 1.38, -4.0], ang: 70 },
      quiosco: { pos: [4.3, 1.6, -1.2], ang: -60 },
      farola: { pos: [2.85, 3.85, 1.2], ang: -20 },
    },
    limites: { min: [-6.2, 0.35, -60], max: [6.2, 14, 16] },
    solidos,
    objetos: { paraguas, reloj },   // para que una historia los haga aparecer o moverse
  };
}
