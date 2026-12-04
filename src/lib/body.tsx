import React from "react";
import { C, FONT, useSec } from "./core";

const INK = C.ink;

// ---------- Persona sentada (de perfil) moviendo la pierna ----------
export const SittingPerson: React.FC<{ size?: number; bounce?: number; shirt?: string; mood?: "neutral" | "bored" | "happy" | "awake"; desk?: boolean }> = ({
  size = 620,
  bounce = 1,
  shirt = "#4C6FFF",
  mood = "neutral",
  desk = true,
}) => {
  const t = useSec();
  const b = Math.abs(Math.sin(t * 16)) * 22 * bounce; // rebote del talón
  const blink = t % 3 > 2.88;
  return (
    <svg width={size} height={size} viewBox="0 0 600 600" style={{ overflow: "visible" }}>
      <ellipse cx={300} cy={585} rx={230} ry={14} fill="rgba(0,0,0,0.2)" />
      {/* silla */}
      <rect x={120} y={330} width={190} height={26} rx={10} fill="#8B5A2B" stroke={INK} strokeWidth={7} />
      <rect x={110} y={160} width={26} height={200} rx={10} fill="#8B5A2B" stroke={INK} strokeWidth={7} />
      <path d="M140 356 L130 580 M290 356 L300 580" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      {desk && (
        <g>
          <rect x={390} y={260} width={220} height={22} rx={8} fill="#C9A27A" stroke={INK} strokeWidth={7} />
          <path d="M590 282 L590 580" stroke={INK} strokeWidth={10} />
          <rect x={430} y={210} width={110} height={52} rx={8} fill="#2B2F45" stroke={INK} strokeWidth={6} />
        </g>
      )}
      {/* pierna trasera (quieta) */}
      <path d="M200 330 L360 330 L360 560" stroke="#26305E" strokeWidth={50} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M345 565 L410 565" stroke={INK} strokeWidth={26} strokeLinecap="round" />
      {/* pierna delantera (rebota) */}
      <g transform={`rotate(${-b * 0.35} 200 320)`}>
        <path d={`M200 320 L370 320 L370 ${540}`} stroke="#33407A" strokeWidth={54} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M355 548 L425 548" stroke={INK} strokeWidth={28} strokeLinecap="round" />
      </g>
      {bounce > 0.2 &&
        [0, 1, 2].map((i) => (
          <path key={i} d={`M${440 + i * 18} ${520 - i * 8} q12 ${-14} 0 ${-28}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 16 + i))} />
        ))}
      {/* torso */}
      <path d="M150 340 C140 240 160 170 215 165 C265 160 285 230 280 340Z" fill={shirt} stroke={INK} strokeWidth={8} />
      {/* brazo */}
      <path d="M230 200 Q300 250 400 255" stroke={shirt} strokeWidth={40} fill="none" strokeLinecap="round" />
      <circle cx={405} cy={255} r={20} fill="#F2C29B" stroke={INK} strokeWidth={6} />
      {/* cabeza */}
      <circle cx={225} cy={110} r={62} fill="#F2C29B" stroke={INK} strokeWidth={8} />
      <path d="M163 100 Q165 40 228 45 Q280 50 285 95 Q250 75 210 82 Q185 88 163 100Z" fill="#3B2A20" stroke={INK} strokeWidth={6} />
      {blink ? (
        <path d="M245 112 L262 112" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      ) : mood === "bored" ? (
        <path d="M243 112 L265 112 M243 106 L265 106" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      ) : (
        <circle cx={254} cy={110} r={mood === "awake" ? 9 : 7} fill={INK} />
      )}
      {mood === "happy" || mood === "awake" ? (
        <path d="M245 140 Q262 152 275 136" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : mood === "bored" ? (
        <path d="M248 145 L272 142" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      ) : (
        <path d="M248 142 Q262 146 274 140" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

// ---------- Arteria (tubo con flujo de sangre) ----------
export const Artery: React.FC<{ w?: number; health?: number; flow?: number; label?: string }> = ({ w = 420, health = 1, flow = 1, label }) => {
  const t = useSec();
  const h = 70 + health * 50; // se estrecha si empeora
  const col = health > 0.6 ? "#E8303A" : health > 0.3 ? "#C0505A" : "#8A6A70";
  return (
    <div style={{ width: w, textAlign: "center", fontFamily: FONT }}>
      <svg width={w} height={180} viewBox={`0 0 ${w} 180`}>
        <rect x={10} y={90 - h / 2 - 14} width={w - 20} height={h + 28} rx={(h + 28) / 2} fill="#FFD6D6" stroke={INK} strokeWidth={8} />
        <rect x={24} y={90 - h / 2} width={w - 48} height={h} rx={h / 2} fill={col} />
        {Array.from({ length: 7 }, (_, i) => {
          const x = 30 + (((i / 7 + t * 0.45 * flow) % 1) * (w - 60));
          return <ellipse key={i} cx={x} cy={90 + Math.sin(i * 2) * h * 0.18} rx={16} ry={10} fill="#FF8A95" stroke={INK} strokeWidth={3} opacity={flow > 0.05 ? 1 : 0.4} />;
        })}
      </svg>
      {label && <div style={{ fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill" }}>{label}</div>}
    </div>
  );
};

// ---------- Icono de persona ----------
export const PersonIcon: React.FC<{ size?: number; color?: string; dim?: boolean }> = ({ size = 60, color = C.pink, dim = false }) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 60 78" style={{ opacity: dim ? 0.35 : 1 }}>
    <circle cx={30} cy={18} r={14} fill={color} stroke={INK} strokeWidth={4} />
    <path d="M6 76 Q6 38 30 38 Q54 38 54 76Z" fill={color} stroke={INK} strokeWidth={4} />
  </svg>
);

// ---------- Médico ----------
export const Doctor: React.FC<{ size?: number }> = ({ size = 280 }) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 200 260" style={{ overflow: "visible" }}>
    <path d="M30 260 C30 185 60 160 100 160 C140 160 170 185 170 260Z" fill="#fff" stroke={INK} strokeWidth={8} />
    <path d="M70 168 Q70 220 100 225 Q130 220 130 168" stroke="#3A6BFF" strokeWidth={8} fill="none" />
    <circle cx={100} cy={228} r={12} fill="#3A6BFF" stroke={INK} strokeWidth={5} />
    <circle cx={100} cy={95} r={58} fill="#F2C29B" stroke={INK} strokeWidth={8} />
    <path d="M42 90 Q45 35 100 35 Q155 35 158 90 Q130 60 100 62 Q70 60 42 90Z" fill="#6B4A2E" stroke={INK} strokeWidth={6} />
    <circle cx={80} cy={100} r={7} fill={INK} />
    <circle cx={120} cy={100} r={7} fill={INK} />
    <path d="M82 125 Q100 138 118 125" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    <rect x={125} y={185} width={34} height={34} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />
    <path d="M142 192 L142 212 M132 202 L152 202" stroke="#E8303A" strokeWidth={7} />
  </svg>
);
