// LUGAR: el desván-laboratorio de Quico.
// Devuelve todo lo que el motor necesita: luces con nombre, ambientes, puntos para la cámara,
// límites de la habitación y los objetos sólidos que la cámara no puede atravesar.
import * as THREE from 'three';
import { caja, cilindro, esfera, plano, hilo, textura, madera, bombilla, mat } from './piezas.js';

export function crear(s) {
  const solidos = [];
  const solido = (m, nombre) => { m.name = nombre; solidos.push(m); return m; };
  const fondo = '#1a1311';

  // --- suelo, paredes y tejado inclinado
  const suelo = madera('#7a4b2c', '#4a2a16', 10); suelo.wrapS = suelo.wrapT = THREE.RepeatWrapping; suelo.repeat.set(2, 2);
  plano(s, 8, 14, mat('#ffffff', { map: suelo }), 0, 0, 3, [-Math.PI / 2, 0, 0]);
  const pared = madera('#b98a5e', '#6e4a2c', 6); pared.wrapS = pared.wrapT = THREE.RepeatWrapping;
  const mPared = mat('#ffffff', { map: pared });
  solido(caja(s, 0.1, 2.2, 14, mPared, -4, 1.1, 3), 'pared izquierda');
  solido(caja(s, 0.1, 2.2, 14, mPared, 4, 1.1, 3), 'pared derecha');
  const ang = Math.atan2(2.3, 4), largo = Math.hypot(4, 2.3);
  solido(caja(s, largo, 0.1, 14, mPared, -2, 3.35, 3, [0, 0, ang]), 'tejado');
  solido(caja(s, largo, 0.1, 14, mPared, 2, 3.35, 3, [0, 0, -ang]), 'tejado');
  const forma = new THREE.Shape();
  forma.moveTo(-4, 0); forma.lineTo(4, 0); forma.lineTo(4, 2.2); forma.lineTo(0, 4.5); forma.lineTo(-4, 2.2); forma.lineTo(-4, 0);
  const hueco = new THREE.Path(); hueco.absarc(0, 3.2, 0.55, 0, Math.PI * 2, true); forma.holes.push(hueco);
  const fondoPared = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.1, bevelEnabled: false }), mPared);
  fondoPared.position.z = -4.05; fondoPared.receiveShadow = true; s.add(fondoPared); solido(fondoPared, 'pared del fondo');

  // --- ventana redonda con la luna
  const marco = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 12, 48), mat('#3b2414')); marco.position.set(0, 3.2, -3.95); s.add(marco);
  caja(s, 1.1, 0.05, 0.05, '#3b2414', 0, 3.2, -3.97); caja(s, 0.05, 1.1, 0.05, '#3b2414', 0, 3.2, -3.97);
  plano(s, 1.2, 1.2, new THREE.MeshBasicMaterial({ color: '#3d6bd6' }), 0, 3.2, -4.3);
  const lunaBola = esfera(s, 0.18, new THREE.MeshBasicMaterial({ color: '#fff6d8' }), 0.22, 3.38, -4.25);
  const luna = new THREE.DirectionalLight('#7fa8ff', 1.6);
  luna.position.set(0, 5.5, -9); luna.target.position.set(0, 0, 1); luna.castShadow = true;
  luna.shadow.mapSize.set(2048, 2048); Object.assign(luna.shadow.camera, { left: -5, right: 5, top: 6, bottom: -6 }); luna.shadow.bias = -0.001;
  s.add(luna, luna.target);

  // --- vigas
  for (const z of [-2.6, 0, 2.6, 5.2]) {
    solido(caja(s, 5.2, 0.18, 0.2, '#4a2c18', 0, 3.1, z), 'viga');
    caja(s, largo, 0.16, 0.18, '#4a2c18', -2, 3.3, z, [0, 0, ang]);
    caja(s, largo, 0.16, 0.18, '#4a2c18', 2, 3.3, z, [0, 0, -ang]);
  }

  // --- mesa de trabajo con libros, papel y lupa
  solido(caja(s, 2.0, 0.08, 0.9, '#6b3f22', 1.4, 0.85, -3.0), 'mesa');
  for (const [dx, dz] of [[-0.9, -0.38], [0.9, -0.38], [-0.9, 0.38], [0.9, 0.38]]) solido(caja(s, 0.08, 0.85, 0.08, '#4a2a16', 1.4 + dx, 0.42, -3.0 + dz), 'pata de mesa');
  const colores = ['#c0392b', '#2e86de', '#27ae60', '#f1c40f', '#8e44ad'];
  colores.forEach((c, i) => caja(s, 0.32, 0.07, 0.24, c, 0.8, 0.93 + i * 0.07, -3.1, [0, i * 0.2, 0]));
  plano(s, 0.5, 0.36, mat('#f5f0e1'), 1.55, 0.895, -2.85, [-Math.PI / 2, 0, 0.2]);
  const lupa = new THREE.Group(); lupa.position.set(1.9, 0.93, -2.8); lupa.rotation.set(-Math.PI / 2, 0, 0.6); s.add(lupa);
  lupa.add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 12, 32), mat('#d4a017', { metalness: 0.6, roughness: 0.3 })));
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.25, 12), mat('#3b2414')); mango.position.set(0, -0.25, 0); lupa.add(mango);
  const bomb = bombilla(s, 1.3, 2.1, -2.7, '#ffc477', 22, 10, true, 3.2);

  // --- tablero de corcho con notas e hilos rojos
  solido(caja(s, 0.06, 1.3, 2.0, '#b07b4a', -3.92, 1.5, -1.6), 'tablero');
  const notas = [[1.85, -2.3], [1.2, -2.2], [1.6, -1.6], [1.15, -1.25], [1.8, -0.9], [1.4, -0.75]];
  notas.forEach(([y, z], i) => plano(s, 0.3, 0.24, mat(i % 2 ? '#fff3b0' : '#f8f8f2'), -3.88, y, z, [0, Math.PI / 2, (i % 3 - 1) * 0.08]));
  for (let i = 0; i < notas.length - 1; i++) hilo(s, [-3.86, notas[i][0] + 0.08, notas[i][1]], [-3.86, notas[i + 1][0] + 0.08, notas[i + 1][1]], 0.008, mat('#d62828', { emissive: '#5a0000' }));

  // --- globo terráqueo, baúl, libros, alfombra
  solido(cilindro(s, 0.05, 0.18, 0.9, '#3b2414', -2.7, 0.45, -3.0), 'pie del globo');
  const mapa = textura(512, 256, (g, w, h) => { g.fillStyle = '#2e7fc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5fbf5f';
    for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse((i * 97) % w, 60 + (i * 53) % 140, 40, 26, i, 0, 7); g.fill(); } });
  const globo = solido(esfera(s, 0.3, mat('#ffffff', { map: mapa }), -2.7, 1.2, -3.0), 'globo'); globo.rotation.z = 0.4;
  solido(caja(s, 1.1, 0.6, 0.6, '#7a3b1e', 3.0, 0.3, -0.5), 'baúl'); caja(s, 1.12, 0.08, 0.62, '#d4a017', 3.0, 0.45, -0.5);
  [0, 1, 2, 3].forEach(i => solido(caja(s, 0.4, 0.08, 0.3, colores[(i + 2) % 5], -3.2, 0.04 + i * 0.08, 0.6, [0, i * 0.3, 0]), 'libros'));
  const alfombra = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), mat('#8c2f39')); alfombra.rotation.x = -Math.PI / 2; alfombra.position.set(0, 0.01, -0.6); alfombra.receiveShadow = true; s.add(alfombra);

  const relleno = new THREE.HemisphereLight('#ffd9a8', '#1c2340', 0.35); s.add(relleno);

  const techoY = x => Math.min(2.85, 4.5 - (2.3 * Math.abs(x)) / 4 - 0.3);
  return {
    nombre: 'El desván-laboratorio',
    fondo, niebla: new THREE.Fog(fondo, 7, 18),
    luces: { bombilla: bomb, luna, relleno },
    ambientes: {
      calma: { bombilla: 1, luna: 1, relleno: 1, niebla: '#1a1311', exposicion: 1.1 },
      misterio: { bombilla: 0.35, luna: 2.0, relleno: 0.85, niebla: '#0d1426', exposicion: 1.05 },
      tension: { bombilla: 0.75, luna: 0.35, relleno: 0.5, niebla: '#1c0d0b', exposicion: 1.0 },
      revelacion: { bombilla: 1.35, luna: 0.6, relleno: 1.2, niebla: '#2b1a0f', exposicion: 1.15 },
    },
    puntos: {
      general: { pos: [0, 1.3, -1.5], ang: 20 },
      tablero: { pos: [-3.85, 1.5, -1.6], ang: 90 },
      nota: { pos: [-3.86, 1.85, -2.3], ang: 90 },
      mesa: { pos: [1.4, 1.0, -3.0], ang: 0 },
      lupa: { pos: [1.9, 0.95, -2.8], ang: 15 },
      libros: { pos: [0.8, 1.05, -3.1], ang: -10 },
      globo: { pos: [-2.7, 1.2, -3.0], ang: 20 },
      ventana: { pos: [0, 3.2, -3.95], ang: 0 },
      bombilla: { pos: [1.3, 2.1, -2.7], ang: 0 },
      baul: { pos: [3.0, 0.5, -0.5], ang: -40 },
      pila: { pos: [-3.2, 0.2, 0.6], ang: 40 },
    },
    limites: { min: [-3.75, 0.25, -3.75], max: [3.75, 2.85, 6.5], techo: (x) => techoY(x) },
    solidos,
    objetos: { lunaBola },   // para que una historia la mueva
    // movimiento propio del lugar: la bombilla se balancea un poco
    animar(t) { bomb.parent.position.x = Math.sin(t * 1.3) * 0.025; },
  };
}
