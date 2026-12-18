// O · Two Rahuls: split screen. Left-Rahul signs the offer, Right-Rahul reads the fine print. Same story,
// two timelines, two ₹ meters. Nikhil referees from the middle.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, Grain, Vignette, Soundtrack, shake, inr, Cue } from "./shared";
import { B, C, F, HAND, Actor, baseCues, EndSlate, meter796, Phone, PoseKey } from "./lib";
import { NIKHIL, RAHUL } from "./characters/Person";

const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", background: C.paper, borderRadius: 20, padding: 26, boxShadow: "0 24px 50px rgba(0,0,0,.45)", fontFamily: F.body, color: C.ink, ...style }}>{children}</div>
);
const Meter: React.FC<{ label: string; value: string; color: string; note?: React.ReactNode }> = ({ label, value, color, note }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: 30, fontFamily: F.mono, color: C.paper }}>
    <div style={{ fontSize: 24, opacity: 0.75, letterSpacing: 3 }}>{label}</div>
    <div style={{ fontFamily: F.headline, fontSize: 70, color, lineHeight: 1.05 }}>{value}</div>
    {note && <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 36, color: C.green }}>{note}</div>}
  </div>
);

export const TwoRahuls: React.FC = () => {
  const t = useT();
  const emis = B.emiAt.filter((a) => t >= a).length;
  const base = emis === 6 ? 100000 : emis * 16667;
  const extra = Math.round(meter796(t));
  const story = t >= B.story;
  const sum = Math.min(6, Math.max(0, Math.floor((t - B.addup - 0.4) / 0.4) + 1));
  const sh = shake(t, B.rupees, 16);
  const splitIn = p(t, 0, 0.6);
  const leftKeys: PoseKey[] = [[0, "neutral"], [B.checked, "thumbsUp"], [B.why, "neutral"], [B.rupees, "shocked"], [B.end, "confused"], [B.story, "neutral"], [B.tag + 1.5, "thumbsUp"], [B.addup, "thumbsUp"], [B.catchQ, "confused"]];
  const rightKeys: PoseKey[] = [[0, "neutral"], [B.interest, "explain"], [B.why, "neutral"], [B.statement, "explain"], [B.end, "neutral"], [B.question, "thumbsUp"], [B.story, "neutral"], [B.nce, "explain"], [B.addup, "confused"], [B.catchQ, "explain"]];
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      {/* LEFT: the Rahul who signs */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1080, overflow: "hidden", background: "radial-gradient(ellipse at 50% 70%, #5A3520, #2A170D 75%)", transform: `translate(${(1 - splitIn) * -960 + sh.x}px, ${sh.y}px)` }}>
        <Meter label="RAHUL WHO SIGNS · PAYS" value={`₹${inr(base + extra)}`} color={extra > 0 ? C.red : C.paper} />
        <div style={{ position: "absolute", left: 10, top: 330 }}><Actor t={t} look={RAHUL} width={360} keys={leftKeys} /></div>
        {/* props */}
        {t < B.why && (
          <Card style={{ left: 400, top: 330, width: 380, transform: `rotate(-3deg) scale(${popIn(t, 0.3, 0.4)})` }}>
            <div style={{ fontFamily: F.headline, fontSize: 56, lineHeight: 1 }}>ZERO<br />INTEREST*</div>
            <div style={{ fontWeight: 800, fontSize: 30, marginTop: 14, color: "#1F7A4A", opacity: p(t, B.checked, 0.3) }}>Signed ✓</div>
          </Card>
        )}
        {t >= B.why && t < B.end && (
          <Card style={{ left: 390, top: 330, width: 420, transform: `scale(${popIn(t, B.why, 0.35)})` }}>
            <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 26 }}>CARD STATEMENT</div>
            <div style={{ fontFamily: F.headline, fontSize: 90, color: C.red, marginTop: 10, opacity: p(t, B.seven, 0.2) }}>+₹{extra}</div>
            <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 40, color: C.red, opacity: p(t, B.never, 0.3) }}>never agreed to this?!</div>
          </Card>
        )}
        {story && t < B.bigzero && (
          <Phone w={280} style={{ left: 440, top: 250, transform: `rotate(4deg) translateY(${(1 - p(t, B.app, 0.4)) * 700}px)` }}>
            <div style={{ padding: "60px 22px", fontFamily: F.body }}>
              <div style={{ height: 200, background: "#EEE9DD", borderRadius: 14 }} />
              <div style={{ fontFamily: F.headline, fontSize: 42, marginTop: 14 }}>₹1,00,000</div>
              <div style={{ display: "inline-block", marginTop: 10, background: C.green, fontWeight: 800, fontSize: 24, padding: "4px 10px", borderRadius: 8, transform: `scale(${popIn(t, B.tag + 1.5, 0.3)})` }}>No Cost EMI</div>
              <div style={{ marginTop: 20, background: C.ink, color: C.paper, textAlign: "center", fontWeight: 800, fontSize: 26, padding: 14, borderRadius: 12, transform: `scale(${t > B.feels && t < B.feels + 0.3 ? 0.92 : 1})` }}>{t > B.feels ? "Ordered ✓" : "Buy now"}</div>
            </div>
          </Phone>
        )}
        {t >= B.bigzero && (
          <div style={{ position: "absolute", left: 400, top: 300, fontFamily: F.headline, color: C.paper }}>
            <div style={{ fontSize: 220, lineHeight: 1, opacity: 1 - p(t, B.addup, 0.2), transform: `scale(${popIn(t, B.bigzero + 0.9, 0.4)})` }}>0</div>
            {t > B.addup && t < B.catchQ && <div style={{ position: "absolute", top: 0, fontFamily: F.mono, fontSize: 40, whiteSpace: "nowrap" }}>{Array.from({ length: sum }, (_, i) => <div key={i}>+ ₹16,667</div>)}<div style={{ fontFamily: F.headline, fontSize: 50, color: C.green, opacity: p(t, 52.7, 0.3) }}>≈ ₹1 lakh. Free! 🎉</div></div>}
          </div>
        )}
      </div>

      {/* RIGHT: the Rahul who reads */}
      <div style={{ position: "absolute", left: 960, top: 0, width: 960, height: 1080, overflow: "hidden", background: "radial-gradient(ellipse at 50% 70%, #1E3B55, #0D1A27 75%)", transform: `translateX(${(1 - splitIn) * 960}px)` }}>
        <Meter label="RAHUL WHO READS · KNOWS" value={`₹${inr(base)}${extra > 0 ? ` + ₹${extra}` : ""}`} color={C.paper} note={t > B.rupees && t < B.story ? "spotted before signing ✓" : undefined} />
        <div style={{ position: "absolute", left: 590, top: 330 }}><Actor t={t} look={RAHUL} width={360} flip keys={rightKeys} /></div>
        {t < B.why && (
          <Card style={{ left: 190, top: 330, width: 380, transform: `rotate(3deg) scale(${popIn(t, 0.3, 0.4)})` }}>
            <div style={{ fontFamily: F.headline, fontSize: 56, lineHeight: 1 }}>ZERO<br />INTEREST<span style={{ background: C.highlighter, padding: "0 6px" }}>*</span></div>
            <div style={{ fontWeight: 800, fontSize: 30, marginTop: 14, opacity: p(t, B.checked, 0.3) }}>Reading the * first…</div>
          </Card>
        )}
        {t >= B.why && t < B.end && (
          <Card style={{ left: 170, top: 330, width: 420, transform: `scale(${popIn(t, B.why, 0.35)})` }}>
            <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 26 }}>TERMS · PAGE 2</div>
            {[0.9, 0.7, 0.85].map((w, i) => <div key={i} style={{ height: 16, width: `${w * 100}%`, background: "#D9D3C3", marginTop: 14 }} />)}
            <div style={{ marginTop: 14, fontFamily: F.mono, fontWeight: 700, fontSize: 34, background: `linear-gradient(90deg, ${C.highlighter} ${p(t, B.statement, 0.6) * 100}%, transparent 0)`, padding: "4px 8px" }}>₹796 · see clause</div>
            {[0.8, 0.6].map((w, i) => <div key={i} style={{ height: 16, width: `${w * 100}%`, background: "#D9D3C3", marginTop: 14 }} />)}
          </Card>
        )}
        {t >= B.end && t < B.story && (
          <Card style={{ left: 170, top: 300, width: 420 }}>
            <div style={{ fontFamily: F.headline, fontSize: 40 }}>Checklist</div>
            {["Cost #1 · easiest", "Cost #2 · harder", "Cost #3 · hardest", "Ask the 1 question"].map((s, i) => {
              const at = i < 3 ? B.costAt[i] : B.question;
              return <div key={s} style={{ fontFamily: HAND, fontWeight: 700, fontSize: 36, marginTop: 8, opacity: t >= at ? 1 : 0.2, color: i === 3 ? "#1F7A4A" : C.ink }}>{t >= at + 0.2 ? "☑" : "☐"} {s}</div>;
            })}
          </Card>
        )}
        {story && t < B.bigzero && (
          <Phone w={280} style={{ left: 240, top: 250, transform: `rotate(-4deg) translateY(${(1 - p(t, B.app, 0.4)) * 700}px)` }}>
            <div style={{ padding: "60px 22px", fontFamily: F.body }}>
              <div style={{ height: 200, background: "#EEE9DD", borderRadius: 14 }} />
              <div style={{ fontFamily: F.headline, fontSize: 42, marginTop: 14 }}>₹1,00,000</div>
              <div style={{ display: "inline-block", marginTop: 10, background: C.green, fontWeight: 800, fontSize: 24, padding: "4px 10px", borderRadius: 8, transform: `scale(${popIn(t, B.tag + 1.5, 0.3)})`, outline: t > B.nce ? `6px solid ${C.highlighter}` : "none", outlineOffset: 6 }}>No Cost EMI</div>
              <div style={{ marginTop: 20, fontFamily: HAND, fontWeight: 700, fontSize: 30, color: C.ink, opacity: p(t, B.feels, 0.3) }}>What does it cost me? 🤔</div>
            </div>
          </Phone>
        )}
        {t >= B.bigzero && (
          <div style={{ position: "absolute", left: 220, top: 300, fontFamily: F.headline, color: C.paper }}>
            <div style={{ fontSize: 220, lineHeight: 1, opacity: 1 - p(t, B.addup, 0.2), transform: `scale(${popIn(t, B.bigzero + 0.9, 0.4)})` }}>0<span style={{ fontSize: 120, color: C.highlighter }}>*</span></div>
            {t > B.addup && t < B.catchQ && <div style={{ position: "absolute", top: 0, fontFamily: F.mono, fontSize: 40, whiteSpace: "nowrap" }}>{Array.from({ length: sum }, (_, i) => <div key={i}>+ ₹16,667</div>)}<div style={{ fontFamily: F.headline, fontSize: 50, color: C.highlighter, opacity: p(t, 52.7, 0.3) }}>≈ ₹1 lakh… and?</div></div>}
          </div>
        )}
      </div>

      {/* the divider, VS badge and the salesperson's line across both */}
      <div style={{ position: "absolute", left: 954, top: 0, width: 12, height: 1080 * splitIn, background: C.highlighter }} />
      <div style={{ position: "absolute", left: 960 - 60, top: 150, width: 120, height: 120, borderRadius: 60, background: C.highlighter, color: C.ink, fontFamily: F.headline, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${popIn(t, 0.5, 0.4)}) rotate(${Math.sin(t * 2) * 6}deg)` }}>VS</div>
      {t >= B.store && t < B.bigzero && (
        <div style={{ position: "absolute", left: 360, right: 360, top: 138, background: C.paper, borderRadius: 30, padding: "24px 30px", textAlign: "center", fontFamily: F.headline, fontSize: 46, color: C.ink, boxShadow: "0 20px 40px rgba(0,0,0,.5)", transform: `scale(${popIn(t, B.sir - 0.2, 0.35)})` }}>“Sir, same price, just in instalments.”</div>
      )}
      {t >= B.three && t < B.question && (
        <div style={{ position: "absolute", left: 560, right: 560, top: 180, background: C.ink, border: `5px solid ${C.highlighter}`, borderRadius: 20, padding: 18, textAlign: "center", fontFamily: F.headline, fontSize: 42, color: C.highlighter, transform: `scale(${popIn(t, B.three, 0.3)})` }}>3 HIDDEN COSTS</div>
      )}
      {/* Nikhil, referee in the middle */}
      <div style={{ position: "absolute", left: 960 - 140, top: 790, transform: `translateY(${(1 - p(t, 0.8, 0.5)) * 500}px)` }}>
        <Actor t={t} look={NIKHIL} width={280} keys={[[0, "explain"], [B.rupees, "shocked"], [B.end, "explain"], [B.question, "thumbsUp"], [B.story, "explain"], [B.addup, "confused"], [B.catchQ, "explain"]]} talk />
      </div>
      {t >= B.catchQ && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", transform: `scale(${popIn(t, B.catchQ + 0.2, 0.4)})` }}>
          <span style={{ fontFamily: F.headline, fontSize: 96, color: C.ink, background: C.highlighter, padding: "6px 36px", borderRadius: 16 }}>Where's the catch?</span>
        </div>
      )}
      <Grain opacity={0.08} />
      <Vignette strength={0.35} />
      <Soundtrack cues={baseCues([[0.05, "whoosh", 0.5], [B.statement, "marker", 0.4], [B.question, "ding", 0.4]] as Cue[])} />
      <EndSlate t={t} id="O" name="Two Rahuls" line="Split screen: the Rahul who signs vs the Rahul who reads." />
    </AbsoluteFill>
  );
};
