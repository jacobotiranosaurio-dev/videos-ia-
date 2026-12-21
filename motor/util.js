// Herramientas pequeñas que usan todas las piezas del motor.

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Curvas de velocidad (0..1 -> 0..1)
export const curvas = {
  lineal: k => k,
  suave: k => k * k * k * (k * (k * 6 - 15) + 10),          // arranca y frena despacio
  sale: k => 1 - Math.pow(1 - k, 3),                         // arranca rápido, frena despacio
  entra: k => k * k * k,
  viaje: k => (k < 0.5 ? 16 * k ** 5 : 1 - Math.pow(-2 * k + 2, 5) / 2), // vuelo de cámara: lento-rapidísimo-lento
  rebote: k => { const c = 1.70158 * 1.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
};

// Número "al azar" pero siempre igual para la misma semilla (para que cada render sea idéntico)
export function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ruido suave y repetible (para temblor de cámara o parpadeo de bombilla)
export function ondas(t, semilla = 1) {
  return (Math.sin(t * 1.3 + semilla) + Math.sin(t * 2.17 + semilla * 3.1) * 0.6 + Math.sin(t * 3.91 + semilla * 7.7) * 0.3) / 1.9;
}

// La última clave cuyo tiempo ya llegó. claves = [{t, ...}] ordenadas
export function claveEn(claves, t) {
  let i = -1;
  for (let k = 0; k < claves.length; k++) if (claves[k].t <= t) i = k;
  return i;
}
