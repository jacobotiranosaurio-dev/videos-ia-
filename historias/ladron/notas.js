// Notas que Quico pega en su tablero (paraguas, reloj, bufanda). Aparecen cuando la voz las nombra.
import * as THREE from 'three';
import { textura, mat } from '../lib/lugares/piezas.js';

function dibujoNota(tipo) {
  return textura(320, 260, (g, w, h) => {
    g.fillStyle = '#fbf6e4'; g.fillRect(0, 0, w, h);
    g.lineWidth = 10; g.strokeStyle = '#151515'; g.lineCap = 'round'; g.lineJoin = 'round';
    g.save(); g.translate(w / 2, 110);
    if (tipo === 'paraguas') {
      g.fillStyle = '#c0392b'; g.beginPath(); g.arc(0, 10, 80, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(0, 10); g.lineTo(0, 80); g.arc(-16, 80, 16, 0, Math.PI); g.stroke();
    } else if (tipo === 'reloj') {
      g.fillStyle = '#d4a017'; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.fill();
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -36); g.moveTo(0, 0); g.lineTo(28, 10); g.stroke();
    } else {
      const cols = ['#2e86de', '#f1c40f', '#2e86de', '#f1c40f', '#2e86de'];
      cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(-90 + i * 36, -40, 36, 60); });
      g.strokeRect(-90, -40, 180, 60); g.fillStyle = '#2e86de'; g.fillRect(40, 20, 40, 60); g.strokeRect(40, 20, 40, 60);
    }
    g.restore();
    g.fillStyle = '#151515'; g.font = '900 40px Inter, sans-serif'; g.textAlign = 'center';
    g.fillText(tipo.toUpperCase(), w / 2, h - 22);
  });
}

// Devuelve la función que las hace aparecer (con un pequeño golpe) en su momento
export function notasDelLadron(s, aparece) {
  const sitios = { paraguas: [1.55, -2.05, 0.1], reloj: [1.25, -1.45, -0.08], bufanda: [1.65, -0.95, 0.06] };
  const notas = Object.entries(sitios).map(([tipo, [y, z, giro]]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.34), mat('#ffffff', { map: dibujoNota(tipo) }));
    m.position.set(-3.84, y, z); m.rotation.set(0, Math.PI / 2, giro); m.castShadow = true; s.add(m);
    const chincheta = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), mat('#d62828'));
    chincheta.position.set(-3.82, y + 0.13, z); s.add(chincheta);
    return { m, chincheta, t: aparece[tipo] };
  });
  return t => {
    for (const n of notas) {
      const k = Math.min(1, Math.max(0, (t - n.t) / 0.2));
      const esc = k === 0 ? 0.0001 : 1 + Math.sin(k * Math.PI) * 0.25;
      n.m.scale.setScalar(esc); n.chincheta.visible = k > 0.5;
    }
  };
}
