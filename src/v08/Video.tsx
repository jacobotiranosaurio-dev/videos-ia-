import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { Backdrop, Big, C, Camera, FONT, SceneIn, Tag, clamp, lin, makeWordClock, useSec } from "../lib/core";
import { Brain, EyeMascot } from "../lib/chars";
import { Captions, Word } from "../lib/Captions";
import { Stamp } from "../lib/politics";
import { Artery, Doctor, PersonIcon, SittingPerson } from "../lib/body";
import { Phone } from "../lib/gta";
import wordsJson from "./words.json";

// Voz: Dan (ElevenLabs, generada por el usuario). words.json = tiempos reales por palabra (transcripción ElevenLabs Scribe).
const words = wordsJson as Word[];
const W = makeWordClock(words);
const B = (tok: string, n = 1, pre = 0.2) => W(tok, n) - pre;
const END = W("nada", 1, true) + 0.6;
export const V08_DURATION = Math.round(END * 30) / 30;

const KEYWORDS = [
  "parar", "pierna", "tú", "nervios", "algo", "cerebro", "aburrirse", "estímulo", "movimiento", "despierto", "clase", "reuniones",
  "esperando", "mitad", "TDAH", "mejor", "sorprendente", "bueno", "salud", "2016", "3", "horas", "quieta", "arterias", "empeoraron",
  "movía", "12.000", "mujeres", "mortalidad", "casi", "hormigueo", "noche", "síndrome", "inquietas", "médico", "envíaselo", "amigo",
  "quieto", "sígueme", "nada",
];

const SCENES = (() => {
  const b = {
    hook: 0,
    aburrido: B("primero", 1, 0.5),
    tdah: B("estudio", 1, 0.5),
    giro: B("pero", 1, 0.3),
    piernas: B("2016", 1, 0.35),
    mujeres: B("otro", 1, 0.45),
    rls: B("eso", 2, 0.25),
    cta: B("envíaselo", 1, 0.3),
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
const Badge: React.FC<{ t: number; at: number; children: React.ReactNode; bg?: string; y?: number; size?: number; color?: string }> = ({ t, at, children, bg = C.yellow, y = 650, size = 58, color = C.ink }) => (
  <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${pop(t, at)}) rotate(-3deg)` }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, background: bg, border: `8px solid ${C.ink}`, borderRadius: 999, padding: "8px 40px", boxShadow: `0 10px 0 ${C.ink}`, whiteSpace: "nowrap" }}>{children}</div>
  </div>
);

// ================= 1. HOOK =================
const Hook: React.FC = () => {
  const r = useR("hook");
  const t = useSec();
  const taps = Math.floor(t * 5.1);
  return (
    <AbsoluteFill>
      <Backdrop from="#FF8A3D" to="#7A1F12" seed={2} />
      <Camera dur={9} zoom={[1.08, 1.18]} punchAt={[0, r("tú"), r("nervios"), r("algo")]}>
        <div style={{ position: "absolute", left: 520, top: 1140, transform: "translate(-50%,-50%)" }}>
          <SittingPerson size={680} bounce={1} mood={t > r("algo") ? "happy" : "neutral"} />
        </div>
        {/* contador de golpecitos */}
        <div style={{ position: "absolute", left: 880, top: 860, transform: `translate(-50%,-50%) rotate(6deg) scale(${1 + 0.05 * Math.abs(Math.sin(t * 16))})`, textAlign: "center" }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", background: C.ink, borderRadius: 14, padding: "4px 14px", display: "inline-block" }}>TAP TAP</div>
          <Big size={110} color={C.yellow} stroke={12}>{taps}</Big>
        </div>
        {t > r("tú") && t < r("nervios") && <Tag at={r("tú")} x={540} y={660} bg="#fff" size={64} rotate={-5}>👉 ¿TÚ?</Tag>}
        {t > r("nervios") && t < r("algo") && (
          <div style={{ position: "absolute", left: 540, top: 660, transform: "translate(-50%,-50%)" }}>
            <Stamp text="NO SOLO NERVIOS" color={C.coral} k={lin(t, r("nervios"), r("nervios") + 0.25)} rotate={-6} size={46} />
          </div>
        )}
        {t > r("algo") && <Tag at={r("algo")} x={540} y={660} bg={C.mint} size={38} rotate={-3}>TU CUERPO LO HACE POR ALGO</Tag>}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 2. EL CEREBRO ODIA ABURRIRSE =================
const Aburrido: React.FC = () => {
  const r = useR("aburrido");
  const t = useSec();
  const moving = t > r("movimiento");
  const lvl = moving ? interpolate(t, [r("movimiento"), r("despierto")], [0.15, 1], clamp) : interpolate(t, [r("cerebro"), r("estímulo")], [0.7, 0.15], clamp);
  const places = [
    { l: "CLASE", e: "📚", at: r("clase") },
    { l: "REUNIONES", e: "💼", at: r("reuniones") },
    { l: "ESPERANDO", e: "⏳", at: r("esperando") },
  ];
  const showPlaces = t > r("clase") - 0.2;
  return (
    <AbsoluteFill>
      <Backdrop from="#7B2FF7" to="#1B0A3A" seed={4} />
      <Camera dur={11} zoom={[1, 1.08]} punchAt={[r("aburrirse"), r("movimiento"), r("despierto")]}>
        {!showPlaces && (
          <>
            <div style={{ position: "absolute", left: 540, top: 1060, transform: `translate(-50%,-50%) scale(${pop(t, 0.05)})` }}>
              <Brain size={560} mood={moving ? "happy" : t > r("aburrirse") ? "sleep" : "worried"} />
            </div>
            {/* batería de estímulo */}
            <div style={{ position: "absolute", left: 190, top: 660, width: 700 }}>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: "#fff", WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill", display: "flex", justifyContent: "space-between" }}>
                <span>ESTÍMULO</span>
                <span style={{ color: lvl > 0.5 ? C.mint : C.coral }}>{Math.round(lvl * 100)}%</span>
              </div>
              <div style={{ height: 56, background: "#2A1950", border: `7px solid ${C.ink}`, borderRadius: 30, overflow: "hidden", marginTop: 6 }}>
                <div style={{ width: `${lvl * 100}%`, height: "100%", background: lvl > 0.5 ? C.mint : C.coral }} />
              </div>
            </div>
            {t > r("aburrirse") && !moving && <Tag at={r("aburrirse")} x={540} y={1430} bg="#fff" size={54} rotate={2}>😴 ODIA ABURRIRSE</Tag>}
            {moving && <Tag at={r("movimiento")} x={540} y={1430} bg={C.mint} size={54} rotate={-2}>🦵 MOVIMIENTO = DESPIERTO</Tag>}
          </>
        )}
        {showPlaces && (
          <div style={{ position: "absolute", left: 0, width: 1080, top: 820, display: "flex", justifyContent: "center", gap: 26 }}>
            {places.map((p, i) => (
              <div key={p.l} style={{ width: 300, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 34, boxShadow: `0 14px 0 ${C.ink}`, padding: "26px 10px", textAlign: "center", fontFamily: FONT, transform: `scale(${pop(t, p.at - 0.1)}) rotate(${(i - 1) * 4}deg)` }}>
                <div style={{ fontSize: 130 }}>{p.e}</div>
                <div style={{ fontWeight: 900, fontSize: 40, color: C.ink, marginTop: 8 }}>{p.l}</div>
              </div>
            ))}
          </div>
        )}
        {showPlaces && (
          <div style={{ position: "absolute", left: 540, top: 1380, transform: "translate(-50%,-50%) scale(0.55)" }}>
            <SittingPerson size={560} bounce={1} desk={false} mood="awake" />
          </div>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 3. ESTUDIO TDAH =================
const Tdah: React.FC = () => {
  const r = useR("tdah");
  const t = useSec();
  const half = t > r("mitad");
  return (
    <AbsoluteFill>
      <Backdrop from="#16C3B0" to="#053B4A" seed={6} />
      <Camera dur={6} zoom={[1, 1.08]} punchAt={[r("mitad"), r("tdah"), r("mejor")]}>
        <Badge t={t} at={r("estudio")} bg="#fff">🔬 ESTUDIO</Badge>
        <div style={{ position: "absolute", left: 140, top: 800, width: 800, display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center" }}>
          {Array.from({ length: 10 }, (_, i) => {
            const lit = half && i < 5;
            const wig = lit && t > r("moverse") - 0.3 ? Math.sin(t * 14 + i) * 8 : 0;
            return (
              <div key={i} style={{ transform: `scale(${pop(t, r("niños") - 0.3 + i * 0.04)}) rotate(${wig}deg)` }}>
                <PersonIcon size={120} color={lit ? C.yellow : "#9AA3C7"} />
              </div>
            );
          })}
        </div>
        {half && (
          <div style={{ position: "absolute", left: 540, top: 1260, transform: `translate(-50%,-50%) scale(${pop(t, r("mitad"))}) rotate(-3deg)`, textAlign: "center" }}>
            <Big size={110} color={C.yellow} stroke={12}>LA MITAD</Big>
          </div>
        )}
        {t > r("mejor") && <Tag at={r("mejor")} x={540} y={1450} bg={C.mint} size={42} rotate={2}>🧠↑ MEMORIA… MOVIÉNDOSE</Tag>}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 4. GIRO: PUEDE SER BUENO =================
const Giro: React.FC = () => {
  const r = useR("giro");
  const t = useSec();
  const good = t > r("bueno") - 0.2;
  return (
    <AbsoluteFill>
      <Backdrop from={good ? "#2BB673" : "#3B3B8F"} to={good ? "#073D24" : "#141433"} seed={8} />
      <Camera dur={4} zoom={[1.05, 1.15]} punchAt={[r("sorprendente"), r("bueno")]}>
        {!good && (
          <div style={{ position: "absolute", left: 540, top: 1000, transform: `translate(-50%,-50%) scale(${pop(t, 0.1)}) rotate(${Math.sin(t * 8) * 6}deg)` }}>
            <Big size={240} color={C.yellow} stroke={18}>!?</Big>
          </div>
        )}
        {good && (
          <>
            <div style={{ position: "absolute", left: 540, top: 1000, transform: `translate(-50%,-50%) scale(${pop(t, r("bueno") - 0.2) * (1 + 0.06 * Math.sin(t * 9))})` }}>
              <svg width={360} height={330} viewBox="0 0 200 180">
                <path d="M100 170 C40 120 5 90 5 52 A45 45 0 0 1 100 35 A45 45 0 0 1 195 52 C195 90 160 120 100 170Z" fill={C.coral} stroke={C.ink} strokeWidth={9} />
                <path d="M30 95 L70 95 L85 65 L105 125 L120 95 L170 95" stroke="#fff" strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
            </div>
            <Tag at={r("salud")} x={540} y={1360} bg={C.yellow} size={66} rotate={-3}>¡BUENO PARA TU SALUD!</Tag>
            {Array.from({ length: 12 }, (_, i) => {
              const p = (t - (r("bueno") - 0.2)) * 1.4;
              const ang = (i / 12) * Math.PI * 2;
              return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(ang) * p * 420, top: 1000 + Math.sin(ang) * p * 420, width: 28, height: 28, background: [C.yellow, "#fff", C.sky][i % 3], borderRadius: 6, transform: `rotate(${p * 400}deg)`, opacity: Math.max(0, 1 - p) }} />;
            })}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 5. EXPERIMENTO DE LAS DOS PIERNAS (2016) =================
const Piernas: React.FC = () => {
  const r = useR("piernas");
  const t = useSec();
  const compare = t > r("quieta") - 0.4;
  const hours = interpolate(t, [r("horas") - 0.2, r("pierna", 2)], [0, 3], clamp);
  const stillHealth = t > r("empeoraron") ? interpolate(t, [r("empeoraron"), r("empeoraron") + 0.8], [1, 0.15], clamp) : 1;
  return (
    <AbsoluteFill>
      <Backdrop from="#2F6BFF" to="#0B1A4A" seed={10} />
      <Camera dur={10} zoom={[1, 1.06]} punchAt={[r("2016"), r("empeoraron"), r("movía")]}>
        {!compare && (
          <>
            <div style={{ position: "absolute", left: 230, top: 720, transform: `translate(-50%,-50%) scale(${pop(t, r("2016")) * 0.6}) rotate(-6deg)` }}>
              <div style={{ width: 300, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 26, overflow: "hidden", textAlign: "center", fontFamily: FONT, boxShadow: `0 12px 0 ${C.ink}` }}>
                <div style={{ background: C.coral, color: "#fff", fontWeight: 900, fontSize: 40, padding: "8px 0" }}>AÑO</div>
                <div style={{ fontWeight: 900, fontSize: 96, color: C.ink }}>2016</div>
              </div>
            </div>
            {t > r("horas") - 0.3 && (
              <div style={{ position: "absolute", left: 800, top: 720, transform: `translate(-50%,-50%) scale(${pop(t, r("horas") - 0.3)}) rotate(4deg)` }}>
                <Big size={100} color={C.yellow} stroke={11}>⏱ {hours.toFixed(1).replace(".", ",")} H</Big>
              </div>
            )}
            <div style={{ position: "absolute", left: 540, top: 1200, transform: `translate(-50%,-50%) scale(${pop(t, r("voluntarios") - 0.3) * 0.95})` }}>
              <SittingPerson size={620} bounce={t > r("moviendo") ? 1 : 0} desk={false} />
            </div>
            {t > r("una") && <Tag at={r("una")} x={540} y={1530} bg="#fff" size={52} rotate={-2}>SOLO MUEVEN 1 PIERNA</Tag>}
          </>
        )}
        {compare && (
          <div style={{ position: "absolute", left: 0, width: 1080, top: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
            {[
              { l: "PIERNA QUIETA", hlt: stillHealth, flow: stillHealth * 0.6, at: r("quieta") - 0.4, bad: t > r("empeoraron") },
              { l: "PIERNA QUE SE MUEVE", hlt: 1, flow: 1.4, at: r("movía") - 0.5, bad: false },
            ].map((a) => (
              <div key={a.l} style={{ transform: `scale(${pop(t, a.at)})`, display: "flex", alignItems: "center", gap: 20 }}>
                <Artery w={700} health={a.hlt} flow={a.flow} label={a.l} />
                <div style={{ width: 120 }}>
                  {a.l.includes("MUEVE") ? t > r("movía") + 0.5 && <Big size={110} color={C.mint} stroke={12}>✓</Big> : a.bad && <Big size={110} color={C.coral} stroke={12}>✕</Big>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 6. ESTUDIO DE 12.000 MUJERES =================
const Mujeres: React.FC = () => {
  const r = useR("mujeres");
  const t = useSec();
  const n = Math.round(interpolate(t, [r("12.000"), r("12.000") + 0.7], [0, 12000], clamp));
  const split = t > r("pero", 2) - 0.2;
  return (
    <AbsoluteFill>
      <Backdrop from="#C8102E" to="#2A0410" seed={12} />
      <Camera dur={9} zoom={[1, 1.06]} punchAt={[r("12.000"), r("mortalidad"), r("casi")]}>
        <Badge t={t} at={r("estudio", 2)} bg="#fff">🔬 OTRO ESTUDIO</Badge>
        {!split && (
          <>
            <div style={{ position: "absolute", left: 540, top: 820, transform: `translate(-50%,-50%) scale(${pop(t, r("12.000"))})`, textAlign: "center" }}>
              <Big size={130} color={C.yellow} stroke={14}>+{n.toLocaleString("de-DE")}</Big>
              <Big size={52} color="#fff" stroke={8}>MUJERES</Big>
            </div>
            <div style={{ position: "absolute", left: 120, top: 1000, width: 840, display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
              {Array.from({ length: 40 }, (_, i) => (
                <div key={i} style={{ transform: `scale(${pop(t, r("12.000") + i * 0.015)})` }}>
                  <PersonIcon size={62} color={C.pink} />
                </div>
              ))}
            </div>
            {t > r("sentadas") && <Tag at={r("sentadas")} x={540} y={1480} bg="#fff" size={50} rotate={-2}>🪑 MUCHAS HORAS SENTADAS</Tag>}
          </>
        )}
        {split && (
          <div style={{ position: "absolute", left: 0, width: 1080, top: 780, display: "flex", justifyContent: "center", gap: 30 }}>
            {[
              { l: "CASI NO SE MOVÍAN", risk: "+30%", c: C.coral, wig: false, at: r("casi") - 0.3 },
              { l: "SE MOVÍAN", risk: "≈ 0", c: C.mint, wig: true, at: r("pero", 2) },
            ].map((g) => (
              <div key={g.l} style={{ width: 460, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 34, boxShadow: `0 14px 0 ${C.ink}`, padding: "20px 14px", textAlign: "center", fontFamily: FONT, transform: `scale(${pop(t, g.at)})` }}>
                <div style={{ display: "flex", justifyContent: "center", gap: 6 }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{ transform: `rotate(${g.wig ? Math.sin(t * 14 + i) * 10 : 0}deg)` }}><PersonIcon size={80} color={g.c} /></div>
                  ))}
                </div>
                <div style={{ fontWeight: 900, fontSize: 34, color: C.ink, marginTop: 10 }}>{g.l}</div>
                <div style={{ fontWeight: 900, fontSize: 30, color: "#777", marginTop: 6 }}>riesgo de mortalidad</div>
                <div style={{ fontWeight: 900, fontSize: 90, color: g.c, WebkitTextStroke: `3px ${C.ink}` }}>{g.risk}</div>
              </div>
            ))}
          </div>
        )}
        {split && t > r("movían") && <Tag at={r("movían")} x={540} y={1440} bg={C.yellow} size={48} rotate={2}>(7+ HORAS SENTADAS AL DÍA)</Tag>}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 7. SÍNDROME DE PIERNAS INQUIETAS =================
const Rls: React.FC = () => {
  const r = useR("rls");
  const t = useSec();
  const doc = t > r("médico") - 0.6;
  return (
    <AbsoluteFill>
      <Backdrop from="#2C2A8C" to="#07071F" seed={14} dots="rgba(255,255,255,0.45)" rays={false} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={860} cy={820} r={80} fill="#FFF3B0" />
      </svg>
      <Camera dur={9} zoom={[1, 1.08]} punchAt={[r("hormigueo"), r("síndrome"), r("médico")]}>
        <Badge t={t} at={0.1} bg={C.yellow}>⚠️ OJO</Badge>
        {!doc && (
          <>
            <div style={{ position: "absolute", left: 480, top: 1180, transform: `translate(-50%,-50%) scale(${pop(t, 0.15)})` }}>
              <svg width={600} height={420} viewBox="0 0 600 420">
                <path d="M60 330 L380 330 L380 120" stroke="#F2C29B" strokeWidth={70} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M60 330 L380 330 L380 120" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.3} />
                {t > r("hormigueo") &&
                  Array.from({ length: 9 }, (_, i) => {
                    const x = 110 + (i % 5) * 60, y = i < 5 ? 260 : 180 + (i - 5) * 0;
                    return <path key={i} d={`M${i < 5 ? x : 300 + (i - 5) * 40} ${i < 5 ? y : 120 + (i - 5) * 50} l12 -18 l12 18 l12 -18`} stroke={C.yellow} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 12 + i))} />;
                  })}
              </svg>
            </div>
            {t > r("hormigueo") && t < r("noche") && <Tag at={r("hormigueo")} x={540} y={850} bg="#fff" size={54} rotate={-3}>⚡ HORMIGUEO · MOLESTIAS</Tag>}
            {t > r("noche") && t < r("síndrome") && <Tag at={r("noche")} x={540} y={850} bg="#fff" size={54} rotate={3}>🌙 SOBRE TODO DE NOCHE</Tag>}
            {t > r("síndrome") && (
              <div style={{ position: "absolute", left: 540, top: 850, transform: "translate(-50%,-50%)" }}>
                <Stamp text="PIERNAS INQUIETAS" color={C.coral} k={lin(t, r("síndrome"), r("síndrome") + 0.25)} rotate={-5} size={64} />
              </div>
            )}
          </>
        )}
        {doc && (
          <>
            <div style={{ position: "absolute", left: 540, top: 1120, transform: `translate(-50%,-50%) scale(${pop(t, r("médico") - 0.6)})` }}>
              <Doctor size={320} />
            </div>
            <Tag at={r("médico")} x={540} y={1530} bg={C.mint} size={58} rotate={-2}>👨‍⚕️ MEJOR, AL MÉDICO</Tag>
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 8. CTA =================
const CTA: React.FC = () => {
  const r = useR("cta");
  const t = useSec();
  const follow = t >= r("sígueme") - 0.15;
  const pressed = t > r("sígueme") + 0.3;
  return (
    <AbsoluteFill>
      <Backdrop from="#FF8A3D" to="#7A1F12" seed={2} />
      <Camera dur={5} zoom={[1, 1.08]} punchAt={[r("amigo"), r("sígueme")]}>
        {!follow && (
          <>
            <div style={{ position: "absolute", left: 300, top: 1080, transform: `translate(-50%,-50%) scale(${pop(t, 0.05) * 0.8}) rotate(-5deg)` }}>
              <Phone size={300}>
                <div style={{ padding: "70px 18px 0", fontFamily: FONT }}>
                  <div style={{ background: "#FF8A3D", color: "#fff", fontWeight: 900, fontSize: 26, padding: "12px 14px", borderRadius: 18 }}>mira, eres tú 😂🦵</div>
                  <div style={{ marginTop: 20, display: "flex", justifyContent: "center", transform: `scale(${pop(t, r("amigo"))})` }}>
                    <div style={{ background: C.yellow, color: C.ink, fontWeight: 900, fontSize: 28, padding: "10px 22px", borderRadius: 999, border: `5px solid ${C.ink}` }}>➤ ENVIAR</div>
                  </div>
                </div>
              </Phone>
            </div>
            <div style={{ position: "absolute", left: 760, top: 1140, transform: `translate(-50%,-50%) scale(${pop(t, r("amigo") - 0.2) * 0.6})` }}>
              <SittingPerson size={560} bounce={1.2} desk={false} mood="happy" shirt="#FF5D73" />
            </div>
            {t > r("quieto") - 0.3 && <Tag at={r("quieto") - 0.3} x={760} y={830} bg="#fff" size={44} rotate={5}>EL AMIGO QUE NO PARA 🦵</Tag>}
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
            {t > r("nada") && <Tag at={r("nada")} x={540} y={1580} bg={C.mint} size={46} rotate={-3}>¡ES GRATIS! 😉</Tag>}
          </>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

const SFX = (): [number, string, number][] => [
  [0, "taps", 0.5], [1.0, "taps", 0.4], [W("tú"), "pop", 0.45], [W("nervios"), "boom", 0.5], [W("algo"), "ding", 0.4],
  [SCENES.aburrido[0], "whoosh", 0.4], [W("aburrirse"), "tick", 0.45], [W("movimiento"), "taps", 0.45], [W("despierto"), "ding", 0.4], [W("clase"), "pop", 0.4], [W("reuniones"), "pop", 0.4], [W("esperando"), "pop", 0.4],
  [SCENES.tdah[0], "whoosh", 0.4], [W("mitad"), "ding", 0.45], [W("mejor"), "rise", 0.3],
  [SCENES.giro[0], "whoosh", 0.4], [W("sorprendente"), "rise", 0.35], [W("bueno"), "heart", 0.6],
  [SCENES.piernas[0], "whoosh", 0.4], [W("2016"), "pop", 0.45], [W("horas"), "tick", 0.45], [W("moviendo"), "taps", 0.4], [W("empeoraron"), "boom", 0.45], [W("movía"), "ding", 0.45],
  [SCENES.mujeres[0], "whoosh", 0.4], [W("12.000"), "rise", 0.3], [W("mortalidad"), "boom", 0.45], [W("casi"), "pop", 0.4],
  [SCENES.rls[0], "whoosh", 0.4], [W("hormigueo"), "tick", 0.5], [W("síndrome"), "boom", 0.5], [W("médico"), "ding", 0.45],
  [SCENES.cta[0], "whoosh", 0.4], [W("amigo"), "pop", 0.4], [W("sígueme"), "whoosh", 0.4], [W("sígueme") + 0.3, "ding", 0.5],
];

export const Video08: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Scene k="hook"><Hook /></Scene>
      <Scene k="aburrido"><SceneIn type="zoom"><Aburrido /></SceneIn></Scene>
      <Scene k="tdah"><SceneIn type="up"><Tdah /></SceneIn></Scene>
      <Scene k="giro"><SceneIn type="spin"><Giro /></SceneIn></Scene>
      <Scene k="piernas"><SceneIn type="left"><Piernas /></SceneIn></Scene>
      <Scene k="mujeres"><SceneIn type="up"><Mujeres /></SceneIn></Scene>
      <Scene k="rls"><SceneIn type="zoom"><Rls /></SceneIn></Scene>
      <Scene k="cta"><SceneIn type="spin"><CTA /></SceneIn></Scene>

      <Captions words={words} keywords={KEYWORDS} top={300} />

      <Audio src={staticFile("v08/voz.mp3")} />
      <Audio src={staticFile("v08/musica.mp3")} volume={(f) => interpolate(f / fps, [0, 0.8, END - 1.2, END - 0.6, END], [0, 0.12, 0.12, 0.22, 0], clamp)} />
      {SFX().map(([at, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(1.3 * fps)} name={`sfx-${name}`}>
          <Audio src={staticFile(`v08/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
