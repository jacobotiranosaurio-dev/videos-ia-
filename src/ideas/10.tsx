// IDEA 10 · El hipo de 68 años (Charles Osborne, Iowa, 1922-1990). Idea propia en el estilo de la plantilla.
// Fondos: camino, despacho y pueblo (idea 3), comedor (idea 4). El cerdo es el de la idea 6.
// Guion: Mis guiones/10 - El hipo de 68 años.txt
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LINEA, LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { Cerdo } from "./6";

// ---------------------------------------------------------------- personajes
const CHARLES: Personaje = { ropa: "#e8dcc0", delantal: "#3a5a8a", sombrero: "gorra", colorSombrero: "#c9a24a", bigote: "#6a4026", pelo: "#6a4026", fijo: true };
const VIEJO: Personaje = { ...CHARLES, bigote: "#d9d9d9", pelo: "#d9d9d9" };
const MEDICO: Personaje = { ropa: "#f4f4f0", ropaOscura: "#d6d6d0", botones: "#9a9aa8", pelo: "#3a3a3a", bigote: "#3a3a3a" };
const ESPOSA: Personaje = { ropa: "#6b2f3a", ropaOscura: "#4e2029", vestido: "#4e2029", pelo: "#8a5a2a", moño: true };
const HIJOS: Personaje[] = ["#c23b32", "#3a5a8a", "#5fa04a", "#d9a05b", "#7a3f6b", "#2f6b6b", "#a0523a", "#5b4a8a"].map((c, i) => ({ ropa: c, pelo: ["#5a3a22", "#c2a060", "#2a1e16", "#8a5a2a"][i % 4], alto: 0.62, ...(i % 2 ? { vestido: c, moño: true } : { sombrero: "gorra" as const, colorSombrero: "#4a4a58" }) }));

const lineal = (x: number) => x;
const rebote = (f: number, a: number, dur = 8) => Easing.out(Easing.back(2))(suave(f, a, a + dur, lineal));
const escalaDe = (p: { px: number }, alto: number, unidades: number) => (p.px * alto) / unidades;

/** Fase del hipo: 1 justo en cada «hip» y baja a 0 en 6 fotogramas. */
const hip = (f: number, periodo: number, desfase = 0) => Math.max(0, 1 - (((f + desfase) % periodo) + periodo) % periodo / 6);

/** El «¡HIP!» que salta junto a la cabeza en cada hipo. */
const Hip: React.FC<{ x: number; y: number; tam: number; k: number; lado?: number }> = ({ x, y, tam, k, lado = 1 }) => {
  if (k <= 0.05) return null;
  const s = Easing.out(Easing.back(3))(1 - k * 0.6);
  return (
    <div
      style={{
        position: "absolute",
        left: x + lado * tam * 1.4,
        top: y - tam * (0.6 + (1 - k) * 0.6),
        transform: `translate(-50%, -50%) rotate(${lado * 10}deg) scale(${s})`,
        opacity: Math.min(1, k * 2),
        fontFamily: "Montserrat",
        fontWeight: 900,
        fontSize: tam,
        color: "#ffffff",
        WebkitTextStroke: `${Math.max(3, tam * 0.12)}px #141018`,
        paintOrder: "stroke fill",
        whiteSpace: "nowrap",
        pointerEvents: "none",
      }}
    >
      ¡HIP!
    </div>
  );
};

/** Vaso de agua en la mano. */
const Vaso: React.ReactNode = (
  <g strokeLinejoin="round">
    <path d="M -34 -80 L 34 -80 L 26 20 L -26 20 Z" fill="rgba(205,232,250,0.7)" stroke={TINTA} strokeWidth={6} />
    <path d="M -30 -40 L 30 -40 L 26 16 L -26 16 Z" fill="#8fc4f0" />
  </g>
);

/** Libro de los récords (tapa dorada); centro en (0,0), ~300 de alto. */
const Libro: React.FC = () => (
  <g strokeLinejoin="round">
    <rect x={-120} y={-150} width={240} height={300} rx={14} fill="#2a3f7a" stroke={TINTA} strokeWidth={LINEA} />
    <rect x={-100} y={-130} width={200} height={260} rx={10} fill="none" stroke="#f2c94c" strokeWidth={8} />
    <circle cx={0} cy={-40} r={44} fill="#f2c94c" stroke={TINTA} strokeWidth={5} />
    <path d="M -18 -40 L -4 -26 L 22 -56" stroke={TINTA} strokeWidth={9} fill="none" strokeLinecap="round" />
    <text x={0} y={50} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#f2c94c">
      RÉCORD
    </text>
  </g>
);

// ---------------------------------------------------------------- planos
// 1. La granja: «En 1922, en Iowa, un granjero llamado Charles Osborne levantaba un cerdo de ciento sesenta kilos… cuando le dio hipo.»
const Cerdazo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.3 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const titulo = pro(0.5, 0.36, 0);
  const kilos = pro(0.6, 0.43, 0.1);
  const pies = pro(0.45, 0.9, 0.78);
  const esc = escalaMuneco(pies, 0.28);
  const levanta = suave(f, E("levantaba") - 4, E("levantaba") + 10, Easing.out(Easing.cubic));
  const hipo = E("hipo");
  const kh = f >= hipo ? hip(f - hipo, 1000) : 0;
  const k160 = rebote(f, E("ciento") - 2, 10);
  const temblor = Math.sin(f * 1.7) * 4 * levanta;
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.04} color="#ffd98a">
        1922 · IOWA
      </TextoEscena>
      {k160 > 0 && (
        <TextoEscena x={kilos.x} y={kilos.y} tam={kilos.px * 0.032 * k160} color="#ffffff" giro={6}>
          160 KG
        </TextoEscena>
      )}
      <LineasVelocidad cx={pies.x} cy={pies.y - esc * 330} t={(f - hipo) / 14} />
      <Muneco
        id="h1"
        x={pies.x + temblor}
        y={pies.y}
        escala={esc}
        personaje={CHARLES}
        luz={LUZ_DIA}
        pose={{ cara: f >= hipo ? "susto" : levanta > 0 ? "enfadado" : "normal", manoA: { x: -90, y: interpolate(levanta, [0, 1], [-120, -470]) }, manoB: { x: 90, y: interpolate(levanta, [0, 1], [-120, -470]) }, gota: levanta * 0.8, salto: kh, parpadeo: 5 }}
      />
      <Cerdo id="h1c" x={pies.x + temblor - esc * 30} y={pies.y - esc * interpolate(levanta, [0, 1], [0, 470]) - (kh > 0 ? esc * 30 * kh : 0)} escala={esc * 0.85} estado="normal" luz={LUZ_DIA} />
      <Hip x={pies.x} y={pies.y - esc * 330} tam={esc * 70} k={kh} />
    </>
  );
};

// 2. El camino: «Y ya no se le quitó.» Camina y cada poco: ¡HIP!
const NoSeQuita: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.64, zoom: 1.4 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const anda = suave(f, 0, dur, lineal);
  const pies = pro(0.45, interpolate(anda, [0, 1], [0.76, 0.86]), interpolate(anda, [0, 1], [0.5, 0.7]));
  const esc = escalaMuneco(pies, 0.3);
  const k = hip(f, 22, 18);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Muneco id="h2" x={pies.x} y={pies.y} escala={esc} personaje={CHARLES} luz={LUZ_DIA} pose={{ cara: k > 0.3 ? "susto" : "triste", andar: f * 0.35, salto: k, parpadeo: 9 }} />
      <Hip x={pies.x} y={pies.y - esc * 330} tam={esc * 70} k={k} />
    </>
  );
};

// 3. El despacho: «Hipaba hasta cuarenta veces por minuto.»
const PorMinuto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.58, zoom: 1.3 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const rotulo = pro(0.5, 0.4, 0.3);
  const k40 = rebote(f, E("cuarenta") - 2, 10);
  const pies = pro(0.45, 0.92, 0.8);
  const esc = escalaMuneco(pies, 0.32);
  const k = hip(f, 12, 4);
  const lamp = pro(0.12, 0.2, 0.3);
  const lamp2 = pro(0.26, 0.2, 0.3);
  return (
    <>
      <Fondo nombre="despacho" encuadre={encuadre} bloom={0.65} />
      <Halo x={lamp.x} y={lamp.y} r={lamp.px * 0.08} semilla={1} />
      <Halo x={lamp2.x} y={lamp2.y} r={lamp2.px * 0.08} semilla={4} />
      {k40 > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.036 * k40} color="#ffd36a" giro={-4}>
          40 / MINUTO
        </TextoEscena>
      )}
      <Muneco id="h3" x={pies.x} y={pies.y} escala={esc} personaje={CHARLES} luz={LUZ_INTERIOR} pose={{ cara: "susto", salto: k, gota: 0.8, parpadeo: 2 }} />
      <Hip x={pies.x} y={pies.y - esc * 330} tam={esc * 70} k={k} lado={Math.floor(f / 12) % 2 ? 1 : -1} />
    </>
  );
};

// 4. El comedor: «Probó de todo y nada funcionó.» Agua, un susto… y ¡HIP!
const Remedios: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.35 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const pies = pro(0.36, 0.92, 0.82);
  const esc = escalaMuneco(pies, 0.29);
  const medico = pro(0.7, 0.92, 0.82);
  const bu = E("todo") + 4;
  const nada = E("nada");
  const kn = rebote(f, nada - 2, 10);
  const k = f >= nada ? hip(f - nada, 20) : 0;
  const rotulo = pro(0.5, 0.48, 0.4);
  const susto = f >= bu && f < bu + 12;
  const vela = pro(0.2, 0.5, 0.2);
  const vela2 = pro(0.74, 0.5, 0.2);
  return (
    <>
      <Fondo nombre="comedor" encuadre={encuadre} bloom={0.75} />
      <Halo x={vela.x} y={vela.y} r={vela.px * 0.05} semilla={2} />
      <Halo x={vela2.x} y={vela2.y} r={vela2.px * 0.05} semilla={5} />
      <Muneco id="h4m" x={medico.x} y={medico.y} escala={escalaMuneco(medico, 0.29)} personaje={MEDICO} luz={LUZ_INTERIOR} voltear pose={{ cara: susto ? "enfadado" : "chulo", mira: 1, manoA: susto ? { x: -120, y: -380 } : null, manoB: susto ? { x: 120, y: -380 } : null, salto: susto ? 1 - (f - bu) / 12 : 0, parpadeo: 13 }} />
      {susto && (
        <TextoEscena x={medico.x - escalaMuneco(medico, 0.29) * 160} y={medico.y - escalaMuneco(medico, 0.29) * 460} tam={escalaMuneco(medico, 0.29) * 80} color="#ffffff" giro={-8}>
          ¡BU!
        </TextoEscena>
      )}
      <Muneco id="h4c" x={pies.x} y={pies.y} escala={esc} personaje={CHARLES} luz={LUZ_INTERIOR} pose={{ cara: susto ? "susto" : f >= nada ? "triste" : "normal", mira: 1, manoB: f < bu ? { x: 90, y: -300 } : null, enMano: f < bu ? Vaso : null, salto: k, parpadeo: 7 }} />
      <Hip x={pies.x} y={pies.y - esc * 330} tam={esc * 70} k={k} lado={-1} />
      {kn > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.05 * kn} color="#ff8a7a" giro={-6}>
          ¡NADA!
        </TextoEscena>
      )}
    </>
  );
};

// 5. El pueblo: «Aun así, se casó dos veces y tuvo ocho hijos.»
const Familia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.25 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const charles = pro(0.36, 0.84, 0.72);
  const esposa = pro(0.6, 0.84, 0.72);
  const esc = escalaMuneco(charles, 0.28);
  const casa = E("casó") - 3;
  const ocho = E("ocho") - 4;
  const kd = rebote(f, E("dos") - 2, 10);
  const k8 = rebote(f, E("hijos") - 2, 10);
  const rotulo = pro(0.5, 0.4, 0.2);
  const k = hip(f, 26, 10);
  return (
    <>
      <Fondo nombre="pueblo" encuadre={encuadre} />
      {kd > 0 && f < ocho && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.034 * kd} color="#ff9ab0" giro={-5}>
          ¡SÍ, QUIERO! ×2
        </TextoEscena>
      )}
      {k8 > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.05 * k8} color="#ffd36a" giro={5}>
          8 HIJOS
        </TextoEscena>
      )}
      {rebote(f, casa, 8) > 0 && <Muneco id="h5e" x={esposa.x} y={esposa.y} escala={escalaMuneco(esposa, 0.27) * rebote(f, casa, 8)} personaje={ESPOSA} luz={LUZ_DIA} voltear pose={{ cara: "feliz", mira: 1, parpadeo: 20 }} />}
      <Muneco id="h5c" x={charles.x} y={charles.y} escala={esc} personaje={CHARLES} luz={LUZ_DIA} pose={{ cara: "feliz", mira: 1, salto: k, parpadeo: 8 }} />
      <Hip x={charles.x} y={charles.y - esc * 330} tam={esc * 70} k={k} lado={-1} />
      {HIJOS.map((p, i) => {
        const kk = rebote(f, ocho + i * 2, 6);
        if (kk <= 0) return null;
        const q = pro(0.14 + i * 0.1, 0.92 + (i % 2) * 0.03, 0.8);
        return <Muneco key={i} id={`h5h${i}`} x={q.x} y={q.y} escala={escalaMuneco(q, 0.2) * kk} personaje={p} luz={LUZ_DIA} pose={{ cara: "feliz", salto: hip(f, 26, 10 + i * 3), parpadeo: i * 7 }} />;
      })}
    </>
  );
};

// 6. El despacho: «Estuvo sesenta y ocho años con hipo, unos cuatrocientos treinta millones de hipos, y entró en el libro de los récords.»
const Record: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.56, zoom: 1.25 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const anios = pro(0.5, 0.3, 0.1);
  const cuenta = pro(0.5, 0.38, 0.2);
  const k68 = rebote(f, E("sesenta") - 2, 10);
  const ini = E("cuatrocientos") - 2;
  const fin = E("hipos") + 6;
  const n = Math.round(interpolate(f, [ini, fin], [0, 430000000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));
  const libro = E("libro") - 2;
  const kl = rebote(f, libro, 10);
  const pies = pro(0.32, 0.92, 0.8);
  const esc = escalaMuneco(pies, 0.32);
  const centroLibro = pro(0.66, 0.66, 0.6);
  const k = f < libro ? hip(f, 24, 6) : 0;
  return (
    <>
      <Fondo nombre="despacho" encuadre={encuadre} bloom={0.65} />
      {k68 > 0 && (
        <TextoEscena x={anios.x} y={anios.y} tam={anios.px * 0.06 * k68} color="#ffd98a">
          68 AÑOS
        </TextoEscena>
      )}
      {f >= ini && (
        <TextoEscena x={cuenta.x} y={cuenta.y} tam={cuenta.px * 0.035} color="#ffffff">
          {n.toLocaleString("es-ES")} ¡HIP!
        </TextoEscena>
      )}
      <Muneco id="h6" x={pies.x} y={pies.y} escala={esc} personaje={VIEJO} luz={LUZ_INTERIOR} pose={{ cara: f >= libro ? "feliz" : "chulo", mira: 1, salto: k, manoB: f >= libro ? { x: 120, y: -330 } : null, parpadeo: 4 }} />
      <Hip x={pies.x} y={pies.y - esc * 330} tam={esc * 70} k={k} lado={-1} />
      {kl > 0 && (
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
          <g transform={`translate(${centroLibro.x} ${centroLibro.y}) scale(${escalaDe(centroLibro, 0.16, 300) * kl}) rotate(${-8 + Math.sin(f * 0.1) * 3})`}>
            <Libro />
          </g>
        </svg>
      )}
      <Impacto x={centroLibro.x} y={centroLibro.y} t={(f - libro) / 10} tam={centroLibro.px * 0.12} color="#ffd36a" />
      {f >= libro && <Copos n={45} velocidad={-0.3} color="#ffe27a" tam={3} />}
    </>
  );
};

export const IDEA_10: IdeaDef = {
  id: "10",
  fondos: ["camino", "despacho", "comedor", "pueblo"],
  musica: "mischief-maker.mp3",
  planos: [
    { C: Cerdazo, empieza: null, entrada: "nada" },
    { C: NoSeQuita, empieza: "Y ya no", entrada: "barrido" },
    { C: PorMinuto, empieza: "Hipaba", entrada: "barrido" },
    { C: Remedios, empieza: "Probó", entrada: "barrido" },
    { C: Familia, empieza: "Aun así", entrada: "barrido" },
    { C: Record, empieza: "Estuvo", entrada: "barrido" },
  ],
  sonidos: [
    { archivo: "golpe.wav", en: "levantaba", vol: 0.6 },
    { archivo: "pop.wav", en: "hipo" },
    { archivo: "pop.wav", en: "quitó" },
    { archivo: "tictac.wav", en: "cuarenta", vol: 0.7, corta: 40 },
    { archivo: "pop.wav", en: "minuto", vol: 0.7 },
    { archivo: "chapuzon.wav", en: "Probó", vol: 0.5 },
    { archivo: "impacto.wav", en: "todo", retraso: 0.15 },
    { archivo: "pop.wav", en: "nada" },
    { archivo: "ding.wav", en: "casó", vol: 0.7 },
    { archivo: "aplausos.wav", en: "hijos", vol: 0.5 },
    { archivo: "monedas.wav", en: "cuatrocientos", vol: 0.6 },
    { archivo: "ding.wav", en: "récords" },
  ],
};
