import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { Backdrop, Big, C, Camera, FONT, SceneIn, Tag, clamp, lin, makeWordClock, useSec } from "../lib/core";
import { Captions, Word } from "../lib/Captions";
import { Stamp } from "../lib/politics";
import { StandingPerson } from "../lib/bath";
import { Astronaut, Starfield } from "../lib/space";
import wordsJson from "./words.json";

// Voz: generada por el usuario en ElevenLabs. Se recortaron 2 frases secundarias ("Y no es broma" y "Por eso, por la noche
// mides un poquito menos…") para dejarlo en ~61 s, sin gastar créditos. words.json = Scribe sobre el audio recortado.
const words = wordsJson as Word[];
const W = makeWordClock(words);
const B = (tok: string, n = 1, pre = 0.2) => W(tok, n) - pre;
const END = W("espacio", 4, true) + 0.7;
export const V13_DURATION = Math.round(END * 30) / 30;

const KEYWORDS = [
  "crecer", "5", "cm", "cm,", "cm.", "espacio", "gravedad", "aplasta", "columna", "nada", "discos", "estiran", "acordeón", "creces", "caso",
  "gemelos", "idénticos", "misma", "2015", "nasa", "año", "alto", "alegría", "poco", "días", "dolor", "espalda", "4", "hernia",
  "vacaciones", "etiqueta", "bajito",
];

const SCENES = (() => {
  const b = {
    hook: 0,
    tierra: B("aquí", 1, 0.3),
    acordeon: B("los", 1, 0.3),
    gemelos: B("caso", 1, 0.6),
    mision: B("2015", 1, 0.45),
    vuelta: B("cuando", 1, 0.3),
    encoge: B("pero", 2, 0.3),
    espalda: B("además", 1, 0.4),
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
// Persona de pie anclada por los pies (StandingPerson: viewBox 230×520, pies en y=492)
const Person: React.FC<{ x: number; feet: number; size: number; pain?: boolean; shirt?: string; shirtDark?: string; hair?: string }> = ({ x, feet, size, ...p }) => (
  <div style={{ position: "absolute", left: x - size * 0.22, top: feet - size * (492 / 520) }}>
    <StandingPerson size={size} {...p} />
  </div>
);
const NameTag: React.FC<{ x: number; y: number; text: string; bg: string; k: number }> = ({ x, y, text, bg, k }) =>
  at(x, y, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.ink, background: bg, border: `6px solid ${C.ink}`, borderRadius: 18, padding: "4px 22px", whiteSpace: "nowrap", boxShadow: `0 6px 0 ${C.ink}` }}>{text}</div>, `scale(${k})`);

// ---------- Tierra ----------
const Earth: React.FC<{ size?: number }> = ({ size = 900 }) => {
  const t = useSec();
  return (
    <svg width={size} height={size} viewBox="0 0 400 400">
      <defs>
        <clipPath id="earth13"><circle cx={200} cy={200} r={190} /></clipPath>
      </defs>
      <circle cx={200} cy={200} r={196} fill="#7FD3FF" opacity={0.35} />
      <circle cx={200} cy={200} r={190} fill="#2F7DE1" />
      <g clipPath="url(#earth13)" transform={`translate(${(t * 8) % 120 - 60} 0)`}>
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
// Suelo de calle/parque (escenas en la Tierra)
const Ground: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#8FD3FF 0%,#C9ECFF 70%)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <circle cx={900} cy={720} r={90} fill="#FFE27A" stroke={C.ink} strokeWidth={6} />
      {[[160, 820], [620, 760]].map(([x, y], i) => (
        <g key={i} fill="#fff" stroke={C.ink} strokeWidth={5}>
          <ellipse cx={x} cy={y} rx={90} ry={34} />
          <ellipse cx={x + 60} cy={y - 20} rx={60} ry={34} />
        </g>
      ))}
      <rect x={0} y={1640} width={1080} height={280} fill="#5CC46B" stroke={C.ink} strokeWidth={6} />
      <rect x={0} y={1640} width={1080} height={22} fill="#48A957" />
    </svg>
  </AbsoluteFill>
);

// ---------- Columna vertebral (vértebras + discos) ----------
// stretch 0 = aplastada, 1 = normal, 2 = estirada (espacio). hurt = disco rojo
const Spine: React.FC<{ stretch: number; hurt?: number; scale?: number }> = ({ stretch, hurt = 0, scale = 1 }) => {
  const t = useSec();
  const n = 7;
  const vh = 46;
  const gap = 8 + stretch * 16;
  const total = n * vh + (n - 1) * gap;
  return (
    <svg width={260 * scale} height={(total + 40) * scale} viewBox={`0 0 260 ${total + 40}`} style={{ overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const y = 20 + i * (vh + gap);
        const w = 120 + i * 8;
        return (
          <g key={i}>
            {i < n - 1 && (
              <ellipse cx={130} cy={y + vh + gap / 2} rx={w / 2 - 6} ry={Math.max(5, gap / 2)} fill={hurt > 0 && i === n - 2 ? `rgb(255,${Math.round(150 - hurt * 90)},${Math.round(170 - hurt * 110)})` : "#7FD3FF"} stroke={C.ink} strokeWidth={5} />
            )}
            <rect x={130 - w / 2} y={y} width={w} height={vh} rx={16} fill="#F6E7C8" stroke={C.ink} strokeWidth={6} />
            <path d={`M${130 + w / 2 - 4} ${y + 14} l34 8 l-34 10`} fill="#F6E7C8" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          </g>
        );
      })}
      {hurt > 0 && (
        <g opacity={hurt} transform={`translate(0 ${20 + (n - 1) * (vh + gap) - gap / 2})`}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${-10 + i * 0} ${-20 + i * 20} l-40 ${-10 + i * 10}`} stroke={C.coral} strokeWidth={9} strokeLinecap="round" transform={`translate(${Math.sin(t * 20 + i) * 3} 0)`} />
          ))}
          {[0, 1, 2].map((i) => (
            <path key={`r${i}`} d={`M${270} ${-20 + i * 20} l40 ${-10 + i * 10}`} stroke={C.coral} strokeWidth={9} strokeLinecap="round" transform={`translate(${Math.sin(t * 20 + i) * 3} 0)`} />
          ))}
        </g>
      )}
    </svg>
  );
};

// ---------- Regla / cinta métrica vertical ----------
const Ruler: React.FC<{ h: number; mark?: number; label?: string }> = ({ h, mark, label }) => (
  <div style={{ position: "relative", width: 110, height: h }}>
    <svg width={110} height={h} style={{ position: "absolute", overflow: "visible" }}>
      <rect x={10} y={0} width={80} height={h} rx={12} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
      {Array.from({ length: Math.floor(h / 20) }, (_, i) => (
        <path key={i} d={`M10 ${h - i * 20} l${i % 5 === 0 ? 40 : 22} 0`} stroke={C.ink} strokeWidth={i % 5 === 0 ? 5 : 3} />
      ))}
      {mark !== undefined && <path d={`M-10 ${mark} L110 ${mark}`} stroke={C.coral} strokeWidth={8} strokeLinecap="round" />}
    </svg>
    {label && mark !== undefined && (
      <div style={{ position: "absolute", left: 120, top: mark - 34, fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.coral, WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{label}</div>
    )}
  </div>
);
const Arrows: React.FC<{ x: number; y: number; k: number; up?: boolean }> = ({ x, y, k, up = false }) => {
  const t = useSec();
  return (
    <>
      {[-1, 0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: x + i * 120, top: y + ((t * 120 + i * 40) % 80) * (up ? -1 : 1), transform: `translate(-50%,-50%) scale(${k})`, fontSize: 90, opacity: k }}>
          {up ? "⬆️" : "⬇️"}
        </div>
      ))}
    </>
  );
};

// ================= 1. HOOK: crece en el espacio =================
const Hook: React.FC = () => {
  const r = useR("hook");
  const t = useSec();
  const grow = lin(t, 0.4, r("espacio", 1, true));
  return (
    <AbsoluteFill>
      <Starfield />
      {at(540, 2050, <Earth size={1150} />)}
      <Camera dur={4.5} zoom={[1.04, 1.12]} punchAt={[0, r("5"), r("espacio")]}>
        {at(300, 1080 - grow * 50, <Ruler h={720} mark={60 + (1 - grow) * 110} label={`+${Math.round(grow * 5)} CM`} />)}
        <div style={{ position: "absolute", left: 640, top: 1120 + Math.sin(t * 1.4) * 14, transform: `translate(-50%,-50%) rotate(${Math.sin(t * 0.9) * 6}deg) scaleY(${1 + grow * 0.1})`, transformOrigin: "50% 100%" }}>
          <Astronaut size={360} mood="wow" flail={false} />
        </div>
        <Tag at={0} x={540} y={660} bg={C.yellow} size={56} rotate={-3}>
          🚀 ¿QUIERES CRECER 5 CM?
        </Tag>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 2. TIERRA vs ESPACIO: la gravedad aplasta =================
const Tierra: React.FC = () => {
  const r = useR("tierra");
  const t = useSec();
  const space = t > r("pero", 1) - 0.2;
  const squash = lin(t, r("aplasta") - 0.2, r("columna") + 0.3);
  const relax = lin(t, r("nada") - 0.3, r("aplaste") + 0.3);
  const stretch = space ? 1 - 0.6 + relax * 0.9 : 1 - squash * 0.6;
  return (
    <AbsoluteFill>
      {space ? <Starfield /> : <Ground />}
      <Camera dur={8} zoom={[1, 1.08]} punchAt={[0.1, r("gravedad"), r("aplasta"), r("pero", 1), r("nada")]}>
        {!space && <Person x={300} feet={1660} size={760} />}
        {!space && <Arrows x={300} y={760} k={lin(t, r("gravedad") - 0.2, r("gravedad") + 0.1)} />}
        {space && at(300, 1180 + Math.sin(t * 1.4) * 14, <Astronaut size={330} mood="ok" flail={false} />, `rotate(${Math.sin(t) * 8}deg)`)}
        {at(800, 1200, <Spine stretch={stretch} scale={0.95} />)}
        {at(800, 1560, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill" }}>TU COLUMNA</div>)}
        {!space ? (
          <Tag at={r("gravedad") - 0.2} x={540} y={660} bg="#fff" size={52} rotate={-3}>⬇ LA GRAVEDAD TE APLASTA</Tag>
        ) : (
          <Tag at={r("pero", 1) - 0.2} x={540} y={660} bg={C.mint} size={52} rotate={3}>🚀 EN EL ESPACIO: NADA</Tag>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 3. ACORDEÓN: los discos se estiran =================
const Acordeon: React.FC = () => {
  const r = useR("acordeon");
  const t = useSec();
  const k = lin(t, r("estiran") - 0.3, r("acordeón", 1, true));
  const breathe = Math.sin(t * 5) * 0.15 * k;
  return (
    <AbsoluteFill>
      <Starfield tint="#0B0F35" />
      <Camera dur={6.5} zoom={[1, 1.1]} punchAt={[0.1, r("estiran"), r("acordeón"), r("5", 2)]}>
        <Tag at={r("discos") - 0.2} x={540} y={660} bg="#BFE8FF" size={50} rotate={-2}>↕ LOS DISCOS SE ESTIRAN</Tag>
        {at(360, 1220, <Spine stretch={1 + k + breathe} scale={1.05} />)}
        {at(800, 1180, <Ruler h={640} mark={600 - lin(t, r("5", 2) - 0.3, r("5", 2) + 0.3) * 260} />)}
        {t > r("5", 2) - 0.3 && at(690, 780, <Big size={120} color={C.yellow} stroke={13} style={{ whiteSpace: "nowrap" }}>+5 CM</Big>, `scale(${pop(t, r("5", 2) - 0.3)}) rotate(-5deg)`)}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 4. GEMELOS: Scott y Mark =================
const SCOTT = { shirt: "#FF8A3D", shirtDark: "#D96A22", hair: "#8A6A4A" };
const MARK = { shirt: "#4C6FFF", shirtDark: "#3A57D6", hair: "#8A6A4A" };
const Gemelos: React.FC = () => {
  const r = useR("gemelos");
  const t = useSec();
  const both = r("scott") - 0.2;
  const same = t > r("misma", 2) - 0.2;
  return (
    <AbsoluteFill>
      <Ground />
      <Camera dur={8} zoom={[1, 1.08]} punchAt={[0.1, r("scott"), r("idénticos"), r("misma", 2)]}>
        {t < both ? (
          at(540, 1150, <Big size={110} color={C.yellow} stroke={12}>📂 CASO REAL</Big>, `scale(${pop(t, 0.1)}) rotate(-4deg)`)
        ) : (
          <>
            <div style={{ transform: `scale(${pop(t, both)})`, transformOrigin: "50% 90%", position: "absolute", inset: 0 }}>
              <Person x={360} feet={1660} size={760} {...SCOTT} />
              <Person x={720} feet={1660} size={760} {...MARK} />
            </div>
            <NameTag x={360} y={1730} text="SCOTT" bg={SCOTT.shirt} k={pop(t, r("scott"))} />
            <NameTag x={720} y={1730} text="MARK" bg="#9DB2FF" k={pop(t, r("mark"))} />
            {same && <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><path d={`M200 ${1660 - 760 * (454 / 520)} L900 ${1660 - 760 * (454 / 520)}`} stroke={C.coral} strokeWidth={8} strokeDasharray="24 16" opacity={lin(t, r("misma", 2) - 0.2, r("misma", 2))} /></svg>}
            <Tag at={r("gemelos") - 0.2} x={540} y={660} bg={same ? C.yellow : "#fff"} size={50} rotate={-3}>
              {same ? "👯 MISMA CARA, MISMA ALTURA" : "👯 GEMELOS IDÉNTICOS"}
            </Tag>
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 5. MISIÓN: un año en el espacio (pantalla partida) =================
const Mision: React.FC = () => {
  const r = useR("mision");
  const t = useSec();
  const split = r("scott", 2) - 0.2;
  const days = Math.round(interpolate(t, [r("año") - 0.2, r("compararlos", 1, true)], [1, 340], clamp));
  return (
    <AbsoluteFill>
      {t < split ? <Starfield /> : null}
      <Camera dur={7.5} zoom={[1, 1.05]} punchAt={[0.1, r("nasa"), r("scott", 2), r("año"), r("mark", 2)]}>
        {t < split ? (
          at(
            540,
            1150,
            <div style={{ width: 360, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 26, overflow: "hidden", textAlign: "center", fontFamily: FONT, boxShadow: `0 12px 0 ${C.ink}` }}>
              <div style={{ background: C.coral, color: "#fff", fontWeight: 900, fontSize: 44, padding: "8px 0" }}>AÑO</div>
              <div style={{ fontWeight: 900, fontSize: 110, color: C.ink }}>2015</div>
            </div>,
            `scale(${pop(t, 0.1)}) rotate(-5deg)`,
          )
        ) : (
          <>
            {/* izquierda: espacio (Scott) */}
            <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: 1920, overflow: "hidden" }}>
              <Starfield />
              {at(270, 1900, <Earth size={700} />)}
              {at(270, 1150 + Math.sin(t * 1.4) * 14, <Astronaut size={270} mood="ok" flail={false} />, `rotate(${Math.sin(t) * 8}deg)`)}
            </div>
            {/* derecha: Tierra (Mark) */}
            <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: 1920, overflow: "hidden", opacity: lin(t, r("mark", 2) - 0.4, r("mark", 2)) }}>
              <div style={{ position: "absolute", left: -540, top: 0, width: 1080, height: 1920 }}>
                <Ground />
                <Person x={810} feet={1660} size={640} {...MARK} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 532, top: 600, width: 16, height: 1320, background: C.ink }} />
            <NameTag x={270} y={1530} text="🚀 SCOTT" bg={SCOTT.shirt} k={pop(t, split)} />
            {t > r("mark", 2) - 0.3 && <NameTag x={810} y={1730} text="🌍 MARK" bg="#9DB2FF" k={pop(t, r("mark", 2) - 0.3)} />}
            {t > r("año") - 0.2 && (
              <Tag at={r("año") - 0.2} x={540} y={680} bg="#fff" size={54} rotate={-2}>
                📅 DÍA {days}
              </Tag>
            )}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 6. VUELTA: Scott es más alto =================
const Vuelta: React.FC = () => {
  const r = useR("vuelta");
  const t = useSec();
  const tall = lin(t, r("volvió") - 0.2, r("alto"));
  const sScott = 700 * (1 + 0.075 * tall);
  const headY = (s: number) => 1660 - s * (454 / 520);
  return (
    <AbsoluteFill>
      <Ground />
      <Camera dur={5.5} zoom={[1, 1.08]} punchAt={[0.1, r("volvió"), r("5", 3), r("alto")]}>
        <Person x={330} feet={1660} size={sScott} {...SCOTT} />
        <Person x={690} feet={1660} size={700} {...MARK} />
        <NameTag x={330} y={1730} text="SCOTT" bg={SCOTT.shirt} k={1} />
        <NameTag x={690} y={1730} text="MARK" bg="#9DB2FF" k={1} />
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={`M210 ${headY(sScott)} L960 ${headY(sScott)}`} stroke={C.coral} strokeWidth={7} strokeDasharray="20 14" />
          <path d={`M210 ${headY(700)} L960 ${headY(700)}`} stroke="#fff" strokeWidth={7} strokeDasharray="20 14" />
          {tall > 0.3 && <path d={`M930 ${headY(700) - 6} L930 ${headY(sScott) + 6}`} stroke={C.coral} strokeWidth={9} markerEnd="" />}
        </svg>
        {t > r("5", 3) - 0.3 && at(840, headY(sScott) - 70, <Big size={70} color={C.coral} stroke={9} style={{ whiteSpace: "nowrap" }}>+5 CM</Big>, `scale(${pop(t, r("5", 3) - 0.3)}) rotate(-6deg)`)}
        <Tag at={r("volvió") - 0.2} x={540} y={660} bg={C.yellow} size={50} rotate={-3}>
          {t > r("alto") - 0.3 ? "📏 ¡MÁS ALTO QUE SU GEMELO!" : "🛬 SCOTT VUELVE…"}
        </Tag>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 7. ENCOGE: le duró poco =================
const Encoge: React.FC = () => {
  const r = useR("encoge");
  const t = useSec();
  const shrink = lin(t, r("gravedad", 2) - 0.2, r("altura", 2, true));
  const sScott = 700 * (1 + 0.075 * (1 - shrink));
  const day = Math.max(1, Math.round(interpolate(t, [r("pocos") - 0.2, r("altura", 2, true)], [1, 7], clamp)));
  return (
    <AbsoluteFill>
      <Ground />
      <Camera dur={6.5} zoom={[1.02, 1.1]} punchAt={[0.1, r("poco"), r("gravedad", 2), r("altura", 2)]}>
        <Person x={330} feet={1660} size={sScott} {...SCOTT} />
        <Person x={690} feet={1660} size={700} {...MARK} />
        <NameTag x={330} y={1730} text="SCOTT" bg={SCOTT.shirt} k={1} />
        <NameTag x={690} y={1730} text="MARK" bg="#9DB2FF" k={1} />
        {t > r("gravedad", 2) - 0.4 && <Arrows x={330} y={780} k={lin(t, r("gravedad", 2) - 0.4, r("gravedad", 2))} />}
        {t > r("pocos") - 0.2 && at(880, 1000, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#fff", background: C.ink, borderRadius: 18, padding: "6px 20px", whiteSpace: "nowrap" }}>DÍA {day}</div>, `scale(${pop(t, r("pocos") - 0.2)})`)}
        <Tag at={0.15} x={540} y={660} bg={t > r("gravedad", 2) - 0.3 ? "#fff" : C.yellow} size={50} rotate={2}>
          {t > r("gravedad", 2) - 0.3 ? "⬇ VUELVE A SU ALTURA" : "😅 LA ALEGRÍA LE DURÓ POCO"}
        </Tag>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 8. ESPALDA: dolor y hernias =================
const Espalda: React.FC = () => {
  const r = useR("espalda");
  const t = useSec();
  const hurt = lin(t, r("dolor") - 0.3, r("dolor") + 0.3);
  const x4 = t > r("4") - 0.25;
  return (
    <AbsoluteFill>
      <Backdrop from="#FFB3BE" to="#E2475E" seed={4} />
      <Camera dur={8} zoom={[1, 1.1]} punchAt={[0.1, r("dolor"), r("4"), r("hernia")]}>
        <Person x={330} feet={1680} size={780} pain={t > r("dolor") - 0.3} {...SCOTT} />
        {at(800, 1230, <Spine stretch={0.9} hurt={hurt} scale={0.85} />)}
        <Tag at={r("astronautas") - 0.2} x={540} y={660} bg={x4 ? C.yellow : "#fff"} size={50} rotate={-2}>
          {x4 ? "⚠ x4 RIESGO DE HERNIA DE DISCO" : "😣 DOLOR DE ESPALDA"}
        </Tag>
        {x4 && at(800, 820, <Big size={150} color={C.yellow} stroke={15}>x4</Big>, `scale(${pop(t, r("4") - 0.25)}) rotate(-6deg)`)}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 9. CIERRE: vacaciones + etiqueta al amigo bajito =================
const Cierre: React.FC = () => {
  const r = useR("cierre");
  const t = useSec();
  const tag = t > r("etiqueta") - 0.25;
  return (
    <AbsoluteFill>
      {tag ? <Starfield /> : <Backdrop from="#FFE58A" to="#FF9A3D" seed={9} />}
      {tag && at(540, 2050, <Earth size={1150} />)}
      <Camera dur={9.5} zoom={[1, 1.08]} punchAt={[0.1, r("creces", 2), r("vacaciones"), r("etiqueta"), r("bajito")]}>
        {!tag ? (
          <>
            {at(
              540,
              700,
              <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, lineHeight: 1.12, color: C.ink, background: t > r("pero", 3) - 0.2 ? "#fff" : C.mint, border: `8px solid ${C.ink}`, borderRadius: 30, padding: "14px 34px", boxShadow: `0 10px 0 ${C.ink}`, whiteSpace: "nowrap" }}>
                {t > r("pero", 3) - 0.2 ? (
                  <>
                    …PERO TE DURA MENOS
                    <br />
                    QUE LAS VACACIONES 🏖️
                  </>
                ) : (
                  "📏 CRECER, CRECES…"
                )}
              </div>,
              `scale(${pop(t, 0.15)}) rotate(-3deg)`,
            )}
            {at(540, 1260, <div style={{ fontSize: 300, transform: `rotate(${Math.sin(t * 2) * 6}deg)` }}>{t > r("pero", 3) - 0.2 ? "🏖️" : "📏"}</div>, `scale(${pop(t, t > r("pero", 3) - 0.2 ? r("pero", 3) - 0.2 : 0.2)})`)}
          </>
        ) : (
          <>
            <Tag at={r("etiqueta") - 0.25} x={540} y={680} bg={C.yellow} size={50} rotate={-3}>📲 ETIQUETA A TU AMIGO BAJITO</Tag>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${pop(t, r("bajito") - 0.3)})`, transformOrigin: "300px 1560px" }}>
              <Person x={300} feet={1560} size={480} shirt="#3DDC97" shirtDark="#2BB57B" hair="#3B2A20" />
            </div>
            {t > r("viaje") - 0.3 && (
              <div style={{ position: "absolute", left: 400, top: 960, transform: `translate(-50%,-50%) scale(${pop(t, r("viaje") - 0.3)})`, fontFamily: FONT, fontWeight: 900, fontSize: 38, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "8px 20px", whiteSpace: "nowrap" }}>
                ¿ME VOY AL ESPACIO? 🚀
              </div>
            )}
            {at(780, 1180 + Math.sin(t * 1.4) * 14, <Astronaut size={300} mood="ok" flail={false} />, `rotate(${Math.sin(t) * 8}deg) scale(${pop(t, r("etiqueta"))})`)}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

const SFX = (): [number, string, number][] => [
  [0, "whoosh", 0.35], [W("5"), "rise", 0.3], [W("espacio"), "pop", 0.4],
  [SCENES.tierra[0], "whoosh", 0.4], [W("gravedad"), "boom", 0.35], [W("pero"), "whoosh", 0.35], [W("nada"), "ding", 0.35],
  [SCENES.acordeon[0], "whoosh", 0.35], [W("estiran"), "rise", 0.3], [W("5", 2), "ding", 0.45],
  [SCENES.gemelos[0], "whoosh", 0.4], [W("caso"), "pop", 0.4], [W("scott"), "pop", 0.4], [W("misma", 2), "ding", 0.4],
  [SCENES.mision[0], "whoosh", 0.4], [W("2015"), "pop", 0.4], [W("scott", 2), "whoosh", 0.35], [W("año"), "tick", 0.35], [W("mark", 2), "pop", 0.35],
  [SCENES.vuelta[0], "whoosh", 0.4], [W("volvió"), "rise", 0.3], [W("5", 3), "boom", 0.45],
  [SCENES.encoge[0], "whoosh", 0.35], [W("gravedad", 2), "boom", 0.35], [W("altura", 2), "pop", 0.35],
  [SCENES.espalda[0], "whoosh", 0.35], [W("dolor"), "boom", 0.4], [W("4"), "ding", 0.45],
  [SCENES.cierre[0], "whoosh", 0.4], [W("vacaciones"), "pop", 0.4], [W("etiqueta"), "whoosh", 0.4], [W("bajito"), "ding", 0.45],
];

export const Video13: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#070B24" }}>
      <Scene k="hook"><Hook /></Scene>
      <Scene k="tierra"><SceneIn type="zoom"><Tierra /></SceneIn></Scene>
      <Scene k="acordeon"><SceneIn type="up"><Acordeon /></SceneIn></Scene>
      <Scene k="gemelos"><SceneIn type="zoom"><Gemelos /></SceneIn></Scene>
      <Scene k="mision"><SceneIn type="left"><Mision /></SceneIn></Scene>
      <Scene k="vuelta"><SceneIn type="zoom"><Vuelta /></SceneIn></Scene>
      <Scene k="encoge"><SceneIn type="left"><Encoge /></SceneIn></Scene>
      <Scene k="espalda"><SceneIn type="up"><Espalda /></SceneIn></Scene>
      <Scene k="cierre"><SceneIn type="zoom"><Cierre /></SceneIn></Scene>

      <Captions words={words} keywords={KEYWORDS} top={300} />

      <Audio src={staticFile("v13/voz.mp3")} />
      <Audio src={staticFile("v13/musica.mp3")} volume={(f) => interpolate(f / fps, [0, 0.8, END - 1.0, END], [0, 0.1, 0.1, 0], clamp)} />
      {SFX().map(([t0, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(t0 * fps))} durationInFrames={Math.round(2.2 * fps)} name={`sfx-${name}`}>
          <Audio src={staticFile(`v13/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
