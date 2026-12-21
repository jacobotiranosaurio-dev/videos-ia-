// "El ladrón que dejaba cosas" · escena de 15 s · VERSIÓN 2 (corregida tras compararla con Ricks Clips)
// Cambios frente a la v1:
//  · empieza con la cara de Quico en primer plano (gancho desde el segundo 0)
//  · la cámara VIAJA rápido (0,3–0,5 s) en cada palabra clave, casi sin cortes
//  · alterna lejos / muy cerca y llena la pantalla con el objeto (paraguas, reloj, notas)
//  · los objetos aparecen de golpe cuando la voz los nombra
//  · la luz cambia: noche → misterio en la calle; luna → bombilla → tensión en el desván
//  · más luz y más contraste; acercamiento lento en cada parada y algo más de temblor de mano
import * as calle from './lib/lugares/calle.js';
import * as desvan from './lib/lugares/desvan.js';
import { estimarTiempos, cuando } from './lib/motor/tiempos.js';
import { clamp, curvas } from './lib/motor/util.js';
import { TEXTO } from './historias/texto-15s.js';
import { notasDelLadron } from './historias/notas.js';

const letras = estimarTiempos(TEXTO);
const T = (palabra, desde) => cuando(letras, palabra, desde);
const cambio = T('Quico', 8) - 0.15;   // "Y Quico empezó..." → pasamos al desván

// un objeto aparece con un golpe: de nada → más grande → su tamaño
const golpe = (t, t0, dur = 0.22) => {
  const k = clamp((t - t0) / dur, 0, 1);
  return k === 0 ? 0.0001 : 1 + Math.sin(k * Math.PI) * 0.35 * (1 - curvas.sale(k) * 0.3);
};

const notas = { paraguas: [-3.84, 1.55, -2.05], reloj: [-3.84, 1.25, -1.45], bufanda: [-3.84, 1.65, -0.95] };

export default {
  duracion: 15,
  temblor: 1.8,
  letras,
  tramos: [
    {
      desde: 0, lugar: calle,
      extras: (s, lugar) => {
        const { paraguas, reloj } = lugar.objetos;
        return t => {
          paraguas.scale.setScalar(golpe(t, T('dejar') - 0.05));
          reloj.scale.setScalar(golpe(t, T('reloj') - 0.05));
          reloj.rotation.z = Math.sin(t * 9) * 0.06 * clamp(t - T('reloj'), 0, 1);   // el reloj tiembla un poco
        };
      },
      personajes: {
        quico: { guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [4.3, 0.45] }], caras: [{ t: 0, cara: 'curioso' }, { t: T('ladrón') - 0.1, cara: 'picaro' }], habla: [[0, T('ladrón') + 0.4]] } },
        tacho: { guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [-5.4, 0.5] }], caras: [{ t: 0, cara: 'normal' }, { t: T('Tacho'), cara: 'curioso' }, { t: T('paraguas'), cara: 'sorpresa' }], saltos: [T('paraguas')] } },
        mina: { guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [-5.5, -3.3] }], caras: [{ t: 0, cara: 'normal' }, { t: T('reloj'), cara: 'sorpresa' }], saltos: [T('reloj') + 0.05] } },
      },
      camara: [
        { t: 0, mira: 'quico', llena: 1.35, ang: -15, fov: 40, acercar: 0.3 },                          // cara de Quico desde el segundo 0
        { t: T('ladrón') - 0.1, mira: 'calle', dist: 11, ang: 0, alto: 4.5, fov: 50, llegar: 0.45, acercar: 0.15 },  // vuela arriba: todo el pueblo
        { t: T('casas') - 0.1, mira: 'tacho', llena: 2.3, ang: 70, fov: 42, llegar: 0.45, acercar: 0.2 },  // baja a la puerta de Tacho
        { t: T('dejar') - 0.05, mira: 'paraguas', llena: 0.85, ang: 55, fov: 40, llegar: 0.35, acercar: 0.25 },  // el paraguas llena la pantalla
        { t: T('Tacho') - 0.05, mira: 'tacho', llena: 1.3, ang: 75, fov: 40, llegar: 0.35, acercar: 0.25 },  // cara de Tacho
        { t: T('paraguas') - 0.05, mira: [-5.85, 0.95, 1.2], llena: 2.3, ang: 15, fov: 42, llegar: 0.35, acercar: 0.15 },  // Tacho salta junto al paraguas
        { t: T('suyo') - 0.05, mira: 'mina', llena: 1.9, ang: 75, fov: 42, llegar: 0.5, acercar: 0.15 },  // recorre la acera hasta Mina
        { t: T('Mina') - 0.05, mira: 'mina', llena: 1.3, ang: 55, fov: 40, llegar: 0.3, acercar: 0.25 },  // cara de Mina
        { t: T('reloj') - 0.05, mira: 'reloj', llena: 0.5, ang: 70, fov: 40, llegar: 0.35, acercar: 0.3 },  // el reloj llena la pantalla
      ],
      luz: [{ t: 0, ambiente: 'noche' }, { t: T('suyo'), ambiente: 'misterio', cambio: 0.6 }],
    },
    {
      desde: cambio, lugar: desvan,
      extras: s => notasDelLadron(s, { paraguas: T('paraguas', 10), reloj: T('reloj', 11), bufanda: T('bufanda') }),
      personajes: {
        quico: { guion: { posiciones: [{ t: 0, pos: [-2.9, -0.35] }], caras: [{ t: 0, cara: 'curioso' }, { t: T('apuntarlo'), cara: 'feliz' }, { t: T('todos'), cara: 'preocupado' }, { t: T('común'), cara: 'sorpresa' }], saltos: [T('común')], habla: [[cambio, T('todo') + 0.3]] } },
      },
      camara: [
        { t: cambio, mira: 'quico', llena: 1.3, ang: 35, fov: 40, acercar: 0.3 },                         // Quico a la luz de la luna
        { t: T('todo') - 0.1, mira: 'tablero', llena: 1.9, fov: 45, llegar: 0.4, acercar: 0.15 },          // vuela al tablero
        { t: T('paraguas', 10) - 0.05, mira: notas.paraguas, ang: 90, llena: 0.42, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('reloj', 11) - 0.05, mira: notas.reloj, ang: 90, llena: 0.42, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('bufanda') - 0.05, mira: notas.bufanda, ang: 90, llena: 0.42, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('todos') - 0.1, mira: 'tablero', llena: 2.3, ang: 70, fov: 45, llegar: 0.4, acercar: 0.2 },  // se aleja: las tres notas juntas
        { t: T('común') - 0.1, mira: 'quico', llena: 1.2, ang: 20, fov: 40, llegar: 0.35, acercar: 0.3 }, // cara de Quico: ¡sorpresa!
      ],
      luz: [{ t: 0, ambiente: 'misterio' }, { t: T('apuntarlo') - 0.1, ambiente: 'calma', cambio: 0.15 }, { t: T('todos'), ambiente: 'tension', cambio: 0.5 }, { t: T('común'), ambiente: 'revelacion', cambio: 0.2 }],
    },
  ],
};
