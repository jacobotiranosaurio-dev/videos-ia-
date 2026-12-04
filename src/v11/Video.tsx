import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { Big, C, Camera, FONT, SceneIn, Tag, clamp, lin, makeWordClock, useSec } from "../lib/core";
import { EyeMascot } from "../lib/chars";
import { Captions, Word } from "../lib/Captions";
import { Stamp } from "../lib/politics";
import { Astronaut, Starfield } from "../lib/space";
import wordsJson from "./words.json";

// Voz: Dan (ElevenLabs, generada por el usuario). words.json = tiempos reales por palabra (transcripción ElevenLabs Scribe).
const words = wordsJson as Word[];
const W = makeWordClock(words);
const B = (tok: string, n = 1, pre = 0.2) => W(tok, n) - pre;
const END = W("más", 1, true) + 0.7;
export const V11_DURATION = Math.round(END * 30) / 30;

const KEYWORDS = [
  "casco", "espacio", "explotarías", "15", "segundos", "cuenta", "atrás", "1:", "aire", "pulmones", "fatal", "5:", "saliva", "hervir",
  "caliente", "10:", "hinchas", "globo", "piel", "aguanta", "15:", "desmayas", "verdad", "1966", "nasa", "soltó", "traje", "vacío",
  "burbujeando", "lengua", "desmayó", "despertó", "secuela", "oídos", "toca", "sígueme",
];

const SCENES = (() => {
  const b = {
    hook: 0,
    cuenta: B("empieza", 1, 0.3),
    caso: B("esto", 1, 0.35),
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
const useR = (k: K) => (tok: string, n = 1) => W(tok, n) - SCENES[k][0];
const pop = (t: number, at: number) => {
  const x = Math.max(0, t - at);
  return t < at ? 0 : 1 - Math.exp(-x * 9) * Math.cos(x * 18);
};

// ---------- Fondo: Tierra + estación espacial ----------
const Earth: React.FC<{ size?: number }> = ({ size = 900 }) => {
  const t = useSec();
  return (
    <svg width={size} height={size} viewBox="0 0 400 400">
      <defs>
        <clipPath id="earth"><circle cx={200} cy={200} r={190} /></clipPath>
      </defs>
      <circle cx={200} cy={200} r={196} fill="#7FD3FF" opacity={0.35} />
      <circle cx={200} cy={200} r={190} fill="#2F7DE1" />
      <g clipPath="url(#earth)" transform={`translate(${(t * 8) % 120 - 60} 0)`}>
        {[[90, 120, 70, 50], [230, 90, 60, 40], [180, 230, 90, 60], [320, 260, 60, 45], [60, 280, 50, 40], [400, 140, 60, 50]].map(([x, y, rx, ry], i) => (
          <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#3FBF4C" transform={`rotate(${i * 25} ${x} ${y})`} />
        ))}
        {[[120, 70], [280, 190], [150, 320]].map(([x, y], i) => (
          <ellipse key={`c${i}`} cx={x + Math.sin(t + i) * 10} cy={y} rx={70} ry={14} fill="#fff" opacity={0.7} />
        ))}
      </g>
      <circle cx={200} cy={200} r={190} fill="none" stroke={C.ink} strokeWidth={8} />
    </svg>
  );
};
const Station: React.FC<{ w?: number }> = ({ w = 520 }) => (
  <svg width={w} height={w * 0.45} viewBox="0 0 520 234">
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${i ? 360 : 0} 40)`}>
        <rect width={160} height={150} rx={8} fill="#2B4FA8" stroke={C.ink} strokeWidth={6} />
        {[1, 2, 3].map((k) => <path key={k} d={`M${k * 40} 0 L${k * 40} 150`} stroke="#7FA8FF" strokeWidth={3} />)}
        <path d="M0 75 L160 75" stroke="#7FA8FF" strokeWidth={3} />
      </g>
    ))}
    <rect x={160} y={105} width={200} height={20} fill="#B8C2CC" stroke={C.ink} strokeWidth={5} />
    <rect x={200} y={70} width={120} height={90} rx={30} fill="#E5E9F0" stroke={C.ink} strokeWidth={6} />
    <circle cx={260} cy={115} r={16} fill="#7FD3FF" stroke={C.ink} strokeWidth={5} />
  </svg>
);

// ---------- Cronómetro gigante de la cuenta atrás ----------
const Countdown: React.FC<{ value: number; danger: number }> = ({ value, danger }) => {
  const col = danger > 0.66 ? C.coral : danger > 0.33 ? C.yellow : C.mint;
  return (
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 110, color: col, background: "rgba(10,12,40,0.88)", border: `9px solid ${col}`, borderRadius: 34, padding: "0 40px", boxShadow: `0 0 50px ${col}88, 0 12px 0 ${C.ink}`, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
      ⏱ 00:{String(value).padStart(2, "0")}
    </div>
  );
};

// ================= 1. HOOK: se quita el casco =================
const Hook: React.FC = () => {
  const r = useR("hook");
  const t = useSec();
  const off = lin(t, r("quitaras") - 0.1, r("casco") + 0.3);
  return (
    <AbsoluteFill>
      <Starfield />
      <div style={{ position: "absolute", left: 540, top: 2080, transform: "translate(-50%,-50%)" }}>
        <Earth size={1150} />
      </div>
      <div style={{ position: "absolute", left: 830, top: 780, transform: `translate(-50%,-50%) rotate(${-8 + Math.sin(t * 0.6) * 3}deg)` }}>
        <Station w={420} />
      </div>
      <Camera dur={8} zoom={[1.04, 1.14]} punchAt={[0, r("casco"), r("explotarías"), r("15")]}>
        <div style={{ position: "absolute", left: 470, top: 1130 + Math.sin(t * 1.4) * 14, transform: `translate(-50%,-50%) rotate(${Math.sin(t * 0.9) * 6}deg)` }}>
          <Astronaut size={340} helmet={off < 0.5} holdHelmet={off >= 0.5 ? off : 0} mood={t > r("explotarías") ? "scared" : "wow"} flail={false} />
        </div>
        {t > r("explotarías") - 0.2 && t < r("15") - 0.2 && (
          <div style={{ position: "absolute", left: 540, top: 640, transform: "translate(-50%,-50%)" }}>
            <Stamp text="💥 NO EXPLOTARÍAS" color={C.mint} k={lin(t, r("explotarías") - 0.2, r("explotarías") + 0.05)} rotate={-5} size={62} />
          </div>
        )}
        {t > r("15") - 0.2 && <Tag at={r("15") - 0.2} x={540} y={640} bg={C.coral} color="#fff" size={62} rotate={3}>⏳ TIENES 15 SEGUNDOS</Tag>}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 2. CUENTA ATRÁS =================
const Cuenta: React.FC = () => {
  const r = useR("cuenta");
  const t = useSec();
  const marks = [r("segundo", 2), r("segundo", 3), r("segundo", 4), r("segundo", 5)];
  const vals = [1, 5, 10, 15];
  let value = 0;
  let phase = -1;
  marks.forEach((m, i) => {
    if (t >= m) {
      phase = i;
      value = vals[i];
    }
  });
  // entre marcas, el reloj avanza suavemente hasta la siguiente
  if (phase >= 0 && phase < 3) value = Math.floor(interpolate(t, [marks[phase], marks[phase + 1]], [vals[phase], vals[phase + 1] - 1], clamp));
  const puff = phase >= 2 ? lin(t, r("hinchas") - 0.2, r("globo") + 0.2) : 0;
  const faint = phase >= 3 && t > r("desmayas") - 0.15;
  const mood = faint ? "faint" : phase === 0 ? "exhale" : phase === 1 ? "bubbles" : phase === 2 ? "puff" : "scared";
  const labels: { at: number; until: number; text: string; bg: string; color?: string }[] = [
    { at: r("aire"), until: marks[1], text: "💨 SUELTA EL AIRE", bg: "#DDEBFF" },
    { at: r("saliva"), until: marks[2], text: t > r("caliente") - 0.3 ? "🫧 HIERVE… ¡SIN CALOR!" : "🫧 TU SALIVA HIERVE", bg: "#BFE8FF" },
    { at: r("hinchas"), until: marks[3], text: t > r("aguanta", 2) - 0.3 ? "🎈 …PERO LA PIEL AGUANTA ✓" : "🎈 TE HINCHAS UN POCO", bg: C.yellow },
    { at: r("desmayas"), until: 99, text: "💤 TE DESMAYAS", bg: C.coral, color: "#fff" },
  ];
  return (
    <AbsoluteFill>
      <Starfield />
      <div style={{ position: "absolute", left: 540, top: 2080, transform: "translate(-50%,-50%)" }}>
        <Earth size={1150} />
      </div>
      <AbsoluteFill style={{ background: `rgba(255,40,60,${phase >= 0 ? 0.04 + phase * 0.05 : 0})` }} />
      <Camera dur={20} zoom={[1, 1.1]} punchAt={marks}>
        <div style={{ position: "absolute", left: 540, top: 650, transform: `translate(-50%,-50%) scale(${pop(t, 0.1) * (1 + 0.08 * Math.max(0, ...marks.map((m) => (t > m ? Math.exp(-(t - m) * 5) : 0))))})` }}>
          <Countdown value={value} danger={value / 15} />
        </div>
        <div style={{ position: "absolute", left: 540, top: 1200 + Math.sin(t * 1.2) * 12, transform: `translate(-50%,-50%) rotate(${faint ? 70 * lin(t, r("desmayas"), r("desmayas") + 0.6) : Math.sin(t * 0.9) * 5}deg)` }}>
          <Astronaut size={360} helmet={false} mood={mood as never} puff={puff} flail={!faint && phase < 2} />
        </div>
        {/* pulmones en apuros */}
        {phase === 0 && t > r("pulmones") - 0.2 && (
          <div style={{ position: "absolute", left: 830, top: 1060, transform: `translate(-50%,-50%) scale(${pop(t, r("pulmones") - 0.2)}) rotate(${Math.sin(t * 12) * 4}deg)` }}>
            <svg width={200} height={190} viewBox="0 0 200 190">
              <path d="M95 20 L95 70 Q60 40 40 70 Q10 120 30 170 Q70 185 92 150Z" fill="#FF9EC4" stroke={C.ink} strokeWidth={7} />
              <path d="M105 20 L105 70 Q140 40 160 70 Q190 120 170 170 Q130 185 108 150Z" fill="#FF9EC4" stroke={C.ink} strokeWidth={7} />
              <text x={100} y={130} textAnchor="middle" fontSize={56}>😵</text>
            </svg>
          </div>
        )}
        {labels.map((l, i) =>
          t > l.at - 0.15 && t < l.until ? (
            <Tag key={i} at={l.at - 0.15} x={540} y={1560} bg={l.bg} color={l.color ?? C.ink} size={48} rotate={i % 2 ? 2 : -2}>
              {l.text}
            </Tag>
          ) : null,
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 3. CASO REAL: 1966 =================
const Chamber: React.FC<{ air: number }> = ({ air }) => {
  const t = useSec();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect x={60} y={720} width={960} height={900} rx={60} fill="#3A4256" stroke={C.ink} strokeWidth={12} />
      <rect x={100} y={760} width={880} height={820} rx={40} fill={`rgb(${30 + air * 120}, ${36 + air * 150}, ${60 + air * 170})`} stroke={C.ink} strokeWidth={8} />
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={90 + i * 100} cy={740} r={10} fill="#B8C2CC" stroke={C.ink} strokeWidth={4} />)}
      <rect x={100} y={1480} width={880} height={100} fill="#2A3040" />
      {air > 0 &&
        Array.from({ length: 10 }, (_, i) => {
          const p = ((t * 1.6 + i / 10) % 1);
          return <path key={i} d={`M${120 + p * 820} ${820 + i * 64} l60 0`} stroke="#DDEBFF" strokeWidth={8} strokeLinecap="round" opacity={(1 - p) * air} />;
        })}
    </svg>
  );
};
const Caso: React.FC = () => {
  const r = useR("caso");
  const t = useSec();
  const leak = t > r("soltó") - 0.1;
  const faint = t > r("desmayó") - 0.1 && t < r("despertó") - 0.1;
  const air = lin(t, r("aire", 2) - 0.2, r("enseguida") + 0.3);
  const awake = t > r("despertó") - 0.1;
  const inside = t > r("traje") - 0.3;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#1B2250,#0B1030)" }} />
      <Camera dur={18} zoom={[1, 1.06]} punchAt={[r("1966"), r("soltó"), r("desmayó"), r("despertó"), r("oídos")]}>
        {!inside && (
          <>
            <div style={{ position: "absolute", left: 300, top: 1000, transform: `translate(-50%,-50%) scale(${pop(t, r("1966")) * 0.9}) rotate(-6deg)` }}>
              <div style={{ width: 300, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 26, overflow: "hidden", textAlign: "center", fontFamily: FONT, boxShadow: `0 12px 0 ${C.ink}` }}>
                <div style={{ background: C.coral, color: "#fff", fontWeight: 900, fontSize: 40, padding: "8px 0" }}>AÑO</div>
                <div style={{ fontWeight: 900, fontSize: 96, color: C.ink }}>1966</div>
              </div>
            </div>
            <div style={{ position: "absolute", left: 770, top: 1060, transform: `translate(-50%,-50%) scale(${pop(t, r("técnico") - 0.2)})` }}>
              <Astronaut size={300} mood="ok" flail={false} />
            </div>
            {t > r("nasa") && <Tag at={r("nasa")} x={540} y={680} bg="#fff" size={54} rotate={-3}>🚀 TÉCNICO DE LA NASA</Tag>}
          </>
        )}
        {inside && (
          <>
            <Chamber air={air} />
            <div style={{ position: "absolute", left: 540, top: 1250, transform: `translate(-50%,-50%) rotate(${faint ? 80 : 0}deg)` }}>
              <Astronaut size={340} mood={faint ? "faint" : awake ? "ok" : t > r("saliva", 2) - 0.2 ? "bubbles" : "scared"} squash={leak && !awake ? 0.15 : 0} flail={!faint && !awake} />
            </div>
            {leak && t < r("enseguida") &&
              [0, 1, 2].map((i) => {
                const p = ((t * 2 + i / 3) % 1);
                return <div key={i} style={{ position: "absolute", left: 660 + p * 220, top: 1120 - p * 120, width: 40 + p * 60, height: 40 + p * 60, borderRadius: "50%", background: "#DDEBFF", opacity: (1 - p) * 0.8, border: `4px solid ${C.ink}` }} />;
              })}
            {t < r("saliva", 2) - 0.2 && <Tag at={r("traje") - 0.3} x={540} y={660} bg={C.coral} color="#fff" size={44} rotate={-3}>⚠ ¡SE LE SOLTÓ EL TRAJE!</Tag>}
            {t > r("saliva", 2) - 0.2 && t < r("desmayó") - 0.1 && <Tag at={r("saliva", 2) - 0.2} x={540} y={660} bg="#BFE8FF" size={44} rotate={3}>🫧 SALIVA BURBUJEANDO</Tag>}
            {faint && t < r("aire", 2) - 0.2 && <Tag at={r("desmayó") - 0.1} x={540} y={660} bg="#fff" size={52} rotate={-2}>💤 SE DESMAYA…</Tag>}
            {t > r("aire", 2) - 0.2 && t < r("despertó") - 0.1 && <Tag at={r("aire", 2) - 0.2} x={540} y={660} bg={C.mint} size={52} rotate={2}>💨 ¡AIRE YA!</Tag>}
            {awake && t < r("oídos") - 0.3 && (
              <div style={{ position: "absolute", left: 540, top: 660, transform: "translate(-50%,-50%)" }}>
                <Stamp text="✓ ¡DESPERTÓ!" color={C.mint} k={lin(t, r("despertó") - 0.1, r("despertó") + 0.15)} rotate={-5} size={70} />
              </div>
            )}
            {t > r("oídos") - 0.3 && <Tag at={r("oídos") - 0.3} x={540} y={660} bg={C.yellow} size={48} rotate={-2}>👂 SOLO LE DOLÍAN LOS OÍDOS</Tag>}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 4. CIERRE: el traje no se toca + CTA =================
const Cierre: React.FC = () => {
  const r = useR("cierre");
  const t = useSec();
  const follow = t >= r("sígueme") - 0.15;
  const pressed = t > r("sígueme") + 0.4;
  return (
    <AbsoluteFill>
      <Starfield />
      <div style={{ position: "absolute", left: 540, top: 2080, transform: "translate(-50%,-50%)" }}>
        <Earth size={1150} />
      </div>
      <Camera dur={6} zoom={[1, 1.08]} punchAt={[r("traje", 2), r("toca"), r("sígueme")]}>
        {!follow && (
          <>
            <div style={{ position: "absolute", left: 540, top: 1180 + Math.sin(t * 1.4) * 10, transform: "translate(-50%,-50%)" }}>
              <Astronaut size={360} mood="ok" flail={false} />
            </div>
            {t > r("traje", 2) - 0.2 && (
              <div style={{ position: "absolute", left: 540, top: 660, transform: "translate(-50%,-50%)" }}>
                <Stamp text="🚫 EL TRAJE NO SE TOCA" color={C.coral} k={lin(t, r("traje", 2) - 0.2, r("traje", 2) + 0.05)} rotate={-4} size={56} />
              </div>
            )}
          </>
        )}
        {follow && (
          <>
            <div style={{ position: "absolute", left: 540, top: 960, transform: `translate(-50%,-50%) scale(${pop(t, r("sígueme") - 0.15)})` }}>
              <EyeMascot size={360} />
            </div>
            <div style={{ position: "absolute", left: 540, top: 1250, transform: `translate(-50%,-50%) scale(${pop(t, r("sígueme"))}) rotate(-3deg)` }}>
              <Big size={110} color={C.yellow} stroke={13}>OJO AL DATO</Big>
            </div>
            <div style={{ position: "absolute", left: 540, top: 1420, transform: `translate(-50%,-50%) scale(${pop(t, r("sígueme") + 0.1)})` }}>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#fff", background: pressed ? "#3A3A3A" : "#FF0033", border: `8px solid ${C.ink}`, borderRadius: 999, padding: "14px 56px", boxShadow: `0 10px 0 ${C.ink}` }}>
                {pressed ? "✓ SUSCRITO" : "SUSCRIBIRME"}
              </div>
            </div>
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

const SFX = (): [number, string, number][] => [
  [0, "whoosh", 0.35], [W("casco"), "hiss", 0.3], [W("explotarías"), "pop", 0.45], [W("15"), "boom", 0.45],
  [SCENES.cuenta[0], "rumble", 0.2],
  [W("segundo", 2), "beat", 0.5], [W("aire"), "hiss", 0.3],
  [W("segundo", 3), "beat", 0.5], [W("saliva"), "bubble", 0.35],
  [W("segundo", 4), "beat", 0.5], [W("hinchas"), "inflate", 0.3],
  [W("segundo", 5), "beat", 0.55], [W("desmayas"), "boom", 0.45],
  [SCENES.caso[0], "whoosh", 0.4], [W("1966"), "pop", 0.45], [W("soltó"), "hiss", 0.35], [W("burbujeando"), "bubble", 0.35], [W("desmayó"), "boom", 0.4], [W("aire", 2), "hiss", 0.3], [W("despertó"), "ding", 0.45], [W("oídos"), "pop", 0.4],
  [SCENES.cierre[0], "whoosh", 0.4], [W("traje", 2), "boom", 0.4], [W("sígueme"), "whoosh", 0.4], [W("sígueme") + 0.4, "ding", 0.5],
];

export const Video11: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#070B24" }}>
      <Scene k="hook"><Hook /></Scene>
      <Scene k="cuenta"><SceneIn type="zoom"><Cuenta /></SceneIn></Scene>
      <Scene k="caso"><SceneIn type="up"><Caso /></SceneIn></Scene>
      <Scene k="cierre"><SceneIn type="zoom"><Cierre /></SceneIn></Scene>

      <Captions words={words} keywords={KEYWORDS} top={300} />

      <Audio src={staticFile("v11/voz.mp3")} />
      <Audio src={staticFile("v11/musica.mp3")} volume={(f) => interpolate(f / fps, [0, 0.8, END - 1.2, END - 0.6, END], [0, 0.1, 0.1, 0.18, 0], clamp)} />
      {SFX().map(([at, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(2.2 * fps)} name={`sfx-${name}`}>
          <Audio src={staticFile(`v11/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
