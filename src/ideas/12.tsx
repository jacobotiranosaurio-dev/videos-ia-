// IDEA 12 · La chica que cayó en la selva (Juliane Koepcke, vuelo LANSA 508, Perú, 24-12-1971). Idea propia en el estilo de la plantilla.
// Fondos: camino y despacho (idea 3). La selva se dibuja encima del camino (árboles, palmeras, hojas, lianas y el río).
// Guion: Mis guiones/12 - La chica que cayó en la selva.txt
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LINEA, LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";

// ---------------------------------------------------------------- personajes
const JULIANE: Personaje = { ropa: "#f2d24a", ropaOscura: "#d9b42e", vestido: "#e8c23a", pelo: "#d9b45a", moño: true, fijo: true };
const PADRE: Personaje = { ropa: "#8a7a52", ropaOscura: "#6b5e3e", botones: "#4a3e28", sombrero: "gorra", colorSombrero: "#c9b88a", pelo: "#6a4026", bigote: "#6a4026", fijo: true };

const lineal = (x: number) => x;
const rebote = (f: number, a: number, dur = 8) => Easing.out(Easing.back(2))(suave(f, a, a + dur, lineal));
const escalaDe = (p: { px: number }, alto: number, unidades: number) => (p.px * alto) / unidades;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    {children}
  </svg>
);

// ---------------------------------------------------------------- la selva (dibujada encima del camino)
const VERDES = ["#2f6b2a", "#3d7d30", "#28592a", "#4a8a36"];

/** Copa de árbol: varias bolas verdes; base en (0,0), 100 de alto. */
const Copa: React.FC<{ c: number }> = ({ c }) => (
  <g strokeLinejoin="round">
    <rect x={-6} y={-40} width={12} height={40} fill="#5a3a22" stroke={TINTA} strokeWidth={3} />
    {[
      [-30, -55, 30],
      [30, -55, 30],
      [0, -75, 34],
      [-14, -45, 26],
      [16, -42, 26],
    ].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={VERDES[(c + i) % 4]} stroke={TINTA} strokeWidth={3} />
    ))}
  </g>
);

/** Palmera: base en (0,0), 100 de alto. */
const Palmera: React.FC<{ giro: number }> = ({ giro }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M 0 0 Q 8 -50 -4 -92" stroke="#6b4a2a" strokeWidth={9} fill="none" />
    <path d="M 0 0 Q 8 -50 -4 -92" stroke={TINTA} strokeWidth={2} fill="none" strokeDasharray="4 8" />
    <g transform={`translate(-4 -92) rotate(${giro})`}>
      {[-150, -110, -70, -30, 10, 200].map((a, i) => (
        <path key={i} transform={`rotate(${a})`} d="M 0 0 Q 22 -10 44 4 Q 22 2 0 0 Z" fill={VERDES[i % 4]} stroke={TINTA} strokeWidth={2.5} />
      ))}
    </g>
  </g>
);

/** Hoja grande del primer término; base en (0,0), 100 de largo hacia arriba. */
const Hoja: React.FC<{ c: number }> = ({ c }) => (
  <g strokeLinejoin="round">
    <path d="M 0 0 Q -42 -50 0 -100 Q 42 -50 0 0 Z" fill={VERDES[c % 4]} stroke={TINTA} strokeWidth={3} />
    <path d="M 0 -4 L 0 -92" stroke="#1e3e1a" strokeWidth={2.5} />
    {[-25, -45, -65].map((y) => (
      <g key={y}>
        <path d={`M 0 ${y} L -18 ${y - 12}`} stroke="#1e3e1a" strokeWidth={2} />
        <path d={`M 0 ${y} L 18 ${y - 12}`} stroke="#1e3e1a" strokeWidth={2} />
      </g>
    ))}
  </g>
);

/** Toda la selva, anclada al fondo para que se mueva con la cámara. rio: dibuja el río por el camino. */
const Selva: React.FC<{ pro: Proyeccion; f: number; rio?: boolean; cerca?: boolean }> = ({ pro, f, rio, cerca = true }) => {
  const P = (u: number, v: number, d: number) => pro(u, v, d);
  const arboles: React.ReactNode[] = [];
  for (let fila = 0; fila < 2; fila++)
    for (let i = 0; i < 14; i++) {
      const u = -0.12 + i * 0.1 + fila * 0.05;
      const q = P(u, 0.47 - fila * 0.035 + (i % 3) * 0.01, 0.08 + fila * 0.02);
      const k = escalaDe(q, 0.15 + (i % 2) * 0.03, 100);
      arboles.push(
        <g key={`a${fila}${i}`} transform={`translate(${q.x} ${q.y}) scale(${k})`}>
          <Copa c={i + fila} />
        </g>,
      );
    }
  const laterales: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const izq = i % 2 === 0;
    const j = Math.floor(i / 2);
    const u = izq ? -0.05 + (j % 3) * 0.1 : 1.05 - (j % 3) * 0.1;
    const v = 0.52 + j * 0.06;
    const q = P(u, v, 0.3 + j * 0.07);
    const k = escalaDe(q, 0.14 + (j % 3) * 0.03, 100);
    const ang = (izq ? 20 : -20) + Math.sin(f * 0.05 + i) * 4 + (j % 3) * (izq ? 12 : -12);
    laterales.push(
      <g key={`h${i}`} transform={`translate(${q.x} ${q.y}) rotate(${ang}) scale(${k})`}>
        <Hoja c={i} />
      </g>,
    );
  }
  const palmeras = [
    [0.1, 0.55, 0.25, 0.18],
    [0.9, 0.56, 0.25, 0.19],
    [0.3, 0.5, 0.15, 0.13],
    [0.72, 0.5, 0.15, 0.14],
  ].map(([u, v, d, a], i) => {
    const q = P(u, v, d);
    return (
      <g key={`p${i}`} transform={`translate(${q.x} ${q.y}) scale(${escalaDe(q, a, 100)})`}>
        <Palmera giro={Math.sin(f * 0.04 + i) * 5} />
      </g>
    );
  });
  const lianas = [0.08, 0.3, 0.68, 0.93].map((u, i) => {
    const a = P(u, 0.0, 0.2);
    const b = P(u + 0.02, 0.28 + (i % 2) * 0.06, 0.2);
    const sw = Math.sin(f * 0.05 + i * 2) * 14;
    return (
      <g key={`l${i}`}>
        <path d={`M ${a.x} ${a.y - 200} Q ${(a.x + b.x) / 2 + 40 + sw} ${(a.y + b.y) / 2} ${b.x + sw} ${b.y}`} stroke="#3d5a22" strokeWidth={9} fill="none" strokeLinecap="round" />
        <circle cx={b.x + sw} cy={b.y} r={14} fill="#4a8a36" stroke={TINTA} strokeWidth={3} />
      </g>
    );
  });
  let agua: React.ReactNode = null;
  if (rio) {
    const izq = [
      [0.49, 0.47],
      [0.46, 0.58],
      [0.38, 0.75],
      [0.22, 1.02],
    ];
    const der = [
      [0.51, 0.47],
      [0.56, 0.58],
      [0.66, 0.75],
      [0.86, 1.02],
    ];
    const pts = [...izq, ...der.reverse()].map(([u, v]) => P(u, v, 0.2 + (v - 0.47) * 1.2));
    const d = "M " + pts.map((p) => `${p.x} ${p.y}`).join(" L ") + " Z";
    const ondas = [0.6, 0.7, 0.8, 0.9].map((v, i) => {
      const c = P(0.5 + Math.sin(f * 0.06 + i) * 0.03, v + ((f * 0.002) % 0.1), 0.2 + (v - 0.47) * 1.2);
      return <path key={i} d={`M ${c.x - c.px * 0.03} ${c.y} q ${c.px * 0.015} ${-c.px * 0.006} ${c.px * 0.03} 0`} stroke="rgba(255,255,255,0.7)" strokeWidth={4} fill="none" strokeLinecap="round" />;
    });
    agua = (
      <g>
        <path d={d} fill="#3f8fc4" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
        {ondas}
      </g>
    );
  }
  return (
    <Svg>
      {arboles}
      {palmeras}
      {agua}
      {cerca && laterales}
      {lianas}
    </Svg>
  );
};

/** Avión de hélices visto de lado, morro a la derecha; centro en (0,0), 600 de largo. parte: 0 entero, >0 partido. */
const Avion: React.FC<{ parte: number }> = ({ parte }) => {
  const sep = parte * 70;
  const giro = parte * 25;
  const cola = (
    <g>
      <path d="M -300 -20 L -340 -120 L -290 -120 L -230 -30 Z" fill="#e9eef2" stroke={TINTA} strokeWidth={LINEA} strokeLinejoin="round" />
      <path d="M -300 -20 Q -300 -50 -260 -50 L 0 -50 L 0 50 L -230 50 Q -300 40 -300 -20 Z" fill="#f4f6f8" stroke={TINTA} strokeWidth={LINEA} strokeLinejoin="round" />
      <rect x={-290} y={-10} width={290} height={16} fill="#c23b32" />
      {[-200, -150, -100, -50].map((x) => (
        <circle key={x} cx={x} cy={-22} r={11} fill="#8fc4f0" stroke={TINTA} strokeWidth={3} />
      ))}
    </g>
  );
  const morro = (
    <g>
      <path d="M 0 -50 L 220 -50 Q 300 -45 310 0 Q 300 45 220 50 L 0 50 Z" fill="#f4f6f8" stroke={TINTA} strokeWidth={LINEA} strokeLinejoin="round" />
      <rect x={0} y={-10} width={300} height={16} fill="#c23b32" />
      {[30, 80, 130, 180].map((x) => (
        <circle key={x} cx={x} cy={-22} r={11} fill="#8fc4f0" stroke={TINTA} strokeWidth={3} />
      ))}
      <path d="M 240 -40 Q 285 -38 295 -12 L 240 -12 Z" fill="#8fc4f0" stroke={TINTA} strokeWidth={3} />
      <path d="M 40 10 L 160 10 L 120 110 L 70 110 Z" fill="#dde3e8" stroke={TINTA} strokeWidth={LINEA} strokeLinejoin="round" />
    </g>
  );
  return (
    <g>
      <g transform={`translate(${-sep} ${sep * 0.6}) rotate(${-giro})`}>{cola}</g>
      <g transform={`translate(${sep} ${sep * 0.4}) rotate(${giro})`}>{morro}</g>
    </g>
  );
};

/** Asiento de avión (respaldo); los pies del muñeco en (0,0) del asiento. */
const Asiento: React.FC = () => (
  <g strokeLinejoin="round">
    <rect x={-120} y={-470} width={240} height={330} rx={30} fill="#2f5a9a" stroke={TINTA} strokeWidth={LINEA} />
    <rect x={-90} y={-450} width={180} height={60} rx={14} fill="#e8eef4" stroke={TINTA} strokeWidth={4} />
    <rect x={-140} y={-170} width={280} height={60} rx={20} fill="#244a80" stroke={TINTA} strokeWidth={LINEA} />
  </g>
);
const Cinturon: React.FC = () => (
  <g>
    <rect x={-125} y={-200} width={250} height={22} rx={6} fill="#4a4a58" stroke={TINTA} strokeWidth={4} />
    <rect x={-22} y={-204} width={44} height={30} rx={5} fill="#c9ccd4" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Caimán asomando del agua, mirando a la izquierda; centro en (0,0), 300 de largo. abre: 0..1 mandíbula. */
const Caiman: React.FC<{ abre: number }> = ({ abre }) => (
  <g strokeLinejoin="round">
    <path d="M -10 0 Q 60 -40 150 -10 Q 160 10 150 20 Q 60 30 -10 20 Z" fill="#5a7a3a" stroke={TINTA} strokeWidth={LINEA} />
    <g transform={`rotate(${-abre * 28} -10 4)`}>
      <path d="M -10 4 L -150 -6 Q -160 4 -150 12 L -10 14 Z" fill="#6b8a44" stroke={TINTA} strokeWidth={LINEA} />
      {[-130, -100, -70, -40].map((x) => (
        <path key={x} d={`M ${x} 12 l 6 10 l 6 -10 Z`} fill="#ffffff" stroke={TINTA} strokeWidth={2} />
      ))}
    </g>
    <path d="M -10 14 L -140 18 Q -150 26 -138 30 L -10 26 Z" fill="#6b8a44" stroke={TINTA} strokeWidth={LINEA} />
    <circle cx={10} cy={-16} r={14} fill="#f2d24a" stroke={TINTA} strokeWidth={4} />
    <ellipse cx={12} cy={-16} rx={4} ry={10} fill={TINTA} />
    {[50, 80, 110].map((x) => (
      <path key={x} d={`M ${x} -24 l 8 -12 l 8 12`} fill="#4a6a30" stroke={TINTA} strokeWidth={3} />
    ))}
  </g>
);

/** Cabaña de madera; base en (0,0), 300 de alto. */
const Cabana: React.FC = () => (
  <g strokeLinejoin="round">
    <rect x={-150} y={-170} width={300} height={170} fill="#9a6a3a" stroke={TINTA} strokeWidth={LINEA} />
    {[-130, -90, -50, -10, 30, 70, 110].map((x) => (
      <path key={x} d={`M ${x} -170 L ${x} 0`} stroke="#6b4a2a" strokeWidth={4} />
    ))}
    <path d="M -190 -160 L 0 -300 L 190 -160 Z" fill="#c9a24a" stroke={TINTA} strokeWidth={LINEA} />
    {[-120, -60, 0, 60, 120].map((x) => (
      <path key={x} d={`M ${x * 0.9} -170 L ${x * 0.35} -250`} stroke="#9a7a2a" strokeWidth={4} />
    ))}
    <rect x={-35} y={-110} width={70} height={110} fill="#3a2a1e" stroke={TINTA} strokeWidth={5} />
  </g>
);

// ---------------------------------------------------------------- planos
// 1. El cielo: «En la Nochebuena de 1971, un rayo partió en el aire el avión de Juliane, una chica de diecisiete años, sobre la selva de Perú.»
const Rayo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.34, zoom: 1.5 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const titulo = pro(0.5, 0.14, 0.02);
  const rayo = E("rayo");
  const parte = suave(f, E("partió"), E("partió") + 14, Easing.out(Easing.cubic));
  const vuelo = suave(f, 0, dur, lineal);
  const av = pro(interpolate(vuelo, [0, 1], [0.3, 0.52]), 0.22 + parte * 0.05, 0.02);
  const kAv = escalaDe(av, 0.03, 100);
  const destello = f >= rayo && f < rayo + 8 ? 1 - (f - rayo) / 8 : 0;
  const k17 = rebote(f, E("diecisiete") - 2, 10);
  const r17 = pro(0.5, 0.2, 0.02);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Selva pro={pro} f={f} cerca={false} />
      <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.03} color="#ffd98a">
        24·12·1971 · PERÚ
      </TextoEscena>
      {k17 > 0 && (
        <TextoEscena x={r17.x} y={r17.y} tam={r17.px * 0.02 * k17} color="#ffffff" giro={-4}>
          JULIANE · 17 AÑOS
        </TextoEscena>
      )}
      <Svg>
        <g transform={`translate(${av.x} ${av.y}) scale(${kAv}) rotate(${parte * 12})`}>
          <Avion parte={parte} />
        </g>
        {destello > 0 && (
          <path
            d={`M ${av.x + 40} ${av.y - 1400} L ${av.x - 30} ${av.y - 700} L ${av.x + 50} ${av.y - 650} L ${av.x - 20} ${av.y}`}
            stroke="#fff27a"
            strokeWidth={28 * destello + 6}
            fill="none"
            strokeLinejoin="miter"
          />
        )}
      </Svg>
      <Impacto x={av.x} y={av.y} t={(f - E("partió")) / 10} tam={av.px * 0.12} color="#ffd36a" />
      {destello > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: destello * 0.7 }} />}
    </>
  );
};

// 2. La caída: «Cayó desde tres kilómetros de altura, atada a su asiento…»
const Caida: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.36, zoom: 1.6 - t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.9);
  const rotulo = pro(0.5, 0.3, 0.02);
  const k3 = rebote(f, E("tres") - 2, 10);
  const t = suave(f, 0, dur, lineal);
  const c = pro(0.5 + Math.sin(f * 0.15) * 0.06, interpolate(t, [0, 1], [0.1, 0.4]), 0.05);
  const esc = escalaMuneco(c, 0.16);
  const giro = Math.sin(f * 0.2) * 25;
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Selva pro={pro} f={f} cerca={false} />
      <LineasVelocidad cx={c.x} cy={c.y - esc * 250} t={f / 12} />
      <Svg>
        <g transform={`translate(${c.x} ${c.y}) rotate(${giro}) scale(${esc})`}>
          <Asiento />
        </g>
      </Svg>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `rotate(${giro}deg)`, transformOrigin: `${c.x}px ${c.y}px` }}>
        <Muneco id="j2" x={c.x} y={c.y} escala={esc} personaje={JULIANE} luz={LUZ_DIA} pose={{ cara: "susto", manoA: { x: -150, y: -420 }, manoB: { x: 150, y: -420 }, parpadeo: 0 }} />
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
          <g transform={`translate(${c.x} ${c.y}) scale(${esc})`}>
            <Cinturon />
          </g>
        </svg>
      </div>
      {k3 > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.04 * k3} color="#ffd36a" giro={-5}>
          3 KM
        </TextoEscena>
      )}
    </>
  );
};

// 3. En el suelo: «…y sobrevivió, con una clavícula rota.»
const Viva: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.66, zoom: 1.5 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const pies = pro(0.5, 0.86, 0.75);
  const esc = escalaMuneco(pies, 0.24);
  const cae = suave(f, 0, 6, Easing.in(Easing.quad));
  const y = pies.y - (1 - cae) * esc * 1400;
  const rotulo = pro(0.5, 0.56, 0.4);
  const kv = rebote(f, E("sobrevivió") - 2, 10);
  const kc = rebote(f, E("clavícula") - 2, 10);
  const hombro = { x: pies.x + esc * 95, y: pies.y - esc * 228 };
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Selva pro={pro} f={f} />
      <Svg>
        <g transform={`translate(${pies.x} ${y}) scale(${esc})`}>
          <Asiento />
        </g>
      </Svg>
      <Muneco id="j3" x={pies.x} y={y} escala={esc} personaje={JULIANE} luz={LUZ_DIA} pose={{ cara: f >= E("sobrevivió") + 6 ? "feliz" : "susto", mira: 1, salto: Math.max(0, 1 - (f - 6) / 10), manoA: kv > 0 ? { x: -150, y: -400 } : null, gota: kc * 0.8, parpadeo: 5 }} />
      <Svg>
        <g transform={`translate(${pies.x} ${y}) scale(${esc})`}>
          <Cinturon />
        </g>
      </Svg>
      <Impacto x={pies.x} y={pies.y} t={(f - 6) / 10} tam={pies.px * 0.15} color="#fff4c8" />
      {kv > 0 && kc <= 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.05 * kv} color="#ffd36a" giro={-5}>
          ¡VIVA!
        </TextoEscena>
      )}
      {kc > 0 && (
        <>
          <Svg>
            <circle cx={hombro.x} cy={hombro.y} r={esc * 40 * kc} fill="none" stroke="#ff5a4a" strokeWidth={8} />
          </Svg>
          <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.03 * kc} color="#ff8a7a" giro={4}>
            CLAVÍCULA ROTA
          </TextoEscena>
        </>
      )}
    </>
  );
};

// 4. El recuerdo del padre: «Recordó lo que le enseñó su padre: sigue el agua.»
const Padre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.58, zoom: 1.3 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const rotulo = pro(0.5, 0.42, 0.3);
  const ks = rebote(f, E("sigue") - 2, 10);
  const padre = pro(0.4, 0.92, 0.8);
  const hija = pro(0.64, 0.92, 0.8);
  const lamp = pro(0.12, 0.2, 0.3);
  return (
    <>
      <Fondo nombre="despacho" encuadre={encuadre} bloom={0.65} />
      <Halo x={lamp.x} y={lamp.y} r={lamp.px * 0.08} semilla={1} />
      <Muneco id="j4p" x={padre.x} y={padre.y} escala={escalaMuneco(padre, 0.24)} personaje={PADRE} luz={LUZ_INTERIOR} pose={{ cara: ks > 0 ? "chulo" : "normal", mira: 1, manoB: ks > 0 ? { x: 140, y: -400 } : null, parpadeo: 6 }} />
      <Muneco id="j4h" x={hija.x} y={hija.y} escala={escalaMuneco(hija, 0.19)} personaje={JULIANE} luz={LUZ_INTERIOR} voltear pose={{ cara: "feliz", mira: 1, parpadeo: 9 }} />
      {ks > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.025 * ks} color="#8fd0ff" giro={-4}>
          «SIGUE EL AGUA»
        </TextoEscena>
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(40,25,10,0.55) 100%)" }} />
    </>
  );
};

// 5. El río: «Caminó once días sola por la selva, entre insectos y caimanes,»
const Rio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.66, zoom: 1.4 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const anda = suave(f, 0, dur, lineal);
  const pies = pro(interpolate(anda, [0, 1], [0.36, 0.42]), interpolate(anda, [0, 1], [0.8, 0.86]), 0.72);
  const esc = escalaMuneco(pies, 0.24);
  const ini = E("Caminó");
  const fin = E("caimanes");
  const dia = Math.max(1, Math.round(interpolate(f, [ini, fin], [1, 11], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const rotulo = pro(0.5, 0.56, 0.4);
  const ins = E("insectos") - 2;
  const cai = E("caimanes") - 2;
  const kc = rebote(f, cai, 10);
  const caiman = pro(0.5, 0.88, 0.75);
  const susto = f >= cai + 4;
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Selva pro={pro} f={f} rio />
      <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.042} color="#ffd36a" giro={-3}>
        DÍA {dia}
      </TextoEscena>
      <Muneco id="j5" x={pies.x} y={pies.y} escala={esc} personaje={JULIANE} luz={LUZ_DIA} pose={{ cara: susto ? "susto" : "triste", mira: susto ? 1 : 0, andar: susto ? undefined : f * 0.35, gota: 0.6, salto: susto ? Math.max(0, 1 - (f - cai - 4) / 10) : 0, parpadeo: 8 }} />
      {f >= ins && (
        <Svg>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = f * 0.25 + i * 1.05;
            const x = pies.x + Math.cos(a) * esc * (140 + i * 12);
            const y = pies.y - esc * 380 + Math.sin(a * 1.3) * esc * 80;
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={esc * 9} fill={TINTA} />
                <ellipse cx={x - esc * 6} cy={y - esc * 10} rx={esc * 8} ry={esc * 4} fill="rgba(255,255,255,0.8)" />
              </g>
            );
          })}
        </Svg>
      )}
      {kc > 0 && (
        <Svg>
          <g transform={`translate(${caiman.x} ${caiman.y}) scale(${escalaDe(caiman, 0.085, 100) * kc})`}>
            <Caiman abre={Math.abs(Math.sin(f * 0.3))} />
          </g>
        </Svg>
      )}
    </>
  );
};

// 6. La cabaña: «…hasta encontrar una cabaña. De noventa y dos personas, fue la única superviviente.»
const Cabanya: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.64, zoom: 1.35 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const cab = E("cabaña") - 2;
  const kc = rebote(f, cab, 10);
  const casa = pro(0.64, 0.74, 0.5);
  const pies = pro(0.36, 0.86, 0.75);
  const esc = escalaMuneco(pies, 0.24);
  const k92 = rebote(f, E("noventa") - 2, 10);
  const ku = rebote(f, E("única") - 2, 10);
  const rotulo = pro(0.5, 0.5, 0.3);
  const r2 = pro(0.5, 0.55, 0.35);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Selva pro={pro} f={f} />
      {kc > 0 && (
        <Svg>
          <g transform={`translate(${casa.x} ${casa.y}) scale(${escalaDe(casa, 0.14, 300) * kc})`}>
            <Cabana />
          </g>
        </Svg>
      )}
      <Impacto x={casa.x} y={casa.y - casa.px * 0.07} t={(f - cab) / 10} tam={casa.px * 0.1} color="#fff4c8" />
      <Muneco id="j6" x={pies.x} y={pies.y} escala={esc} personaje={JULIANE} luz={LUZ_DIA} pose={{ cara: f >= cab ? "feliz" : "triste", mira: 1, manoA: f >= cab ? { x: -130, y: -400 } : null, manoB: f >= cab ? { x: 130, y: -400 } : null, salto: f >= cab ? Math.max(0, 1 - ((f - cab) % 24) / 8) * 0.5 : 0, parpadeo: 6 }} />
      {k92 > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.05 * k92} color="#ffd36a" giro={-4}>
          1 DE 92
        </TextoEscena>
      )}
      {ku > 0 && (
        <TextoEscena x={r2.x} y={r2.y} tam={r2.px * 0.019 * ku} color="#ffffff" giro={-4}>
          ÚNICA SUPERVIVIENTE
        </TextoEscena>
      )}
      {f >= E("única") && <Copos n={45} velocidad={-0.3} color="#ffe27a" tam={3} />}
    </>
  );
};

export const IDEA_12: IdeaDef = {
  id: "12",
  fondos: ["camino", "despacho"],
  musica: "marty-gots-a-plan.mp3",
  planos: [
    { C: Rayo, empieza: null, entrada: "nada" },
    { C: Caida, empieza: "Cayó", entrada: "barrido" },
    { C: Viva, empieza: "y sobrevivió", entrada: "barrido" },
    { C: Padre, empieza: "Recordó", entrada: "barrido" },
    { C: Rio, empieza: "Caminó", entrada: "barrido" },
    { C: Cabanya, empieza: "hasta", entrada: "barrido" },
  ],
  sonidos: [
    { archivo: "impacto.wav", en: "rayo" },
    { archivo: "golpe.wav", en: "partió", vol: 0.7 },
    { archivo: "pop.wav", en: "diecisiete", vol: 0.7 },
    { archivo: "whoosh.wav", en: "Cayó" },
    { archivo: "whoosh2.wav", en: "altura", vol: 0.6 },
    { archivo: "golpe.wav", en: "sobrevivió" },
    { archivo: "pop.wav", en: "clavícula", vol: 0.7 },
    { archivo: "ding.wav", en: "sigue", vol: 0.8 },
    { archivo: "chapuzon.wav", en: "agua", vol: 0.6 },
    { archivo: "tictac.wav", en: "once", vol: 0.6, corta: 40 },
    { archivo: "pop.wav", en: "insectos", vol: 0.7 },
    { archivo: "impacto.wav", en: "caimanes", vol: 0.8 },
    { archivo: "ding.wav", en: "cabaña", vol: 0.8 },
    { archivo: "aplausos.wav", en: "única", vol: 0.6 },
  ],
};
