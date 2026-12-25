// "El reloj que va hacia atrás" · VIDEO COMPLETO (~49 s) con la voz de verdad.
// Partes: calle (Mina rejuvenece) → desván (las cuentas de Quico) → calle (la lupa y la huella) → calle (la tarta: la sorpresa)
import * as calle from './lib/lugares/calle.js';
import * as desvan from './lib/lugares/desvan.js';
import { PALABRAS } from './historias/audio/tiempos.js';
import { relojAtras, puertaDeMina, lupa, banqueta, tarta, notasDeMina, puntoReloj, puntaAguja, TIMBRE, TARTA, NOTAS, BANQUETA } from './historias/objetos.js';

const letras = PALABRAS;
const limpia = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
const T = (palabra, desde = 0) => {
  const p = letras.find(p => p.t >= desde && limpia(p.texto) === limpia(palabra));
  if (!p) throw new Error(`No encuentro "${palabra}" desde el segundo ${desde}`);
  return p.t;
};
const juntos = (...fs) => (t, pj) => fs.forEach(f => f && f(t, pj));
const fin = letras.at(-1).hasta;
const V = 0.38;                               // viaje rápido
const C = puntoReloj();                       // centro del reloj
const c1 = T('Quico', 12) - 0.1;             // → desván
const c2 = T('Corrió') - 0.1;                // → calle
const c3 = T('Era') - 0.1;                   // → calle con la tarta
const para = T('siete', 43) - 0.1;           // el reloj se para en el 7
// la edad que marca la aguja pequeña: de 80 a 7
const EDAD = [[0, 80], [T('Ayer') - 0.1, 14], [T('aguja'), 11], [T('paró'), 10], [para, 7]];
const MINA = { alto: 1.5 };
const NINA = 0.55;                            // tamaño de Mina de niña

// ─── SONIDO
function sonido() {
  const ef = [], pon = (t, archivo, vol = 1) => ef.push({ t, archivo, vol });
  const salto = 'kenney/maximize_006.ogg', magia = 'propios/subidon.wav', nota = 'kenney/card-place-1.ogg';
  for (let i = 0; i < 6; i++) pon(0.1 + i * 0.4, i % 2 ? 'kenney/tick_001.ogg' : 'kenney/tick_002.ogg', 0.7);   // tac-tic (al revés)
  pon(T('canas') - 0.35, magia, 0.5); pon(T('canas'), 'kenney/pluck_001.ogg', 0.7);
  pon(T('arrugas') - 0.35, magia, 0.5); pon(T('arrugas'), 'kenney/pluck_001.ogg', 0.7);
  for (const t of [T('llegaba'), T('timbre') + 0.1, T('propia') + 0.1]) pon(t, salto, 0.45);                    // saltitos al timbre
  for (const [w, d] of [['tablero', 13], ['reloj', 15], ['paraba', 15], ['semana', 16]]) pon(T(w, d) - 0.05, nota, 0.75);
  for (let i = 0; i < 7; i++) pon(T('Corrió') + 0.05 + i * 0.18, i % 2 ? 'kenney/footstep_concrete_001.ogg' : 'kenney/footstep_concrete_000.ogg', 0.6);
  pon(T('lupa') - 0.05, 'kenney/metalClick.ogg', 0.6);
  pon(T('años', 29), 'propios/sorpresa.wav', 0.5);
  pon(T('huella'), 'kenney/pluck_001.ogg', 0.7);
  pon(T('Era') + 0.6, 'propios/sorpresa.wav', 0.6); pon(T('Mina', 37), salto, 0.45);
  pon(T('cumpleaños') - 0.1, 'kenney/drop_002.ogg', 0.8);
  pon(T('ochenta') - 0.05, 'kenney/card-slide-1.ogg', 0.6);
  for (let i = 0; i < 4; i++) pon(T('paró') + i * 0.3, i % 2 ? 'kenney/tick_001.ogg' : 'kenney/tick_002.ogg', 0.7);
  pon(para, 'kenney/metalClick.ogg', 0.8); pon(para + 0.02, 'kenney/impactBell_heavy_000.ogg', 0.25);
  pon(T('Mañana', 44) - 0.05, 'kenney/drop_001.ogg', 0.8);
  pon(T('tercera') + 0.1, salto, 0.5); pon(T('vez', 47.5), 'propios/sorpresa.wav', 0.5);
  return {
    voz: 'historias/audio/voz.mp3',
    musica: { archivo: 'musica/sneaky-snitch.mp3', vol: 0.3, desde: 30 },
    ambientes: [{ archivo: 'propios/grillos.wav', desde: 0, hasta: c1, vol: 0.1 }, { archivo: 'propios/grillos.wav', desde: c2, vol: 0.1 }],
    efectos: ef,
    viajes: { archivo: 'propios/whoosh.wav', largo: 'propios/whoosh-largo.wav', vol: 0.32 },
  };
}

const reloj = (s, lugar) => relojAtras(s, lugar, { anos: T('años', 29) - 0.05, huella: T('huella') - 0.05, para, claves: EDAD });

export default {
  duracion: +(fin + 0.5).toFixed(2),
  temblor: 1.8,
  planosAbiertos: false,   // este video se hizo antes: se queda como se publicó
  letras,
  sonido: sonido(),
  tramos: [
    // ───────────── 1 · CALLE: el reloj va hacia atrás y Mina rejuvenece
    {
      desde: 0, lugar: calle,
      extras: (s, lugar) => (puertaDeMina(s), reloj(s, lugar)),
      personajes: {
        mina: { dibujo: 'minaAbuela', opciones: MINA, guion: {
          suelo: 0.18,
          posiciones: [{ t: 0, pos: [-5.5, -3.3] }, { t: T('Ayer') - 0.1, pos: [-6.0, -1.7] }],
          dibujos: [{ t: T('canas') - 0.05, dibujo: 'minaArrugas' }, { t: T('arrugas') - 0.05, dibujo: 'mina' }],
          tamanos: [{ t: T('Ayer') - 0.1, tam: NINA }],
          caras: [{ t: 0, cara: 'normal' }, { t: T('joven'), cara: 'feliz' }, { t: T('Primero'), cara: 'normal' }, { t: T('canas') - 0.05, cara: 'sorpresa' },
            { t: T('arrugas') - 0.05, cara: 'feliz' }, { t: T('Ayer') - 0.1, cara: 'curioso' }, { t: T('propia'), cara: 'preocupado' }],
          saltos: [T('llegaba'), T('timbre') + 0.1, T('propia') + 0.1] } },
      },
      camara: [
        { t: 0, mira: C, llena: 0.45, ang: 70, alto: 0.02, fov: 40, acercar: 0.25 },                                  // el reloj llena la pantalla
        { t: T('atrás') - 0.1, mira: C, llena: 0.3, ang: 50, alto: 0.02, fov: 40, llegar: 0.3, acercar: 0.2 },            // las agujas giran al revés
        { t: T('Y', 2) - 0.08, mira: 'mina', llena: 1.6, ang: 60, fov: 42, llegar: V, acercar: 0.2 },                     // Mina, de abuela
        { t: T('joven') - 0.1, mira: 'mina', llena: 0.95, ang: 75, fov: 40, llegar: 0.3, acercar: 0.25 },
        { t: T('Primero') - 0.1, mira: 'mina', llena: 1.0, ang: 95, fov: 40, llegar: 0.35, acercar: 0.2 },             // se le van las canas
        { t: T('Luego') - 0.08, mira: 'mina', llena: 0.9, ang: 60, fov: 40, llegar: 0.3, acercar: 0.25 },              // y las arrugas
        { t: T('Ayer') - 0.1, mira: [-6.1, 0.95, -1.7], llena: 1.9, ang: 60, alto: 0.1, fov: 45, llegar: 0, acercar: 0.15 },   // la niña y su puerta
        { t: T('timbre') - 0.08, mira: TIMBRE, llena: 0.55, ang: 80, fov: 40, llegar: 0.3, acercar: 0.2 },             // el timbre, muy alto
        { t: T('propia') - 0.1, mira: 'mina', llena: 0.8, ang: 50, alto: 0.35, fov: 40, llegar: 0.3, acercar: 0.25 },     // Mina, desde arriba: qué pequeña
      ],
      luz: [{ t: 0, ambiente: 'calida' }],
    },

    // ───────────── 2 · DESVÁN: Quico echa cuentas
    {
      desde: c1, lugar: desvan,
      extras: s => notasDeMina(s, { lunes: T('tablero') - 0.05, martes: T('reloj', 15) - 0.05, ayer: T('paraba') - 0.05, bebe: T('semana') - 0.05 }),
      personajes: {
        quico: { guion: { posiciones: [{ t: 0, pos: [-2.9, -0.35] }], caras: [
          { t: 0, cara: 'curioso' }, { t: T('tablero'), cara: 'picaro' }, { t: T('semana'), cara: 'preocupado' }, { t: T('bebé'), cara: 'sorpresa' }],
          saltos: [T('bebé') + 0.05] } },
      },
      camara: [
        { t: c1, mira: 'quico', llena: 1.3, ang: 35, fov: 40, acercar: 0.3 },
        { t: T('cuentas') - 0.08, mira: 'tablero', llena: 1.9, fov: 45, llegar: 0.4, acercar: 0.2 },
        { t: T('tablero') - 0.1, mira: NOTAS.lunes, ang: 90, llena: 0.42, fov: 40, llegar: V, acercar: 0.2 },        // LUNES: 80
        { t: T('reloj', 15) - 0.1, mira: NOTAS.martes, ang: 90, llena: 0.42, fov: 40, llegar: 0.3, acercar: 0.2 },  // MARTES: 40
        { t: T('paraba') - 0.1, mira: NOTAS.ayer, ang: 90, llena: 0.42, fov: 40, llegar: 0.3, acercar: 0.2 },        // AYER: 9
        { t: T('semana') - 0.1, mira: NOTAS.bebe, ang: 90, llena: 0.55, fov: 40, llegar: V, acercar: 0.25 },        // 1 SEMANA = BEBÉ
        { t: T('bebé') - 0.08, mira: 'quico', llena: 1.05, ang: 10, fov: 40, llegar: 0.3, acercar: 0.3 },
      ],
      luz: [{ t: 0, ambiente: 'calma' }, { t: T('semana') - 0.1, ambiente: 'tension', cambio: 0.6 }],
    },

    // ───────────── 3 · CALLE: Quico corre, Mina no quiere pararlo, la lupa y la huella
    {
      desde: c2, lugar: calle,
      extras: (s, lugar) => juntos(puertaDeMina(s), reloj(s, lugar), lupa(s, { desde: T('lupa') - 0.05, hasta: c3 + 1 })),
      personajes: {
        quico: { guion: {
          suelo: 0.18,
          posiciones: [{ t: 0, pos: [2.0, 0.2] }, { t: T('Corrió'), pos: [-5.0, -1.2], llegar: 1.2 }, { t: T('Así', 22), pos: [-5.15, -4.75], llegar: 0.7 }],
          caras: [{ t: 0, cara: 'preocupado' }, { t: T('Pero'), cara: 'sorpresa' }, { t: T('Así', 22), cara: 'curioso' }, { t: T('lupa'), cara: 'picaro' },
            { t: T('años', 29), cara: 'sorpresa' }, { t: T('huella'), cara: 'curioso' }, { t: T('Alguien'), cara: 'sorpresa' }, { t: T('propósito'), cara: 'picaro' }],
          saltos: [T('años', 29), T('Alguien')] } },
        mina: { opciones: MINA, guion: {
          suelo: 0.18, posiciones: [{ t: 0, pos: [-6.0, -1.7] }], tamanos: [{ t: 0, tam: NINA }],
          caras: [{ t: 0, cara: 'normal' }, { t: T('Pero'), cara: 'picaro' }, { t: T('pararlo'), cara: 'feliz' }] } },
      },
      camara: [
        { t: c2, mira: 'quico', dist: 4.2, ang: -35, alto: 0.6, fov: 50, acercar: 0.1 },                                  // ¡corre!
        { t: T('Pero') - 0.1, mira: 'mina', llena: 0.75, ang: 45, alto: 0.1, fov: 40, llegar: V, acercar: 0.25 },          // Mina no quiere
        { t: T('quería', 21) - 0.05, mira: 'quico', llena: 1.1, ang: -20, fov: 40, llegar: 0.3, acercar: 0.25 },
        { t: T('Así', 22) - 0.1, mira: 'quico', llena: 1.7, ang: 35, fov: 42, llegar: V, acercar: 0.2 },        // Quico va al reloj
        { t: T('lupa') - 0.1, mira: puntoReloj(0.03, 0.02, 0.32), llena: 0.5, ang: 70, fov: 40, llegar: 0.35, acercar: 0.2 },
        { t: T('cerca') - 0.1, mira: C, llena: 0.32, ang: 70, fov: 40, llegar: 0.35, acercar: 0.25 },                     // a través de la lupa
        { t: T('aguja') - 0.08, mira: puntaAguja(EDAD, T('aguja'), 0.04), llena: 0.2, ang: 60, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('Marcaba', 29) - 0.08, mira: puntoReloj(0, 0.05), llena: 0.38, ang: 75, fov: 40, llegar: 0.3, acercar: 0.2 },                // ¡AÑOS!
        { t: T('huella') - 0.08, mira: puntaAguja(EDAD, T('huella')), llena: 0.12, ang: 70, fov: 40, llegar: 0.35, acercar: 0.2 },
        { t: T('dedo') - 0.05, mira: puntaAguja(EDAD, T('dedo')), llena: 0.075, ang: 70, fov: 40, llegar: 0.25, acercar: 0.2 },
        { t: T('Alguien') - 0.1, mira: 'quico', llena: 1.15, ang: 30, fov: 40, llegar: V, acercar: 0.3 },
        { t: T('propósito') - 0.1, mira: 'quico', llena: 0.85, ang: 5, fov: 40, llegar: 0.3, acercar: 0.3 },
      ],
      luz: [{ t: 0, ambiente: 'calida' }, { t: T('Alguien') - 0.1, ambiente: 'misterio', cambio: 0.6 }],
    },

    // ───────────── 4 · CALLE: era Mina; la tarta de 80 velas… y la de 7
    {
      desde: c3, lugar: calle,
      extras: (s, lugar) => (puertaDeMina(s), banqueta(s), lugar.ambientes.fiesta = { farola: 1.1, farolillo: 1.3, luzVentana: 0.35, luna: 1.2, relleno: 1.5, exposicion: 1.1 }, juntos(reloj(s, lugar), tarta(s, { aparece: T('cumpleaños') - 0.1, siete: T('Mañana', 44) - 0.05 }))),
      personajes: {
        mina: { opciones: MINA, guion: {
          suelo: 0.18 + BANQUETA.alto, posiciones: [{ t: 0, pos: BANQUETA.pos }], tamanos: [{ t: 0, tam: NINA }],
          caras: [{ t: 0, cara: 'picaro' }, { t: T('cumpleaños'), cara: 'feliz' }, { t: T('ochenta'), cara: 'preocupado' }, { t: T('paró'), cara: 'picaro' },
            { t: T('Mañana', 44), cara: 'feliz' }, { t: T('tercera'), cara: 'picaro' }],
          saltos: [T('Mina', 37), T('siete', 46), T('tercera') + 0.1] } },
      },
      camara: [
        { t: c3, mira: 'mina', llena: 1.5, ang: 85, alto: 0.1, fov: 42, acercar: 0.25 },                      // Quico se gira… y ahí está ella
        { t: T('Mina', 37) - 0.05, mira: 'mina', llena: 0.75, ang: 70, fov: 40, llegar: 0.3, acercar: 0.25 },
        { t: T('cumpleaños') - 0.1, mira: TARTA, llena: 0.75, ang: 45, alto: 0.3, fov: 42, llegar: V, acercar: 0.2 },
        { t: T('ochenta') - 0.08, mira: TARTA, llena: 0.55, ang: 65, alto: 0.45, fov: 40, llegar: 0.3, acercar: 0.25 },    // ¡80 velas!
        { t: T('Así', 42) - 0.1, mira: C, llena: 0.38, ang: 70, fov: 40, llegar: V, acercar: 0.2 },                       // lo para en el 7
        { t: para - 0.05, mira: puntoReloj(0, 0.07), llena: 0.24, ang: 70, fov: 40, llegar: 0.25, acercar: 0.2 },
        { t: T('Mañana', 44) - 0.1, mira: TARTA, llena: 0.6, ang: 35, alto: 0.3, fov: 42, llegar: V, acercar: 0.2 },      // 7 velas
        { t: T('siete', 46) - 0.08, mira: 'mina', llena: 1.6, ang: 25, alto: 0.15, fov: 42, llegar: 0.35, acercar: 0.2 },
        { t: T('tercera') - 0.08, mira: 'mina', llena: 0.62, ang: 75, fov: 40, llegar: 0.3, acercar: 0.3 },              // ¡por tercera vez!
      ],
      luz: [{ t: 0, ambiente: 'misterio' }, { t: T('cumpleaños') - 0.1, ambiente: 'fiesta', cambio: 0.5 }],
    },
  ],
};
