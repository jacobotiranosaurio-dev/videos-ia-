// TIEMPOS: cuándo empieza cada palabra.
// Mientras no hay audio de la voz, se ESTIMAN contando sílabas (voz algo rápida, sin pausas largas).
// Cuando llega el audio, se sustituyen por los tiempos reales sacados del archivo.
//
// texto: "En el pueblo de *Quico* hay un ladrón..."   (*palabra* = palabra importante)

const silabas = w => Math.max(1, (w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[aeiouy]+/g) || []).length);

export function estimarTiempos(texto, { inicio = 0.1, silabasPorSegundo = 6.4 } = {}) {
  const out = []; let t = inicio;
  for (const trozo of texto.split(/\s+/).filter(Boolean)) {
    const fuerte = /\*/.test(trozo);
    const limpio = trozo.replace(/\*/g, '');
    const dura = silabas(limpio) / silabasPorSegundo;
    out.push({ texto: limpio.replace(/[.,;:!?¡¿…"]/g, ''), t: +t.toFixed(3), hasta: +(t + dura).toFixed(3), fuerte });
    t += dura;
    if (/…|\.\.\./.test(limpio)) t += 0.4; else if (/[.!?]$/.test(limpio)) t += 0.3; else if (/[,;:]$/.test(limpio)) t += 0.12;
  }
  // cada palabra se queda en pantalla hasta que sale la siguiente (sin huecos vacíos)
  for (let i = 0; i < out.length - 1; i++) out[i].hasta = Math.max(out[i].hasta, out[i + 1].t);
  return out;
}

// Tiempo en que empieza la primera palabra que contiene "trozo" (para sincronizar cámara con la voz)
export function cuando(palabras, trozo, desde = 0) {
  const p = palabras.find(p => p.t >= desde && p.texto.toLowerCase().includes(trozo.toLowerCase()));
  if (!p) throw new Error(`No encuentro la palabra "${trozo}" en el guion`);
  return p.t;
}
