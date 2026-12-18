// N · Boss Battle: Rahul's wallet has an HP bar, the no-cost EMI offer is a boss, every charge is a hit
// you can see land. Nikhil pauses the fight to explain. Original pixel-game look, no real game's art.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, Grain, Vignette, Soundtrack, shake, Cue } from "./shared";
import { B, C, PIXEL, Actor, baseCues, EndSlate, meter796, Win, typed } from "./lib";
import { NIKHIL, RAHUL, SALES } from "./characters/Person";

const SKY = "linear-gradient(180deg,#1B1446 0%,#3A1F6B 45%,#7A3A6B 75%,#C2645A 100%)";


const Bar: React.FC<{ x: number; y: number; w: number; label: string; k: number; value: string; color: string; flash?: boolean }> = ({ x, y, w, label, k, value, color, flash }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: PIXEL, color: C.paper }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, marginBottom: 10 }}><span>{label}</span><span>{value}</span></div>
    <div style={{ height: 34, background: "#000", border: "5px solid #fff", padding: 3, boxSizing: "border-box" }}>
      <div style={{ height: "100%", width: `${Math.max(0, Math.min(1, k)) * 100}%`, background: flash ? "#fff" : color, boxShadow: "inset 0 -8px 0 rgba(0,0,0,.25)" }} />
    </div>
  </div>
);
// retro dialog box with typed text
const Dialog: React.FC<{ t: number; at: number; text: string; who?: string; color?: string }> = ({ t, at, text, who, color = C.paper }) => (
  <div style={{ position: "absolute", left: 80, right: 80, bottom: 60, height: 200, background: "#0B0B18", border: "8px solid #fff", boxShadow: "0 0 0 6px #0B0B18", padding: "26px 34px", boxSizing: "border-box", fontFamily: PIXEL, fontSize: 34, lineHeight: 1.5, color }}>
    {who && <div style={{ position: "absolute", left: 30, top: -30, background: "#fff", color: "#0B0B18", fontSize: 22, padding: "6px 14px" }}>{who}</div>}
    {typed(t, at, text, 34)}
    <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0 }}> ▼</span>
  </div>
);
// the boss: an original card-shaped creature
const Boss: React.FC<{ t: number; hit: boolean; label: string }> = ({ t, hit, label }) => {
  const bob = Math.sin(t * 3) * 10;
  const mouth = Math.abs(Math.sin(t * 6)) * 14;
  return (
    <svg width={520} height={520} viewBox="0 0 520 520" style={{ overflow: "visible", filter: hit ? "brightness(3)" : "none", transform: `translateY(${bob}px)` }}>
      <ellipse cx={260} cy={500} rx={190} ry={22} fill="rgba(0,0,0,.35)" />
      {/* horns */}
      <path d="M 120 120 L 80 20 L 170 95 Z M 400 120 L 440 20 L 350 95 Z" fill="#FFE14D" stroke="#111" strokeWidth={8} />
      {/* card body */}
      <rect x={70} y={90} width={380} height={390} rx={40} fill="#2B2B3A" stroke="#111" strokeWidth={10} />
      <rect x={70} y={170} width={380} height={50} fill="#111" />
      <rect x={110} y={250} width={90} height={66} rx={10} fill="#FFE14D" stroke="#111" strokeWidth={6} />
      {/* eyes */}
      <path d="M 250 270 L 310 250 L 310 300 Z" fill="#fff" stroke="#111" strokeWidth={6} />
      <path d="M 410 270 L 350 250 L 350 300 Z" fill="#fff" stroke="#111" strokeWidth={6} />
      <circle cx={295} cy={280} r={9} fill="#111" /><circle cx={365} cy={280} r={9} fill="#111" />
      {/* grin */}
      <path d={`M 140 360 Q 260 ${420 + mouth} 400 360 Z`} fill="#111" />
      {[170, 210, 250, 290, 330, 370].map((x) => <path key={x} d={`M ${x} 366 l 14 22 l 14 -22 Z`} fill="#fff" />)}
      <text x={260} y={150} textAnchor="middle" fontFamily={PIXEL} fontSize={26} fill="#FFE14D">{label}</text>
      {/* arms */}
      <path d={`M 70 300 Q 10 ${300 + Math.sin(t * 4) * 30} 30 380`} stroke="#2B2B3A" strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d={`M 450 300 Q 510 ${300 - Math.sin(t * 4) * 30} 490 380`} stroke="#2B2B3A" strokeWidth={34} fill="none" strokeLinecap="round" />
    </svg>
  );
};
const Dmg: React.FC<{ t: number; at: number; text: string; color?: string; x: number; y: number; size?: number }> = ({ t, at, text, color = C.red, x, y, size = 64 }) =>
  t < at || t > at + 1.6 ? null : (
    <div style={{ position: "absolute", left: x, top: y - p(t, at, 1.2) * 90, fontFamily: PIXEL, fontSize: size, color, textShadow: "6px 6px 0 #000", opacity: 1 - p(t, at + 1.1, 0.4), transform: `scale(${popIn(t, at, 0.25)})`, whiteSpace: "nowrap" }}>{text}</div>
  );

export const BossBattle: React.FC = () => {
  const t = useT();
  const paid = B.emiAt.filter((a) => t >= a).length;
  const extra = meter796(t);
  const crit = t > B.rupees - 0.05 && t < B.rupees + 0.15;
  const sh = shake(t, B.rupees, 26);
  const sh2 = shake(t, B.catchQ, 14);
  const paused = t >= B.end && t < B.story;
  const story = t >= B.story;
  const wallet = 1 - paid / 6 * 0.5 - (extra / 796) * 0.06; // HP: the price is the expected cost, the extra is the hit
  return (
    <AbsoluteFill style={{ background: SKY, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x + sh2.x}px, ${sh.y + sh2.y}px)` }}>
        {/* pixel hills and ground */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 620, height: 120, background: "repeating-linear-gradient(90deg,#3B2A5A 0 120px,#45306A 120px 240px)", clipPath: "polygon(0 60%,8% 20%,16% 55%,25% 10%,36% 50%,48% 15%,60% 60%,72% 5%,84% 45%,94% 15%,100% 40%,100% 100%,0 100%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, bottom: 0, background: "repeating-linear-gradient(90deg,#2F7A3E 0 48px,#2A6E38 48px 96px)", borderTop: "12px solid #57B04B" }} />
        {Array.from({ length: 30 }, (_, i) => <div key={i} style={{ position: "absolute", left: (i * 157) % 1920, top: 40 + ((i * 89) % 480), width: 6, height: 6, background: "#fff", opacity: 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i)) }} />)}

        {/* Rahul, the player */}
        <div style={{ position: "absolute", left: 220, top: 250, transform: `translateX(${crit ? -30 : 0}px)`, filter: crit ? "brightness(2) sepia(1) hue-rotate(-50deg)" : "none" }}>
          <Actor t={t} look={RAHUL} width={380} keys={[[0, "neutral"], [B.checked, "thumbsUp"], [B.why, "neutral"], [B.rupees, "shocked"], [B.end, "confused"], [B.story, "neutral"], [B.tag + 1.5, "thumbsUp"], [B.addup, "confused"], [B.catchQ, "shocked"]]} />
        </div>
        {/* the boss */}
        <div style={{ position: "absolute", left: 1180, top: 180, transform: `scale(${popIn(t, 0.2, 0.6)}) translateX(${t > B.rupees - 0.4 && t < B.rupees ? -120 * Math.sin(p(t, B.rupees - 0.4, 0.4) * Math.PI) : 0}px)` }}>
          <Boss t={t} hit={false} label={story ? "NO COST EMI" : "ZERO INT.*"} />
        </div>
        {/* hits on the wallet */}
        {B.emiAt.map((a, i) => <Dmg key={i} t={t} at={a} text="-₹16,667" color={C.paper} x={300} y={300} size={40} />)}
        <Dmg t={t} at={B.price} text="= PRICE ✓" color={C.green} x={300} y={240} size={44} />
        <Dmg t={t} at={B.rupees} text="CRIT! -₹796" x={180} y={260} size={84} />
        {crit && <AbsoluteFill style={{ background: "#fff", opacity: 0.6 }} />}

        {/* HUD */}
        <Bar x={80} y={60} w={720} label="RAHUL'S WALLET" k={wallet} value={`-₹${((paid === 6 ? 100000 : paid * 16667) + Math.round(extra)).toLocaleString("en-IN")}`} color={C.green} flash={crit} />
        <Bar x={1120} y={60} w={720} label={story ? "BOSS · LV 6" : "BOSS · ???"} k={1} value="HP ???" color={C.red} />
      </AbsoluteFill>

      {/* dialog, by beat */}
      {t < B.why && <Dialog t={t} at={0.1} who="BATTLE" text={t < B.six ? "A wild offer appears! ZERO INTEREST*" : "It uses SIX EMIs! You pay the price. Fair."} />}
      {t >= B.why && t < B.end && <Dialog t={t} at={B.why} who="???" color={t > B.rupees ? C.red : C.paper} text="The boss used a hidden move. You never agreed to this!" />}
      {story && t < B.store && <Dialog t={t} at={B.story} who="FLASHBACK · LEVEL 1" text={t < B.tag ? "Quest: buy a phone. ₹1,00,000." : "Item found: green tag. No Cost EMI. 6 months."} />}
      {t >= B.store && t < B.bigzero && <Dialog t={t} at={B.sir} who="SHOPKEEPER" text="Sir, same price, just in instalments." />}
      {t >= B.bigzero && t < B.catchQ && <Dialog t={t} at={B.bigzero} who="BOSS STATS" text={t < B.addup ? "INTEREST: 0" : `COMBO x${Math.min(6, Math.max(1, Math.floor((t - B.addup - 0.4) / 0.4) + 1))} ... ≈ ₹1,00,000`} />}
      {/* the salesperson's portrait */}
      <Win t={t} a={B.store} b={B.bigzero}>
        <div style={{ position: "absolute", left: 120, top: 560, width: 220, height: 220, background: "#0B0B18", border: "8px solid #fff", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: -30, top: 10 }}><Actor t={t} look={SALES} width={280} keys={[[0, "explain"]]} talk={[[44.3, 46.85]]} /></div>
        </div>
      </Win>

      {/* PAUSE: Nikhil, the in-game guide */}
      {paused && (
        <AbsoluteFill style={{ background: "rgba(8,6,20,.82)", opacity: p(t, B.end, 0.2) }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: PIXEL, fontSize: 72, color: C.highlighter }}>II PAUSED</div>
          <div style={{ position: "absolute", left: 120, top: 240 }}><Actor t={t} look={NIKHIL} width={480} keys={[[0, "explain"], [B.three, "explain"], [B.question, "thumbsUp"]]} talk /></div>
          <div style={{ position: "absolute", left: 720, top: 250, width: 1080, border: "8px solid #fff", background: "#0B0B18", padding: 40, fontFamily: PIXEL, color: C.paper, fontSize: 32, lineHeight: 2 }}>
            <div style={{ color: C.highlighter }}>BOSS MOVES</div>
            {["#1 ??? · EASIEST", "#2 ??? · HARDER", "#3 ??? · HARDEST"].map((s, i) => <div key={s} style={{ opacity: t >= B.costAt[i] ? 1 : 0 }}>{t >= B.costAt[i] && t < B.costAt[i] + 0.5 ? "▶ " : "  "}{s}</div>)}
            <div style={{ color: C.green, marginTop: 20, opacity: t >= B.question ? 1 : 0, transform: `scale(${popIn(t, B.question, 0.3)})`, transformOrigin: "left" }}>★ SECRET ITEM: 1 QUESTION</div>
          </div>
          <div style={{ position: "absolute", left: 720, bottom: 90, fontFamily: PIXEL, fontSize: 26, color: C.paperDim }}>{typed(t, B.end + 0.2, "Guide: where did ₹796 come from?", 30)}</div>
        </AbsoluteFill>
      )}
      {/* catch: continue screen */}
      {t >= B.catchQ && (
        <AbsoluteFill style={{ background: "rgba(8,6,20,.78)", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: p(t, B.catchQ, 0.2) }}>
          <div style={{ fontFamily: PIXEL, fontSize: 84, color: C.highlighter, transform: `scale(${popIn(t, B.catchQ + 0.1, 0.4)})` }}>WHERE'S THE CATCH?</div>
          <div style={{ fontFamily: PIXEL, fontSize: 34, color: C.paper, marginTop: 40, opacity: Math.floor(t * 2) % 2 ? 1 : 0.2 }}>CONTINUE? ▶ YES</div>
        </AbsoluteFill>
      )}
      {/* scanlines */}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(180deg, rgba(0,0,0,.18) 0 2px, transparent 2px 5px)", pointerEvents: "none" }} />
      <Grain opacity={0.06} />
      <Vignette strength={0.45} />
      <Soundtrack cues={baseCues([...B.emiAt.map((a): Cue => [a, "pop", 0.5]), [B.rupees, "slam", 0.7], [B.end, "stamp", 0.5], [B.catchQ, "ding", 0.5]])} />
      <EndSlate t={t} id="N" name="Boss battle" line="Rahul's wallet vs the offer: every charge is a hit you see land." />
    </AbsoluteFill>
  );
};

