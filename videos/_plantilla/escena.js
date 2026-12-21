// PLANTILLA para un video nuevo. Copia esta carpeta (cp -r videos/_plantilla videos/mi-video)
// y cambia solo lo marcado con ★. El motor (cámara, luz, letras, sonido) no se toca.
import * as desvan from './lib/lugares/desvan.js';            // ★ el lugar (o lugares) de la historia
import { PALABRAS } from './historias/audio/tiempos.js';      // tiempos de la voz (motor/alinear.mjs)

const letras = PALABRAS;
const limpia = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
const T = (palabra, desde = 0) => {                            // segundo en que se dice una palabra
  const p = letras.find(p => p.t >= desde && limpia(p.texto) === limpia(palabra));
  if (!p) throw new Error(`No encuentro "${palabra}" desde el segundo ${desde}`);
  return p.t;
};
const fin = letras.at(-1).hasta;

export default {
  duracion: +(fin + 0.35).toFixed(2),
  temblor: 1.8,
  letras,
  sonido: {
    voz: 'historias/audio/voz.mp3',
    musica: { archivo: 'musica/sneaky-snitch.mp3', vol: 0.3 },              // ★ otra música → sonidos/musica y CREDITOS.md
    ambientes: [],
    efectos: [{ t: T('quico'), archivo: 'kenney/maximize_006.ogg', vol: 0.45 }],   // ★ un sonido por acción
    viajes: { archivo: 'propios/whoosh.wav', largo: 'propios/whoosh-largo.wav', vol: 0.32 },
  },
  tramos: [
    {
      desde: 0, lugar: desvan,
      personajes: { quico: { guion: { posiciones: [{ t: 0, pos: [-2.2, -1.2] }], caras: [{ t: 0, cara: 'curioso' }] } } },   // ★
      camara: [                                                                                      // ★ un viaje por frase
        { t: 0, mira: 'quico', llena: 1.3, ang: 20, fov: 40, acercar: 0.3 },
        { t: T('quico') + 1, mira: 'tablero', llena: 1.9, fov: 45, llegar: 0.4, acercar: 0.2 },
      ],
      luz: [{ t: 0, ambiente: 'misterio' }, { t: 2, ambiente: 'calma', cambio: 0.3 }],            // ★
    },
  ],
};
