// "El ladrón que dejaba cosas" · VIDEO COMPLETO (54 s) con la voz de verdad.
// Los tiempos de cada palabra salen del audio (motor/alinear.mjs + Whisper), no de una estimación.
// Partes: calle (presentación) → desván (el tablero y las fotos) → calle vacía (nadie lo ha visto)
//         → desván (la vigilancia, se duerme, la sorpresa) → calle (el remate: el ladrón nuevo).
import * as calle from './lib/lugares/calle.js';
import * as desvan from './lib/lugares/desvan.js';
import { clamp } from './lib/motor/util.js';
import { PALABRAS } from './historias/audio/tiempos.js';
import { notasDelLadron } from './historias/notas.js';
import { golpe, fotosViejas, cosasDeLaMesa, bolsaDeQuico, lunaQueSeMueve, MESA, AMBIENTES_MESA } from './historias/objetos.js';

const letras = PALABRAS;
// T('reloj', 13) = segundo en que empieza la palabra "reloj" a partir del segundo 13 (palabra exacta)
const limpia = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
const T = (palabra, desde = 0) => {
  const p = letras.find(p => p.t >= desde && limpia(p.texto) === limpia(palabra));
  if (!p) throw new Error(`No encuentro "${palabra}" desde el segundo ${desde}`);
  return p.t;
};
const juntos = (...fs) => (t, pj) => fs.forEach(f => f && f(t, pj));

// cambios de lugar (justo antes de la palabra que los pide)
const c1 = T('Y', 9) - 0.12;          // "Y Quico empezó a apuntarlo todo" → desván
const c2 = T('Pero', 26) - 0.12;      // "Pero nadie lo había visto nunca" → calle vacía
const c3 = T('Así', 30) - 0.12;       // "Así que Quico decidió pillarlo" → desván
const c4 = T('Desde', 50) - 0.12;     // "Desde esa noche..." → calle, remate
const despertar = T('Al', 42) - 0.05;
const notas = { paraguas: [-3.84, 1.55, -2.05], reloj: [-3.84, 1.25, -1.45], bufanda: [-3.84, 1.65, -0.95] };
const fotos = { tacho: [-3.85, 1.0, -2.2], mina: [-3.85, 0.97, -0.82] };
const VIAJE = 0.38;   // segundos que tarda un viaje rápido

// ─── SONIDO: cada efecto en su palabra. Música CC BY (Kevin MacLeod), efectos CC0 (Kenney) y propios.
function sonido() {
  const ef = [], pon = (t, archivo, vol = 1) => ef.push({ t, archivo, vol });
  const aparece = 'kenney/drop_002.ogg', salto = 'kenney/maximize_006.ogg', golpeSorpresa = 'propios/sorpresa.wav';
  // cosas que aparecen
  pon(T('dejar') - 0.05, aparece, 0.9); pon(T('reloj') - 0.05, aparece, 0.9);
  for (const [w, d] of [['paraguas', 12], ['reloj', 13], ['bufanda', 0]]) pon(T(w, d) - 0.05, 'kenney/card-slide-1.ogg', 0.8);
  pon(T('Tacho', 17), 'kenney/card-place-1.ogg', 0.8); pon(T('Mina', 20), 'kenney/card-place-1.ogg', 0.8);
  pon(T('linterna') - 0.05, 'kenney/metalClick.ogg', 0.8); pon(T('bocadillo') - 0.05, aparece, 0.8);
  // saltitos
  for (const t of [T('paraguas'), T('reloj') + 0.05, T('común'), T('Devolvía'), T('pillarlo'), despertar + 0.05, T('ti', 49)]) pon(t, salto, 0.45);
  // la bombilla se enciende
  pon(T('apuntarlo') - 0.12, 'kenney/switch_002.ogg', 0.9);
  // tic-tac: el reloj de Mina y las horas que pasan
  for (let i = 0; i < 4; i++) pon(T('reloj') + 0.15 + i * 0.5, i % 2 ? 'kenney/tick_002.ogg' : 'kenney/tick_001.ogg', 0.7);
  for (let t = T('Una', 38), i = 0; t < T('durmió'); t += 0.5, i++) pon(t, i % 2 ? 'kenney/tick_002.ogg' : 'kenney/tick_001.ogg', 0.75);
  pon(T('noche', 33) + 0.4, 'kenney/creak1.ogg', 0.5);                     // cruje el suelo del desván
  pon(T('durmió') + 0.2, 'propios/ronquido.wav', 0.5);
  // golpes de sorpresa
  pon(T('común'), golpeSorpresa, 0.3); pon(T('Devolvía'), golpeSorpresa, 0.45); pon(T('gafas'), golpeSorpresa, 0.45); pon(T('ti', 49), golpeSorpresa, 0.5);
  // final: la bolsa y los pasos
  pon(c4 + 0.05, 'kenney/cloth1.ogg', 0.7);
  for (let t = c4 + 0.25, i = 0; t < c4 + 3.8; t += 0.36, i++) pon(t, i % 2 ? 'kenney/footstep_concrete_001.ogg' : 'kenney/footstep_concrete_000.ogg', 0.45);
  return {
    voz: 'historias/audio/voz.mp3',
    musica: { archivo: 'musica/sneaky-snitch.mp3', vol: 0.3, desde: 0 },
    ambientes: [{ archivo: 'propios/grillos.wav', desde: 0, hasta: c1, vol: 0.12 }, { archivo: 'propios/grillos.wav', desde: c2, hasta: c3, vol: 0.14 }, { archivo: 'propios/grillos.wav', desde: c4, vol: 0.12 }],
    efectos: ef,
    viajes: { archivo: 'propios/whoosh.wav', largo: 'propios/whoosh-largo.wav', vol: 0.32 },
  };
}

export default {
  duracion: 54.8,
  temblor: 1.8,
  planosAbiertos: false,   // este video se hizo antes: se queda como se publicó
  letras,
  sonido: sonido(),   // voz + música + efectos (se mezclan con motor/mezclar.mjs)
  tramos: [
    // ───────────── 1 · CALLE: el ladrón que deja cosas (0 → 9,8 s) — igual que la escena aprobada, con los tiempos reales
    {
      desde: 0, lugar: calle,
      extras: (s, lugar) => {
        const { paraguas, reloj } = lugar.objetos;
        return t => {
          paraguas.scale.setScalar(golpe(t, T('dejar') - 0.05));
          reloj.scale.setScalar(golpe(t, T('reloj') - 0.05));
          reloj.rotation.z = Math.sin(t * 9) * 0.06 * clamp(t - T('reloj'), 0, 1);
        };
      },
      personajes: {
        quico: { guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [4.3, 0.45] }], caras: [{ t: 0, cara: 'curioso' }, { t: T('ladrón') - 0.1, cara: 'picaro' }] } },
        tacho: { guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [-5.4, 0.5] }], caras: [{ t: 0, cara: 'normal' }, { t: T('Tacho'), cara: 'curioso' }, { t: T('paraguas'), cara: 'sorpresa' }], saltos: [T('paraguas')] } },
        mina: { guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [-5.5, -3.3] }], caras: [{ t: 0, cara: 'normal' }, { t: T('reloj'), cara: 'sorpresa' }], saltos: [T('reloj') + 0.05] } },
      },
      camara: [
        { t: 0, mira: 'quico', llena: 1.35, ang: -15, fov: 40, acercar: 0.3 },
        { t: T('ladrón') - 0.1, mira: 'calle', dist: 11, ang: 0, alto: 4.5, fov: 50, llegar: 0.45, acercar: 0.15 },
        { t: T('casas') - 0.1, mira: 'tacho', llena: 2.3, ang: 70, fov: 42, llegar: 0.45, acercar: 0.2 },
        { t: T('dejar') - 0.05, mira: 'paraguas', llena: 0.85, ang: 55, fov: 40, llegar: 0.35, acercar: 0.25 },
        { t: T('Tacho') - 0.05, mira: 'tacho', llena: 1.3, ang: 75, fov: 40, llegar: 0.35, acercar: 0.25 },
        { t: T('paraguas') - 0.05, mira: [-5.85, 0.95, 1.2], llena: 2.3, ang: 15, fov: 42, llegar: 0.35, acercar: 0.15 },
        { t: T('suyo') - 0.05, mira: 'mina', llena: 1.9, ang: 75, fov: 42, llegar: 0.5, acercar: 0.15 },
        { t: T('Mina') - 0.05, mira: 'mina', llena: 1.3, ang: 55, fov: 40, llegar: 0.3, acercar: 0.25 },
        { t: T('reloj') - 0.05, mira: 'reloj', llena: 0.5, ang: 70, fov: 40, llegar: 0.35, acercar: 0.3 },
      ],
      luz: [{ t: 0, ambiente: 'noche' }, { t: T('suyo'), ambiente: 'misterio', cambio: 0.6 }],
    },

    // ───────────── 2 · DESVÁN: el tablero, lo que tienen en común, las fotos viejas, "devolvía" (9,8 → 26,5 s)
    {
      desde: c1, lugar: desvan,
      extras: s => juntos(
        notasDelLadron(s, { paraguas: T('paraguas', 12), reloj: T('reloj', 13), bufanda: T('bufanda') }),
        fotosViejas(s, { tacho: T('Tacho', 17), mina: T('Mina', 20) }),
      ),
      personajes: {
        quico: { guion: { posiciones: [{ t: 0, pos: [-2.9, -0.35] }], caras: [
          { t: 0, cara: 'curioso' }, { t: T('apuntarlo'), cara: 'feliz' }, { t: T('todos'), cara: 'preocupado' }, { t: T('común'), cara: 'sorpresa' },
          { t: T('Don', 17), cara: 'curioso' }, { t: T('El', 23), cara: 'preocupado' }, { t: T('Devolvía'), cara: 'sorpresa' }],
          saltos: [T('común'), T('Devolvía')] } },
      },
      camara: [
        { t: c1, mira: 'quico', llena: 1.3, ang: 35, fov: 40, acercar: 0.3 },
        { t: T('todo', 11) - 0.1, mira: 'tablero', llena: 1.9, fov: 45, llegar: 0.4, acercar: 0.15 },
        { t: T('paraguas', 12) - 0.05, mira: notas.paraguas, ang: 90, llena: 0.42, fov: 40, llegar: VIAJE, acercar: 0.2 },
        { t: T('reloj', 13) - 0.05, mira: notas.reloj, ang: 90, llena: 0.42, fov: 40, llegar: VIAJE, acercar: 0.2 },
        { t: T('bufanda') - 0.05, mira: notas.bufanda, ang: 90, llena: 0.42, fov: 40, llegar: VIAJE, acercar: 0.2 },
        { t: T('todos') - 0.1, mira: 'tablero', llena: 2.3, ang: 70, fov: 45, llegar: 0.4, acercar: 0.2 },
        { t: T('común') - 0.1, mira: 'quico', llena: 1.2, ang: 20, fov: 40, llegar: VIAJE, acercar: 0.3 },
        { t: T('Don', 17) - 0.1, mira: fotos.tacho, ang: 90, llena: 0.55, fov: 40, llegar: VIAJE, acercar: 0.2 },      // foto de Tacho joven
        { t: T('paraguas', 18.5) - 0.05, mira: [-3.85, 1.09, -2.17], ang: 85, llena: 0.3, fov: 40, llegar: 0.35, acercar: 0.2 },   // el paraguas de la foto
        { t: T('cuarenta') - 0.05, mira: fotos.tacho, ang: 85, llena: 0.46, fov: 40, llegar: 0.3, acercar: 0.2 },        // "HACE 40 AÑOS" llena la pantalla
        { t: T('Mina', 20) - 0.1, mira: fotos.mina, ang: 95, llena: 0.55, fov: 40, llegar: VIAJE, acercar: 0.2 },
        { t: T('reloj', 21.5) - 0.05, mira: [-3.85, 0.94, -0.87], ang: 92, llena: 0.28, fov: 40, llegar: 0.35, acercar: 0.2 },    // el reloj en su mano
        { t: T('niña') - 0.05, mira: fotos.mina, ang: 92, llena: 0.46, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('El', 23) - 0.1, mira: 'quico', llena: 1.8, ang: -25, fov: 42, llegar: 0.45, acercar: 0.2 },
        { t: T('Devolvía') - 0.1, mira: 'quico', llena: 1.1, ang: 10, fov: 40, llegar: 0.3, acercar: 0.3 },
      ],
      luz: [
        { t: 0, ambiente: 'misterio' }, { t: T('apuntarlo') - 0.1, ambiente: 'calma', cambio: 0.15 },
        { t: T('todos'), ambiente: 'tension', cambio: 0.5 }, { t: T('común'), ambiente: 'revelacion', cambio: 0.2 },
        { t: T('Don', 17), ambiente: 'calma', cambio: 0.6 }, { t: T('El', 23), ambiente: 'misterio', cambio: 0.5 },
        { t: T('Devolvía'), ambiente: 'revelacion', cambio: 0.15 },
      ],
    },

    // ───────────── 3 · CALLE VACÍA: nadie lo ha visto nunca (26,5 → 30,9 s)
    {
      desde: c2, lugar: calle,
      camara: [
        { t: c2, mira: 'calle', dist: 12, ang: 180, alto: 6, fov: 50, acercar: 0.2 },                                    // desde arriba, el pueblo dormido
        { t: T('visto') - 0.08, mira: 'quiosco', dist: 4.5, ang: -40, alto: 0.6, fov: 45, llegar: 0.45, acercar: 0.25 },            // el quiosco cerrado
        { t: T('Ni', 28) - 0.08, mira: 'paraguas', ang: 25, alto: 0.15, llena: 1.1, fov: 40, llegar: 0.4, acercar: 0.25 },   // el suelo: ni una huella
        { t: T('Ni', 29.5) - 0.08, mira: 'ventana', llena: 1.7, ang: 70, fov: 42, llegar: VIAJE, acercar: 0.25 },      // la ventana de Mina: ni un ruido
      ],
      luz: [{ t: 0, ambiente: 'noche' }],
    },

    // ───────────── 4 · DESVÁN: la vigilancia, se duerme, la sorpresa (30,9 → 50,5 s)
    {
      desde: c3, lugar: desvan,
      extras: (s, lugar) => (Object.assign(lugar.ambientes, AMBIENTES_MESA), juntos(
        cosasDeLaMesa(s, { linterna: T('linterna') - 0.05, bocadillo: T('bocadillo') - 0.05, despertar }),
        lunaQueSeMueve(lugar, T('Una', 38), T('durmió')),
      )),
      personajes: {
        quico: { guion: { posiciones: [{ t: 0, pos: [-0.25, -2.55] }], caras: [
          { t: 0, cara: 'picaro' }, { t: T('Esa', 33), cara: 'curioso' }, { t: T('Una', 38), cara: 'normal' }, { t: T('Tres'), cara: 'preocupado' },
          { t: T('durmió'), cara: 'parpadeo' }, { t: despertar, cara: 'sorpresa' }, { t: T('sobre', 43), cara: 'curioso' }, { t: T('ti', 49), cara: 'sorpresa' }],
          saltos: [T('pillarlo'), despertar + 0.05, T('ti', 49)] } },
      },
      camara: [
        { t: c3, mira: 'quico', llena: 1.3, ang: 15, fov: 40, acercar: 0.25 },
        { t: T('pillarlo') - 0.08, mira: 'quico', llena: 0.95, ang: -20, fov: 40, llegar: 0.3, acercar: 0.3 },
        { t: T('Esa', 33) - 0.1, mira: 'general', dist: 5.2, ang: 15, alto: 0.6, fov: 50, llegar: 0.45, acercar: 0.2 },  // el desván entero de noche
        { t: T('despierto') - 0.08, mira: 'quico', llena: 1.9, ang: 30, fov: 42, llegar: 0.4, acercar: 0.3 },                     // Quico vigila
        { t: T('lupa') - 0.08, mira: 'lupa', llena: 0.42, ang: 10, alto: 0.25, fov: 40, llegar: VIAJE, acercar: 0.2 },
        { t: T('linterna') - 0.08, mira: MESA.linterna, llena: 0.4, ang: 5, alto: 0.2, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('bocadillo') - 0.08, mira: MESA.bocadillo, llena: 0.4, ang: -10, alto: 0.2, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('Una', 38) - 0.1, mira: 'ventana', llena: 1.5, ang: 0, fov: 45, llegar: 0.45, acercar: 0.15 },              // la luna cruza la ventana
        { t: T('Dos', 39) - 0.08, mira: 'quico', llena: 1.5, ang: 20, fov: 40, llegar: VIAJE, acercar: 0.15 },
        { t: T('Tres') - 0.08, mira: 'quico', llena: 1.15, ang: 10, fov: 40, llegar: 0.3, acercar: 0.2 },
        { t: T('durmió') - 0.05, mira: 'quico', llena: 0.9, ang: 0, fov: 40, llegar: 0.3, acercar: 0.35 },               // acercamiento lento: se duerme
        { t: despertar, mira: 'quico', llena: 1.35, ang: 0, fov: 40, llegar: 0.2, acercar: 0.2 },                        // se despierta de golpe
        { t: T('sobre', 43) - 0.1, mira: [2.05, 1.0, -2.75], llena: 1.2, ang: 0, alto: 0.35, fov: 42, llegar: 0.4, acercar: 0.2 },
        { t: T('algo', 44) - 0.08, mira: MESA.gafas, llena: 0.6, ang: 10, alto: 0.25, fov: 40, llegar: 0.35, acercar: 0.25 },
        { t: T('gafas') - 0.08, mira: MESA.gafas, llena: 0.28, ang: 0, alto: 0.12, fov: 40, llegar: VIAJE, acercar: 0.25 }, // las gafas llenan la pantalla
        { t: T('nota') - 0.1, mira: MESA.nota, llena: 0.3, ang: 0, alto: 0.3, fov: 40, llegar: VIAJE, acercar: 0.2 },      // "AHORA TE TOCA A TI"
        { t: T('ti', 49) - 0.1, mira: 'quico', llena: 1.25, ang: 15, fov: 40, llegar: 0.3, acercar: 0.3 },
      ],
      luz: [
        { t: 0, ambiente: 'calma' }, { t: T('Esa', 33) - 0.1, ambiente: 'vigilia', cambio: 0.5 },                    // noche: casi solo la luna
        { t: T('durmió'), ambiente: 'misterio', cambio: 0.8 }, { t: despertar, ambiente: 'manana', cambio: 0.25 },
        { t: T('gafas'), ambiente: 'hallazgo', cambio: 0.2 }, { t: T('nota'), ambiente: 'vigilia', cambio: 0.4 },
        { t: T('ti', 49) - 0.1, ambiente: 'revelacion', cambio: 0.15 },
      ],
    },

    // ───────────── 5 · CALLE: el remate — hay un ladrón nuevo (50,5 → final)
    {
      desde: c4, lugar: calle,
      extras: s => bolsaDeQuico(s),
      personajes: {
        quico: { guion: { suelo: 0.18, posiciones: [{ t: 0, pos: [3.4, 1.4] }, { t: c4 + 0.2, pos: [0.6, -4.2], llegar: 3.6 }],
          caras: [{ t: 0, cara: 'picaro' }, { t: T('nuevo') - 0.1, cara: 'feliz' }] } },
      },
      camara: [
        { t: c4, mira: 'quico', dist: 7, ang: 25, alto: 3.2, fov: 50, acercar: 0.15 },                                    // de lejos: sale de noche con la bolsa
        { t: T('Quico', 52) - 0.1, mira: 'quico', llena: 2.3, ang: -30, fov: 42, llegar: 0.45, acercar: 0.15 },
        { t: T('nuevo') - 0.1, mira: 'quico', llena: 1.15, ang: -10, fov: 40, llegar: 0.3, acercar: 0.3 },              // cara del ladrón nuevo
      ],
      luz: [{ t: 0, ambiente: 'misterio' }, { t: T('nuevo') - 0.1, ambiente: 'calida', cambio: 0.3 }],
    },
  ],
};
