// IDEA 7 · Niños enviados por correo (Estados Unidos, 1913-1914). Idea propia en el estilo de la plantilla.
// Fondos: fachada (idea 1), tienda = la oficina de correos (idea 4), camino y pueblo (idea 3).
// Guion: Mis guiones/7 - Niños enviados por correo.txt
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { FiltroLuz, LINEA, LUZ_DIA, LUZ_INTERIOR, LUZ_NOCHE, Luz, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";

// ---------------------------------------------------------------- personajes
const PADRE: Personaje = { ropa: "#8a5a2f", ropaOscura: "#684320", botones: "#e2c08a", sombrero: "bombin", colorSombrero: "#3a3030", bigote: "#5a3a22" };
const MADRE: Personaje = { ropa: "#6b2f3a", ropaOscura: "#4e2029", vestido: "#4e2029", pelo: "#8a5a2a", moño: true };
const CARTERO: Personaje = { ropa: "#4a5a7a", ropaOscura: "#36425a", botones: "#e2c08a", sombrero: "gorra", colorSombrero: "#36425a", bigote: "#3b2a1e", fijo: true };
const ABUELA: Personaje = { ropa: "#5b4a8a", ropaOscura: "#433768", vestido: "#433768", pelo: "#d9d9d9", moño: true, bufanda: "#d9a05b" };
const NINA: Personaje = { ropa: "#c23b32", ropaOscura: "#8e2a20", vestido: "#8e2a20", pelo: "#c2a060", alto: 0.72, bufanda: "#f2e2b0" };
const PADRE2: Personaje = { ropa: "#3f6b4f", ropaOscura: "#2f5340", sombrero: "gorra", colorSombrero: "#5a3e2b", bigote: "#7a4a2a" };

const lineal = (x: number) => x;
const rebote = (f: number, a: number, dur = 8) => Easing.out(Easing.back(2))(suave(f, a, a + dur, lineal));
const escalaDe = (p: { px: number }, alto: number, unidades: number) => (p.px * alto) / unidades;

const Capa: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
    {children}
  </svg>
);

// ---------------------------------------------------------------- objetos (SVG con contorno de tinta)
/** Un sello con borde dentado; centro en (0,0), ~100 de alto. */
const Sello: React.FC<{ color?: string; giro?: number }> = ({ color = "#c8323a", giro = 0 }) => {
  const dientes = Array.from({ length: 6 }, (_, i) => i);
  return (
    <g transform={`rotate(${giro})`}>
      <rect x={-40} y={-50} width={80} height={100} fill="#fbf6ec" stroke={TINTA} strokeWidth={5} />
      {dientes.map((i) => (
        <g key={i} fill="#fbf6ec" stroke={TINTA} strokeWidth={3}>
          <circle cx={-40 + i * 16} cy={-50} r={5} />
          <circle cx={-40 + i * 16} cy={50} r={5} />
          <circle cx={-40} cy={-50 + i * 20} r={5} />
          <circle cx={40} cy={-50 + i * 20} r={5} />
        </g>
      ))}
      <rect x={-28} y={-38} width={56} height={60} fill={color} stroke={TINTA} strokeWidth={4} />
      <circle cx={0} cy={-10} r={14} fill="#fbf6ec" stroke={TINTA} strokeWidth={3} />
      <text x={0} y={42} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={22} fill={TINTA}>
        15¢
      </text>
    </g>
  );
};

/** El bebé envuelto en su manta; centro en (0,0), ~150 de ancho. `sellos` = cuántos sellos lleva pegados. */
const Bebe: React.FC<{ sellos?: number; llora?: boolean }> = ({ sellos = 0, llora }) => {
  const f = useCurrentFrame();
  return (
    <g strokeLinejoin="round">
      <ellipse cx={0} cy={0} rx={80} ry={52} fill="#bcd6ff" stroke={TINTA} strokeWidth={LINEA} />
      <path d="M -60 -20 Q 0 10 60 -20" stroke="#8fb2e6" strokeWidth={8} fill="none" />
      <circle cx={52} cy={-34} r={36} fill="#f7ead8" stroke={TINTA} strokeWidth={LINEA} />
      <path d="M 40 -68 q 10 -12 18 0" stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />
      {llora ? (
        <>
          <path d="M 36 -40 l 10 4 M 58 -40 l 10 4" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={54} cy={-20} rx={7} ry={8 + Math.sin(f * 0.8) * 3} fill={TINTA} />
        </>
      ) : (
        <>
          <circle cx={42} cy={-40} r={5} fill={TINTA} />
          <circle cx={64} cy={-40} r={5} fill={TINTA} />
          <path d="M 44 -24 q 9 8 18 0" stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />
        </>
      )}
      <circle cx={34} cy={-26} r={7} fill="#ff9aa8" opacity={0.6} />
      {Array.from({ length: sellos }, (_, i) => (
        <g key={i} transform={`translate(${-48 + i * 34} ${4 + (i % 2) * 8}) scale(0.38)`}>
          <Sello giro={[-12, 8, -4][i % 3]} color={["#c8323a", "#2f6b4f", "#3a5a8a"][i % 3]} />
        </g>
      ))}
    </g>
  );
};

/** Saca de correos colgando de la mano, con el bebé asomando. */
const SacaConBebe: React.ReactNode = (
  <g strokeLinejoin="round">
    <line x1={0} y1={0} x2={0} y2={40} stroke={TINTA} strokeWidth={8} />
    <path d="M -70 60 L 70 60 L 85 200 Q 0 225 -85 200 Z" fill="#c9a36a" stroke={TINTA} strokeWidth={LINEA} />
    <text x={0} y={150} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={32} fill="#5a3a22">
      U.S. MAIL
    </text>
    <g transform="translate(-20 40) scale(0.6)">
      <Bebe sellos={1} />
    </g>
  </g>
);

/** Paquete de cartón con cordel; base en (0,0). */
const Paquete: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <g strokeLinejoin="round">
    <rect x={-w / 2} y={-h} width={w} height={h} fill="#c9985a" stroke={TINTA} strokeWidth={6} />
    <path d={`M 0 ${-h} L 0 0 M ${-w / 2} ${-h / 2} L ${w / 2} ${-h / 2}`} stroke="#8a5a2f" strokeWidth={6} />
  </g>
);

/** Tren: locomotora + vagón de correo; ruedas en (0,0), avanza hacia la derecha; ~260 de alto. */
const Tren: React.FC<{ x: number; y: number; escala: number; luz: Luz; id: string }> = ({ x, y, escala, luz, id }) => {
  const f = useCurrentFrame();
  const rueda = (cx: number, r: number) => (
    <g key={cx}>
      <circle cx={cx} cy={-r} r={r} fill="#3a3a44" stroke={TINTA} strokeWidth={LINEA} />
      <line x1={cx} y1={-r} x2={cx + Math.cos(f * 0.5) * r * 0.8} y2={-r + Math.sin(f * 0.5) * r * 0.8} stroke="#c9a24a" strokeWidth={6} />
    </g>
  );
  return (
    <Capa>
      <defs>
        <FiltroLuz id={id} luz={luz} />
      </defs>
      <g transform={`translate(${x} ${y}) scale(${escala})`} strokeLinejoin="round">
        <ellipse cx={-60} cy={4} rx={420} ry={18} fill="rgba(20,10,0,0.3)" />
        <g filter={`url(#${id})`} transform={`translate(0 ${Math.sin(f * 1.3) * 2})`}>
          {/* vagón de correo */}
          <rect x={-470} y={-230} width={330} height={180} rx={14} fill="#2f6b4f" stroke={TINTA} strokeWidth={LINEA} />
          <rect x={-480} y={-250} width={350} height={30} rx={10} fill="#22503a" stroke={TINTA} strokeWidth={LINEA} />
          <text x={-305} y={-95} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#f2c94c" stroke={TINTA} strokeWidth={3} paintOrder="stroke">
            U.S. MAIL
          </text>
          <rect x={-380} y={-205} width={110} height={70} rx={8} fill="#ffe8b0" stroke={TINTA} strokeWidth={6} />
          {/* la niña asomada a la ventana */}
          <circle cx={-325} cy={-160} r={26} fill="#f7ead8" stroke={TINTA} strokeWidth={5} />
          <path d="M -352 -168 Q -325 -200 -298 -168 Q -325 -182 -352 -168 Z" fill="#c2a060" stroke={TINTA} strokeWidth={4} />
          <circle cx={-334} cy={-160} r={3.5} fill={TINTA} />
          <circle cx={-316} cy={-160} r={3.5} fill={TINTA} />
          <path d="M -332 -148 q 7 6 14 0" stroke={TINTA} strokeWidth={4} fill="none" strokeLinecap="round" />
          {rueda(-420, 34)}
          {rueda(-190, 34)}
          <line x1={-140} y1={-80} x2={-100} y2={-80} stroke={TINTA} strokeWidth={10} />
          {/* locomotora */}
          <rect x={-100} y={-170} width={250} height={120} rx={50} fill="#3a3a44" stroke={TINTA} strokeWidth={LINEA} />
          <rect x={-110} y={-250} width={100} height={200} rx={8} fill="#7a2a2a" stroke={TINTA} strokeWidth={LINEA} />
          <rect x={-95} y={-230} width={70} height={55} rx={6} fill="#ffe8b0" stroke={TINTA} strokeWidth={5} />
          <path d="M 90 -170 L 80 -250 L 130 -250 L 120 -170 Z" fill="#3a3a44" stroke={TINTA} strokeWidth={LINEA} />
          <path d="M 150 -50 L 200 -50 L 160 -110 Z" fill="#c8323a" stroke={TINTA} strokeWidth={6} />
          {rueda(-40, 42)}
          {rueda(70, 42)}
          {[0, 1, 2].map((i) => {
            const t = ((f * 0.04 + i / 3) % 1);
            return <circle key={i} cx={105 - t * 140} cy={-270 - t * 120} r={22 + t * 40} fill="#eeeae2" stroke={TINTA} strokeWidth={3} opacity={1 - t} />;
          })}
        </g>
      </g>
    </Capa>
  );
};

/** Billete de tren tachado. */
const Billete: React.FC<{ tachado: number }> = ({ tachado }) => (
  <g strokeLinejoin="round">
    <rect x={-150} y={-70} width={300} height={140} rx={12} fill="#f2e2b0" stroke={TINTA} strokeWidth={6} />
    <circle cx={-150} cy={0} r={18} fill="#a0523a" stroke={TINTA} strokeWidth={5} />
    <circle cx={150} cy={0} r={18} fill="#a0523a" stroke={TINTA} strokeWidth={5} />
    <text x={0} y={-10} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={44} fill={TINTA}>
      TREN
    </text>
    <text x={0} y={44} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#a0523a">
      $$$
    </text>
    {tachado > 0 && <line x1={-150} y1={60} x2={-150 + 300 * tachado} y2={-60} stroke="#d23a32" strokeWidth={18} strokeLinecap="round" />}
  </g>
);

/** Sellos que aparecen pegados (en coordenadas de pantalla). */
const SellosPegados: React.FC<{ sitios: { x: number; y: number; en: number }[]; tam: number }> = ({ sitios, tam }) => {
  const f = useCurrentFrame();
  return (
    <Capa>
      {sitios.map((s, i) => {
        const k = rebote(f, s.en, 6);
        if (k <= 0) return null;
        return (
          <g key={i} transform={`translate(${s.x} ${s.y}) scale(${(tam / 100) * k})`}>
            <Sello giro={[-10, 8, -4, 12][i % 4]} color={["#c8323a", "#2f6b4f", "#3a5a8a", "#a0523a"][i % 4]} />
          </g>
        );
      })}
    </Capa>
  );
};

// ---------------------------------------------------------------- planos
// 1. La casa: «En 1913, en Estados Unidos, unos padres mandaron a su bebé por correo.»
const Casa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.12 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre);
  const padre = pro(0.3, 0.92, 0.62);
  const madre = pro(0.62, 0.92, 0.62);
  const titulo = pro(0.5, 0.36, 0.1);
  const farol = pro(0.08, 0.31, 0.16);
  const correo = E("correo");
  const sorpresa = f >= correo;
  return (
    <>
      <Fondo nombre="fachada" encuadre={encuadre} bloom={0.7} />
      <Halo x={farol.x} y={farol.y} r={farol.px * 0.12} semilla={1} />
      <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.08} color="#ffd98a">
        1913
      </TextoEscena>
      <Muneco id="c1p" x={padre.x} y={padre.y} escala={escalaMuneco(padre, 0.3)} personaje={PADRE} luz={LUZ_NOCHE} pose={{ cara: sorpresa ? "chulo" : "feliz", mira: 1, manoB: sorpresa ? { x: 110, y: -330 } : null, parpadeo: 5 }} />
      <Muneco id="c1m" x={madre.x} y={madre.y} escala={escalaMuneco(madre, 0.29)} personaje={MADRE} luz={LUZ_NOCHE} voltear pose={{ cara: "feliz", mira: 1, manoA: { x: -60, y: -160 }, manoB: { x: 60, y: -160 }, enMano: <g transform="translate(-60 10) scale(1.35)"><Bebe sellos={sorpresa ? 1 : 0} /></g>, parpadeo: 22 }} />
      <LineasVelocidad cx={madre.x} cy={madre.y - madre.px * 0.2} t={(f - correo) / 12} />
    </>
  );
};

// 2. Correos: «Literalmente: le pegaron sellos, quince centavos…» El bebé en el mostrador y los sellos encima.
const Sellos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.42, zoom: 1.1 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const cartel = pro(0.42, 0.255, 0.3);
  const bebe = pro(0.5, 0.6, 0.6);
  const esc = escalaDe(bebe, 0.12, 104);
  const pegan = E("pegaron");
  const quince = E("quince");
  const k15 = rebote(f, quince - 2, 10);
  const precio = pro(0.5, 0.42, 0.4);
  return (
    <>
      <Fondo nombre="tienda" encuadre={encuadre} bloom={0.6} />
      <TextoEscena x={cartel.x} y={cartel.y} tam={cartel.px * 0.05} color="#5a3a22" letra="cartel">
        CORREOS
      </TextoEscena>
      <Capa>
        <g transform={`translate(${bebe.x} ${bebe.y - 52 * esc}) scale(${esc})`}>
          <Bebe />
        </g>
      </Capa>
      <SellosPegados
        tam={bebe.px * 0.035}
        sitios={[
          { x: bebe.x - bebe.px * 0.03, y: bebe.y - bebe.px * 0.025, en: pegan },
          { x: bebe.x, y: bebe.y - bebe.px * 0.02, en: pegan + 5 },
          { x: bebe.x - bebe.px * 0.015, y: bebe.y - bebe.px * 0.045, en: pegan + 10 },
        ]}
      />
      {k15 > 0 && (
        <TextoEscena x={precio.x} y={precio.y} tam={precio.px * 0.06 * k15} color="#ffd36a" giro={-6}>
          15 ¢
        </TextoEscena>
      )}
    </>
  );
};

// 3. El camino: «…y el cartero se lo llevó a casa de su abuela.»
const Cartero: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.64, zoom: 1.3 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const anda = suave(f, 0, dur, lineal);
  const cartero = pro(0.42, interpolate(anda, [0, 1], [0.72, 0.84]), interpolate(anda, [0, 1], [0.48, 0.68]));
  const abuela = pro(0.66, 0.86, 0.72);
  const ka = rebote(f, E("abuela") - 4, 10);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Muneco id="k3c" x={cartero.x} y={cartero.y} escala={escalaMuneco(cartero, 0.3)} personaje={CARTERO} luz={LUZ_DIA} pose={{ cara: "chulo", andar: f * 0.35, manoB: { x: 95, y: -150 }, enMano: <g transform="scale(0.75)">{SacaConBebe}</g>, parpadeo: 9 }} />
      {ka > 0 && <Muneco id="k3a" x={abuela.x} y={abuela.y} escala={escalaMuneco(abuela, 0.28) * ka} personaje={ABUELA} luz={LUZ_DIA} voltear pose={{ cara: "feliz", manoA: { x: -120, y: -330 }, manoB: { x: 120, y: -330 }, parpadeo: 14 }} />}
    </>
  );
};

// 4. Correos: «¿Por qué? Porque enviar paquetes acababa de ponerse baratísimo.»
const PorQue: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.44, zoom: 1.15 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const pregunta = pro(0.5, 0.36, 0.3);
  const kq = rebote(f, 0, 8);
  const paquetes = E("paquetes") - 3;
  const barato = E("baratísimo");
  const kb = rebote(f, barato - 2, 10);
  const cajas: [number, number, number, number][] = [
    [0.34, 0.63, 110, 90],
    [0.5, 0.64, 140, 110],
    [0.66, 0.63, 110, 80],
    [0.42, 0.6, 90, 70],
    [0.58, 0.6, 100, 80],
  ];
  const cartel = pro(0.42, 0.255, 0.3);
  const empleado = pro(0.24, 0.98, 0.95);
  return (
    <>
      <Fondo nombre="tienda" encuadre={encuadre} bloom={0.6} />
      <TextoEscena x={cartel.x} y={cartel.y} tam={cartel.px * 0.05} color="#5a3a22">
        CORREOS
      </TextoEscena>
      <Capa>
        {cajas.map(([u, v, w, h], i) => {
          const k = rebote(f, paquetes + i * 3, 6);
          if (k <= 0) return null;
          const p = pro(u, v, 0.6);
          const e = escalaDe(p, 0.06, 100) * k;
          return (
            <g key={i} transform={`translate(${p.x} ${p.y}) scale(${e})`}>
              <Paquete w={w} h={h} />
            </g>
          );
        })}
      </Capa>
      {f < barato && (
        <TextoEscena x={pregunta.x} y={pregunta.y} tam={pregunta.px * 0.1 * kq} color="#ffffff">
          ?
        </TextoEscena>
      )}
      {kb > 0 && (
        <TextoEscena x={pregunta.x} y={pregunta.y} tam={pregunta.px * 0.045 * kb} color="#7ddc6a" giro={-5}>
          ¡BARATÍSIMO!
        </TextoEscena>
      )}
      <Muneco id="q4e" x={empleado.x} y={empleado.y} escala={escalaMuneco(empleado, 0.38)} personaje={CARTERO} luz={LUZ_INTERIOR} pose={{ cara: f >= barato ? "feliz" : "normal", mira: 1, manoB: f >= barato ? { x: 110, y: -330 } : null, parpadeo: 3 }} />
    </>
  );
};

// 5. El pueblo: «Y no fueron los únicos. Al año siguiente, otra familia mandó a su hija de cinco años…»
const Otra: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.3 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const titulo = pro(0.5, 0.2, 0);
  const kt = rebote(f, E("siguiente") - 4, 10);
  const padre = pro(0.34, 0.88, 0.75);
  const nina = pro(0.62, 0.88, 0.75);
  const escN = escalaMuneco(nina, 0.3);
  const hija = E("hija");
  const cinco = E("cinco");
  const k5 = rebote(f, cinco - 2, 10);
  const rotulo = pro(0.62, 0.5, 0.5);
  return (
    <>
      <Fondo nombre="pueblo" encuadre={encuadre} />
      {kt > 0 && (
        <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.07 * kt} color="#ffd98a">
          1914
        </TextoEscena>
      )}
      <Muneco id="o5p" x={padre.x} y={padre.y} escala={escalaMuneco(padre, 0.3)} personaje={PADRE2} luz={LUZ_DIA} pose={{ cara: "chulo", mira: 1, manoB: { x: 120, y: -250 }, parpadeo: 8 }} />
      <Muneco id="o5n" x={nina.x} y={nina.y} escala={escN * rebote(f, hija - 4, 8)} personaje={NINA} luz={LUZ_DIA} voltear pose={{ cara: "feliz", mira: 1, parpadeo: 18 }} />
      <SellosPegados tam={escN * 70} sitios={[{ x: nina.x - escN * 10, y: nina.y - escN * 170, en: hija + 4 }]} />
      {k5 > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.045 * k5} color="#ffffff" giro={5}>
          5 AÑOS
        </TextoEscena>
      )}
    </>
  );
};

// 6. El camino: «…en el vagón del correo.» Pasa el tren con la niña asomada.
const Vagon: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.35 + t * 0.1 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const t = suave(f, 0, dur + 10, lineal);
  const tren = pro(interpolate(t, [0, 1], [0.15, 1.15]), 0.78, 0.65);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Tren id="v6t" x={tren.x} y={tren.y} escala={escalaDe(tren, 0.15, 260)} luz={LUZ_DIA} />
    </>
  );
};

// 7. El pueblo: «Era más barato que el billete de tren.»
const Barato: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.55, zoom: 1.45 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const billete = pro(0.5, 0.42, 0.4);
  const sello = pro(0.5, 0.6, 0.5);
  const kb = rebote(f, E("billete") - 4, 8);
  const tacha = suave(f, E("tren") + 2, E("tren") + 10, lineal);
  const ks = rebote(f, 0, 8);
  return (
    <>
      <Fondo nombre="pueblo" encuadre={encuadre} />
      <Capa>
        <g transform={`translate(${sello.x} ${sello.y}) scale(${escalaDe(sello, 0.1, 100) * ks})`}>
          <Sello />
        </g>
        {kb > 0 && (
          <g transform={`translate(${billete.x} ${billete.y}) scale(${escalaDe(billete, 0.08, 140) * kb}) rotate(-6)`}>
            <Billete tachado={tacha} />
          </g>
        )}
      </Capa>
      <Copos n={30} velocidad={-0.1} color="#fff1b0" tam={2} />
    </>
  );
};

// 8. Correos: «Hasta que Correos lo prohibió.» ¡Sello de PROHIBIDO!
const Prohibido: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.46, zoom: 1.2 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const golpe = E("prohibió") + 3;
  const cae = suave(f, golpe - 6, golpe, Easing.in(Easing.quad));
  const centro = pro(0.5, 0.42, 0.4);
  const cartel = pro(0.42, 0.255, 0.3);
  const empleado = pro(0.5, 1.0, 0.95);
  const temblor = f >= golpe && f - golpe < 8 ? Math.sin(f * 2.3) * 10 * (1 - (f - golpe) / 8) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${temblor}px)` }}>
      <Fondo nombre="tienda" encuadre={encuadre} bloom={0.6} />
      <TextoEscena x={cartel.x} y={cartel.y} tam={cartel.px * 0.05} color="#5a3a22">
        CORREOS
      </TextoEscena>
      <Muneco id="x8e" x={empleado.x} y={empleado.y} escala={escalaMuneco(empleado, 0.42)} personaje={CARTERO} luz={LUZ_INTERIOR} pose={{ cara: "enfadado", manoA: { x: -110, y: -330 }, manoB: { x: 110, y: -330 }, salto: f >= golpe ? Math.max(0, 1 - (f - golpe) / 6) : 0, parpadeo: 7 }} />
      {cae > 0 && (
        <div
          style={{
            position: "absolute",
            left: centro.x,
            top: centro.y,
            transform: `translate(-50%, -50%) rotate(-12deg) scale(${interpolate(cae, [0, 1], [3, 1])})`,
            opacity: cae,
            fontFamily: "Montserrat",
            fontWeight: 900,
            fontSize: centro.px * 0.038,
            color: "#d23a32",
            border: `${centro.px * 0.008}px solid #d23a32`,
            borderRadius: centro.px * 0.01,
            padding: `${centro.px * 0.004}px ${centro.px * 0.015}px`,
            background: "rgba(255,245,230,0.85)",
            whiteSpace: "nowrap",
          }}
        >
          PROHIBIDO
        </div>
      )}
      <Impacto x={centro.x} y={centro.y} t={(f - golpe) / 9} tam={centro.px * 0.12} color="#ffd36a" />
    </div>
  );
};

export const IDEA_7: IdeaDef = {
  id: "7",
  fondos: ["fachada", "tienda", "camino", "pueblo"],
  musica: "mischief-maker.mp3",
  planos: [
    { C: Casa, empieza: null, entrada: "nada" },
    { C: Sellos, empieza: "Literalmente", entrada: "barrido" },
    { C: Cartero, empieza: "y el cartero", entrada: "barrido" },
    { C: PorQue, empieza: "Por qué", entrada: "barrido" },
    { C: Otra, empieza: "Y no fueron", entrada: "barrido" },
    { C: Vagon, empieza: "en el vagón", entrada: "barrido" },
    { C: Barato, empieza: "Era más barato", entrada: "fundido" },
    { C: Prohibido, empieza: "Hasta que", entrada: "barrido" },
  ],
  sonidos: [
    { archivo: "pop.wav", en: "correo" },
    { archivo: "tok.wav", en: "pegaron", vol: 0.7 },
    { archivo: "tok.wav", en: "pegaron", retraso: 0.17, vol: 0.7 },
    { archivo: "tok.wav", en: "pegaron", retraso: 0.33, vol: 0.7 },
    { archivo: "monedas.wav", en: "quince" },
    { archivo: "paso_1.wav", en: "cartero", vol: 0.7 },
    { archivo: "paso_2.wav", en: "llevó", vol: 0.7 },
    { archivo: "pop.wav", en: "abuela" },
    { archivo: "pop.wav", en: "paquetes", vol: 0.6 },
    { archivo: "monedas.wav", en: "baratísimo" },
    { archivo: "ding.wav", en: "siguiente", vol: 0.6 },
    { archivo: "pop.wav", en: "cinco" },
    { archivo: "silbato.wav", en: "vagón" },
    { archivo: "monedas.wav", en: "barato" },
    { archivo: "whoosh2.wav", en: "tren" },
    { archivo: "golpe.wav", en: "prohibió", retraso: 0.1 },
  ],
};
