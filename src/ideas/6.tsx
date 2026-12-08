// IDEA 6 · La guerra del cerdo (isla de San Juan, 1859). Idea propia en el estilo de la plantilla.
// Fondos: puerto (copiado de la idea 4) y camino (copiado de la idea 3).
// Guion: Mis guiones/6 - La guerra del cerdo.txt
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { FiltroLuz, LINEA, LUZ_ATARDECER, LUZ_DIA, Luz, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";

// ---------------------------------------------------------------- personajes
const GRANJERO: Personaje = { ropa: "#e8dcc0", delantal: "#3a5a8a", sombrero: "gorra", colorSombrero: "#c9a24a", bigote: "#6a4026", pelo: "#6a4026" };
const VECINO: Personaje = { ropa: "#3f6b4f", ropaOscura: "#2f5340", sombrero: "bombin", colorSombrero: "#2f2f38", bigote: "#3b2a1e" };
const OFICIAL: Personaje = { ropa: "#c0392b", ropaOscura: "#8e2a20", botones: "#f2c94c", sombrero: "chistera", colorSombrero: "#1e1e26", bigote: "#c2a060", fijo: true };
const SOLDADO: Personaje = { ropa: "#2f4a7a", ropaOscura: "#22365a", botones: "#f2c94c", sombrero: "gorra", colorSombrero: "#1f2d4d", fijo: true };

const lineal = (x: number) => x;
const rebote = (f: number, a: number, dur = 8) => Easing.out(Easing.back(2))(suave(f, a, a + dur, lineal));
const ROSA = "#f4a6b4";
const ROSA_OSCURO = "#e07f93";

/** Escala para un dibujo de `unidades` de alto que debe medir `alto` (en alto de la imagen). */
const escalaDe = (p: { px: number }, alto: number, unidades: number) => (p.px * alto) / unidades;

const Capa: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
    {children}
  </svg>
);

// ---------------------------------------------------------------- el cerdo (de lado, mirando a la derecha; pies en 0,0; ~240 de alto)
type EstadoCerdo = "normal" | "come" | "muerto" | "angel";
export const Cerdo: React.FC<{ x: number; y: number; escala: number; estado?: EstadoCerdo; caida?: number; anda?: number; luz: Luz; id: string; voltear?: boolean }> = ({ x, y, escala, estado = "normal", caida = 0, anda, luz, id, voltear }) => {
  const f = useCurrentFrame();
  const come = estado === "come" ? Math.max(0, Math.sin(f * 0.7)) * 16 : 0;
  const muerto = estado === "muerto";
  const angel = estado === "angel";
  const bote = anda !== undefined ? -Math.abs(Math.sin(anda)) * 10 : Math.sin(f * 0.13) * 2;
  const pata = (px: number, fase: number) => {
    const s = anda !== undefined ? Math.sin(anda + fase) * 14 : 0;
    return <path d={`M ${px - 15} -60 L ${px - 15 + s} 0 L ${px + 15 + s} 0 L ${px + 15} -60 Z`} fill={ROSA_OSCURO} stroke={TINTA} strokeWidth={LINEA} strokeLinejoin="round" />;
  };
  const aleteo = Math.sin(f * 0.45) * 20;
  const salto = Math.sin(Math.min(1, caida) * Math.PI) * 90;
  const giro = `translate(0 ${caida * 24 - salto}) rotate(${caida * 180} 0 -110)`;
  return (
    <Capa>
      <defs>
        <FiltroLuz id={id} luz={luz} />
      </defs>
      <g transform={`translate(${x} ${y}) scale(${(voltear ? -1 : 1) * escala} ${escala})`} strokeLinejoin="round">
        {!angel && <ellipse cx={20} cy={4} rx={180} ry={20} fill="rgba(20,10,0,0.3)" />}
        <g filter={`url(#${id})`} transform={giro}>
          <g transform={`translate(0 ${bote})`}>
            {angel &&
              [-1, 1].map((l) => (
                <path
                  key={l}
                  transform={`rotate(${l * aleteo - 20} -20 -170)`}
                  d="M -20 -170 C -60 -300, -200 -300, -230 -230 C -190 -230, -180 -200, -200 -180 C -150 -190, -130 -160, -140 -140 C -90 -160, -50 -150, -20 -170 Z"
                  fill="#ffffff"
                  stroke={TINTA}
                  strokeWidth={LINEA}
                  opacity={l === 1 ? 1 : 0.85}
                />
              ))}
            {pata(-85, 0)}
            {pata(-40, Math.PI)}
            {pata(55, Math.PI)}
            {pata(100, 0)}
            <path d="M -138 -125 c -34 -8 -38 -44 -14 -46 c 22 -2 16 30 -14 28" fill="none" stroke={TINTA} strokeWidth={LINEA} strokeLinecap="round" />
            <ellipse cx={0} cy={-115} rx={145} ry={80} fill={ROSA} stroke={TINTA} strokeWidth={LINEA} />
            <path d="M -105 -70 Q 0 -36 105 -70" stroke={ROSA_OSCURO} strokeWidth={9} fill="none" opacity={0.7} strokeLinecap="round" />
            <g transform={`rotate(${come} 110 -120)`}>
              <path d="M 108 -188 L 116 -244 L 150 -196 Z" fill={ROSA_OSCURO} stroke={TINTA} strokeWidth={LINEA} />
              <circle cx={140} cy={-140} r={64} fill={ROSA} stroke={TINTA} strokeWidth={LINEA} />
              <path d="M 142 -196 L 170 -250 L 184 -186 Z" fill={ROSA} stroke={TINTA} strokeWidth={LINEA} />
              <ellipse cx={202} cy={-126} rx={26} ry={22} fill={ROSA_OSCURO} stroke={TINTA} strokeWidth={LINEA} />
              <circle cx={195} cy={-128} r={4.5} fill={TINTA} />
              <circle cx={209} cy={-128} r={4.5} fill={TINTA} />
              <circle cx={146} cy={-114} r={13} fill="#ff8fa3" opacity={0.6} />
              {muerto ? (
                <path d="M 148 -170 L 170 -148 M 170 -170 L 148 -148" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
              ) : (
                <g>
                  <circle cx={160} cy={-160} r={10} fill={TINTA} />
                  <circle cx={163} cy={-164} r={3.5} fill="#fff" />
                </g>
              )}
              <path d={muerto ? "M 168 -96 q 12 -8 26 0" : "M 168 -98 q 12 10 26 0"} fill="none" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
            </g>
            {angel && <ellipse cx={140} cy={-232} rx={52} ry={14} fill="none" stroke="#f2c94c" strokeWidth={12} />}
          </g>
        </g>
      </g>
    </Capa>
  );
};

// ---------------------------------------------------------------- objetos
/** Bandera en un mástil: base del mástil en (0,0), ~320 de alto. */
const Bandera: React.FC<{ tipo: "eeuu" | "uk"; id: string }> = ({ tipo, id }) => {
  const f = useCurrentFrame();
  const ola = Math.sin(f * 0.3 + (tipo === "uk" ? 1.5 : 0)) * 6;
  const W = 170;
  const H = 110;
  return (
    <g>
      <line x1={0} y1={20} x2={0} y2={-310} stroke={TINTA} strokeWidth={16} strokeLinecap="round" />
      <line x1={0} y1={20} x2={0} y2={-310} stroke="#9a6a3c" strokeWidth={7} strokeLinecap="round" />
      <g transform={`translate(4 -305) skewY(${ola})`}>
        <defs>
          <clipPath id={`${id}-c`}>
            <rect x={0} y={0} width={W} height={H} rx={4} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}-c)`}>
          {tipo === "eeuu" ? (
            <>
              {Array.from({ length: 7 }, (_, i) => (
                <rect key={i} x={0} y={(i * H) / 7} width={W} height={H / 7 + 0.5} fill={i % 2 ? "#ffffff" : "#c8323a"} />
              ))}
              <rect x={0} y={0} width={74} height={(H * 4) / 7} fill="#2a3f7a" />
              {Array.from({ length: 9 }, (_, i) => (
                <circle key={i} cx={12 + (i % 3) * 25} cy={12 + Math.floor(i / 3) * 20} r={4} fill="#fff" />
              ))}
            </>
          ) : (
            <>
              <rect x={0} y={0} width={W} height={H} fill="#24408e" />
              <path d={`M 0 0 L ${W} ${H} M ${W} 0 L 0 ${H}`} stroke="#fff" strokeWidth={24} />
              <path d={`M 0 0 L ${W} ${H} M ${W} 0 L 0 ${H}`} stroke="#c8323a" strokeWidth={8} />
              <path d={`M ${W / 2} 0 L ${W / 2} ${H} M 0 ${H / 2} L ${W} ${H / 2}`} stroke="#fff" strokeWidth={34} />
              <path d={`M ${W / 2} 0 L ${W / 2} ${H} M 0 ${H / 2} L ${W} ${H / 2}`} stroke="#c8323a" strokeWidth={18} />
            </>
          )}
        </g>
        <rect x={0} y={0} width={W} height={H} rx={4} fill="none" stroke={TINTA} strokeWidth={6} />
      </g>
    </g>
  );
};

/** Fusil en la mano (apunta a la derecha; la boca queda en x = 205). */
const Fusil: React.ReactNode = (
  <g strokeLinejoin="round">
    <path d="M -70 -4 L 40 -10 L 40 6 L -50 18 L -80 34 L -98 14 Z" fill="#7a5230" stroke={TINTA} strokeWidth={6} />
    <line x1={30} y1={-6} x2={205} y2={-14} stroke={TINTA} strokeWidth={16} strokeLinecap="round" />
    <line x1={30} y1={-6} x2={205} y2={-14} stroke="#5a5a66" strokeWidth={7} strokeLinecap="round" />
  </g>
);

/** Cañón de campaña mirando a la derecha; ruedas en el suelo (0,0); ~170 de alto. */
const Canon: React.FC<{ x: number; y: number; escala: number; voltear?: boolean; luz: Luz; id: string; retroceso?: number }> = ({ x, y, escala, voltear, luz, id, retroceso = 0 }) => (
  <Capa>
    <defs>
      <FiltroLuz id={id} luz={luz} />
    </defs>
    <g transform={`translate(${x} ${y}) scale(${(voltear ? -1 : 1) * escala} ${escala})`} strokeLinejoin="round">
      <ellipse cx={0} cy={4} rx={150} ry={16} fill="rgba(20,10,0,0.3)" />
      <g filter={`url(#${id})`} transform={`translate(${-retroceso * 30} 0)`}>
        <path d="M -170 -20 L -10 -70 L 10 -50 L -150 0 Z" fill="#7a5230" stroke={TINTA} strokeWidth={LINEA} />
        <path d="M -90 -130 L 170 -165 C 182 -150, 182 -125, 172 -112 L -80 -82 C -110 -88, -112 -122, -90 -130 Z" fill="#3a3a44" stroke={TINTA} strokeWidth={LINEA} />
        <rect x={150} y={-172} width={22} height={66} rx={6} fill="#4a4a56" stroke={TINTA} strokeWidth={6} transform="rotate(-7 160 -140)" />
        <circle cx={0} cy={-62} r={62} fill="#8a5a2f" stroke={TINTA} strokeWidth={LINEA} />
        {[0, 45, 90, 135].map((g) => (
          <line key={g} x1={Math.cos((g * Math.PI) / 180) * 54} y1={-62 + Math.sin((g * Math.PI) / 180) * 54} x2={-Math.cos((g * Math.PI) / 180) * 54} y2={-62 - Math.sin((g * Math.PI) / 180) * 54} stroke={TINTA} strokeWidth={6} />
        ))}
        <circle cx={0} cy={-62} r={13} fill="#c9a24a" stroke={TINTA} strokeWidth={5} />
      </g>
    </g>
  </Capa>
);

/** Barco de guerra de lado (proa a la derecha); línea de flotación en (0,0); ~460 de alto. */
const Barco: React.FC<{ x: number; y: number; escala: number; voltear?: boolean; luz: Luz; id: string }> = ({ x, y, escala, voltear, luz, id }) => {
  const f = useCurrentFrame();
  const vela = (mx: number, top: number, w: number) => (
    <g>
      <path d={`M ${mx - w} ${top + 20} Q ${mx} ${top + 4} ${mx + w} ${top + 20} Q ${mx + w + 14} ${top + 80} ${mx + w} ${top + 120} Q ${mx} ${top + 104} ${mx - w} ${top + 120} Q ${mx - w + 14} ${top + 70} ${mx - w} ${top + 20} Z`} fill="#f6efdc" stroke={TINTA} strokeWidth={6} />
      <path d={`M ${mx - w * 0.8} ${top + 140} Q ${mx} ${top + 126} ${mx + w * 0.8} ${top + 140} Q ${mx + w * 0.8 + 12} ${top + 190} ${mx + w * 0.8} ${top + 225} Q ${mx} ${top + 210} ${mx - w * 0.8} ${top + 225} Q ${mx - w * 0.8 + 12} ${top + 180} ${mx - w * 0.8} ${top + 140} Z`} fill="#f6efdc" stroke={TINTA} strokeWidth={6} />
    </g>
  );
  return (
    <Capa>
      <defs>
        <FiltroLuz id={id} luz={luz} />
      </defs>
      <g transform={`translate(${x} ${y}) scale(${(voltear ? -1 : 1) * escala} ${escala}) rotate(${Math.sin(f * 0.08) * 2})`} strokeLinejoin="round">
        <g filter={`url(#${id})`}>
          {[-110, 0, 110].map((mx, i) => (
            <line key={mx} x1={mx} y1={-60} x2={mx} y2={i === 1 ? -440 : -390} stroke={TINTA} strokeWidth={12} />
          ))}
          {vela(-110, -370, 70)}
          {vela(0, -420, 82)}
          {vela(110, -370, 70)}
          <path d={`M 0 -440 L 0 -470 L 70 ${-460 + Math.sin(f * 0.4) * 5} L 0 -450`} fill="#c8323a" stroke={TINTA} strokeWidth={5} />
          <path d="M -230 -70 L 240 -70 L 290 -100 L 270 -60 L 200 20 L -200 20 L -240 -40 Z" fill="#6b4226" stroke={TINTA} strokeWidth={LINEA} />
          <rect x={-215} y={-48} width={420} height={20} fill="#e2b45a" stroke={TINTA} strokeWidth={4} />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={-190 + i * 50} y={-45} width={18} height={14} fill={TINTA} />
          ))}
        </g>
      </g>
    </Capa>
  );
};

/** Huerto de patatas: tierra con matas y `quedan` patatas a la vista. */
const Huerto: React.FC<{ x: number; y: number; escala: number; quedan: number }> = ({ x, y, escala, quedan }) => {
  const sitios = [
    [-120, -10],
    [-60, 10],
    [0, -14],
    [60, 8],
    [120, -6],
    [-90, 30],
    [30, 32],
    [95, 28],
  ];
  return (
    <Capa>
      <g transform={`translate(${x} ${y}) scale(${escala})`} strokeLinejoin="round">
        <ellipse cx={0} cy={10} rx={200} ry={55} fill="#6a4426" stroke={TINTA} strokeWidth={6} />
        {[-140, -50, 40, 130].map((mx) => (
          <g key={mx} transform={`translate(${mx} -20)`}>
            {[-24, 0, 24].map((dx) => (
              <ellipse key={dx} cx={dx} cy={-20 - Math.abs(dx) * -0.3} rx={18} ry={30} fill="#5fa04a" stroke={TINTA} strokeWidth={5} transform={`rotate(${dx * 1.2} ${dx} 0)`} />
            ))}
          </g>
        ))}
        {sitios.slice(0, Math.max(0, quedan)).map(([px, py], i) => (
          <ellipse key={i} cx={px} cy={py} rx={22} ry={16} fill="#c9985a" stroke={TINTA} strokeWidth={5} />
        ))}
      </g>
    </Capa>
  );
};

/** Bocanada de humo (disparo). t de 0 a 1. */
const Humo: React.FC<{ x: number; y: number; tam: number; t: number }> = ({ x, y, tam, t }) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <Capa>
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={x + i * tam * 0.35 * (0.4 + t)} cy={y - i * tam * 0.12 - t * tam * 0.3} r={tam * (0.25 + 0.4 * t) * (1 - i * 0.12)} fill="#eeeae2" stroke={TINTA} strokeWidth={3} opacity={1 - t} />
      ))}
    </Capa>
  );
};

// ---------------------------------------------------------------- planos
// 1. El puerto al atardecer: «En 1859, Estados Unidos y Gran Bretaña casi entran en guerra por un cerdo.»
const Duelo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6 - t * 0.03, zoom: 1.15 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre);
  const izq = pro(0.33, 0.8, 0.68);
  const der = pro(0.69, 0.8, 0.68);
  const fa = pro(0.2, 0.74, 0.55);
  const fb = pro(0.82, 0.74, 0.55);
  const medio = pro(0.51, 0.84, 0.72);
  const titulo = pro(0.5, 0.12, 0);
  const k = rebote(f, E("cerdo") - 3);
  const guerra = E("guerra");
  return (
    <>
      <Fondo nombre="puerto" encuadre={encuadre} bloom={0.7} />
      <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.08} color="#ffd98a">
        1859
      </TextoEscena>
      <LineasVelocidad cx={medio.x} cy={medio.y - 300} t={(f - guerra) / 14} />
      <Capa>
        <g transform={`translate(${fa.x} ${fa.y}) scale(${escalaDe(fa, 0.26, 320)})`}>
          <Bandera tipo="eeuu" id="d1fa" />
        </g>
        <g transform={`translate(${fb.x} ${fb.y}) scale(${-escalaDe(fb, 0.26, 320)} ${escalaDe(fb, 0.26, 320)})`}>
          <Bandera tipo="uk" id="d1fb" />
        </g>
      </Capa>
      <Muneco id="d1a" x={izq.x} y={izq.y} escala={escalaMuneco(izq, 0.27)} personaje={GRANJERO} luz={LUZ_ATARDECER} pose={{ cara: f > guerra ? "enfadado" : "chulo", mira: 1, parpadeo: 5, salto: f >= guerra ? Math.max(0, 1 - (f - guerra) / 6) : 0 }} />
      <Muneco id="d1b" x={der.x} y={der.y} escala={escalaMuneco(der, 0.27)} personaje={OFICIAL} luz={LUZ_ATARDECER} voltear pose={{ cara: f > guerra ? "enfadado" : "chulo", mira: 1, parpadeo: 31, salto: f >= guerra ? Math.max(0, 1 - (f - guerra) / 6) : 0 }} />
      {k > 0 && <Cerdo id="d1c" x={medio.x} y={medio.y} escala={escalaDe(medio, 0.12, 240) * k} luz={LUZ_ATARDECER} />}
      <Copos n={30} velocidad={-0.1} color="#ffd6a8" tam={2} />
    </>
  );
};

// 2. La isla: «En una isla que se disputaban los dos…» Plano general; las dos banderas se clavan en las colinas.
const Isla: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.42, zoom: 1.55 - t * 0.4 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const titulo = pro(0.5, 0.22, 0);
  const a = pro(0.27, 0.42, 0.05);
  const b = pro(0.75, 0.42, 0.05);
  const ka = rebote(f, E("disputaban"));
  const kb = rebote(f, E("dos"));
  const kt = rebote(f, E("isla") - 2, 10);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.03 * kt} color="#ffffff">
        ISLA DE SAN JUAN
      </TextoEscena>
      <Capa>
        {ka > 0 && (
          <g transform={`translate(${a.x} ${a.y}) scale(${escalaDe(a, 0.09, 320) * ka})`}>
            <Bandera tipo="eeuu" id="i2a" />
          </g>
        )}
        {kb > 0 && (
          <g transform={`translate(${b.x} ${b.y}) scale(${escalaDe(b, 0.09, 320) * kb})`}>
            <Bandera tipo="uk" id="i2b" />
          </g>
        )}
      </Capa>
    </>
  );
};

// 3. El huerto: «…un granjero americano pilló al cerdo de un vecino británico comiéndose sus patatas.»
const Patatas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.66, zoom: 1.45 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const pillo = E("pilló");
  const llega = E("cerdo", 1);
  const come = E("comiéndose");
  const fin = E("patatas") + 12;
  const quedan = 8 - Math.floor(interpolate(f, [come, fin], [0, 8], clamp));
  const ida = suave(f, 0, llega, lineal);
  const cerdo = pro(interpolate(ida, [0, 1], [1.0, 0.6]), 0.8, 0.7);
  const huerto = pro(0.66, 0.82, 0.72);
  const granjero = pro(0.33, 0.86, 0.75);
  const vecino = pro(0.6, 0.62, 0.42);
  const kv = rebote(f, E("vecino"));
  const cabeza = pro(0.33, 0.62, 0.75);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      {kv > 0 && <Muneco id="p3v" x={vecino.x} y={vecino.y} escala={escalaMuneco(vecino, 0.15) * kv} personaje={VECINO} luz={LUZ_DIA} voltear pose={{ cara: "chulo", manoB: { x: 100, y: -330 + Math.sin(f * 0.6) * 20 }, parpadeo: 9 }} />}
      <Huerto x={huerto.x} y={huerto.y} escala={escalaDe(huerto, 0.07, 120)} quedan={quedan} />
      <Cerdo id="p3c" x={cerdo.x} y={cerdo.y} escala={escalaDe(cerdo, 0.11, 240)} voltear estado={f >= come ? "come" : "normal"} anda={f < llega ? f * 0.6 : undefined} luz={LUZ_DIA} />
      <LineasVelocidad cx={cabeza.x} cy={cabeza.y} t={(f - pillo) / 12} />
      <Muneco
        id="p3g"
        x={granjero.x}
        y={granjero.y}
        escala={escalaMuneco(granjero, 0.3)}
        personaje={GRANJERO}
        luz={LUZ_DIA}
        pose={{ cara: f < pillo ? "feliz" : f < come ? "susto" : "enfadado", mira: 1, salto: f >= pillo ? Math.max(0, 1 - (f - pillo) / 7) : 0, manoA: f >= come ? { x: -100, y: -330 } : null, manoB: f >= come ? { x: 110, y: -330 + Math.sin(f * 0.9) * 20 } : null, gota: f >= come ? 0.8 : 0, parpadeo: 14 }}
      />
    </>
  );
};

// 4. «Y le pegó un tiro.» Apunta, fogonazo y el cerdo patas arriba.
const Tiro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.48, y: 0.68, zoom: 1.7 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const tiro = E("tiro") - 2;
  const granjero = pro(0.3, 0.86, 0.75);
  const esc = escalaMuneco(granjero, 0.3);
  const mano = { x: 125, y: -195 };
  const boca = { x: granjero.x + esc * (mano.x + 205), y: granjero.y + esc * (mano.y - 14) };
  const cerdo = pro(0.63, 0.82, 0.72);
  const caida = suave(f, tiro + 1, tiro + 13, lineal);
  const temblor = f >= tiro && f - tiro < 8 ? Math.sin(f * 2.3) * 10 * (1 - (f - tiro) / 8) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${temblor}px)` }}>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Cerdo id="t4c" x={cerdo.x} y={cerdo.y} escala={escalaDe(cerdo, 0.11, 240)} voltear estado={f < tiro ? "come" : "muerto"} caida={caida} luz={LUZ_DIA} />
      <Impacto x={cerdo.x} y={cerdo.y - cerdo.px * 0.06} t={(f - tiro - 2) / 10} tam={cerdo.px * 0.08} />
      <Muneco id="t4g" x={granjero.x} y={granjero.y} escala={esc} personaje={GRANJERO} luz={LUZ_DIA} pose={{ cara: "enfadado", mira: 1, manoA: { x: 75, y: -185 }, manoB: mano, enMano: Fusil, salto: f >= tiro ? Math.max(0, 1 - (f - tiro) / 5) : 0, parpadeo: 4 }} />
      <Impacto x={boca.x} y={boca.y} t={(f - tiro) / 8} tam={esc * 160} color="#ffd36a" />
      <Humo x={boca.x} y={boca.y} tam={esc * 120} t={(f - tiro) / 24} />
    </div>
  );
};

// 5. El puerto: «Los británicos mandaron barcos de guerra.» Entran dos barcos más y el oficial saca pecho.
const Barcos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.5, zoom: 1.3 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre);
  const llegan = suave(f, 0, E("barcos") + 10, Easing.out(Easing.cubic));
  const b1 = pro(interpolate(llegan, [0, 1], [-0.25, 0.14]), 0.47, 0.06);
  const b2 = pro(interpolate(llegan, [0, 1], [1.25, 0.86]), 0.47, 0.06);
  const oficial = pro(0.62, 0.82, 0.7);
  return (
    <>
      <Fondo nombre="puerto" encuadre={encuadre} bloom={0.7} />
      <Barco id="b5a" x={b1.x} y={b1.y} escala={escalaDe(b1, 0.17, 460)} luz={LUZ_ATARDECER} />
      <Barco id="b5b" x={b2.x} y={b2.y} escala={escalaDe(b2, 0.17, 460)} voltear luz={LUZ_ATARDECER} />
      <Muneco id="b5o" x={oficial.x} y={oficial.y} escala={escalaMuneco(oficial, 0.3)} personaje={OFICIAL} luz={LUZ_ATARDECER} voltear pose={{ cara: "chulo", manoB: { x: 96, y: -150 }, enMano: <Bandera tipo="uk" id="b5f" />, manoA: f > E("guerra", 1) ? { x: -110, y: -300 } : null, parpadeo: 12 }} />
      <Copos n={30} velocidad={-0.1} color="#ffd6a8" tam={2} />
    </>
  );
};

const SOLDADOS: [number, number, number][] = [
  [0.47, 0.64, 0.35],
  [0.56, 0.66, 0.38],
  [0.38, 0.72, 0.48],
  [0.62, 0.74, 0.5],
  [0.5, 0.8, 0.62],
];

// 6. El camino: «Los americanos, cientos de soldados y cañones.» Marchan en fila y aparecen los cañones.
const Soldados: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.25 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const cientos = E("cientos") - 4;
  const canones = E("cañones") - 2;
  const c1 = pro(0.25, 0.86, 0.78);
  const c2 = pro(0.77, 0.86, 0.78);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      {SOLDADOS.map(([u, v, d], i) => {
        const k = i === SOLDADOS.length - 1 ? 1 : rebote(f, cientos + i * 3);
        if (k <= 0) return null;
        const p = pro(u, v, d);
        return <Muneco key={i} id={`s6${i}`} x={p.x} y={p.y} escala={escalaMuneco(p, 0.2 + d * 0.1) * k} personaje={SOLDADO} luz={LUZ_DIA} pose={{ cara: "enfadado", andar: f * 0.35 + i, palo: { x: 70, y: -440 }, parpadeo: i * 7 }} />;
      })}
      <Canon id="c6a" x={c1.x} y={c1.y} escala={escalaDe(c1, 0.11, 170) * rebote(f, canones)} luz={LUZ_DIA} />
      <Canon id="c6b" x={c2.x} y={c2.y} escala={escalaDe(c2, 0.11, 170) * rebote(f, canones + 4)} voltear luz={LUZ_DIA} />
    </>
  );
};

// 7. Cara a cara: «Pero al final nadie disparó ni una sola bala.»
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.66, zoom: 1.55 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const nadie = E("nadie");
  const bala = E("bala");
  const izq = pro(0.3, 0.86, 0.75);
  const der = pro(0.71, 0.86, 0.75);
  const rotulo = pro(0.5, 0.5, 0.2);
  const kb = rebote(f, bala - 2, 10);
  const calma = f >= nadie;
  const encoge = (dx: number) => ({ x: dx, y: -300 + Math.sin(f * 0.5) * 10 });
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Muneco id="n7a" x={izq.x} y={izq.y} escala={escalaMuneco(izq, 0.3)} personaje={SOLDADO} luz={LUZ_DIA} pose={calma ? { cara: "feliz", manoA: encoge(-120), manoB: encoge(120), parpadeo: 3 } : { cara: "enfadado", mira: 1, manoA: { x: 75, y: -185 }, manoB: { x: 125, y: -195 }, enMano: Fusil, gota: suave(f, 0, nadie, lineal), parpadeo: 3 }} />
      <Muneco id="n7b" x={der.x} y={der.y} escala={escalaMuneco(der, 0.3)} personaje={OFICIAL} luz={LUZ_DIA} voltear pose={calma ? { cara: "feliz", manoA: encoge(-120), manoB: encoge(120), parpadeo: 20 } : { cara: "enfadado", mira: 1, manoA: { x: 75, y: -185 }, manoB: { x: 125, y: -195 }, enMano: Fusil, gota: suave(f, 0, nadie, lineal), parpadeo: 20 }} />
      {kb > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.045 * kb} color="#ffd36a" giro={-6}>
          0 BALAS
        </TextoEscena>
      )}
    </>
  );
};

// 8. «La única baja de toda la guerra fue el cerdo.» El cerdo sube al cielo con alas y aureola.
const Baja: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.5 - t * 0.06, zoom: 1.3 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const sube = suave(f, 0, dur, Easing.out(Easing.quad));
  const cerdo = pro(0.5 + Math.sin(f * 0.08) * 0.03, interpolate(sube, [0, 1], [0.62, 0.36]), 0.3);
  const rotulo = pro(0.5, 0.17, 0);
  const kr = rebote(f, E("baja") - 2, 10);
  const final = E("cerdo", 2);
  const pop = 1 + 0.25 * Math.max(0, 1 - Math.abs(f - final - 4) / 6);
  const a = pro(0.3, 0.87, 0.8);
  const b = pro(0.7, 0.87, 0.8);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      {kr > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.04 * kr} color="#ffffff">
          BAJAS: 1
        </TextoEscena>
      )}
      <LineasVelocidad cx={cerdo.x} cy={cerdo.y - cerdo.px * 0.06} t={(f - final) / 14} />
      <Cerdo id="f8c" x={cerdo.x} y={cerdo.y} escala={escalaDe(cerdo, 0.13, 240) * pop} estado="angel" luz={LUZ_DIA} />
      <Muneco id="f8a" x={a.x} y={a.y} escala={escalaMuneco(a, 0.28)} personaje={SOLDADO} luz={LUZ_DIA} pose={{ cara: "triste", mira: 1, parpadeo: 6 }} />
      <Muneco id="f8b" x={b.x} y={b.y} escala={escalaMuneco(b, 0.28)} personaje={OFICIAL} luz={LUZ_DIA} voltear pose={{ cara: "triste", mira: 1, parpadeo: 26 }} />
      <Copos n={40} velocidad={-0.25} color="#fff1b0" tam={2.6} />
    </>
  );
};

export const IDEA_6: IdeaDef = {
  id: "6",
  fondos: ["puerto", "camino"],
  musica: "sneaky-snitch.mp3",
  planos: [
    { C: Duelo, empieza: null, entrada: "nada" },
    { C: Isla, empieza: "En una isla", entrada: "barrido" },
    { C: Patatas, empieza: "un granjero", entrada: "fundido" },
    { C: Tiro, empieza: "Y le pegó", entrada: "barrido" },
    { C: Barcos, empieza: "Los británicos", entrada: "barrido" },
    { C: Soldados, empieza: "Los americanos", entrada: "barrido" },
    { C: Nadie, empieza: "Pero al final", entrada: "fundido" },
    { C: Baja, empieza: "La única", entrada: "barrido" },
  ],
  sonidos: [
    { archivo: "pop.wav", en: "cerdo" },
    { archivo: "pop.wav", en: "disputaban", vol: 0.7 },
    { archivo: "pop.wav", en: "dos", vol: 0.7 },
    { archivo: "paso_1.wav", en: "granjero", vol: 0.6 },
    { archivo: "impacto.wav", en: "pilló", vol: 0.8 },
    { archivo: "tok.wav", en: "comiéndose", vol: 0.6 },
    { archivo: "tok.wav", en: "patatas", vol: 0.6 },
    { archivo: "impacto.wav", en: "tiro", retraso: -0.07 },
    { archivo: "golpe.wav", en: "tiro", retraso: 0.3, vol: 0.7 },
    { archivo: "whoosh2.wav", en: "mandaron" },
    { archivo: "paso_1.wav", en: "cientos" },
    { archivo: "paso_2.wav", en: "soldados" },
    { archivo: "golpe.wav", en: "cañones" },
    { archivo: "tictac.wav", en: "Pero", vol: 0.8, corta: 45 },
    { archivo: "pop.wav", en: "bala" },
    { archivo: "ding.wav", en: "cerdo", vez: 2 },
  ],
};
