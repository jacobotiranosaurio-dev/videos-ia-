// IDEA 14 · La rana que se congela (rana de bosque, Lithobates sylvaticus, Alaska). Idea propia en el estilo de la plantilla.
// Fondos: lago (idea 5), camino y despacho (idea 3).
// Guion: Mis guiones/14 - La rana que se congela.txt
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LINEA, LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";

// ---------------------------------------------------------------- personajes
const CIENTIFICA: Personaje = { ropa: "#f4f4f0", ropaOscura: "#d6d6d0", botones: "#9a9aa8", pelo: "#8a5a2a", moño: true, fijo: true };

const lineal = (x: number) => x;
const rebote = (f: number, a: number, dur = 8) => Easing.out(Easing.back(2))(suave(f, a, a + dur, lineal));
const escalaDe = (p: { px: number }, alto: number, unidades: number) => (p.px * alto) / unidades;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    {children}
  </svg>
);

/** Mezcla dos colores #rrggbb. */
const mezcla = (a: string, b: string, t: number) => {
  const p = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, "0")).join("");
};

/** La rana: base en (0,0), ~200 de ancho y ~160 de alto. hielo 0..1 la vuelve azul y le cierra los ojos. */
const Rana: React.FC<{ hielo: number; f: number; feliz?: boolean }> = ({ hielo, f, feliz }) => {
  const piel = mezcla("#6fbf4a", "#9cc8e0", hielo);
  const panza = mezcla("#c9e88a", "#d8ecf6", hielo);
  const oscuro = mezcla("#3f8a2a", "#6a9ab8", hielo);
  const respira = hielo > 0.5 ? 0 : Math.sin(f * 0.25) * 3;
  const cerrado = hielo > 0.5 || (f % 70) < 3;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={-80} cy={-16} rx={38} ry={18} fill={oscuro} stroke={TINTA} strokeWidth={LINEA} />
      <ellipse cx={80} cy={-16} rx={38} ry={18} fill={oscuro} stroke={TINTA} strokeWidth={LINEA} />
      <ellipse cx={0} cy={-62} rx={88} ry={58 + respira} fill={piel} stroke={TINTA} strokeWidth={LINEA} />
      <ellipse cx={0} cy={-44} rx={54} ry={32} fill={panza} />
      <ellipse cx={-34} cy={-4} rx={22} ry={10} fill={oscuro} stroke={TINTA} strokeWidth={5} />
      <ellipse cx={34} cy={-4} rx={22} ry={10} fill={oscuro} stroke={TINTA} strokeWidth={5} />
      {[-44, 44].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-118} r={32} fill={piel} stroke={TINTA} strokeWidth={LINEA} />
          {cerrado ? (
            <path d={`M ${x - 16} -118 Q ${x} -110 ${x + 16} -118`} stroke={TINTA} strokeWidth={6} fill="none" />
          ) : (
            <>
              <circle cx={x} cy={-118} r={20} fill="#ffffff" stroke={TINTA} strokeWidth={4} />
              <circle cx={x + 3} cy={-116} r={10} fill={TINTA} />
              <circle cx={x + 6} cy={-120} r={3.5} fill="#ffffff" />
            </>
          )}
        </g>
      ))}
      <path d={feliz ? "M -50 -78 Q 0 -40 50 -78" : "M -50 -76 Q 0 -60 50 -76"} stroke={TINTA} strokeWidth={6} fill="none" />
      <circle cx={-60} cy={-82} r={9} fill="#ff9aa8" opacity={0.6 * (1 - hielo)} />
      <circle cx={60} cy={-82} r={9} fill="#ff9aa8" opacity={0.6 * (1 - hielo)} />
      {hielo > 0.3 &&
        [
          [-60, -70],
          [30, -90],
          [-20, -30],
          [60, -40],
          [-45, -120],
        ].map(([x, y], i) => <path key={i} d={`M ${x - 8} ${y} L ${x + 8} ${y} M ${x} ${y - 8} L ${x} ${y + 8}`} stroke="#ffffff" strokeWidth={3} opacity={hielo} />)}
    </g>
  );
};

/** Bloque de hielo alrededor de la rana; base en (0,0). k: 0..1 tamaño/opacidad. */
const Cubo: React.FC<{ k: number }> = ({ k }) => (
  <g opacity={Math.min(1, k * 1.2)} strokeLinejoin="round">
    <rect x={-125} y={-195} width={250} height={210} rx={26} fill="rgba(200,235,255,0.42)" stroke="#e8f6ff" strokeWidth={8} />
    <rect x={-125} y={-195} width={250} height={210} rx={26} fill="none" stroke={TINTA} strokeWidth={3} opacity={0.5} />
    <path d="M -95 -170 L -55 -170 M -100 -150 L -100 -110" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" />
    <path d="M 80 -20 L 105 -45" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" />
  </g>
);

/** Corazón con electro: late (rojo) o parado (gris). centro (0,0), ~240 de ancho. */
const Latido: React.FC<{ f: number; vivo: number }> = ({ f, vivo }) => {
  const pulso = vivo > 0.5 ? 1 + Math.max(0, Math.sin(f * 0.5)) * 0.15 : 1;
  const color = mezcla("#9aa0a8", "#e8403a", vivo);
  const pico = vivo > 0.5 ? 46 : 0;
  const x0 = -120;
  const fase = (f * 6) % 240;
  const linea = `M ${x0} 90 L ${x0 + 70} 90 L ${x0 + 90} ${90 - pico} L ${x0 + 105} ${90 + pico * 0.6} L ${x0 + 120} 90 L ${x0 + 240} 90`;
  return (
    <g strokeLinejoin="round">
      <g transform={`scale(${pulso})`}>
        <path d="M 0 40 C -90 -20 -60 -90 0 -50 C 60 -90 90 -20 0 40 Z" fill={color} stroke={TINTA} strokeWidth={LINEA} />
        <path d="M -40 -40 Q -50 -20 -38 -6" stroke="#ffffff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6} />
      </g>
      <rect x={x0 - 10} y={58} width={260} height={64} rx={12} fill="#1a2a22" stroke={TINTA} strokeWidth={4} />
      <path d={linea} stroke={vivo > 0.5 ? "#6aff8a" : "#ff6a5a"} strokeWidth={6} fill="none" />
      {vivo > 0.5 && <circle cx={x0 + fase} cy={90} r={6} fill="#c8ffd2" />}
    </g>
  );
};

/** Termómetro bajo cero; base en (0,0), 260 de alto. */
const Termometro: React.FC = () => (
  <g strokeLinejoin="round">
    <rect x={-22} y={-260} width={44} height={220} rx={22} fill="#ffffff" stroke={TINTA} strokeWidth={LINEA} />
    <rect x={-10} y={-100} width={20} height={70} fill="#4aa8e8" />
    <circle cx={0} cy={-30} r={34} fill="#4aa8e8" stroke={TINTA} strokeWidth={LINEA} />
    {[-230, -200, -170, -140, -110].map((y) => (
      <path key={y} d={`M 8 ${y} L 20 ${y}`} stroke={TINTA} strokeWidth={4} />
    ))}
  </g>
);

/** Célula con azúcar: círculo con cubitos blancos dentro; centro (0,0), r 60. lleno: 0..1. */
const Celula: React.FC<{ lleno: number; f: number; i: number }> = ({ lleno, f, i }) => {
  const n = Math.round(lleno * 7);
  return (
    <g>
      <circle r={60} fill="rgba(255,210,150,0.55)" stroke={TINTA} strokeWidth={5} />
      <circle r={16} cx={-8} cy={-6} fill="#d98a5a" opacity={0.6} />
      {Array.from({ length: n }).map((_, j) => {
        const a = j * 0.9 + i + f * 0.03;
        return <rect key={j} x={Math.cos(a) * 34 - 8} y={Math.sin(a) * 30 - 8} width={16} height={16} rx={3} fill="#ffffff" stroke={TINTA} strokeWidth={2.5} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- planos
// 1. El lago helado: «En los bosques de Alaska vive una rana que hace algo imposible: cada invierno se congela.»
const SeCongela: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.56, zoom: 1.25 + t * 0.12 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const titulo = pro(0.5, 0.33, 0.1);
  const rana = pro(0.5, 0.88, 0.78);
  const kR = escalaDe(rana, 0.12, 160);
  const cong = E("congela") - 4;
  const hielo = suave(f, cong, cong + 14, Easing.inOut(Easing.cubic));
  const kc = rebote(f, cong + 4, 10);
  const salto = hielo > 0 ? 0 : Math.max(0, Math.sin(((f % 40) / 40) * Math.PI)) * (f % 80 < 40 ? 1 : 0);
  const kImp = rebote(f, E("imposible") - 2, 10);
  const rot = pro(0.5, 0.42, 0.3);
  return (
    <>
      <Fondo nombre="lago" encuadre={encuadre} />
      <TextoEscena x={titulo.x} y={titulo.y} tam={titulo.px * 0.04} color="#ffffff">
        ALASKA
      </TextoEscena>
      {kImp > 0 && hielo < 0.5 && (
        <TextoEscena x={rot.x} y={rot.y} tam={rot.px * 0.03 * kImp} color="#ffd36a" giro={-4}>
          ¡IMPOSIBLE!
        </TextoEscena>
      )}
      {hielo >= 0.5 && (
        <TextoEscena x={rot.x} y={rot.y} tam={rot.px * 0.034 * kc} color="#8fd0ff" giro={-4}>
          ¡CONGELADA!
        </TextoEscena>
      )}
      <Svg>
        <g transform={`translate(${rana.x} ${rana.y - salto * rana.px * 0.06}) scale(${kR})`}>
          <Rana hielo={hielo} f={f} />
          {kc > 0 && (
            <g transform={`scale(${kc})`} style={{ transformOrigin: "0 0" }}>
              <Cubo k={kc} />
            </g>
          )}
        </g>
      </Svg>
      <Impacto x={rana.x} y={rana.y - rana.px * 0.06} t={(f - cong - 4) / 10} tam={rana.px * 0.14} color="#e8f6ff" />
      <Copos n={60} velocidad={1} color="#ffffff" tam={4} />
    </>
  );
};

// 2. Primer plano: «Su corazón deja de latir, no respira y dos tercios de su cuerpo se convierten en hielo.»
const SinLatido: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.66, zoom: 1.45 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const rana = pro(0.5, 0.93, 0.82);
  const kR = escalaDe(rana, 0.13, 160);
  const corazon = pro(0.5, 0.66, 0.5);
  const kH = escalaDe(corazon, 0.15, 240);
  const para = E("latir");
  const vivo = 1 - suave(f, para - 4, para + 4, lineal);
  const kResp = rebote(f, E("respira") - 2, 8);
  const kHielo = rebote(f, E("dos") - 2, 10);
  const lleno = suave(f, E("dos"), E("hielo") + 4, Easing.out(Easing.cubic));
  const barra = pro(0.5, 0.66, 0.5);
  const rotulo = pro(0.5, 0.6, 0.45);
  return (
    <>
      <Fondo nombre="lago" encuadre={encuadre} desenfoque={2} />
      <Svg>
        <g transform={`translate(${rana.x} ${rana.y}) scale(${kR})`}>
          <Rana hielo={1} f={f} />
          <Cubo k={1} />
        </g>
        {kHielo <= 0 && (
          <g transform={`translate(${corazon.x} ${corazon.y}) scale(${kH})`}>
            <Latido f={f} vivo={vivo} />
          </g>
        )}
        {kHielo > 0 && (
          <g transform={`translate(${barra.x} ${barra.y}) scale(${escalaDe(barra, 0.05, 100) * kHielo})`}>
            <rect x={-200} y={-30} width={400} height={60} rx={30} fill="#1a2a3a" stroke={TINTA} strokeWidth={6} />
            <rect x={-192} y={-22} width={384 * 0.66 * lleno} height={44} rx={22} fill="#8fd0ff" />
          </g>
        )}
      </Svg>
      {kResp > 0 && kHielo <= 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y - rotulo.px * 0.06} tam={rotulo.px * 0.022 * kResp} color="#ff8a7a" giro={-4}>
          SIN LATIDO · SIN AIRE
        </TextoEscena>
      )}
      {kHielo > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y - rotulo.px * 0.03} tam={rotulo.px * 0.032 * kHielo} color="#8fd0ff" giro={-4}>
          ⅔ HIELO
        </TextoEscena>
      )}
      <Copos n={40} velocidad={0.6} color="#ffffff" tam={3} />
    </>
  );
};

// 3. El invierno pasa: «Aguanta así hasta siete meses, a dieciocho grados bajo cero.»
const Meses: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.56, zoom: 1.25 + t * 0.12 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const rana = pro(0.44, 0.88, 0.78);
  const kR = escalaDe(rana, 0.11, 160);
  const mes = Math.max(1, Math.round(interpolate(f, [E("Aguanta"), E("meses")], [1, 7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const rotulo = pro(0.5, 0.36, 0.2);
  const kT = rebote(f, E("dieciocho") - 2, 10);
  const term = pro(0.68, 0.88, 0.78);
  const rT = pro(0.5, 0.43, 0.3);
  return (
    <>
      <Fondo nombre="lago" encuadre={encuadre} />
      <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.04} color="#ffffff" giro={-3}>
        MES {mes}
      </TextoEscena>
      <Svg>
        <g transform={`translate(${rana.x} ${rana.y}) scale(${kR})`}>
          <Rana hielo={1} f={f} />
          <Cubo k={1} />
        </g>
        {kT > 0 && (
          <g transform={`translate(${term.x} ${term.y}) scale(${escalaDe(term, 0.1, 260) * kT})`}>
            <Termometro />
          </g>
        )}
      </Svg>
      {kT > 0 && (
        <TextoEscena x={rT.x} y={rT.y} tam={rT.px * 0.034 * kT} color="#8fd0ff" giro={4}>
          −18 °C
        </TextoEscena>
      )}
      <Copos n={90} velocidad={1.6} color="#ffffff" tam={4} />
    </>
  );
};

// 4. El laboratorio: «Su truco: llena sus células de azúcar para que el hielo no las rompa.»
const Azucar: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.58, zoom: 1.3 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const rotulo = pro(0.5, 0.4, 0.3);
  const kTr = rebote(f, E("truco") - 2, 10);
  const lleno = suave(f, E("azúcar") - 4, E("rompa"), Easing.out(Easing.cubic));
  const kA = rebote(f, E("azúcar") - 2, 10);
  const cient = pro(0.32, 0.92, 0.8);
  const lamp = pro(0.12, 0.2, 0.3);
  const centro = pro(0.56, 0.54, 0.5);
  const kC = escalaDe(centro, 0.085, 120);
  const kOk = rebote(f, E("rompa") - 2, 10);
  return (
    <>
      <Fondo nombre="despacho" encuadre={encuadre} bloom={0.65} />
      <Halo x={lamp.x} y={lamp.y} r={lamp.px * 0.08} semilla={1} />
      {kTr > 0 && kA <= 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.036 * kTr} color="#ffd36a" giro={-4}>
          SU TRUCO…
        </TextoEscena>
      )}
      {kA > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.04 * kA} color="#ffffff" giro={-4}>
          ¡AZÚCAR!
        </TextoEscena>
      )}
      <Svg>
        {[
          [-1, -0.6],
          [1, -0.6],
          [0, 0.4],
          [-1.1, 1.3],
          [1.1, 1.3],
        ].map(([dx, dy], i) => (
          <g key={i} transform={`translate(${centro.x + dx * kC * 105} ${centro.y + dy * kC * 110 + Math.sin(f * 0.08 + i) * kC * 8}) scale(${kC * rebote(f, 4 + i * 3, 8)})`}>
            <Celula lleno={lleno} f={f} i={i} />
          </g>
        ))}
      </Svg>
      {kOk > 0 && (
        <TextoEscena x={centro.x - kC * 30} y={centro.y + kC * 250} tam={centro.px * 0.024 * kOk} color="#6aff8a" giro={3}>
          ✔ NO SE ROMPEN
        </TextoEscena>
      )}
      <Muneco id="r4" x={cient.x} y={cient.y} escala={escalaMuneco(cient, 0.22)} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: kA > 0 ? "feliz" : "chulo", mira: 1, manoB: { x: 140, y: -330 }, parpadeo: 6 }} />
    </>
  );
};

// 5. La primavera: «Y en primavera se descongela, su corazón vuelve a latir… y se va saltando como si nada.»
const Primavera: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.64, zoom: 1.4 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre, 0.7);
  const derrite = suave(f, E("descongela") - 6, E("descongela") + 14, Easing.inOut(Easing.cubic));
  const late = E("latir", 1) - 2;
  const vivo = suave(f, late, late + 6, lineal);
  const salta = E("saltando") - 2;
  const avance = suave(f, salta, dur, lineal);
  const fase = f >= salta ? ((f - salta) % 18) / 18 : 0;
  const alto = f >= salta ? Math.sin(fase * Math.PI) : 0;
  const rana = pro(interpolate(avance, [0, 1], [0.45, 0.78]), interpolate(avance, [0, 1], [0.94, 0.88]), 0.82);
  const kR = escalaDe(rana, 0.12, 160);
  const corazon = pro(0.5, 0.62, 0.5);
  const kH = escalaDe(corazon, 0.13, 240);
  const rotulo = pro(0.5, 0.44, 0.3);
  const kV = rebote(f, late, 10);
  return (
    <>
      <Fondo nombre="camino" encuadre={encuadre} />
      <Svg>
        <g transform={`translate(${rana.x} ${rana.y - alto * rana.px * 0.08}) scale(${kR}) rotate(${alto * -10})`}>
          <Rana hielo={1 - derrite} f={f} feliz={vivo > 0.5} />
          {derrite < 1 && (
            <g transform={`translate(0 ${derrite * 40}) scale(1 ${1 - derrite * 0.7})`}>
              <Cubo k={1 - derrite} />
            </g>
          )}
        </g>
        {derrite > 0.2 && derrite < 1 && <ellipse cx={rana.x} cy={rana.y} rx={kR * 160 * derrite} ry={kR * 20 * derrite} fill="rgba(140,200,255,0.55)" />}
        {vivo > 0 && f < salta + 10 && (
          <g transform={`translate(${corazon.x} ${corazon.y}) scale(${kH * vivo})`}>
            <Latido f={f} vivo={vivo} />
          </g>
        )}
      </Svg>
      {kV > 0 && (
        <TextoEscena x={rotulo.x} y={rotulo.y} tam={rotulo.px * 0.04 * kV} color="#6aff8a" giro={-4}>
          ¡REVIVE!
        </TextoEscena>
      )}
      <Impacto x={rana.x} y={rana.y} t={(f - salta) / 10} tam={rana.px * 0.1} color="#c8ffd2" />
      {f >= salta && <Copos n={40} velocidad={-0.3} color="#ffe27a" tam={3} />}
    </>
  );
};

export const IDEA_14: IdeaDef = {
  id: "14",
  fondos: ["lago", "despacho", "camino"],
  musica: "mischief-maker.mp3",
  planos: [
    { C: SeCongela, empieza: null, entrada: "nada" },
    { C: SinLatido, empieza: "Su corazón", entrada: "barrido" },
    { C: Meses, empieza: "Aguanta", entrada: "barrido" },
    { C: Azucar, empieza: "Su truco", entrada: "barrido" },
    { C: Primavera, empieza: "Y en primavera", entrada: "barrido" },
  ],
  sonidos: [
    { archivo: "pop.wav", en: "rana", vol: 0.6 },
    { archivo: "pop.wav", en: "imposible", vol: 0.7 },
    { archivo: "impacto.wav", en: "congela" },
    { archivo: "tictac.wav", en: "corazón", vol: 0.6, corta: 30 },
    { archivo: "golpe.wav", en: "latir", vol: 0.7 },
    { archivo: "whoosh2.wav", en: "hielo", vol: 0.6 },
    { archivo: "tictac.wav", en: "Aguanta", vol: 0.5, corta: 50 },
    { archivo: "whoosh.wav", en: "dieciocho", vol: 0.6 },
    { archivo: "ding.wav", en: "azúcar", vol: 0.8 },
    { archivo: "pop.wav", en: "rompa", vol: 0.7 },
    { archivo: "chapuzon.wav", en: "descongela", vol: 0.6 },
    { archivo: "ding.wav", en: "latir", vez: 1, vol: 0.7 },
    { archivo: "balon.wav", en: "saltando", vol: 0.6 },
    { archivo: "aplausos.wav", en: "nada", vol: 0.5 },
  ],
};
