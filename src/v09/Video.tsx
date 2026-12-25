import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { Backdrop, Big, C, Camera, FONT, SceneIn, Tag, clamp, lin, makeWordClock, useSec } from "../lib/core";
import { EyeMascot } from "../lib/chars";
import { Captions, Word } from "../lib/Captions";
import { Stamp } from "../lib/politics";
import { BT, BathItem, Germ, Plume, StandingPerson, TileWall, Toilet } from "../lib/bath";
import { Phone } from "../lib/gta";
import wordsJson from "./words.json";

// Voz: Dan (ElevenLabs, generada por el usuario). words.json = tiempos reales por palabra (transcripción ElevenLabs Scribe).
const words = wordsJson as Word[];
const W = makeWordClock(words);
const B = (tok: string, n = 1, pre = 0.2) => W(tok, n) - pre;
const END = W("sígueme", 1, true) + 0.8;
export const V09_DURATION = Math.round(END * 30) / 30;

const KEYWORDS = [
  "tiras", "cadena", "tapa", "levantada", "nube", "invisible", "cara", "2022", "universidad", "colorado", "láseres", "verdes",
  "asqueroso", "disparada", "gotitas", "microscópicas", "2 m/s", "8 seg", "1,5 m", "bacterias", "virus", "flotando", "baño",
  "lavabo", "toallas", "grifo", "cepillo", "dientes", "solución", "baja", "gesto", "1 seg", "primero", "abajo", "tira", "nunca",
  "mándale", "vídeo", "sígueme",
];

const SCENES = (() => {
  const b = {
    hook: 0,
    laser: B("2022"),
    nube: B("cada", 1, 0.3),
    germs: B("esas", 1, 0.3),
    bano: B("acaban", 1, 0.3),
    sol: B("solución", 1, 0.55),
    orden: B("así", 1, 0.3),
    cta: B("vives", 1, 0.55),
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
// el váter se dibuja centrado en (cx, cy); la boca de la taza queda ~0.08*size por encima del centro
const ToiletAt: React.FC<{ cx: number; cy: number; size: number; lid?: number; swirl?: boolean }> = ({ cx, cy, size, lid = 0, swirl }) => (
  <div style={{ position: "absolute", left: cx, top: cy, transform: "translate(-50%,-50%)" }}>
    <Toilet size={size} lid={lid} swirl={swirl} />
  </div>
);

// ================= 1. HOOK =================
const Hook: React.FC = () => {
  const r = useR("hook");
  const t = useSec();
  const disgust = t > r("cara") - 0.3;
  return (
    <AbsoluteFill>
      <TileWall />
      <Camera dur={8} zoom={[1.08, 1.16]} punchAt={[0, r("nube"), r("cara")]}>
        <ToiletAt cx={460} cy={1300} size={560} swirl />
        <Plume progress={0.55 + lin(t, 0, r("cara")) * 0.45} ox={460} oy={1290} height={700} spread={360} />
        <div style={{ position: "absolute", left: 850, top: 1490, transform: "translate(-50%,-100%) scaleX(-1)", transformOrigin: "50% 100%" }}>
          <StandingPerson size={820} disgusted={disgust} />
        </div>
        {t > r("levantada") - 0.3 && t < r("invisible") && <Tag at={r("levantada") - 0.3} x={360} y={760} bg="#fff" size={44} rotate={-4}>TAPA ⬆ LEVANTADA</Tag>}
        {t > r("invisible") && t < r("cara") && <Tag at={r("invisible")} x={360} y={760} bg={BT.plume} size={46} rotate={3}>👻 NUBE INVISIBLE</Tag>}
        {disgust && (
          <div style={{ position: "absolute", left: 640, top: 820, transform: `translate(-50%,-50%) scale(${pop(t, r("cara") - 0.3)})` }}>
            <Big size={120} color={C.coral} stroke={12}>➜</Big>
          </div>
        )}
        {disgust && <Tag at={r("cara")} x={540} y={1620} bg={C.coral} color="#fff" size={56} rotate={-3}>¡DIRECTA A TU CARA!</Tag>}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 2. LÁSERES VERDES (2022) =================
const Laser: React.FC = () => {
  const r = useR("laser");
  const t = useSec();
  const on = t > r("láseres") - 0.2;
  return (
    <AbsoluteFill>
      <TileWall dark />
      <Camera dur={8} zoom={[1, 1.1]} punchAt={[r("2022"), r("láseres"), r("asqueroso")]}>
        <ToiletAt cx={540} cy={1320} size={520} swirl={on} />
        {on && (
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <path d={`M540 300 L${180 + Math.sin(t * 3) * 20} 1300 L${900 + Math.sin(t * 3) * 20} 1300Z`} fill={BT.plume} opacity={0.18} />
            <circle cx={540} cy={300} r={22} fill={BT.plume} />
          </svg>
        )}
        {on && <Plume progress={lin(t, r("láseres"), r("asqueroso"))} ox={540} oy={1300} height={650} spread={380} n={120} />}
        <div style={{ position: "absolute", left: 220 - lin(t, r("asqueroso") - 0.2, r("asqueroso") + 0.1) * 500, top: 720, transform: `translate(-50%,-50%) scale(${pop(t, r("2022")) * 0.7}) rotate(-6deg)` }}>
          <div style={{ width: 300, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 26, overflow: "hidden", textAlign: "center", fontFamily: FONT, boxShadow: `0 12px 0 ${C.ink}` }}>
            <div style={{ background: C.coral, color: "#fff", fontWeight: 900, fontSize: 40, padding: "8px 0" }}>AÑO</div>
            <div style={{ fontWeight: 900, fontSize: 96, color: C.ink }}>2022</div>
          </div>
        </div>
        {t > r("universidad") && t < r("asqueroso") && <Tag at={r("universidad")} x={700} y={720} bg="#fff" size={44} rotate={4}>🎓 UNIV. DE COLORADO</Tag>}
        {t > r("asqueroso") && (
          <div style={{ position: "absolute", left: 540, top: 760, transform: "translate(-50%,-50%)" }}>
            <Stamp text="🤢 ASQUEROSO" color="#3FBF4C" k={lin(t, r("asqueroso"), r("asqueroso") + 0.25)} rotate={-6} size={78} />
          </div>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 3. LA NUBE: 2 m/s, 8 s, 1,5 m =================
const Nube: React.FC = () => {
  const r = useR("nube");
  const t = useSec();
  const prog = interpolate(t, [r("disparada"), r("1,5 m") + 0.3], [0, 1], clamp);
  const secs = interpolate(t, [r("8 seg") - 0.3, r("1,5 m") + 0.3], [0, 8], clamp);
  const OY = 1430, H = 760;
  const face = t > r("cara", 2) - 0.6;
  return (
    <AbsoluteFill>
      <TileWall />
      <Camera dur={13} zoom={[1, 1.05]} punchAt={[r("disparada"), r("2 m/s"), r("1,5 m"), r("cara", 2)]}>
        <ToiletAt cx={340} cy={1440} size={480} swirl={t > r("tiraban")} />
        <Plume progress={prog} ox={340} oy={OY - 30} height={H} spread={320} n={110} />
        {/* regla de altura */}
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <rect x={650} y={OY - H - 20} width={40} height={H + 20} rx={10} fill="#FFD23F" stroke={C.ink} strokeWidth={6} />
          {[0, 0.5, 1, 1.5].map((m) => {
            const y = OY - (m / 1.5) * H;
            return (
              <g key={m}>
                <path d={`M650 ${y} L690 ${y}`} stroke={C.ink} strokeWidth={6} />
                <text x={700} y={y + 12} fontFamily={FONT} fontWeight={900} fontSize={36} fill={m === 1.5 && t > r("1,5 m") ? C.coral : C.ink}>{String(m).replace(".", ",")} m</text>
              </g>
            );
          })}
          <rect x={650} y={OY - prog * H} width={40} height={prog * H} rx={10} fill={BT.plume} opacity={0.7} />
        </svg>
        {face && (
          <div style={{ position: "absolute", left: 880, top: OY + 40, transform: `translate(-50%,-100%) scale(${pop(t, r("cara", 2) - 0.6)}) scaleX(-1)`, transformOrigin: "50% 100%" }}>
            <StandingPerson size={H + 160} disgusted />
          </div>
        )}
        {t > r("2 m/s") && (
          <div style={{ position: "absolute", left: 270, top: 690, transform: `translate(-50%,-50%) scale(${pop(t, r("2 m/s"))}) rotate(-4deg)` }}>
            <Big size={88} color={BT.plume} stroke={11}>💨 2 m/s</Big>
          </div>
        )}
        {t > r("8 seg") - 0.3 && (
          <div style={{ position: "absolute", left: 270, top: 820, transform: `translate(-50%,-50%) scale(${pop(t, r("8 seg") - 0.3)}) rotate(3deg)` }}>
            <Big size={80} color={C.yellow} stroke={10}>⏱ {Math.floor(secs)} s</Big>
          </div>
        )}
        {face && <Tag at={r("cara", 2)} x={540} y={1700} bg={C.coral} color="#fff" size={44} rotate={-2}>👃 A LA ALTURA DE TU CARA</Tag>}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 4. BACTERIAS Y VIRUS =================
const Germs: React.FC = () => {
  const r = useR("germs");
  const t = useSec();
  const fall = lin(t, r("flotando") - 0.3, r("flotando") + 0.6);
  const germs = [
    { x: 380, y: 980, c: "#8BE04E", at: r("bacterias") },
    { x: 640, y: 900, c: "#8BE04E", at: r("bacterias") + 0.15 },
    { x: 520, y: 1160, c: "#B57BFF", at: r("virus") },
    { x: 720, y: 1120, c: "#B57BFF", at: r("virus") + 0.15 },
    { x: 330, y: 1220, c: "#FFB020", at: r("tirar") },
  ];
  return (
    <AbsoluteFill>
      <Backdrop from="#2BB673" to="#073D24" seed={5} />
      <Camera dur={6} zoom={[1, 1.1]} punchAt={[r("bacterias"), r("virus"), r("flotando")]}>
        {/* gota gigante (lupa) */}
        <div style={{ position: "absolute", left: 540, top: 1060 + fall * 300, transform: `translate(-50%,-50%) scale(${pop(t, 0.05)})` }}>
          <svg width={720} height={820} viewBox="0 0 720 820">
            <path d="M360 20 C470 220 680 380 680 520 A320 300 0 0 1 40 520 C40 380 250 220 360 20Z" fill="rgba(124,255,107,0.25)" stroke={C.ink} strokeWidth={10} />
            <path d="M200 420 Q230 330 300 300" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.6} />
          </svg>
        </div>
        {germs.map((g, i) => (
          <div key={i} style={{ position: "absolute", left: g.x, top: g.y + fall * 300, transform: `translate(-50%,-50%) scale(${pop(t, g.at)})` }}>
            <Germ size={130} color={g.c} phase={i} />
          </div>
        ))}
        {t > r("bacterias") && t < r("virus") && <Tag at={r("bacterias")} x={540} y={680} bg="#8BE04E" size={56} rotate={-3}>🦠 BACTERIAS</Tag>}
        {t > r("virus") && t < r("flotando") - 0.3 && <Tag at={r("virus")} x={540} y={680} bg="#B57BFF" color="#fff" size={56} rotate={3}>🧬 Y VIRUS</Tag>}
        {t > r("flotando") - 0.3 && <Tag at={r("flotando") - 0.3} x={540} y={680} bg="#fff" size={42} rotate={-2}>⬇ Y NO SE QUEDAN FLOTANDO</Tag>}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 5. TODO EL BAÑO =================
const Bano: React.FC = () => {
  const r = useR("bano");
  const t = useSec();
  const items = [
    { k: "sink" as const, l: "LAVABO", at: r("lavabo") },
    { k: "towel" as const, l: "TOALLAS", at: r("toallas") },
    { k: "tap" as const, l: "GRIFO", at: r("grifo") },
    { k: "brush" as const, l: "CEPILLO", at: r("cepillo") },
  ];
  return (
    <AbsoluteFill>
      <TileWall />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 40 }, (_, i) => {
          const p = ((t * 0.5 + i / 40) % 1);
          return <circle key={i} cx={(i * 131) % 1080 + Math.sin(t + i) * 10} cy={300 + p * 1300} r={4 + (i % 3) * 2} fill={BT.plume} opacity={0.6 * (1 - p)} />;
        })}
      </svg>
      <Camera dur={8} zoom={[1, 1.06]} punchAt={[r("baño"), r("lavabo"), r("toallas"), r("grifo"), r("cepillo")]}>
        <Badge t={t} at={r("baño")} bg={BT.plume}>⬇ POR TODO EL BAÑO</Badge>
        <div style={{ position: "absolute", left: 90, top: 760, width: 900, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px 40px", justifyItems: "center" }}>
          {items.map((it, i) => (
            <div key={it.k} style={{ transform: `scale(${pop(t, it.at - 0.15)}) rotate(${(i % 2 ? 3 : -3) + Math.sin(t * 3 + i) * 2}deg)`, background: "rgba(255,255,255,0.75)", border: `7px solid ${C.ink}`, borderRadius: 34, padding: 10, boxShadow: it.k === "brush" && t > it.at ? `0 0 0 10px ${C.coral}` : "none" }}>
              <BathItem kind={it.k} size={300} dirty={lin(t, it.at, it.at + 0.6)} label={it.l} />
            </div>
          ))}
        </div>
        {t > r("dientes") && <Tag at={r("dientes")} x={540} y={1640} bg={C.coral} color="#fff" size={52} rotate={-3}>🪥 ¡¿TU CEPILLO?!</Tag>}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 6. LA SOLUCIÓN: BAJA LA TAPA =================
const Sol: React.FC = () => {
  const r = useR("sol");
  const t = useSec();
  const lid = lin(t, r("baja") - 0.1, r("tapa", 2) + 0.15);
  const closed = lid >= 1;
  return (
    <AbsoluteFill>
      <Backdrop from={closed ? "#2BB673" : "#3B3B8F"} to={closed ? "#073D24" : "#141433"} seed={7} />
      <Camera dur={4} zoom={[1.04, 1.12]} punchAt={[r("solución"), r("tapa", 2) + 0.15, r("1 seg")]}>
        <ToiletAt cx={540} cy={1240} size={560} lid={lid} swirl />
        <Plume progress={closed ? 0.12 : 0.5} ox={540} oy={1230} height={600} spread={300} leak={closed ? 0.15 : 1} />
        {!closed && t < r("baja") && (
          <div style={{ position: "absolute", left: 540, top: 760, transform: `translate(-50%,-50%) scale(${pop(t, 0.1)})` }}>
            <Big size={110} color={C.yellow} stroke={12}>¿LA SOLUCIÓN?</Big>
          </div>
        )}
        {closed && (
          <div style={{ position: "absolute", left: 540, top: 740, transform: "translate(-50%,-50%)" }}>
            <Stamp text="✓ BAJA LA TAPA" color="#2BB673" k={lin(t, r("tapa", 2) + 0.15, r("tapa", 2) + 0.4)} rotate={-5} size={64} />
          </div>
        )}
        {t > r("1 seg") - 0.2 && <Tag at={r("1 seg") - 0.2} x={540} y={1650} bg={C.yellow} size={56} rotate={2}>⏱ 1 SEGUNDO</Tag>}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 7. EL ORDEN: 1) TAPA 2) TIRA =================
const Orden: React.FC = () => {
  const r = useR("orden");
  const t = useSec();
  const steps = [
    { n: "1", l: "TAPA ABAJO", e: "⬇", at: r("primero") - 0.1, c: C.yellow },
    { n: "2", l: "LUEGO TIRA", e: "🚽", at: r("luego") - 0.1, c: C.mint },
  ];
  return (
    <AbsoluteFill>
      <Backdrop from="#2F6BFF" to="#0B1A4A" seed={9} />
      <Camera dur={4} zoom={[1, 1.08]} punchAt={[r("primero"), r("abajo"), r("luego")]}>
        <Badge t={t} at={0.1} bg="#fff">📌 YA SABES</Badge>
        <div style={{ position: "absolute", left: 0, width: 1080, top: 800, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          {steps.map((s) => (
            <div key={s.n} style={{ width: 820, display: "flex", alignItems: "center", gap: 30, background: "#fff", border: `9px solid ${C.ink}`, borderRadius: 40, boxShadow: `0 14px 0 ${C.ink}`, padding: "20px 30px", transform: `scale(${pop(t, s.at)}) rotate(${s.n === "1" ? -2 : 2}deg)`, fontFamily: FONT }}>
              <div style={{ width: 130, height: 130, borderRadius: 65, background: s.c, border: `8px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 80, color: C.ink }}>{s.n}</div>
              <div style={{ fontWeight: 900, fontSize: 68, color: C.ink, flex: 1 }}>{s.l}</div>
              <div style={{ fontSize: 90 }}>{s.e}</div>
            </div>
          ))}
        </div>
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
      <TileWall />
      <Camera dur={5} zoom={[1, 1.08]} punchAt={[r("nunca"), r("mándale"), r("sígueme")]}>
        {!follow && (
          <>
            <div style={{ position: "absolute", left: 330, top: 1080, transform: `translate(-50%,-50%) scale(${pop(t, 0.05) * 0.8}) rotate(${-4 + Math.sin(t * 2) * 3}deg)` }}>
              <Phone size={360}>
                <div style={{ padding: "80px 22px 0", fontFamily: FONT }}>
                  <div style={{ background: "#2A1A55", color: "#fff", fontWeight: 800, fontSize: 28, padding: "12px 16px", borderRadius: 18 }}>compi de piso 🙄</div>
                  <div style={{ background: C.coral, color: "#fff", fontWeight: 900, fontSize: 30, padding: "12px 16px", borderRadius: 18, marginTop: 14, marginLeft: 30, opacity: pop(t, r("mándale")) }}>¡BAJA LA TAPA! 😤🚽</div>
                  <div style={{ marginTop: 26, display: "flex", justifyContent: "center", transform: `scale(${pop(t, r("vídeo"))})` }}>
                    <div style={{ background: C.yellow, color: C.ink, fontWeight: 900, fontSize: 32, padding: "10px 24px", borderRadius: 999, border: `5px solid ${C.ink}` }}>➤ ENVIAR</div>
                  </div>
                </div>
              </Phone>
            </div>
            <div style={{ position: "absolute", left: 790, top: 1480, transform: `translate(-50%,-100%) scale(${pop(t, 0.15)}) scaleX(-1)`, transformOrigin: "50% 100%" }}>
              <StandingPerson size={760} shirt="#FF8A3D" hair="#C98B3A" />
            </div>
            {t > r("nunca") && <Tag at={r("nunca")} x={740} y={720} bg="#fff" size={36} rotate={4}>😇 ¿YO? ¿LA TAPA?</Tag>}
            <Tag at={0.1} x={540} y={600} bg={C.yellow} size={34} rotate={-3}>¿VIVES CON ALGUIEN QUE NUNCA LA BAJA?</Tag>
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
  [0, "flush", 0.14], [W("nube"), "whoosh", 0.35], [W("cara"), "eww", 0.45],
  [SCENES.laser[0], "whoosh", 0.4], [W("2022"), "pop", 0.45], [W("láseres") - 0.2, "laser", 0.4], [W("asqueroso"), "boom", 0.5],
  [SCENES.nube[0], "whoosh", 0.35], [W("tiraban"), "flush", 0.12], [W("2 m/s"), "pop", 0.45], [W("8 seg"), "tick", 0.45], [W("1,5 m"), "ding", 0.45], [W("cara", 2), "eww", 0.45],
  [SCENES.germs[0], "whoosh", 0.4], [W("bacterias"), "pop", 0.45], [W("virus"), "pop", 0.45], [W("flotando"), "whoosh", 0.35],
  [SCENES.bano[0], "whoosh", 0.4], [W("lavabo"), "pop", 0.4], [W("toallas"), "pop", 0.4], [W("grifo"), "pop", 0.4], [W("cepillo"), "boom", 0.45],
  [SCENES.sol[0], "whoosh", 0.4], [W("tapa", 2) + 0.15, "lid", 0.65], [W("tapa", 2) + 0.2, "ding", 0.4], [W("1 seg"), "tick", 0.45],
  [SCENES.orden[0], "whoosh", 0.4], [W("primero"), "pop", 0.45], [W("luego"), "flush", 0.1],
  [SCENES.cta[0], "whoosh", 0.4], [W("mándale"), "pop", 0.4], [W("sígueme"), "whoosh", 0.4], [W("sígueme") + 0.3, "ding", 0.5],
];

export const Video09: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Scene k="hook"><Hook /></Scene>
      <Scene k="laser"><SceneIn type="zoom"><Laser /></SceneIn></Scene>
      <Scene k="nube"><SceneIn type="up"><Nube /></SceneIn></Scene>
      <Scene k="germs"><SceneIn type="zoom"><Germs /></SceneIn></Scene>
      <Scene k="bano"><SceneIn type="left"><Bano /></SceneIn></Scene>
      <Scene k="sol"><SceneIn type="spin"><Sol /></SceneIn></Scene>
      <Scene k="orden"><SceneIn type="up"><Orden /></SceneIn></Scene>
      <Scene k="cta"><SceneIn type="zoom"><CTA /></SceneIn></Scene>

      <Captions words={words} keywords={KEYWORDS} top={300} />

      <Audio src={staticFile("v09/voz.mp3")} />
      <Audio src={staticFile("v09/musica.mp3")} volume={(f) => interpolate(f / fps, [0, 0.8, END - 1.2, END - 0.6, END], [0, 0.1, 0.1, 0.19, 0], clamp)} />
      {SFX().map(([at, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(2.2 * fps)} name={`sfx-${name}`}>
          <Audio src={staticFile(`v09/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
