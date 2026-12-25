// MUNDO: junta lugares + personajes + cámara + luz + letras, y dibuja cualquier segundo del video.
//
//   const mundo = await crearMundo(lienzo, escena, { ancho, alto, lienzoLetras });
//   mundo.dibujar(3.5);   // dibuja el segundo 3,5 (siempre igual, se puede saltar hacia atrás)
//
// "escena" es un archivo de datos (ver videos/*/escena.js). Puede tener un solo lugar
// ({ lugar, personajes, camara, luz }) o varios TRAMOS, uno por lugar:
//   tramos: [{ desde: 0, lugar: calle, personajes: {...}, camara: [...], luz: [...], extras(s, lugar) {...} }, ...]
// Los tiempos de cámara, luz y personajes son siempre segundos del video completo.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Personaje } from './personaje.js';
import { Camara } from './camara.js';
import { Luz } from './luz.js';
import { Letras } from './letras.js';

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

async function crearTramo(renderer, def, { ancho, alto, temblor, abiertos }) {
  const s = new THREE.Scene();
  const lugar = def.lugar.crear(s);
  s.background = new THREE.Color(lugar.fondo); s.fog = lugar.niebla;
  const animarExtras = def.extras?.(s, lugar);              // objetos propios de esta historia (puede devolver animar(t))
  const camara = new Camara(lugar, def.camara, { ancho, alto, temblor, abiertos });
  const personajes = {};
  for (const [nombre, p] of Object.entries(def.personajes || {})) {
    const pj = await Personaje.crear(p.dibujo || nombre, p.guion, p.opciones);
    personajes[nombre] = pj; s.add(pj.grupo);
  }
  camara.personajes = personajes;
  const luz = new Luz(lugar, def.luz || [{ t: 0, ambiente: Object.keys(lugar.ambientes)[0] }], renderer, s);
  const paseRender = new RenderPass(s, camara.cam);
  return { desde: def.desde ?? 0, s, lugar, camara, personajes, luz, paseRender, animarExtras: typeof animarExtras === 'function' ? animarExtras : null };
}

export async function crearMundo(lienzo, escena, { ancho = 1080, alto = 1920, lienzoLetras = null } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(ancho, alto, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const defs = escena.tramos || [{ desde: 0, lugar: escena.lugar, personajes: escena.personajes, camara: escena.camara, luz: escena.luz, extras: escena.extras }];
  const tramos = [];
  for (const d of defs) tramos.push(await crearTramo(renderer, d, { ancho, alto, temblor: escena.temblor ?? 1, abiertos: escena.planosAbiertos ?? true }));
  tramos.sort((a, b) => a.desde - b.desde);

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(1); composer.setSize(ancho, alto);
  composer.addPass(tramos[0].paseRender);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(ancho, alto), 0.5, 0.5, 0.9));
  composer.addPass(new OutputPass());
  const acabado = new ShaderPass(Acabado); composer.addPass(acabado);

  const tramoEn = t => { let r = tramos[0]; for (const x of tramos) if (x.desde <= t) r = x; return r; };
  const letras = lienzoLetras && escena.letras ? new Letras(lienzoLetras, escena.letras, { ancho, alto }) : null;

  function dibujar(t) {
    const tr = tramoEn(t);
    composer.passes[0] = tr.paseRender;
    tr.lugar.animar?.(t);
    tr.camara.actualizar(t);
    for (const p of Object.values(tr.personajes)) p.actualizar(t, tr.camara.cam);
    tr.luz.actualizar(t);
    tr.animarExtras?.(t, tr.personajes);   // después de personajes y luz: un objeto puede seguirlos (p. ej. brillar con la luz)
    acabado.uniforms.semilla.value = Math.floor(t * 30) * 1.618;
    composer.render();
    if (letras) {
      // las letras evitan las caras que se ven en pantalla
      const caras = Object.values(tr.personajes).map(p => enPantalla(tr, p.cabeza(t), p.alto * (p.tamano?.(t) ?? 1)))
        .concat((tr.animarExtras?.evitar?.(t) || []).map(e => enPantalla(tr, e.punto, e.alto ?? 1)))   // y lo que la historia pida (p. ej. un bocadillo)
        .filter(c => c.delante);
      letras.dibujar(t, caras);
    }
  }

  // Dónde cae un punto 3D en la pantalla (0..1) y cuánto mide una cabeza ahí
  function enPantalla(tr, punto, altoPj = 1.6) {
    const cam = tr.camara.cam;
    const v = new THREE.Vector3(...punto).project(cam);
    const arriba = new THREE.Vector3(punto[0], punto[1] + altoPj * 0.3, punto[2]).project(cam);   // la cabeza mide ~0,55 del alto
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, radio: Math.abs(arriba.y - v.y) / 2, delante: v.z < 1 && v.z > -1 };
  }

  const revisar = () => tramos.flatMap((tr, i) => {
    const hasta = tramos[i + 1]?.desde ?? escena.duracion;
    return tr.camara.revisar(hasta).filter(a => { const n = parseFloat(a.split(' ')[1]); return n >= tr.desde - 0.01; });
  });
  return { dibujar, tramos, revisar, letras };
}
