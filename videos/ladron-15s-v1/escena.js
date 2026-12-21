// "El ladrón que dejaba cosas" · escena de 15 s · VERSIÓN 1 (primer intento, sin corregir)
import * as calle from './lib/lugares/calle.js';
import * as desvan from './lib/lugares/desvan.js';
import { estimarTiempos, cuando } from './lib/motor/tiempos.js';
import { TEXTO } from './historias/texto-15s.js';
import { notasDelLadron } from './historias/notas.js';

const letras = estimarTiempos(TEXTO);
const T = (palabra, desde) => cuando(letras, palabra, desde);
const cambio = T('Quico', 8);   // "Y Quico empezó..." → pasamos al desván

export default {
  duracion: 15,
  letras,
  tramos: [
    {
      desde: 0, lugar: calle,
      personajes: {
        tacho: { guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [-5.4, 0.5] }], caras: [{ t: 0, cara: 'normal' }, { t: T('paraguas'), cara: 'curioso' }] } },
        mina: { guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [-5.5, -3.3] }], caras: [{ t: 0, cara: 'normal' }, { t: T('reloj'), cara: 'sorpresa' }] } },
      },
      camara: [
        { t: 0, mira: 'calle', dist: 9, ang: 0, alto: 1.5, fov: 55, acercar: 0.08 },
        { t: T('casas'), mira: 'puerta', llena: 2.6, fov: 45, llegar: 0.9 },
        { t: T('paraguas'), mira: 'paraguas', llena: 1.4, fov: 45, llegar: 0.8 },
        { t: T('Mina'), mira: 'mina', llena: 1.6, ang: 60, fov: 45, llegar: 0.8 },
      ],
      luz: [{ t: 0, ambiente: 'noche' }],
    },
    {
      desde: cambio, lugar: desvan,
      extras: s => notasDelLadron(s, { paraguas: T('paraguas', 10), reloj: T('reloj', 11), bufanda: T('bufanda') }),
      personajes: { quico: { guion: { posiciones: [{ t: 0, pos: [-2.2, -1.2] }], caras: [{ t: 0, cara: 'curioso' }] } } },
      camara: [
        { t: cambio, mira: 'quico', llena: 2.0, ang: 40, fov: 45, acercar: 0.1 },
        { t: T('paraguas', 10), mira: 'tablero', llena: 1.6, fov: 45, llegar: 1.0 },
      ],
      luz: [{ t: 0, ambiente: 'calma' }],
    },
  ],
};
