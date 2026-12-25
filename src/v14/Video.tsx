import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { Backdrop, Big, C, Camera, FONT, SceneIn, Tag, clamp, lin, makeWordClock, useSec } from "../lib/core";
import { EyeMascot } from "../lib/chars";
import { Captions, Word } from "../lib/Captions";
import { Stamp } from "../lib/politics";
import { StandingPerson } from "../lib/bath";
import { Tomb } from "../lib/gta";
import wordsJson from "./words.json";

// Voz: Dan (ElevenLabs, generada por el usuario, con sus cambios). words.json = tiempos reales por palabra (Scribe).
const words = wordsJson as Word[];
const W = makeWordClock(words);
const B = (tok: string, n = 1, pre = 0.2) => W(tok, n) - pre;
const END = W("sígueme", 1, true) + 0.8;
export const V14_DURATION = Math.round(END * 30) / 30;

const KEYWORDS = [
  "curas", "mujer", "mujer?", "biblia", "pedro", "papa", "casado", "suegra", "oficial", "dios", "parroquia", "distracciones", "bonita", "dinero",
  "hijos", "heredar", "tierras", "casa", "casados", "misa", "oriente", "normal", "truco", "primero", "luego", "revés", "imposible",
  "enamoras", "sotana", "novia", "norma", "dogma", "cambiarlo", "línea", "opinas", "sígueme",
];

const SCENES = (() => {
  const b = {
    hook: 0,
    pedro: B("san", 1, 0.3),
    oficial: B("versión", 1, 0.3),
    dinero: B("versión", 2, 0.3),
    casados: B("ahora", 1, 0.4),
    truco: B("truco", 1, 0.4),
    enamora: B("ya", 1, 0.4),
    norma: B("realmente", 1, 0.4),
    cierre: B("opinas", 1, 0.5),
  };
  const keys = Object.keys(b) as (keyof typeof b)[];
  return Object.fromEntries(keys.map((k, i) => [k, [b[k], i + 1 < keys.length ? b[keys[i + 1]] : END]])) as Record<keyof typeof b, [number, number]>;
})();
type K = keyof typeof SCENES;
const OVER = 0.25;
const Scene: React.FC<{ k: K; children: React.ReactNode }> = ({ k, children }) => {
  const { fps } = useVideoConfig();
  const [a, b] = SCENES[k];
  return (
    <Sequence name={k} from={Math.round(a * fps)} durationInFrames={Math.max(1, Math.round((b - a + OVER) * fps))}>
      {children}
    </Sequence>
  );
};
const useR = (k: K) => (tok: string, n = 1, end = false) => W(tok, n, end) - SCENES[k][0];
const pop = (t: number, at: number) => {
  const x = Math.max(0, t - at);
  return t < at ? 0 : 1 - Math.exp(-x * 9) * Math.cos(x * 18);
};
const at = (x: number, y: number, children: React.ReactNode, extra = "") => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) ${extra}` }}>{children}</div>
);

// ---------- Personajes (todos de cuerpo entero, StandingPerson) ----------
type PP = React.ComponentProps<typeof StandingPerson>;
const Person: React.FC<{ x: number; feet: number; size: number; flip?: boolean; k?: number; p?: PP }> = ({ x, feet, size, flip = false, k = 1, p = {} }) => (
  <div style={{ position: "absolute", left: x - size * 0.22, top: feet - size * (492 / 520), transform: `scale(${flip ? -k : k}, ${k})`, transformOrigin: "50% 100%" }}>
    <StandingPerson size={size} {...p} />
  </div>
);
const CURA: PP = { shirt: "#23232F", shirtDark: "#15151E", pants: "#1B1B26", hair: "#4A3526", collar: true };
const PEDRO: PP = { shirt: "#B07A45", shirtDark: "#8E5F33", robe: "#B07A45", hair: "#8C8C8C", beard: "#9A9A9A", skin: "#E8B48A" };
const ESPOSA: PP = { shirt: "#FF6FA5", shirtDark: "#E0528A", skirt: "#C2407A", hair: "#5A3A22", longHair: true };
const SUEGRA: PP = { shirt: "#8C6BFF", shirtDark: "#6F50E0", skirt: "#5A3FB8", hair: "#D8D8D8", longHair: true, skin: "#EBC3A0" };
const ORIENTAL: PP = { shirt: "#23232F", shirtDark: "#15151E", robe: "#23232F", hair: "#3B2A20", beard: "#3B2A20", collar: true };
const PAPA: PP = { shirt: "#F4F4F4", shirtDark: "#D9D9D9", robe: "#F4F4F4", hair: "#9A9A9A", cap: "#FFFFFF", collar: false };
const KID1: PP = { shirt: "#3DDC97", shirtDark: "#2BB57B", pants: "#2E3A6E", hair: "#4A3526" };
const KID2: PP = { shirt: "#FFD23F", shirtDark: "#E0B52A", skirt: "#FF8A3D", hair: "#4A3526", longHair: true };

// ---------- Fondos ----------
const Sky: React.FC<{ tint?: string }> = ({ tint = "#8FD3FF" }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg,${tint} 0%,#DDF2FF 75%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {[[160, 640], [760, 600]].map(([x, y], i) => (
        <g key={i} fill="#fff" stroke={C.ink} strokeWidth={5}>
          <ellipse cx={x} cy={y} rx={90} ry={34} />
          <ellipse cx={x + 60} cy={y - 20} rx={60} ry={34} />
        </g>
      ))}
      <rect x={0} y={1660} width={1080} height={260} fill="#5CC46B" stroke={C.ink} strokeWidth={6} />
      <rect x={0} y={1660} width={1080} height={20} fill="#48A957" />
    </svg>
  </AbsoluteFill>
);
// Iglesia genérica (sin símbolos de ninguna diócesis real)
const Church: React.FC<{ w?: number; glow?: number }> = ({ w = 520, glow = 0 }) => (
  <svg width={w} height={w * 1.35} viewBox="0 0 400 540" style={{ overflow: "visible" }}>
    {glow > 0 && <circle cx={200} cy={260} r={260} fill="#FFF3A6" opacity={0.45 * glow} />}
    {/* torre */}
    <rect x={150} y={70} width={100} height={200} fill="#F3E3C3" stroke={C.ink} strokeWidth={7} />
    <path d="M140 74 L200 10 L260 74Z" fill="#C2554A" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <rect x={194} y={-40} width={12} height={54} fill={C.yellow} stroke={C.ink} strokeWidth={4} />
    <rect x={180} y={-24} width={40} height={12} fill={C.yellow} stroke={C.ink} strokeWidth={4} />
    <path d="M178 150 Q200 120 222 150 L222 190 L178 190Z" fill="#5B6577" stroke={C.ink} strokeWidth={5} />
    {/* nave */}
    <path d="M40 300 L200 200 L360 300Z" fill="#C2554A" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <rect x={50} y={296} width={300} height={240} fill="#F3E3C3" stroke={C.ink} strokeWidth={7} />
    <circle cx={200} cy={350} r={34} fill="#7FD3FF" stroke={C.ink} strokeWidth={6} />
    <path d="M200 316 L200 384 M166 350 L234 350" stroke={C.ink} strokeWidth={4} />
    <path d="M160 536 L160 450 Q200 410 240 450 L240 536Z" fill="#8A5A34" stroke={C.ink} strokeWidth={6} />
    <rect x={80} y={420} width={44} height={70} rx={20} fill="#7FD3FF" stroke={C.ink} strokeWidth={5} />
    <rect x={276} y={420} width={44} height={70} rx={20} fill="#7FD3FF" stroke={C.ink} strokeWidth={5} />
  </svg>
);
const Hearts: React.FC<{ x: number; y: number; on: number; n?: number }> = ({ x, y, on, n = 4 }) => {
  const t = useSec();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const p = (t * 0.7 + i / n) % 1;
        return (
          <div key={i} style={{ position: "absolute", left: x + Math.sin(i * 2 + t * 2) * 60, top: y - p * 220, fontSize: 60, opacity: on * (1 - p), transform: `translate(-50%,-50%) scale(${0.6 + p * 0.6})` }}>❤️</div>
        );
      })}
    </>
  );
};
const Ring: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={60} r={30} fill="none" stroke={C.ink} strokeWidth={16} />
    <circle cx={50} cy={60} r={30} fill="none" stroke={C.yellow} strokeWidth={9} />
    <path d="M38 30 L50 12 L62 30 L50 38Z" fill="#9FE6FF" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);
const Book: React.FC<{ size?: number; ok?: boolean }> = ({ size = 220, ok }) => (
  <div style={{ position: "relative", width: size, height: size * 1.2 }}>
    <svg width={size} height={size * 1.2} viewBox="0 0 200 240">
      <rect x={20} y={10} width={160} height={220} rx={14} fill="#6B3A2A" stroke={C.ink} strokeWidth={8} />
      <rect x={30} y={18} width={10} height={204} fill="#4C281C" />
      <rect x={96} y={60} width={14} height={90} fill={C.yellow} stroke={C.ink} strokeWidth={4} />
      <rect x={74} y={86} width={58} height={14} fill={C.yellow} stroke={C.ink} strokeWidth={4} />
      <text x={104} y={196} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={C.yellow}>BIBLIA</text>
    </svg>
    {ok !== undefined && (
      <div style={{ position: "absolute", right: -30, top: -30, fontFamily: FONT, fontWeight: 900, fontSize: 90, color: ok ? C.mint : C.coral, WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke fill" }}>{ok ? "✓" : "✗"}</div>
    )}
  </div>
);
const Card: React.FC<{ title: string; icon: string; color: string; mark?: "ok" | "no" }> = ({ title, icon, color, mark }) => (
  <div style={{ position: "relative", width: 360, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 30, overflow: "hidden", textAlign: "center", fontFamily: FONT, boxShadow: `0 12px 0 ${C.ink}` }}>
    <div style={{ background: color, color: "#fff", fontWeight: 900, fontSize: 52, padding: "10px 0", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill" }}>{title}</div>
    <div style={{ fontSize: 130, padding: "14px 0" }}>{icon}</div>
    {mark && <div style={{ position: "absolute", right: 14, bottom: 4, fontWeight: 900, fontSize: 90, color: mark === "ok" ? C.mint : C.coral, WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke fill" }}>{mark === "ok" ? "✓" : "✗"}</div>}
  </div>
);

// ================= 1. HOOK =================
const Hook: React.FC = () => {
  const r = useR("hook");
  const t = useSec();
  const biblia = t > r("biblia") - 0.3;
  return (
    <AbsoluteFill>
      <Sky />
      <Camera dur={5.5} zoom={[1.04, 1.12]} punchAt={[0, r("mujer"), r("agárrate"), r("biblia")]}>
        {at(760, 1340, <Church w={420} />)}
        <Person x={330} feet={1700} size={820} p={CURA} />
        {/* anillo tachado sobre el cura */}
        {at(560, 930, <div style={{ position: "relative" }}><Ring size={150} /><div style={{ position: "absolute", left: -10, top: -10, fontSize: 160, lineHeight: 1 }}>🚫</div></div>, `rotate(${Math.sin(t * 3) * 10}deg)`)}
        {biblia && at(560, 930, <Book size={170} ok={false} />, `scale(${pop(t, r("biblia") - 0.3)}) rotate(8deg)`)}
        <Tag at={0} x={540} y={660} bg={biblia ? "#fff" : C.yellow} size={52} rotate={-3}>
          {biblia ? "📖 ¡NO ES POR LA BIBLIA!" : "💍 ¿CURAS SIN MUJER?"}
        </Tag>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 2. SAN PEDRO, CASADO Y CON SUEGRA =================
const Pedro: React.FC = () => {
  const r = useR("pedro");
  const t = useSec();
  const married = t > r("casado") - 0.3;
  const suegra = t > r("suegra") - 0.3;
  return (
    <AbsoluteFill>
      <Backdrop from="#FFE9B0" to="#F2A65A" seed={2} />
      <Camera dur={6.5} zoom={[1, 1.08]} punchAt={[0.1, r("pedro"), r("casado"), r("suegra")]}>
        <Person x={suegra ? 260 : 380} feet={1700} size={800} p={PEDRO} />
        {at(suegra ? 260 : 380, 1750, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 18, padding: "4px 20px", whiteSpace: "nowrap" }}>SAN PEDRO</div>)}
        {married && <Person x={suegra ? 560 : 700} feet={1700} size={720} flip k={pop(t, r("casado") - 0.3)} p={ESPOSA} />}
        {married && <Hearts x={suegra ? 410 : 540} y={1000} on={1} />}
        {suegra && <Person x={840} feet={1700} size={690} flip k={pop(t, r("suegra") - 0.3)} p={SUEGRA} />}
        {suegra && at(840, 1750, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, background: SUEGRA.shirt, color: "#fff", border: `6px solid ${C.ink}`, borderRadius: 18, padding: "4px 20px", whiteSpace: "nowrap" }}>👵 LA SUEGRA</div>, `scale(${pop(t, r("suegra") - 0.2)})`)}
        <Tag at={0} x={540} y={660} bg={married ? C.yellow : "#fff"} size={50} rotate={-2}>
          {married ? (suegra || t > r("entonces") - 0.3 ? "💍 CASADO… ¡Y CON SUEGRA! 👵" : "💍 SAN PEDRO ESTABA CASADO") : "📖 ¡NO ES POR LA BIBLIA!"}
        </Tag>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 3. VERSIÓN OFICIAL =================
const Oficial: React.FC = () => {
  const r = useR("oficial");
  const t = useSec();
  const glow = lin(t, r("dios") - 0.3, r("dios") + 0.4);
  const flock = t > r("parroquia") - 0.3;
  const shield = lin(t, r("distracciones") - 0.4, r("distracciones"));
  // corazón que intenta llegar al cura y rebota en el escudo
  const hp = ((t - (r("distracciones") - 0.3)) % 1.4) / 1.4;
  return (
    <AbsoluteFill>
      <Sky tint="#BFE3FF" />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, rgba(255,240,150,${0.55 * glow}) 0%, rgba(255,240,150,0) 60%)` }} />
      <Camera dur={6} zoom={[1, 1.08]} punchAt={[0.1, r("dios"), r("parroquia"), r("distracciones")]}>
        <Tag at={0.1} x={540} y={660} bg="#fff" size={56} rotate={-3}>😇 VERSIÓN OFICIAL</Tag>
        {glow > 0 && at(450, 900, <div style={{ fontSize: 120, opacity: glow }}>✨</div>)}
        <Person x={420} feet={1700} size={800} p={CURA} />
        {shield > 0 && (
          <div style={{ position: "absolute", left: 420, top: 1330, width: 560 * shield, height: 900 * shield, transform: "translate(-50%,-50%)", borderRadius: "50%", border: `10px solid rgba(76,201,240,${0.9 * shield})`, background: `rgba(76,201,240,${0.12 * shield})` }} />
        )}
        {shield >= 1 && t > r("distracciones") - 0.3 && at(980 - Math.sin(hp * Math.PI) * 300, 1100 - Math.sin(hp * Math.PI) * 80, <div style={{ fontSize: 90 }}>💘</div>, `rotate(${hp * 360}deg)`)}
        {flock &&
          [0, 1, 2].map((i) => (
            <Person key={i} x={690 + i * 105} feet={1710 - (i % 2) * 20} size={380} flip k={pop(t, r("parroquia") - 0.3 + i * 0.12)} p={{ shirt: ["#FF8A3D", "#3DDC97", "#FF6FA5"][i], shirtDark: ["#D96A22", "#2BB57B", "#E0528A"][i], hair: ["#3B2A20", "#D8D8D8", "#5A3A22"][i], longHair: i === 2, skirt: i === 2 ? "#C2407A" : undefined }} />
          ))}
        {flock && at(800, 1260, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>SU PARROQUIA</div>, `scale(${pop(t, r("parroquia") - 0.2)})`)}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 4. VERSIÓN MENOS BONITA: EL DINERO =================
const Field: React.FC<{ w?: number }> = ({ w = 360 }) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 360 250">
    <path d="M10 60 L350 60 L330 240 L30 240Z" fill="#7BCB5A" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${40 + i * 10} ${90 + i * 40} L${320 - i * 10} ${90 + i * 40}`} stroke="#5AA83E" strokeWidth={10} strokeLinecap="round" />)}
    <rect x={150} y={0} width={60} height={70} rx={6} fill="#fff" stroke={C.ink} strokeWidth={5} />
    <rect x={176} y={66} width={8} height={30} fill="#8A5A34" stroke={C.ink} strokeWidth={3} />
    <text x={180} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30}>⛪</text>
  </svg>
);
const Dinero: React.FC = () => {
  const r = useR("dinero");
  const t = useSec();
  const kids = t > r("hijos") - 0.3;
  const dead = t > r("morir") - 0.2;
  const grab = lin(t, r("tierras") - 0.3, r("familia") + 0.3);
  const locked = t > r("sin", 2) - 0.3;
  const label = locked ? "🔒 TODO SE QUEDA EN CASA" : t > r("tierras") - 0.3 ? "🏡 ¡LAS TIERRAS, PARA LA FAMILIA!" : t > r("heredar") - 0.3 ? "💰 LOS HIJOS QUIEREN HEREDAR" : "💰 VERSIÓN MENOS BONITA: EL DINERO";
  return (
    <AbsoluteFill>
      <Backdrop from="#C9F7B0" to="#3FA34D" seed={6} />
      <Camera dur={12} zoom={[1, 1.08]} punchAt={[0.1, r("dinero"), r("hijos"), r("morir"), r("tierras"), r("sin", 2)]}>
        <Tag at={0.1} x={540} y={660} bg={locked ? C.mint : C.yellow} size={label.length > 26 ? 42 : 48} rotate={-2}>{label}</Tag>
        {/* tierras de la iglesia: se desplazan hacia la familia */}
        {at(
          locked ? 720 : 720 - grab * 120,
          990 + (locked ? 0 : grab * 60),
          <div style={{ textAlign: "center" }}>
            <Field w={320} />
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>TIERRAS DE LA IGLESIA</div>
          </div>,
          `scale(${pop(t, 0.2)})`,
        )}
        {locked && at(720, 940, <div style={{ fontSize: 110 }}>🔒</div>, `scale(${pop(t, r("sin", 2) - 0.3)})`)}
        {!locked && !dead && <Person x={300} feet={1700} size={760} p={CURA} />}
        {!locked && dead && at(300, 1560, <Tomb size={260} />, `scale(${pop(t, r("morir") - 0.2)})`)}
        {!locked && kids && (
          <>
            <Person x={dead ? 520 : 560} feet={1700} size={430} flip={!dead} k={pop(t, r("hijos") - 0.3)} p={KID1} />
            <Person x={dead ? 680 : 700} feet={1700} size={400} flip={!dead} k={pop(t, r("hijos") - 0.15)} p={KID2} />
          </>
        )}
        {!locked && t > r("heredar") - 0.3 && at(600, 1240, <div style={{ fontSize: 90 }}>🤑</div>, `scale(${pop(t, r("heredar") - 0.3)})`)}
        {locked && (
          <>
            {at(540, 1440, <Church w={360} />, `scale(${pop(t, r("sin", 2) - 0.3)})`)}
            <Person x={190} feet={1700} size={620} p={CURA} />
            {at(320, 1100, <div style={{ fontSize: 80 }}>👍</div>, `scale(${pop(t, r("quedaba") - 0.2)})`)}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 5. HAY CURAS CATÓLICOS CASADOS =================
const Casados: React.FC = () => {
  const r = useR("casados");
  const t = useSec();
  const wife = t > r("mujer", 3) - 0.3;
  const kids = t > r("hijos", 4) - 0.3;
  const misa = t > r("misa") - 0.3;
  const oriente = t > r("oriente") - 0.3;
  return (
    <AbsoluteFill>
      <Sky tint={oriente ? "#FFC98A" : "#8FD3FF"} />
      <Camera dur={9.5} zoom={[1, 1.08]} punchAt={[0.1, r("casados"), r("mujer", 3), r("hijos", 4), r("misa"), r("oriente")]}>
        {at(860, 1300, <Church w={300} />)}
        <Person x={300} feet={1700} size={800} p={ORIENTAL} />
        {wife && <Person x={540} feet={1700} size={720} flip k={pop(t, r("mujer", 3) - 0.3)} p={ESPOSA} />}
        {wife && <Hearts x={420} y={980} on={1} n={3} />}
        {kids && <Person x={730} feet={1700} size={430} flip k={pop(t, r("hijos", 4) - 0.3)} p={KID1} />}
        {kids && <Person x={860} feet={1700} size={400} flip k={pop(t, r("hijos", 4) - 0.15)} p={KID2} />}
        {misa && at(300, 880, <div style={{ fontSize: 90 }}>🙏</div>, `scale(${pop(t, r("misa") - 0.3)})`)}
        <Tag at={0.1} x={540} y={660} bg={oriente ? C.yellow : "#fff"} size={48} rotate={-2}>
          {oriente ? "🌍 EN ORIENTE ES LO NORMAL" : "😲 HAY CURAS CATÓLICOS CASADOS"}
        </Tag>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 6. EL TRUCO: primero boda, luego cura =================
const Truco: React.FC = () => {
  const r = useR("truco");
  const t = useSec();
  const rev = t > r("revés") - 0.3;
  const step1 = r("primero") - 0.2;
  const step2 = r("luego") - 0.2;
  return (
    <AbsoluteFill>
      <Backdrop from="#B48CFF" to="#4B1FB0" seed={7} />
      <Camera dur={5.5} zoom={[1, 1.08]} punchAt={[0.1, r("primero"), r("luego"), r("revés"), r("imposible")]}>
        <Tag at={0.1} x={540} y={660} bg={C.yellow} size={56} rotate={-3}>🤫 EL TRUCO</Tag>
        {!rev ? (
          <>
            {t > step1 && at(290, 1150, <Card title="1º BODA" icon="💍" color={C.pink} mark="ok" />, `scale(${pop(t, step1)}) rotate(-4deg)`)}
            {t > step2 && at(540, 1150, <Big size={110} color="#fff" stroke={12}>➜</Big>, `scale(${pop(t, step2)})`)}
            {t > step2 && at(790, 1150, <Card title="2º CURA" icon="⛪" color={C.violet} mark="ok" />, `scale(${pop(t, step2)}) rotate(4deg)`)}
          </>
        ) : (
          <>
            {at(290, 1150, <Card title="1º CURA" icon="⛪" color={C.violet} />, "rotate(-4deg)")}
            {at(540, 1150, <Big size={110} color="#fff" stroke={12}>➜</Big>)}
            {at(790, 1150, <Card title="2º BODA" icon="💍" color={C.pink} mark="no" />, "rotate(4deg)")}
            {t > r("imposible") - 0.3 && (
              <div style={{ position: "absolute", left: 540, top: 1550, transform: "translate(-50%,-50%)" }}>
                <Stamp text="🚫 ¡IMPOSIBLE!" color={C.coral} k={lin(t, r("imposible") - 0.3, r("imposible"))} rotate={-6} size={80} />
              </div>
            )}
            {t < r("imposible") - 0.3 && at(540, 1550, <Big size={80} color={C.yellow} stroke={10}>¿AL REVÉS?</Big>, `scale(${pop(t, r("revés") - 0.3)})`)}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 7. SI TE ENAMORAS: O LA SOTANA O LA NOVIA =================
const Enamora: React.FC = () => {
  const r = useR("enamora");
  const t = useSec();
  const love = t > r("enamoras") - 0.3;
  const choice = t > r("sotana") - 0.3;
  return (
    <AbsoluteFill>
      <Backdrop from="#FFC2D6" to="#E2475E" seed={10} />
      <Camera dur={4} zoom={[1, 1.1]} punchAt={[0.1, r("enamoras"), r("sotana"), r("novia")]}>
        <Person x={300} feet={1700} size={800} p={CURA} />
        {love && <Person x={760} feet={1700} size={720} flip k={pop(t, r("enamoras") - 0.3)} p={ESPOSA} />}
        {love && <Hearts x={530} y={1050} on={1} n={5} />}
        {choice && at(300, 900, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, background: CURA.shirt, color: "#fff", border: `6px solid ${C.ink}`, borderRadius: 20, padding: "6px 22px", whiteSpace: "nowrap" }}>⛪ ¿SOTANA…</div>, `scale(${pop(t, r("sotana") - 0.3)}) rotate(-4deg)`)}
        {t > r("novia") - 0.3 && at(780, 900, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, background: C.pink, color: C.ink, border: `6px solid ${C.ink}`, borderRadius: 20, padding: "6px 22px", whiteSpace: "nowrap" }}>…O NOVIA? ❤️</div>, `scale(${pop(t, r("novia") - 0.3)}) rotate(4deg)`)}
        <Tag at={0.1} x={540} y={660} bg="#fff" size={50} rotate={-2}>
          {choice ? "⚖️ O LA SOTANA O LA NOVIA" : "😳 ¿Y SI TE ENAMORAS?"}
        </Tag>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 8. NORMA, NO DOGMA: el Papa podría cambiarlo =================
const Norma: React.FC = () => {
  const r = useR("norma");
  const t = useSec();
  const papa = t > r("papa", 2) - 0.3;
  const sign = lin(t, r("cambiarlo") - 0.2, r("cambiarlo") + 0.6);
  return (
    <AbsoluteFill>
      <Backdrop from="#FFF3B0" to="#F2B33D" seed={12} />
      <Camera dur={6.5} zoom={[1, 1.08]} punchAt={[0.1, r("norma"), r("dogma"), r("papa", 2), r("tocar")]}>
        {!papa ? (
          <>
            {t > r("norma") - 0.3 && at(290, 1200, <Card title="NORMA" icon="📜" color={C.mint} mark="ok" />, `scale(${pop(t, r("norma") - 0.3)}) rotate(-4deg)`)}
            {t > r("dogma") - 0.3 && at(790, 1200, <Card title="DOGMA" icon="🔒" color={C.coral} mark="no" />, `scale(${pop(t, r("dogma") - 0.3)}) rotate(4deg)`)}
          </>
        ) : (
          <>
            <Person x={300} feet={1700} size={800} p={PAPA} />
            {/* la norma se reescribe */}
            {at(
              720,
              1060,
              <div style={{ width: 330, background: "#FFF8E6", border: `8px solid ${C.ink}`, borderRadius: 18, padding: "16px 20px", fontFamily: FONT, fontWeight: 900, fontSize: 36, color: C.ink, boxShadow: `0 10px 0 ${C.ink}`, textAlign: "center" }}>
                📜 NORMA
                <div style={{ fontSize: 30, marginTop: 8, textDecoration: sign > 0.5 ? "line-through" : "none", textDecorationThickness: 6, textDecorationColor: C.coral }}>CURAS SIN MUJER</div>
                {sign > 0.5 && <div style={{ fontSize: 30, color: C.violet, marginTop: 6 }}>¿CAMBIO? ✍️</div>}
              </div>,
              `scale(${pop(t, r("papa", 2) - 0.3)}) rotate(3deg)`,
            )}
            {t > r("tocar") - 0.3 && at(760, 1450, <Book size={170} ok />, `scale(${pop(t, r("tocar") - 0.3)}) rotate(-6deg)`)}
          </>
        )}
        <Tag at={0.1} x={540} y={660} bg={papa ? C.yellow : "#fff"} size={46} rotate={-2}>
          {t > r("tocar") - 0.3 ? "📖 …SIN TOCAR LA BIBLIA" : papa ? "✍️ EL PAPA PODRÍA CAMBIARLO" : "📜 ES UNA NORMA, NO UN DOGMA"}
        </Tag>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 9. CIERRE: ¿tú qué opinas? + sígueme =================
const Cierre: React.FC = () => {
  const r = useR("cierre");
  const t = useSec();
  const pressed = t > r("sígueme") + 0.4;
  return (
    <AbsoluteFill>
      <Backdrop from="#9FE3FF" to="#2A7FD0" seed={14} />
      <Camera dur={3} zoom={[1, 1.06]} punchAt={[0.1, r("sígueme")]}>
        {at(540, 680, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.ink, background: C.yellow, border: `8px solid ${C.ink}`, borderRadius: 30, padding: "12px 32px", boxShadow: `0 10px 0 ${C.ink}`, whiteSpace: "nowrap", textAlign: "center", lineHeight: 1.1 }}>💬 ¿CURAS CON MUJER?<br />¿SÍ O NO? 👇</div>, `scale(${pop(t, 0.1)}) rotate(-3deg)`)}
        {at(540, 1080, <EyeMascot size={320} />, `scale(${pop(t, 0.3) * 0.85})`)}
        {at(540, 1320, <Big size={96} color={C.yellow} stroke={12} style={{ whiteSpace: "nowrap" }}>OJO AL DATO</Big>, `scale(${pop(t, r("sígueme") - 0.2)}) rotate(-3deg)`)}
        {at(
          540,
          1490,
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#fff", background: pressed ? "#3A3A3A" : "#FF0033", border: `8px solid ${C.ink}`, borderRadius: 999, padding: "14px 56px", boxShadow: `0 10px 0 ${C.ink}`, whiteSpace: "nowrap" }}>{pressed ? "✓ SUSCRITO" : "SUSCRIBIRME"}</div>,
          `scale(${pop(t, r("sígueme"))})`,
        )}
      </Camera>
    </AbsoluteFill>
  );
};

const SFX = (): [number, string, number][] => [
  [0, "whoosh", 0.35], [W("mujer"), "pop", 0.4], [W("biblia"), "boom", 0.45],
  [SCENES.pedro[0], "whoosh", 0.4], [W("casado"), "ding", 0.45], [W("suegra"), "pop", 0.45],
  [SCENES.oficial[0], "whoosh", 0.4], [W("dios"), "rise", 0.3], [W("parroquia"), "pop", 0.35], [W("distracciones"), "bubble", 0.3],
  [SCENES.dinero[0], "whoosh", 0.4], [W("dinero"), "boom", 0.45], [W("hijos"), "pop", 0.35], [W("morir"), "tick", 0.4], [W("tierras"), "whoosh", 0.35], [W("sin", 2), "ding", 0.4],
  [SCENES.casados[0], "whoosh", 0.4], [W("casados"), "boom", 0.4], [W("mujer", 3), "pop", 0.35], [W("hijos", 4), "pop", 0.35], [W("oriente"), "ding", 0.4],
  [SCENES.truco[0], "whoosh", 0.4], [W("primero"), "pop", 0.4], [W("luego"), "pop", 0.4], [W("revés"), "whoosh", 0.35], [W("imposible"), "boom", 0.45],
  [SCENES.enamora[0], "whoosh", 0.4], [W("enamoras"), "rise", 0.3], [W("sotana"), "pop", 0.4], [W("novia"), "pop", 0.4],
  [SCENES.norma[0], "whoosh", 0.4], [W("norma"), "pop", 0.4], [W("dogma"), "pop", 0.4], [W("papa", 2), "boom", 0.4], [W("tocar"), "ding", 0.45],
  [SCENES.cierre[0], "whoosh", 0.4], [W("sígueme") + 0.4, "ding", 0.5],
];

export const Video14: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#8FD3FF" }}>
      <Scene k="hook"><Hook /></Scene>
      <Scene k="pedro"><SceneIn type="zoom"><Pedro /></SceneIn></Scene>
      <Scene k="oficial"><SceneIn type="left"><Oficial /></SceneIn></Scene>
      <Scene k="dinero"><SceneIn type="up"><Dinero /></SceneIn></Scene>
      <Scene k="casados"><SceneIn type="zoom"><Casados /></SceneIn></Scene>
      <Scene k="truco"><SceneIn type="left"><Truco /></SceneIn></Scene>
      <Scene k="enamora"><SceneIn type="zoom"><Enamora /></SceneIn></Scene>
      <Scene k="norma"><SceneIn type="up"><Norma /></SceneIn></Scene>
      <Scene k="cierre"><SceneIn type="zoom"><Cierre /></SceneIn></Scene>

      <Captions words={words} keywords={KEYWORDS} top={300} />

      <Audio src={staticFile("v14/voz.mp3")} />
      <Audio src={staticFile("v14/musica.mp3")} volume={(f) => interpolate(f / fps, [0, 0.8, END - 1.0, END], [0, 0.1, 0.1, 0], clamp)} />
      {SFX().map(([t0, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(t0 * fps))} durationInFrames={Math.round(2.2 * fps)} name={`sfx-${name}`}>
          <Audio src={staticFile(`v14/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
