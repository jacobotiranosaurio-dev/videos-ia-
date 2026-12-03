import React from "react";
import { C, FONT, useSec } from "./core";

const INK = C.ink;
export const BT = { tile: "#DCEFF7", tile2: "#C5E3EF", porcelain: "#FFFFFF", shade: "#E3E8EF", plume: "#56E04A", water: "#7FD3FF" };

// ---------- Pared de azulejos ----------
export const TileWall: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <div style={{ position: "absolute", inset: 0, background: dark ? "#0B1424" : BT.tile }}>
    <svg width={1080} height={1920} style={{ position: "absolute", opacity: dark ? 0.15 : 1 }}>
      {Array.from({ length: 14 }, (_, r) =>
        Array.from({ length: 8 }, (_, c) => <rect key={`${r}-${c}`} x={c * 140 + (r % 2) * 70 - 70} y={r * 140} width={134} height={134} rx={10} fill={dark ? "#1F2D4A" : BT.tile2} />),
      )}
      <rect x={0} y={1450} width={1080} height={470} fill={dark ? "#141F33" : "#9FB7C9"} />
    </svg>
  </div>
);

// ---------- Váter (vista frontal 3/4) ----------
/** lid: 0 = tapa levantada, 1 = cerrada */
export const Toilet: React.FC<{ size?: number; lid?: number; swirl?: boolean }> = ({ size = 520, lid = 0, swirl = false }) => {
  const t = useSec();
  // la tapa gira alrededor de la bisagra (y=170)
  const lidAngle = (1 - lid) * 1; // 1 = vertical
  const lidH = 40 + (1 - lidAngle) * 0;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 400 460" style={{ overflow: "visible" }}>
      {/* cisterna */}
      <rect x={90} y={20} width={220} height={150} rx={22} fill={BT.porcelain} stroke={INK} strokeWidth={8} />
      <rect x={250} y={50} width={44} height={16} rx={8} fill="#B8C2CC" stroke={INK} strokeWidth={5} />
      {/* tapa levantada: detrás de la taza, apoyada contra la cisterna */}
      {lid < 0.5 && (
        <g>
          <rect x={92} y={70 + lid * 140} width={216} height={190 - lid * 200} rx={70} fill={BT.shade} stroke={INK} strokeWidth={8} />
          <rect x={120} y={92 + lid * 140} width={160} height={Math.max(0, 130 - lid * 200)} rx={50} fill="#F4F7FB" />
        </g>
      )}
      {/* pie */}
      <path d="M140 300 L130 440 L270 440 L260 300Z" fill={BT.porcelain} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* taza */}
      <ellipse cx={200} cy={250} rx={150} ry={70} fill={BT.porcelain} stroke={INK} strokeWidth={8} />
      <ellipse cx={200} cy={250} rx={118} ry={48} fill={BT.water} stroke={INK} strokeWidth={6} />
      {swirl && lid < 0.5 && (
        <g opacity={0.8}>
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={200} cy={250} rx={95 - i * 28} ry={36 - i * 10} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="20 16" transform={`rotate(${t * 300 * (i % 2 ? -1 : 1)} 200 250)`} />
          ))}
        </g>
      )}
      {/* tapa cerrada: encima de la taza */}
      {lid >= 0.5 && (
        <g transform={`translate(0 ${(1 - lid) * -120})`}>
          <ellipse cx={200} cy={238} rx={156} ry={72} fill={BT.shade} stroke={INK} strokeWidth={8} />
          <ellipse cx={200} cy={230} rx={120} ry={46} fill="#F4F7FB" />
        </g>
      )}
    </svg>
  );
};

// ---------- Nube de gotitas (pluma) ----------
/** progress 0..1 controla la altura alcanzada; ox, oy = origen (boca de la taza) en px de pantalla */
export const Plume: React.FC<{ progress: number; ox?: number; oy?: number; height?: number; spread?: number; color?: string; n?: number; leak?: number }> = ({
  progress,
  ox = 540,
  oy = 1250,
  height = 800,
  spread = 320,
  color = BT.plume,
  n = 90,
  leak = 1,
}) => {
  const t = useSec();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {Array.from({ length: Math.round(n * leak) }, (_, i) => {
        const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
        const r2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
        const life = ((t * 0.55 + r1) % 1);
        const h = life * progress * height;
        const x = ox + (r2 - 0.5) * spread * (0.3 + (h / height) * 1.4) + Math.sin(t * 2 + i) * 14;
        const y = oy - h;
        const a = progress > 0 ? 0.25 + 0.6 * (1 - life) : 0;
        return <circle key={i} cx={x} cy={y} r={5 + (i % 4) * 3.5} fill={color} stroke="#1E7A2E" strokeWidth={2} opacity={Math.min(1, a * 1.4)} />;
      })}
      <ellipse cx={ox} cy={oy - progress * height * 0.55} rx={spread * 0.6 * progress} ry={height * 0.35 * progress} fill={color} opacity={0.18} />
    </svg>
  );
};

// ---------- Germen con cara ----------
export const Germ: React.FC<{ size?: number; color?: string; phase?: number }> = ({ size = 120, color = "#8BE04E", phase = 0 }) => {
  const t = useSec();
  const w = Math.sin(t * 5 + phase) * 6;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", transform: `rotate(${w}deg)` }}>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 45} 50 50)`}>
          <path d="M50 14 L50 2" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <circle cx={50} cy={2} r={5} fill={color} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <circle cx={50} cy={50} r={36} fill={color} stroke={INK} strokeWidth={6} />
      <circle cx={38} cy={44} r={7} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={62} cy={44} r={7} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={39} cy={45} r={3} fill={INK} />
      <circle cx={63} cy={45} r={3} fill={INK} />
      <path d="M36 62 Q50 72 64 62" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M30 34 L44 38 M70 34 L56 38" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

// ---------- Cabeza de perfil (para la altura de la cara) ----------
export const HeadSide: React.FC<{ size?: number; disgusted?: boolean }> = ({ size = 220, disgusted = false }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
    <circle cx={100} cy={100} r={78} fill="#F2C29B" stroke={INK} strokeWidth={8} />
    <path d="M24 92 Q26 24 100 22 Q170 24 176 80 Q140 56 96 60 Q50 64 24 92Z" fill="#3B2A20" stroke={INK} strokeWidth={6} />
    <circle cx={128} cy={98} r={9} fill={INK} />
    {disgusted ? (
      <>
        <path d="M112 136 Q130 124 150 138" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M118 80 L140 88" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </>
    ) : (
      <path d="M115 132 Q132 142 150 130" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
    )}
    <path d="M172 104 Q188 112 174 122" fill="#F2C29B" stroke={INK} strokeWidth={6} />
  </svg>
);

// ---------- Objetos del baño ----------
const Spots: React.FC<{ on: number; w: number; h: number; seed: number }> = ({ on, w, h, seed }) => (
  <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
    {Array.from({ length: 10 }, (_, i) => {
      const x = (Math.abs(Math.sin((i + seed) * 9.1)) % 1) * w;
      const y = (Math.abs(Math.sin((i + seed) * 4.7)) % 1) * h;
      return <circle key={i} cx={x} cy={y} r={(5 + (i % 3) * 3) * on} fill={BT.plume} stroke={INK} strokeWidth={2} opacity={0.85} />;
    })}
  </svg>
);

export const BathItem: React.FC<{ kind: "sink" | "towel" | "tap" | "brush"; dirty?: number; size?: number; label?: string }> = ({ kind, dirty = 0, size = 260, label }) => (
  <div style={{ width: size, textAlign: "center", fontFamily: FONT }}>
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 200 200">
        {kind === "sink" && (
          <>
            <path d="M20 80 L180 80 Q180 150 100 150 Q20 150 20 80Z" fill="#fff" stroke={INK} strokeWidth={8} />
            <ellipse cx={100} cy={82} rx={70} ry={14} fill={BT.water} stroke={INK} strokeWidth={5} />
            <rect x={88} y={150} width={24} height={40} fill="#fff" stroke={INK} strokeWidth={7} />
          </>
        )}
        {kind === "towel" && (
          <>
            <rect x={20} y={30} width={160} height={14} rx={7} fill="#B8C2CC" stroke={INK} strokeWidth={6} />
            <path d="M40 40 L160 40 L160 180 L40 180Z" fill="#FF8FB1" stroke={INK} strokeWidth={8} />
            <path d="M40 150 L160 150 M40 162 L160 162" stroke="#fff" strokeWidth={6} />
          </>
        )}
        {kind === "tap" && (
          <>
            <rect x={70} y={120} width={60} height={60} rx={10} fill="#C9D3DE" stroke={INK} strokeWidth={8} />
            <path d="M100 120 L100 70 Q100 40 140 40 L160 40 L160 70" stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M100 120 L100 70 Q100 40 140 40 L160 40 L160 70" stroke="#C9D3DE" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x={60} y={96} width={80} height={16} rx={8} fill="#E8303A" stroke={INK} strokeWidth={5} />
          </>
        )}
        {kind === "brush" && (
          <>
            <path d="M55 100 L145 100 L135 190 L65 190Z" fill="#7FD3FF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <rect x={92} y={10} width={18} height={130} rx={9} fill="#3FBF4C" stroke={INK} strokeWidth={6} transform="rotate(-10 100 100)" />
            <rect x={84} y={8} width={34} height={36} rx={6} fill="#fff" stroke={INK} strokeWidth={5} transform="rotate(-10 100 100)" />
          </>
        )}
      </svg>
      <Spots on={dirty} w={size} h={size} seed={kind.length} />
    </div>
    {label && <div style={{ fontWeight: 900, fontSize: 38, color: "#fff", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill", marginTop: 6 }}>{label}</div>}
  </div>
);

// ---------- Persona de pie, cuerpo entero (de perfil, mirando a la derecha) ----------
export const StandingPerson: React.FC<{ size?: number; disgusted?: boolean; shirt?: string }> = ({ size = 700, disgusted = false, shirt = "#4C6FFF" }) => {
  const t = useSec();
  const sway = Math.sin(t * 2) * 1.5;
  return (
    <svg width={size * 0.42} height={size} viewBox="0 0 210 500" style={{ overflow: "visible" }}>
      <g transform={`rotate(${sway} 105 480)`}>
        {/* piernas */}
        <path d="M88 300 L82 470" stroke="#26305E" strokeWidth={34} strokeLinecap="round" />
        <path d="M118 300 L126 470" stroke="#33407A" strokeWidth={34} strokeLinecap="round" />
        <path d="M70 478 L108 478 M114 478 L152 478" stroke={INK} strokeWidth={18} strokeLinecap="round" />
        {/* torso */}
        <path d="M60 310 C55 230 60 170 105 165 C150 170 155 230 150 310Z" fill={shirt} stroke={INK} strokeWidth={8} />
        {/* brazo trasero */}
        <path d="M80 190 Q60 250 72 300" stroke={shirt} strokeWidth={28} fill="none" strokeLinecap="round" />
        {/* brazo delantero: a la nariz si da asco */}
        {disgusted ? (
          <>
            <path d="M130 190 Q170 160 158 112" stroke={shirt} strokeWidth={28} fill="none" strokeLinecap="round" />
            <circle cx={158} cy={108} r={15} fill="#F2C29B" stroke={INK} strokeWidth={5} />
          </>
        ) : (
          <>
            <path d="M130 190 Q150 250 138 300" stroke={shirt} strokeWidth={28} fill="none" strokeLinecap="round" />
            <circle cx={138} cy={304} r={14} fill="#F2C29B" stroke={INK} strokeWidth={5} />
          </>
        )}
        {/* cuello y cabeza */}
        <rect x={95} y={135} width={22} height={34} fill="#F2C29B" stroke={INK} strokeWidth={5} />
        <circle cx={108} cy={90} r={56} fill="#F2C29B" stroke={INK} strokeWidth={8} />
        <path d="M54 82 Q56 30 108 30 Q158 32 164 76 Q134 58 102 62 Q72 66 54 82Z" fill="#3B2A20" stroke={INK} strokeWidth={6} />
        {disgusted ? (
          <>
            <path d="M120 84 L140 90 M124 92 L140 86" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <path d="M112 124 Q128 112 146 126" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d="M118 70 L142 76" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx={132} cy={88} r={8} fill={INK} />
            <path d="M116 118 Q132 128 148 116" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
};
