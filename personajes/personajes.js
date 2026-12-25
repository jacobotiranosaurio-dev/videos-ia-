// Personajes planos con contorno negro, dibujados con SVG.
// Cada personaje tiene: cuerpo, cabeza y 6 caras. Las caras son piezas separadas
// para poder cambiarlas en el motor durante la animación.

const L = '#151515';           // color del contorno
const W = 7;                   // grosor del contorno

export const CARAS = ['normal', 'feliz', 'sorpresa', 'curioso', 'preocupado', 'picaro'];
export const NOMBRES_CARAS = {
  normal: 'Normal', feliz: 'Feliz', sorpresa: 'Sorpresa',
  curioso: 'Curioso', preocupado: 'Preocupado', picaro: 'Pícaro',
};

const st = (w = W) => `stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- piezas de cara comunes ----------
function ojos(cx, cy, cara, sep = 28, y = 5) {
  const xs = [cx - sep, cx + sep], ey = cy + y;
  switch (cara) {
    case 'feliz':
      return xs.map(x => `<path d="M${x - 10} ${ey + 3} Q${x} ${ey - 10} ${x + 10} ${ey + 3}" fill="none" ${st(6)}/>`).join('');
    case 'sorpresa':
      return xs.map(x => `<circle cx="${x}" cy="${ey}" r="14" fill="#fff" ${st(5)}/><circle cx="${x}" cy="${ey}" r="5.5" fill="${L}"/>`).join('');
    case 'parpadeo': // ojos cerrados un instante (para que el personaje parezca vivo)
      return xs.map(x => `<path d="M${x - 9} ${ey} Q${x} ${ey + 5} ${x + 9} ${ey}" fill="none" ${st(6)}/>`).join('');
    case 'curioso':
      return `<circle cx="${xs[0]}" cy="${ey + 1}" r="6" fill="${L}"/><circle cx="${xs[1]}" cy="${ey - 1}" r="8.5" fill="${L}"/>`;
    case 'picaro':
      return xs.map(x => `<path d="M${x - 10} ${ey} Q${x} ${ey + 11} ${x + 10} ${ey} Z" fill="${L}" ${st(4)}/><path d="M${x - 12} ${ey - 1} L${x + 12} ${ey - 1}" ${st(5)}/>`).join('');
    default:
      return xs.map(x => `<circle cx="${x}" cy="${ey}" r="6.5" fill="${L}"/>`).join('');
  }
}

function cejas(cx, cy, cara, sep = 28, y = -22) {
  const ey = cy + y, a = cx - sep, b = cx + sep;
  const c = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" ${st(6)}/>`;
  switch (cara) {
    case 'sorpresa': return `<path d="M${a - 12} ${ey - 8} Q${a} ${ey - 18} ${a + 12} ${ey - 8}" fill="none" ${st(6)}/><path d="M${b - 12} ${ey - 8} Q${b} ${ey - 18} ${b + 12} ${ey - 8}" fill="none" ${st(6)}/>`;
    case 'curioso': return c(a - 11, ey + 2, a + 11, ey + 2) + `<path d="M${b - 12} ${ey - 4} Q${b} ${ey - 18} ${b + 12} ${ey - 8}" fill="none" ${st(6)}/>`;
    case 'preocupado': return c(a - 12, ey + 2, a + 10, ey - 8) + c(b - 10, ey - 8, b + 12, ey + 2);
    case 'picaro': return c(a - 12, ey - 2, a + 10, ey + 3) + c(b - 10, ey - 6, b + 12, ey - 2);
    default: return '';
  }
}

function boca(cx, cy, cara, y = 42) {
  const my = cy + y;
  switch (cara) {
    case 'feliz': return `<path d="M${cx - 26} ${my - 8} Q${cx} ${my + 30} ${cx + 26} ${my - 8} Z" fill="#7b2430" ${st(6)}/>`;
    case 'sorpresa': return `<ellipse cx="${cx}" cy="${my + 4}" rx="10" ry="14" fill="#7b2430" ${st(6)}/>`;
    case 'curioso': return `<circle cx="${cx + 8}" cy="${my}" r="6" fill="#7b2430" ${st(5)}/>`;
    case 'preocupado': return `<path d="M${cx - 18} ${my + 2} q6 -7 12 0 q6 7 12 0 q6 -7 12 0" fill="none" ${st(6)}/>`;
    case 'picaro': return `<path d="M${cx - 18} ${my} Q${cx + 2} ${my + 10} ${cx + 22} ${my - 8}" fill="none" ${st(6)}/>`;
    default: return `<path d="M${cx - 14} ${my} Q${cx} ${my + 5} ${cx + 14} ${my}" fill="none" ${st(6)}/>`;
  }
}

const gota = (x, y) => `<path d="M${x} ${y} Q${x + 10} ${y + 16} ${x} ${y + 22} Q${x - 10} ${y + 16} ${x} ${y} Z" fill="#8fd3ff" ${st(4)}/>`;

// ---------- cuerpo común ----------
function cuerpo({ color, detalle = '', ancho = 110, alto = 185, y0 = 225 }) {
  const x0 = 150 - ancho / 2, piso = y0 + alto + 72;
  return `
  <path d="M${x0 + 8} ${y0 + 45} L${x0 - 32} ${y0 + 140}" fill="none" ${st(8)}/>
  <path d="M${x0 + ancho - 8} ${y0 + 45} L${x0 + ancho + 32} ${y0 + 140}" fill="none" ${st(8)}/>
  <path d="M${150 - 24} ${y0 + alto - 10} L${150 - 28} ${piso}" ${st(8)}/>
  <path d="M${150 + 24} ${y0 + alto - 10} L${150 + 28} ${piso}" ${st(8)}/>
  <ellipse cx="${150 - 36}" cy="${piso + 2}" rx="17" ry="8" fill="${L}"/>
  <ellipse cx="${150 + 36}" cy="${piso + 2}" rx="17" ry="8" fill="${L}"/>
  <rect x="${x0}" y="${y0}" width="${ancho}" height="${alto}" rx="${ancho / 2}" fill="${color}" ${st()}/>
  ${detalle}`;
}

// ---------- los 3 personajes ----------
export const PERSONAJES = {
  quico: {
    nombre: 'Quico',
    idea: 'El curioso que lo investiga todo',
    unico: 'Solo él: gafas gigantes que brillan cuando descubre algo',
    fondo: '#dcefe9',
    cabeza(cara, cx = 150, cy = 140) {
      const pelo = `<path d="M${cx - 70} ${cy - 40} L${cx - 62} ${cy - 92} L${cx - 38} ${cy - 70} L${cx - 22} ${cy - 112} L${cx} ${cy - 80} L${cx + 22} ${cy - 110} L${cx + 36} ${cy - 74} L${cx + 64} ${cy - 92} L${cx + 70} ${cy - 40} Z" fill="#5b3a29" ${st()}/>`;
      const cabeza = `<ellipse cx="${cx}" cy="${cy}" rx="78" ry="92" fill="#f6d7b8" ${st()}/>`;
      const flequillo = `<path d="M${cx - 74} ${cy - 30} Q${cx - 40} ${cy - 62} ${cx - 10} ${cy - 50} Q${cx + 20} ${cy - 66} ${cx + 74} ${cy - 30} Q${cx + 70} ${cy - 88} ${cx} ${cy - 92} Q${cx - 70} ${cy - 88} ${cx - 74} ${cy - 30} Z" fill="#5b3a29" ${st()}/>`;
      const brillo = cara === 'sorpresa' || cara === 'curioso'
        ? [cx - 30, cx + 30].map(x => `<path d="M${x - 14} ${cy - 6} L${x - 6} ${cy - 14}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`).join('') : '';
      const gafas = `<circle cx="${cx - 30}" cy="${cy + 4}" r="25" fill="#ffffff" fill-opacity="0.6" ${st(6)}/>
        <circle cx="${cx + 30}" cy="${cy + 4}" r="25" fill="#ffffff" fill-opacity="0.6" ${st(6)}/>
        <path d="M${cx - 6} ${cy + 2} Q${cx} ${cy - 4} ${cx + 6} ${cy + 2}" fill="none" ${st(6)}/>`;
      return pelo + cabeza + flequillo + gafas + ojos(cx, cy, cara, 30, 4) + brillo + cejas(cx, cy, cara, 30, -30)
        + boca(cx, cy, cara, 50) + (cara === 'preocupado' ? gota(cx + 62, cy - 30) : '');
    },
    cuerpo: () => cuerpo({
      color: '#f28c28',
      detalle: `<rect x="115" y="320" width="70" height="40" rx="14" fill="#e07514" ${st(5)}/>
        <path d="M128 232 L140 262 M172 232 L160 262" ${st(5)}/>`,
    }),
  },

  mina: {
    nombre: 'Mina',
    idea: 'La lista que siempre hace la pregunta rara',
    unico: 'Solo ella: un rizo que cambia de forma (?, !, corazón)',
    fondo: '#fdf0d5',
    // op.canas = pelo blanco; op.arrugas = arrugas de abuela (para historias en las que Mina es mayor)
    cabeza(cara, cx = 150, cy = 140, op = {}) {
      const P = op.canas ? '#d9d6e0' : '#2b1d3a';   // color del pelo
      const t = cy - 86; // punto donde nace el rizo
      const rizos = {
        normal: `M${cx} ${t} C${cx - 6} ${t - 40} ${cx + 36} ${t - 48} ${cx + 28} ${t - 22} C${cx + 22} ${t - 8} ${cx + 6} ${t - 18} ${cx + 14} ${t - 28}`,
        curioso: `M${cx} ${t} L${cx} ${t - 14} C${cx} ${t - 26} ${cx + 24} ${t - 26} ${cx + 24} ${t - 44} C${cx + 24} ${t - 66} ${cx - 12} ${t - 68} ${cx - 14} ${t - 44}`,
        sorpresa: `M${cx} ${t} L${cx} ${t - 54}`,
        feliz: `M${cx} ${t} L${cx} ${t - 22} M${cx} ${t - 22} C${cx - 4} ${t - 34} ${cx - 26} ${t - 44} ${cx - 18} ${t - 56} C${cx - 10} ${t - 66} ${cx} ${t - 56} ${cx} ${t - 50} C${cx} ${t - 56} ${cx + 10} ${t - 66} ${cx + 18} ${t - 56} C${cx + 26} ${t - 44} ${cx + 4} ${t - 34} ${cx} ${t - 22}`,
        preocupado: `M${cx} ${t} C${cx} ${t - 26} ${cx - 34} ${t - 30} ${cx - 40} ${t - 6}`,
        picaro: `M${cx} ${t} C${cx + 4} ${t - 34} ${cx + 34} ${t - 40} ${cx + 40} ${t - 22} C${cx + 44} ${t - 10} ${cx + 30} ${t - 6} ${cx + 28} ${t - 14}`,
      };
      const r = rizos[cara] || rizos.normal;
      const rizo = `<path d="${r}" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${r}" fill="none" stroke="${P}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        ${cara === 'sorpresa' ? `<circle cx="${cx}" cy="${t - 72}" r="8" fill="${P}" ${st(5)}/>` : ''}`;
      const peloAtras = `<path d="M${cx - 90} ${cy + 60} Q${cx - 100} ${cy - 92} ${cx} ${cy - 92} Q${cx + 100} ${cy - 92} ${cx + 90} ${cy + 60} Z" fill="${P}" ${st()}/>`;
      const cabeza = `<circle cx="${cx}" cy="${cy}" r="80" fill="#c98f65" ${st()}/>`;
      const flequillo = `<path d="M${cx - 80} ${cy - 6} C${cx - 76} ${cy - 92} ${cx + 76} ${cy - 92} ${cx + 80} ${cy - 6} C${cx + 50} ${cy - 40} ${cx + 10} ${cy - 30} ${cx} ${cy - 46} C${cx - 14} ${cy - 30} ${cx - 50} ${cy - 40} ${cx - 80} ${cy - 6} Z" fill="${P}" ${st()}/>`;
      const mejillas = cara === 'feliz' ? `<ellipse cx="${cx - 48}" cy="${cy + 30}" rx="12" ry="7" fill="#e36d6d" opacity="0.7"/><ellipse cx="${cx + 48}" cy="${cy + 30}" rx="12" ry="7" fill="#e36d6d" opacity="0.7"/>` : '';
      const arrugas = !op.arrugas ? '' : [-1, 1].map(l => `
        <path d="M${cx + l * 58} ${cy + 2} l${l * 12} -6 M${cx + l * 60} ${cy + 12} l${l * 13} 0 M${cx + l * 58} ${cy + 22} l${l * 12} 6" fill="none" ${st(4)}/>
        <path d="M${cx + l * 40} ${cy + 24} q${l * -8} 6 ${l * -16} 2" fill="none" ${st(4)}/>
        <path d="M${cx + l * 26} ${cy + 34} q${l * 10} 14 ${l * 4} 28" fill="none" ${st(4)}/>`).join('')
        + `<path d="M${cx - 22} ${cy - 22} q22 -6 44 0" fill="none" ${st(4)}/>`;
      return rizo + peloAtras + cabeza + flequillo + mejillas + arrugas + ojos(cx, cy, cara, 28, 10) + cejas(cx, cy, cara, 28, -14)
        + boca(cx, cy, cara, 46) + (cara === 'preocupado' ? gota(cx + 62, cy - 20) : '');
    },
    cuerpo: () => cuerpo({
      color: '#ffd23f',
      detalle: `<path d="M150 232 L150 400" ${st(5)}/>
        <circle cx="137" cy="270" r="5" fill="${L}"/><circle cx="137" cy="310" r="5" fill="${L}"/><circle cx="137" cy="350" r="5" fill="${L}"/>
        <path d="M100 236 Q150 262 200 236" fill="none" ${st(5)}/>`,
    }),
  },

  // el gato de Mina (cada talla es un dibujo distinto: así el motor lo puede "engordar")
  gato: gatoDe(62, 'Gato'), gatoGordo: gatoDe(92, 'Gato gordo'), gatoGordisimo: gatoDe(116, 'Gato gordísimo'),

  // Mina de mayor (solo para historias en las que rejuvenece): con canas y arrugas, y sin canas pero con arrugas
  minaAbuela: { nombre: 'Mina (abuela)', cabeza: (c, x, y) => PERSONAJES.mina.cabeza(c, x, y, { canas: true, arrugas: true }), cuerpo: () => cuerpoMinaMayor() },
  minaArrugas: { nombre: 'Mina (sin canas)', cabeza: (c, x, y) => PERSONAJES.mina.cabeza(c, x, y, { arrugas: true }), cuerpo: () => cuerpoMinaMayor() },

  tacho: {
    nombre: 'Don Tacho',
    idea: 'El abuelo que dice "eso no es nada, en mis tiempos…"',
    unico: 'Solo él: un bigote enorme que sube, cae o se enrosca',
    fondo: '#e4e3f5',
    cabeza(cara, cx = 150, cy = 150) {
      // puntas del bigote: cuánto suben (negativo) o caen (positivo) izquierda/derecha
      const p = { normal: [6, 6], feliz: [-22, -22], sorpresa: [-8, -8], curioso: [8, -20], preocupado: [26, 26], picaro: [6, -30] }[cara] || [6, 6];
      const by = cy + 30;
      const lado = (s, d) => `M${cx} ${by - 6} C${cx - s * 16} ${by - 16} ${cx - s * 44} ${by - 14} ${cx - s * 56} ${by + d}
        C${cx - s * 40} ${by + 18 + d / 3} ${cx - s * 18} ${by + 20} ${cx} ${by + 10} Z`;
      const enrosque = cara === 'picaro' ? `<path d="M${cx + 56} ${by - 30} q12 -8 8 -18 q-6 -8 -14 0" fill="none" ${st(6)}/>` : '';
      const bigote = `<path d="${lado(1, p[0])}" fill="#ecebe6" ${st()}/><path d="${lado(-1, p[1])}" fill="#ecebe6" ${st()}/>${enrosque}`;
      const bocaT = cara === 'sorpresa' ? `<ellipse cx="${cx}" cy="${by + 30}" rx="9" ry="11" fill="#7b2430" ${st(5)}/>`
        : cara === 'feliz' ? `<path d="M${cx - 18} ${by + 18} Q${cx} ${by + 40} ${cx + 18} ${by + 18} Z" fill="#7b2430" ${st(5)}/>` : '';
      const cabeza = `<ellipse cx="${cx}" cy="${cy}" rx="92" ry="78" fill="#fbe3cf" ${st()}/>`;
      const pelo = `<path d="M${cx - 92} ${cy + 6} Q${cx - 104} ${cy - 30} ${cx - 76} ${cy - 40}" fill="none" stroke="${L}" stroke-width="22" stroke-linecap="round"/>
        <path d="M${cx - 92} ${cy + 6} Q${cx - 104} ${cy - 30} ${cx - 76} ${cy - 40}" fill="none" stroke="#d6d6d6" stroke-width="10" stroke-linecap="round"/>
        <path d="M${cx + 92} ${cy + 6} Q${cx + 104} ${cy - 30} ${cx + 76} ${cy - 40}" fill="none" stroke="${L}" stroke-width="22" stroke-linecap="round"/>
        <path d="M${cx + 92} ${cy + 6} Q${cx + 104} ${cy - 30} ${cx + 76} ${cy - 40}" fill="none" stroke="#d6d6d6" stroke-width="10" stroke-linecap="round"/>`;
      const sombrero = `<path d="M${cx - 62} ${cy - 54} Q${cx - 64} ${cy - 134} ${cx} ${cy - 136} Q${cx + 64} ${cy - 134} ${cx + 62} ${cy - 54} Z" fill="#3b3b4f" ${st()}/>
        <path d="M${cx - 60} ${cy - 72} L${cx + 60} ${cy - 72}" stroke="#c0392b" stroke-width="12"/>
        <path d="M${cx - 60} ${cy - 66} L${cx + 60} ${cy - 66} M${cx - 60} ${cy - 78} L${cx + 60} ${cy - 78}" ${st(4)}/>
        <ellipse cx="${cx}" cy="${cy - 54}" rx="96" ry="14" fill="#3b3b4f" ${st()}/>`;
      const nariz = `<ellipse cx="${cx}" cy="${cy + 14}" rx="16" ry="13" fill="#f0a39a" ${st(5)}/>`;
      const cejasT = (() => {
        const ey = cy - 26 + (cara === 'sorpresa' ? -8 : 0);
        const inc = { preocupado: [8, -6], picaro: [-4, 6], curioso: [0, -10] }[cara] || [0, 0];
        return [[-30, inc[0]], [30, inc[1]]].map(([dx, d]) =>
          `<path d="M${cx + dx - 16} ${ey + (dx < 0 ? d : -d)} L${cx + dx + 16} ${ey + (dx < 0 ? -d : d)}" stroke="${L}" stroke-width="16" stroke-linecap="round"/>
           <path d="M${cx + dx - 16} ${ey + (dx < 0 ? d : -d)} L${cx + dx + 16} ${ey + (dx < 0 ? -d : d)}" stroke="#ecebe6" stroke-width="7" stroke-linecap="round"/>`).join('');
      })();
      return pelo + cabeza + ojos(cx, cy, cara, 30, -6) + cejasT + bocaT + bigote + nariz + sombrero
        + (cara === 'preocupado' ? gota(cx + 70, cy - 24) : '');
    },
    cuerpo: () => cuerpo({
      color: '#3fa34d', ancho: 124, alto: 165, y0: 240,
      detalle: `<path d="M126 246 L150 300 L174 246" fill="#ffffff" ${st(5)}/>
        <path d="M150 300 L150 395" ${st(4)}/>
        <circle cx="160" cy="320" r="4.5" fill="${L}"/><circle cx="160" cy="350" r="4.5" fill="${L}"/>
        <path d="M175 332 q14 4 12 18" fill="none" stroke="#d4a017" stroke-width="5" stroke-linecap="round"/>`,
    }),
  },
};

// ---------- el gato (naranja, con rayas). Tres tallas: flaco, gordo, gordísimo ----------
function cabezaGato(cara, cx = 150, cy = 215) {
  const C = '#f39c34', R = '#c8661a';
  const oreja = l => `<path d="M${cx + l * 30} ${cy - 62} L${cx + l * 66} ${cy - 112} L${cx + l * 74} ${cy - 40} Z" fill="${C}" ${st()}/>
    <path d="M${cx + l * 42} ${cy - 62} L${cx + l * 63} ${cy - 92} L${cx + l * 66} ${cy - 54} Z" fill="#f7b6c2"/>`;
  const cabeza = `<ellipse cx="${cx}" cy="${cy}" rx="84" ry="72" fill="${C}" ${st()}/>`;
  const rayas = `<path d="M${cx} ${cy - 72} l0 22 M${cx - 22} ${cy - 68} l4 18 M${cx + 22} ${cy - 68} l-4 18" stroke="${R}" stroke-width="7" stroke-linecap="round"/>`;
  const hocico = `<ellipse cx="${cx}" cy="${cy + 30}" rx="36" ry="24" fill="#fde7c8"/>`;
  const nariz = `<path d="M${cx - 10} ${cy + 16} L${cx + 10} ${cy + 16} L${cx} ${cy + 27} Z" fill="#e8738a" ${st(4)}/>`;
  const bigotes = [-1, 1].map(l => `<path d="M${cx + l * 40} ${cy + 26} l${l * 52} -8 M${cx + l * 40} ${cy + 36} l${l * 54} 4" fill="none" ${st(4)}/>`).join('');
  const my = cy + 30;
  const b = {
    feliz: `<path d="M${cx - 18} ${my} Q${cx} ${my + 26} ${cx + 18} ${my} Z" fill="#7b2430" ${st(5)}/>`,
    sorpresa: `<ellipse cx="${cx}" cy="${my + 10}" rx="9" ry="12" fill="#7b2430" ${st(5)}/>`,
    preocupado: `<path d="M${cx - 16} ${my + 14} q8 -8 16 0 q8 8 16 0" fill="none" ${st(5)}/>`,
    picaro: `<path d="M${cx - 6} ${my + 4} q8 10 22 -6" fill="none" ${st(5)}/>`,
  }[cara] || `<path d="M${cx - 16} ${my + 2} q8 10 16 0 q8 10 16 0" fill="none" ${st(5)}/>`;
  return oreja(-1) + oreja(1) + cabeza + rayas + hocico + ojos(cx, cy, cara, 32, -8) + cejas(cx, cy, cara, 32, -34) + nariz + bigotes + b;
}
function cuerpoGato(ancho) {
  const C = '#f39c34', R = '#c8661a', cy = 382, ry = 92, cx = 150, k = Math.min(ancho, 92);   // k: dónde nace la cola
  const d = `M${cx + k - 20} ${cy + 60} C${cx + k + 50} ${cy + 50} ${cx + k + 40} ${cy - 40} ${cx + k + 10} ${cy - 70}`;
  const cola = `<path d="${d}" fill="none" stroke="#151515" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C}" stroke-width="16" stroke-linecap="round"/>`;
  const panza = `<ellipse cx="${cx}" cy="${cy}" rx="${ancho}" ry="${ry}" fill="${C}" ${st()}/>
    <ellipse cx="${cx}" cy="${cy + 14}" rx="${ancho * 0.55}" ry="${ry * 0.62}" fill="#fde7c8"/>`;
  const rayas = [-1, 1].map(l => `<path d="M${cx + l * ancho} ${cy - 20} q${-l * 20} 6 ${-l * 28} 0 M${cx + l * ancho * 0.97} ${cy + 22} q${-l * 20} 6 ${-l * 28} 0" fill="none" stroke="${R}" stroke-width="7" stroke-linecap="round"/>`).join('');
  const patas = [-1, 1].map(l => `<ellipse cx="${cx + l * 32}" cy="${cy + ry - 6}" rx="26" ry="16" fill="${C}" ${st()}/>`).join('');
  return cola + panza + rayas + patas;
}
function gatoDe(ancho, nombre) { return { nombre, idea: 'El gato de Mina', cabeza: (c) => cabezaGato(c), cuerpo: () => cuerpoGato(ancho) }; }

// Mina de mayor: su mismo cuerpo amarillo con un chal lila por los hombros
function cuerpoMinaMayor() {
  return PERSONAJES.mina.cuerpo() + `<path d="M96 240 Q150 300 204 240 L196 286 Q150 318 104 286 Z" fill="#9b7fc4" ${st(5)}/>
    <path d="M118 286 l-6 26 M150 304 l0 26 M182 286 l6 26" ${st(4)}/>`;
}

// Personaje entero (cuerpo + cabeza) en un <g>, dentro de una caja de 300 x 520.
export function personajeSVG(id, cara = 'normal') {
  const p = PERSONAJES[id];
  return `<g>${p.cuerpo()}${p.cabeza(cara)}</g>`;
}

// Solo la cabeza, centrada en una caja de 300 x 300.
export function cabezaSVG(id, cara) {
  const p = PERSONAJES[id];
  return `<g transform="translate(0 ${id === 'tacho' ? 10 : 25})">${p.cabeza(cara, 150, 140)}</g>`;
}
