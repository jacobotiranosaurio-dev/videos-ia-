// Escena de prueba del motor (8 s): solo para comprobar que todas las piezas funcionan juntas.
import * as desvan from './lib/lugares/desvan.js';

export default {
  duracion: 8,
  lugar: desvan,
  personajes: {
    quico: {
      guion: {
        posiciones: [{ t: 0, pos: [-0.3, -0.9] }],
        caras: [{ t: 0, cara: 'normal' }, { t: 1.9, cara: 'curioso' }, { t: 6.5, cara: 'sorpresa' }],
        saltos: [6.55],
        habla: [[0, 8]],
      },
    },
  },
  camara: [
    { t: 0, mira: 'general', dist: 5.5, ang: 25, alto: 1.2, fov: 55, acercar: 0.1 },
    { t: 1.6, mira: 'quico', llena: 1.3, ang: 10, alto: 0.05, fov: 40, llegar: 0.7 },
    { t: 3.2, mira: 'nota', llena: 1.3, alto: 0, fov: 40, llegar: 0.8 },
    { t: 4.8, mira: 'globo', llena: 1.1, alto: 0.15, fov: 42, llegar: 0.7 },
    { t: 6.3, mira: 'quico', llena: 0.9, ang: -15, alto: 0.05, fov: 40, llegar: 0.6 },
  ],
  luz: [
    { t: 0, ambiente: 'calma' },
    { t: 3.0, ambiente: 'misterio', cambio: 1.2 },
    { t: 6.3, ambiente: 'revelacion', cambio: 0.4 },
  ],
};
