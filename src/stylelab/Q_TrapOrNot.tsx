// Q · "Trap or Not?": a game-show set. Each round shows an offer, Rahul buzzes before the reveal and
// keeps getting it wrong. Nikhil hosts. Original set: light beams, an LED wall, two buzzers.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, Grain, Vignette, Soundtrack, shake, Cue } from "./shared";
import { B, C, F, Actor, baseCues, EndSlate, meter796, Win } from "./lib";
import { NIKHIL, RAHUL } from "./characters/Person";

const Beam: React.FC<{ x: number; t: number; speed: number; color: string }> = ({ x, t, speed, color }) => (
  <div style={{ position: "absolute", left: x - 900, top: -40, width: 1800, height: 1300, background: `conic-gradient(from ${180 - 10 + Math.sin(t * speed) * 22}deg at 50% 0%, transparent 0deg, ${color} 6deg, transparent 14deg)`, mixBlendMode: "screen", opacity: 0.5 }} />
);
const Buzzer: React.FC<{ label: string; color: string; pressed: boolean; x: number; t: number }> = ({ label, color, pressed, x, t }) => (
  <div style={{ position: "absolute", left: x, top: 770, width: 230, textAlign: "center" }}>
    <div style={{ width: 170, height: 70, margin: "0 auto", borderRadius: "90px 90px 20px 20px", background: color, boxShadow: pressed ? `0 0 60px 20px ${color}` : "inset 0 -14px 0 rgba(0,0,0,.3)", transform: `translateY(${pressed ? 14 : 0}px) scaleY(${pressed ? 0.7 : 1})`, opacity: pressed && Math.floor(t * 8) % 2 ? 0.8 : 1 }} />
    <div style={{ height: 30, background: "#2A2A33", borderRadius: 8 }} />
    <div style={{ fontFamily: F.headline, fontSize: 30, color: C.paper, marginTop: 8 }}>{label}</div>
  </div>
);
const Ring: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  if (t < a || t > b) return null;
  const k = (t - a) / (b - a);
  const n = Math.ceil((1 - k) * 5);
  return (
    <svg width={150} height={150} style={{ position: "absolute", left: 1520, top: 90 }}>
      <circle cx={75} cy={75} r={62} stroke="#2A2A33" strokeWidth={14} fill="#111114" />
      <circle cx={75} cy={75} r={62} stroke={k > 0.7 ? C.red : C.highlighter} strokeWidth={14} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={k} transform="rotate(-90 75 75)" />
      <text x={75} y={92} textAnchor="middle" fontFamily={F.headline} fontSize={52} fill={C.paper}>{n}</text>
    </svg>
  );
};

export const TrapOrNot: React.FC = () => {
  const t = useT();
  const sh = shake(t, B.rupees, 20);
  const wrong = t > B.rupees && t < B.end;
  const round2 = t >= B.story;
  const screen = (() => {
    if (t < B.why) return { kicker: "ROUND 1", body: <>ZERO INTEREST*<div style={{ fontSize: 46, marginTop: 14, color: C.paperDim }}>{t > B.six ? `6 EMIs ${t > B.price ? "= the price" : "…"}` : "on a ₹1,00,000 phone"}</div></> };
    if (t < B.end) return { kicker: "THE REVEAL", body: <><div style={{ fontSize: 40, color: C.paperDim }}>your card statement shows</div><div style={{ color: C.red, fontSize: 150 }}>+₹{Math.round(meter796(t))}</div></> };
    if (t < B.story) return { kicker: "TONIGHT'S PRIZES", body: <div style={{ display: "flex", gap: 24, justifyContent: "center", alignItems: "center" }}>{["#1", "#2", "#3"].map((s, i) => <div key={s} style={{ width: 170, height: 200, borderRadius: 20, background: t > B.costAt[i] ? C.highlighter : "#2A2A33", color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70, transform: `rotateY(${(1 - p(t, B.costAt[i], 0.4)) * 180}deg)` }}>{t > B.costAt[i] + 0.2 ? s : ""}</div>)}<div style={{ width: 230, height: 200, borderRadius: 20, background: t > B.question ? C.green : "#2A2A33", color: C.ink, fontSize: 38, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", lineHeight: 1.1, transform: `scale(${t > B.question ? popIn(t, B.question, 0.4) : 1})` }}>{t > B.question ? "BONUS: 1 QUESTION" : "?"}</div></div> };
    if (t < B.store) return { kicker: "ROUND 2 · THE STORY", body: <><div>{t > B.lakh ? "₹1,00,000 phone" : "a shopping app"}</div><div style={{ display: "inline-block", fontSize: 60, background: C.green, color: C.ink, padding: "6px 24px", borderRadius: 14, marginTop: 20, transform: `scale(${popIn(t, B.tag + 1.5, 0.35)})`, opacity: t > B.tag + 1.5 ? 1 : 0 }}>No Cost EMI · 6 months</div></> };
    if (t < B.bigzero) return { kicker: "ROUND 2 · THE STORE", body: <div style={{ fontSize: 72 }}>“Sir, same price, just in instalments.”</div> };
    if (t < B.catchQ) return { kicker: "ROUND 2 · THE APP", body: <>{t < B.addup ? <div style={{ fontSize: 200 }}>0 <span style={{ fontSize: 60 }}>interest</span></div> : <div style={{ fontSize: 80 }}>6 × ₹16,667 <span style={{ color: C.highlighter, opacity: p(t, 52.7, 0.3) }}>≈ ₹1 lakh</span></div>}</> };
    return { kicker: "FINAL ANSWER?", body: <div style={{ color: C.highlighter, fontSize: 130 }}>Where's the catch?</div> };
  })();
  const pressNot = (t > B.zero2 && t < B.why + 0.5) || (t > B.bigzero + 1.2 && t < B.addup);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 20%, #2B1D5C 0%, #120C2A 55%, #07050F 100%)", overflow: "hidden" }}>
      <Beam x={300} t={t} speed={0.9} color="rgba(255,225,77,.35)" />
      <Beam x={1620} t={t} speed={1.1} color="rgba(120,170,255,.35)" />
      <Beam x={960} t={t + 2} speed={0.7} color={wrong ? "rgba(255,90,78,.55)" : "rgba(43,212,125,.25)"} />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        {/* the LED wall */}
        <div style={{ position: "absolute", left: 360, top: 60, width: 1200, height: 520, borderRadius: 30, background: "#0B0B12", border: `10px solid ${wrong ? C.red : "#3A3A4A"}`, boxShadow: `0 0 80px ${wrong ? "rgba(255,90,78,.6)" : "rgba(120,120,255,.25)"}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,.06) 2px, transparent 2.5px)", backgroundSize: "12px 12px" }} />
          {/* bulb border */}
          {Array.from({ length: 28 }, (_, i) => <div key={i} style={{ position: "absolute", left: 20 + i * 42, top: 14, width: 14, height: 14, borderRadius: 7, background: (i + Math.floor(t * 6)) % 3 === 0 ? C.highlighter : "#4A3A10" }} />)}
          <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center", fontFamily: F.mono, fontWeight: 700, fontSize: 32, letterSpacing: 8, color: C.highlighter }}>{screen.kicker}</div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 130, bottom: 30, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: F.headline, fontSize: 96, lineHeight: 1.05, color: C.paper }}>{screen.body}</div>
        </div>
        <Ring t={t} a={B.zero} b={B.zero2} />
        <Ring t={t} a={B.bigzero} b={B.bigzero + 1.2} />
        {/* title */}
        <div style={{ position: "absolute", left: 70, top: 90, fontFamily: F.headline, fontSize: 64, lineHeight: 0.9, color: C.paper, transform: `rotate(-6deg)` }}>TRAP<br /><span style={{ color: C.highlighter }}>OR NOT?</span></div>
        {/* host podium + Nikhil */}
        <div style={{ position: "absolute", left: 90, top: 430 }}><Actor t={t} look={NIKHIL} width={380} keys={[[0, "explain"], [B.rupees, "thumbsUp"], [B.end, "explain"], [B.question, "thumbsUp"], [B.story, "explain"], [B.addup, "explain"], [B.catchQ, "explain"]]} talk /></div>
        <div style={{ position: "absolute", left: 70, top: 840, width: 420, height: 240, background: "linear-gradient(180deg,#3A2A7A,#1E1546)", borderRadius: "20px 20px 0 0", borderTop: `8px solid ${C.highlighter}`, fontFamily: F.headline, fontSize: 40, color: C.highlighter, textAlign: "center", paddingTop: 40, boxSizing: "border-box" }}>HOST</div>
        {/* contestant podium + Rahul */}
        <div style={{ position: "absolute", left: 1420, top: 430 }}><Actor t={t} look={RAHUL} width={380} flip keys={[[0, "neutral"], [B.zero2 - 0.3, "thumbsUp"], [B.rupees, "shocked"], [B.end, "facepalm"], [B.story, "neutral"], [B.bigzero + 1.1, "thumbsUp"], [B.addup, "confused"], [B.catchQ, "confused"]]} /></div>
        <div style={{ position: "absolute", left: 1300, top: 840, width: 560, height: 240, background: "linear-gradient(180deg,#1E4A7A,#0F2546)", borderRadius: "20px 20px 0 0", borderTop: `8px solid ${C.green}` }}>
          <div style={{ position: "absolute", left: 30, top: 20, fontFamily: F.mono, fontWeight: 700, fontSize: 26, color: C.paper }}>RAHUL · SCORE <span style={{ color: C.red }}>{t > B.rupees ? 0 : "-"}</span></div>
        </div>
        <Buzzer label="TRAP" color={C.red} pressed={false} x={1320} t={t} />
        <Buzzer label="NOT A TRAP" color={C.green} pressed={pressNot} x={1590} t={t} />
        {/* audience */}
        {Array.from({ length: 16 }, (_, i) => <div key={i} style={{ position: "absolute", left: 520 + i * 52, top: 960 + (i % 2) * 20 - Math.abs(Math.sin(t * 6 + i)) * (wrong || t > B.catchQ ? 16 : 3), width: 70, height: 140, borderRadius: "35px 35px 0 0", background: "#05040A" }} />)}
      </AbsoluteFill>
      {/* WRONG stamp */}
      <Win t={t} a={B.rupees} b={B.end}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center", transform: `rotate(-8deg) scale(${1 + 1.5 * (1 - p(t, B.rupees, 0.2))})` }}>
          <span style={{ fontFamily: F.headline, fontSize: 170, color: C.red, border: `14px solid ${C.red}`, padding: "0 40px", background: "rgba(17,17,20,.85)" }}>✗ TRAP!</span>
        </div>
      </Win>
      {t > B.catchQ + 0.5 && <div style={{ position: "absolute", left: 0, right: 0, top: 612, textAlign: "center", fontFamily: F.body, fontWeight: 800, fontSize: 40, color: C.paper, opacity: p(t, B.catchQ + 0.5, 0.3) }}>Your answer in the comments: TRAP or NOT?</div>}
      <Grain opacity={0.08} />
      <Vignette strength={0.45} />
      <Soundtrack cues={baseCues([[B.zero2 - 0.1, "ding", 0.5], [B.rupees, "slam", 0.8], [B.question, "ding", 0.5], [B.bigzero + 1.2, "ding", 0.5], [B.catchQ + 0.4, "riser", 0.4]] as Cue[])} />
      <EndSlate t={t} id="Q" name="Trap or Not?" line="A quiz show: guess trap or not before the reveal." />
    </AbsoluteFill>
  );
};
