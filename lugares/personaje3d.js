// El dibujo brilla un poco por sí mismo (emissive) para que siempre se lea, aunque la luz le venga de atrás.
// Pone un personaje plano (dibujado en SVG) dentro del mundo 3D, como un cartón que da sombra.
import * as THREE from 'three';
import { personajeSVG } from '../personajes/personajes.js';

export async function cartonPersonaje(id, cara = 'normal', alto = 1.6) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500" width="900" height="1500">${personajeSVG(id, cara)}</svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas'); c.width = 900; c.height = 1500;
  c.getContext('2d').drawImage(img, 0, 0);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const ancho = alto * 0.6;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.35, transparent: true, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide }));
  // sombras con la silueta del dibujo (no con el rectángulo)
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  m.customDistanceMaterial = new THREE.MeshDistanceMaterial({ map: tex, alphaTest: 0.5 });
  m.castShadow = true;
  const g = new THREE.Group();
  m.position.y = alto / 2 - alto * 0.02; // los pies tocan el suelo
  g.add(m);
  g.userData.mirar = (cam) => { g.rotation.y = Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z); };
  return g;
}
