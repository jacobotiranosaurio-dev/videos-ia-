// "El gato que vuelve más gordo" · VIDEO COMPLETO (~49 s) con la voz de verdad.
// Partes: calle (engorda) → tejado (las tres ventanas) → desván (siete nombres) → calle al amanecer (vuelve con Mina)
//         → calle al amanecer (en sus brazos) → calle de noche (la ventana de Quico: el octavo nombre)
import * as THREE from 'three';
import * as calle from './lib/lugares/calle.js';
import * as desvan from './lib/lugares/desvan.js';
import { PALABRAS } from './historias/audio/tiempos.js';
import { puertaConGatera, dieta, tejado, notasDeNombres, corazon, ventanaDeQuico, GATERA, CUENCO, CORNISA, ventana, plato, sitioGato,
  SITIOS_NOTAS, VENTANA_QUICO, REPISA, PLATO_QUICO } from './historias/objetos.js';

const letras = PALABRAS;
const limpia = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
const T = (palabra, desde = 0) => {
  const p = letras.find(p => p.t >= desde && limpia(p.texto) === limpia(palabra));
  if (!p) throw new Error(`No encuentro "${palabra}" desde el segundo ${desde}`);
  return p.t;
};
const juntos = (...fs) => (t, pj) => fs.forEach(f => f && f(t, pj));
const fin = letras.at(-1).hasta;
const V = 0.38;
const c1 = T('tejado') - 0.1;              // → tejado
const c2 = T('Quico', 29) - 0.1;           // → desván
const c3 = T('Al', 33.5) - 0.1;                  // → amanecer
const c4 = T('durmió') - 0.15;             // → en brazos de Mina
const c5 = T('Desde') - 0.1;               // → la ventana de Quico
const GATO = { alto: 0.6 }, MINA = { alto: 1.5 };
const ventanas = [T('Primera'), T('Segunda'), T('Tercera')];
const comidas = [T('sardinas'), T('leche'), T('cruasán')];
const nombres = [T('Bigotes'), T('Pelusa'), T('Comandante')];
const notas = Array.from({ length: 7 }, (_, i) => T('siete', 30) + i * 0.38);
const amanecer = { farola: 0.3, farolillo: 0.4, luzVentana: 0.5, luna: 0.4, relleno: 3.2, rosa: 0.3, niebla: '#d98b6a', exposicion: 1.3 };
const CIELO = '#e59a74';   // cielo rosado del amanecer

// ─── SONIDO
function sonido() {
  const ef = [], pon = (t, archivo, vol = 1) => ef.push({ t, archivo, vol });
  const salto = 'kenney/maximize_006.ogg', pop = 'kenney/drop_001.ogg', nota = 'kenney/card-place-1.ogg';
  for (const t of [T('gordo'), T('gordo', 9)]) { pon(t - 0.3, 'propios/subidon.wav', 0.4); pon(t, pop, 0.9); }   // ¡engorda!
  pon(T('dieta') - 0.1, 'kenney/metalClick.ogg', 0.6);
  for (let i = 0; i < 3; i++) pon(T('dieta') + 0.1 + i * 0.12, 'kenney/tick_001.ogg', 0.5);                     // tres bolitas
  pon(T('Nada') + 0.05, 'propios/bajon.wav', 0.35);
  pon(T('escondió'), 'kenney/cloth1.ogg', 0.8);
  for (const t of [T('cabía'), T('gatera') + 0.05, T('gatera') + 0.4]) pon(t + 0.2, 'kenney/impactSoft_medium_000.ogg', 0.8);   // ¡no cabe!
  for (let i = 0; i < 6; i++) pon(T('medianoche') + 0.1 + i * 0.22, i % 2 ? 'kenney/footstep_concrete_001.ogg' : 'kenney/footstep_concrete_000.ogg', 0.5);
  pon(T('saltó'), salto, 0.6); pon(c1 + 0.35, 'kenney/impactSoft_medium_000.ogg', 0.6);
  for (let i = 0; i < 3; i++) { pon(ventanas[i] - 0.05, 'kenney/creak1.ogg', 0.5); pon(comidas[i] - 0.05, nota, 0.7); pon(nombres[i], 'kenney/drop_002.ogg', 0.8); pon(nombres[i] + 0.05, salto, 0.35); }
  for (const t of notas) pon(t - 0.03, nota, 0.5);
  pon(T('nombres', 32) , 'propios/sorpresa.wav', 0.45);
  for (const t of [T('durmió'), T('Porque', 38) + 0.3, T('Pero', 40) + 0.2]) pon(t, 'propios/ronquido.wav', 0.45);   // ronronea
  pon(T('cariño') - 0.3, 'propios/subidon.wav', 0.4); pon(T('cariño'), 'kenney/pluck_001.ogg', 0.7);
  pon(T('plato', 44) - 0.05, nota, 0.8);
  pon(T('ocho') , 'kenney/drop_002.ogg', 0.8); pon(T('ocho') + 0.05, salto, 0.45); pon(T('nombres', 47.5), 'propios/sorpresa.wav', 0.5);
  return {
    voz: 'historias/audio/voz.mp3',
    musica: { archivo: 'musica/sneaky-snitch.mp3', vol: 0.3, desde: 95 },
    ambientes: [{ archivo: 'propios/grillos.wav', desde: 0, hasta: c2, vol: 0.1 }, { archivo: 'propios/grillos.wav', desde: c5, vol: 0.12 }],
    efectos: ef,
    viajes: { archivo: 'propios/whoosh.wav', largo: 'propios/whoosh-largo.wav', vol: 0.32 },
  };
}

// Planos menos apretados: los planos cercanos se abren un 40 % y la cámara se acerca menos en las pausas
const abrir = plan => plan.map(p => ({ ...p, ...(p.llena && p.llena < 1.3 ? { llena: +Math.max(p.llena * 1.4, 0.85).toFixed(2) } : {}), acercar: Math.min(p.acercar ?? 0.12, 0.15) }));

const escena = {
  duracion: +(fin + 0.5).toFixed(2),
  temblor: 1.8,
  letras,
  sonido: sonido(),
  tramos: [
    // ───────────── 1 · CALLE: el gato sale, vuelve más gordo, no cabe por la gatera; Quico lo sigue
    {
      desde: 0, lugar: calle,
      extras: s => juntos(puertaConGatera(s), dieta(s, { cuenco: T('dieta') - 0.1, saco: T('Le', 7) - 0.1, esconde: T('escondió') + 0.15 })),
      personajes: {
        gato: { opciones: GATO, guion: {
          suelo: 0.18,
          posiciones: [{ t: 0, pos: [-6.0, -2.35] }, { t: 0.2, pos: [-3.2, 0.6], llegar: 2.0 },
            { t: T('Y', 2) - 0.1, pos: [-3.0, 0.4] }, { t: T('Y', 2), pos: [-5.0, -2.75], llegar: 1.8 },
            { t: T('Un', 10) - 0.1, pos: [-6.05, -2.35] },
            { t: T('medianoche'), pos: [4.9, 0.4], llegar: 1.2 }],
          dibujos: [{ t: T('gordo') - 0.05, dibujo: 'gatoGordo' }, { t: T('gordo', 9) - 0.05, dibujo: 'gatoGordisimo' }],
          caras: [{ t: 0, cara: 'feliz' }, { t: T('gordo') - 0.05, cara: 'picaro' }, { t: T('dieta'), cara: 'preocupado' }, { t: T('Nada'), cara: 'feliz' },
            { t: T('gordo', 9) - 0.05, cara: 'picaro' }, { t: T('cabía'), cara: 'sorpresa' }, { t: T('medianoche'), cara: 'picaro' }],
          saltos: [T('cabía') + 0.2, T('gatera') + 0.05, T('gatera') + 0.4, T('saltó')] } },
        mina: { opciones: MINA, guion: {
          suelo: 0.18, posiciones: [{ t: 0, pos: [-5.55, -3.45] }],
          caras: [{ t: 0, cara: 'normal' }, { t: T('gordo'), cara: 'sorpresa' }, { t: T('dieta'), cara: 'picaro' }, { t: T('Nada'), cara: 'preocupado' },
            { t: T('escondió'), cara: 'picaro' }, { t: T('gordo', 9), cara: 'sorpresa' }, { t: T('cabía'), cara: 'preocupado' }] } },
        quico: { guion: {
          suelo: 0.18, posiciones: [{ t: 0, pos: [1.0, 4.0] }, { t: T('Así', 12) - 0.12, pos: [-3.4, 0.9] }, { t: T('medianoche') + 0.1, pos: [2.6, 1.2], llegar: 1.4 }],
          caras: [{ t: 0, cara: 'curioso' }, { t: T('seguirlo'), cara: 'picaro' }] } },
      },
      camara: [
        { t: 0, mira: 'gato', llena: 0.9, ang: 60, alto: 0.15, fov: 42, acercar: 0.15 },                         // sale por la gatera
        { t: T('cada') - 0.05, mira: 'gato', dist: 3.2, ang: 15, alto: 0.7, fov: 45, llegar: 0.45, acercar: 0.1 },   // se va en la noche
        { t: T('Y', 2) - 0.1, mira: 'gato', llena: 1.1, ang: 110, alto: 0.15, fov: 42, llegar: 0, acercar: 0.15 },   // vuelve…
        { t: T('gordo') - 0.12, mira: 'gato', llena: 0.75, ang: 70, alto: 0.05, fov: 40, llegar: 0.3, acercar: 0.25 },  // ¡más gordo!
        { t: T('Mina', 5) - 0.1, mira: [-5.15, 0.75, -3.1], llena: 1.8, ang: 70, fov: 42, llegar: V, acercar: 0.2 },   // la dieta
        { t: T('Nada') - 0.05, mira: 'gato', llena: 0.75, ang: 15, fov: 40, llegar: 0.3, acercar: 0.25 },
        { t: T('Le', 7) - 0.1, mira: [-5.3, 0.8, -3.6], llena: 1.7, ang: 80, fov: 40, llegar: 0.3, acercar: 0.2 },              // esconde el saco
        { t: T('Más', 8.8) - 0.08, mira: 'gato', llena: 0.8, ang: 15, fov: 40, llegar: V, acercar: 0.25 },            // ¡más gordo todavía!
        { t: T('Un', 10) - 0.1, mira: [-6.15, 0.42, -2.35], llena: 1.0, ang: 70, alto: 0.1, fov: 42, llegar: 0, acercar: 0.2 },   // no cabe
        { t: T('gatera') - 0.08, mira: 'gato', llena: 0.65, ang: 95, fov: 40, llegar: 0.3, acercar: 0.25 },
        { t: T('Así', 12) - 0.1, mira: 'quico', llena: 1.25, ang: -25, fov: 40, llegar: V, acercar: 0.2 },           // Quico lo seguirá
        { t: T('seguirlo') - 0.1, mira: 'quico', llena: 0.9, ang: 10, fov: 40, llegar: 0.3, acercar: 0.3 },
        { t: T('A', 14.5) - 0.1, mira: 'gato', dist: 3.6, ang: 20, alto: 1.2, fov: 46, llegar: 0.45, acercar: 0.1 },   // de noche, a seguirlo
        { t: T('saltó') - 0.1, mira: [5.2, 1.7, 0.4], dist: 3.0, ang: -65, alto: -0.9, fov: 46, llegar: 0.3, acercar: 0.15 }, // ¡salta!
      ],
      luz: [{ t: 0, ambiente: 'noche' }, { t: T('mañana') - 0.1, ambiente: 'calida', cambio: 0.5 }, { t: T('A', 14.5) - 0.1, ambiente: 'misterio', cambio: 0.6 }],
    },

    // ───────────── 2 · TEJADO: tres ventanas, tres cenas, tres nombres
    {
      desde: c1, lugar: calle,
      extras: s => tejado(s, { ventanas, comidas, nombres }),
      personajes: {
        gato: { dibujo: 'gatoGordisimo', opciones: GATO, guion: {
          suelo: CORNISA,
          posiciones: [{ t: 0, pos: [6.18, 2.6] }, ...[0, 1, 2].map(i => ({ t: ventanas[i], pos: sitioGato(i), llegar: 0.9 }))],
          caras: [{ t: 0, cara: 'picaro' }, ...[0, 1, 2].flatMap(i => [{ t: comidas[i], cara: 'feliz' }, { t: nombres[i], cara: i === 1 ? 'sorpresa' : 'picaro' }])],
          saltos: [c1 + 0.02, ...nombres.map(t => t + 0.05)] } },
      },
      camara: [
        { t: c1, mira: 'gato', dist: 2.6, ang: -55, alto: 0.4, fov: 46, acercar: 0.15 },                          // aterriza en la cornisa
        ...[0, 1, 2].flatMap(i => [
          { t: ventanas[i] - 0.1, mira: ventana(i), llena: 1.7, ang: [-75, -110, -70][i], fov: 42, llegar: 0.45, acercar: 0.2 },
          { t: comidas[i] - 0.08, mira: plato(i), llena: 0.62, ang: [-70, -80, -100][i], alto: 0.25, fov: 40, llegar: 0.3, acercar: 0.25 },
          { t: nombres[i] - 0.45, mira: [sitioGato(i)[0], CORNISA + 0.5, sitioGato(i)[1]], llena: 1.45, ang: [-100, -75, -85][i], fov: 40, llegar: 0.3, acercar: 0.25 },
        ]),
      ],
      luz: [{ t: 0, ambiente: 'misterio' }],
    },

    // ───────────── 3 · DESVÁN: siete casas, siete cenas, siete nombres
    {
      desde: c2, lugar: desvan,
      extras: s => notasDeNombres(s, notas),
      personajes: {
        quico: { guion: { posiciones: [{ t: 0, pos: [-2.9, -0.35] }], caras: [{ t: 0, cara: 'curioso' }, { t: T('nombres', 32), cara: 'sorpresa' }], saltos: [T('nombres', 32) + 0.05] } },
      },
      camara: [
        { t: c2, mira: 'quico', llena: 1.3, ang: 35, fov: 40, acercar: 0.3 },
        { t: T('casas', 30) - 0.1, mira: [-3.85, 1.55, -1.6], ang: 90, llena: 1.25, fov: 42, llegar: 0.4, acercar: 0.2 },
        { t: T('cenas') - 0.08, mira: [-3.85, 1.55, -1.25], ang: 80, llena: 0.85, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('nombres', 32) - 0.08, mira: [SITIOS_NOTAS[2][0], SITIOS_NOTAS[2][1] - 0.2, SITIOS_NOTAS[2][2]], ang: 90, llena: 0.42, fov: 40, llegar: 0.3, acercar: 0.25 },   // COMANDANTE
      ],
      luz: [{ t: 0, ambiente: 'calma' }],
    },

    // ───────────── 4 · CALLE AL AMANECER: el gato vuelve con Mina
    {
      desde: c3, lugar: calle,
      extras: (s, lugar) => (s.background = new THREE.Color(CIELO), lugar.ambientes.amanecer = amanecer, puertaConGatera(s)),
      personajes: {
        gato: { dibujo: 'gatoGordisimo', opciones: GATO, guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [-2.2, 1.4] }, { t: c3 + 0.1, pos: [-5.1, -2.9], llegar: 2.4 }], caras: [{ t: 0, cara: 'feliz' }] } },
        mina: { opciones: MINA, guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [-5.55, -3.45] }], caras: [{ t: 0, cara: 'feliz' }] } },
      },
      camara: [
        { t: c3, mira: [-3.5, 4.5, -8.0], dist: 10, ang: 15, alto: -2.6, fov: 55, acercar: 0.15 },                      // el pueblo despierta
        { t: T('gato', 35) - 0.1, mira: 'gato', llena: 1.2, ang: 40, alto: 0.2, fov: 42, llegar: 0.45, acercar: 0.15 },
      ],
      luz: [{ t: 0, ambiente: 'amanecer' }],
    },

    // ───────────── 5 · CALLE AL AMANECER: dormido en sus brazos
    {
      desde: c4, lugar: calle,
      extras: (s, lugar) => (s.background = new THREE.Color(CIELO), lugar.ambientes.amanecer = amanecer, juntos(puertaConGatera(s), corazon(s, [-5.42, 1.72, -3.3], T('cariño') - 0.05))),
      personajes: {
        mina: { opciones: MINA, guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [-5.55, -3.45] }], caras: [{ t: 0, cara: 'feliz' }] } },
        gato: { dibujo: 'gatoGordisimo', opciones: GATO, guion: { suelo: 0.6, posiciones: [{ t: 0, pos: [-5.4, -3.39] }], caras: [{ t: 0, cara: 'parpadeo' }] } },
      },
      camara: [
        { t: c4, mira: 'mina', llena: 1.3, ang: 70, alto: -0.1, fov: 42, acercar: 0.2 },
        { t: T('Porque', 38) - 0.1, mira: 'gato', llena: 0.7, ang: 60, fov: 40, llegar: 0.35, acercar: 0.25 },
        { t: T('comer') - 0.1, mira: [-5.45, 1.05, -3.4], llena: 1.0, ang: 85, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('Pero', 40) - 0.1, mira: [-5.45, 1.2, -3.4], llena: 1.25, ang: 55, fov: 40, llegar: 0.3, acercar: 0.25 },
        { t: T('cariño') - 0.1, mira: [-5.45, 1.4, -3.4], llena: 1.2, ang: 70, fov: 40, llegar: 0.3, acercar: 0.3 },   // ❤
      ],
      luz: [{ t: 0, ambiente: 'amanecer' }],
    },

    // ───────────── 6 · CALLE DE NOCHE: el plato en la ventana de Quico… y el octavo nombre
    {
      desde: c5, lugar: calle,
      extras: s => ventanaDeQuico(s, { plato: T('plato', 44) - 0.05, nombre: T('ocho') - 0.05 }),
      personajes: {
        gato: { dibujo: 'gatoGordisimo', opciones: GATO, guion: {
          suelo: REPISA, posiciones: [{ t: 0, pos: [6.3, -25] }, { t: T('Y', 46) - 0.1, pos: [6.3, -10.05] }],
          caras: [{ t: 0, cara: 'normal' }, { t: T('Y', 46), cara: 'feliz' }, { t: T('ocho'), cara: 'picaro' }], saltos: [T('Y', 46) - 0.1, T('ocho') + 0.05] } },
      },
      camara: [
        { t: c5, mira: VENTANA_QUICO, dist: 7, ang: -45, alto: -3.2, fov: 48, acercar: 0.2 },
        { t: T('plato', 44) - 0.1, mira: PLATO_QUICO, llena: 0.5, ang: -70, alto: 0.1, fov: 40, llegar: 0.35, acercar: 0.25 },
        { t: T('Y', 46) - 0.1, mira: 'gato', llena: 1.0, ang: -80, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('ocho') - 0.1, mira: [6.25, REPISA + 0.95, -10.3], llena: 2.1, ang: -75, fov: 42, llegar: 0.3, acercar: 0.25 },
      ],
      luz: [{ t: 0, ambiente: 'misterio' }],
    },
  ],
};
escena.tramos.forEach(tr => { tr.camara = abrir(tr.camara); });
export default escena;
