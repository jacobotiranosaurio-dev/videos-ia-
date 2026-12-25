import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Big, C, Camera, FONT, SceneIn, Tag, clamp, lin, makeWordClock, useSec } from "../lib/core";
import { EyeMascot } from "../lib/chars";
import { Captions, Word } from "../lib/Captions";
import { Stamp } from "../lib/politics";
import { StandingPerson } from "../lib/bath";
import wordsJson from "./words.json";

// Voz: Dan (ElevenLabs, generada por el usuario). La 2ª frase ("Porque ese día llegará…") viene de su 2º audio, empalmada.
const words = wordsJson as Word[];
const W = makeWordClock(words);
const B = (tok: string, n = 1, pre = 0.2) => W(tok, n) - pre;
const END = words[words.length - 1].e + 0.9;
export const V15_DURATION = Math.round(END * 30) / 30;

const KEYWORDS = [
  "9999zzz", "llegará", "siguiente", "carnicería", "primera", "0000bbb", "2000", "vocales", "palabrotas", "ñ", "q", "confunden",
  "80", "millones", "español", "sobran", "30", "infinitas", "mitad", "abecedario", "26", "2050", "2060", "entonces", "empezar",
  "misma", "multa", "tranquilo", "cambia", "quedan", "formato", "letra", "número", "1600", "acaban", "escribirlas", "mándaselo", "amigo",
];

const SCENES = (() => {
  const b = {
    hook: 0,
    cola: B("cada", 1, 0.3),
    primera: B("primera", 1, 0.5),
    letras: B("sin", 1, 0.3),
    millones: B("eso", 1, 0.3),
    mitad: B("parecen", 1, 0.3),
    ritmo: B("este", 1, 0.4),
    empezar: B("entonces", 1, 0.45),
    tranquilo: B("tranquilo", 1, 0.3),
    formato: B("nuevos", 1, 0.3),
    cierre: B("así", 1, 0.3),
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
const fmtDots = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// ---------- Matrícula (genérica: banda azul con "E", sin escudos ni estrellas) ----------
const Plate: React.FC<{ text: string; w?: number; glow?: string; strike?: boolean }> = ({ text, w = 600, glow, strike }) => {
  const h = w * 0.23;
  const fs = Math.min(w * 0.165, (w * 1.28) / Math.max(8, text.length));
  return (
    <div
      style={{
        position: "relative", width: w, height: h, background: "#FBFBF5", border: `${Math.max(4, w * 0.012)}px solid ${C.ink}`, borderRadius: w * 0.035,
        display: "flex", alignItems: "center", overflow: "hidden", boxShadow: glow ? `0 0 ${w * 0.08}px ${glow}, 0 ${w * 0.015}px 0 ${C.ink}` : `0 ${w * 0.015}px 0 ${C.ink}`,
      }}
    >
      <div style={{ width: w * 0.1, height: "100%", background: "#2F5BD3", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: h * 0.08, boxSizing: "border-box" }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, color: "#fff", fontSize: w * 0.055 }}>E</span>
      </div>
      <div style={{ flex: 1, textAlign: "center", fontFamily: "'DejaVu Sans Mono', monospace", fontWeight: 700, fontSize: fs, color: C.ink, letterSpacing: w * 0.006, whiteSpace: "nowrap" }}>{text}</div>
      {strike && <div style={{ position: "absolute", left: "8%", right: "4%", top: "46%", height: h * 0.12, background: C.coral, borderRadius: 99, transform: "rotate(-6deg)", border: `3px solid ${C.ink}` }} />}
    </div>
  );
};

// ---------- Coche visto desde atrás ----------
const Car: React.FC<{ w?: number; color?: string; plate?: string; plateNode?: React.ReactNode; lights?: number }> = ({ w = 640, color = "#2F6BFF", plate = "4128 NVD", plateNode, lights = 1 }) => {
  const t = useSec();
  const dark = shade(color, -0.25);
  return (
    <div style={{ position: "relative", width: w, height: w * 0.72 }}>
      <svg width={w} height={w * 0.72} viewBox="0 0 400 288" style={{ overflow: "visible" }}>
        <ellipse cx={200} cy={282} rx={190} ry={14} fill="rgba(0,0,0,0.45)" />
        <rect x={34} y={226} width={62} height={58} rx={12} fill="#1A1A22" stroke={C.ink} strokeWidth={5} />
        <rect x={304} y={226} width={62} height={58} rx={12} fill="#1A1A22" stroke={C.ink} strokeWidth={5} />
        {/* cabina */}
        <path d="M86 128 L122 34 Q128 22 142 22 L258 22 Q272 22 278 34 L314 128Z" fill={dark} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M108 120 L136 44 Q140 36 150 36 L250 36 Q260 36 264 44 L292 120Z" fill="#2B3550" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <path d="M150 44 L130 112" stroke="rgba(255,255,255,0.25)" strokeWidth={10} strokeLinecap="round" />
        {/* carrocería */}
        <path d="M24 150 Q24 124 52 122 L348 122 Q376 124 376 150 L376 236 Q376 250 362 250 L38 250 Q24 250 24 236Z" fill={color} stroke={C.ink} strokeWidth={6} />
        <path d="M30 140 L370 140" stroke="rgba(255,255,255,0.3)" strokeWidth={5} />
        {/* pilotos */}
        <rect x={34} y={150} width={84} height={30} rx={10} fill="#FF3B3B" stroke={C.ink} strokeWidth={4} />
        <rect x={282} y={150} width={84} height={30} rx={10} fill="#FF3B3B" stroke={C.ink} strokeWidth={4} />
        <circle cx={76} cy={165} r={40} fill="#FF3B3B" opacity={0.18 * lights * (0.8 + 0.2 * Math.sin(t * 5))} />
        <circle cx={324} cy={165} r={40} fill="#FF3B3B" opacity={0.18 * lights * (0.8 + 0.2 * Math.sin(t * 5))} />
        {/* paragolpes */}
        <rect x={20} y={232} width={360} height={26} rx={12} fill="#2A2A33" stroke={C.ink} strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", left: "50%", top: w * 0.72 * (198 / 288), transform: "translate(-50%,-50%)" }}>{plateNode ?? <Plate text={plate} w={w * 0.4} />}</div>
    </div>
  );
};
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// ---------- Fondo nocturno con bokeh + carretera ----------
const Night: React.FC<{ road?: boolean; speed?: number; tint?: string }> = ({ road = true, speed = 1, tint = "#0A0F2A" }) => {
  const t = useSec();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${tint} 0%, #18214A 55%, #0C1230 100%)` }} />
      {Array.from({ length: 22 }, (_, i) => {
        const x = (i * 197 + t * (8 + (i % 5) * 4)) % 1180 - 50;
        const y = 560 + ((i * 131) % 700);
        const r = 30 + ((i * 37) % 60);
        const col = ["#FFB347", "#FF5D73", "#7FD3FF", "#FFE08A"][i % 4];
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: col, opacity: 0.12 + 0.08 * Math.sin(t * 1.5 + i), filter: "blur(14px)" }} />;
      })}
      {road && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d="M440 1250 L640 1250 L1180 1920 L-100 1920Z" fill="#23263A" />
          <path d="M440 1250 L640 1250 L1180 1920 L-100 1920Z" fill="none" stroke="#3A3F5C" strokeWidth={6} />
          {Array.from({ length: 6 }, (_, i) => {
            const p = ((i / 6 + t * 0.6 * speed) % 1);
            const y = 1250 + p * p * 670;
            const hh = 20 + p * 120;
            const ww = 6 + p * 22;
            return <rect key={i} x={540 - ww / 2} y={y} width={ww} height={hh} fill={C.yellow} opacity={0.9} />;
          })}
          <rect x={0} y={1236} width={1080} height={14} fill="#0C1230" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

// ================= 1. HOOK: la 9999 ZZZ =================
const LET = "BCDFGHJKLMNPRSTVWXYZ";
const randPlate = (f: number) => {
  const r = (k: number) => Math.abs(Math.sin(f * 12.9898 + k * 78.233) * 43758.5453) % 1;
  const d = Array.from({ length: 4 }, (_, i) => Math.floor(r(i) * 10)).join("");
  const l = Array.from({ length: 3 }, (_, i) => LET[Math.floor(r(i + 7) * 20)]).join("");
  return `${d} ${l}`;
};
const Hook: React.FC = () => {
  const r = useR("hook");
  const t = useSec();
  const f = useCurrentFrame();
  const land = r("9999") - 0.15;
  const text = t < land ? randPlate(Math.floor(f / 2)) : "9999 ZZZ";
  const hit = pop(t, land);
  const clock = t > r("porque") - 0.3;
  return (
    <AbsoluteFill>
      <Night />
      <Camera dur={8.3} zoom={[1.02, 1.1]} punchAt={[0, land, r("llegará"), r("tanto")]}>
        {at(540, 1020, <Plate text={text} w={900} glow={t >= land ? "rgba(255,210,63,0.8)" : undefined} />, `scale(${t < land ? 1 : 0.9 + 0.1 * hit}) rotate(${t < land ? Math.sin(t * 20) * 0.6 : -2}deg)`)}
        {at(540, 1560, <Car w={620} color="#2F6BFF" plate={text} />)}
        {clock && at(900, 1250, <div style={{ fontSize: 130, transform: `rotate(${Math.sin(t * 6) * 12}deg)` }}>⏳</div>, `scale(${pop(t, r("porque") - 0.3)})`)}
        <Tag at={0} x={540} y={680} bg={clock ? "#fff" : C.yellow} size={50} rotate={-3}>
          {clock ? "⏳ ESE DÍA LLEGARÁ… Y PRONTO" : "🚗 ¿Y CUANDO SALGA LA 9999 ZZZ?"}
        </Tag>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 2. COMO EL TURNO DE LA CARNICERÍA =================
const Ticket: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ position: "relative", width: 380, height: 640 }}>
    <div style={{ position: "absolute", left: 40, top: 0, width: 300, height: 150, background: "#111", border: `8px solid ${C.ink}`, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DejaVu Sans Mono', monospace", fontWeight: 700, fontSize: 110, color: "#FF4040", textShadow: "0 0 18px #FF4040" }}>{n}</div>
    <div style={{ position: "absolute", left: 50, top: 168, width: 280, background: "#E63946", border: `6px solid ${C.ink}`, borderRadius: 14, fontFamily: FONT, fontWeight: 900, fontSize: 32, color: "#fff", textAlign: "center", padding: "6px 0" }}>SU TURNO</div>
    <svg width={380} height={420} style={{ position: "absolute", top: 230 }} viewBox="0 0 380 420">
      <rect x={176} y={190} width={28} height={230} fill="#9AA3B5" stroke={C.ink} strokeWidth={6} />
      <circle cx={190} cy={140} r={120} fill="#E63946" stroke={C.ink} strokeWidth={8} />
      <path d="M120 90 Q150 50 200 46" stroke="rgba(255,255,255,0.5)" strokeWidth={16} fill="none" strokeLinecap="round" />
      <rect x={140} y={236} width={100} height={110} fill="#fff" stroke={C.ink} strokeWidth={5} />
      <text x={190} y={310} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill="#E63946">{n}</text>
    </svg>
  </div>
);
const Cola: React.FC = () => {
  const r = useR("cola");
  const t = useSec();
  const times = [0.3, r("siguiente") - 0.3, r("número") - 0.2];
  const n = times.filter((x) => t > x).length;
  return (
    <AbsoluteFill>
      <Night road={false} tint="#140A2A" />
      <Camera dur={4.4} zoom={[1, 1.07]} punchAt={times}>
        <Tag at={0.1} x={540} y={680} bg={C.yellow} size={46} rotate={-2}>🎟️ COMO EL TURNO DE LA CARNICERÍA</Tag>
        {at(270, 1290, <Ticket n={47 + n} />, `rotate(${Math.sin(t * 2) * 1.5}deg)`)}
        {[0, 1, 2].map((i) =>
          t > times[i] ? (
            <React.Fragment key={i}>{at(770, 960 + i * 300, <Car w={400} color={["#E8E8EE", "#FF8A3D", "#3DDC97"][i]} plate={`41${28 + i} NVD`} />, `scale(${pop(t, times[i])})`)}</React.Fragment>
          ) : null,
        )}
        {[0, 1, 2].map((i) => (t > times[i] ? <React.Fragment key={`n${i}`}>{at(1000, 900 + i * 300, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.ink, background: C.yellow, border: `5px solid ${C.ink}`, borderRadius: 14, padding: "0 12px" }}>{48 + i}</div>, `scale(${pop(t, times[i] + 0.1)})`)}</React.Fragment> : null))}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 3. LA PRIMERA: 0000 BBB =================
const Primera: React.FC = () => {
  const r = useR("primera");
  const t = useSec();
  const p0 = r("0000") - 0.3;
  return (
    <AbsoluteFill>
      <Night />
      <Camera dur={4.2} zoom={[1, 1.08]} punchAt={[0.1, p0, r("2000")]}>
        <Tag at={0.1} x={540} y={680} bg={C.yellow} size={50} rotate={-3}>🥇 LA PRIMERA: AÑO 2000</Tag>
        {t > p0 && at(540, 1000, <Plate text="0000 BBB" w={880} glow="rgba(127,211,255,0.8)" />, `scale(${pop(t, p0)}) rotate(-2deg)`)}
        {at(540, 1560, <Car w={600} color="#B8BCC8" plate={t > p0 ? "0000 BBB" : ""} />)}
        {at(880, 1250, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: C.ink, background: "#fff", border: `7px solid ${C.ink}`, borderRadius: 20, padding: "4px 22px", boxShadow: `0 8px 0 ${C.ink}` }}>📅 2000</div>, `scale(${pop(t, 0.4)}) rotate(5deg)`)}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 4. SIN VOCALES, NI Ñ, NI Q =================
const ALL = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");
const VOW = "AEIOU";
const Tile: React.FC<{ ch: string; bad?: number; size?: number; hl?: boolean }> = ({ ch, bad = 0, size = 128, hl }) => (
  <div style={{ position: "relative", width: size, height: size, borderRadius: size * 0.18, background: bad > 0.5 ? "#FF6B6B" : hl ? C.yellow : "#F1F2F6", border: `6px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: size * 0.6, color: C.ink }}>
    {ch}
    {bad > 0 && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.95, color: "#B00020", opacity: bad, transform: `scale(${0.6 + bad * 0.4})`, lineHeight: 1 }}>✕</div>}
  </div>
);
const Letras: React.FC = () => {
  const r = useR("letras");
  const t = useSec();
  const tv = r("vocales") - 0.1;
  const tn = r("ni") - 0.2;
  const tq = r("ni") + 0.3;
  const pairs = t > r("confunden") - 0.3;
  return (
    <AbsoluteFill>
      <Night road={false} />
      <Camera dur={5.9} zoom={[1, 1.06]} punchAt={[0.1, tv, r("palabrotas"), tn, tq, r("confunden")]}>
        <Tag at={0.1} x={540} y={680} bg="#fff" size={50} rotate={-2}>🚫 SIN VOCALES, NI Ñ, NI Q</Tag>
        {!pairs ? (
          <>
            {ALL.map((ch, i) => {
              const col = i % 6, row = Math.floor(i / 6);
              const isV = VOW.includes(ch);
              const bad = isV ? lin(t, tv + VOW.indexOf(ch) * 0.08, tv + VOW.indexOf(ch) * 0.08 + 0.2) : ch === "Ñ" ? lin(t, tn, tn + 0.2) : ch === "Q" ? lin(t, tq, tq + 0.2) : 0;
              return <React.Fragment key={ch}>{at(165 + col * 150, 860 + row * 150, <Tile ch={ch} bad={bad} />, `scale(${pop(t, 0.05 + i * 0.015)}) rotate(${bad > 0 ? Math.sin(t * 9 + i) * 4 : 0}deg)`)}</React.Fragment>;
            })}
            {t > r("palabrotas") - 0.3 && at(780, 1640, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, background: "#fff", border: `7px solid ${C.ink}`, borderRadius: 30, padding: "8px 28px", color: C.coral, boxShadow: `0 8px 0 ${C.ink}` }}>🤬 #@!%&</div>, `scale(${pop(t, r("palabrotas") - 0.3)}) rotate(-4deg)`)}
          </>
        ) : (
          <>
            {[["Ñ", "N"], ["Q", "0"]].map(([a, b], i) => (
              <React.Fragment key={a}>
                {at(330, 1000 + i * 340, <Tile ch={b} size={220} hl />, `scale(${pop(t, r("confunden") - 0.3 + i * 0.5)})`)}
                {at(540, 1000 + i * 340, <Big size={110} color="#fff" stroke={10}>≈</Big>, `scale(${pop(t, r("confunden") - 0.2 + i * 0.5)})`)}
                {at(750, 1000 + i * 340, <Tile ch={a} size={220} bad={1} />, `scale(${pop(t, r("confunden") - 0.1 + i * 0.5)})`)}
              </React.Fragment>
            ))}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 5. 80 MILLONES =================
const PlateWall: React.FC = () => {
  const t = useSec();
  return (
    <AbsoluteFill style={{ opacity: 0.22 }}>
      {Array.from({ length: 4 * 16 }, (_, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const y = ((row * 110 - t * 160) % 1760 + 1760) % 1760 + 160;
        return <div key={i} style={{ position: "absolute", left: 20 + col * 265, top: y }}><Plate text={randPlate(i * 7 + 3)} w={240} /></div>;
      })}
    </AbsoluteFill>
  );
};
const Millones: React.FC = () => {
  const r = useR("millones");
  const t = useSec();
  const c0 = r("80") - 0.3;
  const v = interpolate(t, [c0, c0 + 0.9], [0, 80_000_000], clamp);
  const pob = t > r("una") - 0.2;
  const sob = t > r("sobran") - 0.3;
  const bar = (x: number, h: number, col: string, label: string, k: number) => (
    <div style={{ position: "absolute", left: x, bottom: 1920 - 1720, width: 260, height: h * k, background: col, border: `7px solid ${C.ink}`, borderRadius: "20px 20px 0 0", display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
      <div style={{ marginTop: 14, fontFamily: FONT, fontWeight: 900, fontSize: 48, color: "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Night road={false} tint="#0A1A2A" />
      <PlateWall />
      <Camera dur={5.9} zoom={[1, 1.06]} punchAt={[0.1, c0, r("español"), r("sobran")]}>
        <Tag at={0.1} x={540} y={680} bg={C.yellow} size={48} rotate={-2}>🔢 20 × 20 × 20 × 10.000</Tag>
        {t > c0 && at(540, 900, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 116, color: C.ink, background: "#fff", border: `9px solid ${C.ink}`, borderRadius: 30, padding: "4px 34px", boxShadow: `0 12px 0 ${C.ink}`, whiteSpace: "nowrap" }}>{fmtDots(v)}</div>, `scale(${pop(t, c0)}) rotate(-2deg)`)}
        {pob && (
          <>
            {bar(110, 760, C.sky, "80 M", lin(t, r("una") - 0.2, r("una") + 0.4))}
            {bar(470, 470, C.orange, "49 M", lin(t, r("español") - 0.3, r("español") + 0.3))}
            {at(240, 1770, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", whiteSpace: "nowrap" }}>🚗 MATRÍCULAS</div>)}
            {at(600, 1770, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", whiteSpace: "nowrap" }}>👥 ESPAÑOLES</div>)}
          </>
        )}
        {sob && at(880, 1250, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.ink, background: C.mint, border: `8px solid ${C.ink}`, borderRadius: 26, padding: "8px 22px", boxShadow: `0 10px 0 ${C.ink}`, textAlign: "center", lineHeight: 1.05 }}>SOBRAN<br />30 M</div>, `scale(${pop(t, r("sobran") - 0.3)}) rotate(5deg)`)}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 6. YA VAMOS POR LA N (la mitad) =================
const Mitad: React.FC = () => {
  const r = useR("mitad");
  const t = useSec();
  const fill = lin(t, r("vamos") - 0.2, r("mitad") - 0.3);
  const half = t > r("mitad") - 0.3;
  const years = t > r("media") - 0.3;
  return (
    <AbsoluteFill>
      <Night road={false} />
      <Camera dur={6.6} zoom={[1, 1.06]} punchAt={[0.1, r("infinitas"), r("mitad"), r("26")]}>
        <Tag at={0.1} x={540} y={680} bg={half ? C.yellow : "#fff"} size={50} rotate={-3}>
          {half ? "🔠 ¡YA VAMOS POR LA N!" : "♾️ PARECEN INFINITAS…"}
        </Tag>
        {t < r("pero") && at(540, 1250, <Big size={300} color="#fff" stroke={16}>∞</Big>, `scale(${pop(t, 0.2)}) rotate(${Math.sin(t * 3) * 6}deg)`)}
        {t >= r("pero") &&
          LET.split("").map((ch, i) => {
            const col = i % 5, row = Math.floor(i / 5);
            const used = i < 10 && fill * 10 > i;
            const isN = i === 10;
            return (
              <React.Fragment key={ch}>
                {at(190 + col * 175, 880 + row * 160, <div style={{ width: 140, height: 130, borderRadius: 24, background: isN && half ? C.yellow : used ? C.mint : "#F1F2F6", border: `6px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 80, color: C.ink }}>{ch}</div>, `scale(${pop(t, r("pero") + i * 0.02) * (isN && half ? 1.12 + 0.05 * Math.sin(t * 8) : 1)})`)}
              </React.Fragment>
            );
          })}
        {half && at(years ? 300 : 540, 1580, <Big size={130} color={C.mint} stroke={14}>50 %</Big>, `scale(${pop(t, r("mitad") - 0.3)})`)}
        {years && at(780, 1580, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.ink, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 24, padding: "6px 24px", boxShadow: `0 10px 0 ${C.ink}`, whiteSpace: "nowrap" }}>⏱️ 26 AÑOS</div>, `scale(${pop(t, r("media") - 0.3)}) rotate(4deg)`)}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 7. A ESTE RITMO: 2050–2060 =================
const Ritmo: React.FC = () => {
  const r = useR("ritmo");
  const t = useSec();
  const y50 = r("2050") - 0.2;
  const year = Math.round(interpolate(t, [0.2, y50], [2026, 2050], clamp));
  const range = t > r("2060") - 0.3;
  const barrier = lin(t, 0.3, r("2060"));
  return (
    <AbsoluteFill>
      <Night speed={2.4} />
      <Camera dur={4.2} zoom={[1, 1.08]} punchAt={[0.1, y50, r("2060")]}>
        <Tag at={0.1} x={540} y={680} bg="#fff" size={48} rotate={-2}>📅 A ESTE RITMO, SE ACABAN…</Tag>
        {/* barrera final con la 9999 ZZZ, se acerca */}
        {at(540, 1180 + barrier * 40, (
          <div style={{ textAlign: "center" }}>
            <Plate text="9999 ZZZ" w={360} />
            <div style={{ marginTop: 10, width: 560, height: 46, background: `repeating-linear-gradient(90deg, #fff 0 60px, ${C.coral} 60px 120px)`, border: `6px solid ${C.ink}`, borderRadius: 10 }} />
          </div>
        ), `scale(${0.45 + barrier * 0.55})`)}
        {at(540, 1640, <Car w={560} color="#E63946" plate="4129 NVD" />, `translateY(${Math.sin(t * 14) * 3}px)`)}
        {at(range ? 540 : 260, range ? 940 : 900, (
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: range ? 92 : 100, color: C.ink, background: C.yellow, border: `9px solid ${C.ink}`, borderRadius: 26, padding: "4px 30px", boxShadow: `0 12px 0 ${C.ink}`, whiteSpace: "nowrap" }}>{range ? "2050 – 2060" : year}</div>
        ), `scale(${pop(t, 0.2) * (range ? pop(t, r("2060") - 0.3) : 1)}) rotate(-3deg)`)}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 8. ¿VOLVER A EMPEZAR? IMPOSIBLE: multas cruzadas =================
const Empezar: React.FC = () => {
  const r = useR("empezar");
  const t = useSec();
  const no = r("no", 3) - 0.2;
  const two = t > r("misma") - 0.3;
  const fine = r("multa") - 0.2;
  const fp = lin(t, fine, fine + 1.0);
  return (
    <AbsoluteFill>
      <Night road={false} tint="#1A0A20" />
      <Camera dur={7.4} zoom={[1, 1.07]} punchAt={[0.1, r("volver"), no, r("misma"), r("multa"), r("otro")]}>
        <Tag at={0.1} x={540} y={680} bg={two ? C.yellow : "#fff"} size={two ? 44 : 50} rotate={-2}>
          {two ? "👯 DOS COCHES, LA MISMA MATRÍCULA" : "🔁 ¿VOLVER A EMPEZAR?"}
        </Tag>
        {!two ? (
          <>
            {at(540, 1060, <Plate text={t > r("volver") - 0.2 ? "0000 BBB" : "9999 ZZZ"} w={820} />, `scale(${pop(t, 0.2)}) rotate(${t > r("volver") - 0.2 ? 0 : -2}deg)`)}
            {t > r("volver") - 0.2 && at(540, 1360, <div style={{ fontSize: 160, transform: `rotate(${-t * 240}deg)` }}>🔄</div>)}
            {t > no && at(540, 1600, <Stamp text="✗ NO SE PUEDE" color={C.coral} k={lin(t, no, no + 0.25)} rotate={-6} size={84} />)}
          </>
        ) : (
          <>
            {at(290, 1380, <Car w={460} color="#B8BCC8" plate="0000 BBB" />, `scale(${pop(t, r("misma") - 0.3)})`)}
            {at(790, 1380, <Car w={460} color="#2FA36B" plate="0000 BBB" />, `scale(${pop(t, r("misma") - 0.15)})`)}
            {at(540, 1160, <Big size={110} color={C.coral} stroke={12}>=</Big>, `scale(${pop(t, r("misma"))})`)}
            {t > fine && at(290 + fp * 500, 1000 - Math.sin(fp * Math.PI) * 200, (
              <div style={{ width: 200, background: "#FFF6D6", border: `6px solid ${C.ink}`, borderRadius: 12, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.coral, textAlign: "center", padding: "10px 0", boxShadow: `0 8px 0 ${C.ink}` }}>
                MULTA
                <div style={{ fontSize: 26, color: C.ink }}>0000 BBB</div>
              </div>
            ), `rotate(${fp * 20 - 10}deg) scale(${pop(t, fine)})`)}
            {fp >= 1 && at(900, 1130, <div style={{ fontSize: 110 }}>😡</div>, `scale(${pop(t, fine + 1)})`)}
            {fp >= 1 && at(220, 1130, <div style={{ fontSize: 100 }}>😇</div>, `scale(${pop(t, fine + 1.1)})`)}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 9. TRANQUILO: TU MATRÍCULA NO CAMBIA =================
const Tranquilo: React.FC = () => {
  const r = useR("tranquilo");
  const t = useSec();
  const ok = t > r("cambia") - 0.3;
  const lock = t > r("quedan") - 0.3;
  return (
    <AbsoluteFill>
      <Night />
      <Camera dur={5} zoom={[1.02, 1.1]} punchAt={[0.1, r("cambia"), r("quedan")]}>
        <Tag at={0.1} x={540} y={680} bg={C.mint} size={50} rotate={-3}>😌 TU MATRÍCULA NO CAMBIA</Tag>
        {at(540, 1000, <Plate text="4821 KLM" w={820} glow={ok ? "rgba(61,220,151,0.8)" : undefined} />, `scale(${pop(t, 0.2)}) rotate(-2deg)`)}
        {ok && at(900, 900, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 130, color: C.mint, WebkitTextStroke: `10px ${C.ink}`, paintOrder: "stroke fill" }}>✓</div>, `scale(${pop(t, r("cambia") - 0.3)})`)}
        {at(540, 1560, <Car w={620} color="#E63946" plate="4821 KLM" />)}
        {lock && at(540, 1270, <div style={{ fontSize: 120 }}>🔒</div>, `scale(${pop(t, r("quedan") - 0.3)})`)}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 10. LOS NUEVOS: OTRO FORMATO (¿una letra o un número más?) =================
const Formato: React.FC = () => {
  const r = useR("formato");
  const t = useSec();
  const opts = t > r("suena") - 0.3;
  const pick = t > r("letra", 2) - 0.3;
  const c0 = r("1.600") - 0.3;
  const v = interpolate(t, [c0, c0 + 0.9], [80, 1600], clamp);
  const label = pick ? "✅ CON UNA LETRA MÁS…" : opts ? "🤔 ¿UNA LETRA O UN NÚMERO MÁS?" : "🆕 LOS NUEVOS: OTRO FORMATO";
  return (
    <AbsoluteFill>
      <Night road={!opts} />
      <Camera dur={9} zoom={[1, 1.06]} punchAt={[0.1, r("suena"), r("letra", 1), r("número", 2), r("letra", 2), r("1.600")]}>
        <Tag at={0.1} x={540} y={680} bg={pick ? C.mint : C.yellow} size={label.length > 26 ? 42 : 48} rotate={-2}>{label}</Tag>
        {!opts ? (
          <>
            {at(540, 1000, <Plate text="???? ???" w={800} glow="rgba(255,210,63,0.7)" />, `scale(${pop(t, 0.2)}) rotate(${Math.sin(t * 4) * 2}deg)`)}
            {at(540, 1560, <Car w={620} color="#7B2FF7" plate="???? ???" />, `translateX(${(1 - pop(t, 0.1)) * 600}px)`)}
            {at(880, 1250, <div style={{ fontSize: 110 }}>✨</div>, `scale(${pop(t, 0.5)}) rotate(${t * 40}deg)`)}
          </>
        ) : (
          <>
            {t > r("letra", 1) - 0.3 && at(540, 930, (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#fff", marginBottom: 12 }}>➕ UNA LETRA</div>
                <Plate text="0000 BBBB" w={760} glow={pick ? "rgba(61,220,151,0.9)" : undefined} />
              </div>
            ), `scale(${pop(t, r("letra", 1) - 0.3) * (pick ? 1.06 : 1)})`)}
            {t > r("número", 2) - 0.3 && at(540, 1250, (
              <div style={{ textAlign: "center", opacity: pick ? 0.35 : 1 }}>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#fff", marginBottom: 12 }}>➕ UN NÚMERO</div>
                <Plate text="00000 BBB" w={760} />
              </div>
            ), `scale(${pop(t, r("número", 2) - 0.3) * (pick ? 0.9 : 1)})`)}
            {t > c0 && at(540, 1600, (
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.ink, background: C.yellow, border: `9px solid ${C.ink}`, borderRadius: 28, padding: "6px 30px", boxShadow: `0 12px 0 ${C.ink}`, whiteSpace: "nowrap", textAlign: "center", lineHeight: 1.05 }}>
                {fmtDots(v)} MILLONES
                <div style={{ fontSize: 40 }}>🚗 DE COCHES</div>
              </div>
            ), `scale(${pop(t, c0)}) rotate(-3deg)`)}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 11. CIERRE: se acaba la forma de escribirlas + mándaselo a tu amigo =================
const Cierre: React.FC = () => {
  const r = useR("cierre");
  const t = useSec();
  const write = t > r("acaba", 3) - 0.3;
  const share = t > r("mándaselo") - 0.3;
  const k = lin(t, r("forma") - 0.2, r("escribirlas") + 0.2);
  return (
    <AbsoluteFill>
      <Night />
      <Camera dur={8} zoom={[1, 1.06]} punchAt={[0.1, r("acaban", 2), r("forma"), r("mándaselo"), r("coches", 4)]}>
        <Tag at={0.1} x={540} y={680} bg={share ? C.yellow : "#fff"} size={share ? 50 : 42} rotate={-2}>
          {share ? "📤 ¡MÁNDASELO A TU AMIGO!" : "✍️ SE ACABA LA FORMA DE ESCRIBIRLAS"}
        </Tag>
        {!share ? (
          <>
            {at(540, 1000, <Plate text="0000 BBB" w={760} strike={write && k > 0.3} />, `scale(${pop(t, 0.2) * (1 - k * 0.15)}) translateY(${-k * 40}px)`)}
            {k > 0.4 && at(540, 1300, <Plate text="0000 BBBB" w={760} glow="rgba(61,220,151,0.85)" />, `scale(${pop(t, r("forma"))})`)}
            {k > 0.4 && at(860, 1180, <div style={{ fontSize: 110 }}>✍️</div>, `rotate(${Math.sin(t * 10) * 10}deg)`)}
            {at(540, 1640, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.mint, WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>✓ MATRÍCULAS PARA RATO</div>, `scale(${pop(t, r("acaban", 2) - 0.2)})`)}
          </>
        ) : (
          <>
            <div style={{ position: "absolute", left: 230 - 790 * 0.22, top: 1720 - 790 * (492 / 520) }}>
              <StandingPerson size={790} shirt="#FF8A3D" shirtDark="#D96A22" pants="#2E3A6E" hair="#3B2A20" />
            </div>
            {at(230, 920, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", background: C.violet, border: `6px solid ${C.ink}`, borderRadius: 18, padding: "4px 18px", whiteSpace: "nowrap" }}>🔧 TU AMIGO</div>, `scale(${pop(t, r("amigo") - 0.2)})`)}
            {at(720, 1560, <Car w={520} color="#E63946" plate="4821 KLM" />, `scale(${pop(t, r("mándaselo") - 0.3)})`)}
            {at(760, 1080, <EyeMascot size={200} />, `scale(${pop(t, r("mándaselo") - 0.1) * 0.9})`)}
            {at(760, 1270, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: "#fff", background: t > r("coches", 4) + 0.4 ? "#3A3A3A" : "#FF0033", border: `7px solid ${C.ink}`, borderRadius: 999, padding: "10px 40px", boxShadow: `0 8px 0 ${C.ink}`, whiteSpace: "nowrap" }}>{t > r("coches", 4) + 0.4 ? "✓ SUSCRITO" : "SUSCRIBIRME"}</div>, `scale(${pop(t, r("amigo"))})`)}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

const SFX = (): [number, string, number][] => [
  [0, "whoosh", 0.35], [0.05, "tick", 0.25], [1.0, "tick", 0.25], [2.0, "tick", 0.25], [W("9999") - 0.15, "boom", 0.45], [W("porque"), "tick", 0.3],
  [SCENES.cola[0], "whoosh", 0.4], [SCENES.cola[0] + 0.3, "ding", 0.35], [W("siguiente") - 0.3, "ding", 0.35], [W("número") - 0.2, "ding", 0.35],
  [SCENES.primera[0], "whoosh", 0.4], [W("0000") - 0.3, "boom", 0.4],
  [SCENES.letras[0], "whoosh", 0.4], [W("vocales"), "pop", 0.4], [W("palabrotas"), "bubble", 0.35], [W("ni") - 0.2, "pop", 0.4], [W("ni") + 0.3, "pop", 0.4], [W("confunden"), "whoosh", 0.3],
  [SCENES.millones[0], "whoosh", 0.4], [W("80") - 0.3, "rise", 0.3], [W("80") + 0.6, "boom", 0.4], [W("sobran"), "ding", 0.4],
  [SCENES.mitad[0], "whoosh", 0.4], [W("pero"), "pop", 0.35], [W("mitad"), "ding", 0.4], [W("26"), "pop", 0.35],
  [SCENES.ritmo[0], "whoosh", 0.4], [W("2050"), "boom", 0.4], [W("2060"), "ding", 0.35],
  [SCENES.empezar[0], "whoosh", 0.4], [W("volver"), "rise", 0.3], [W("no", 3), "boom", 0.4], [W("misma"), "pop", 0.4], [W("multa"), "whoosh", 0.35], [W("multa") + 0.85, "hiss", 0.25],
  [SCENES.tranquilo[0], "whoosh", 0.4], [W("cambia"), "ding", 0.4], [W("quedan"), "pop", 0.4],
  [SCENES.formato[0], "whoosh", 0.4], [W("letra", 1), "pop", 0.4], [W("número", 2), "pop", 0.4], [W("letra", 2), "ding", 0.4], [W("1.600"), "boom", 0.4],
  [SCENES.cierre[0], "whoosh", 0.4], [W("forma"), "pop", 0.35], [W("mándaselo"), "whoosh", 0.4], [W("coches", 4) + 0.4, "ding", 0.45],
];

export const Video15: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0A0F2A" }}>
      <Scene k="hook"><Hook /></Scene>
      <Scene k="cola"><SceneIn type="left"><Cola /></SceneIn></Scene>
      <Scene k="primera"><SceneIn type="zoom"><Primera /></SceneIn></Scene>
      <Scene k="letras"><SceneIn type="up"><Letras /></SceneIn></Scene>
      <Scene k="millones"><SceneIn type="zoom"><Millones /></SceneIn></Scene>
      <Scene k="mitad"><SceneIn type="left"><Mitad /></SceneIn></Scene>
      <Scene k="ritmo"><SceneIn type="up"><Ritmo /></SceneIn></Scene>
      <Scene k="empezar"><SceneIn type="zoom"><Empezar /></SceneIn></Scene>
      <Scene k="tranquilo"><SceneIn type="left"><Tranquilo /></SceneIn></Scene>
      <Scene k="formato"><SceneIn type="zoom"><Formato /></SceneIn></Scene>
      <Scene k="cierre"><SceneIn type="up"><Cierre /></SceneIn></Scene>

      <Captions words={words} keywords={KEYWORDS} top={300} />

      <Audio src={staticFile("v15/voz.mp3")} />
      <Audio src={staticFile("v15/musica.mp3")} volume={(f) => interpolate(f / fps, [0, 0.8, END - 1.0, END], [0, 0.1, 0.1, 0], clamp)} />
      {SFX().map(([t0, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(t0 * fps))} durationInFrames={Math.round(2.2 * fps)} name={`sfx-${name}`}>
          <Audio src={staticFile(`v15/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
