// D · Rahul's world: Nikhil and Rahul in warm, lived-in Indian rooms (shop counter, his flat at night),
// gold kinetic type, the bill and the scan as payoff moments.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, shake, Grain, Vignette, Soundtrack } from "./shared";
import { B, C, F, GOLD, Actor, Pop, Win, baseCues, EndSlate, meter796, Phone, scanX, ScanBar, Row, Center, Receipt } from "./lib";
import { NIKHIL, RAHUL, SALES } from "./characters/Person";
import { inr } from "./shared";

const Toran: React.FC = () => (
  <svg width={1920} height={120} style={{ position: "absolute", left: 0, top: 0 }}>
    <path d="M 0 20 Q 480 70 960 20 Q 1440 70 1920 20" fill="none" stroke="#6B4A2E" strokeWidth={4} />
    {Array.from({ length: 33 }, (_, i) => {
      const x = i * 60 + 10;
      const y = 20 + 50 * Math.sin(((x % 960) / 960) * Math.PI) * 0.9;
      return (
        <g key={i}>
          <path d={`M ${x} ${y} l -14 34 l 28 0 z`} fill={i % 2 ? "#3F7A3A" : "#2F6A2E"} />
          <circle cx={x} cy={y + 8} r={13} fill={i % 3 ? "#F2A33A" : "#E8742C"} />
        </g>
      );
    })}
  </svg>
);

const Shop: React.FC<{ t: number; poster: string }> = ({ t, poster }) => (
  <AbsoluteFill style={{ background: "#EBCFA8" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, bottom: 0, background: "#D8B184" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 900, bottom: 0, background: "#A8784E" }} />
    {/* shelves with boxes */}
    {[220, 400].map((y) => (
      <div key={y} style={{ position: "absolute", left: 1240, width: 620, top: y, height: 16, background: "#7A4E30" }} />
    ))}
    {[[1260, 120, 90, 100, "#5B6B8C"], [1370, 140, 70, 80, "#C9533F"], [1460, 110, 120, 110, "#E9E4D8"], [1600, 130, 90, 90, "#3D3D46"], [1710, 120, 120, 100, "#7FA2C9"], [1270, 300, 140, 100, "#2E2E36"], [1430, 320, 90, 80, "#D9A441"], [1540, 290, 150, 110, "#E9E4D8"], [1710, 310, 110, 90, "#8C5A9C"]].map(([x, y, w, h, c], i) => (
      <div key={i} style={{ position: "absolute", left: x as number, top: y as number, width: w as number, height: h as number, background: c as string, borderRadius: 6, boxShadow: "inset 0 -10px 0 rgba(0,0,0,.12)" }} />
    ))}
    {/* poster */}
    <div style={{ position: "absolute", left: 120, top: 150, width: 560, height: 330, background: "#1B1B20", borderRadius: 16, padding: 30, boxSizing: "border-box", boxShadow: "0 20px 40px rgba(0,0,0,.25)", transform: "rotate(-2deg)" }}>
      <div style={{ fontFamily: F.mono, fontSize: 24, color: C.paperDim, letterSpacing: 4 }}>FESTIVE SALE</div>
      <div style={{ fontFamily: F.headline, fontSize: 92, lineHeight: 1, marginTop: 14, ...GOLD }}>{poster}</div>
    </div>
    <Toran />
    <div style={{ position: "absolute", left: 900, top: 0, width: 4, height: 70, background: "#333" }} />
    <div style={{ position: "absolute", left: 860, top: 66, width: 84, height: 34, borderRadius: "0 0 42px 42px", background: "#333" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 47% 12%, rgba(255,230,170,.35) 0%, transparent 45%)" }} />
  </AbsoluteFill>
);

const Counter: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: -20, top: 760, width: 1180, height: 40, background: "#A86F4A", borderRadius: 8, border: `6px solid ${C.ink}` }} />
    <div style={{ position: "absolute", left: 0, top: 800, width: 1140, height: 300, background: "#8B5A3C", borderLeft: `6px solid ${C.ink}`, borderRight: `6px solid ${C.ink}` }} />
    <div style={{ position: "absolute", left: 60, top: 840, width: 300, height: 180, border: "6px solid #6E4329", borderRadius: 8 }} />
    <div style={{ position: "absolute", left: 420, top: 840, width: 300, height: 180, border: "6px solid #6E4329", borderRadius: 8 }} />
    <div style={{ position: "absolute", left: 780, top: 840, width: 300, height: 180, border: "6px solid #6E4329", borderRadius: 8 }} />
  </>
);

const Flat: React.FC<{ t: number; xray: number }> = ({ t, xray }) => (
  <AbsoluteFill style={{ background: "#33405E" }}>
    {/* window with the city */}
    <div style={{ position: "absolute", left: 140, top: 140, width: 620, height: 440, background: "linear-gradient(#141A33,#2A2F55)", border: `14px solid #C9B79C`, boxSizing: "border-box", overflow: "hidden" }}>
      {[[20, 200, 90, 260], [130, 140, 110, 320], [260, 230, 80, 230], [360, 100, 120, 360], [500, 190, 100, 270]].map(([x, y, w, h], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, background: "#1E2340" }}>
          {Array.from({ length: 12 }, (_, k) => (
            <div key={k} style={{ position: "absolute", left: 12 + (k % 3) * 28, top: 16 + Math.floor(k / 3) * 40, width: 14, height: 18, background: (k * 7 + i) % 5 ? "#FFD36B" : "#2B3157", opacity: 0.85 }} />
          ))}
        </div>
      ))}
      <div style={{ position: "absolute", left: 300, top: 0, width: 14, height: 440, background: "#C9B79C" }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 880, bottom: 0, background: "#5A3E2E" }} />
    {/* sofa */}
    <div style={{ position: "absolute", left: 900, top: 700, width: 860, height: 220, background: "#8A4F3A", borderRadius: 40, border: `6px solid ${C.ink}` }} />
    <div style={{ position: "absolute", left: 880, top: 600, width: 900, height: 140, background: "#9C5A43", borderRadius: 40, border: `6px solid ${C.ink}` }} />
    {/* lamp */}
    <div style={{ position: "absolute", left: 1790, top: 360, width: 8, height: 520, background: "#2B2B31" }} />
    <div style={{ position: "absolute", left: 1730, top: 300, width: 130, height: 90, background: "#F4D9A0", clipPath: "polygon(20% 0,80% 0,100% 100%,0 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 92% 38%, rgba(255,214,140,.45) 0%, transparent 40%)" }} />
    {/* clock + frame */}
    <div style={{ position: "absolute", left: 1000, top: 170, width: 120, height: 120, borderRadius: 60, background: "#F4F1E8", border: `8px solid ${C.ink}` }} />
    <div style={{ position: "absolute", left: 1058, top: 200, width: 6, height: 54, background: C.ink, transformOrigin: "bottom", transform: `rotate(${t * 30}deg)` }} />
    <div style={{ position: "absolute", left: 1260, top: 180, width: 260, height: 200, background: "#C98C5C", border: `12px solid #E9DCC4` }} />
    {/* X-ray takeover after the scan */}
    {xray > 0 && (
      <AbsoluteFill style={{ clipPath: `inset(0 ${Math.max(0, 1920 - xray)}px 0 0)`, background: "rgba(17,17,20,.92)" }}>
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(244,241,232,.07) 2px, transparent 2px), linear-gradient(90deg, rgba(244,241,232,.07) 2px, transparent 2px)", backgroundSize: "60px 60px" }} />
      </AbsoluteFill>
    )}
  </AbsoluteFill>
);

const Lock: React.FC<{ n: number; t: number; at: number; x: number; y: number; label: string }> = ({ n, t, at, x, y, label }) => (
  <Pop t={t} at={at} style={{ position: "absolute", left: x, top: y }}>
    <div style={{ width: 190, height: 190, borderRadius: 26, border: `5px solid ${C.highlighter}`, background: "rgba(255,225,77,.1)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <svg width="70" height="80" viewBox="0 0 64 74"><path d="M 14 34 V 22 a 18 18 0 0 1 36 0 V 34" fill="none" stroke={C.highlighter} strokeWidth="8" /><rect x="4" y="32" width="56" height="40" rx="8" fill={C.highlighter} /></svg>
      <div style={{ fontFamily: F.headline, fontSize: 44, color: C.paper, marginTop: 6 }}>#{n}</div>
    </div>
    <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 24, color: C.highlighter, textAlign: "center", marginTop: 8 }}>{label}</div>
  </Pop>
);

const GoldLine: React.FC<{ t: number; at: number; text: string; sub?: string; x?: number; y?: number; size?: number }> = ({ t, at, text, sub, x = 100, y = 120, size = 120 }) => (
  <Pop t={t} at={at} from="left" style={{ position: "absolute", left: x, top: y }}>
    <div style={{ fontFamily: F.headline, fontSize: size, lineHeight: 1, ...GOLD, whiteSpace: "nowrap" }}>{text}</div>
    {sub && <div style={{ fontFamily: F.headline, fontSize: size * 0.42, color: C.paper, marginTop: 10, textShadow: "0 6px 20px rgba(0,0,0,.6)" }}>{sub}</div>}
    <div style={{ height: 8, marginTop: 14, width: `${p(t, at + 0.2, 0.5) * 100}%`, backgroundImage: `repeating-linear-gradient(90deg, ${C.highlighter} 0 40px, transparent 40px 56px)` }} />
  </Pop>
);

export const RahulsWorld: React.FC = () => {
  const t = useT();
  const s = shake(t, B.rupees, 16);
  const xr = scanX(t, 18.0, 1.6);
  // camera: slow push per scene + punch-ins
  const scene = t < B.why ? 0 : t < 28.6 ? 1 : 2;
  const start = [0, B.why, 28.6][scene];
  const z = 1 + (t - start) * 0.006 + (t > B.rupees && t < 14.4 ? 0.06 * p(t, B.rupees, 0.2) : 0);
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${s.x}px, ${s.y}px) scale(${z})` }}>
        {/* scene 1 and 3: the electronics shop */}
        {scene !== 1 && (
          <AbsoluteFill>
            <Shop t={t} poster={scene === 0 ? "ZERO INTEREST*" : "NO COST EMI"} />
            <div style={{ position: "absolute", left: 640, top: 150, opacity: 1 - p(t, B.catchQ - 0.2, 0.3) }}>
              <Actor t={t} look={SALES} keys={[[0, "explain"], [B.checked, "neutral"], [44.2, "explain"], [47.0, "thumbsUp"]]} talk={[[0.2, 1.7], [44.3, 46.85]]} width={400} />
            </div>
            <Counter />
            <div style={{ position: "absolute", left: 1150, top: 120 }}>
              <Actor t={t} look={RAHUL} keys={[[0, "neutral"], [B.checked, "thumbsUp"], [B.six, "neutral"], [B.zero2, "thumbsUp"], [28.6, "neutral"], [41.0, "thumbsUp"], [50.2, "confused"]]} width={420} />
            </div>
          </AbsoluteFill>
        )}
        {/* scene 2: his flat at night */}
        {scene === 1 && (
          <AbsoluteFill>
            <Flat t={t} xray={xr} />
            <div style={{ position: "absolute", left: 1120, top: 130 }}>
              <Actor t={t} look={RAHUL} keys={[[0, "neutral"], [B.rupees, "shocked"], [15.5, "confused"], [22, "facepalm"]]} width={420} />
            </div>
            <div style={{ position: "absolute", left: 360, top: 120, transform: `translateX(${(1 - p(t, 14.6, 0.5)) * -900}px)` }}>
              <Actor t={t} look={NIKHIL} keys={[[0, "explain"], [17.1, "neutral"], [B.three, "explain"], [B.question, "thumbsUp"]]} talk={[[14.67, 28.45]]} width={430} />
            </div>
            <Lock n={1} t={t} at={B.costAt[0]} x={940} y={470} label="EASIEST" />
            <Lock n={2} t={t} at={B.costAt[1]} x={1560} y={110} label="HARDER" />
            <Lock n={3} t={t} at={B.costAt[2]} x={140} y={180} label="HARDEST" />
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* overlays: phone statement with the bill, gold type */}
      <Win t={t} a={B.six} b={B.why}>
        <Phone w={360} style={{ left: 760, top: 150, transform: `scale(${popIn(t, B.six, 0.4)}) rotate(-4deg)` }} screen={C.paper}>
          <div style={{ padding: "70px 24px", fontFamily: F.mono, fontSize: 24, color: C.ink }}>
            <div style={{ fontWeight: 700, marginBottom: 12 }}>CALCULATOR</div>
            {B.emiAt.map((a, i) => <div key={i} style={{ opacity: p(t, a, 0.2) }}>₹16,667</div>)}
            <div style={{ borderTop: `3px solid ${C.ink}`, marginTop: 10, paddingTop: 8, fontWeight: 700, fontSize: 30, opacity: p(t, B.price, 0.2) }}>₹1,00,000 ✓</div>
          </div>
        </Phone>
      </Win>
      <Win t={t} a={B.zero2} b={B.why}><GoldLine t={t} at={B.zero2} text="ZERO" sub="interest. You checked." x={110} y={560} size={170} /></Win>
      <Win t={t} a={B.statement - 0.2} b={14.6}>
        <Phone w={430} style={{ left: 330, top: 60, transform: `scale(${popIn(t, B.statement - 0.2, 0.45)}) rotate(3deg)` }} screen={C.paper}>
          <div style={{ padding: "80px 26px 0" }}>
            <Center bold>CARD STATEMENT</Center>
            <div style={{ height: 20 }} />
            <Row l="EMI 1/6" r="₹16,667" size={24} />
            <Row l="Interest" r="₹0" size={24} />
            <div style={{ height: 14 }} />
            {t > B.seven && <Row l="??????" r={`+₹${inr(meter796(t))}`} bold color={C.red} size={28} />}
            <div style={{ fontFamily: F.mono, fontSize: 20, color: C.red, textAlign: "center", marginTop: 10, opacity: p(t, B.never, 0.3) }}>you never agreed to this</div>
          </div>
        </Phone>
        <Pop t={t} at={B.rupees} style={{ position: "absolute", left: 850, top: 330 }}>
          <div style={{ fontFamily: F.headline, fontSize: 200, color: C.red, textShadow: "0 10px 40px rgba(0,0,0,.6)" }}>+₹796</div>
        </Pop>
      </Win>
      <Win t={t} a={15.2} b={18.2}>
        <GoldLine t={t} at={15.2} text="WHERE DID" sub="₹796 come from?" x={1000} y={560} size={110} />
      </Win>
      <ScanBar t={t} from={18.0} dur={1.6} />
      <Win t={t} a={B.question} b={28.6}>
        <GoldLine t={t} at={B.question} text="+ 1 QUESTION" sub="to ask at the counter" x={980} y={720} size={100} />
      </Win>
      <Win t={t} a={28.7} b={31.0}>
        <AbsoluteFill style={{ background: "rgba(17,17,20,.55)" }} />
        <GoldLine t={t} at={28.8} text="THE STORY" sub="everyone believes" x={560} y={380} size={170} />
      </Win>
      <Win t={t} a={31.09} b={41.9}>
        <Phone w={400} style={{ left: 760, top: 110, transform: `translateY(${(1 - p(t, 31.09, 0.5)) * 900}px) rotate(-3deg)` }}>
          <div style={{ padding: "70px 26px", fontFamily: F.body }}>
            <div style={{ fontWeight: 800, fontSize: 26 }}>Shopping app</div>
            <div style={{ height: 300, borderRadius: 20, background: "#ECE8DD", marginTop: 14, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 110, height: 220, borderRadius: 18, background: C.ink }} /></div>
            <div style={{ fontFamily: F.headline, fontSize: 52, marginTop: 16, opacity: p(t, 33.9, 0.3) }}>₹1,00,000</div>
            <div style={{ display: "inline-block", marginTop: 12, background: C.green, fontWeight: 800, fontSize: 24, padding: "6px 14px", borderRadius: 8, transform: `scale(${popIn(t, B.nce, 0.4)})`, transformOrigin: "left" }}>No Cost EMI{t > B.sixm ? " · 6 months" : ""}</div>
          </div>
        </Phone>
      </Win>
      <Win t={t} a={44.2} b={47.0}>
        <Pop t={t} at={44.3} style={{ position: "absolute", left: 150, top: 160, transformOrigin: "right bottom" }}>
          <div style={{ background: C.paper, borderRadius: 30, padding: "26px 34px", fontFamily: F.body, fontWeight: 800, fontSize: 46, color: C.ink, maxWidth: 440, boxShadow: "0 20px 50px rgba(0,0,0,.3)" }}>"Sir, same price, just in instalments."</div>
        </Pop>
      </Win>
      <Win t={t} a={47.13} b={50.1}>
        <GoldLine t={t} at={48.6} text="0" sub="next to “interest”" x={120} y={200} size={360} />
      </Win>
      <Win t={t} a={50.21} b={53.9}>
        <div style={{ position: "absolute", left: 200, top: 120, display: "flex", gap: 16 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ width: 110, height: 110, borderRadius: 55, ...{ background: "linear-gradient(180deg,#FFE97A,#E9A21A)" }, border: `6px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.headline, fontSize: 40, color: C.ink, transform: `scale(${popIn(t, 50.6 + i * 0.3, 0.3)})` }}>₹</div>
          ))}
        </div>
        <GoldLine t={t} at={52.9} text="= ₹1,00,000" x={200} y={270} size={110} />
      </Win>
      <Win t={t} a={B.catchQ} b={60}>
        <div style={{ position: "absolute", left: -40, top: 140, transform: `translateX(${(1 - p(t, B.catchQ, 0.4)) * -600}px)` }}>
          <Actor t={t} look={NIKHIL} keys={[[0, "explain"]]} talk={[[B.catchQ, 55.0]]} width={420} />
        </div>
        <GoldLine t={t} at={54.2} text="WHERE'S" sub="the catch?" x={480} y={180} size={150} />
      </Win>
      <Grain opacity={0.08} />
      <Vignette strength={0.35} />
      <Soundtrack cues={baseCues([[8.1, "whoosh", 0.5], [14.6, "whoosh", 0.5], [18.0, "riser", 0.5], [18.3, "marker", 0.35], [28.6, "whoosh", 0.5]])} />
      <EndSlate t={t} id="D" name="Rahul's world" line="Nikhil and Rahul in real rooms: the shop counter, his flat at night." />
    </AbsoluteFill>
  );
};
