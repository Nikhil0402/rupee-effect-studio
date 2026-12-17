// L · Money Factory: the lender as a cut-away assembly line. The ad machine, the EMI splitter, a pipe
// that quietly siphons ₹796 into a hidden tank behind three locked valves, and the stamp that prints "No Cost EMI".
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, camAt, World, Grain, Vignette, Soundtrack, shake, CamKey, Cue } from "./shared";
import { B, C, F, HAND, Actor, baseCues, EndSlate, meter796 } from "./lib";
import { NIKHIL } from "./characters/Person";

const STEEL = "#2A2E38", STEEL2 = "#3A404D", EDGE = "#596173";

const gearPath = (r: number, teeth: number) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a1 = (i / (teeth * 2)) * Math.PI * 2, a2 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.82 : r;
    pts.push(`${Math.cos(a1) * rr},${Math.sin(a1) * rr}`, `${Math.cos(a2) * rr},${Math.sin(a2) * rr}`);
  }
  return `M ${pts.join(" L ")} Z`;
};
const Gear: React.FC<{ x: number; y: number; r: number; t: number; speed?: number; color?: string }> = ({ x, y, r, t, speed = 30, color = EDGE }) => (
  <svg width={r * 2} height={r * 2} style={{ position: "absolute", left: x - r, top: y - r }}>
    <g transform={`translate(${r} ${r}) rotate(${t * speed})`}>
      <path d={gearPath(r, Math.max(8, Math.round(r / 9)))} fill={color} />
      <circle r={r * 0.3} fill={STEEL} />
    </g>
  </svg>
);
const Machine: React.FC<{ x: number; y: number; w: number; h: number; label: string; t: number; lit?: boolean; children?: React.ReactNode; color?: string }> = ({ x, y, w, h, label, t, lit, children, color = C.highlighter }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: `linear-gradient(180deg, ${STEEL2}, ${STEEL})`, border: `6px solid ${EDGE}`, borderRadius: 20, boxShadow: "0 30px 60px rgba(0,0,0,.5)" }}>
    <div style={{ position: "absolute", left: 20, top: -36, fontFamily: F.mono, fontWeight: 700, fontSize: 28, color: lit ? color : C.paperDim, letterSpacing: 3 }}>{label}</div>
    {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", right: 20 + i * 34, top: 16, width: 20, height: 20, borderRadius: 10, background: lit && Math.floor(t * 4 + i) % 3 === 0 ? color : "#555" }} />)}
    {children}
  </div>
);
const Belt: React.FC<{ x: number; y: number; w: number; t: number }> = ({ x, y, w, t }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 46, borderRadius: 23, background: `repeating-linear-gradient(90deg, #1A1C22 0 40px, #2C2F38 40px 80px)`, backgroundPosition: `${(t * 160) % 80}px 0`, border: `5px solid ${EDGE}` }} />
);
const Block: React.FC<{ children: React.ReactNode; color?: string; w?: number; size?: number }> = ({ children, color = C.paper, w = 170, size = 32 }) => (
  <div style={{ width: w, height: 90, background: color, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.headline, fontSize: size, color: C.ink, boxShadow: "0 10px 20px rgba(0,0,0,.4)" }}>{children}</div>
);
const Valve: React.FC<{ x: number; y: number; t: number; at: number; n: string; lab: string }> = ({ x, y, t, at, n, lab }) => (
  <div style={{ position: "absolute", left: x - 70, top: y - 70, width: 140, opacity: t >= at ? 1 : 0, transform: `scale(${popIn(t, at, 0.35)})` }}>
    <svg width={140} height={140}><g transform={`translate(70 70) rotate(${t * 20})`}><circle r={58} fill="none" stroke={C.highlighter} strokeWidth={12} />{[0, 60, 120].map((a) => <rect key={a} x={-6} y={-58} width={12} height={116} fill={C.highlighter} transform={`rotate(${a})`} />)}<circle r={18} fill={STEEL} stroke={C.highlighter} strokeWidth={6} /></g></svg>
    <div style={{ textAlign: "center", fontFamily: F.headline, fontSize: 40, color: C.highlighter }}>🔒{n}</div>
    <div style={{ textAlign: "center", fontFamily: F.mono, fontSize: 24, color: C.paperDim, whiteSpace: "nowrap" }}>{lab}</div>
  </div>
);

const keys: CamKey[] = [
  { t: 0, x: 700, y: 540, z: 1.15 },
  { t: B.six, x: 1500, y: 560, z: 1.1, dur: 0.8 },
  { t: B.why + 0.4, x: 1750, y: 1000, z: 1.0, dur: 0.9 },
  { t: B.rupees, x: 2050, y: 1100, z: 1.5, dur: 0.4 },
  { t: B.end + 0.6, x: 1700, y: 850, z: 0.62, dur: 1.0 },
  { t: B.three + 0.1, x: 1500, y: 1120, z: 1.15, dur: 0.8 },
  { t: B.question + 0.2, x: 750, y: 1150, z: 1.25, dur: 0.8 },
  { t: B.story + 0.6, x: 3050, y: 540, z: 1.0, dur: 1.2 },
  { t: B.tag + 0.5, x: 3500, y: 560, z: 1.2, dur: 0.8 },
  { t: B.store + 0.3, x: 4150, y: 540, z: 1.1, dur: 0.8 },
  { t: B.addup + 0.2, x: 4650, y: 620, z: 1.15, dur: 0.8 },
  { t: B.catchQ + 0.4, x: 2700, y: 850, z: 0.4, dur: 1.0 },
];

export const MoneyFactory: React.FC = () => {
  const t = useT();
  const cam = camAt(t, keys);
  const s = shake(t, B.rupees, 18);
  const fill = meter796(t) / 796;
  // the EMI splitter: one block goes in, six come out
  const split = B.emiAt.map((a) => p(t, a, 0.4));
  return (
    <AbsoluteFill style={{ background: "#0E1016" }}>
      <World cam={{ ...cam, x: cam.x + s.x / cam.z, y: cam.y + s.y / cam.z }}>
        {/* the factory hall: blueprint grid, floor and back room */}
        <div style={{ position: "absolute", left: -600, top: -400, width: 6400, height: 2300, background: "#12151D", backgroundImage: "linear-gradient(rgba(120,140,180,.07) 2px, transparent 2px), linear-gradient(90deg, rgba(120,140,180,.07) 2px, transparent 2px)", backgroundSize: "80px 80px" }} />
        <div style={{ position: "absolute", left: -600, top: 760, width: 6400, height: 20, background: EDGE }} />
        <div style={{ position: "absolute", left: 300, top: 780, width: 2500, height: 620, background: "rgba(255,90,78,.04)", border: `4px dashed rgba(255,90,78,${0.25 + 0.5 * p(t, B.why, 0.5)})` }}>
          <div style={{ position: "absolute", left: 24, top: 16, fontFamily: F.mono, fontWeight: 700, fontSize: 30, color: C.red, letterSpacing: 4, opacity: 0.8 }}>BACK ROOM · STAFF ONLY</div>
        </div>
        <Gear x={250} y={260} r={120} t={t} /><Gear x={420} y={170} r={70} t={t} speed={-52} />
        <Gear x={2350} y={200} r={150} t={t} speed={-20} /><Gear x={2560} y={330} r={80} t={t} speed={38} />
        <Gear x={5100} y={250} r={130} t={t} /><Gear x={1200} y={1300} r={110} t={t} speed={-26} color="#4A3A40" />

        {/* 1 · the ad machine */}
        <Machine x={330} y={330} w={620} h={340} label="AD MACHINE" t={t} lit={t < B.six + 1}>
          <div style={{ position: "absolute", left: 40, top: 60, right: 40, height: 220, background: "#000", borderRadius: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F.headline, color: C.highlighter }}>
            <div style={{ fontSize: 88, transform: `scale(${popIn(t, B.zero - 0.1, 0.35)})` }}>ZERO</div>
            <div style={{ fontSize: 56, color: C.paper, opacity: p(t, B.interest, 0.3) }}>INTEREST<span style={{ color: C.highlighter }}>*</span></div>
          </div>
        </Machine>
        <Belt x={950} y={600} w={1400} t={t} />
        {/* 2 · the EMI splitter */}
        <div style={{ position: "absolute", left: 1000, top: 500, transform: `translateX(${p(t, B.six - 0.3, 0.6) * 260}px)`, opacity: 1 - p(t, B.emiAt[0], 0.2) }}><Block w={240}>₹1,00,000</Block></div>
        <Machine x={1300} y={300} w={420} h={300} label="EMI SPLITTER" t={t} lit={t >= B.six && t < B.why}>
          <Gear x={210} y={150} r={90} t={t} speed={t >= B.six && t < B.why ? 140 : 0} color={EDGE} />
        </Machine>
        {B.emiAt.map((a, i) => (
          <div key={i} style={{ position: "absolute", left: 1730 + (i % 3) * 190, top: 380 + Math.floor(i / 3) * 110 - (1 - split[i]) * 60, opacity: split[i], transform: `scale(${0.6 + 0.4 * split[i]})` }}><Block size={26}>₹16,667</Block></div>
        ))}
        <div style={{ position: "absolute", left: 1730, top: 250, fontFamily: F.headline, fontSize: 50, color: C.paper, whiteSpace: "nowrap", opacity: p(t, B.price, 0.3) }}>= ₹1,00,000 <span style={{ color: C.green, opacity: p(t, B.zero2, 0.3) }}>✓ ₹0 extra</span></div>

        {/* 3 · the pipe to the hidden tank */}
        <svg width={3000} height={1500} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d="M 2150 640 L 2150 900 L 1900 900 L 1900 1150 L 700 1150 L 700 1000" fill="none" stroke={EDGE} strokeWidth={46} strokeLinejoin="round" />
          <path d="M 2150 640 L 2150 900 L 1900 900 L 1900 1150 L 700 1150 L 700 1000" fill="none" stroke={C.red} strokeWidth={18} strokeLinejoin="round" strokeDasharray="40 40" strokeDashoffset={-t * 120} opacity={p(t, B.statement, 0.4)} />
        </svg>
        <div style={{ position: "absolute", left: 2010, top: 860, fontFamily: F.mono, fontWeight: 700, fontSize: 30, color: C.paper, background: STEEL, padding: "6px 14px", borderRadius: 8, opacity: p(t, B.statement, 0.3) }}>YOUR CARD</div>
        {/* the ??? tank */}
        <div style={{ position: "absolute", left: 1950, top: 1000, width: 280, height: 330, border: `8px solid ${EDGE}`, borderRadius: "30px 30px 40px 40px", background: "#0B0C10", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${fill * 85}%`, background: `linear-gradient(180deg, ${C.red}, #B8362C)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", fontFamily: F.headline, fontSize: 60, color: C.paper }}>???</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, textAlign: "center", fontFamily: F.headline, fontSize: 64, color: C.paper }}>₹{Math.round(meter796(t))}</div>
        </div>
        <div style={{ position: "absolute", left: 1470, top: 990, fontFamily: HAND, fontWeight: 700, fontSize: 56, color: C.red, transform: `rotate(-4deg) scale(${popIn(t, B.never, 0.3)})`, whiteSpace: "nowrap" }}>never agreed!</div>
        {/* 3 locked valves on the pipe */}
        <Valve x={1600} y={1150} t={t} at={B.costAt[0]} n="1" lab="easiest" />
        <Valve x={1300} y={1150} t={t} at={B.costAt[1]} n="2" lab="harder" />
        <Valve x={1000} y={1150} t={t} at={B.costAt[2]} n="3" lab="hardest" />
        {/* the one question: a big green lever */}
        <div style={{ position: "absolute", left: 520, top: 1180, opacity: t >= B.question ? 1 : 0, transform: `scale(${popIn(t, B.question, 0.35)})` }}>
          <div style={{ width: 30, height: 160, background: EDGE, marginLeft: 85, transformOrigin: "bottom", transform: `rotate(${-30 + 60 * p(t, B.counter, 0.4)}deg)` }}><div style={{ width: 70, height: 70, borderRadius: 35, background: C.green, marginLeft: -20, marginTop: -40 }} /></div>
          <div style={{ width: 200, height: 50, background: STEEL2, borderRadius: 10 }} />
          <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 26, color: C.green, marginTop: 10, whiteSpace: "nowrap" }}>THE 1 QUESTION</div>
        </div>

        {/* 4 · the shop floor: the story */}
        <div style={{ position: "absolute", left: 2520, top: 110, width: 680, height: 160, background: "#000", border: `6px solid ${EDGE}`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.headline, fontSize: 56, color: C.paper, opacity: p(t, B.story, 0.4) }}>THE STORY EVERYONE BELIEVES</div>
        <Belt x={2700} y={600} w={2400} t={t} />
        <div style={{ position: "absolute", left: 2780 + p(t, B.lakh - 0.5, 4.5) * 560, top: 400 }}>
          <div style={{ width: 230, height: 200, background: "#C9A574", border: "5px solid #8A6A40", borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F.headline, color: C.ink }}>
            <div style={{ fontSize: 28 }}>PHONE</div><div style={{ fontSize: 40 }}>₹1,00,000</div>
            {t > B.nce && <div style={{ marginTop: 8, background: C.green, fontSize: 22, padding: "4px 10px", borderRadius: 6, transform: `scale(${popIn(t, B.nce, 0.25)})` }}>NO COST EMI</div>}
          </div>
        </div>
        {/* the stamping press */}
        <Machine x={3280} y={60} w={320} h={180} label="TAG PRESS" t={t} lit={t > B.tag && t < B.store} color={C.green} />
        <div style={{ position: "absolute", left: 3400, top: 240, width: 80, height: 40 + 120 * (t > B.nce - 0.3 && t < B.nce + 0.4 ? Math.sin(p(t, B.nce - 0.3, 0.7, (k: number) => k) * Math.PI) : 0), background: EDGE }} />
        <div style={{ position: "absolute", left: 3700, top: 300, fontFamily: F.mono, fontWeight: 700, fontSize: 44, color: C.paper, background: STEEL, padding: "10px 20px", borderRadius: 10, whiteSpace: "nowrap", opacity: p(t, B.sixm, 0.3) }}>TENURE: 6 MONTHS</div>
        {/* the salesperson's horn */}
        <div style={{ position: "absolute", left: 3900, top: 120, opacity: p(t, B.store, 0.3) }}>
          <svg width={160} height={140}><path d="M 10 50 L 60 50 L 140 10 L 140 130 L 60 90 L 10 90 Z" fill={C.highlighter} /></svg>
          {t > B.sir && <div style={{ position: "absolute", left: 170, top: 0, width: 560, fontFamily: F.headline, fontSize: 48, color: C.paper, lineHeight: 1.1, transform: `scale(${popIn(t, B.sir, 0.3)})`, transformOrigin: "left" }}>“Sir, same price, just in instalments.”</div>}
        </div>
        {/* the interest gauge */}
        <div style={{ position: "absolute", left: 4050, top: 420, width: 300, height: 300, borderRadius: 150, background: STEEL, border: `10px solid ${EDGE}`, opacity: p(t, B.bigzero, 0.3) }}>
          <div style={{ position: "absolute", left: 140, top: 40, width: 10, height: 120, background: C.red, transformOrigin: "50% 100%", transform: `rotate(${-90 + Math.sin(t * 9) * 3 * (1 - p(t, B.bigzero + 1.6, 0.3))}deg)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", fontFamily: F.headline, fontSize: 90, color: C.highlighter }}>0</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, textAlign: "center", fontFamily: F.mono, fontSize: 24, color: C.paperDim }}>INTEREST</div>
        </div>
        {/* six coins drop into the bin */}
        <div style={{ position: "absolute", left: 4500, top: 560, width: 380, height: 180, border: `8px solid ${EDGE}`, borderTop: "none", borderRadius: "0 0 30px 30px", opacity: p(t, B.addup, 0.3) }} />
        {B.emiAt.map((a, i) => {
          const at = B.addup + 0.4 + (a - 3.36) * 0.8;
          const k = p(t, at, 0.35, (x: number) => x * x);
          return t < at ? null : <div key={i} style={{ position: "absolute", left: 4530 + (i % 3) * 110, top: 200 + k * (420 - Math.floor(i / 3) * 90), width: 100, height: 100, borderRadius: 50, background: "linear-gradient(180deg,#FFE97A,#E9A21A)", border: `5px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.headline, fontSize: 40 }}>₹</div>;
        })}
        <div style={{ position: "absolute", left: 4500, top: 780, fontFamily: F.headline, fontSize: 64, color: C.paper, opacity: p(t, 52.8, 0.3), whiteSpace: "nowrap" }}>≈ ₹1,00,000</div>
      </World>

      {t > B.catchQ + 0.8 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 80, textAlign: "center", transform: `scale(${popIn(t, B.catchQ + 0.8, 0.4)})` }}>
          <span style={{ fontFamily: F.headline, fontSize: 110, color: C.ink, background: C.highlighter, padding: "6px 40px", borderRadius: 16 }}>WHERE'S THE CATCH?</span>
        </div>
      )}
      {/* Nikhil, factory guide */}
      <div style={{ position: "absolute", left: 1480, top: 520, transform: `translateY(${(1 - p(t, 0.3, 0.5)) * 600}px)` }}>
        <Actor t={t} look={NIKHIL} width={420} flip keys={[[0, "explain"], [B.rupees, "shocked"], [B.end, "explain"], [B.question, "thumbsUp"], [B.story, "explain"], [B.addup, "confused"], [B.catchQ, "shocked"]]} talk />
      </div>
      <Grain opacity={0.1} />
      <Vignette strength={0.5} />
      <Soundtrack cues={baseCues([[B.six, "printer", 0.35], [B.statement, "riser", 0.3], [B.nce, "slam", 0.6], [B.counter, "stamp", 0.5]] as Cue[])} />
      <EndSlate t={t} id="L" name="Money factory" line="The lender as a machine: see how every rupee moves." />
    </AbsoluteFill>
  );
};
