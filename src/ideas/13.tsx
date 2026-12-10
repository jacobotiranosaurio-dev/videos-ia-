// IDEA 13 · La barra de hierro de Phineas Gage (Cavendish, Vermont, 1848). Idea propia en el estilo de la plantilla.
// Fondos: camino y pueblo (idea 3), comedor (idea 4). Las vías del tren se dibujan encima del camino.
// Guion: Mis guiones/13 - La barra de hierro de Phineas Gage.txt
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";

// ---------------------------------------------------------------- personajes
const GAGE: Personaje = { ropa: "#7a5a3a", ropaOscura: "#5a4028", delantal: "#3a4a6b", sombrero: "bombin", colorSombrero: "#3a3a3a", pelo: "#3a2a1e", fijo: true };
const MEDICO: Personaje = { ropa: "#2a2a30", ropaOscura: "#1a1a20", botones: "#c9a24a", sombrero: "chistera", colorSombrero: "#1a1a1e", pelo: "#8a8a8a", bigote: "#8a8a8a", fijo: true };
const AMIGOS: Personaje[] = [
  { ropa: "#5a7a3a", sombrero: "gorra", colorSombrero: "#4a4a58", bigote: "#5a3a22" },
  { ropa: "#7a3f6b", vestido: "#5a2e50", pelo: "#8a5a2a", moño: true },
];

const lineal = (x: number) => x;
const rebote = (f: number, a: number, dur = 8) => Easing.out(Easing.back(2))(suave(f, a, a + dur, lineal));
const escalaDe = (p: { px: number }, alto: number, unidades: number) => (p.px * alto) / unidades;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    {children}
  </svg>
);

/** Barra de hierro: de (0,0) hacia arriba, `largo` unidades, punta afilada arriba. */
const Barra: React.FC<{ largo: number }> = ({ largo }) => (
  <g strokeLinejoin="round">
    <path d={`M -11 0 L 11 0 L 9 ${-largo + 60} L 0 ${-largo} L -9 ${-largo + 60} Z`} fill="#6a6e78" stroke={TINTA} strokeWidth={5} />
    <path d={`M -3 -10 L -2 ${-largo + 70}`} stroke="#b9bec8" strokeWidth={4} strokeLinecap="round" />
  </g>
);

/** La barra cruzando la cabeza del muñeco: va DETRÁS del muñeco (coordenadas locales: pies en 0,0). t: 0 abajo, 1 ya salió. */
const angBarra = 40; // inclinación de la barra (grados desde la vertical)
const DIR = { x: Math.sin((angBarra * Math.PI) / 180), y: -Math.cos((angBarra * Math.PI) / 180) };
const CENTRO = { x: 0, y: -345 }; // centro de la cabeza: la barra la cruza por el medio
const CAB_IN = { x: CENTRO.x - DIR.x * 125, y: CENTRO.y - DIR.y * 125 }; // entrada (borde de la cara, abajo a la izquierda)
const CAB_OUT = { x: CENTRO.x + DIR.x * 140, y: CENTRO.y + DIR.y * 140 }; // salida (arriba a la derecha)
const LARGO = 640;
/** Base de la barra ya clavada: asoma lo mismo por los dos lados. */
const BASE_CLAVADA = { x: CENTRO.x - DIR.x * 320, y: CENTRO.y - DIR.y * 320 };

/** La barra clavada, DETRÁS del muñeco (pies en x,y): así la cara se ve entera. Ponla antes del <Muneco>. */
const Clavada: React.FC<{ x: number; y: number; esc: number }> = ({ x, y, esc }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    <g transform={`translate(${x} ${y}) scale(${esc}) translate(${BASE_CLAVADA.x} ${BASE_CLAVADA.y}) rotate(${angBarra})`}>
      <Barra largo={LARGO} />
    </g>
  </svg>
);

/** Vías del tren por el camino, ancladas al fondo. */
const Vias: React.FC<{ pro: Proyeccion }> = ({ pro }) => {
  const d = (v: number) => 0.2 + (v - 0.47) * 1.2;
  const P = (u: number, v: number) => pro(u, v, d(v));
  const traviesas = [];
  for (let i = 0; i < 14; i++) {
    const v = 0.48 + Math.pow(i / 13, 1.6) * 0.55;
    const ancho = 0.02 + (v - 0.47) * 0.42;
    const a = P(0.5 - ancho * 1.2, v);
    const b = P(0.5 + ancho * 1.2, v);
    traviesas.push(<path key={i} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#6b4a2a" strokeWidth={Math.max(4, a.px * 0.012)} strokeLinecap="round" />);
  }
  const riel = (lado: number) => {
    const pts = [0.47, 0.55, 0.65, 0.8, 1.03].map((v) => P(0.5 + lado * (0.015 + (v - 0.47) * 0.36), v));
    return <path d={"M " + pts.map((p) => `${p.x} ${p.y}`).join(" L ")} stroke="#8a8e98" strokeWidth={8} fill="none" strokeLinecap="round" />;
  };
  return (
    <Svg>
      {traviesas}
      {riel(-1)}
      {riel(1)}
    </Svg>
  );
};

/** Roca con un agujero para la pólvora; base en (0,0), 100 de ancho. */
const Roca: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M -55 0 Q -60 -40 -25 -55 Q 10 -70 40 -48 Q 62 -30 55 0 Z" fill="#8a8a8a" stroke={TINTA} strokeWidth={4} />
    <ellipse cx={0} cy={-56} rx={8} ry={4} fill={TINTA} />
  </g>
);

// ---------------------------------------------------------------- planos
// 1. Las vías: «En 1848, Phineas Gage trabajaba en el ferrocarril cuando una explosión le disparó una barra de hierro de un metro… directa a la cabeza.»
const Explosion: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.35 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const titulo = pro(0.5, 0.4, 0.1);
  const pies = pro(0.42, 0.88, 0.78);
  const esc = escalaMuneco(pies, 0.26);
  const roca = pro(0.6, 0.9, 0.8);
  const bum = E("explosión");
  const km = rebote(f, E("metro") - 2, 10);
  const rotulo = pro(0.5, 0.47, 0.3);
  const vuela = suave(f, bum, E("cabeza"), Easing.in(Easing.quad));
  const golpe = f >= bum;
  const destello = golpe && f < bum + 8 ? 1 - (f - bum) / 8 : 0;
  const temblor = golpe && f < bum + 14 ? Math.sin(f * 3) * 8 : 0;
  const barraX = interpolate(vuela, [0, 1], [roca.x, pies.x + temblor + esc * BASE_CLAVADA.x]);
  const barraY = interpolate(vuela, [0, 1], [roca.y - roca.px * 0.03, pies.y + esc * BASE_CLAVADA.y]);
  const clavada = f >= E("cabeza");
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Vias pro={pro} />
      <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.034} color="#ffd98a">
        1848 · VERMONT
      </TextoEscena>
      <Svg>
        <g transform={`translate(${roca.x} ${roca.y}) scale(${escalaDe(roca, 0.07, 100)})`}>
          <Roca />
        </g>
      </Svg>
      {!golpe && (
        <Svg>
          <g transform={`translate(${roca.x} ${roca.y - roca.px * 0.035}) rotate(-25) scale(${esc})`}>
            <Barra largo={330} />
          </g>
        </Svg>
      )}
      {golpe && !clavada && (
        <Svg>
          <g transform={`translate(${barraX} ${barraY}) rotate(${angBarra}) scale(${esc})`}>
            <Barra largo={LARGO} />
          </g>
        </Svg>
      )}
      {clavada && <Clavada x={pies.x + temblor} y={pies.y} esc={esc} />}
      <Muneco id="g1" x={pies.x + temblor} y={pies.y} escala={esc} personaje={GAGE} luz={LUZ_DIA} pose={{ cara: golpe ? "susto" : "chulo", mira: 1, manoB: !golpe ? { x: 150, y: -220 } : null, salto: golpe ? Math.max(0, 1 - (f - bum) / 10) : 0, parpadeo: 6 }} />
      {clavada && (
        <Svg>
          <g transform={`translate(${pies.x + temblor} ${pies.y}) scale(${esc})`}>
            <ellipse cx={CAB_IN.x + 8} cy={CAB_IN.y} rx={12} ry={9} fill="#5a1e1e" stroke={TINTA} strokeWidth={3} />
          </g>
        </Svg>
      )}
      <LineasVelocidad cx={pies.x} cy={pies.y - esc * 300} t={(f - bum) / 14} />
      <Impacto x={roca.x} y={roca.y - roca.px * 0.03} t={(f - bum) / 12} tam={roca.px * 0.2} color="#ffb347" />
      {km > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.03 * km} color="#ffffff" giro={-5}>
          1 METRO · 6 KG
        </TextoEscena>
      )}
      {destello > 0 && <AbsoluteFill style={{ background: "#fff2c8", opacity: destello * 0.8 }} />}
    </>
  );
};

// 2. Primer plano: «Le entró por la mejilla y le salió por lo alto del cráneo.»
const Atraviesa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.5 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const pies = pro(0.5, 0.95, 0.82);
  const esc = escalaMuneco(pies, 0.3);
  const t = suave(f, E("entró") - 2, E("cráneo") + 4, Easing.inOut(Easing.cubic));
  // la barra entra por la mejilla y sale por arriba: su base pasa de bajo la mejilla a encima de la cabeza
  const largo = LARGO;
  const rad = (angBarra * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);
  const recorrido = interpolate(t, [0, 1], [-largo - 40, -195]);
  const base = { x: CAB_IN.x + dx * recorrido, y: CAB_IN.y + dy * recorrido };
  const km = rebote(f, E("mejilla") - 2, 8);
  const kc = rebote(f, E("cráneo") - 2, 8);
  const mej = pro(0.34, 0.66, 0.6);
  const cra = pro(0.58, 0.46, 0.5);
  const sale = t > 0.6;
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} desenfoque={2} />
      <Vias pro={pro} />
      <Svg>
        <g transform={`translate(${pies.x} ${pies.y}) scale(${esc})`}>
          <g transform={`translate(${base.x} ${base.y}) rotate(${angBarra})`}>
            <Barra largo={largo} />
          </g>
        </g>
      </Svg>
      <Muneco id="g2" x={pies.x} y={pies.y} escala={esc} personaje={GAGE} luz={LUZ_DIA} pose={{ cara: "susto", mira: 0, salto: t > 0 && t < 1 ? 0.6 : 0, parpadeo: 0 }} />
      <Svg>
        <g transform={`translate(${pies.x} ${pies.y}) scale(${esc})`}>
          {t > 0.05 && <ellipse cx={CAB_IN.x + 8} cy={CAB_IN.y} rx={12} ry={9} fill="#5a1e1e" stroke={TINTA} strokeWidth={3} />}
        </g>
      </Svg>
      {km > 0 && (
        <TextoEscena x={mej.x} y={mej.y} tam={mej.px * 0.022 * km} color="#ffd36a" giro={-6}>
          MEJILLA ↗
        </TextoEscena>
      )}
      {kc > 0 && (
        <TextoEscena x={cra.x} y={cra.y} tam={cra.px * 0.022 * kc} color="#ff8a7a" giro={5}>
          ↖ CRÁNEO
        </TextoEscena>
      )}
      {sale && <LineasVelocidad cx={pies.x + esc * CAB_OUT.x} cy={pies.y + esc * CAB_OUT.y} t={(f - E("salió")) / 14} />}
    </>
  );
};

/** Carro de madera con dos ruedas, visto de lado; base en (0,0), 300 de ancho. */
const Carro: React.FC<{ rueda: number }> = ({ rueda }) => (
  <g strokeLinejoin="round">
    <rect x={-150} y={-150} width={300} height={70} rx={6} fill="#9a6a3a" stroke={TINTA} strokeWidth={5} />
    {[-110, -50, 10, 70].map((x) => (
      <path key={x} d={`M ${x} -150 L ${x} -80`} stroke="#6b4a2a" strokeWidth={4} />
    ))}
    <path d="M 150 -110 L 230 -95" stroke="#6b4a2a" strokeWidth={10} strokeLinecap="round" />
    {[-90, 90].map((x) => (
      <g key={x} transform={`translate(${x} -60) rotate(${rueda})`}>
        <circle r={58} fill="none" stroke="#5a3a22" strokeWidth={12} />
        <circle r={58} fill="none" stroke={TINTA} strokeWidth={3} />
        {[0, 45, 90, 135].map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M -55 0 L 55 0" stroke="#5a3a22" strokeWidth={6} />
        ))}
      </g>
    ))}
  </g>
);

// 3. Se levanta y se va en carro: «Y Gage, consciente, se subió a un carro hasta el pueblo,»
const Levanta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.35 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const kv = rebote(f, E("consciente") - 2, 10);
  const arriba = suave(f, E("consciente") - 4, E("consciente") + 8, Easing.out(Easing.back(1.5)));
  const giro = interpolate(arriba, [0, 1], [80, 0]);
  const llega = E("carro") - 4;
  const kc = rebote(f, llega, 10);
  const sube = suave(f, llega + 6, llega + 14, Easing.out(Easing.cubic));
  const marcha = suave(f, E("pueblo") - 6, dur + 10, Easing.in(Easing.quad));
  const base = pro(0.5, 0.88, 0.78);
  const escC = escalaDe(base, 0.22, 300);
  const carroX = base.x + marcha * base.px * 0.6;
  const suelo = pro(0.28, 0.88, 0.78);
  const esc = escalaMuneco(suelo, 0.24);
  const enCarro = { x: carroX - escC * 20, y: base.y - escC * 95 };
  const piesX = interpolate(sube, [0, 1], [suelo.x, enCarro.x]);
  const piesY = interpolate(sube, [0, 1], [suelo.y, enCarro.y]) - Math.sin(sube * Math.PI) * esc * 120;
  const rotulo = pro(0.5, 0.48, 0.3);
  const kp = rebote(f, E("pueblo") - 2, 10);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Vias pro={pro} />
      {kv > 0 && kp <= 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.03 * kv} color="#ffd36a" giro={-4}>
          ¡CONSCIENTE!
        </TextoEscena>
      )}
      {kp > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.024 * kp} color="#ffffff" giro={-4}>
          RUMBO AL PUEBLO →
        </TextoEscena>
      )}
      <div style={{ position: "absolute", left: 0, top: 0, transform: `rotate(${giro}deg)`, transformOrigin: `${piesX}px ${piesY}px` }}>
        <Clavada x={piesX} y={piesY} esc={esc} />
        <Muneco id="g3" x={piesX} y={piesY} escala={esc} personaje={GAGE} luz={LUZ_DIA} pose={{ cara: arriba > 0.5 ? (sube > 0.5 ? "chulo" : "normal") : "dormido", mira: 1, parpadeo: 7 }} />
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
          <g transform={`translate(${piesX} ${piesY}) scale(${esc})`}>
            <ellipse cx={CAB_IN.x + 8} cy={CAB_IN.y} rx={12} ry={9} fill="#5a1e1e" stroke={TINTA} strokeWidth={3} />
          </g>
        </svg>
      </div>
      {kc > 0 && (
        <Svg>
          <g transform={`translate(${carroX} ${base.y}) scale(${escC * kc})`}>
            <Carro rueda={marcha * 720} />
          </g>
        </Svg>
      )}
    </>
  );
};

// 3b. El pueblo: «…y cuando llegó el médico le dijo: «aquí tiene usted trabajo».»
const Medico: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.3 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const pies = pro(0.36, 0.86, 0.75);
  const esc = escalaMuneco(pies, 0.25);
  const camina = suave(f, 0, E("médico") + 4, Easing.out(Easing.cubic));
  const medico = pro(interpolate(camina, [0, 1], [0.95, 0.62]), 0.86, 0.75);
  const frase = E("aquí") - 2;
  const kf = rebote(f, frase, 10);
  const rotulo = pro(0.47, 0.45, 0.3);
  const susto = f >= frase + 8;
  return (
    <>
      <Fondo nombre="pueblo" encuadre={encuadre} />
      <Muneco id="g3m" x={medico.x} y={medico.y} escala={escalaMuneco(medico, 0.25)} personaje={MEDICO} luz={LUZ_DIA} voltear pose={{ cara: susto ? "susto" : "normal", mira: 1, andar: camina < 1 ? f * 0.4 : undefined, salto: susto ? Math.max(0, 1 - (f - frase - 8) / 10) : 0, gota: susto ? 0.8 : 0, parpadeo: 10 }} />
      <Clavada x={pies.x} y={pies.y} esc={esc} />
      <Muneco id="g3b" x={pies.x} y={pies.y} escala={esc} personaje={GAGE} luz={LUZ_DIA} pose={{ cara: f >= frase ? "chulo" : "normal", mira: 1, manoB: f >= frase ? { x: 140, y: -330 } : null, parpadeo: 7 }} />
      <Svg>
        <g transform={`translate(${pies.x} ${pies.y}) scale(${esc})`}>
          <ellipse cx={CAB_IN.x + 8} cy={CAB_IN.y} rx={12} ry={9} fill="#5a1e1e" stroke={TINTA} strokeWidth={3} />
        </g>
      </Svg>
      {kf > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.017 * kf} color="#ffffff" giro={-4}>
          «AQUÍ TIENE USTED TRABAJO»
        </TextoEscena>
      )}
    </>
  );
};

// 4. El pueblo, años después: «Vivió casi doce años más, siempre con su barra…»
const DoceAnos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.25 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const anda = suave(f, 0, dur, lineal);
  const pies = pro(interpolate(anda, [0, 1], [0.36, 0.5]), 0.86, 0.75);
  const esc = escalaMuneco(pies, 0.27);
  const k12 = rebote(f, E("doce") - 2, 10);
  const rotulo = pro(0.5, 0.42, 0.2);
  return (
    <>
      <Fondo nombre="pueblo" encuadre={encuadre} />
      {k12 > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.04 * k12} color="#ffd98a" giro={-3}>
          +12 AÑOS
        </TextoEscena>
      )}
      <Clavada x={pies.x} y={pies.y} esc={esc} />
      <Muneco
        id="g4"
        x={pies.x}
        y={pies.y}
        escala={esc}
        personaje={GAGE}
        luz={LUZ_DIA}
        pose={{
          cara: "feliz",
          mira: 1,
          andar: f * 0.3,
          parpadeo: 8,
        }}
      />
      <Svg>
        <g transform={`translate(${pies.x} ${pies.y}) scale(${esc})`}>
          <ellipse cx={CAB_IN.x + 8} cy={CAB_IN.y} rx={12} ry={9} fill="#5a1e1e" stroke={TINTA} strokeWidth={3} />
        </g>
      </Svg>
    </>
  );
};

// 5. El comedor: «…pero ya no era el mismo: el accidente le cambió la personalidad.»
const OtroGage: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.35 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const pies = pro(0.5, 0.9, 0.8);
  const esc = escalaMuneco(pies, 0.24);
  const cambio = E("mismo");
  const enf = f >= cambio;
  const kp = rebote(f, E("personalidad") - 2, 10);
  const rotulo = pro(0.5, 0.48, 0.4);
  const vela = pro(0.2, 0.5, 0.2);
  const vela2 = pro(0.74, 0.5, 0.2);
  const golpe = enf ? Math.max(0, 1 - ((f - cambio) % 18) / 6) : 0;
  return (
    <>
      <Fondo nombre="comedor" encuadre={encuadre} bloom={0.75} />
      <Halo x={vela.x} y={vela.y} r={vela.px * 0.05} semilla={2} />
      <Halo x={vela2.x} y={vela2.y} r={vela2.px * 0.05} semilla={5} />
      {AMIGOS.map((p, i) => {
        const q = pro(i ? 0.72 : 0.28, 0.88, 0.78);
        return <Muneco key={i} id={`g5a${i}`} x={q.x} y={q.y} escala={escalaMuneco(q, 0.2)} personaje={p} luz={LUZ_INTERIOR} voltear={i === 1} pose={{ cara: enf ? "susto" : "feliz", mira: i ? -1 : 1, gota: enf ? 0.8 : 0, salto: enf ? Math.max(0, 1 - (f - cambio) / 10) : 0, parpadeo: 4 + i * 6 }} />;
      })}
      <Clavada x={pies.x + (enf ? Math.sin(f * 2.5) * 4 : 0)} y={pies.y} esc={esc} />
      <Muneco id="g5" x={pies.x + (enf ? Math.sin(f * 2.5) * 4 : 0)} y={pies.y} escala={esc} personaje={GAGE} luz={LUZ_INTERIOR} pose={{ cara: enf ? "enfadado" : "feliz", mira: 0, manoA: enf ? { x: -140, y: -360 + golpe * 60 } : null, manoB: enf ? { x: 140, y: -360 + golpe * 60 } : null, salto: golpe * 0.4, parpadeo: 9 }} />
      <Svg>
        <g transform={`translate(${pies.x} ${pies.y}) scale(${esc})`}>
          <ellipse cx={CAB_IN.x + 8} cy={CAB_IN.y} rx={12} ry={9} fill="#5a1e1e" stroke={TINTA} strokeWidth={3} />
        </g>
      </Svg>
      {enf && <Impacto x={pies.x} y={pies.y - esc * 520} t={((f - cambio) % 18) / 10} tam={pies.px * 0.08} color="#ff7a5a" />}
      {kp > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.032 * kp} color="#ff8a7a" giro={-4}>
          OTRA PERSONA
        </TextoEscena>
      )}
    </>
  );
};

export const IDEA_13: IdeaDef = {
  id: "13",
  fondos: ["camino", "pueblo", "comedor"],
  musica: "sneaky-snitch.mp3",
  planos: [
    { C: Explosion, empieza: null, entrada: "nada" },
    { C: Atraviesa, empieza: "Le entró", entrada: "barrido" },
    { C: Levanta, empieza: "Y Gage", entrada: "barrido" },
    { C: Medico, empieza: "y cuando", entrada: "barrido" },
    { C: DoceAnos, empieza: "Vivió", entrada: "barrido" },
    { C: OtroGage, empieza: "pero ya no", entrada: "barrido" },
  ],
  sonidos: [
    { archivo: "tok.wav", en: "trabajaba", vol: 0.6 },
    { archivo: "impacto.wav", en: "explosión" },
    { archivo: "whoosh.wav", en: "disparó" },
    { archivo: "golpe.wav", en: "cabeza" },
    { archivo: "whoosh2.wav", en: "entró", vol: 0.7 },
    { archivo: "pop.wav", en: "cráneo" },
    { archivo: "ding.wav", en: "consciente", vol: 0.7 },
    { archivo: "tok.wav", en: "carro", vol: 0.6 },
    { archivo: "pop.wav", en: "médico", vol: 0.6 },
    { archivo: "aplausos.wav", en: "trabajo", vol: 0.4 },
    { archivo: "paso_1.wav", en: "Vivió", vol: 0.5 },
    { archivo: "paso_2.wav", en: "barra", vol: 0.5 },
    { archivo: "golpe.wav", en: "mismo", vol: 0.8 },
    { archivo: "impacto.wav", en: "personalidad", vol: 0.7 },
  ],
};
