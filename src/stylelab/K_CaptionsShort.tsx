// K · Captions: a 9:16 Short with sound-off, word-by-word captions (the active word gets the highlighter),
// a source tag and simple character scenes behind. Captions are a layer: they can sit on any style.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, Grain, Vignette, Soundtrack, shake } from "./shared";
import { B, C, F, Actor, baseCues, EndSlate, WORDS, meter796, Phone, Row, Win } from "./lib";
import { NIKHIL, RAHUL, SALES } from "./characters/Person";

// group words into short caption chunks: max 3 words, break on pauses
type Chunk = { a: number; words: [string, number, number][] };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: [string, number, number][] = [];
  WORDS.forEach((w, i) => {
    const gap = i > 0 ? w[1] - WORDS[i - 1][2] : 0;
    if (cur.length && (cur.length >= 3 || gap > 0.3)) { out.push({ a: cur[0][1], words: cur }); cur = []; }
    cur.push(w);
  });
  if (cur.length) out.push({ a: cur[0][1], words: cur });
  return out;
})();
const KEY = /^(zero|interest|six|seven|hundred|ninety-six|rupees|never|three|costs|hardest|question|counter|lakh|green|tag|no-cost|no|cost|emi|emis|catch|big|same|price)$/i;

const Captions: React.FC<{ t: number }> = ({ t }) => {
  let i = CHUNKS.findIndex((c, j) => t >= c.a && (j === CHUNKS.length - 1 || t < CHUNKS[j + 1].a));
  if (i < 0 || t > 55.1) return null;
  const ch = CHUNKS[i];
  const k = popIn(t, ch.a, 0.25);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1160, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 22px", transform: `scale(${0.85 + 0.15 * k})` }}>
      {ch.words.map(([w, a], j) => {
        const on = t >= a;
        const active = on && (j === ch.words.length - 1 || t < ch.words[j + 1][1]);
        const hot = KEY.test(w.replace(/[^a-z-]/gi, ""));
        return (
          <span key={j} style={{ position: "relative", fontFamily: F.headline, fontSize: 104, lineHeight: 1.1, textTransform: "uppercase", color: active ? C.ink : hot ? C.highlighter : C.paper, opacity: on ? 1 : 0.35, WebkitTextStroke: active ? undefined : "4px #000", paintOrder: "stroke fill", textShadow: active ? undefined : "0 8px 24px rgba(0,0,0,.6)" }}>
            {active && <span style={{ position: "absolute", left: -14, right: -14, top: 6, bottom: 2, background: C.highlighter, borderRadius: 14, transform: `scale(${0.8 + 0.2 * p(t, a, 0.1)}) rotate(-2deg)`, zIndex: -1 }} />}
            <span style={{ position: "relative" }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

export const CaptionsShort: React.FC = () => {
  const t = useT();
  const sh = shake(t, B.rupees, 18);
  const scene = (a: number) => 1 + (t - a) * 0.012;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #2A2430 0%, #141217 60%, #0B0A0D 100%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        {/* 1 · the ad, Rahul checks */}
        <Win t={t} a={0} b={B.why}>
          <AbsoluteFill style={{ transform: `scale(${scene(0)})` }}>
            <div style={{ position: "absolute", left: 90, top: 300 }}><Actor t={t} look={RAHUL} width={460} keys={[[0, "neutral"], [B.checked, "thumbsUp"], [B.six, "neutral"], [B.zero2, "thumbsUp"]]} /></div>
            <Phone w={400} style={{ left: 600, top: 260, transform: "rotate(5deg)" }}>
              <div style={{ padding: "80px 26px", fontFamily: F.body, color: C.ink }}>
                <div style={{ background: C.highlighter, fontFamily: F.headline, fontSize: 34, padding: "6px 12px", display: "inline-block" }}>ZERO INTEREST*</div>
                <div style={{ fontWeight: 800, fontSize: 26, margin: "20px 0 8px" }}>6 EMIs</div>
                {B.emiAt.map((a, i) => <div key={i} style={{ opacity: p(t, a, 0.15) }}><Row l={`${i + 1}`} r="₹16,667" size={24} /></div>)}
                <div style={{ fontFamily: F.headline, fontSize: 44, marginTop: 14, opacity: p(t, B.price, 0.2) }}>₹1,00,000 ✓</div>
              </div>
            </Phone>
          </AbsoluteFill>
        </Win>
        {/* 2 · the statement */}
        <Win t={t} a={B.why} b={B.end}>
          <AbsoluteFill style={{ transform: `scale(${scene(B.why)})` }}>
            <div style={{ position: "absolute", left: 90, right: 90, top: 260, background: C.paper, borderRadius: 24, padding: 44 }}>
              <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 36 }}>CARD STATEMENT</div>
              <div style={{ marginTop: 20 }}><Row l="EMI 1/6" r="₹16,667" size={36} /><Row l="Interest" r="₹0" size={36} /></div>
              <div style={{ fontFamily: F.headline, fontSize: 200, color: C.red, textAlign: "center", marginTop: 20, transform: `scale(${t > B.rupees ? popIn(t, B.rupees, 0.3) : 1})` }}>+₹{Math.round(meter796(t))}</div>
            </div>
          </AbsoluteFill>
        </Win>
        {/* 3 · Nikhil promises the three costs */}
        <Win t={t} a={B.end} b={B.story}>
          <AbsoluteFill style={{ transform: `scale(${scene(B.end)})` }}>
            <div style={{ position: "absolute", left: 300, top: 200 }}><Actor t={t} look={NIKHIL} width={500} keys={[[0, "explain"], [B.where, "neutral"], [B.three, "explain"], [B.question, "thumbsUp"]]} talk /></div>
            {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 110 + i * 300, top: 250, width: 240, height: 120, borderRadius: 20, background: i === 2 ? "#FFC94D" : C.highlighter, fontFamily: F.headline, fontSize: 50, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${popIn(t, B.costAt[i], 0.35)})` }}>#{i + 1}</div>)}
          </AbsoluteFill>
        </Win>
        {/* 4 · the shopping app */}
        <Win t={t} a={B.story} b={B.store}>
          <AbsoluteFill style={{ transform: `scale(${scene(B.story)})` }}>
            <Phone w={520} style={{ left: 280, top: 180 }}>
              <div style={{ padding: "90px 34px", fontFamily: F.body, color: C.ink }}>
                <div style={{ fontWeight: 800, fontSize: 30, color: "#777" }}>Shopping app</div>
                <div style={{ height: 380, background: "#EEE9DD", borderRadius: 20, margin: "20px 0", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 150, height: 290, borderRadius: 26, background: "#1B1B20" }} /></div>
                <div style={{ fontFamily: F.headline, fontSize: 70, opacity: p(t, B.lakh, 0.3) }}>₹1,00,000</div>
                <div style={{ display: "inline-block", marginTop: 14, background: C.green, fontWeight: 800, fontSize: 38, padding: "8px 18px", borderRadius: 10, transform: `scale(${popIn(t, B.tag + 1.5, 0.35)})` }}>No Cost EMI</div>
              </div>
            </Phone>
          </AbsoluteFill>
        </Win>
        {/* 5 · the salesperson */}
        <Win t={t} a={B.store} b={B.bigzero}>
          <AbsoluteFill style={{ transform: `scale(${scene(B.store)})` }}>
            <div style={{ position: "absolute", left: 60, top: 260 }}><Actor t={t} look={SALES} width={480} keys={[[0, "neutral"], [B.sir, "explain"]]} talk={[[44.3, 46.85]]} /></div>
            <div style={{ position: "absolute", left: 560, top: 300 }}><Actor t={t} look={RAHUL} width={460} flip keys={[[0, "neutral"], [B.sir, "thumbsUp"]]} /></div>
          </AbsoluteFill>
        </Win>
        {/* 6 · the zero, the sum */}
        <Win t={t} a={B.bigzero} b={B.catchQ}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", fontFamily: F.headline, color: C.highlighter, fontSize: 560, lineHeight: 1, transform: `scale(${popIn(t, B.bigzero + 0.9, 0.4)})`, opacity: 1 - p(t, B.addup, 0.2) }}>0</div>
          <div style={{ position: "absolute", left: 160, top: 260, fontFamily: F.mono, fontSize: 64, color: C.paper, opacity: p(t, B.addup, 0.2) }}>
            {B.emiAt.map((a, i) => <div key={i} style={{ opacity: t >= B.addup + 0.4 + (a - 3.36) * 0.8 ? 1 : 0 }}>+ ₹16,667</div>)}
            <div style={{ fontWeight: 700, color: C.highlighter, borderTop: `5px solid ${C.paper}`, marginTop: 10, opacity: p(t, 52.8, 0.2) }}>≈ ₹1,00,000</div>
          </div>
        </Win>
        {/* 7 · the catch */}
        <Win t={t} a={B.catchQ} b={60}>
          <div style={{ position: "absolute", left: 290, top: 200, transform: `scale(${popIn(t, B.catchQ, 0.4)})` }}><Actor t={t} look={NIKHIL} width={500} keys={[[0, "shocked"]]} /></div>
        </Win>
      </AbsoluteFill>

      {/* source tag + progress bar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 12, background: "rgba(255,255,255,.12)" }}><div style={{ height: "100%", width: `${Math.min(1, t / 55.1) * 100}%`, background: C.highlighter }} /></div>
      <div style={{ position: "absolute", left: 60, top: 70, fontFamily: F.mono, fontWeight: 700, fontSize: 30, color: C.paper, background: "rgba(0,0,0,.55)", border: "2px solid rgba(255,255,255,.25)", padding: "10px 18px", borderRadius: 10 }}>EXAMPLE FIGURES · ₹1 LAKH PHONE</div>
      <div style={{ position: "absolute", right: 60, top: 70, fontFamily: F.headline, fontSize: 34, color: C.ink, background: C.highlighter, padding: "8px 18px", borderRadius: 10 }}>@TheRupeeEffect</div>
      <Captions t={t} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, textAlign: "center", fontFamily: F.body, fontWeight: 800, fontSize: 38, color: C.paper, opacity: p(t, B.catchQ + 0.3, 0.3) }}>Full breakdown on YouTube, link in bio.</div>
      <Grain opacity={0.08} />
      <Vignette strength={0.35} />
      <Soundtrack cues={baseCues()} />
      <EndSlate t={t} id="K" name="Captions" line="Sound-off captions for Shorts. Works on top of any style." />
    </AbsoluteFill>
  );
};
