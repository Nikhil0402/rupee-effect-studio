// H · Sketchnote: a long sheet of paper inside the Ink frame. Marker doodles and handwriting draw
// themselves as the camera pans along, building the ₹ maths like notes on a whiteboard.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, camAt, Grain, Vignette, Soundtrack, CamKey, Cue } from "./shared";
import { B, C, HAND, Actor, baseCues, EndSlate, Draw, meter796 } from "./lib";
import { NIKHIL } from "./characters/Person";

const CW = 1780, CH = 960; // the paper card inside the frame
const BLUE = "#1F4FA8";

// handwriting that writes itself left to right
const Hand: React.FC<{ t: number; at: number; x: number; y: number; size?: number; color?: string; children: React.ReactNode; dur?: number; r?: number; bold?: boolean }> = ({ t, at, x, y, size = 60, color = C.ink, children, dur = 0.6, r = 0, bold = true }) => {
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: HAND, fontWeight: bold ? 700 : 400, fontSize: size, color, lineHeight: 1.05, whiteSpace: "nowrap", transform: `rotate(${r}deg)`, clipPath: `inset(-20% ${(1 - p(t, at, dur, (k: number) => k)) * 100}% -20% -5%)` }}>{children}</div>
  );
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={6000} height={CH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>
);
// a wobbly marker box
const box = (x: number, y: number, w: number, h: number) => `M ${x + 4} ${y + 2} L ${x + w - 3} ${y - 3} L ${x + w + 2} ${y + h - 2} L ${x - 2} ${y + h + 3} Z`;
const arrow = (x1: number, y1: number, x2: number, y2: number, bend = 40) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - bend;
  const a = Math.atan2(y2 - my, x2 - mx);
  const h = (d: number) => `M ${x2} ${y2} L ${x2 - 26 * Math.cos(a + d)} ${y2 - 26 * Math.sin(a + d)}`;
  return [`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`, h(0.5), h(-0.5)];
};
const Arrow: React.FC<{ t: number; at: number; c: [number, number, number, number, number?]; color?: string }> = ({ t, at, c, color = C.ink }) => {
  const [m, h1, h2] = arrow(c[0], c[1], c[2], c[3], c[4] ?? 40);
  return <><Draw t={t} at={at} dur={0.35} d={m} w={6} stroke={color} /><Draw t={t} at={at + 0.3} dur={0.1} d={h1} w={6} stroke={color} /><Draw t={t} at={at + 0.3} dur={0.1} d={h2} w={6} stroke={color} /></>;
};
const Lock: React.FC<{ t: number; at: number; x: number; y: number; s?: number }> = ({ t, at, x, y, s = 1 }) => (
  <>
    <Draw t={t} at={at} dur={0.3} w={6} d={`M ${x + 20 * s} ${y + 40 * s} L ${x + 20 * s} ${y + 20 * s} Q ${x + 45 * s} ${y - 15 * s} ${x + 70 * s} ${y + 20 * s} L ${x + 70 * s} ${y + 40 * s}`} />
    <Draw t={t} at={at + 0.2} dur={0.3} w={6} d={box(x, y + 40 * s, 90 * s, 70 * s)} fill={t > at + 0.5 ? C.highlighter : "none"} />
  </>
);

const keys: CamKey[] = [
  { t: 0, x: 860, y: CH / 2, z: 1.1 },
  { t: B.six + 0.2, x: 980, y: CH / 2, z: 0.95, dur: 0.8 },
  { t: B.why + 0.4, x: 2250, y: CH / 2, z: 1.05, dur: 1.0 },
  { t: B.rupees + 0.1, x: 2380, y: 520, z: 1.45, dur: 0.4 },
  { t: B.end + 0.6, x: 2520, y: CH / 2, z: 0.85, dur: 0.9 },
  { t: B.three + 0.1, x: 3260, y: CH / 2, z: 1.0, dur: 0.9 },
  { t: B.story + 0.6, x: 4300, y: CH / 2, z: 1.0, dur: 1.0 },
  { t: B.store + 0.3, x: 5050, y: CH / 2, z: 1.0, dur: 0.9 },
  { t: B.addup + 0.2, x: 5650, y: CH / 2, z: 1.0, dur: 0.8 },
  { t: B.catchQ + 0.3, x: 3300, y: CH / 2, z: 0.3, dur: 1.0 },
];

export const Sketchnote: React.FC = () => {
  const t = useT();
  const cam = camAt(t, keys);
  return (
    <AbsoluteFill style={{ background: "#111114" }}>
      <div style={{ position: "absolute", left: 70, top: 60, width: CW, height: CH, background: C.paper, borderRadius: 18, overflow: "hidden", boxShadow: "0 40px 100px rgba(0,0,0,.6)" }}>
        {/* faint dot grid */}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(#D9D3C3 2px, transparent 2.5px) 0 0/40px 40px", opacity: 0.7 }} />
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${CW / 2}px, ${CH / 2}px) scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)` }}>
          {/* ---- panel 1: the ad and the six EMIs ---- */}
          <Svg>
            <Draw t={t} at={0.1} dur={0.6} w={7} d="M 140 120 Q 120 330 300 330 L 330 400 L 380 330 Q 760 340 740 140 Q 740 70 440 80 Q 150 80 140 120 Z" />
            <Draw t={t} at={B.checked} dur={0.4} w={8} stroke={BLUE} d="M 520 420 L 560 470 L 660 360" />
            {B.emiAt.map((a, i) => <Draw key={i} t={t} at={a - 0.05} dur={0.3} w={6} d={box(140 + i * 255, 560, 200, 120)} />)}
            <Draw t={t} at={B.price - 0.1} dur={0.4} w={8} d="M 140 740 L 1650 730" />
          </Svg>
          <Hand t={t} at={B.zero - 0.1} x={200} y={130} size={96} dur={0.5}>ZERO</Hand>
          <Hand t={t} at={B.interest} x={200} y={225} size={70}>interest<span style={{ color: C.red }}>*</span></Hand>
          <Hand t={t} at={B.checked} x={680} y={380} size={56} color={BLUE}>you checked</Hand>
          <Hand t={t} at={B.six - 0.1} x={1000} y={170} size={64}>6 EMIs</Hand>
          {B.emiAt.map((a, i) => <Hand key={i} t={t} at={a} x={160 + i * 255} y={588} size={46} dur={0.25}>₹16,667</Hand>)}
          <Hand t={t} at={B.price} x={420} y={770} size={84}>= ₹1,00,000 <span style={{ color: C.green }}>= price ✓</span></Hand>
          <Hand t={t} at={B.zero2} x={1180} y={300} size={120} color={C.green} r={-6}>₹0 extra!</Hand>

          {/* ---- panel 2: the statement, the question, three costs ---- */}
          <Svg>
            <Draw t={t} at={B.why} dur={0.6} w={7} d={box(1880, 150, 760, 520)} />
            <Draw t={t} at={B.statement} dur={0.4} w={5} d="M 1920 300 L 2600 300 M 1920 400 L 2600 400" />
            <Draw t={t} at={B.rupees} dur={0.5} w={8} stroke={C.red} d="M 2240 440 C 2470 420 2480 545 2310 550 C 2170 555 2160 460 2270 436" />
            <Draw t={t} at={B.never} dur={0.5} w={6} stroke={C.red} d="M 1950 760 q 40 -20 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0" />
            <Draw t={t} at={B.where} dur={0.6} w={10} d="M 2780 260 Q 2790 140 2900 150 Q 3010 170 2980 260 Q 2950 330 2890 350 L 2890 430 M 2890 490 L 2890 500" />
            <Arrow t={t} at={B.three - 0.3} c={[2980, 560, 3060, 640, 60]} />
            <Lock t={t} at={B.costAt[0]} x={3100} y={300} />
            <Lock t={t} at={B.costAt[1]} x={3300} y={300} s={1.2} />
            <Lock t={t} at={B.costAt[2]} x={3530} y={300} s={1.45} />
            <Arrow t={t} at={B.easiest} c={[3090, 560, 3700, 560, 30]} color={C.red} />
            <Draw t={t} at={B.question} dur={0.6} w={7} d="M 3300 760 Q 3260 690 3330 660 Q 3400 640 3420 700 Q 3430 740 3390 770 L 3390 800 L 3330 800 L 3330 770 Z M 3335 830 L 3385 830" fill={t > B.question + 0.6 ? C.highlighter : "none"} />
          </Svg>
          <Hand t={t} at={B.statement - 0.2} x={1920} y={180} size={56}>CARD STATEMENT</Hand>
          <Hand t={t} at={B.statement + 0.3} x={1930} y={325} size={46} bold={false}>EMI 1/6 ........ ₹16,667</Hand>
          <Hand t={t} at={B.seven} x={1930} y={440} size={60} color={C.red} dur={0.3}>??? ...... +₹{Math.round(meter796(t))}</Hand>
          <Hand t={t} at={B.never} x={1940} y={680} size={54} color={C.red}>never agreed to!</Hand>
          <Hand t={t} at={B.three} x={3110} y={170} size={60}>3 hidden costs</Hand>
          <Hand t={t} at={B.easiest} x={3070} y={590} size={42}>easiest</Hand>
          <Hand t={t} at={B.hardest} x={3600} y={590} size={42}>hardest</Hand>
          <Hand t={t} at={B.question + 0.3} x={3450} y={690} size={52} color={C.green}>1 question<br />at the counter</Hand>

          {/* ---- panel 3: the story ---- */}
          <Svg>
            <Draw t={t} at={B.app} dur={0.6} w={8} d="M 3960 130 Q 3960 100 3990 100 L 4250 100 Q 4280 100 4280 130 L 4280 690 Q 4280 720 4250 720 L 3990 720 Q 3960 720 3960 690 Z M 4080 125 L 4160 125" />
            <Draw t={t} at={B.tag} dur={0.4} w={6} d={box(3990, 500, 260, 70)} fill={t > B.tag + 1.5 ? C.green : "none"} />
            <Arrow t={t} at={B.sixm} c={[4300, 540, 4440, 470, 40]} />
            <Draw t={t} at={B.store} dur={0.6} w={7} d="M 4700 140 Q 4690 380 4900 380 L 4880 450 L 4980 380 Q 5420 390 5410 160 Q 5410 100 5050 100 Q 4710 100 4700 140 Z" />
            <Draw t={t} at={B.bigzero + 1.0} dur={0.5} w={9} stroke={C.red} d="M 4860 560 C 5080 520 5090 880 4880 880 C 4700 880 4700 560 4900 550" />
          </Svg>
          <Hand t={t} at={B.story} x={3960} y={20} size={50} color={BLUE}>the story everyone believes →</Hand>
          <Hand t={t} at={B.lakh} x={3990} y={350} size={64}>₹1 lakh</Hand>
          <Hand t={t} at={B.tag + 1.5} x={4002} y={510} size={40}>No Cost EMI</Hand>
          <Hand t={t} at={B.sixm} x={4440} y={400} size={56}>6 months</Hand>
          <Hand t={t} at={B.feels} x={4380} y={620} size={56} color={C.green} r={-4}>feels true...</Hand>
          <Hand t={t} at={B.sir} x={4760} y={170} size={54} dur={1.4}>"Sir, same price,<br />just in instalments."</Hand>
          <Hand t={t} at={B.bigzero + 0.6} x={4800} y={530} size={300} dur={0.3}>0</Hand>
          <Hand t={t} at={B.bigzero + 1.2} x={5040} y={700} size={56}>interest</Hand>
          {/* the sum */}
          {B.emiAt.map((a, i) => <Hand key={i} t={t} at={B.addup + 0.4 + (a - 3.36) * 0.8} x={5520} y={110 + i * 70} size={50} dur={0.2}>+ ₹16,667</Hand>)}
          <Svg><Draw t={t} at={52.5} dur={0.3} w={7} d="M 5500 540 L 5860 535" /></Svg>
          <Hand t={t} at={52.7} x={5500} y={560} size={76}>≈ ₹1 lakh</Hand>
        </div>
        {/* the closing question, over the whole map */}
        {t > B.catchQ && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", transform: `scale(${popIn(t, B.catchQ + 0.6, 0.4)})` }}>
            <span style={{ fontFamily: HAND, fontWeight: 700, fontSize: 170, color: C.ink, background: C.highlighter, padding: "0 40px", borderRadius: 20 }}>Where's the catch?</span>
          </div>
        )}
      </div>
      {/* Nikhil peeks in at the corner with his marker */}
      <div style={{ position: "absolute", left: 1530, top: 640, transform: `translateY(${(1 - p(t, 0.3, 0.5)) * 500}px)` }}>
        <Actor t={t} look={NIKHIL} width={380} keys={[[0, "explain"], [B.rupees, "shocked"], [B.end, "explain"], [B.question, "thumbsUp"], [B.story, "explain"], [B.addup, "confused"], [B.catchQ, "shocked"]]} talk />
      </div>
      <Grain opacity={0.08} />
      <Vignette strength={0.3} />
      <Soundtrack cues={baseCues([...[0.1, B.why, B.where, B.app, B.store, B.bigzero + 1.0].map((a): Cue => [a, "scribble", 0.45]), ...[B.zero, B.interest, B.price, B.statement, B.three, B.lakh, B.sir, 52.7].map((a): Cue => [a, "marker", 0.35])])} />
      <EndSlate t={t} id="H" name="Sketchnote" line="Hand-drawn notes on paper that build the ₹ maths as you watch." />
    </AbsoluteFill>
  );
};
