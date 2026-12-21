// Piezas básicas para construir lugares 3D con Three.js (cajas, cilindros, texturas dibujadas).
import * as THREE from 'three';

export function mat(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.0, ...extra });
}

function sombras(m) { m.castShadow = true; m.receiveShadow = true; return m; }

export function caja(padre, w, h, d, material, x, y, z, rot = [0, 0, 0]) {
  const m = sombras(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof material === 'object' && material.isMaterial ? material : mat(material)));
  m.position.set(x, y, z); m.rotation.set(...rot); padre.add(m); return m;
}

export function cilindro(padre, rArriba, rAbajo, h, material, x, y, z, rot = [0, 0, 0], lados = 24) {
  const m = sombras(new THREE.Mesh(new THREE.CylinderGeometry(rArriba, rAbajo, h, lados), material.isMaterial ? material : mat(material)));
  m.position.set(x, y, z); m.rotation.set(...rot); padre.add(m); return m;
}

export function esfera(padre, r, material, x, y, z) {
  const m = sombras(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), material.isMaterial ? material : mat(material)));
  m.position.set(x, y, z); padre.add(m); return m;
}

export function plano(padre, w, h, material, x, y, z, rot = [0, 0, 0]) {
  const m = sombras(new THREE.Mesh(new THREE.PlaneGeometry(w, h), material.isMaterial ? material : mat(material)));
  m.position.set(x, y, z); m.rotation.set(...rot); padre.add(m); return m;
}

// Cuerda o hilo recto entre dos puntos
export function hilo(padre, a, b, r, material) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const largo = va.distanceTo(vb);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, largo, 8), material.isMaterial ? material : mat(material));
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  m.castShadow = true; padre.add(m); return m;
}

// Textura dibujada en un lienzo 2D
export function textura(w, h, dibujar, repetir = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  dibujar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repetir[0] !== 1 || repetir[1] !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repetir); }
  return t;
}

export function madera(base = '#8a5a35', lineas = '#5e3a20', tablas = 8) {
  return textura(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const alto = h / tablas;
    for (let i = 0; i < tablas; i++) {
      g.fillStyle = `rgba(0,0,0,${0.04 + (i % 3) * 0.04})`; g.fillRect(0, i * alto, w, alto);
      g.fillStyle = lineas; g.fillRect(0, i * alto, w, 4);
      g.fillRect(((i * 137) % w), i * alto, 4, alto);
    }
  });
}

// Cartel con texto (letrero, rótulo, nota)
export function cartel(texto, { w = 512, h = 128, fondo = '#f4e9d0', color = '#222', fuente = 'bold 64px Inter, sans-serif', borde = '#151515' } = {}) {
  return textura(w, h, (g) => {
    g.fillStyle = fondo; g.fillRect(0, 0, w, h);
    if (borde) { g.lineWidth = 10; g.strokeStyle = borde; g.strokeRect(5, 5, w - 10, h - 10); }
    g.fillStyle = color; g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texto, w / 2, h / 2 + 4);
  });
}

// Luz que se ve: bombilla brillante + luz que da sombras
export function bombilla(padre, x, y, z, color = '#ffd08a', fuerza = 30, alcance = 12, conCable = true, techo = null) {
  const g = new THREE.Group();
  if (conCable) hilo(g, [x, y + 0.12, z], [x, techo ?? y + 1.5, z], 0.008, '#151515');
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 12), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 6 }));
  bulbo.position.set(x, y, z); g.add(bulbo);
  const luz = new THREE.PointLight(color, fuerza, alcance, 1.6);
  luz.position.set(x, y - 0.15, z); luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024); luz.shadow.bias = -0.002; luz.shadow.radius = 4;
  g.add(luz); padre.add(g); return luz;
}
