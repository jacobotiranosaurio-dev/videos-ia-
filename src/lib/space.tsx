import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, useSec } from "./core";

const INK = C.ink;

// ---------- Fondo de estrellas ----------
export const Starfield: React.FC<{ tint?: string; speed?: number }> = ({ tint = "#070B24", speed = 1 }) => {
  const t = useSec();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #1B2260 0%, ${tint} 70%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 120 }, (_, i) => {
          const x = (i * 137.5) % 1080;
          const y = (((i * 241.3) % 1920) - t * 40 * speed * (1 + (i % 3))) % 1920;
          return <circle key={i} cx={x} cy={(y + 1920) % 1920} r={1 + (i % 3)} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Júpiter (bandas + Gran Mancha Roja) ----------
export const Jupiter: React.FC<{ size?: number }> = ({ size = 900 }) => {
  const t = useSec();
  const bands = ["#E9D3B0", "#C98B5A", "#F1E2C6", "#B5713F", "#E7C9A0", "#A8653A", "#F0DDBE", "#C4844F", "#E5CDA6"];
  const off = (t * 30) % 200;
  return (
    <svg width={size} height={size} viewBox="0 0 400 400">
      <defs>
        <clipPath id="jup">
          <circle cx={200} cy={200} r={190} />
        </clipPath>
        <radialGradient id="jshade" cx="35%" cy="35%" r="75%">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </radialGradient>
      </defs>
      <g clipPath="url(#jup)">
        {bands.map((c, i) => (
          <path key={i} d={`M-200 ${i * 46 - 10} Q0 ${i * 46 - 18 + Math.sin(i) * 6} 200 ${i * 46 - 10} T600 ${i * 46 - 10} L600 ${i * 46 + 46} L-200 ${i * 46 + 46}Z`} fill={c} transform={`translate(${(i % 2 ? off : -off) * 0.3} 0)`} />
        ))}
        <ellipse cx={260 - ((t * 6) % 40)} cy={250} rx={46} ry={26} fill="#C2452D" stroke="#8E2E1E" strokeWidth={5} />
        <ellipse cx={260 - ((t * 6) % 40)} cy={250} rx={26} ry={13} fill="#D86A4B" />
        <circle cx={200} cy={200} r={190} fill="url(#jshade)" />
      </g>
      <circle cx={200} cy={200} r={190} fill="none" stroke={INK} strokeWidth={8} />
    </svg>
  );
};

// ---------- Astronauta, cuerpo entero (de frente, cayendo) ----------
const Limb: React.FC<{ pts: [number, number][]; w: number; color: string }> = ({ pts, w, color }) => {
  const d = "M" + pts.map((p) => p.join(" ")).join(" L");
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + 10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};
export const Astronaut: React.FC<{ size?: number; squash?: number; mood?: "wow" | "scared" | "ok" | "exhale" | "bubbles" | "faint" | "puff"; flail?: boolean; heat?: number; helmet?: boolean; puff?: number; holdHelmet?: number }> = ({ size = 420, squash = 0, mood = "wow", flail = true, heat = 0, helmet = true, puff = 0, holdHelmet = 0 }) => {
  const t = useSec();
  const f = flail ? Math.sin(t * 7) * 10 : 0;
  const suit = heat > 0 ? `rgb(${240}, ${Math.round(240 - heat * 120)}, ${Math.round(245 - heat * 190)})` : "#F2F4F8";
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 320 400" style={{ overflow: "visible", transform: `scale(${1 + squash * 0.25 + puff * 0.18}, ${1 - squash * 0.35 + puff * 0.04})`, transformOrigin: "50% 100%" }}>
      {/* mochila */}
      <rect x={100} y={130} width={120} height={120} rx={22} fill="#B8C2CC" stroke={INK} strokeWidth={8} />
      {/* piernas */}
      <Limb pts={[[135, 270], [110 - f * 0.5, 330], [95 - f, 380]]} w={36} color={suit} />
      <Limb pts={[[185, 270], [210 + f * 0.5, 330], [225 + f, 380]]} w={36} color={suit} />
      <ellipse cx={92 - f} cy={388} rx={30} ry={16} fill="#5B6577" stroke={INK} strokeWidth={6} />
      <ellipse cx={228 + f} cy={388} rx={30} ry={16} fill="#5B6577" stroke={INK} strokeWidth={6} />
      {/* brazos (en alto, agitándose) */}
      <Limb pts={[[112, 165], [70, 120 + f], [52, 70 + f * 1.5]]} w={32} color={suit} />
      <Limb pts={[[208, 165], [250, 120 - f], [268, 70 - f * 1.5]]} w={32} color={suit} />
      <circle cx={52} cy={64 + f * 1.5} r={20} fill="#F2B544" stroke={INK} strokeWidth={6} />
      <circle cx={268} cy={64 - f * 1.5} r={20} fill="#F2B544" stroke={INK} strokeWidth={6} />
      {/* torso */}
      <rect x={105} y={150} width={110} height={135} rx={36} fill={suit} stroke={INK} strokeWidth={8} />
      <rect x={128} y={190} width={64} height={40} rx={10} fill="#4C6FFF" stroke={INK} strokeWidth={5} />
      <circle cx={145} cy={210} r={6} fill={C.coral} />
      <circle cx={175} cy={210} r={6} fill={C.mint} />
      <rect x={105} y={265} width={110} height={16} rx={6} fill="#B8C2CC" stroke={INK} strokeWidth={5} />
      {helmet ? (
        <>
          {/* casco */}
          <circle cx={160} cy={100} r={66} fill={suit} stroke={INK} strokeWidth={8} />
          <ellipse cx={160} cy={104} rx={48} ry={40} fill="#20294F" stroke={INK} strokeWidth={6} />
          <circle cx={160} cy={108} r={30} fill="#F2C29B" />
          <Face mood={mood} cx={160} cy={108} k={0.6} />
          <path d="M126 82 Q140 66 160 64" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
        </>
      ) : (
        <>
          {/* anillo del cuello del traje */}
          <ellipse cx={160} cy={152} rx={52} ry={14} fill="#B8C2CC" stroke={INK} strokeWidth={7} />
          {/* cabeza al aire */}
          <circle cx={160} cy={100 + (mood === "faint" ? 6 : 0)} r={52 + puff * 8} fill="#F2C29B" stroke={INK} strokeWidth={8} />
          <path d={`M${108 - puff * 8} 96 Q110 44 160 42 Q212 44 ${212 + puff * 8} 96 Q190 70 160 72 Q130 70 ${108 - puff * 8} 96Z`} fill="#3B2A20" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={104 - puff * 8} cy={106} rx={9} ry={13} fill="#F2C29B" stroke={INK} strokeWidth={5} />
          <ellipse cx={216 + puff * 8} cy={106} rx={9} ry={13} fill="#F2C29B" stroke={INK} strokeWidth={5} />
          <Face mood={mood} cx={160} cy={108 + (mood === "faint" ? 6 : 0)} k={1} puff={puff} />
        </>
      )}
      {/* casco en la mano (cuando se lo quita) */}
      {holdHelmet > 0 && (
        <g transform={`translate(${268 + holdHelmet * 10} ${40 - holdHelmet * 30}) rotate(${holdHelmet * 25})`}>
          <circle r={50} fill={suit} stroke={INK} strokeWidth={7} />
          <ellipse cx={4} cy={4} rx={36} ry={30} fill="#20294F" stroke={INK} strokeWidth={5} />
          <path d="M-22 -18 Q-10 -32 6 -34" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      )}
    </svg>
  );
};


// ---------- Caras (reutilizable dentro y fuera del casco) ----------
const Face: React.FC<{ mood: string; cx: number; cy: number; k: number; puff?: number }> = ({ mood, cx, cy, k, puff = 0 }) => {
  const t = useSec();
  const ex = 16 * k + puff * 4;
  if (mood === "faint")
    return (
      <g>
        {[-1, 1].map((d) => (
          <path key={d} d={`M${cx + d * ex - 7 * k} ${cy - 10 * k} l${14 * k} ${14 * k} M${cx + d * ex + 7 * k} ${cy - 10 * k} l${-14 * k} ${14 * k}`} stroke={INK} strokeWidth={5 * k + 1} strokeLinecap="round" />
        ))}
        <path d={`M${cx - 10 * k} ${cy + 22 * k} Q${cx} ${cy + 16 * k} ${cx + 10 * k} ${cy + 22 * k}`} stroke={INK} strokeWidth={5 * k + 1} fill="none" strokeLinecap="round" />
      </g>
    );
  const eyes = (
    <>
      <circle cx={cx - ex} cy={cy - 4 * k} r={mood === "scared" || mood === "bubbles" ? 8 * k : 6 * k} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={cx + ex} cy={cy - 4 * k} r={mood === "scared" || mood === "bubbles" ? 8 * k : 6 * k} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={cx - ex} cy={cy - 4 * k} r={3.5 * k} fill={INK} />
      <circle cx={cx + ex} cy={cy - 4 * k} r={3.5 * k} fill={INK} />
    </>
  );
  if (mood === "exhale")
    return (
      <g>
        {eyes}
        <ellipse cx={cx} cy={cy + 20 * k} rx={7 * k} ry={6 * k} fill={INK} />
        {[0, 1, 2].map((i) => {
          const p = ((t * 1.2 + i / 3) % 1);
          return <circle key={i} cx={cx + 20 * k + p * 70} cy={cy + 20 * k - p * 30} r={(6 + p * 14) * k} fill="#DDEBFF" opacity={1 - p} stroke={INK} strokeWidth={2} />;
        })}
      </g>
    );
  if (mood === "bubbles")
    return (
      <g>
        {eyes}
        <ellipse cx={cx} cy={cy + 20 * k} rx={11 * k} ry={9 * k} fill={INK} />
        {[0, 1, 2, 3].map((i) => {
          const p = ((t * 1.6 + i / 4) % 1);
          return <circle key={i} cx={cx + 6 * k + i * 4 * k + p * 44 * k} cy={cy + 20 * k - p * 14 * k + Math.sin(p * 9 + i) * 3 * k} r={(4 + (i % 2) * 3) * k + 1} fill="#BFE8FF" stroke={INK} strokeWidth={2} opacity={1 - p * 0.7} />;
        })}
      </g>
    );
  if (mood === "puff")
    return (
      <g>
        {eyes}
        <ellipse cx={cx - 26 * k - puff * 6} cy={cy + 12 * k} rx={10 * k} ry={7 * k} fill="#F49A8A" opacity={0.7} />
        <ellipse cx={cx + 26 * k + puff * 6} cy={cy + 12 * k} rx={10 * k} ry={7 * k} fill="#F49A8A" opacity={0.7} />
        <path d={`M${cx - 6 * k} ${cy + 20 * k} L${cx + 6 * k} ${cy + 20 * k}`} stroke={INK} strokeWidth={5 * k + 1} strokeLinecap="round" />
      </g>
    );
  if (mood === "ok")
    return (
      <g>
        {eyes}
        <path d={`M${cx - 12 * k} ${cy + 14 * k} Q${cx} ${cy + 26 * k} ${cx + 12 * k} ${cy + 14 * k}`} stroke={INK} strokeWidth={5 * k + 1} fill="none" strokeLinecap="round" />
      </g>
    );
  return (
    <g>
      {eyes}
      <ellipse cx={cx} cy={cy + 18 * k} rx={7 * k} ry={9 * k} fill={INK} />
    </g>
  );
};

// ---------- Sonda Galileo (escudo térmico + paracaídas) ----------
export const Probe: React.FC<{ size?: number; chute?: boolean; crush?: number; glow?: number }> = ({ size = 260, chute = true, crush = 0, glow = 0 }) => {
  const t = useSec();
  return (
    <svg width={size} height={size * 1.6} viewBox="0 0 200 320" style={{ overflow: "visible" }}>
      {chute && crush < 0.5 && (
        <g transform={`translate(0 ${Math.sin(t * 3) * 4})`}>
          <path d="M20 90 Q100 -10 180 90 Q150 75 125 90 Q100 72 75 90 Q50 75 20 90Z" fill="#FF8A3D" stroke={INK} strokeWidth={6} />
          <path d="M20 90 L90 190 M180 90 L110 190 M75 90 L95 190 M125 90 L105 190" stroke={INK} strokeWidth={3} />
        </g>
      )}
      {glow > 0 && <ellipse cx={100} cy={250} rx={110 * glow} ry={70 * glow} fill="#FF7A1A" opacity={0.5} />}
      <g transform={`translate(100 240) scale(${1 + crush * 0.3}, ${1 - crush * 0.55}) translate(-100 -240)`}>
        <path d="M45 200 L155 200 L170 250 Q100 300 30 250Z" fill="#C9D3DE" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={70} y={180} width={60} height={26} rx={8} fill="#E8B84A" stroke={INK} strokeWidth={6} />
        <path d="M60 230 L140 230" stroke={INK} strokeWidth={4} />
      </g>
    </svg>
  );
};

// ---------- Termómetro ----------
export const Thermo: React.FC<{ value: number; min?: number; max?: number; height?: number; label?: string }> = ({ value, min = -200, max = 300, height = 420, label }) => {
  const k = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const col = value < 0 ? "#5BC0FF" : value < 100 ? "#FFB020" : "#FF3B2F";
  return (
    <div style={{ textAlign: "center", fontFamily: FONT }}>
      <svg width={120} height={height + 90} viewBox={`0 0 120 ${height + 90}`}>
        <rect x={40} y={10} width={40} height={height} rx={20} fill="#fff" stroke={INK} strokeWidth={7} />
        <rect x={50} y={10 + height * (1 - k)} width={20} height={height * k} rx={10} fill={col} />
        <circle cx={60} cy={height + 40} r={40} fill={col} stroke={INK} strokeWidth={7} />
      </svg>
      {label && <div style={{ fontWeight: 900, fontSize: 56, color: col, WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{label}</div>}
    </div>
  );
};

// ---------- Corte de Júpiter por capas ----------
export const JupiterCut: React.FC<{ size?: number; reveal?: number; corePulse?: boolean }> = ({ size = 820, reveal = 1, corePulse = true }) => {
  const t = useSec();
  const layers = [
    { r: 190, c: "#E2B989", l: "GAS" },
    { r: 150, c: "#7FA8D6", l: "HIDRÓGENO LÍQUIDO" },
    { r: 100, c: "#7E8CA8", l: "HIDRÓGENO METÁLICO" },
    { r: 46, c: "#FF6A1A", l: "CENTRO" },
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ overflow: "visible" }}>
      {layers.map((L, i) => {
        const on = reveal >= i / layers.length;
        const pulse = i === 3 && corePulse ? 1 + Math.sin(t * 6) * 0.06 : 1;
        return on ? <circle key={i} cx={200} cy={200} r={L.r * pulse} fill={L.c} stroke={INK} strokeWidth={6} /> : null;
      })}
      {reveal >= 0.75 && <circle cx={200} cy={200} r={70} fill="#FF6A1A" opacity={0.25 + 0.15 * Math.sin(t * 6)} />}
    </svg>
  );
};
