import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { Big, C, Camera, FONT, SceneIn, Tag, clamp, lin, makeWordClock, useSec } from "../lib/core";
import { EyeMascot } from "../lib/chars";
import { Captions, Word } from "../lib/Captions";
import { Stamp } from "../lib/politics";
import { Astronaut, Jupiter, JupiterCut, Probe, Starfield, Thermo } from "../lib/space";
import wordsJson from "./words.json";

// Voz: Dan (ElevenLabs, generada por el usuario). words.json = tiempos reales por palabra (transcripción ElevenLabs Scribe).
// El audio termina en "…disuelto dentro de Júpiter": se añade una tarjeta final SIN voz con el CTA (~2,3 s).
const words = wordsJson as Word[];
const W = makeWordClock(words);
const B = (tok: string, n = 1, pre = 0.2) => W(tok, n) - pre;
const VOICE_END = W("júpiter", 4, true) + 0.15;
const END = VOICE_END + 2.4;
export const V10_DURATION = Math.round(END * 30) / 30;

const KEYWORDS = [
  "júpiter", "spoiler", "nunca", "suelo", "gas", "gravedad", "fuerza", "70 kg", "170", "hielo", "150 °C", "vientos", "500 km/h",
  "presión", "calor", "1995", "nasa", "sonda", "galileo", "170.000 km/h", "1 hora", "150 km", "aplastó", "superficie", "hidrógeno",
  "líquido", "metal", "centro", "20.000 °C", "sol", "fondo", "aplastaría", "derretiría", "disuelto",
];

const SCENES = (() => {
  const b = {
    hook: 0,
    gravedad: B("empiezas"),
    nubes: B("atraviesas"),
    presion: B("cuanto", 1, 0.4),
    sonda: B("1995", 1, 0.3),
    interior: B("eso", 1, 0.4),
    final: B("así", 1, 0.3),
    cta: VOICE_END,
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
const Badge: React.FC<{ t: number; at: number; children: React.ReactNode; bg?: string; y?: number; size?: number; color?: string }> = ({ t, at, children, bg = C.yellow, y = 650, size = 56, color = C.ink }) => (
  <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${pop(t, at)}) rotate(-3deg)` }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, background: bg, border: `8px solid ${C.ink}`, borderRadius: 999, padding: "8px 40px", boxShadow: `0 10px 0 ${C.ink}`, whiteSpace: "nowrap" }}>{children}</div>
  </div>
);
/** Atmósfera de Júpiter: bandas que se desplazan; depth 0 (arriba, crema) → 1 (profundo, rojo oscuro) */
const Atmos: React.FC<{ depth: number; wind?: number }> = ({ depth, wind = 1 }) => {
  const t = useSec();
  const top = `rgb(${Math.round(240 - depth * 140)}, ${Math.round(214 - depth * 170)}, ${Math.round(176 - depth * 150)})`;
  const bot = `rgb(${Math.round(200 - depth * 120)}, ${Math.round(140 - depth * 120)}, ${Math.round(90 - depth * 80)})`;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top}, ${bot})` }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 12 }, (_, i) => {
          const y = i * 170 + 40;
          const x = ((t * 260 * wind * (i % 2 ? 1 : 1.4) + i * 300) % 1600) - 400;
          return (
            <g key={i} opacity={0.35}>
              <ellipse cx={x} cy={y} rx={320} ry={38} fill="#fff" />
              <ellipse cx={x - 700} cy={y + 30} rx={260} ry={30} fill="#fff" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
const SpeedLines: React.FC<{ color?: string; n?: number }> = ({ color = "rgba(255,255,255,0.6)", n = 14 }) => {
  const t = useSec();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const x = 80 + ((i * 167) % 920);
        const y = (((i * 331) % 1920) - ((t * 1400) % 1920) + 1920) % 1920;
        return <rect key={i} x={x} y={y} width={6} height={140 + (i % 3) * 60} rx={3} fill={color} />;
      })}
    </svg>
  );
};

// ================= 1. HOOK: caes hacia Júpiter =================
const Hook: React.FC = () => {
  const r = useR("hook");
  const t = useSec();
  const fallY = interpolate(t, [0, r("gas") + 0.5], [560, 700], clamp);
  return (
    <AbsoluteFill>
      <Starfield speed={2} />
      <Camera dur={9} zoom={[1.04, 1.16]} punchAt={[0, r("suelo", 2), r("gas")]}>
        <div style={{ position: "absolute", left: 540, top: 1540, transform: `translate(-50%,-50%) scale(${1 + t * 0.025}) rotate(${t * 2}deg)` }}>
          <Jupiter size={980} />
        </div>
        <SpeedLines />
        <div style={{ position: "absolute", left: 540 + Math.sin(t * 1.5) * 40, top: fallY, transform: `translate(-50%,-50%) rotate(${Math.sin(t * 2) * 14}deg)` }}>
          <Astronaut size={250} mood={t > r("suelo", 2) ? "scared" : "wow"} />
        </div>
        {t > r("suelo") && t < r("suelo", 2) && <Tag at={r("suelo")} x={540} y={1020} bg="#fff" size={56} rotate={-3}>¿SUELO? 🤔</Tag>}
        {t > r("suelo", 2) && t < r("gas") && (
          <div style={{ position: "absolute", left: 540, top: 1020, transform: "translate(-50%,-50%)" }}>
            <Stamp text="NO HAY SUELO" color={C.coral} k={lin(t, r("suelo", 2), r("suelo", 2) + 0.25)} rotate={-6} size={76} />
          </div>
        )}
        {t > r("gas") && <Tag at={r("gas")} x={540} y={1020} bg={C.yellow} size={52} rotate={3}>💨 UNA BOLA DE GAS GIGANTE</Tag>}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 2. GRAVEDAD: 70 → 170 kg =================
const Gravedad: React.FC = () => {
  const r = useR("gravedad");
  const t = useSec();
  const kg = Math.round(interpolate(t, [r("170") - 0.8, r("170") + 0.2], [70, 170], clamp));
  const showKg = t > r("70 kg") - 0.2;
  return (
    <AbsoluteFill>
      <Atmos depth={0.05} wind={0.5} />
      <SpeedLines color="rgba(120,70,30,0.35)" />
      <Camera dur={9} zoom={[1, 1.08]} punchAt={[r("gravedad"), r("fuerza"), r("170")]}>
        <div style={{ position: "absolute", left: 540, top: 1150, transform: `translate(-50%,-50%) rotate(${Math.sin(t * 2) * 6}deg)` }}>
          <Astronaut size={330} squash={lin(t, r("170") - 0.6, r("170") + 0.2) * 0.5} mood={t > r("170") ? "scared" : "wow"} />
        </div>
        {/* flechas de gravedad */}
        {t > r("gravedad") &&
          [300, 780].map((x, i) => (
            <div key={x} style={{ position: "absolute", left: x, top: 1180 + ((t * 300 + i * 80) % 160), transform: `translate(-50%,-50%) scale(${pop(t, r("gravedad"))})` }}>
              <Big size={130} color={C.coral} stroke={12}>⬇</Big>
            </div>
          ))}
        {t > r("gravedad") && <Badge t={t} at={r("gravedad")} bg={C.coral} color="#fff" y={640}>GRAVEDAD ×2,4</Badge>}
        {showKg && (
          <div style={{ position: "absolute", left: 540, top: 850, transform: `translate(-50%,-50%) scale(${pop(t, r("70 kg") - 0.2)})` }}>
            <div style={{ whiteSpace: "nowrap", fontFamily: FONT, fontWeight: 900, fontSize: 110, color: kg > 100 ? C.coral : C.ink, background: "#fff", border: `9px solid ${C.ink}`, borderRadius: 34, padding: "4px 46px", boxShadow: `0 14px 0 ${C.ink}`, fontVariantNumeric: "tabular-nums" }}>⚖ {kg} kg</div>
          </div>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 3. NUBES DE HIELO Y VIENTO =================
const Nubes: React.FC = () => {
  const r = useR("nubes");
  const t = useSec();
  const temp = Math.round(interpolate(t, [r("hielo") - 0.3, r("150 °C") + 0.4], [20, -150], clamp));
  return (
    <AbsoluteFill>
      <Atmos depth={0.15} wind={t > r("vientos") ? 3 : 1} />
      <Camera dur={7} zoom={[1, 1.08]} punchAt={[r("hielo"), r("150 °C"), r("500 km/h")]}>
        <div style={{ position: "absolute", left: 640 + (t > r("vientos") ? Math.sin(t * 9) * 30 : 0), top: 1140, transform: `translate(-50%,-50%) rotate(${t > r("vientos") ? 20 + Math.sin(t * 9) * 10 : Math.sin(t * 2) * 8}deg)` }}>
          <Astronaut size={300} mood="scared" />
        </div>
        <div style={{ position: "absolute", left: 200, top: 1120, transform: `translate(-50%,-50%) scale(${pop(t, r("hielo") - 0.2) * 0.9})` }}>
          <Thermo value={temp} height={380} label={`${temp} °C`} />
        </div>
        {t > r("hielo") && t < r("vientos") && <Tag at={r("hielo")} x={540} y={660} bg="#CDEBFF" size={56} rotate={-3}>🧊 NUBES DE HIELO</Tag>}
        {t > r("vientos") && <Tag at={r("vientos")} x={540} y={660} bg="#fff" size={56} rotate={3}>🌪 VIENTOS +500 km/h</Tag>}
        {t > r("vientos") &&
          Array.from({ length: 8 }, (_, i) => {
            const p = ((t * 2.2 + i / 8) % 1);
            return <div key={i} style={{ position: "absolute", left: -200 + p * 1500, top: 820 + i * 90, width: 220, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.8)" }} />;
          })}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 4. PRESIÓN Y CALOR =================
const Presion: React.FC = () => {
  const r = useR("presion");
  const t = useSec();
  const d = lin(t, 0, r("calor") + 0.5);
  const press = lin(t, r("presión") - 0.2, r("presión") + 0.6);
  const heat = lin(t, r("calor") - 0.4, r("calor") + 0.4);
  return (
    <AbsoluteFill>
      <Atmos depth={0.25 + d * 0.5} wind={0.6} />
      <SpeedLines color="rgba(255,200,150,0.35)" />
      <Camera dur={5} zoom={[1, 1.12]} punchAt={[r("presión"), r("calor")]}>
        <div style={{ position: "absolute", left: 540, top: 1200, transform: "translate(-50%,-50%)" }}>
          <Astronaut size={320} squash={press * 0.35} heat={heat} mood="scared" />
        </div>
        {press > 0 &&
          [[-1, 0], [1, 0]].map(([dx], i) => (
            <div key={i} style={{ position: "absolute", left: 540 + dx * (360 - press * 80 + Math.sin(t * 10) * 8), top: 1180, transform: `translate(-50%,-50%) scaleX(${dx})` }}>
              <Big size={150} color="#fff" stroke={13}>➜</Big>
            </div>
          ))}
        {t > r("presión") && t < r("calor") && <Tag at={r("presión")} x={540} y={680} bg="#fff" size={58} rotate={-3}>🗜 + PRESIÓN</Tag>}
        {t > r("calor") && <Tag at={r("calor")} x={540} y={680} bg="#FF6A1A" color="#fff" size={58} rotate={3}>🔥 + CALOR</Tag>}
        <div style={{ position: "absolute", left: 540, top: 1560, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill" }}>
          ⬇ MÁS PROFUNDO
        </div>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 5. LA SONDA GALILEO (1995) =================
const Sonda: React.FC = () => {
  const r = useR("sonda");
  const t = useSec();
  const entry = t > r("entró") - 0.3;
  const crush = lin(t, r("aplastó"), r("aplastó") + 0.3);
  const mins = Math.round(interpolate(t, [r("aguantó"), r("1 hora")], [0, 58], clamp));
  const km = Math.round(interpolate(t, [r("150 km") - 0.6, r("150 km") + 0.3], [0, 150], clamp));
  const probeY = interpolate(t, [r("sonda") - 0.4, r("aplastó")], [560, 1180], clamp);
  return (
    <AbsoluteFill>
      {!entry ? <Starfield /> : <Atmos depth={0.3 + crush * 0.3} wind={0.8} />}
      <Camera dur={15} zoom={[1, 1.08]} punchAt={[r("1995"), r("entró"), r("aplastó")]}>
        {!entry && (
          <>
            <div style={{ position: "absolute", left: 230, top: 720, transform: `translate(-50%,-50%) scale(${pop(t, r("1995")) * 0.7}) rotate(-6deg)` }}>
              <div style={{ width: 300, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 26, overflow: "hidden", textAlign: "center", fontFamily: FONT, boxShadow: `0 12px 0 ${C.ink}` }}>
                <div style={{ background: C.coral, color: "#fff", fontWeight: 900, fontSize: 40, padding: "8px 0" }}>AÑO</div>
                <div style={{ fontWeight: 900, fontSize: 96, color: C.ink }}>1995</div>
              </div>
            </div>
            {t > r("nasa") && <Tag at={r("nasa")} x={760} y={720} bg="#fff" size={52} rotate={4}>🚀 NASA</Tag>}
            <div style={{ position: "absolute", left: 540, top: 1480, transform: "translate(-50%,-50%)" }}>
              <Jupiter size={760} />
            </div>
            {t > r("galileo") && <Tag at={r("galileo")} x={540} y={900} bg={C.yellow} size={60} rotate={-2}>SONDA "GALILEO"</Tag>}
          </>
        )}
        {(t > r("sonda") - 0.4) && (
          <div style={{ position: "absolute", left: 540, top: entry ? probeY : 1050, transform: `translate(-50%,-50%) scale(${pop(t, r("sonda") - 0.4) * (entry ? 1 : 0.7)})` }}>
            <Probe size={240} chute={t > r("aguantó")} glow={entry && t < r("aguantó") ? 1 : 0} crush={crush} />
          </div>
        )}
        {entry && t < r("aguantó") && <Tag at={r("entró")} x={540} y={680} bg="#FF6A1A" color="#fff" size={56} rotate={-3}>💨 170.000 km/h</Tag>}
        {t > r("aguantó") && t < r("150 km") - 0.6 && (
          <div style={{ position: "absolute", left: 540, top: 680, transform: `translate(-50%,-50%) scale(${pop(t, r("aguantó"))})` }}>
            <Big size={90} color={C.yellow} stroke={11}>⏱ {mins} min</Big>
          </div>
        )}
        {t > r("150 km") - 0.6 && t < r("aplastó") && (
          <div style={{ position: "absolute", left: 540, top: 680, transform: `translate(-50%,-50%) scale(${pop(t, r("150 km") - 0.6)})` }}>
            <Big size={90} color="#fff" stroke={11}>⬇ {km} km</Big>
          </div>
        )}
        {t > r("aplastó") && (
          <div style={{ position: "absolute", left: 540, top: 700, transform: "translate(-50%,-50%)" }}>
            <Stamp text="💥 APLASTADA" color={C.coral} k={lin(t, r("aplastó"), r("aplastó") + 0.25)} rotate={-6} size={84} />
          </div>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 6. EL INTERIOR =================
const Interior: React.FC = () => {
  const r = useR("interior");
  const t = useSec();
  const reveal = interpolate(t, [r("hidrógeno") - 0.2, r("líquido"), r("metal"), r("centro")], [0.25, 0.5, 0.75, 1], clamp);
  const core = Math.round(interpolate(t, [r("20.000 °C") - 0.6, r("20.000 °C") + 0.3], [0, 20000], clamp));
  const sun = t > r("sol", 2) - 0.6;
  return (
    <AbsoluteFill>
      <Starfield />
      <Camera dur={14} zoom={[1, 1.06]} punchAt={[r("superficie"), r("metal"), r("centro"), r("20.000 °C")]}>
        <div style={{ position: "absolute", left: 540, top: 1150, transform: `translate(-50%,-50%) scale(${pop(t, 0.05)})` }}>
          <div style={{ position: "relative", width: 820, height: 820 }}>
            <div style={{ position: "absolute", inset: 0 }}><JupiterCut size={820} reveal={Math.max(0.01, reveal)} /></div>
            {/* hasta dónde llegó la sonda: un arañazo en el borde */}
            {t < r("hidrógeno") && (
              <svg width={820} height={820} style={{ position: "absolute", inset: 0 }}>
                <circle cx={410} cy={30} r={14 + Math.sin(t * 8) * 3} fill={C.coral} stroke={C.ink} strokeWidth={5} />
              </svg>
            )}
          </div>
        </div>
        {t > r("superficie") - 0.3 && t < r("hidrógeno") && <Tag at={r("superficie") - 0.3} x={540} y={680} bg="#fff" size={46} rotate={-3}>📍 HASTA AQUÍ LLEGÓ LA SONDA</Tag>}
        {t > r("hidrógeno") && t < r("metal") && <Tag at={r("hidrógeno")} x={540} y={680} bg="#7FA8D6" size={50} rotate={3}>💧 HIDRÓGENO LÍQUIDO</Tag>}
        {t > r("metal") && t < r("centro") && <Tag at={r("metal")} x={540} y={680} bg="#B8C2CC" size={50} rotate={-3}>🔩 …Y LUEGO, METAL</Tag>}
        {t > r("centro") && t < r("20.000 °C") - 0.6 && <Tag at={r("centro")} x={540} y={680} bg="#FF6A1A" color="#fff" size={56} rotate={-3}>🎯 EL CENTRO</Tag>}
        {t >= r("20.000 °C") - 0.6 && !sun && (
          <div style={{ position: "absolute", left: 540, top: 690, transform: `translate(-50%,-50%) scale(${pop(t, r("20.000 °C") - 0.6)})`, whiteSpace: "nowrap" }}>
            <Big size={110} color="#FF6A1A" stroke={12} style={{ whiteSpace: "nowrap" }}>🔥 {core.toLocaleString("de-DE")} °C</Big>
          </div>
        )}
        {sun && (
          <div style={{ position: "absolute", left: 0, width: 1080, top: 600, display: "flex", justifyContent: "center", gap: 30, transform: `scale(${pop(t, r("sol", 2) - 0.6)})` }}>
            {[
              { l: "SOL (superficie)", v: "5.500 °C", c: "#FFD23F" },
              { l: "CENTRO JÚPITER", v: "+20.000 °C", c: "#FF6A1A" },
            ].map((x) => (
              <div key={x.l} style={{ background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 30, padding: "10px 24px", textAlign: "center", fontFamily: FONT, boxShadow: `0 10px 0 ${C.ink}` }}>
                <div style={{ fontWeight: 900, fontSize: 32, color: C.ink }}>{x.l}</div>
                <div style={{ fontWeight: 900, fontSize: 60, color: x.c, WebkitTextStroke: `2px ${C.ink}` }}>{x.v}</div>
              </div>
            ))}
          </div>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 7. FINAL: aplastado, derretido, disuelto =================
const Final: React.FC = () => {
  const r = useR("final");
  const t = useSec();
  const sq = lin(t, r("aplastaría") - 0.2, r("aplastaría") + 0.3);
  const melt = lin(t, r("derretiría") - 0.2, r("derretiría") + 0.4);
  const gone = lin(t, r("disuelto") - 0.1, r("disuelto") + 0.8);
  const steps = [
    { l: "APLASTADO", at: r("aplastaría"), e: "🗜" },
    { l: "DERRETIDO", at: r("derretiría"), e: "🔥" },
    { l: "DISUELTO", at: r("disuelto"), e: "🌫" },
  ];
  return (
    <AbsoluteFill>
      <Atmos depth={0.85} wind={0.4} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 65%, rgba(255,120,30,${0.25 + melt * 0.4}), transparent 60%)` }} />
      <Camera dur={9} zoom={[1, 1.1]} punchAt={[r("fondo"), r("aplastaría"), r("derretiría"), r("disuelto")]}>
        {t < r("aplastaría") - 0.2 && (
          <div style={{ position: "absolute", left: 540, top: 700, transform: `translate(-50%,-50%) scale(${pop(t, r("fondo") - 0.4)})` }}>
            <Stamp text="NUNCA LLEGARÍAS AL FONDO" color={C.coral} k={lin(t, r("fondo") - 0.4, r("fondo") - 0.1)} rotate={-4} size={52} />
          </div>
        )}
        <div style={{ position: "absolute", left: 540, top: 1260, transform: "translate(-50%,-50%)", opacity: 1 - gone, filter: `blur(${gone * 14}px)` }}>
          <Astronaut size={320} squash={sq * 0.55} heat={melt} mood="scared" flail={sq < 0.5} />
        </div>
        <div style={{ position: "absolute", left: 0, width: 1080, top: 640, display: "flex", justifyContent: "center", gap: 12 }}>
          {steps.map((s, i) => (
            <div key={s.l} style={{ transform: `scale(${pop(t, s.at - 0.1)}) rotate(${(i - 1) * 4}deg)`, background: "#fff", border: `7px solid ${C.ink}`, borderRadius: 24, padding: "10px 14px", fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.ink, boxShadow: `0 8px 0 ${C.ink}`, whiteSpace: "nowrap" }}>
              {s.e} {s.l}
            </div>
          ))}
        </div>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 8. CTA (sin voz) =================
const CTA: React.FC = () => {
  const t = useSec();
  const planets = [
    { c: "#E0563A", r: 70 },
    { c: "#E6C07A", r: 80, ring: true },
    { c: "#E8B86A", r: 64 },
    { c: "#4C7BFF", r: 72 },
  ];
  const pressed = t > 1.5;
  return (
    <AbsoluteFill>
      <Starfield />
      <Camera dur={2.5} zoom={[1, 1.06]} punchAt={[0.05, 1.5]}>
        <div style={{ position: "absolute", left: 540, top: 600, transform: `translate(-50%,-50%) scale(${pop(t, 0.05)}) rotate(-3deg)` }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: C.ink, background: C.yellow, border: `8px solid ${C.ink}`, borderRadius: 30, padding: "10px 30px", boxShadow: `0 10px 0 ${C.ink}`, whiteSpace: "nowrap" }}>🪐 ¿QUÉ PLANETA EXPLORO AHORA? 👇</div>
        </div>
        <div style={{ position: "absolute", left: 0, width: 1080, top: 760, display: "flex", justifyContent: "center", gap: 34, alignItems: "center" }}>
          {planets.map((p, i) => (
            <svg key={i} width={p.r * 2.6} height={p.r * 2.2} viewBox={`${-p.r * 1.3} ${-p.r * 1.1} ${p.r * 2.6} ${p.r * 2.2}`} style={{ transform: `scale(${pop(t, 0.15 + i * 0.1)}) translateY(${Math.sin(t * 4 + i) * 10}px)` }}>
              {p.ring && <ellipse rx={p.r * 1.25} ry={p.r * 0.35} fill="none" stroke="#D9B26A" strokeWidth={10} />}
              <circle r={p.r} fill={p.c} stroke={C.ink} strokeWidth={7} />
            </svg>
          ))}
        </div>
        <div style={{ position: "absolute", left: 540, top: 1130, transform: `translate(-50%,-50%) scale(${pop(t, 0.4) * 0.8})` }}>
          <EyeMascot size={340} />
        </div>
        <div style={{ position: "absolute", left: 540, top: 1400, transform: `translate(-50%,-50%) scale(${pop(t, 0.6)})` }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#fff", background: pressed ? "#3A3A3A" : "#FF0033", border: `8px solid ${C.ink}`, borderRadius: 999, padding: "14px 56px", boxShadow: `0 10px 0 ${C.ink}` }}>
            {pressed ? "✓ SUSCRITO" : "SUSCRIBIRME"}
          </div>
        </div>
      </Camera>
    </AbsoluteFill>
  );
};

const SFX = (): [number, string, number][] => [
  [0, "whoosh", 0.4], [0.1, "rumble", 0.25], [W("suelo", 2), "boom", 0.5], [W("gas"), "pop", 0.4],
  [SCENES.gravedad[0], "whoosh", 0.4], [W("gravedad"), "rumble", 0.25], [W("170"), "boom", 0.45],
  [SCENES.nubes[0], "whoosh", 0.4], [W("hielo"), "tick", 0.45], [W("vientos"), "wind", 0.3],
  [SCENES.presion[0], "whoosh", 0.4], [W("presión"), "rumble", 0.3], [W("calor"), "rise", 0.3],
  [SCENES.sonda[0], "whoosh", 0.4], [W("1995"), "pop", 0.45], [W("galileo"), "ding", 0.4], [W("entró"), "whoosh", 0.45], [W("1 hora"), "tick", 0.45], [W("aplastó"), "crush", 0.5],
  [SCENES.interior[0], "whoosh", 0.4], [W("hidrógeno"), "pop", 0.4], [W("metal"), "pop", 0.4], [W("centro"), "rumble", 0.3], [W("20.000 °C"), "boom", 0.45], [W("sol", 2), "ding", 0.4],
  [SCENES.final[0], "whoosh", 0.4], [W("aplastaría"), "crush", 0.4], [W("derretiría"), "rise", 0.3], [W("disuelto"), "whoosh", 0.4],
  [SCENES.cta[0], "pop", 0.45], [SCENES.cta[0] + 1.5, "ding", 0.5],
];

export const Video10: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#070B24" }}>
      <Scene k="hook"><Hook /></Scene>
      <Scene k="gravedad"><SceneIn type="up"><Gravedad /></SceneIn></Scene>
      <Scene k="nubes"><SceneIn type="zoom"><Nubes /></SceneIn></Scene>
      <Scene k="presion"><SceneIn type="up"><Presion /></SceneIn></Scene>
      <Scene k="sonda"><SceneIn type="left"><Sonda /></SceneIn></Scene>
      <Scene k="interior"><SceneIn type="zoom"><Interior /></SceneIn></Scene>
      <Scene k="final"><SceneIn type="up"><Final /></SceneIn></Scene>
      <Scene k="cta"><SceneIn type="zoom"><CTA /></SceneIn></Scene>

      <Captions words={words} keywords={KEYWORDS} top={300} />

      <Audio src={staticFile("v10/voz.mp3")} />
      <Audio src={staticFile("v10/musica.mp3")} volume={(f) => interpolate(f / fps, [0, 0.8, VOICE_END, VOICE_END + 0.4, END - 0.5, END], [0, 0.1, 0.1, 0.2, 0.2, 0], clamp)} />
      {SFX().map(([at, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(2.2 * fps)} name={`sfx-${name}`}>
          <Audio src={staticFile(`v10/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
