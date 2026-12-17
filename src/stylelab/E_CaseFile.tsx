// E · Case file: a kraft corkboard the camera roams. Clippings, receipts and sticky notes get pinned and
// tied with red string while a big Nikhil reacts in the foreground.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, camAt, World, Grain, Vignette, Soundtrack, shake, CamKey } from "./shared";
import { B, C, F, HAND, Actor, Win, baseCues, EndSlate, Row, Draw } from "./lib";
import { NIKHIL, RAHUL } from "./characters/Person";

const CORK = `radial-gradient(#8A5A31 1.6px, transparent 2.2px) 0 0/26px 26px, radial-gradient(#D7A36B 1.4px, transparent 2px) 13px 9px/26px 26px, radial-gradient(ellipse at 30% 30%, #C48D58, #A87443 70%)`;

const Pin: React.FC<{ color?: string }> = ({ color = C.red }) => (
  <div style={{ position: "absolute", left: "50%", top: -14, marginLeft: -16, width: 32, height: 32, borderRadius: 16, background: `radial-gradient(circle at 35% 35%, #fff8 0 4px, ${color} 6px)`, boxShadow: "3px 6px 6px rgba(0,0,0,.4)", zIndex: 3 }} />
);

// a pinned item: drops onto the board at `at`
const Card: React.FC<{ t: number; at: number; x: number; y: number; w: number; r?: number; bg?: string; children: React.ReactNode; pad?: number; tape?: boolean }> = ({ t, at, x, y, w, r = 0, bg = C.paper, children, pad = 30, tape }) => {
  if (t < at) return null;
  const k = p(t, at, 0.35);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, transform: `rotate(${r}deg) scale(${1.25 - 0.25 * k})`, opacity: Math.min(1, (t - at) * 6), transformOrigin: "50% 0" }}>
      <div style={{ background: bg, padding: pad, boxShadow: `${6 + 20 * (1 - k)}px ${10 + 40 * (1 - k)}px ${18 + 30 * (1 - k)}px rgba(40,20,5,.45)`, position: "relative" }}>
        {tape ? <div style={{ position: "absolute", left: "50%", top: -22, marginLeft: -70, width: 140, height: 44, background: "rgba(245,235,200,.75)", transform: "rotate(-4deg)" }} /> : <Pin />}
        {children}
      </div>
    </div>
  );
};
const Sticky: React.FC<{ t: number; at: number; x: number; y: number; r?: number; color?: string; children: React.ReactNode; size?: number }> = ({ t, at, x, y, r = -3, color = C.highlighter, children, size = 64 }) => (
  <Card t={t} at={at} x={x} y={y} w={360} r={r} bg={color} pad={34}>
    <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: size, lineHeight: 1.05, color: C.ink, minHeight: 230 }}>{children}</div>
  </Card>
);

// red string between pins, sagging, unspooling from at
const STRINGS: [number, [number, number], [number, number]][] = [
  [9.0, [650, 420], [1300, 460]], [10.0, [1300, 460], [2000, 380]],
  [19.7, [2000, 380], [2750, 520]], [20.1, [2750, 520], [2750, 980]], [20.5, [2750, 980], [2750, 1440]], [25.6, [2750, 1440], [3150, 1760]],
  [31.2, [620, 1260], [1300, 1360]], [42.2, [1300, 1360], [2000, 1300]], [47.3, [2000, 1300], [2000, 1760]], [54.1, [2000, 1760], [2750, 520]], [54.3, [650, 420], [1650, 1880]], [54.5, [3150, 1760], [1650, 1880]],
];
const Strings: React.FC<{ t: number }> = ({ t }) => (
  <svg width={3600} height={2300} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
    {STRINGS.map(([at, a, b], i) => {
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 60;
      return (
        <g key={i}>
          <Draw t={t} at={at} dur={0.7} d={`M ${a[0]} ${a[1] + 8} Q ${mx} ${my + 8} ${b[0]} ${b[1] + 8}`} stroke="rgba(0,0,0,.25)" w={7} />
          <Draw t={t} at={at} dur={0.7} d={`M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`} stroke="#C3271D" w={6} />
        </g>
      );
    })}
  </svg>
);

const Marker: React.FC<{ t: number; at: number; w: number; h: number; x?: number; y?: number; color?: string }> = ({ t, at, w, h, x = 0, y = 0, color = C.red }) => (
  <svg width={w + 40} height={h + 40} style={{ position: "absolute", left: x - 20, top: y - 20, overflow: "visible" }}>
    <Draw t={t} at={at} dur={0.5} w={7} stroke={color} d={`M ${w * 0.55} 22 C ${w + 30} 10 ${w + 40} ${h + 30} ${w * 0.5} ${h + 26} C 0 ${h + 22} 0 20 ${w * 0.62} 14`} />
  </svg>
);

const keys: CamKey[] = [
  { t: 0, x: 650, y: 560, z: 1.55 },
  { t: B.six, x: 1300, y: 640, z: 1.45, dur: 0.7 },
  { t: B.why + 0.3, x: 2000, y: 560, z: 1.5, dur: 0.8 },
  { t: B.rupees + 0.1, x: 2000, y: 660, z: 2.1, dur: 0.4 },
  { t: B.end + 0.4, x: 1700, y: 900, z: 0.62, dur: 1.0 },
  { t: B.three + 0.1, x: 2750, y: 980, z: 0.95, r: -2, dur: 0.8 },
  { t: B.question + 0.4, x: 3100, y: 1800, z: 1.35, dur: 0.8 },
  { t: B.story + 0.5, x: 650, y: 1400, z: 1.35, r: 2, dur: 0.9 },
  { t: B.lakh, x: 1300, y: 1550, z: 1.2, dur: 0.8 },
  { t: B.nce, x: 1300, y: 1780, z: 1.8, dur: 0.6 },
  { t: B.store + 0.3, x: 2000, y: 1430, z: 1.45, r: -1, dur: 0.8 },
  { t: B.bigzero + 0.2, x: 2000, y: 1880, z: 1.4, dur: 0.6 },
  { t: B.addup + 0.2, x: 1300, y: 640, z: 1.3, dur: 0.8 },
  { t: B.catchQ + 0.3, x: 1900, y: 1260, z: 0.55, dur: 1.0 },
];

export const CaseFile: React.FC = () => {
  const t = useT();
  const cam = camAt(t, keys);
  const s = shake(t, B.rupees, 18);
  const s2 = shake(t, B.bigzero + 1.6, 12);
  return (
    <AbsoluteFill style={{ background: "#2A1A0E" }}>
      <World cam={{ ...cam, x: cam.x + (s.x + s2.x) / cam.z, y: cam.y + (s.y + s2.y) / cam.z }}>
        {/* the board and its wooden frame */}
        <div style={{ position: "absolute", left: -200, top: -200, width: 4000, height: 2700, background: "#5A3A22" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 3600, height: 2300, background: CORK, boxShadow: "inset 0 0 120px rgba(40,20,5,.55)" }} />
        <div style={{ position: "absolute", left: 80, top: 60, fontFamily: F.mono, fontWeight: 700, fontSize: 54, color: "#3B2412", opacity: 0.55, letterSpacing: 6 }}>CASE FILE 01 · THE ₹796</div>

        {/* 1 · the ad clipping */}
        <Card t={t} at={0.05} x={650} y={420} w={760} r={-4} bg="#FBF6E6">
          <div style={{ fontFamily: F.mono, fontSize: 26, color: "#6E6658", letterSpacing: 4 }}>FESTIVE SALE · ADVERTISEMENT</div>
          <div style={{ fontFamily: F.headline, fontSize: 118, lineHeight: 0.95, color: C.ink, marginTop: 12 }}>ZERO<br />INTEREST<span style={{ color: C.red }}>*</span></div>
          <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 40, color: C.ink, marginTop: 14 }}>6 easy EMIs. Pay nothing extra.</div>
          <Marker t={t} at={B.checked} w={330} h={110} x={20} y={128} color={C.red} />
          <div style={{ position: "absolute", right: -30, bottom: -40, fontFamily: HAND, fontWeight: 700, fontSize: 60, color: "#1D5FBF", transform: `rotate(-8deg) scale(${popIn(t, B.checked, 0.3)})` }}>checked ✓</div>
        </Card>

        {/* 2 · the six EMIs */}
        <Card t={t} at={B.six - 0.1} x={1300} y={460} w={560} r={3}>
          <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 30, textAlign: "center", marginBottom: 14 }}>EMI SCHEDULE</div>
          {B.emiAt.map((a, i) => (
            <div key={i} style={{ opacity: p(t, a, 0.15), transform: `translateX(${(1 - p(t, a, 0.2)) * -30}px)` }}>
              <Row l={`EMI ${i + 1}/6`} r="₹16,667" size={30} />
            </div>
          ))}
          <div style={{ borderTop: `4px solid ${C.ink}`, marginTop: 12, paddingTop: 10, opacity: p(t, B.price, 0.2) }}><Row l="TOTAL" r="₹1,00,000" bold size={34} /></div>
          <div style={{ position: "absolute", right: 24, bottom: -50, fontFamily: HAND, fontWeight: 700, fontSize: 70, color: C.ink, background: C.green, padding: "0 22px", borderRadius: 10, transform: `rotate(6deg) scale(${popIn(t, B.zero2, 0.35)})` }}>= price ✓</div>
        </Card>

        {/* 3 · the card statement */}
        <Card t={t} at={B.statement - 0.2} x={2000} y={380} w={620} r={-2}>
          <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 30, marginBottom: 14 }}>CARD STATEMENT</div>
          <Row l="EMI 1/6" r="₹16,667" size={28} />
          <Row l="Interest" r="₹0" size={28} />
          <div style={{ position: "relative", marginTop: 8 }}>
            <div style={{ position: "absolute", left: -10, right: -10, top: 2, bottom: 0, background: C.highlighter, transformOrigin: "left", transform: `scaleX(${p(t, B.seven, 0.6)}) skewX(-8deg)` }} />
            <div style={{ position: "relative" }}><Row l="??????" r={`+₹${Math.round(Math.min(796, Math.max(0, ((t - B.seven) / (B.rupees - B.seven)) * 796)))}`} bold size={32} color={C.red} /></div>
          </div>
          <Marker t={t} at={B.rupees} w={190} h={60} x={440} y={150} />
          <div style={{ position: "absolute", left: 120, top: 250, fontFamily: F.headline, fontSize: 60, color: C.red, border: `6px solid ${C.red}`, padding: "4px 20px", transform: `rotate(-12deg) scale(${popIn(t, B.never, 0.3)})`, opacity: t > B.never ? 0.9 : 0, whiteSpace: "nowrap" }}>NEVER AGREED</div>
        </Card>

        {/* 4 · three costs, easiest to hardest */}
        <Sticky t={t} at={B.costAt[0]} x={2750} y={520} r={-4}>#1<br /><span style={{ fontSize: 46 }}>easiest to spot</span></Sticky>
        <Sticky t={t} at={B.costAt[1]} x={2750} y={980} r={3} color="#FFC94D">#2<br /><span style={{ fontSize: 46 }}>harder</span></Sticky>
        <Sticky t={t} at={B.costAt[2]} x={2750} y={1440} r={-2} color="#FFA94D">#3<br /><span style={{ fontSize: 46 }}>hardest</span></Sticky>
        {/* the one question */}
        <Card t={t} at={B.question} x={3150} y={1760} w={600} r={4} bg="#FFFFFF" tape>
          <div style={{ borderTop: "3px solid #E25A5A", position: "absolute", left: 0, right: 0, top: 70 }} />
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 52, color: C.ink, lineHeight: 1.15, paddingTop: 10 }}>The ONE question<br />to ask at the counter</div>
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 130, color: C.green, textAlign: "center", lineHeight: 1, transform: `scale(${popIn(t, B.counter, 0.35)})` }}>?</div>
        </Card>

        {/* 5 · the story: subject polaroid */}
        <Card t={t} at={B.story + 0.3} x={620} y={1260} w={470} r={-5} bg="#FFFFFF" pad={24}>
          <div style={{ height: 470, background: "linear-gradient(180deg,#9EC9E8,#D9EAF5)", overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", left: 30, top: 30 }}>
              <Actor t={t} look={RAHUL} keys={[[0, "neutral"], [B.app, "thumbsUp"], [B.addup, "confused"]]} width={360} />
            </div>
          </div>
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 46, color: C.ink, marginTop: 14 }}>SUBJECT: Rahul, 27</div>
        </Card>
        {/* the app screenshot, printed */}
        <Card t={t} at={B.app + 0.1} x={1300} y={1360} w={520} r={2} bg="#FFFFFF">
          <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 30, color: "#666" }}>Shopping app</div>
          <div style={{ height: 230, background: "#EEE9DD", borderRadius: 18, margin: "16px 0", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 100, height: 180, borderRadius: 18, background: "#1B1B20" }} />
          </div>
          <div style={{ fontFamily: F.headline, fontSize: 64, color: C.ink, opacity: p(t, B.lakh, 0.3) }}>₹1,00,000</div>
          <div style={{ display: "inline-block", marginTop: 12, fontFamily: F.body, fontWeight: 800, fontSize: 36, color: C.ink, background: C.green, padding: "6px 18px", borderRadius: 8, transform: `scale(${popIn(t, B.tag + 1.5, 0.35)})` }}>No Cost EMI · 6 months</div>
          <Marker t={t} at={B.nce + 0.3} w={400} h={60} x={20} y={392} color={C.red} />
        </Card>
        {/* the salesperson's line */}
        <Card t={t} at={B.store + 0.2} x={2000} y={1300} w={560} r={-3} bg="#FBF6E6">
          <div style={{ fontFamily: F.mono, fontSize: 24, color: "#6E6658", letterSpacing: 3 }}>AT THE STORE</div>
          <div style={{ fontFamily: F.headline, fontSize: 54, lineHeight: 1.1, color: C.ink, marginTop: 10 }}>“Sir, same price, just in instalments.”</div>
        </Card>
        {/* the big zero, torn headline */}
        <Card t={t} at={B.bigzero + 0.9} x={2000} y={1760} w={520} r={4} bg={C.ink} pad={20}>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ fontFamily: F.headline, fontSize: 210, color: C.highlighter, lineHeight: 1 }}>0</div>
            <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 40, color: C.paper }}>% INTEREST<br /><span style={{ color: C.paperDim, fontSize: 30 }}>says the app</span></div>
          </div>
        </Card>
        {/* the catch */}
        <Sticky t={t} at={B.catchQ + 0.2} x={1650} y={1880} r={-6} color={C.red} size={80}>
          <span style={{ color: C.paper }}>Where's the catch?</span>
        </Sticky>
        <Strings t={t} />
      </World>

      {/* tally overlay while the six payments add up */}
      <Win t={t} a={B.addup} b={B.catchQ}>
        <div style={{ position: "absolute", left: 120, bottom: 110, fontFamily: HAND, fontWeight: 700, fontSize: 88, color: C.paper, textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
          {"|||||| ".slice(0, Math.max(0, Math.min(6, Math.floor((t - B.addup - 0.3) / 0.4) + 1)))} <span style={{ opacity: p(t, 52.9, 0.3) }}>≈ ₹1 lakh</span>
        </div>
      </Win>

      {/* Nikhil, big in the foreground, reacting */}
      <div style={{ position: "absolute", left: 1330, top: 330, transform: `translateY(${(1 - p(t, 0.2, 0.5)) * 700}px)` }}>
        <Actor t={t} look={NIKHIL} width={620}
          keys={[[0, "explain"], [B.checked, "thumbsUp"], [B.why, "confused"], [B.rupees, "shocked"], [B.end, "explain"], [B.question, "thumbsUp"], [B.story, "explain"], [B.store, "neutral"], [B.bigzero, "confused"], [B.addup, "explain"], [B.catchQ, "shocked"]]}
          talk={[[14.67, 28.45], [28.7, 31.0]]} />
      </div>
      <Grain opacity={0.14} />
      <Vignette strength={0.45} />
      <Soundtrack cues={baseCues([[0.05, "paper", 0.5], [B.six - 0.1, "paper", 0.5], [B.statement - 0.2, "paper", 0.5], [B.story + 0.3, "paper", 0.5], [B.app + 0.1, "paper", 0.5], [B.store + 0.2, "paper", 0.5], [B.bigzero + 0.9, "paper", 0.5], [B.rupees, "marker", 0.4], [B.nce + 0.3, "marker", 0.4], [B.catchQ + 0.2, "paper", 0.6]])} />
      <EndSlate t={t} id="E" name="Case file" line="A corkboard investigation: clippings, red string, Nikhil reacting." />
    </AbsoluteFill>
  );
};
