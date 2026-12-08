// IDEA 9 · El cerebro de Einstein (Princeton, 1955-1998). Idea propia en el estilo de la plantilla.
// Fondos: despacho y camino (idea 3), fachada (idea 1), tienda (idea 4).
// Guion: Mis guiones/9 - El cerebro de Einstein.txt
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LINEA, LUZ_DIA, LUZ_INTERIOR, LUZ_NOCHE, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";

// ---------------------------------------------------------------- personajes
const EINSTEIN: Personaje = { ropa: "#6a6a78", ropaOscura: "#4a4a58", botones: "#d9d2c0", sombrero: "peluca", bigote: "#e6e6e6", fijo: true };
const HARVEY: Personaje = { ropa: "#f4f4f0", ropaOscura: "#d6d6d0", botones: "#9a9aa8", pelo: "#5a3a22", fijo: true };
const VIEJO: Personaje = { ...HARVEY, pelo: "#d9d9d9", bigote: "#d9d9d9" };

const lineal = (x: number) => x;
const rebote = (f: number, a: number, dur = 8) => Easing.out(Easing.back(2))(suave(f, a, a + dur, lineal));
const escalaDe = (p: { px: number }, alto: number, unidades: number) => (p.px * alto) / unidades;

const Capa: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
    {children}
  </svg>
);

// ---------------------------------------------------------------- objetos
/** Un cerebro rosa; centro en (0,0), ~120 de ancho. */
const Cerebro: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M -60 10 C -70 -30, -40 -55, -10 -50 C 10 -62, 50 -55, 58 -25 C 72 -5, 60 30, 35 35 C 20 48, -20 48, -35 35 C -55 35, -62 25, -60 10 Z" fill="#f2a6b8" stroke={TINTA} strokeWidth={6} />
    <path d="M -2 -48 C -8 -20, 6 0, -2 40" stroke="#c9707f" strokeWidth={5} fill="none" />
    <path d="M -40 -20 q 12 -8 20 4 M -44 10 q 14 -6 22 6 M 18 -30 q 14 -4 20 8 M 16 4 q 14 -6 26 4" stroke="#c9707f" strokeWidth={5} fill="none" />
  </g>
);

/** Tarro de cristal con un trozo de cerebro; base en (0,0), ~170 de alto. */
const Tarro: React.FC<{ trozo?: number }> = ({ trozo = 1 }) => (
  <g strokeLinejoin="round">
    <rect x={-58} y={-150} width={116} height={150} rx={20} fill="rgba(205,232,240,0.55)" stroke={TINTA} strokeWidth={6} />
    <g transform={`translate(0 -62) scale(${0.62 * trozo})`}>
      <Cerebro />
    </g>
    <path d="M -40 -130 L -40 -30" stroke="rgba(255,255,255,0.8)" strokeWidth={8} strokeLinecap="round" />
    <rect x={-64} y={-172} width={128} height={26} rx={6} fill="#c9a24a" stroke={TINTA} strokeWidth={6} />
  </g>
);

/** Caja de sidra de madera; base en (0,0), ~200 de alto. */
const CajaSidra: React.FC = () => (
  <g strokeLinejoin="round">
    <rect x={-180} y={-200} width={360} height={200} fill="#b98a4e" stroke={TINTA} strokeWidth={LINEA} />
    {[-130, -60, 10].map((y) => (
      <line key={y} x1={-180} y1={y} x2={180} y2={y} stroke="#8a5a2f" strokeWidth={5} />
    ))}
    <rect x={-110} y={-150} width={220} height={80} rx={8} fill="#f6efdc" stroke={TINTA} strokeWidth={5} />
    <text x={0} y={-96} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={48} fill="#a0523a">
      SIDRA
    </text>
  </g>
);

// ---------------------------------------------------------------- planos
// 1. El despacho: «En 1955 murió Albert Einstein.» Einstein escribe su fórmula y se desvanece hacia arriba.
const Einstein: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.55, zoom: 1.2 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const titulo = pro(0.5, 0.3, 0.1);
  const formula = pro(0.58, 0.48, 0.3);
  const lamp = pro(0.12, 0.2, 0.3);
  const lamp2 = pro(0.26, 0.2, 0.3);
  const pies = pro(0.42, 0.86, 0.7);
  const nombre = E("Albert") - 3;
  const kf = rebote(f, nombre, 10);
  const sube = suave(f, nombre + 14, dur, Easing.in(Easing.quad));
  return (
    <>
      <Fondo nombre="despacho" encuadre={encuadre} bloom={0.65} />
      <Halo x={lamp.x} y={lamp.y} r={lamp.px * 0.08} semilla={1} />
      <Halo x={lamp2.x} y={lamp2.y} r={lamp2.px * 0.08} semilla={4} />
      <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.07} color="#ffd98a">
        1955
      </TextoEscena>
      {kf > 0 && (
        <TextoEscena x={formula.x} y={formula.y} tam={formula.px * 0.045 * kf} letra="tiza" giro={-6}>
          E = mc²
        </TextoEscena>
      )}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - sube * 0.8, transform: `translateY(${-sube * 260}px)` }}>
        <Muneco id="e1" x={pies.x} y={pies.y} escala={escalaMuneco(pies, 0.3)} personaje={EINSTEIN} luz={LUZ_INTERIOR} pose={{ cara: sube > 0.05 ? "dormido" : "feliz", mira: 1, manoB: sube > 0 ? null : { x: 120, y: -300 + Math.sin(f * 0.5) * 12 }, parpadeo: 4 }} />
      </div>
      {sube > 0 && <Halo x={pies.x} y={pies.y - pies.px * 0.42 - sube * 260} r={pies.px * 0.1} semilla={7} color="255,240,190" />}
      <Copos n={30} velocidad={-0.15} color="#fff1b0" tam={2.2} />
    </>
  );
};

// 2. El despacho: «Y el médico que le hizo la autopsia, Thomas Harvey, hizo algo increíble…»
const Medico: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.35 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const pies = pro(0.45, 0.98, 0.85);
  const rotulo = pro(0.5, 0.42, 0.3);
  const kn = rebote(f, E("Thomas") - 2, 10);
  const increible = E("increíble");
  return (
    <>
      <Fondo nombre="despacho" encuadre={encuadre} bloom={0.65} />
      {kn > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.028 * kn} color="#ffffff">
          THOMAS HARVEY
        </TextoEscena>
      )}
      <LineasVelocidad cx={pies.x} cy={pies.y - pies.px * 0.3} t={(f - increible) / 14} />
      <Muneco id="m2" x={pies.x} y={pies.y} escala={escalaMuneco(pies, 0.33)} personaje={HARVEY} luz={LUZ_INTERIOR} pose={{ cara: f >= increible ? "chulo" : "normal", mira: 1, manoB: { x: 110, y: -260 + Math.sin(f * 0.4) * 8 }, parpadeo: 12 }} />
    </>
  );
};

// 3. La casa de noche: «…se llevó su cerebro a casa.» Harvey llega a escondidas con el tarro.
const ACasa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.55, y: 0.62, zoom: 1.25 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre);
  const anda = suave(f, 0, E("casa") + 6, lineal);
  const pies = pro(interpolate(anda, [0, 1], [0.15, 0.6]), 0.92, 0.62);
  const farol = pro(0.08, 0.31, 0.16);
  const casa = E("casa");
  return (
    <>
      <Fondo nombre="fachada" encuadre={encuadre} bloom={0.7} />
      <Halo x={farol.x} y={farol.y} r={farol.px * 0.12} semilla={1} />
      <LineasVelocidad cx={pies.x} cy={pies.y - pies.px * 0.25} t={(f - casa) / 12} />
      <Muneco
        id="c3"
        x={pies.x}
        y={pies.y}
        escala={escalaMuneco(pies, 0.32)}
        personaje={HARVEY}
        luz={LUZ_NOCHE}
        pose={{ cara: f >= casa ? "chulo" : "susto", andar: anda < 1 ? f * 0.45 : undefined, mira: -1, manoB: { x: 100, y: -230 }, enMano: <g transform="translate(0 70) scale(0.75)"><Tarro /></g>, gota: anda < 1 ? 0.7 : 0, parpadeo: 7 }}
      />
    </>
  );
};

// 4. La puerta: «Sin pedir permiso a la familia.» ¡Chsss!
const SinPermiso: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.62, y: 0.6, zoom: 1.6 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre);
  const pies = pro(0.6, 0.94, 0.62);
  const sello = pro(0.62, 0.42, 0.1);
  const golpe = E("permiso");
  const cae = suave(f, golpe - 6, golpe, Easing.in(Easing.quad));
  return (
    <>
      <Fondo nombre="fachada" encuadre={encuadre} bloom={0.7} />
      <Muneco id="s4" x={pies.x} y={pies.y} escala={escalaMuneco(pies, 0.34)} personaje={HARVEY} luz={LUZ_NOCHE} pose={{ cara: "chulo", mira: 1, manoA: { x: -30, y: -330 }, manoB: { x: 100, y: -230 }, enMano: <g transform="translate(0 70) scale(0.75)"><Tarro /></g>, parpadeo: 19 }} />
      {cae > 0 && (
        <div
          style={{
            position: "absolute",
            left: sello.x,
            top: sello.y,
            transform: `translate(-50%, -50%) rotate(-10deg) scale(${interpolate(cae, [0, 1], [3, 1])})`,
            opacity: cae,
            fontFamily: "Montserrat",
            fontWeight: 900,
            fontSize: sello.px * 0.03,
            color: "#d23a32",
            border: `${sello.px * 0.008}px solid #d23a32`,
            borderRadius: sello.px * 0.01,
            padding: `${sello.px * 0.004}px ${sello.px * 0.015}px`,
            background: "rgba(255,245,230,0.85)",
            whiteSpace: "nowrap",
          }}
        >
          SIN PERMISO
        </div>
      )}
      <Impacto x={sello.x} y={sello.y} t={(f - golpe) / 9} tam={sello.px * 0.12} color="#ffd36a" />
    </>
  );
};

// 5. Las estanterías: «Lo cortó en doscientos cuarenta trozos y los guardó en tarros…»
const Tarros: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.5, zoom: 1.15 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const cifra = pro(0.5, 0.36, 0.3);
  const k240 = rebote(f, E("doscientos") - 2, 10);
  const tarros = E("tarros") - 6;
  const sitios: [number, number][] = [];
  for (let fila = 0; fila < 2; fila++) for (let i = 0; i < 5; i++) sitios.push([0.22 + i * 0.14, 0.62 + fila * 0.06]);
  const cuchillo = suave(f, E("cortó") - 2, E("cortó") + 10, lineal);
  const centro = pro(0.5, 0.55, 0.6);
  return (
    <>
      <Fondo nombre="tienda" encuadre={encuadre} bloom={0.6} />
      {cuchillo > 0 && cuchillo < 1 && (
        <Capa>
          <g transform={`translate(${centro.x} ${centro.y}) scale(${escalaDe(centro, 0.16, 120)})`}>
            <Cerebro />
            <line x1={-80 + cuchillo * 160} y1={-70} x2={-80 + cuchillo * 160} y2={60} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
          </g>
        </Capa>
      )}
      <Capa>
        {sitios.map(([u, v], i) => {
          const k = rebote(f, tarros + i * 2, 6);
          if (k <= 0) return null;
          const p = pro(u, v, 0.6);
          return (
            <g key={i} transform={`translate(${p.x} ${p.y}) scale(${escalaDe(p, 0.08, 170) * k})`}>
              <Tarro trozo={0.55 + (i % 3) * 0.15} />
            </g>
          );
        })}
      </Capa>
      {k240 > 0 && (
        <TextoEscena x={cifra.x} y={cifra.y} tam={cifra.px * 0.08 * k240} color="#ffd36a" giro={-5}>
          240
        </TextoEscena>
      )}
    </>
  );
};

// 6. «…dentro de una caja de sidra.»
const Caja: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.55, zoom: 1.35 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const caja = pro(0.5, 0.66, 0.65);
  const esc = escalaDe(caja, 0.12, 200);
  const sidra = E("sidra");
  return (
    <>
      <Fondo nombre="tienda" encuadre={encuadre} bloom={0.6} />
      <Capa>
        {[-90, 0, 90].map((dx, i) => {
          const t = suave(f, 2 + i * 4, 10 + i * 4, Easing.in(Easing.quad));
          return (
            <g key={i} transform={`translate(${caja.x + dx * esc} ${caja.y - esc * (130 + (1 - t) * 600)}) scale(${esc * 0.8})`}>
              <Tarro trozo={0.7} />
            </g>
          );
        })}
        <g transform={`translate(${caja.x} ${caja.y}) scale(${esc * rebote(f, 0, 8)})`}>
          <CajaSidra />
        </g>
      </Capa>
      <Impacto x={caja.x} y={caja.y - esc * 220} t={(f - sidra) / 9} tam={esc * 200} />
    </>
  );
};

// 7. El despacho: «Perdió su trabajo, pero no el cerebro.»
const Trabajo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.4 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const pies = pro(0.45, 0.98, 0.85);
  const rotulo = pro(0.5, 0.4, 0.3);
  const pero = E("pero");
  const kd = rebote(f, E("Perdió") - 2, 8);
  return (
    <>
      <Fondo nombre="despacho" encuadre={encuadre} bloom={0.65} />
      {f < pero && kd > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.05 * kd} color="#ff8a7a" giro={-4}>
          ¡DESPEDIDO!
        </TextoEscena>
      )}
      <Muneco
        id="t7"
        x={pies.x}
        y={pies.y}
        escala={escalaMuneco(pies, 0.34)}
        personaje={HARVEY}
        luz={LUZ_INTERIOR}
        pose={f < pero ? { cara: "triste", mira: 0, gota: 0.6, parpadeo: 3 } : { cara: "feliz", mira: 1, manoB: { x: 100, y: -240 }, enMano: <g transform={`translate(0 70) scale(${0.75 * rebote(f, pero, 6)})`}><Tarro /></g>, parpadeo: 3 }}
      />
    </>
  );
};

// 8. El camino: «Lo tuvo con él más de cuarenta años, hasta que en 1998 lo devolvió.»
const Anios: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.3 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const ini = E("cuarenta", 1) - 4;
  const fin = E("1998");
  const anio = Math.round(interpolate(f, [ini, fin], [1955, 1998], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const contador = pro(0.5, 0.33, 0.1);
  const devuelve = E("devolvió");
  const kd = rebote(f, devuelve - 2, 10);
  const pies = pro(0.38, 0.88, 0.75);
  const viejo = f >= fin;
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <TextoEscena x={contador.x} y={contador.y} tam={contador.px * 0.07} color={viejo ? "#ffd36a" : "#ffffff"}>
        {anio}
      </TextoEscena>
      <Muneco
        id="a8"
        x={pies.x}
        y={pies.y}
        escala={escalaMuneco(pies, 0.32)}
        personaje={viejo ? VIEJO : HARVEY}
        luz={LUZ_DIA}
        pose={{ cara: f >= devuelve ? "feliz" : "chulo", andar: f < devuelve ? f * 0.35 : undefined, mira: 1, manoB: f >= devuelve ? { x: 170, y: -260 } : { x: 100, y: -230 }, enMano: <g transform="translate(0 70) scale(0.75)"><Tarro /></g>, parpadeo: 16 }}
      />
      {kd > 0 && (
        <TextoEscena x={pro(0.56, 0.55, 0.4).x} y={pro(0.56, 0.55, 0.4).y} tam={pro(0.56, 0.55, 0.4).px * 0.03 * kd} color="#7ddc6a" giro={-5}>
          ¡DEVUELTO!
        </TextoEscena>
      )}
      <Copos n={30} velocidad={-0.1} color="#fff1b0" tam={2} />
    </>
  );
};

export const IDEA_9: IdeaDef = {
  id: "9",
  fondos: ["despacho", "fachada", "tienda", "camino"],
  musica: "marty-gots-a-plan.mp3",
  planos: [
    { C: Einstein, empieza: null, entrada: "nada" },
    { C: Medico, empieza: "Y el médico", entrada: "barrido" },
    { C: ACasa, empieza: "se llevó", entrada: "barrido" },
    { C: SinPermiso, empieza: "Sin pedir", entrada: "barrido" },
    { C: Tarros, empieza: "Lo cortó", entrada: "barrido" },
    { C: Caja, empieza: "dentro de", entrada: "fundido" },
    { C: Trabajo, empieza: "Perdió", entrada: "barrido" },
    { C: Anios, empieza: "Lo tuvo", entrada: "barrido" },
  ],
  sonidos: [
    { archivo: "ding.wav", en: "Albert", vol: 0.6 },
    { archivo: "impacto.wav", en: "increíble" },
    { archivo: "paso_1.wav", en: "llevó", vol: 0.7 },
    { archivo: "paso_2.wav", en: "cerebro", vol: 0.7 },
    { archivo: "golpe.wav", en: "permiso" },
    { archivo: "whoosh2.wav", en: "cortó" },
    { archivo: "pop.wav", en: "doscientos" },
    { archivo: "tok.wav", en: "tarros", vol: 0.7 },
    { archivo: "tok.wav", en: "tarros", retraso: 0.15, vol: 0.7 },
    { archivo: "golpe.wav", en: "sidra", vol: 0.7 },
    { archivo: "silbato.wav", en: "Perdió", vol: 0.8 },
    { archivo: "pop.wav", en: "pero" },
    { archivo: "tictac.wav", en: "cuarenta", vez: 1, vol: 0.8, corta: 40 },
    { archivo: "ding.wav", en: "devolvió" },
  ],
};
