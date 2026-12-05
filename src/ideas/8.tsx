// IDEA 8 · El pollo sin cabeza (Mike, Fruita, Colorado, 1945). Idea propia en el estilo de la plantilla.
// Fondos: camino y despacho (idea 3), comedor (idea 4), pueblo (idea 3).
// Guion: Mis guiones/8 - El pollo sin cabeza.txt
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { FiltroLuz, LINEA, LUZ_DIA, LUZ_INTERIOR, Luz, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";

// ---------------------------------------------------------------- personajes
const GRANJERO: Personaje = { ropa: "#e8dcc0", delantal: "#5a7a3a", sombrero: "gorra", colorSombrero: "#a0523a", bigote: "#5a3a22", pelo: "#5a3a22" };
const PUBLICO: Personaje[] = [
  { ropa: "#6b2f3a", ropaOscura: "#4e2029", sombrero: "bombin", colorSombrero: "#2f2f38", bigote: "#3b2a1e" },
  { ropa: "#5b4a8a", ropaOscura: "#433768", vestido: "#433768", pelo: "#8a5a2a", moño: true },
  { ropa: "#2f6b6b", ropaOscura: "#1f5050", sombrero: "gorra", colorSombrero: "#4a4a58", alto: 0.78 },
];

const lineal = (x: number) => x;
const rebote = (f: number, a: number, dur = 8) => Easing.out(Easing.back(2))(suave(f, a, a + dur, lineal));
const escalaDe = (p: { px: number }, alto: number, unidades: number) => (p.px * alto) / unidades;

const Capa: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
    {children}
  </svg>
);

// ---------------------------------------------------------------- el pollo (de lado, mirando a la derecha; pies en 0,0; ~270 de alto con cabeza)
/** La cabeza del pollo, centrada en (0,0). */
const CabezaPollo: React.FC = () => (
  <g strokeLinejoin="round">
    {[-14, 4, 22].map((dx, i) => (
      <circle key={i} cx={dx - 4} cy={-34 - (i === 1 ? 6 : 0)} r={12} fill="#d23a32" stroke={TINTA} strokeWidth={5} />
    ))}
    <circle cx={0} cy={0} r={34} fill="#fbf6ec" stroke={TINTA} strokeWidth={LINEA} />
    <path d="M 28 -8 L 58 2 L 28 12 Z" fill="#f2b43a" stroke={TINTA} strokeWidth={5} />
    <path d="M 18 14 q 6 22 -8 24 q -6 -10 0 -22 Z" fill="#d23a32" stroke={TINTA} strokeWidth={4} />
    <circle cx={10} cy={-8} r={6} fill={TINTA} />
    <circle cx={12} cy={-10} r={2} fill="#fff" />
  </g>
);

const Pollo: React.FC<{ x: number; y: number; escala: number; cabeza?: boolean; anda?: number; salto?: number; luz: Luz; id: string; voltear?: boolean }> = ({ x, y, escala, cabeza = false, anda, salto = 0, luz, id, voltear }) => {
  const f = useCurrentFrame();
  const paso = anda ?? 0;
  const pata = (bx: number, fase: number) => {
    const s = anda !== undefined ? Math.sin(paso + fase) * 18 : 0;
    const sube = anda !== undefined ? Math.max(0, Math.cos(paso + fase)) * 10 : 0;
    return (
      <g key={bx}>
        <path d={`M ${bx} -60 L ${bx + s} ${-sube}`} stroke={TINTA} strokeWidth={12} strokeLinecap="round" />
        <path d={`M ${bx} -60 L ${bx + s} ${-sube}`} stroke="#f2b43a" strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${bx + s - 16} ${-sube} L ${bx + s + 20} ${-sube} M ${bx + s} ${-sube} L ${bx + s + 14} ${-sube - 10}`} stroke="#f2b43a" strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  };
  const aleteo = cabeza ? Math.sin(f * 0.12) * 4 : Math.sin(f * 0.9) * 22;
  const bote = (anda !== undefined ? -Math.abs(Math.sin(paso)) * 12 : Math.sin(f * 0.15) * 2) - salto * 60;
  return (
    <Capa>
      <defs>
        <FiltroLuz id={id} luz={luz} />
      </defs>
      <g transform={`translate(${x} ${y}) scale(${(voltear ? -1 : 1) * escala} ${escala})`} strokeLinejoin="round">
        <ellipse cx={0} cy={4} rx={95} ry={14} fill="rgba(20,10,0,0.3)" />
        <g filter={`url(#${id})`} transform={`translate(0 ${bote})`}>
          {pata(-22, 0)}
          {pata(22, Math.PI)}
          {[-30, -5, 20].map((g, i) => (
            <ellipse key={i} cx={-82} cy={-150} rx={18} ry={44} transform={`rotate(${g - 30} -70 -120)`} fill={i === 1 ? "#f6efdc" : "#ece4cf"} stroke={TINTA} strokeWidth={5} />
          ))}
          <ellipse cx={0} cy={-115} rx={85} ry={64} fill="#fbf6ec" stroke={TINTA} strokeWidth={LINEA} />
          <path d="M 40 -160 C 52 -190, 58 -212, 64 -228 L 100 -222 C 96 -196, 86 -170, 76 -140 Z" fill="#fbf6ec" stroke={TINTA} strokeWidth={LINEA} />
          <ellipse cx={-6} cy={-112} rx={48} ry={30} fill="#ece4cf" stroke={TINTA} strokeWidth={5} transform={`rotate(${-10 - aleteo} 30 -125)`} />
          {cabeza ? (
            <g transform="translate(84 -240)">
              <CabezaPollo />
            </g>
          ) : (
            <ellipse cx={82} cy={-226} rx={20} ry={9} fill="#e0607a" stroke={TINTA} strokeWidth={5} transform="rotate(8 82 -226)" />
          )}
        </g>
      </g>
    </Capa>
  );
};

// ---------------------------------------------------------------- objetos
/** Hacha en la mano: el mango sale de la mano hacia arriba; la hoja queda en lo alto. */
const Hacha: React.FC<{ giro?: number }> = ({ giro = 0 }) => (
  <g transform={`rotate(${giro})`} strokeLinejoin="round">
    <line x1={0} y1={40} x2={0} y2={-170} stroke={TINTA} strokeWidth={18} strokeLinecap="round" />
    <line x1={0} y1={40} x2={0} y2={-170} stroke="#9a6a3c" strokeWidth={9} strokeLinecap="round" />
    <path d="M -6 -175 L 60 -200 C 80 -170, 80 -130, 60 -105 L -6 -130 Z" fill="#b8bcc6" stroke={TINTA} strokeWidth={LINEA} />
    <path d="M 58 -196 C 74 -168, 74 -134, 58 -108" stroke="#eef0f4" strokeWidth={6} fill="none" />
  </g>
);

/** Cuentagotas apuntando hacia abajo; la punta en (0,0); ~260 de alto. */
const Cuentagotas: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M -22 -150 C -26 -250, 26 -250, 22 -150 Z" fill="#d23a32" stroke={TINTA} strokeWidth={LINEA} />
    <path d="M -16 -150 L 16 -150 L 8 -10 L 0 0 L -8 -10 Z" fill="rgba(210,235,255,0.85)" stroke={TINTA} strokeWidth={6} />
    <path d="M -10 -100 L 10 -100 L 6 -14 L -6 -14 Z" fill="#f2efe6" />
  </g>
);

/** El esquema de la cabeza: lo que se llevó el hacha (punteado) y lo que quedó (el tronco del cerebro). */
const Esquema: React.FC<{ corte: number; brillo: number; ok: number }> = ({ corte, brillo, ok }) => {
  const f = useCurrentFrame();
  return (
    <g strokeLinejoin="round">
      <rect x={-300} y={-380} width={600} height={720} rx={24} fill="#f6efdc" stroke={TINTA} strokeWidth={LINEA} transform="rotate(-2)" />
      {/* la cabeza que ya no está */}
      <circle cx={0} cy={-150} r={130} fill="none" stroke="#9a9488" strokeWidth={8} strokeDasharray="22 16" />
      <path d="M 120 -170 L 210 -140 L 120 -110" fill="none" stroke="#9a9488" strokeWidth={8} strokeDasharray="22 16" />
      <ellipse cx={-10} cy={-180} rx={70} ry={50} fill="rgba(240,150,170,0.35)" stroke="#9a9488" strokeWidth={6} strokeDasharray="14 10" />
      {/* el cuello y lo que quedó */}
      <path d="M -70 330 L -60 0 C -50 -40, 50 -40, 60 0 L 70 330" fill="#fbf6ec" stroke={TINTA} strokeWidth={LINEA} />
      <ellipse cx={0} cy={-6} rx={60} ry={14} fill="#e0607a" stroke={TINTA} strokeWidth={5} />
      <rect x={-16} y={-14} width={32} height={180} rx={14} fill={brillo > 0 ? "#7ddc6a" : "#f0a0b0"} stroke={TINTA} strokeWidth={5} />
      {brillo > 0 && <rect x={-36} y={-30} width={72} height={214} rx={30} fill="none" stroke="#7ddc6a" strokeWidth={8} opacity={0.5 + 0.4 * Math.sin(f * 0.5)} />}
      {/* el tajo del hacha */}
      {corte > 0 && <line x1={-240} y1={-20} x2={-240 + 480 * corte} y2={-20 + 10 * corte} stroke="#d23a32" strokeWidth={14} strokeLinecap="round" />}
      {ok > 0 && (
        <g transform={`translate(150 120) scale(${ok})`}>
          <circle r={56} fill="#7ddc6a" stroke={TINTA} strokeWidth={LINEA} />
          <path d="M -24 0 L -6 20 L 28 -20" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

/** Cartel de feria en dos postes; base en (0,0); ~520 de alto. */
const CartelFeria: React.FC = () => (
  <g strokeLinejoin="round">
    {[-260, 260].map((x) => (
      <g key={x}>
        <line x1={x} y1={0} x2={x} y2={-520} stroke={TINTA} strokeWidth={22} />
        <line x1={x} y1={0} x2={x} y2={-520} stroke="#9a6a3c" strokeWidth={12} />
      </g>
    ))}
    <rect x={-300} y={-520} width={600} height={240} rx={18} fill="#d23a32" stroke={TINTA} strokeWidth={LINEA} />
    <rect x={-280} y={-500} width={560} height={200} rx={12} fill="none" stroke="#f2c94c" strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />
    <text x={0} y={-430} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={58} fill="#fff4c8" stroke={TINTA} strokeWidth={4} paintOrder="stroke">
      ¡EL POLLO
    </text>
    <text x={0} y={-355} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={58} fill="#fff4c8" stroke={TINTA} strokeWidth={4} paintOrder="stroke">
      SIN CABEZA!
    </text>
  </g>
);

// ---------------------------------------------------------------- planos
// 1. La granja: «En 1945, en Colorado, un granjero le cortó la cabeza a un pollo para cenar…»
const Corte: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.64, zoom: 1.3 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const titulo = pro(0.5, 0.33, 0);
  const sub = pro(0.5, 0.39, 0);
  const granjero = pro(0.32, 0.86, 0.75);
  const pollo = pro(0.62, 0.86, 0.74);
  const corta = E("cortó") + 2;
  const tajo = suave(f, corta - 4, corta, Easing.in(Easing.quad));
  const escP = escalaDe(pollo, 0.15, 270);
  const vuela = (f - corta) / 22;
  const cabeza = vuela > 0 && vuela < 1 ? { x: pollo.x + escP * (84 + 260 * vuela), y: pollo.y + escP * (-240 - 360 * Math.sin(vuela * Math.PI) + 200 * vuela) } : null;
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.07} color="#ffd98a">
        1945
      </TextoEscena>
      <TextoEscena x={sub.x} y={sub.y} tam={sub.px * 0.03 * rebote(f, E("Colorado") - 2)} color="#ffffff">
        COLORADO
      </TextoEscena>
      <Pollo id="r1p" x={pollo.x} y={pollo.y} escala={escP} cabeza={f < corta} luz={LUZ_DIA} voltear />
      {cabeza && (
        <Capa>
          <g transform={`translate(${cabeza.x} ${cabeza.y}) scale(${escP}) rotate(${vuela * 540})`}>
            <CabezaPollo />
          </g>
        </Capa>
      )}
      <Impacto x={pollo.x - escP * 80} y={pollo.y - escP * 220} t={(f - corta) / 9} tam={escP * 200} />
      <Muneco
        id="r1g"
        x={granjero.x}
        y={granjero.y}
        escala={escalaMuneco(granjero, 0.3)}
        personaje={GRANJERO}
        luz={LUZ_DIA}
        pose={{ cara: f < corta ? "chulo" : "feliz", mira: 1, manoB: { x: interpolate(tajo, [0, 1], [70, 170]), y: interpolate(tajo, [0, 1], [-400, -200]) }, enMano: <Hacha giro={interpolate(tajo, [0, 1], [10, 100])} />, parpadeo: 6 }}
      />
    </>
  );
};

// 2. «…y el pollo siguió vivo.» El pollo sin cabeza corretea; el granjero, de piedra.
const Vivo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.66, zoom: 1.55 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const vivo = E("vivo");
  const ida = Math.sin(f * 0.09);
  const pollo = pro(0.62 + ida * 0.08, 0.84, 0.72);
  const granjero = pro(0.3, 0.88, 0.76);
  const cabeza = pro(0.3, 0.64, 0.76);
  const escP = escalaDe(pollo, 0.16, 270);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <LineasVelocidad cx={cabeza.x} cy={cabeza.y} t={(f - vivo) / 14} />
      <Pollo id="v2p" x={pollo.x} y={pollo.y} escala={escP} anda={f * 0.7} salto={Math.max(0, Math.sin(f * 0.35)) * 0.6} luz={LUZ_DIA} voltear={Math.cos(f * 0.09) < 0} />
      <Muneco id="v2g" x={granjero.x} y={granjero.y} escala={escalaMuneco(granjero, 0.32)} personaje={GRANJERO} luz={LUZ_DIA} pose={{ cara: "susto", mira: 1, manoB: { x: 130, y: -200 }, enMano: <Hacha giro={70} />, salto: f >= vivo ? Math.max(0, 1 - (f - vivo) / 7) : 0, gota: suave(f, vivo, dur, lineal), parpadeo: 2 }} />
    </>
  );
};

// 3. El despacho: «El hacha no le tocó la parte del cerebro que lo mantenía con vida.»
const Cerebro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.5, zoom: 1.2 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const lampara = pro(0.12, 0.2, 0.3);
  const lamp2 = pro(0.26, 0.2, 0.3);
  const centro = pro(0.5, 0.48, 0.3);
  const corte = suave(f, E("hacha") - 2, E("hacha") + 8, lineal);
  const brillo = f >= E("cerebro") ? 1 : 0;
  const ok = rebote(f, E("vida") - 2, 8);
  const k = rebote(f, 0, 10);
  return (
    <>
      <Fondo nombre="despacho" encuadre={encuadre} bloom={0.6} />
      <Halo x={lampara.x} y={lampara.y} r={lampara.px * 0.08} semilla={1} />
      <Halo x={lamp2.x} y={lamp2.y} r={lamp2.px * 0.08} semilla={4} />
      <Capa>
        <g transform={`translate(${centro.x} ${centro.y}) scale(${escalaDe(centro, 0.42, 720) * k})`}>
          <Esquema corte={corte} brillo={brillo} ok={ok} />
        </g>
      </Capa>
    </>
  );
};

// 4. El comedor: «Así que el granjero lo alimentó con un cuentagotas, directamente por el cuello.»
const Gotas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.35 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const pollo = pro(0.46, 0.8, 0.72);
  const escP = escalaDe(pollo, 0.17, 270);
  const cuello = { x: pollo.x + escP * 82, y: pollo.y - escP * 226 };
  const llega = suave(f, E("cuentagotas") - 8, E("cuentagotas") + 2, Easing.out(Easing.cubic));
  const punta = { x: cuello.x, y: cuello.y - escP * (40 + (1 - llega) * 400) };
  const granjero = pro(0.8, 0.98, 0.9);
  const vela = pro(0.2, 0.5, 0.2);
  const vela2 = pro(0.74, 0.5, 0.2);
  return (
    <>
      <Fondo nombre="comedor" encuadre={encuadre} bloom={0.75} />
      <Halo x={vela.x} y={vela.y} r={vela.px * 0.05} semilla={2} />
      <Halo x={vela2.x} y={vela2.y} r={vela2.px * 0.05} semilla={5} />
      <Pollo id="g4p" x={pollo.x} y={pollo.y} escala={escP} luz={LUZ_INTERIOR} />
      <Capa>
        <g transform={`translate(${punta.x} ${punta.y}) scale(${escP * 1.3})`}>
          <Cuentagotas />
        </g>
        {llega >= 1 &&
          [0, 1, 2].map((i) => {
            const t = ((f * 0.06 + i / 3) % 1);
            return <ellipse key={i} cx={punta.x} cy={punta.y + t * escP * 40} rx={escP * 7} ry={escP * 10} fill="#fbf6ec" stroke={TINTA} strokeWidth={2} opacity={1 - t} />;
          })}
      </Capa>
      <Muneco id="g4g" x={granjero.x} y={granjero.y} escala={escalaMuneco(granjero, 0.36)} personaje={GRANJERO} luz={LUZ_INTERIOR} voltear pose={{ cara: "feliz", mira: 1, parpadeo: 11 }} />
    </>
  );
};

// 5. El pueblo: «Se llamaba Mike, y vivió dieciocho meses sin cabeza.»
const Mike: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.4 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const pollo = pro(0.5, 0.8, 0.7);
  const escP = escalaDe(pollo, 0.17, 270);
  const nombre = pro(0.5, 0.5, 0.5);
  const meses = pro(0.5, 0.42, 0.3);
  const km = rebote(f, E("Mike") - 2, 10);
  const k18 = rebote(f, E("dieciocho") - 2, 10);
  return (
    <>
      <Fondo nombre="pueblo" encuadre={encuadre} />
      {km > 0 && (
        <TextoEscena x={nombre.x} y={nombre.y} tam={nombre.px * 0.07 * km} color="#ffd36a" giro={-4}>
          MIKE
        </TextoEscena>
      )}
      {k18 > 0 && (
        <TextoEscena x={meses.x} y={meses.y} tam={meses.px * 0.05 * k18} color="#ffffff">
          18 MESES
        </TextoEscena>
      )}
      <Pollo id="m5p" x={pollo.x} y={pollo.y} escala={escP} anda={f * 0.25} luz={LUZ_DIA} voltear />
      <Copos n={30} velocidad={-0.12} color="#fff1b0" tam={2.2} />
    </>
  );
};

// 6. La feria: «¿Y su dueño? Lo llevaba de gira por todo el país, cobrando entrada para verlo.»
const Gira: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.58, zoom: 1.25 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const cartel = pro(0.5, 0.7, 0.45);
  const kc = rebote(f, E("gira") - 2, 10);
  const pollo = pro(0.48, 0.8, 0.65);
  const granjero = pro(0.24, 0.88, 0.75);
  const entrada = E("entrada");
  const k25 = rebote(f, entrada - 2, 10);
  const precio = pro(0.48, 0.56, 0.5);
  const cola: [number, number][] = [
    [0.7, 0.84],
    [0.8, 0.88],
    [0.9, 0.92],
  ];
  return (
    <>
      <Fondo nombre="pueblo" encuadre={encuadre} />
      {kc > 0 && (
        <Capa>
          <g transform={`translate(${cartel.x} ${cartel.y}) scale(${escalaDe(cartel, 0.32, 520) * kc})`}>
            <CartelFeria />
          </g>
        </Capa>
      )}
      <Pollo id="j6p" x={pollo.x} y={pollo.y} escala={escalaDe(pollo, 0.11, 270)} anda={f * 0.5} luz={LUZ_DIA} voltear={Math.sin(f * 0.07) < 0} />
      {cola.map(([u, v], i) => {
        const k = rebote(f, E("país") + i * 4 - 4, 8);
        if (k <= 0) return null;
        const p = pro(u, v, 0.75);
        return <Muneco key={i} id={`j6c${i}`} x={p.x} y={p.y} escala={escalaMuneco(p, 0.27) * k} personaje={PUBLICO[i]} luz={LUZ_DIA} voltear pose={{ cara: f > entrada ? "feliz" : "normal", mira: 1, parpadeo: i * 9 }} />;
      })}
      <Muneco
        id="j6g"
        x={granjero.x}
        y={granjero.y}
        escala={escalaMuneco(granjero, 0.31)}
        personaje={GRANJERO}
        luz={LUZ_DIA}
        pose={{
          cara: "chulo",
          mira: 1,
          manoB: f >= entrada ? { x: 120, y: -330 } : { x: 100, y: -200 },
          enMano:
            f >= entrada ? (
              <g transform={`scale(${rebote(f, entrada, 6)})`}>
                {[-26, 0, 26].map((dx, i) => (
                  <circle key={i} cx={dx} cy={-34 - i * 6} r={20} fill="#f2c94c" stroke={TINTA} strokeWidth={5} />
                ))}
              </g>
            ) : null,
          parpadeo: 15,
        }}
      />
      {k25 > 0 && (
        <TextoEscena x={precio.x} y={precio.y} tam={precio.px * 0.05 * k25} color="#ffd36a" giro={6}>
          25 ¢
        </TextoEscena>
      )}
    </>
  );
};

export const IDEA_8: IdeaDef = {
  id: "8",
  fondos: ["camino", "despacho", "comedor", "pueblo"],
  musica: "sneaky-snitch.mp3",
  planos: [
    { C: Corte, empieza: null, entrada: "nada" },
    { C: Vivo, empieza: "y el pollo", entrada: "barrido" },
    { C: Cerebro, empieza: "El hacha", entrada: "barrido" },
    { C: Gotas, empieza: "Así que", entrada: "fundido" },
    { C: Mike, empieza: "Se llamaba", entrada: "barrido" },
    { C: Gira, empieza: "Y su dueño", entrada: "barrido" },
  ],
  sonidos: [
    { archivo: "pop.wav", en: "Colorado", vol: 0.6 },
    { archivo: "whoosh2.wav", en: "cortó", retraso: -0.1 },
    { archivo: "golpe.wav", en: "cortó", retraso: 0.07 },
    { archivo: "impacto.wav", en: "vivo" },
    { archivo: "paso_1.wav", en: "siguió", vol: 0.6 },
    { archivo: "paso_2.wav", en: "vivo", retraso: 0.3, vol: 0.6 },
    { archivo: "whoosh.wav", en: "hacha" },
    { archivo: "ding.wav", en: "vida" },
    { archivo: "pop.wav", en: "cuentagotas" },
    { archivo: "tok.wav", en: "cuello", vol: 0.6 },
    { archivo: "pop.wav", en: "Mike" },
    { archivo: "tictac.wav", en: "dieciocho", vol: 0.8, corta: 40 },
    { archivo: "pop.wav", en: "gira" },
    { archivo: "aplausos.wav", en: "país", vol: 0.6 },
    { archivo: "monedas.wav", en: "entrada" },
  ],
};
