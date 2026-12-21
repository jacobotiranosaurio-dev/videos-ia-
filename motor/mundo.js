// MUNDO: junta lugar + personajes + cámara + luz y dibuja cualquier segundo del video.
//
//   const mundo = await crearMundo(lienzo, escena, { ancho, alto });
//   mundo.dibujar(3.5);   // dibuja el segundo 3,5 (siempre igual, se puede saltar hacia atrás)
//
// "escena" es un archivo de datos (ver videos/*/escena.js): qué lugar, qué personajes,
// el plan de cámara, el plan de luz y cuánto dura.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Personaje } from './personaje.js';
import { Camara } from './camara.js';
import { Luz } from './luz.js';

// Bordes oscuros + grano de película muy suave
const Acabado = {
  uniforms: { tDiffuse: { value: null }, vineta: { value: 0.45 }, grano: { value: 0.035 }, semilla: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vineta, grano, semilla; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + semilla) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = (vUv - 0.5) * vec2(1.0, 1.25); float v = smoothstep(0.35, 0.85, length(d));
      c.rgb *= 1.0 - v * vineta; c.rgb += (h(vUv * 1000.0) - 0.5) * grano; gl_FragColor = c; }`,
};

export async function crearMundo(lienzo, escena, { ancho = 1080, alto = 1920 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(ancho, alto, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const s = new THREE.Scene();
  const lugar = escena.lugar.crear(s);
  s.background = new THREE.Color(lugar.fondo); s.fog = lugar.niebla;

  const camara = new Camara(lugar, escena.camara, { ancho, alto, temblor: escena.temblor ?? 1 });
  const personajes = {};
  for (const [nombre, def] of Object.entries(escena.personajes || {})) {
    const p = await Personaje.crear(def.dibujo || nombre, def.guion, def.opciones);
    personajes[nombre] = p; s.add(p.grupo);
  }
  camara.personajes = personajes;
  const luz = new Luz(lugar, escena.luz || [{ t: 0, ambiente: 'calma' }], renderer, s);

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(1); composer.setSize(ancho, alto);
  composer.addPass(new RenderPass(s, camara.cam));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(ancho, alto), 0.5, 0.5, 0.9));
  composer.addPass(new OutputPass());
  const acabado = new ShaderPass(Acabado); composer.addPass(acabado);

  function dibujar(t) {
    lugar.animar?.(t);
    camara.actualizar(t);
    for (const p of Object.values(personajes)) p.actualizar(t, camara.cam);
    luz.actualizar(t);
    acabado.uniforms.semilla.value = Math.floor(t * 30) * 1.618;
    composer.render();
  }

  // Dónde cae un punto 3D en la pantalla (0..1). Sirve para que las letras no tapen caras.
  function enPantalla(punto) {
    const v = new THREE.Vector3(...punto).project(camara.cam);
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, delante: v.z < 1 };
  }

  return { dibujar, enPantalla, camara, personajes, lugar, revisar: () => camara.revisar(escena.duracion) };
}
