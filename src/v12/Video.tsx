import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { Backdrop, Big, C, Camera, FONT, SceneIn, Tag, clamp, lin, makeWordClock, useSec } from "../lib/core";
import { EyeMascot } from "../lib/chars";
import { Captions, Word } from "../lib/Captions";
import { Stamp } from "../lib/politics";
import { TileWall, Toilet } from "../lib/bath";
import { Bidet, BlindPerson, PaperSheet, Wipes } from "../lib/blind";
import wordsJson from "./words.json";

// Voz: generada por el usuario en ElevenLabs. words.json = tiempos reales por palabra (ElevenLabs Scribe).
// El audio termina en "…y buen papel" (sin CTA): se añade una tarjeta final SIN voz con la pregunta + suscribirse.
const words = wordsJson as Word[];
const W = makeWordClock(words);
const B = (tok: string, n = 1, pre = 0.2) => W(tok, n) - pre;
const VOICE_END = W("papel", 5, true) + 0.25;
const CTA_DUR = 3.2;
const END = VOICE_END + CTA_DUR;
export const V12_DURATION = Math.round(END * 30) / 30;

const KEYWORDS = [
  "ciego", "culo", "limpio", "papel", "seria", "mejor", "1:", "tacto", "desliza", "arrastra", "húmedo", "suave", "seco", "2:", "nariz",
  "olfateo", "dudas", "3:", "costumbre", "pasadas", "2", "secas", "suaves", "misión", "cumplida", "definitivo", "bidé", "toallitas",
  "agua", "adiós", "ver", "impecable", "ingenio",
];

const SCENES = (() => {
  const b = {
    hook: 0,
    tacto: B("truco", 1, 0.3),
    nariz: B("truco", 2, 0.3),
    costumbre: B("truco", 3, 0.3),
    definitivo: B("truco", 4, 0.35),
    cierre: B("así", 1, 0.3),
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
const useR = (k: K) => (tok: string, n = 1, end = false) => W(tok, n, end) - SCENES[k][0];
const pop = (t: number, at: number) => {
  const x = Math.max(0, t - at);
  return t < at ? 0 : 1 - Math.exp(-x * 9) * Math.cos(x * 18);
};
const at = (x: number, y: number, children: React.ReactNode, extra = "") => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) ${extra}` }}>{children}</div>
);
// Persona anclada por los pies (x = centro, feet = y del suelo)
const Person: React.FC<{ x: number; feet: number; size: number; children: React.ReactNode; k?: number }> = ({ x, feet, size, children, k = 1 }) => (
  <div style={{ position: "absolute", left: x - size * 0.25, top: feet - size * (492 / 520), transform: `scale(${k})`, transformOrigin: "50% 100%" }}>{children}</div>
);
// Insignia fija de cada truco (arriba, bajo los subtítulos)
const Badge: React.FC<{ n: string; text: string; bg: string; color?: string }> = ({ n, text, bg, color = C.ink }) => {
  const t = useSec();
  return at(
    540,
    660,
    <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT, fontWeight: 900, whiteSpace: "nowrap" }}>
      <div style={{ fontSize: 46, color: "#fff", background: C.ink, borderRadius: 22, padding: "10px 22px", border: `6px solid ${C.ink}` }}>{n}</div>
      <div style={{ fontSize: 58, color, background: bg, borderRadius: 26, padding: "8px 30px", border: `7px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}` }}>{text}</div>
    </div>,
    `scale(${pop(t, 0.1)}) rotate(${-2 + Math.sin(t * 2) * 1.2}deg)`,
  );
};
const QMarks: React.FC<{ x: number; y: number; on: number }> = ({ x, y, on }) => {
  const t = useSec();
  return (
    <>
      {[[-70, -40, 74], [40, -110, 96], [110, -10, 64]].map(([dx, dy, s], i) => (
        <div key={i} style={{ position: "absolute", left: x + dx, top: y + dy + Math.sin(t * 3 + i * 2) * 12, transform: `translate(-50%,-50%) scale(${on}) rotate(${Math.sin(t * 2 + i) * 14}deg)`, fontFamily: FONT, fontWeight: 900, fontSize: s, color: C.yellow, WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill" }}>?</div>
      ))}
    </>
  );
};

// ================= 1. HOOK =================
const Hook: React.FC = () => {
  const r = useR("hook");
  const t = useSec();
  const serious = t > r("pregunta") - 0.2;
  return (
    <AbsoluteFill>
      <TileWall />
      <Camera dur={9} zoom={[1.04, 1.12]} punchAt={[0, r("culo"), r("papel"), r("pregunta"), r("respuesta")]}>
        {at(780, 1440, <Toilet size={380} lid={0} />)}
        <Person x={340} feet={1660} size={820}>
          <BlindPerson size={820} pose="roll" />
        </Person>
        <QMarks x={520} y={1010} on={1} />
        <Tag at={0} x={540} y={660} bg={serious ? "#fff" : C.yellow} size={52} rotate={-3}>
          {t < r("pregunta") - 0.2 ? "🧻 ¿Y SIN MIRAR EL PAPEL?" : t < r("respuesta") - 0.2 ? "🧐 PREGUNTA SERIA…" : "🧐 …RESPUESTA AÚN MEJOR"}
        </Tag>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 2. TRUCO 1: EL TACTO =================
const Hand: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) =>
  at(x, y, <div style={{ fontSize: 130, filter: "drop-shadow(0 8px 0 rgba(27,16,51,0.5))" }}>✋</div>, `rotate(${rot}deg)`);
const List: React.FC<{ x: number; items: { at: number; text: string; ok: boolean }[] }> = ({ x, items }) => {
  const t = useSec();
  return (
    <div style={{ position: "absolute", left: x, top: 1380, transform: "translateX(-50%)", display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
      {items.map((it, i) =>
        t > it.at ? (
          <div key={i} style={{ transform: `scale(${pop(t, it.at)})`, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: it.ok ? C.ink : "#fff", background: it.ok ? C.mint : C.coral, border: `6px solid ${C.ink}`, borderRadius: 20, padding: "6px 20px", whiteSpace: "nowrap", boxShadow: `0 6px 0 ${C.ink}` }}>
            {it.ok ? "✓ " : "✗ "}
            {it.text}
          </div>
        ) : null,
      )}
    </div>
  );
};
const Tacto: React.FC = () => {
  const r = useR("tacto");
  const t = useSec();
  const left = r("todavía", 2) - 0.2;
  const right = r("cuando", 2) - 0.2;
  // mano izquierda: avanza a tirones (se arrastra); derecha: desliza suave
  const jerk = (t * 1.4) % 1;
  const lx = 290 + (Math.floor(t * 3) % 3 === 2 ? 0 : 1) * Math.sin(t * 2.2) * 70 + Math.sin(t * 40) * 6;
  const rx = 750 + Math.sin(t * 3.2) * 80;
  const saying = t > r("sea") - 0.2;
  return (
    <AbsoluteFill>
      <Backdrop from="#9BF0C9" to="#2FB383" seed={3} />
      <Camera dur={15} zoom={[1, 1.08]} punchAt={[0.1, left, r("arrastra"), r("húmedo"), right, r("seco"), r("dice")]}>
        <Badge n="TRUCO 1" text="✋ EL TACTO" bg={C.yellow} />
        {t > left &&
          at(
            290,
            1090,
            <>
              <PaperSheet w={320} h={400} wet={lin(t, r("húmedo") - 0.3, r("húmedo") + 0.3)} label="AÚN QUEDA" color="#F3F1EA" />
              {t > r("arrastra") - 0.1 &&
                [0, 1, 2].map((i) => (
                  <div key={i} style={{ position: "absolute", left: 30 + i * 90, top: 300 + Math.sin(t * 20 + i) * 6, fontSize: 44, fontWeight: 900, color: C.coral, fontFamily: FONT }}>〰</div>
                ))}
            </>,
            `scale(${pop(t, left)}) rotate(-3deg)`,
          )}
        {t > left && <Hand x={lx} y={1060 + jerk * 10} rot={Math.sin(t * 30) * 4} />}
        {t > right &&
          at(
            750,
            1090,
            <>
              <PaperSheet w={320} h={400} glow label="LIMPIO" />
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ position: "absolute", left: 40 + i * 110, top: 40 + ((i * 130 + t * 60) % 300), fontSize: 46, transform: `scale(${0.6 + 0.4 * Math.sin(t * 5 + i)})` }}>✨</div>
              ))}
            </>,
            `scale(${pop(t, right)}) rotate(3deg)`,
          )}
        {t > right && <Hand x={rx} y={1060} rot={8} />}
        <List
          x={290}
          items={[
            { at: r("desliza") - 0.1, text: "NO DESLIZA", ok: false },
            { at: r("arrastra") - 0.1, text: "SE ARRASTRA", ok: false },
            { at: r("húmedo") - 0.1, text: "HÚMEDO", ok: false },
          ]}
        />
        <List
          x={750}
          items={[
            { at: r("suave") - 0.1, text: "SUAVE", ok: true },
            { at: r("seco") - 0.1, text: "SECO", ok: true },
          ]}
        />
        {saying && (
          <div style={{ position: "absolute", left: 540, top: 1690, transform: "translate(-50%,-50%)" }}>
            <Stamp text="🧻 EL PAPEL TE LO DICE" color={C.violet} k={lin(t, r("sea") - 0.2, r("sea") + 0.05)} rotate={-3} size={54} />
          </div>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 3. TRUCO 2: LA NARIZ =================
const Nariz: React.FC = () => {
  const r = useR("nariz");
  const t = useSec();
  const nod = t > r("sí", 2) - 0.1 && t < r("sí", 3, true) + 0.1 ? 1 : 0;
  const sniff = t > r("olfateo") - 0.2;
  return (
    <AbsoluteFill>
      <TileWall />
      <Camera dur={7} zoom={[1.02, 1.12]} punchAt={[0.1, r("nariz"), r("olfateo"), r("dudas")]}>
        <Badge n="TRUCO 2" text="LA NARIZ" bg={C.pink} />
        {at(820, 1440, <Toilet size={340} lid={1} />)}
        <Person x={390} feet={1660} size={820}>
          <BlindPerson size={820} pose="sniff" nod={nod} />
        </Person>
        {/* ondas de olor del papel a la nariz */}
        {[0, 1, 2].map((i) => {
          const p = (t * (sniff ? 1.6 : 0.8) + i / 3) % 1;
          return (
            <svg key={i} width={120} height={80} style={{ position: "absolute", left: 590 - p * 40, top: 1000 - p * 60, opacity: (1 - p) * 0.9, overflow: "visible" }}>
              <path d="M10 60 Q30 30 50 60 T90 60" stroke="#8C6BFF" strokeWidth={8} fill="none" strokeLinecap="round" />
            </svg>
          );
        })}
        {sniff && at(700, 880, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", WebkitTextStroke: `9px ${C.ink}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>SNIFF SNIFF</div>, `scale(${pop(t, r("olfateo") - 0.2) * (1 + 0.06 * Math.sin(t * 16))}) rotate(-8deg)`)}
        {sniff && (
          <Tag at={r("olfateo") - 0.2} x={540} y={1760} bg={t > r("sales") - 0.2 ? C.mint : "#fff"} size={48} rotate={-2}>
            {t > r("sales") - 0.2 ? "✓ ¡Y SALES DE DUDAS!" : "OLFATEO RÁPIDO"}
          </Tag>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 4. TRUCO 3: LA COSTUMBRE =================
const Costumbre: React.FC = () => {
  const r = useR("costumbre");
  const t = useSec();
  const sheets = [
    { at: r("cuántas") - 0.1, ok: false },
    { at: r("pasadas") - 0.1, ok: false },
    { at: r("necesita") - 0.1, ok: false },
    { at: r("2", 2) - 0.1, ok: true },
    { at: r("secas") - 0.1, ok: true },
  ];
  const tagOn = r("costumbre") - 0.2;
  const done = t > r("suaves") - 0.1;
  return (
    <AbsoluteFill>
      <Backdrop from="#FFE58A" to="#FF9A3D" seed={5} />
      <Camera dur={10.5} zoom={[1, 1.08]} punchAt={[0.1, ...sheets.map((s) => s.at), r("misión")]}>
        <Badge n="TRUCO 3" text="🔁 LA COSTUMBRE" bg="#fff" />
        <div style={{ position: "absolute", left: 0, width: 1080, top: 800, display: "flex", justifyContent: "center", gap: 18 }}>
          {sheets.map((s, i) => (
            <div key={i} style={{ position: "relative", transform: `scale(${pop(t, s.at)}) rotate(${(i - 2) * 3}deg)` }}>
              <PaperSheet w={150} h={200} wet={s.ok ? 0 : 0.8} glow={s.ok} color={s.ok ? "#fff" : "#F3F1EA"} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 54, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 70, color: s.ok ? C.mint : C.coral, WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill" }}>
                {s.ok ? "✓" : "✗"}
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke fill" }}>{i + 1}</div>
            </div>
          ))}
        </div>
        {t > tagOn && !done && (
          <Tag at={tagOn} x={540} y={1150} bg={t > r("cuando", 3) - 0.2 ? C.mint : "#fff"} size={42} rotate={-2}>
            {t > r("cuando", 3) - 0.2 ? "✓✓ 2 SECAS SEGUIDAS = LISTO" : "🧠 CUÁNTAS PASADAS NECESITAS"}
          </Tag>
        )}
        {done && (
          <div style={{ position: "absolute", left: 540, top: 1150, transform: "translate(-50%,-50%)" }}>
            <Stamp text="✅ ¡MISIÓN CUMPLIDA!" color={C.mint} k={lin(t, r("suaves") - 0.1, r("suaves") + 0.15)} rotate={-4} size={62} />
          </div>
        )}
        <Person x={540} feet={1720} size={500}>
          <BlindPerson size={500} pose={done ? "proud" : "roll"} />
        </Person>
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 5. TRUCO DEFINITIVO: AGUA =================
const Definitivo: React.FC = () => {
  const r = useR("definitivo");
  const t = useSec();
  const items = r("bidé") - 0.25;
  const water = lin(t, r("agua") - 0.3, r("agua") + 0.3);
  const outK = lin(t, items - 0.3, items);
  return (
    <AbsoluteFill>
      <Backdrop from="#9FE3FF" to="#2A7FD0" seed={8} />
      <Camera dur={7} zoom={[1, 1.1]} punchAt={[0.1, r("definitivo"), r("bidé"), r("toallitas"), r("agua")]}>
        <Badge n="⭐" text="TRUCO DEFINITIVO" bg={C.yellow} />
        {outK < 1 && (
          <Person x={540} feet={1660} size={760} k={1 - outK}>
            <BlindPerson size={760} pose="proud" />
          </Person>
        )}
        {t > items && at(300, 1240, <Bidet size={400} water={Math.max(0.6, water)} />, `scale(${pop(t, items)})`)}
        {t > items && at(300, 1500, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#fff", WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke fill" }}>BIDÉ</div>, `scale(${pop(t, items + 0.1)})`)}
        {t > r("toallitas") - 0.5 && at(770, 1260, <Wipes size={330} pull={1} />, `scale(${pop(t, r("toallitas") - 0.5)}) rotate(4deg)`)}
        {t > r("agua") - 0.3 && (
          <Tag at={r("agua") - 0.3} x={540} y={1700} bg="#fff" size={50} rotate={-2}>
            💧 AGUA = ADIÓS DUDAS
          </Tag>
        )}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 6. CIERRE =================
const Cierre: React.FC = () => {
  const r = useR("cierre");
  const t = useSec();
  const label = t < r("culo", 2) - 0.2 ? "😎 NO HACE FALTA VER" : t < r("solo") - 0.2 ? "✨ CULO IMPECABLE" : "🧠 INGENIO + 🧻 BUEN PAPEL";
  return (
    <AbsoluteFill>
      <TileWall />
      <Camera dur={7} zoom={[1.02, 1.12]} punchAt={[0.1, r("ver"), r("impecable"), r("ingenio"), r("papel", 5)]}>
        <Tag at={r("falta") - 0.4} x={540} y={660} bg={t < r("culo", 2) - 0.2 ? "#fff" : C.yellow} size={52} rotate={-3}>
          {label}
        </Tag>
        <Person x={540} feet={1680} size={860}>
          <BlindPerson size={860} pose="proud" />
        </Person>
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2 + t * 0.8;
          return (
            <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * 330, top: 1220 + Math.sin(a) * 380, fontSize: 56, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * Math.sin(t * 4 + i)})` }}>✨</div>
          );
        })}
      </Camera>
    </AbsoluteFill>
  );
};

// ================= 7. CTA (sin voz) =================
const CTA: React.FC = () => {
  const t = useSec();
  const pressed = t > 2.0;
  return (
    <AbsoluteFill>
      <Backdrop from="#B48CFF" to="#4B1FB0" seed={11} />
      <Camera dur={CTA_DUR} zoom={[1, 1.06]} punchAt={[0.05, 2.0]}>
        {at(
          540,
          640,
          <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.1, color: C.ink, background: C.yellow, border: `9px solid ${C.ink}`, borderRadius: 34, padding: "16px 40px", boxShadow: `0 12px 0 ${C.ink}`, whiteSpace: "nowrap" }}>
            ¿Y TÚ TAMBIÉN
            <br />
            MIRAS EL PAPEL? 👀
          </div>,
          `scale(${pop(t, 0.05)}) rotate(-3deg)`,
        )}
        {at(540, 860, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>SÉ SINCERO 👇</div>, `scale(${pop(t, 0.35)})`)}
        {at(540, 1130, <EyeMascot size={320} />, `scale(${pop(t, 0.5) * 0.85})`)}
        {at(540, 1360, <Big size={96} color={C.yellow} stroke={12}>OJO AL DATO</Big>, `scale(${pop(t, 0.7)}) rotate(-3deg)`)}
        {at(
          540,
          1520,
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#fff", background: pressed ? "#3A3A3A" : "#FF0033", border: `8px solid ${C.ink}`, borderRadius: 999, padding: "14px 56px", boxShadow: `0 10px 0 ${C.ink}`, whiteSpace: "nowrap" }}>
            {pressed ? "✓ SUSCRITO" : "SUSCRIBIRME"}
          </div>,
          `scale(${pop(t, 0.9)})`,
        )}
      </Camera>
    </AbsoluteFill>
  );
};

const SFX = (): [number, string, number][] => [
  [0, "whoosh", 0.35], [W("culo"), "pop", 0.4], [W("papel"), "boom", 0.4], [W("pregunta"), "tick", 0.4], [W("respuesta"), "ding", 0.4],
  [SCENES.tacto[0], "whoosh", 0.4], [W("truco", 1), "beat", 0.45], [W("todavía", 2), "pop", 0.4], [W("arrastra"), "tick", 0.35], [W("húmedo"), "bubble", 0.3],
  [W("cuando", 2), "pop", 0.4], [W("seco"), "ding", 0.4], [W("sea"), "boom", 0.35],
  [SCENES.nariz[0], "whoosh", 0.4], [W("truco", 2), "beat", 0.45], [W("olfateo"), "hiss", 0.18], [W("olfateo") + 0.45, "hiss", 0.18], [W("sales"), "ding", 0.4],
  [SCENES.costumbre[0], "whoosh", 0.4], [W("truco", 3), "beat", 0.45], [W("cuántas"), "pop", 0.35], [W("pasadas"), "pop", 0.35], [W("necesita"), "pop", 0.35],
  [W("2", 2), "ding", 0.35], [W("secas"), "ding", 0.4], [W("suaves"), "boom", 0.4],
  [SCENES.definitivo[0], "whoosh", 0.4], [W("definitivo"), "rise", 0.3], [W("bidé"), "pop", 0.4], [W("toallitas"), "pop", 0.4], [W("agua") - 0.2, "flush", 0.1], [W("adiós"), "ding", 0.4],
  [SCENES.cierre[0], "whoosh", 0.4], [W("impecable"), "ding", 0.45], [W("ingenio"), "pop", 0.4],
  [SCENES.cta[0], "pop", 0.45], [SCENES.cta[0] + 2.0, "ding", 0.5],
];

export const Video12: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: BT_BG }}>
      <Scene k="hook"><Hook /></Scene>
      <Scene k="tacto"><SceneIn type="zoom"><Tacto /></SceneIn></Scene>
      <Scene k="nariz"><SceneIn type="left"><Nariz /></SceneIn></Scene>
      <Scene k="costumbre"><SceneIn type="up"><Costumbre /></SceneIn></Scene>
      <Scene k="definitivo"><SceneIn type="zoom"><Definitivo /></SceneIn></Scene>
      <Scene k="cierre"><SceneIn type="left"><Cierre /></SceneIn></Scene>
      <Scene k="cta"><SceneIn type="zoom"><CTA /></SceneIn></Scene>

      <Captions words={words} keywords={KEYWORDS} top={300} />

      <Audio src={staticFile("v12/voz.mp3")} />
      <Audio src={staticFile("v12/musica.mp3")} volume={(f) => interpolate(f / fps, [0, 0.8, VOICE_END - 0.2, VOICE_END + 0.4, END - 0.4, END], [0, 0.1, 0.1, 0.18, 0.18, 0], clamp)} />
      {SFX().map(([t0, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(t0 * fps))} durationInFrames={Math.round(2.2 * fps)} name={`sfx-${name}`}>
          <Audio src={staticFile(`v12/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
const BT_BG = "#DCEFF7";
