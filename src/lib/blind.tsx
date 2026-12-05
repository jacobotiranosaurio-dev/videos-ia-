import React from "react";
import { C, FONT, useSec } from "./core";
import { Limb } from "./bath";

const INK = C.ink;

// ---------- Persona ciega, cuerpo entero (de perfil, mirando a la derecha) ----------
// Gafas oscuras + bastón blanco con bandas rojas en la mano trasera (siempre visible, nunca "asomando" bajo la ropa).
// pose: roll = sujeta un rollo de papel · sniff = acerca un trozo de papel a la nariz · proud = pulgar arriba
export const BlindPerson: React.FC<{
  size?: number;
  pose?: "roll" | "sniff" | "proud";
  nod?: number; // 0..1 intensidad del asentimiento ("sí, sí")
  shirt?: string;
  pants?: string;
  hair?: string;
  skin?: string;
}> = ({ size = 760, pose = "roll", nod = 0, shirt = "#FF8A3D", pants = "#2E3A6E", hair = "#5A3A22", skin = "#E8B48A" }) => {
  const t = useSec();
  const sway = Math.sin(t * 2) * 1.2;
  const shirtDark = "#D96A22";
  const headRot = (pose === "sniff" ? -8 : 0) + Math.sin(t * 14) * 7 * nod;
  // brazo delantero: hombro -> codo -> mano
  const front: [number, number][] =
    pose === "sniff" ? [[126, 196], [174, 216], [176, 132]] : pose === "proud" ? [[126, 196], [172, 228], [180, 160]] : [[126, 196], [146, 262], [190, 236]];
  const hand = front[2];
  return (
    <svg width={size * 0.5} height={size} viewBox="-10 0 260 520" style={{ overflow: "visible" }}>
      <g transform={`rotate(${sway} 115 505)`}>
        {/* bastón blanco (en la mano trasera, por detrás del cuerpo) */}
        <g transform={`rotate(${Math.sin(t * 2.4) * 2} 60 302)`}>
          <path d="M60 302 L30 492" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d="M60 302 L30 492" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
          <path d="M37.5 444.5 L33.3 471" stroke="#E8303A" strokeWidth={7} />
          <path d="M44 403 L41 422" stroke="#E8303A" strokeWidth={7} />
          <circle cx={30} cy={492} r={6} fill={INK} />
        </g>
        {/* brazo trasero: manga + antebrazo + mano que sujeta el bastón */}
        <Limb pts={[[96, 200], [80, 254]]} w={26} color={shirtDark} />
        <Limb pts={[[80, 254], [62, 298]]} w={18} color={skin} />
        <circle cx={60} cy={302} r={13} fill={skin} stroke={INK} strokeWidth={5} />
        {/* piernas */}
        <Limb pts={[[96, 330], [92, 478]]} w={34} color="#26305E" />
        <Limb pts={[[128, 330], [134, 478]]} w={34} color={pants} />
        {/* zapatos */}
        <path d="M70 476 Q70 462 92 462 L112 462 Q126 464 126 478 L126 492 L70 492Z" fill="#1B1033" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M118 476 Q118 462 140 462 L160 462 Q178 466 180 480 L180 492 L118 492Z" fill="#2A2245" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* cadera / pantalón + cinturón */}
        <path d="M72 300 L156 300 L158 342 Q115 352 70 342Z" fill={pants} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={70} y={298} width={88} height={14} rx={6} fill="#6B4A2E" stroke={INK} strokeWidth={5} />
        {/* torso (camiseta) */}
        <path d="M74 304 C70 250 70 205 84 186 Q114 166 146 186 C158 205 160 250 156 304 Q115 314 74 304Z" fill={shirt} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M100 178 Q114 192 130 178" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* cuello */}
        <rect x={104} y={140} width={22} height={42} rx={6} fill={skin} stroke={INK} strokeWidth={6} />
        {/* cabeza */}
        <g transform={`rotate(${headRot} 115 140)`}>
          <circle cx={114} cy={92} r={54} fill={skin} stroke={INK} strokeWidth={8} />
          <path d="M164 92 Q178 100 166 110" fill={skin} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={92} cy={98} rx={11} ry={15} fill={skin} stroke={INK} strokeWidth={5} />
          <path d="M92 92 Q97 98 92 104" stroke={INK} strokeWidth={3} fill="none" />
          <path d="M60 100 Q52 52 98 38 Q142 28 166 62 Q170 74 160 72 Q134 60 112 66 Q100 70 98 86 Q86 82 78 96 Q70 104 60 100Z" fill={hair} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {/* gafas oscuras: patilla + cristal */}
          <path d="M100 86 L136 84" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <circle cx={146} cy={87} r={16} fill="#1B1033" stroke={INK} strokeWidth={5} />
          <path d="M139 80 Q144 76 150 78" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
          {/* ceja (por encima de las gafas) */}
          <path d={pose === "sniff" ? "M132 62 L154 58" : "M132 66 L154 64"} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {/* boca */}
          {pose === "proud" ? (
            <path d="M132 118 Q146 140 160 116 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          ) : pose === "sniff" ? (
            <ellipse cx={148} cy={124} rx={6} ry={5} fill={INK} />
          ) : (
            <path d="M134 122 Q146 132 158 120" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          )}
          <ellipse cx={128} cy={110} rx={9} ry={5} fill="#F49A8A" opacity={0.6} />
        </g>
        {/* brazo delantero: manga + antebrazo */}
        <Limb pts={[front[0], front[1]]} w={28} color={shirt} />
        <Limb pts={[front[1], front[2]]} w={19} color={skin} />
        {/* objeto en la mano (detrás de los dedos) */}
        {pose === "roll" && (
          <g transform={`translate(${hand[0] + 8} ${hand[1] - 34})`}>
            <rect x={0} y={0} width={48} height={60} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />
            <ellipse cx={24} cy={0} rx={24} ry={8} fill="#F4F7FB" stroke={INK} strokeWidth={5} />
            <ellipse cx={24} cy={0} rx={8} ry={3} fill="#C9B79C" stroke={INK} strokeWidth={3} />
            <path d="M48 40 Q60 56 52 76 L40 74" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        )}
        {pose === "sniff" && (
          <g transform={`rotate(-12 ${hand[0]} ${hand[1]})`}>
            <rect x={hand[0] + 2} y={hand[1] - 46} width={34} height={44} rx={4} fill="#fff" stroke={INK} strokeWidth={4} />
            <path d={`M${hand[0] + 8} ${hand[1] - 34} l22 0 M${hand[0] + 8} ${hand[1] - 22} l22 0`} stroke="#C5D3E0" strokeWidth={3} />
          </g>
        )}
        {/* mano */}
        <circle cx={hand[0]} cy={hand[1]} r={13} fill={skin} stroke={INK} strokeWidth={5} />
        {pose === "proud" && <rect x={hand[0] - 6} y={hand[1] - 34} width={12} height={26} rx={6} fill={skin} stroke={INK} strokeWidth={4} />}
      </g>
    </svg>
  );
};

// ---------- Hoja de papel higiénico (con perforado) ----------
export const PaperSheet: React.FC<{ w?: number; h?: number; wet?: number; glow?: boolean; label?: string; color?: string }> = ({ w = 320, h = 400, wet = 0, glow = false, label, color = "#fff" }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", overflow: "visible" }}>
      <rect x={4} y={4} width={w - 8} height={h - 8} rx={14} fill={color} stroke={INK} strokeWidth={8} />
      {[0.33, 0.66].map((p) => (
        <path key={p} d={`M14 ${h * p} L${w - 14} ${h * p}`} stroke="#B9C6D3" strokeWidth={5} strokeDasharray="10 10" />
      ))}
      {/* relieve del papel */}
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={30 + ((i * 53) % (w - 60))} cy={30 + ((i * 97) % (h - 60))} r={4} fill="#E6ECF2" />
      ))}
      {wet > 0 && <ellipse cx={w * 0.45} cy={h * 0.55} rx={w * 0.3 * wet} ry={h * 0.18 * wet} fill="#9FD4F5" opacity={0.6} />}
      {glow && <rect x={4} y={4} width={w - 8} height={h - 8} rx={14} fill="none" stroke={C.mint} strokeWidth={10} />}
    </svg>
    {label && (
      <div style={{ position: "absolute", left: 0, right: 0, top: -64, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{label}</div>
    )}
  </div>
);

// ---------- Bidé ----------
export const Bidet: React.FC<{ size?: number; water?: number }> = ({ size = 380, water = 0 }) => {
  const t = useSec();
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 400 320" style={{ overflow: "visible" }}>
      {/* pie */}
      <path d="M118 220 L104 300 L296 300 L282 220Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* grifo */}
      <rect x={186} y={70} width={28} height={70} rx={8} fill="#B8C2CC" stroke={INK} strokeWidth={6} />
      <path d="M200 76 Q200 40 250 44 L262 44" stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d="M200 76 Q200 40 250 44 L262 44" stroke="#D5DDE5" strokeWidth={12} fill="none" strokeLinecap="round" />
      <rect x={150} y={96} width={30} height={20} rx={8} fill="#9FB0C0" stroke={INK} strokeWidth={5} />
      {/* taza */}
      <rect x={96} y={290} width={208} height={18} rx={9} fill="#D5DDE5" stroke={INK} strokeWidth={6} />
      <ellipse cx={200} cy={190} rx={170} ry={74} fill="#fff" stroke={INK} strokeWidth={8} />
      <ellipse cx={200} cy={192} rx={132} ry={50} fill="#DDEFF8" stroke={INK} strokeWidth={6} />
      {/* chorro de agua */}
      {water > 0 && (
        <g opacity={Math.min(1, water * 1.5)}>
          <path d={`M266 52 Q ${300 + 20 * water} ${60 - 30 * water} 300 ${180}`} stroke="#4CC9F0" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M266 52 Q ${300 + 20 * water} ${60 - 30 * water} 300 ${180}`} stroke="#fff" strokeWidth={4} fill="none" strokeDasharray="14 18" strokeDashoffset={-t * 160} />
          {[0, 1, 2, 3].map((i) => {
            const p = (t * 1.8 + i / 4) % 1;
            return <circle key={i} cx={300 + Math.cos(i * 2) * 50 * p} cy={185 - 30 * p + 60 * p * p} r={8 * (1 - p) + 2} fill="#7FD3FF" stroke={INK} strokeWidth={2} />;
          })}
        </g>
      )}
    </svg>
  );
};

// ---------- Paquete de toallitas (genérico) ----------
export const Wipes: React.FC<{ size?: number; pull?: number }> = ({ size = 340, pull = 0 }) => {
  const t = useSec();
  const up = pull * (60 + Math.sin(t * 5) * 6);
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 400 320" style={{ overflow: "visible" }}>
      {/* toallita saliendo */}
      <path d={`M170 ${120 - up} Q200 ${90 - up} 232 ${118 - up} L236 150 L166 150Z`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={20} y={120} width={360} height={190} rx={50} fill="#4CC9F0" stroke={INK} strokeWidth={8} />
      <rect x={130} y={110} width={140} height={60} rx={24} fill="#2A9BD0" stroke={INK} strokeWidth={7} />
      <rect x={160} y={128} width={80} height={22} rx={11} fill="#1B6E99" stroke={INK} strokeWidth={4} />
      <text x={200} y={238} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">TOALLITAS</text>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={80 + i * 120} cy={280} r={10} fill="#fff" opacity={0.6} />
      ))}
    </svg>
  );
};
