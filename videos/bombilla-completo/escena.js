// "La bombilla que nadie enchufó" · VIDEO COMPLETO (~55 s) con la voz de verdad.
// Partes: desván (la bombilla, los intentos, la regla de la luz, la sorpresa) → calle (remate: la ventana-faro).
import * as desvan from './lib/lugares/desvan.js';
import * as calle from './lib/lugares/calle.js';
import { PALABRAS } from './historias/audio/tiempos.js';
import { bombillaMagica, notasDeLaLuz, ventanaFaro, AMBIENTES, PUNTOS, VENTANA_CALLE } from './historias/objetos.js';

const letras = PALABRAS;
const limpia = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
const T = (palabra, desde = 0) => {
  const p = letras.find(p => p.t >= desde && limpia(p.texto) === limpia(palabra));
  if (!p) throw new Error(`No encuentro "${palabra}" desde el segundo ${desde}`);
  return p.t;
};
const juntos = (...fs) => (t, pj) => fs.forEach(f => f && f(t, pj));
const fin = letras.at(-1).hasta;
const remate = T('Desde', 48) - 0.12;      // "Desde entonces..." → la calle
const V = 0.38;                             // viaje rápido
const B = PUNTOS.bombilla;

// ─── SONIDO
function sonido() {
  const ef = [], pon = (t, archivo, vol = 1) => ef.push({ t, archivo, vol });
  const salto = 'kenney/maximize_006.ogg';
  pon(T('sopló') + 0.05, 'propios/soplido.wav', 0.8);
  pon(T('calcetín') - 0.1, 'kenney/cloth1.ogg', 0.8);
  pon(T('cubo') - 0.1, 'kenney/metalPot1.ogg', 0.6);
  pon(T('bajó') - 0.6, 'propios/bajon.wav', 0.7);                 // la luz baja
  pon(T('subió') - 0.7, 'propios/subidon.wav', 0.7);              // la luz sube
  pon(T('menos', 28), 'propios/bajon.wav', 0.4); pon(T('más', 30), 'propios/subidon.wav', 0.4);
  pon(T('bostezo', 28) - 0.1, 'kenney/card-place-1.ogg', 0.7); pon(T('pregunta', 30) - 0.1, 'kenney/card-place-1.ogg', 0.7);
  pon(T('preguntas', 36), 'propios/subidon.wav', 0.5);
  for (let i = 0; i < 4; i++) pon(T('Ni', 40) + i * 0.35, i % 2 ? 'kenney/tick_002.ogg' : 'kenney/tick_001.ogg', 0.7);   // ni un minuto
  pon(T('brilló') - 0.5, 'propios/subidon.wav', 0.8); pon(T('brilló'), 'propios/sorpresa.wav', 0.6);
  for (const t of [T('subió'), T('preguntas', 36), T('brilló')]) pon(t, salto, 0.45);
  return {
    voz: 'historias/audio/voz.mp3',
    musica: { archivo: 'musica/sneaky-snitch.mp3', vol: 0.3, desde: 62 },      // misma música del canal, otro trozo
    ambientes: [{ archivo: 'propios/grillos.wav', desde: remate, vol: 0.14 }],
    efectos: ef,
    viajes: { archivo: 'propios/whoosh.wav', largo: 'propios/whoosh-largo.wav', vol: 0.32 },
  };
}

export default {
  duracion: +(fin + 0.4).toFixed(2),
  temblor: 1.8,
  planosAbiertos: false,   // este video se hizo antes: se queda como se publicó
  letras,
  sonido: sonido(),
  tramos: [
    // ───────────── 1 · DESVÁN
    {
      desde: 0, lugar: desvan,
      extras: (s, lugar) => (Object.assign(lugar.ambientes, AMBIENTES), juntos(
        bombillaMagica(s, lugar, { soplo: T('sopló'), calcetin: T('calcetín') - 0.1, cubo: T('cubo') - 0.1, quitar: T('Hasta') - 0.1 }),
        notasDeLaLuz(s, { bostezo: T('bostezo', 28) - 0.1, pregunta: T('pregunta', 30) - 0.1 }),
      )),
      personajes: {
        quico: { guion: { posiciones: [{ t: 0, pos: [0.8, -1.9] }], caras: [
          { t: 0, cara: 'curioso' }, { t: T('Quico', 8), cara: 'picaro' }, { t: T('sopló'), cara: 'sorpresa' }, { t: T('Nada', 11), cara: 'preocupado' },
          { t: T('calcetín'), cara: 'picaro' }, { t: T('Nada', 13.5), cara: 'preocupado' }, { t: T('cubo'), cara: 'feliz' }, { t: T('debajo'), cara: 'sorpresa' },
          { t: T('bostezó'), cara: 'parpadeo' }, { t: T('Se', 22), cara: 'curioso' }, { t: T('subió'), cara: 'sorpresa' }, { t: T('apuntó'), cara: 'feliz' },
          { t: T('Funcionaba', 35), cara: 'curioso' }, { t: T('preguntas', 36), cara: 'sorpresa' }, { t: T('no', 38), cara: 'preocupado' },
          { t: T('agotado'), cara: 'parpadeo' }, { t: T('preguntar', 44), cara: 'curioso' }, { t: T('brilló'), cara: 'sorpresa' }, { t: T('nunca', 47), cara: 'picaro' }],
          saltos: [T('subió'), T('preguntas', 36), T('brilló')] } },
      },
      camara: [
        { t: 0, mira: B, llena: 0.5, ang: 0, alto: -0.05, fov: 40, acercar: 0.25 },                                // la bombilla llena la pantalla
        { t: T('Quico', 1) - 0.05, mira: B, llena: 0.85, ang: 35, fov: 40, llegar: 0.35, acercar: 0.2 },                // gira alrededor de la bombilla
        { t: T('Y', 2.5) - 0.05, mira: [B[0], 2.4, B[2]], llena: 0.55, ang: 15, fov: 40, llegar: 0.9, acercar: 0.15 },   // sube por el cable…
        { t: T('cable') - 0.1, mira: PUNTOS.corte, llena: 0.45, ang: 25, fov: 40, llegar: 0.5, acercar: 0.2 },
        { t: T('sitio') - 0.08, mira: PUNTOS.corte, llena: 0.4, ang: -25, fov: 40, llegar: 0.35, acercar: 0.2 },
        { t: T('cortado') - 0.08, mira: PUNTOS.corte, llena: 0.26, ang: 0, fov: 40, llegar: 0.3, acercar: 0.25 },        // …cortado en el aire
        { t: T('Quico', 8) - 0.1, mira: 'quico', llena: 1.3, ang: 20, fov: 40, llegar: V, acercar: 0.25 },
        { t: T('sopló') - 0.08, mira: PUNTOS.dosAlaVez, llena: 2.2, ang: 0, fov: 42, llegar: V, acercar: 0.2 },        // sopla: Quico y bombilla juntos
        { t: T('Nada', 11) - 0.05, mira: B, llena: 0.55, ang: 20, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('calcetín') - 0.1, mira: B, llena: 0.6, ang: -15, fov: 40, llegar: V, acercar: 0.25 },                    // el calcetín
        { t: T('Nada', 13.5) - 0.05, mira: 'quico', llena: 1.15, ang: 10, fov: 40, llegar: 0.3, acercar: 0.25 },
        { t: T('cubo') - 0.1, mira: B, llena: 0.75, ang: 25, fov: 40, llegar: V, acercar: 0.2 },                          // el cubo
        { t: T('luz', 16) - 0.08, mira: PUNTOS.bajoCubo, llena: 0.6, ang: 15, alto: -0.5, fov: 42, llegar: 0.4, acercar: 0.25 },  // la luz sale por debajo
        { t: T('Hasta') - 0.1, mira: 'general', dist: 5.2, ang: 15, alto: 0.6, fov: 50, llegar: 0.45, acercar: 0.2 },  // de noche, todo el desván
        { t: T('bostezó') - 0.1, mira: 'quico', llena: 1.2, ang: 15, fov: 40, llegar: V, acercar: 0.3 },
        { t: T('bajó') - 0.1, mira: [1.0, 1.5, -2.4], llena: 2.4, ang: 30, fov: 45, llegar: 0.4, acercar: 0.15 },         // todo se oscurece
        { t: T('Se', 22) - 0.08, mira: 'quico', llena: 1.1, ang: -10, fov: 40, llegar: V, acercar: 0.3 },
        { t: T('subió') - 0.1, mira: [1.0, 1.5, -2.4], llena: 2.4, ang: -20, fov: 45, llegar: 0.4, acercar: 0.15 },       // ¡vuelve la luz!
        { t: T('Quico', 25.5) - 0.1, mira: 'quico', llena: 1.3, ang: 20, fov: 40, llegar: V, acercar: 0.25 },
        { t: T('tablero', 27) - 0.1, mira: 'tablero', llena: 1.9, fov: 45, llegar: 0.4, acercar: 0.2 },
        { t: T('bostezo', 28) - 0.08, mira: PUNTOS.notaBostezo, ang: 90, llena: 0.45, fov: 40, llegar: V, acercar: 0.2 },
        { t: T('pregunta', 30) - 0.08, mira: PUNTOS.notaPregunta, ang: 90, llena: 0.45, fov: 40, llegar: V, acercar: 0.2 },
        { t: T('La', 32) - 0.1, mira: B, llena: 0.9, ang: 30, fov: 40, llegar: 0.45, acercar: 0.25 },                    // la bombilla con su cable cortado
        { t: T('Funcionaba', 35) - 0.08, mira: 'quico', llena: 1.6, ang: 25, fov: 40, llegar: V, acercar: 0.2 },
        { t: T('preguntas', 36) - 0.08, mira: 'quico', llena: 1.05, ang: 10, fov: 40, llegar: 0.3, acercar: 0.3 },
        { t: T('Así', 37) - 0.1, mira: PUNTOS.dosAlaVez, llena: 2.2, ang: -5, fov: 42, llegar: 0.45, acercar: 0.2 },
        { t: T('Ni', 40) - 0.08, mira: 'quico', llena: 1.0, ang: 0, fov: 40, llegar: V, acercar: 0.3 },
        { t: T('Una', 41) - 0.1, mira: 'general', dist: 5.2, ang: -15, alto: 0.5, fov: 50, llegar: 0.45, acercar: 0.25 },
        { t: T('preguntó', 43) - 0.1, mira: 'quico', llena: 1.15, ang: 5, fov: 40, llegar: 0.4, acercar: 0.45 },          // acercamiento lento: la gran pregunta
        { t: T('bombilla', 45.5) - 0.1, mira: B, llena: 0.7, ang: 10, fov: 42, llegar: 0.35, acercar: 0.3 },              // ¡brilla más que nunca!
        { t: T('nunca', 47) - 0.08, mira: 'quico', llena: 1.15, ang: 15, fov: 40, llegar: 0.3, acercar: 0.3 },
      ],
      luz: [
        { t: 0, ambiente: 'normal' },
        { t: T('Hasta') - 0.1, ambiente: 'noche', cambio: 0.5 },
        { t: T('y', 20.3), ambiente: 'bostezo', cambio: 0.7 },                         // "...y la bombilla bajó"
        { t: T('y', 24), ambiente: 'pregunta', cambio: 0.5 },                          // "...y la bombilla subió"
        { t: T('Quico', 25.5), ambiente: 'normal', cambio: 0.6 },
        { t: T('menos', 28), ambiente: 'bostezo', cambio: 0.35 },
        { t: T('Cada', 30), ambiente: 'normal', cambio: 0.3 },
        { t: T('más', 30), ambiente: 'pregunta', cambio: 0.3 },
        { t: T('Así', 37), ambiente: 'pregunta', cambio: 0.1 },
        { t: T('Una', 41), ambiente: 'noche', cambio: 0.6 },
        { t: T('agotado'), ambiente: 'bostezo', cambio: 0.8 },
        { t: T('brilló') - 0.15, ambiente: 'maximo', cambio: 0.35 },                   // destello que llena la pantalla
        { t: T('nunca', 47) + 0.2, ambiente: 'pregunta', cambio: 0.6 },
      ],
    },

    // ───────────── 2 · CALLE: el pueblo duerme y la ventana del desván brilla como un faro
    {
      desde: remate, lugar: calle,
      extras: s => ventanaFaro(s),
      camara: [
        { t: remate, mira: VENTANA_CALLE, dist: 12, ang: -38, alto: -4.4, fov: 50, acercar: 0.2 },
        { t: T('dormir', 50) - 0.1, mira: VENTANA_CALLE, dist: 9, ang: -20, alto: -4.2, fov: 48, llegar: 0.5, acercar: 0.2 },
        { t: T('Pero', 51) - 0.1, mira: VENTANA_CALLE, dist: 6.5, ang: -60, alto: -2.8, fov: 45, llegar: 0.5, acercar: 0.2 },
        { t: T('iluminado') - 0.1, mira: VENTANA_CALLE, llena: 3.0, ang: -55, alto: -1.8, fov: 40, llegar: 0.35, acercar: 0.3 },
      ],
      luz: [{ t: 0, ambiente: 'misterio' }],
    },
  ],
};
