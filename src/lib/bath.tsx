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
// Todas las piezas llevan contorno propio (trazo de tinta + relleno) para que nada se "funda" ni asome.
export const Limb: React.FC<{ pts: [number, number][]; w: number; color: string }> = ({ pts, w, color }) => {
  const d = "M" + pts.map((p) => p.join(" ")).join(" L");
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + 10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};
export const StandingPerson: React.FC<{
  size?: number; disgusted?: boolean; pain?: boolean; shirt?: string; shirtDark?: string; pants?: string; hair?: string; skin?: string;
  /** alzacuellos blanco (cura) */ collar?: boolean; /** melena */ longHair?: boolean; /** falda/vestido (color) */ skirt?: string;
  /** barba (color) */ beard?: string; /** túnica/sotana larga (color) */ robe?: string; /** solideo (color) */ cap?: string;
}> = ({
  size = 700,
  disgusted = false,
  pain = false,
  shirt = "#4C6FFF",
  pants = "#2E3A6E",
  hair = "#3B2A20",
  skin = "#F2C29B",
  shirtDark: shirtDarkProp,
  collar = false,
  longHair = false,
  skirt,
  beard,
  robe,
  cap,
}) => {
  const t = useSec();
  const sway = Math.sin(t * 2) * 1.2;
  const blink = !disgusted && !pain && t % 3.3 > 3.18;
  const shirtDark = shirtDarkProp ?? "#3A57D6";
  // brazo delantero: hombro -> codo -> mano
  const front: [number, number][] = disgusted ? [[126, 196], [172, 214], [168, 122]] : pain ? [[126, 196], [106, 250], [82, 282]] : [[126, 196], [134, 256], [138, 312]];
  return (
    <svg width={size * 0.44} height={size} viewBox="0 0 230 520" style={{ overflow: "visible" }}>
      <g transform={`rotate(${sway} 115 505)`}>
        {/* brazo trasero (oculto tras el torso: solo asoma un poco la mano) */}
        <Limb pts={[[96, 200], [90, 258]]} w={26} color={shirtDark} />
        <Limb pts={[[90, 258], [92, 300]]} w={18} color={skin} />
        {/* piernas */}
        <Limb pts={[[96, 330], [92, 478]]} w={34} color={skirt ? "#D9A47E" : "#26305E"} />
        <Limb pts={[[128, 330], [134, 478]]} w={34} color={skirt ? skin : pants} />
        {/* zapatos */}
        <path d="M70 476 Q70 462 92 462 L112 462 Q126 464 126 478 L126 492 L70 492Z" fill="#1B1033" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M118 476 Q118 462 140 462 L160 462 Q178 466 180 480 L180 492 L118 492Z" fill="#2A2245" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* cadera / pantalón (o falda / túnica) */}
        {robe ? (
          <path d="M72 296 L158 296 L176 470 Q115 482 54 470Z" fill={robe} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        ) : skirt ? (
          <path d="M74 296 L156 296 L178 404 Q115 418 52 404Z" fill={skirt} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        ) : (
          <>
            <path d="M72 300 L156 300 L158 342 Q115 352 70 342Z" fill={pants} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <rect x={70} y={298} width={88} height={14} rx={6} fill="#6B4A2E" stroke={INK} strokeWidth={5} />
          </>
        )}
        {/* torso (camiseta) */}
        <path d="M74 304 C70 250 70 205 84 186 Q114 166 146 186 C158 205 160 250 156 304 Q115 314 74 304Z" fill={shirt} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M100 178 Q114 192 130 178" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* cuello */}
        <rect x={104} y={140} width={22} height={42} rx={6} fill={skin} stroke={INK} strokeWidth={6} />
        {collar && (
          <>
            <path d="M96 172 Q115 184 136 172 L136 186 Q115 198 96 186Z" fill={shirt} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <rect x={120} y={172} width={20} height={18} rx={4} fill="#fff" stroke={INK} strokeWidth={4} />
          </>
        )}
        {/* brazo delantero: manga + antebrazo + mano */}
        <Limb pts={[front[0], front[1]]} w={28} color={shirt} />
        <Limb pts={[front[1], front[2]]} w={19} color={skin} />
        <circle cx={front[2][0]} cy={front[2][1]} r={13} fill={skin} stroke={INK} strokeWidth={5} />
        {/* cabeza */}
        <g transform={`rotate(${disgusted ? -6 : 0} 115 140)`}>
          {longHair && <path d="M66 66 Q34 150 62 196 Q92 206 106 170 L104 96Z" fill={hair} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
          <circle cx={114} cy={92} r={54} fill={skin} stroke={INK} strokeWidth={8} />
          {/* nariz */}
          <path d="M164 92 Q178 100 166 110" fill={skin} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {/* oreja */}
          <ellipse cx={92} cy={98} rx={11} ry={15} fill={skin} stroke={INK} strokeWidth={5} />
          <path d="M92 92 Q97 98 92 104" stroke={INK} strokeWidth={3} fill="none" />
          {/* pelo */}
          <path d="M60 100 Q52 52 98 38 Q142 28 166 62 Q170 74 160 72 Q134 60 112 66 Q100 70 98 86 Q86 82 78 96 Q70 104 60 100Z" fill={hair} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {cap && <path d="M80 50 Q112 18 150 46 Q114 34 80 50Z" fill={cap} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
          {beard && <path d="M96 106 Q100 152 134 156 Q166 150 168 112 Q150 132 128 122 Q110 116 96 106Z" fill={beard} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
          {/* ojo, ceja y boca */}
          {disgusted ? (
            <>
              <path d="M132 82 L146 88 L132 94" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M128 70 L150 76" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <path d="M128 128 Q136 120 144 128 Q150 134 156 126" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
              <ellipse cx={130} cy={110} rx={10} ry={6} fill="#9BE06B" opacity={0.6} />
            </>
          ) : pain ? (
            <>
              <path d="M134 82 L148 88 L134 94" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M130 68 L152 74" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <path d="M130 124 Q136 118 142 124 Q148 130 156 122" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d="M156 48 Q164 62 156 68 Q148 62 156 48Z" fill="#7FD3FF" stroke={INK} strokeWidth={3} />
            </>
          ) : (
            <>
              {blink ? <path d="M134 88 L148 88" stroke={INK} strokeWidth={6} strokeLinecap="round" /> : <ellipse cx={141} cy={88} rx={6} ry={8} fill={INK} />}
              <path d="M130 72 L152 70" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <path d="M134 122 Q146 132 158 120" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
              <ellipse cx={128} cy={108} rx={9} ry={5} fill="#F49A8A" opacity={0.6} />
            </>
          )}
        </g>
      </g>
    </svg>
  );
};
