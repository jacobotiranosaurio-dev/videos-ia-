// IDEA 11 · El robo de la Mona Lisa (Louvre, 1911-1913). Idea propia en el estilo de la plantilla.
// Fondos: comedor y tienda (idea 4), foso (idea 2), calle (idea 1), despacho (idea 3).
// Guion: Mis guiones/11 - El robo de la Mona Lisa.txt
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LINEA, LUZ_INTERIOR, LUZ_NOCHE, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";

// ---------------------------------------------------------------- personajes
const PERUGGIA: Personaje = { ropa: "#f1ede2", ropaOscura: "#d3cdbd", botones: "#9a9488", pelo: "#2a1e16", bigote: "#2a1e16", fijo: true };
const GENDARME: Personaje = { ropa: "#2b3a6b", ropaOscura: "#1e2a4e", botones: "#e8c24a", sombrero: "gorra", colorSombrero: "#1e2a4e", bigote: "#3a2a1e", fijo: true };
const PICASSO: Personaje = { ropa: "#f4f2ec", rayas: "#1e2a4a", pelo: "#1a1410", fijo: true };
const MARCHANTE: Personaje = { ropa: "#5a3a2a", ropaOscura: "#3e281c", delantal: "#c9b28a", sombrero: "bombin", colorSombrero: "#2a2a2a", bigote: "#8a8a8a" };
const PUBLICO: Personaje[] = [
  { ropa: "#7a3f6b", vestido: "#5a2e50", pelo: "#8a5a2a", moño: true },
  { ropa: "#3a4a3a", sombrero: "bombin", colorSombrero: "#2a2a2a", bigote: "#5a3a22" },
  { ropa: "#a0523a", vestido: "#7a3a28", pelo: "#2a1e16", moño: true },
  { ropa: "#2f4a6b", sombrero: "chistera", colorSombrero: "#1a1a1e" },
  { ropa: "#6b5a2f", sombrero: "gorra", colorSombrero: "#4a4a58", pelo: "#c2a060" },
  { ropa: "#4e2029", vestido: "#3a1820", pelo: "#5a3a22", moño: true },
];

const lineal = (x: number) => x;
const rebote = (f: number, a: number, dur = 8) => Easing.out(Easing.back(2))(suave(f, a, a + dur, lineal));
const escalaDe = (p: { px: number }, alto: number, unidades: number) => (p.px * alto) / unidades;

/** La Mona Lisa con su marco dorado; centro en (0,0), 300 de alto. */
const MonaLisa: React.FC = () => (
  <g strokeLinejoin="round">
    <rect x={-112} y={-150} width={224} height={300} rx={8} fill="#c99a3a" stroke={TINTA} strokeWidth={LINEA} />
    <rect x={-92} y={-130} width={184} height={260} fill="#6f7a4a" stroke={TINTA} strokeWidth={4} />
    <rect x={-92} y={-130} width={184} height={90} fill="#9aa87a" />
    <path d="M -92 -40 Q -40 -70 0 -50 Q 50 -30 92 -60 L 92 -20 L -92 -20 Z" fill="#7d8a5a" />
    <ellipse cx={0} cy={-46} rx={46} ry={58} fill="#2a1e16" />
    <path d="M -78 130 Q -70 40 -20 20 L 20 20 Q 70 40 78 130 Z" fill="#3a2a1e" stroke={TINTA} strokeWidth={4} />
    <ellipse cx={0} cy={-52} rx={30} ry={38} fill="#e8c48a" stroke={TINTA} strokeWidth={4} />
    <circle cx={-11} cy={-58} r={3.5} fill={TINTA} />
    <circle cx={11} cy={-58} r={3.5} fill={TINTA} />
    <path d="M -10 -34 Q 0 -29 10 -34" stroke={TINTA} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    <ellipse cx={6} cy={92} rx={34} ry={14} fill="#e8c48a" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Hueco vacío en la pared: marca más clara y cuatro clavos. */
const Hueco: React.FC = () => (
  <g>
    <rect x={-112} y={-150} width={224} height={300} rx={8} fill="rgba(255,236,200,0.22)" stroke="rgba(255,236,200,0.75)" strokeWidth={6} strokeDasharray="22 14" />
    {[-1, 1].map((sx) => [-1, 1].map((sy) => <circle key={`${sx}${sy}`} cx={sx * 80} cy={sy * 118} r={9} fill="#3a3a40" stroke={TINTA} strokeWidth={3} />))}
  </g>
);

/** El cuadro pequeño, para llevarlo en la mano. */
const CuadroMano: React.ReactNode = (
  <g transform="translate(40 -40) rotate(12) scale(0.55)">
    <MonaLisa />
  </g>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    {children}
  </svg>
);

// ---------------------------------------------------------------- planos
// 1. El museo: «En 1911, la Mona Lisa desapareció del Louvre.»
const Desaparece: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.62, y: 0.56, zoom: 1.45 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const titulo = pro(0.6, 0.48, 0.3);
  const cuadro = pro(0.725, 0.378, 0.1);
  const desap = E("desapareció");
  const kc = 1 - suave(f, desap, desap + 8, Easing.in(Easing.back(2)));
  const pies = pro(0.5, 0.9, 0.8);
  const esc = escalaMuneco(pies, 0.22);
  const sustoG = f >= desap + 6;
  return (
    <>
      <Fondo nombre="comedor" encuadre={encuadre} bloom={0.75} />
      <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.04} color="#ffd98a">
        1911 · LOUVRE
      </TextoEscena>
      <Svg>
        <g transform={`translate(${cuadro.x} ${cuadro.y}) scale(${escalaDe(cuadro, 0.1, 300)})`}>
          {f >= desap && <Hueco />}
          {kc > 0.01 && (
            <g transform={`scale(${Math.max(0, kc)}) rotate(${(1 - kc) * 90})`}>
              <MonaLisa />
            </g>
          )}
        </g>
      </Svg>
      <Impacto x={cuadro.x} y={cuadro.y} t={(f - desap) / 10} tam={cuadro.px * 0.08} color="#ffffff" />
      <Muneco id="m1" x={pies.x} y={pies.y} escala={esc} personaje={GENDARME} luz={LUZ_INTERIOR} pose={{ cara: sustoG ? "susto" : "chulo", mira: 1, salto: sustoG ? Math.max(0, 1 - (f - desap - 6) / 10) : 0, manoA: sustoG ? { x: -110, y: -380 } : null, manoB: sustoG ? { x: 110, y: -380 } : null, parpadeo: 6 }} />
    </>
  );
};

// 2. El almacén: «El ladrón era un operario italiano, Vincenzo Peruggia: se escondió en un armario…»
const Armario: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.35 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const rotulo = pro(0.5, 0.42, 0.3);
  const kn = rebote(f, E("Vincenzo") - 2, 10);
  const esconde = suave(f, E("escondió") - 2, E("escondió") + 8, Easing.inOut(Easing.cubic));
  const pies = pro(interpolate(esconde, [0, 1], [0.42, 0.58]), 0.92, 0.82);
  const esc = escalaMuneco(pies, 0.27) * interpolate(esconde, [0, 1], [1, 0.9]);
  const bombilla = pro(0.48, 0.2, 0.3);
  return (
    <>
      <Fondo nombre="foso" encuadre={encuadre} bloom={0.8} />
      <Halo x={bombilla.x} y={bombilla.y} r={bombilla.px * 0.08} semilla={3} />
      {kn > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.022 * kn} color="#ffd36a" giro={-4}>
          VINCENZO PERUGGIA
        </TextoEscena>
      )}
      <Muneco id="m2" x={pies.x} y={pies.y} escala={esc} personaje={PERUGGIA} luz={LUZ_INTERIOR} pose={{ cara: "chulo", mira: esconde > 0 ? -1 : 1, andar: esconde > 0 && esconde < 1 ? f * 0.5 : undefined, gota: esconde * 0.8, parpadeo: 5 }} />
    </>
  );
};

// 3. La calle de noche: «…y salió con el cuadro bajo la bata.»
const Huida: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.64, zoom: 1.4 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const anda = suave(f, 0, dur, lineal);
  const pies = pro(interpolate(anda, [0, 1], [0.3, 0.62]), 0.88, 0.78);
  const esc = escalaMuneco(pies, 0.3);
  const farol = pro(0.28, 0.42, 0.3);
  return (
    <>
      <Fondo nombre="calle" encuadre={encuadre} bloom={0.8} />
      <Halo x={farol.x} y={farol.y} r={farol.px * 0.07} semilla={6} />
      <LineasVelocidad cx={pies.x} cy={pies.y - esc * 200} t={f / 20} n={14} />
      <Muneco id="m3" x={pies.x} y={pies.y} escala={esc} personaje={PERUGGIA} luz={LUZ_NOCHE} pose={{ cara: "chulo", mira: -1, andar: f * 0.45, manoB: { x: 70, y: -230 }, enMano: CuadroMano, parpadeo: 9 }} />
    </>
  );
};

// 4. La comisaría: «La policía llegó a interrogar a Picasso.»
const Picasso: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.58, zoom: 1.3 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const rotulo = pro(0.5, 0.4, 0.3);
  const pic = E("Picasso");
  const kp = rebote(f, pic - 2, 10);
  const gend = pro(0.37, 0.9, 0.8);
  const pies = pro(0.64, 0.9, 0.8);
  const esc = escalaMuneco(pies, 0.25);
  const lamp = pro(0.12, 0.2, 0.3);
  const golpe = E("interrogar");
  const kg = f >= golpe && f < golpe + 10 ? 1 - (f - golpe) / 10 : 0;
  return (
    <>
      <Fondo nombre="despacho" encuadre={encuadre} bloom={0.65} />
      <Halo x={lamp.x} y={lamp.y} r={lamp.px * 0.08} semilla={1} />
      {kp > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.04 * kp} color="#ffffff" giro={-5}>
          ¿PICASSO?
        </TextoEscena>
      )}
      <Muneco id="m4g" x={gend.x} y={gend.y} escala={escalaMuneco(gend, 0.25)} personaje={GENDARME} luz={LUZ_INTERIOR} pose={{ cara: "enfadado", mira: 1, manoB: { x: 130, y: -300 }, salto: kg, parpadeo: 11 }} />
      <Muneco id="m4p" x={pies.x} y={pies.y} escala={esc} personaje={PICASSO} luz={LUZ_INTERIOR} voltear pose={{ cara: f >= pic ? "susto" : "normal", mira: 1, gota: f >= pic ? 0.9 : 0, salto: f >= pic ? Math.max(0, 1 - (f - pic) / 10) : 0, parpadeo: 4 }} />
    </>
  );
};

// 5. El museo: «Durante dos años, miles de personas hicieron cola… para ver el hueco vacío en la pared.»
const Cola: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.62, y: 0.56, zoom: 1.4 + t * 0.12 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const rotulo = pro(0.6, 0.34, 0.1);
  const k2 = rebote(f, E("dos") - 2, 10);
  const hueco = pro(0.725, 0.378, 0.1);
  const kh = rebote(f, E("hueco") - 2, 10);
  const llegan = E("miles") - 4;
  return (
    <>
      <Fondo nombre="comedor" encuadre={encuadre} bloom={0.75} />
      {k2 > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.045 * k2} color="#ffd98a" giro={-3}>
          2 AÑOS
        </TextoEscena>
      )}
      <Svg>
        <g transform={`translate(${hueco.x} ${hueco.y}) scale(${escalaDe(hueco, 0.1, 300) * (1 + kh * 0.08 * Math.sin(f * 0.3))})`}>
          <Hueco />
        </g>
      </Svg>
      <Impacto x={hueco.x} y={hueco.y} t={(f - E("hueco") + 2) / 10} tam={hueco.px * 0.1} color="#fff4c8" />
      {PUBLICO.map((p, i) => {
        const kk = rebote(f, llegan + i * 3, 6);
        if (kk <= 0) return null;
        const q = pro(0.42 + i * 0.08, 0.84 + (i % 2) * 0.03, 0.8);
        return <Muneco key={i} id={`m5p${i}`} x={q.x} y={q.y} escala={escalaMuneco(q, 0.15) * kk} personaje={p} luz={LUZ_INTERIOR} pose={{ cara: f >= E("hueco") ? "susto" : "normal", mira: 1, parpadeo: i * 5 + 3 }} />;
      })}
    </>
  );
};

// 6. La tienda de Florencia: «Cuando por fin apareció en Florencia, ya no era un cuadro más:»
const Florencia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.58, zoom: 1.3 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const rotulo = pro(0.5, 0.38, 0.2);
  const kf = rebote(f, E("Florencia") - 2, 10);
  const ap = E("apareció") - 2;
  const kc = rebote(f, ap, 10);
  const cuadro = pro(0.5, 0.6, 0.5);
  const ladron = pro(0.32, 0.92, 0.82);
  const marchante = pro(0.7, 0.92, 0.82);
  const ventana = pro(0.8, 0.4, 0.3);
  return (
    <>
      <Fondo nombre="tienda" encuadre={encuadre} />
      <Halo x={ventana.x} y={ventana.y} r={ventana.px * 0.1} semilla={8} color="255,240,210" />
      {kf > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.03 * kf} color="#ffd36a" giro={-4}>
          FLORENCIA · 1913
        </TextoEscena>
      )}
      <Muneco id="m6l" x={ladron.x} y={ladron.y} escala={escalaMuneco(ladron, 0.25)} personaje={PERUGGIA} luz={LUZ_INTERIOR} pose={{ cara: "chulo", mira: 1, manoB: { x: 120, y: -280 }, parpadeo: 7 }} />
      <Muneco id="m6m" x={marchante.x} y={marchante.y} escala={escalaMuneco(marchante, 0.25)} personaje={MARCHANTE} luz={LUZ_INTERIOR} voltear pose={{ cara: f >= ap + 4 ? "susto" : "normal", mira: 1, salto: f >= ap + 4 ? Math.max(0, 1 - (f - ap - 4) / 10) : 0, parpadeo: 12 }} />
      {kc > 0 && (
        <Svg>
          <g transform={`translate(${cuadro.x} ${cuadro.y}) scale(${escalaDe(cuadro, 0.17, 300) * kc}) rotate(${-4 + Math.sin(f * 0.12) * 2})`}>
            <MonaLisa />
          </g>
        </Svg>
      )}
      <Impacto x={cuadro.x} y={cuadro.y} t={(f - ap) / 10} tam={cuadro.px * 0.12} color="#ffd36a" />
    </>
  );
};

// 7. El museo lleno: «…el robo la había convertido en el más famoso del mundo.»
const Famosa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.68, y: 0.5, zoom: 1.85 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const cuadro = pro(0.725, 0.378, 0.1);
  const famoso = E("famoso") - 2;
  const kf = rebote(f, famoso, 10);
  const rotulo = pro(0.68, 0.47, 0.3);
  const rotulo2 = pro(0.68, 0.5, 0.3);
  return (
    <>
      <Fondo nombre="comedor" encuadre={encuadre} bloom={0.8} />
      <Svg>
        <g transform={`translate(${cuadro.x} ${cuadro.y}) scale(${escalaDe(cuadro, 0.1, 300) * (1 + kf * 0.08)})`}>
          <MonaLisa />
        </g>
      </Svg>
      {[0, 1, 2, 3, 4].map((i) => {
        const fase = (f + i * 9) % 23;
        if (fase > 4) return null;
        const q = pro(0.5 + i * 0.1, 0.5 + (i % 2) * 0.04, 0.5);
        return <Halo key={i} x={q.x} y={q.y} r={q.px * 0.06 * (1 - fase / 5)} semilla={i + 10} color="255,255,255" />;
      })}
      {PUBLICO.map((p, i) => {
        const q = pro(0.5 + i * 0.072, 0.7 + (i % 2) * 0.03, 0.8);
        return <Muneco key={i} id={`m7p${i}`} x={q.x} y={q.y} escala={escalaMuneco(q, 0.13)} personaje={p} luz={LUZ_INTERIOR} voltear={i >= 3} pose={{ cara: "feliz", mira: i < 3 ? 1 : -1, manoB: i % 2 ? { x: 110, y: -380 } : null, salto: f >= famoso ? Math.max(0, 1 - ((f - famoso + i * 4) % 20) / 8) * 0.5 : 0, parpadeo: i * 5 + 2 }} />;
      })}
      {kf > 0 && (
        <>
          <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.024 * kf} color="#ffd98a" giro={-3}>
            LA MÁS FAMOSA
          </TextoEscena>
          <TextoEscena x={rotulo2.x} y={rotulo2.y} tam={rotulo2.px * 0.02 * kf} color="#ffffff" giro={-3}>
            DEL MUNDO
          </TextoEscena>
        </>
      )}
      {f >= famoso && <Copos n={45} velocidad={-0.3} color="#ffe27a" tam={3} />}
    </>
  );
};

export const IDEA_11: IdeaDef = {
  id: "11",
  fondos: ["comedor", "foso", "calle", "despacho", "tienda"],
  musica: "sneaky-snitch.mp3",
  planos: [
    { C: Desaparece, empieza: null, entrada: "nada" },
    { C: Armario, empieza: "El ladrón", entrada: "barrido" },
    { C: Huida, empieza: "salió", entrada: "barrido" },
    { C: Picasso, empieza: "La policía", entrada: "barrido" },
    { C: Cola, empieza: "Durante", entrada: "barrido" },
    { C: Florencia, empieza: "Cuando", entrada: "barrido" },
    { C: Famosa, empieza: "el robo", entrada: "barrido" },
  ],
  sonidos: [
    { archivo: "whoosh.wav", en: "desapareció" },
    { archivo: "pop.wav", en: "Vincenzo", vol: 0.7 },
    { archivo: "whoosh2.wav", en: "escondió", vol: 0.6 },
    { archivo: "paso_1.wav", en: "salió", vol: 0.6 },
    { archivo: "paso_2.wav", en: "cuadro", vol: 0.6 },
    { archivo: "silbato.wav", en: "policía", vol: 0.6 },
    { archivo: "impacto.wav", en: "Picasso", vol: 0.8 },
    { archivo: "tictac.wav", en: "Durante", vol: 0.6, corta: 40 },
    { archivo: "pop.wav", en: "hueco" },
    { archivo: "ding.wav", en: "apareció", vol: 0.8 },
    { archivo: "aplausos.wav", en: "famoso", vol: 0.6 },
  ],
};
