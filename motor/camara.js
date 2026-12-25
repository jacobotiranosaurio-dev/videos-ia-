// CÁMARA: viaja de una cosa a otra al ritmo de la historia, sin atravesar paredes ni objetos.
//
// El plan es una lista de PARADAS, cada una empieza en un segundo del video:
//   { t: 3.2,                 // cuándo empieza a ir hacia aquí
//     mira: 'tablero',        // un punto con nombre del lugar, 'quico' (la cara del personaje) o [x, y, z]
//     llena: 0.9,             // cuántos metros de alto caben en la pantalla (0.4 = primerísimo plano)
//     dist: 1.2,              // o, en vez de "llena", a cuántos metros se pone
//     ang: 90,                // desde qué lado mira, en grados alrededor del objeto (0 = de frente)
//     alto: 0.1,              // cuánto más alta que el objeto está la cámara
//     fov: 45,                // apertura (pequeño = teleobjetivo, más plano y cercano)
//     llegar: 0.7,            // segundos que tarda el viaje (0 = corte seco)
//     acercar: 0.15 }         // mientras espera quieta, se acerca despacio este % de la distancia
import * as THREE from 'three';
import { clamp, lerp, lerp3, curvas, ondas, dist3 } from './util.js';

export class Camara {
  // abiertos = true (por defecto): los planos cercanos se abren un 40 % (nunca menos de 0,85 m de alto)
  // y en las pausas la cámara se acerca como mucho un 15 %. Así lo que se enseña no llena tanto la pantalla
  // y se aprecia mejor (lo pidió el dueño del canal). Con abiertos = false, la cámara hace justo lo que dice el plan.
  constructor(lugar, plan, { ancho = 1080, alto = 1920, temblor = 1, abiertos = true } = {}) {
    this.lugar = lugar;
    const abrir = p => ({ ...p, ...(p.llena && p.llena < 1.3 ? { llena: +Math.max(p.llena * 1.4, 0.85).toFixed(2) } : {}), acercar: Math.min(p.acercar ?? 0.12, 0.15) });
    this.plan = [...plan].map(p => (abiertos ? abrir(p) : p)).sort((a, b) => a.t - b.t);
    this.temblor = temblor;
    this.cam = new THREE.PerspectiveCamera(50, ancho / alto, 0.03, 200);
    this.rayo = new THREE.Raycaster();
    this.personajes = {};
  }

  punto(mira, t) {
    if (Array.isArray(mira)) return mira;
    if (this.personajes[mira]) return this.personajes[mira].cabeza(t);
    const p = this.lugar.puntos[mira];
    if (!p) throw new Error(`La cámara no conoce el punto "${mira}"`);
    return p.pos;
  }

  // Lado por defecto desde el que se mira cada punto del lugar
  ladoDe(mira) { return (!Array.isArray(mira) && this.lugar.puntos[mira]?.ang) ?? 0; }

  // Dónde se pone la cámara para una parada (sin atravesar nada)
  pose(p, t) {
    const objetivo = this.punto(p.mira, t);
    const ang = ((p.ang ?? this.ladoDe(p.mira)) * Math.PI) / 180;
    const fov = p.fov ?? 45;
    const d = p.llena ? p.llena / 2 / Math.tan((fov * Math.PI) / 360) : (p.dist ?? 2);
    let pos = [objetivo[0] + Math.sin(ang) * d, objetivo[1] + (p.alto ?? 0.1), objetivo[2] + Math.cos(ang) * d];
    pos = this.dentro(pos);
    pos = this.sinChocar(objetivo, pos);
    return { pos, mira: objetivo, fov };
  }

  // Mantiene la cámara dentro de la habitación
  dentro(pos) {
    const L = this.lugar.limites;
    const x = clamp(pos[0], L.min[0], L.max[0]), z = clamp(pos[2], L.min[2], L.max[2]);
    const techo = L.techo ? L.techo(x, z) : L.max[1];
    return [x, clamp(pos[1], L.min[1], techo), z];
  }

  // Si entre el objeto y la cámara hay una pared u objeto, la cámara se pone delante de él
  sinChocar(objetivo, pos) {
    const o = new THREE.Vector3(...objetivo), c = new THREE.Vector3(...pos);
    const dir = c.clone().sub(o); const largo = dir.length(); dir.normalize();
    this.rayo.set(o.clone().addScaledVector(dir, 0.12), dir); this.rayo.far = largo;
    const golpe = this.rayo.intersectObjects(this.lugar.solidos, false)[0];
    if (!golpe) return pos;
    const p = o.clone().addScaledVector(dir, Math.max(0.25, golpe.distance - 0.1));
    return [p.x, p.y, p.z];
  }

  // Pose al final de la espera de una parada (ya se acercó despacio)
  poseFinal(i, t) {
    const p = this.plan[i], a = this.pose(p, t);
    const k = p.acercar ?? 0.12;
    return { ...a, pos: lerp3(a.pos, a.mira, k) };
  }

  // Cámara en el segundo t
  en(t) {
    const P = this.plan;
    let i = 0; for (let k = 0; k < P.length; k++) if (P[k].t <= t) i = k;
    const p = P[i], fin = i + 1 < P.length ? P[i + 1].t : p.t + 8;
    const llegar = i === 0 ? 0 : (p.llegar ?? 0.7);
    const llega = p.t + llegar;
    const destino = this.pose(p, t);
    let pos, mira, fov;
    if (i > 0 && t < llega) {
      // VIAJE desde donde estaba (ya acercada) hasta la nueva parada, con un pequeño arco hacia arriba
      const desde = this.poseFinal(i - 1, t);
      const k = curvas.viaje((t - p.t) / llegar);
      pos = lerp3(desde.pos, destino.pos, k);
      const arco = Math.min(0.6, dist3(desde.pos, destino.pos) * 0.12) * Math.sin(Math.PI * k);
      pos[1] += arco;
      pos = this.dentro(pos);
      mira = lerp3(desde.mira, destino.mira, curvas.suave(Math.min(1, k * 1.15)));
      fov = lerp(desde.fov, destino.fov, k);
    } else {
      // ESPERA: se acerca despacio al objeto
      const k = curvas.sale(clamp((t - llega) / Math.max(0.5, fin - llega), 0, 1));
      pos = lerp3(destino.pos, destino.mira, (p.acercar ?? 0.12) * k);
      mira = destino.mira; fov = destino.fov;
    }
    // temblor de mano muy suave
    const tb = 0.012 * this.temblor;
    pos = [pos[0] + ondas(t, 1) * tb, pos[1] + ondas(t, 2) * tb, pos[2] + ondas(t, 3) * tb];
    return { pos, mira, fov };
  }

  actualizar(t) {
    const { pos, mira, fov } = this.en(t);
    this.cam.position.set(...pos);
    this.cam.lookAt(...mira);
    if (this.cam.fov !== fov) { this.cam.fov = fov; this.cam.updateProjectionMatrix(); }
  }

  // Revisa el plan entero: avisa si la cámara pasa por dentro de algún objeto o pared.
  // (mide cada objeto en su propia forma, aunque esté girado, como el tejado inclinado)
  revisar(duracion, paso = 1 / 30) {
    const objs = this.lugar.solidos.map(m => {
      m.updateMatrixWorld(true); m.geometry.computeBoundingBox();
      return { m, caja: m.geometry.boundingBox.clone().expandByScalar(0.03), inv: m.matrixWorld.clone().invert() };
    });
    const tramos = [];
    for (let t = 0; t < duracion; t += paso) {
      const v = new THREE.Vector3(...this.en(t).pos);
      const o = objs.find(o => o.caja.containsPoint(v.clone().applyMatrix4(o.inv)));
      const nombre = o ? (o.m.name || 'objeto') : null, ult = tramos[tramos.length - 1];
      if (nombre && ult && ult.nombre === nombre && t - ult.hasta < paso * 1.5) ult.hasta = t;
      else if (nombre) tramos.push({ nombre, desde: t, hasta: t });
    }
    return tramos.map(r => `de ${r.desde.toFixed(2)} a ${r.hasta.toFixed(2)} s la cámara está dentro de "${r.nombre}"`);
  }
}
