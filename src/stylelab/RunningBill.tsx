// Concept B: "The Running Bill". Every video prints its own receipt, live, as the voice speaks.
// Left: the bill (the facts, line by line). Right: the one line that matters right now, blown up.
// Top right: the ₹ meter is the bill's total. Unknown costs print as scratch-off lines (open loops).
// The Trap Score would print as the receipt's footer at the end of each video.
import React from "react";
import { AbsoluteFill } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { B, EndSlate, baseCues } from "./lib";
import { useT, p, popIn, Grain, Vignette, shake, Soundtrack, inr, Cue } from "./shared";

const C = colors;
const LH = 50;

type Line = { at: number; h?: number; el: (t: number) => React.ReactNode };

const Row: React.FC<{ l: string; r: string; bold?: boolean; color?: string; hi?: string; hiK?: number }> = ({ l, r, bold, color = C.ink, hi, hiK = 0 }) => (
  <div style={{ display: "flex", alignItems: "baseline", fontFamily: fonts.mono, fontWeight: bold ? 700 : 400, fontSize: 30, color, position: "relative", padding: "0 6px" }}>
    {hi && <div style={{ position: "absolute", inset: "4px -4px 2px", background: hi, transformOrigin: "left", transform: `scaleX(${hiK})`, borderRadius: 4 }} />}
    <span style={{ position: "relative" }}>{l}</span>
    <span style={{ flex: 1, borderBottom: `3px dotted ${C.paperDim}`, margin: "0 12px 8px", position: "relative" }} />
    <span style={{ position: "relative" }}>{r}</span>
  </div>
);
const Dash = () => <div style={{ borderTop: `3px dashed ${C.ink}`, opacity: 0.5, margin: "22px 0" }} />;
const Center: React.FC<{ children: React.ReactNode; size?: number; bold?: boolean; color?: string }> = ({ children, size = 28, bold, color = C.ink }) => (
  <div style={{ textAlign: "center", fontFamily: fonts.mono, fontWeight: bold ? 700 : 400, fontSize: size, color, letterSpacing: 1 }}>{children}</div>
);

const Scratch: React.FC<{ n: number; t: number; at: number }> = ({ n, t, at }) => {
  const shimmer = ((t - at) * 0.6) % 1;
  return (
    <div style={{ display: "flex", alignItems: "center", fontFamily: fonts.mono, fontSize: 30, color: C.ink, padding: "0 6px" }}>
      <span>HIDDEN COST #{n}</span>
      <span style={{ flex: 1 }} />
      <span
        style={{
          width: 190,
          height: 34,
          borderRadius: 4,
          background: `linear-gradient(110deg, #9a9a9a 0%, #d6d6d6 ${shimmer * 100}%, #9a9a9a ${Math.min(100, shimmer * 100 + 25)}%)`,
        }}
      />
    </div>
  );
};

const lines: Line[] = [
  { at: 0.0, h: 64, el: () => <Center size={34} bold>NO COST EMI</Center> },
  { at: 0.25, h: 44, el: () => <Center>SMARTPHONE · 6 MONTHS</Center> },
  { at: 0.45, h: 48, el: () => <Dash /> },
  { at: 0.81, el: () => <Row l="Price" r="₹1,00,000" /> },
  {
    at: 1.13,
    el: (t) => (
      <Row l="Interest" r={t > 2.25 ? "₹0 ✓" : "₹0"} hi={t < 10.6 ? C.green : undefined} hiK={p(t, 6.8, 0.5) * (1 - p(t, 10.3, 0.3))} />
    ),
  },
  { at: 3.05, h: 48, el: () => <Dash /> },
  ...[3.36, 3.74, 4.06, 4.44, 4.75, 5.24].map((a, i): Line => ({ at: a, el: () => <Row l={`EMI ${i + 1}/6`} r="₹16,667" /> })),
  { at: 5.9, h: 48, el: () => <Dash /> },
  { at: 6.07, h: 56, el: () => <Row l="TOTAL" r="₹1,00,000" bold /> },
  { at: 9.32, h: 110, el: () => <><Dash /><Center bold>— YOUR CARD STATEMENT —</Center></> },
  {
    at: 10.61,
    h: 60,
    el: (t) => <Row l="?????????" r={`+₹${inr(Math.min(796, ((t - 10.61) / 1.79) * 796))}`} bold color={C.red} />,
  },
  { at: 12.85, h: 44, el: () => <Center size={24} color={C.red}>(you never agreed to this)</Center> },
  { at: 18.6, h: 48, el: () => <Dash /> },
  { at: 19.51, el: (t) => <Scratch n={1} t={t} at={19.51} /> },
  { at: 19.95, el: (t) => <Scratch n={2} t={t} at={19.95} /> },
  { at: 20.39, el: (t) => <Scratch n={3} t={t} at={20.39} /> },
  { at: 25.36, h: 110, el: () => <><Dash /><Center bold size={30}>+ 1 QUESTION TO ASK</Center></> },
  { at: 27.8, h: 44, el: () => <Center>AT THE COUNTER</Center> },
  { at: 28.2, h: 70, el: () => <Center size={24}>** KEEP THIS RECEIPT **</Center> },
  // act 2: a fresh receipt for the popular story
  { at: 29.0, h: 64, el: () => <Center size={32} bold>THE POPULAR STORY</Center> },
  { at: 29.3, h: 44, el: () => <Center>what everyone believes</Center> },
  { at: 29.5, h: 48, el: () => <Dash /> },
  { at: 31.1, el: () => <Row l="Shopping app" r="phone" /> },
  { at: 33.9, el: () => <Row l="Price" r="₹1,00,000" bold /> },
  { at: 37.5, h: 56, el: () => <Center bold color="#178A50" size={30}>[ NO COST EMI · 6 MONTHS ]</Center> },
  { at: 44.3, h: 90, el: () => <Center size={24}>"Sir, same price,<br />just in instalments."</Center> },
  { at: 48.7, el: () => <Row l="Interest" r="₹0" bold /> },
  { at: 50.2, h: 48, el: () => <Dash /> },
  ...[50.6, 50.9, 51.2, 51.5, 51.8, 52.1].map((a, i): Line => ({ at: a, h: 44, el: () => <Row l={`EMI ${i + 1}/6`} r="₹16,667" /> })),
  { at: 52.9, h: 56, el: () => <Row l="TOTAL" r="₹1,00,000 ✓" bold /> },
  { at: 53.97, h: 70, el: () => <Center bold size={34}>WHERE'S THE CATCH?</Center> },
];

const Receipt: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 300, width: 640, bottom: 150, transform: "rotate(-2.5deg)", transformOrigin: "bottom center" }}>
    <div style={{ background: C.paper, padding: "0 34px 26px", boxShadow: "0 30px 80px rgba(0,0,0,.55)", display: "flex", flexDirection: "column" }}>
      <div style={{ height: 900 }} />
      {lines.filter((l) => (t < 28.9 ? l.at < 28.9 : l.at >= 28.9)).map((l, i) => {
        const h = l.h ?? LH;
        const grow = p(t, l.at, 0.18);
        if (grow <= 0) return null;
        const reveal = p(t, l.at, 0.32);
        return (
          <div key={i} style={{ height: h * grow, overflow: "hidden", flexShrink: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)` }}>{l.el(t)}</div>
          </div>
        );
      })}
    </div>
  </div>
);

const Printer: React.FC<{ t: number; printing: boolean }> = ({ t, printing }) => {
  const led = printing && Math.floor(t * 12) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 230, width: 780, top: 905, height: 220, background: "#232329", borderRadius: "28px 28px 0 0", boxShadow: "0 -10px 40px rgba(0,0,0,.6)" }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 26, height: 14, background: "#0b0b0d", borderRadius: 7 }} />
      <div style={{ position: "absolute", right: 50, top: 70, width: 18, height: 18, borderRadius: 9, background: led ? C.green : "#3a3a44" }} />
      <div style={{ position: "absolute", left: 50, top: 66, fontFamily: fonts.mono, fontSize: 22, color: "#77778a", letterSpacing: 4 }}>THE RUPEE EFFECT · BILLING</div>
    </div>
  );
};

// big type on the right: one idea at a time
const Panel: React.FC<{ t: number; from: number; to: number; children: React.ReactNode }> = ({ t, from, to, children }) => {
  if (t < from || t > to) return null;
  const i = p(t, from, 0.28);
  const o = 1 - p(t, to - 0.18, 0.18);
  return (
    <div style={{ position: "absolute", left: 1080, top: 210, width: 780, height: 700, display: "flex", flexDirection: "column", justifyContent: "center", opacity: o, transform: `translateX(${(1 - i) * 160}px)`, filter: i < 1 ? `blur(${(1 - i) * 10}px)` : undefined }}>
      {children}
    </div>
  );
};

const Hi: React.FC<{ k: number; color?: string; children: React.ReactNode }> = ({ k, color = C.highlighter, children }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: -12, right: -12, top: "16%", bottom: "6%", background: color, transformOrigin: "left", transform: `scaleX(${k}) skewX(-8deg)`, borderRadius: 6 }} />
    <span style={{ position: "relative", color: k > 0.5 ? C.ink : undefined }}>{children}</span>
  </span>
);

const H: React.CSSProperties = { fontFamily: fonts.headline, color: C.paper, lineHeight: 1 };

const Panels: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Panel t={t} from={0.5} to={1.95}>
      <div style={{ ...H, fontSize: 180, transform: `scale(${popIn(t, 0.81, 0.4)})`, transformOrigin: "left" }}><Hi k={p(t, 1.1, 0.4)}>ZERO</Hi></div>
      <div style={{ ...H, fontSize: 124, marginTop: 20, transform: `scale(${popIn(t, 1.13, 0.4)})`, transformOrigin: "left" }}>INTEREST</div>
    </Panel>
    <Panel t={t} from={1.98} to={3.0}>
      <svg width="300" height="260" viewBox="0 0 260 260"><path d="M 30 140 L 100 210 L 235 40" fill="none" stroke={C.green} strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p(t, 2.0, 0.4)} /></svg>
      <div style={{ ...H, fontSize: 110, marginTop: 20 }}>You checked.</div>
    </Panel>
    <Panel t={t} from={3.05} to={6.75}>
      <div style={{ ...H, fontSize: 130 }}>6 EMIs</div>
      <div style={{ display: "flex", gap: 12, marginTop: 40 }}>
        {[3.36, 3.74, 4.06, 4.44, 4.75, 5.24].map((a, i) => (
          <div key={i} style={{ width: 108, height: 108, borderRadius: 14, background: C.paper, opacity: 0.15 + 0.85 * p(t, a, 0.2), transform: `scale(${t < a ? 0.7 : popIn(t, a, 0.3)})` }} />
        ))}
      </div>
      <div style={{ ...H, fontSize: 96, marginTop: 44, opacity: p(t, 6.07, 0.25), transform: `scale(${popIn(t, 6.07, 0.4)})`, transformOrigin: "left" }}>= ₹1,00,000</div>
      <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 44, color: C.paperDim, marginTop: 14, opacity: p(t, 6.2, 0.3) }}>the phone's price ✓</div>
    </Panel>
    <Panel t={t} from={6.8} to={8.15}>
      <div style={{ ...H, fontSize: 300, color: C.green, transform: `scale(${popIn(t, 6.8, 0.45)})`, transformOrigin: "left" }}>₹0</div>
      <div style={{ ...H, fontSize: 90 }}>interest.</div>
    </Panel>
    <Panel t={t} from={8.18} to={10.55}>
      <div style={{ ...H, fontSize: 120 }}>So why</div>
      <div style={{ ...H, fontSize: 120, opacity: p(t, 8.66, 0.2) }}>does your</div>
      <div style={{ ...H, fontSize: 120, opacity: p(t, 9.32, 0.2) }}>statement say…</div>
    </Panel>
    <Panel t={t} from={10.6} to={14.6}>
      <div style={{ ...H, fontSize: 220, whiteSpace: "nowrap", color: C.red, transform: `scale(${t < 12.4 ? 0.85 : 0.85 + 0.15 * popIn(t, 12.4, 0.3)})`, transformOrigin: "left" }}>+₹{inr(Math.min(796, Math.max(0, ((t - 10.61) / 1.79) * 796)))}</div>
      <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 56, color: C.paper, marginTop: 10, opacity: p(t, 12.85, 0.3) }}>you never agreed to.</div>
    </Panel>
    <Panel t={t} from={14.67} to={18.3}>
      <div style={{ ...H, fontSize: 130 }}>Where did</div>
      <div style={{ ...H, fontSize: 130, color: C.red }}>₹796</div>
      <div style={{ ...H, fontSize: 130, marginTop: 10 }}><Hi k={p(t, 17.5, 0.4)}>come from?</Hi></div>
    </Panel>
    <Panel t={t} from={18.38} to={24.85}>
      <div style={{ ...H, fontSize: 104, marginBottom: 40 }}>3 hidden costs</div>
      <div style={{ display: "flex", gap: 24 }}>
        {[19.51, 19.95, 20.39].map((a, i) => (
          <div key={i} style={{ width: 230, height: 230, borderRadius: 20, background: `linear-gradient(135deg,#8d8d93,#cfcfd4 ${40 + 20 * Math.sin(t * 2 + i)}%,#8d8d93)`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${popIn(t, a, 0.35)}) rotate(${(i - 1) * 3}deg)` }}>
            <span style={{ fontFamily: fonts.headline, fontSize: 100, color: C.ink, opacity: 0.55 }}>#{i + 1}</span>
          </div>
        ))}
      </div>
      <svg width="740" height="90" style={{ marginTop: 30 }}>
        <path d="M 10 45 L 700 45" stroke={C.highlighter} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p(t, 22.6, 1.45)} />
        <path d="M 665 15 L 712 45 L 665 75" fill="none" stroke={C.highlighter} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={t > 24 ? 1 : 0} />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", width: 720, fontFamily: fonts.mono, fontWeight: 700, fontSize: 30, color: C.paper }}>
        <span style={{ opacity: p(t, 22.6, 0.3) }}>EASIEST</span>
        <span style={{ opacity: p(t, 24.0, 0.3) }}>HARDEST</span>
      </div>
    </Panel>
    <Panel t={t} from={28.7} to={31.0}>
      <div style={{ ...H, fontSize: 120 }}>The story</div>
      <div style={{ ...H, fontSize: 120, marginTop: 10 }}><Hi k={p(t, 30.0, 0.4)}>everyone</Hi></div>
      <div style={{ ...H, fontSize: 120, marginTop: 10 }}>believes</div>
    </Panel>
    <Panel t={t} from={31.09} to={35.0}>
      <div style={{ width: 240, height: 420, borderRadius: 40, background: "#2a2a33", border: `10px solid ${C.paper}`, transform: `scale(${popIn(t, 31.3, 0.45)})` }} />
      <div style={{ ...H, fontSize: 120, marginTop: 30, opacity: p(t, 33.9, 0.3) }}>₹1,00,000</div>
    </Panel>
    <Panel t={t} from={35.08} to={40.45}>
      <div style={{ ...H, fontSize: 60, color: C.paperDim }}>a little green tag</div>
      <div style={{ display: "inline-block", alignSelf: "flex-start", marginTop: 30, background: C.green, color: C.ink, fontFamily: fonts.headline, fontSize: 110, padding: "16px 40px", borderRadius: 18, transform: `scale(${popIn(t, 37.44, 0.45)}) rotate(-5deg)`, whiteSpace: "nowrap" }}>No Cost EMI</div>
      <div style={{ ...H, fontSize: 90, marginTop: 40, opacity: p(t, 39.15, 0.3) }}>6 months</div>
    </Panel>
    <Panel t={t} from={40.55} to={47.0}>
      <div style={{ ...H, fontSize: 200, color: C.paperDim, height: 120 }}>"</div>
      <div style={{ fontFamily: fonts.headline, fontSize: 92, color: C.paper, lineHeight: 1.05, clipPath: `inset(0 0 ${(1 - p(t, 44.3, 2.4, (x: number) => x)) * 100}% 0)` }}>Sir, same price, just in instalments.</div>
      <div style={{ fontFamily: fonts.mono, fontSize: 32, color: C.paperDim, marginTop: 24, opacity: p(t, 45.5, 0.3) }}>— the salesperson</div>
    </Panel>
    <Panel t={t} from={47.13} to={50.1}>
      <div style={{ ...H, fontSize: 90 }}>a big</div>
      <div style={{ ...H, fontSize: 360, color: C.green, transform: `scale(${popIn(t, 48.7, 0.45)})`, transformOrigin: "left" }}>0</div>
      <div style={{ ...H, fontSize: 90 }}>next to "interest"</div>
    </Panel>
    <Panel t={t} from={50.21} to={53.9}>
      <div style={{ ...H, fontSize: 110 }}>6 × ₹16,667</div>
      <div style={{ ...H, fontSize: 130, marginTop: 30, transform: `scale(${popIn(t, 52.9, 0.4)})`, transformOrigin: "left" }}>= ₹1,00,000 ✓</div>
    </Panel>
    <Panel t={t} from={53.97} to={60}>
      <div style={{ ...H, fontSize: 150 }}>Where's the</div>
      <div style={{ ...H, fontSize: 190, marginTop: 10, transform: `scale(${popIn(t, 54.3, 0.45)})`, transformOrigin: "left" }}><Hi k={p(t, 54.5, 0.4)}>catch?</Hi></div>
    </Panel>
    <Panel t={t} from={24.91} to={28.65}>
      <div style={{ ...H, fontSize: 150, transform: `scale(${popIn(t, 25.36, 0.4)})`, transformOrigin: "left" }}>+ 1 <Hi k={p(t, 25.6, 0.4)}>question</Hi></div>
      <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 56, color: C.paper, marginTop: 30, opacity: p(t, 26.3, 0.3) }}>that gets you a better deal</div>
      <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 56, color: C.paper, opacity: p(t, 27.8, 0.3) }}>at the counter.</div>
    </Panel>
  </>
);

const Meter: React.FC<{ t: number }> = ({ t }) => {
  const v = t >= 28.7 ? 100000 : 100000 + Math.min(796, Math.max(0, ((t - 10.61) / 1.79) * 796));
  const red = t > 10.61 && t < 28.7;
  const flash = t > 12.4 && t < 12.7;
  return (
    <div style={{ position: "absolute", right: 70, top: 56, textAlign: "right", opacity: p(t, 6.07, 0.3) }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 26, color: C.paperDim, letterSpacing: 4 }}>{t < 28.7 ? "YOU ACTUALLY PAY" : "YOU THINK YOU PAY"}</div>
      <div style={{ fontFamily: fonts.headline, fontSize: 64, color: red ? C.red : C.paper, transform: `scale(${flash ? 1.12 : 1})`, transformOrigin: "right" }}>₹{inr(v)}</div>
    </div>
  );
};

const cues: Cue[] = [
  [0.0, "printer", 0.35], [0.81, "printer", 0.3], [0.81, "pop", 0.45], [1.1, "marker", 0.45], [2.0, "scribble", 0.5],
  [3.0, "whoosh", 0.45], ...[3.36, 3.74, 4.06, 4.44, 4.75, 5.24].map((a): Cue => [a, "tick", 0.5]), [6.07, "ding", 0.5],
  [6.8, "pop", 0.5], [8.15, "whoosh", 0.45], [8.6, "printer", 0.35], [9.3, "printer", 0.35],
  [10.61, "printer", 0.4], ...Array.from({ length: 12 }, (_, i): Cue => [10.61 + i * 0.15, "tick", 0.3]), [12.4, "slam", 0.9], [12.85, "printer", 0.25],
  [14.6, "whoosh", 0.45], [17.5, "marker", 0.45], [18.35, "whoosh", 0.45],
  [19.51, "printer", 0.3], [19.51, "stamp", 0.6], [19.95, "stamp", 0.6], [20.39, "stamp", 0.65], [22.6, "marker", 0.45],
  [24.85, "whoosh", 0.45], [25.36, "printer", 0.3], [25.6, "marker", 0.45], [27.8, "printer", 0.3], [28.5, "paper", 0.6],
];

export const RunningBill: React.FC = () => {
  const t = useT();
  const s = shake(t, 12.4, 16);
  const jam = shake(t, 8.6, 6, 0.9);
  const printing = lines.some((l) => t >= l.at && t < l.at + 0.5);
  // slow push-in that resets on each beat, so the frame is never still
  const z = 1 + 0.025 * Math.sin(t * 0.4) + (t > 12.4 && t < 14.6 ? 0.04 * p(t, 12.4, 0.3) : 0);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 70%, #1d1d24 0%, #111114 60%)" }} />
      <AbsoluteFill style={{ transform: `translate(${s.x + jam.x}px, ${s.y + jam.y}px) scale(${z})` }}>
        <Receipt t={t} />
        <Printer t={t} printing={printing} />
        <Panels t={t} />
        <Meter t={t} />
      </AbsoluteFill>
      <Grain opacity={0.1} />
      <Vignette strength={0.45} />
      <Soundtrack cues={[...cues, ...baseCues().filter((c) => c[0] > 28.5), [28.75, "paper", 0.6], ...[29.0, 31.1, 33.9, 37.5, 44.3, 48.7, 50.6, 52.9, 53.97].map((a): Cue => [a, "printer", 0.28])]} />
      <EndSlate t={t} id="B" name="The running bill" line="Every video prints its own receipt. The ₹ meter is the total." />
    </AbsoluteFill>
  );
};
