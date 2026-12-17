// F · Visual Investigation: a true-crime documentary. Hard cuts between lit evidence on a dark desk,
// red marker circles, EXHIBIT stamps, a typewriter caption, a witness transcript and a suspect line-up.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, Grain, Vignette, Soundtrack, shake } from "./shared";
import { B, C, F, HAND, Actor, baseCues, EndSlate, Row, Draw, meter796 } from "./lib";
import { NIKHIL, RAHUL } from "./characters/Person";

const DESK = "radial-gradient(ellipse at 50% 45%, #3A3530 0%, #1A1816 55%, #0B0B0C 100%)";

// a shot: hard cut in with a white flash, slow push while it holds
const Shot: React.FC<{ t: number; a: number; b: number; children: React.ReactNode; push?: number; ox?: string; oy?: string }> = ({ t, a, b, children, push = 0.025, ox = "50%", oy = "50%" }) => {
  if (t < a || t >= b) return null;
  return (
    <AbsoluteFill style={{ background: DESK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1.04 + (t - a) * push})`, transformOrigin: `${ox} ${oy}` }}>{React.Children.toArray(children).filter((c) => !(React.isValidElement(c) && c.type === Caption))}</AbsoluteFill>
      {React.Children.toArray(children).filter((c) => React.isValidElement(c) && c.type === Caption)}
      <AbsoluteFill style={{ background: "#fff", opacity: Math.max(0, 0.85 - (t - a) * 8) }} />
    </AbsoluteFill>
  );
};
const Doc: React.FC<{ x: number; y: number; w: number; r?: number; children: React.ReactNode; bg?: string; pad?: number }> = ({ x, y, w, r = 0, children, bg = "#EDE7D6", pad = 44 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, padding: pad, background: bg, transform: `rotate(${r}deg)`, boxShadow: "0 40px 80px rgba(0,0,0,.7), 0 0 0 1px rgba(0,0,0,.2)", boxSizing: "border-box" }}>{children}</div>
);
const Exhibit: React.FC<{ t: number; at: number; label: string; x: number; y: number; r?: number }> = ({ t, at, label, x, y, r = -8 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg) scale(${t < at ? 0 : 1 + 1.5 * (1 - p(t, at, 0.18))})`, opacity: t < at ? 0 : 0.92, border: `7px solid ${C.red}`, color: C.red, fontFamily: F.mono, fontWeight: 700, fontSize: 52, padding: "6px 22px", letterSpacing: 4, whiteSpace: "nowrap", mixBlendMode: "multiply" }}>{label}</div>
);
// red marker ring drawn by hand
const Ring: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number }> = ({ t, at, x, y, w, h }) => (
  <svg width={w + 60} height={h + 60} style={{ position: "absolute", left: x - 30, top: y - 30, overflow: "visible" }}>
    <Draw t={t} at={at} dur={0.45} w={9} stroke={C.red} d={`M ${w * 0.6} 26 C ${w + 50} 14 ${w + 60} ${h + 40} ${w * 0.5} ${h + 36} C -10 ${h + 30} -4 20 ${w * 0.7} 20`} />
  </svg>
);
const Type: React.FC<{ t: number; at: number; text: string; cps?: number; style?: React.CSSProperties }> = ({ t, at, text, cps = 28, style }) => {
  const n = Math.max(0, Math.floor((t - at) * cps));
  return <span style={style}>{text.slice(0, n)}{n < text.length && t >= at && Math.floor(t * 4) % 2 ? "▌" : ""}</span>;
};
// lower-third caption, typed
const Caption: React.FC<{ t: number; at: number; kicker: string; text: string }> = ({ t, at, kicker, text }) => (
  <div style={{ position: "absolute", left: 90, bottom: 120, fontFamily: F.mono, color: C.paper, textShadow: "0 3px 12px #000" }}>
    <div style={{ fontSize: 26, color: C.highlighter, letterSpacing: 5, opacity: p(t, at, 0.2) }}>{kicker}</div>
    <div style={{ fontSize: 44, fontWeight: 700, marginTop: 8 }}><Type t={t} at={at + 0.15} text={text} /></div>
  </div>
);
const Hud: React.FC<{ t: number }> = ({ t }) => {
  const s = Math.floor(t);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70, background: "#000" }} />
      <div style={{ position: "absolute", right: 80, top: 96, fontFamily: F.mono, fontSize: 28, color: C.paper, opacity: 0.8, display: "flex", gap: 14, alignItems: "center" }}>
        <span style={{ width: 18, height: 18, borderRadius: 9, background: C.red, opacity: Math.floor(t * 1.5) % 2 ? 1 : 0.2 }} />
        CASE 01 · 00:{String(s).padStart(2, "0")}:{String(Math.floor((t % 1) * 30)).padStart(2, "0")}
      </div>
    </>
  );
};

export const Investigation: React.FC = () => {
  const t = useT();
  const sh = shake(t, B.rupees, 20);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        {/* EXHIBIT A · the advert */}
        <Shot t={t} a={0} b={B.six - 0.05} ox="40%">
          <Doc x={430} y={250} w={1000} r={-3} bg="#F3EEDD">
            <div style={{ fontFamily: F.mono, fontSize: 28, color: "#6E6658", letterSpacing: 5 }}>NEWSPAPER · FESTIVE SALE</div>
            <div style={{ fontFamily: F.headline, fontSize: 140, lineHeight: 0.92, color: C.ink, marginTop: 16 }}>ZERO<br />INTEREST<span style={{ color: C.ink }}>*</span></div>
            <div style={{ height: 18, background: "#CFC8B5", marginTop: 26, width: "80%" }} />
            <div style={{ height: 18, background: "#CFC8B5", marginTop: 14, width: "60%" }} />
            <Ring t={t} at={B.interest} x={850} y={220} w={110} h={110} />
          </Doc>
          <Exhibit t={t} at={B.checked} label="EXHIBIT A" x={1180} y={640} />
          <Caption t={t} at={0.3} kicker="EXHIBIT A" text="The advert. Zero interest." />
        </Shot>

        {/* EXHIBIT B · the EMI slip */}
        <Shot t={t} a={B.six - 0.05} b={B.why} oy="40%">
          <Doc x={560} y={130} w={800} r={2}>
            <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 34, textAlign: "center", marginBottom: 18 }}>EMI CONFIRMATION</div>
            {B.emiAt.map((a, i) => <div key={i} style={{ opacity: t >= a ? 1 : 0 }}><Row l={`EMI ${i + 1} of 6`} r="₹16,667" size={36} /></div>)}
            <div style={{ borderTop: `4px solid ${C.ink}`, marginTop: 14, paddingTop: 12, opacity: t >= B.price ? 1 : 0 }}><Row l="TOTAL" r="₹1,00,000" bold size={42} /></div>
            <div style={{ position: "absolute", right: 40, bottom: 40, fontFamily: HAND, fontWeight: 700, fontSize: 90, color: C.red, transform: `rotate(-10deg) scale(${popIn(t, B.zero2, 0.3)})` }}>₹0 extra?</div>
          </Doc>
          <Exhibit t={t} at={B.price} label="EXHIBIT B" x={180} y={720} r={6} />
        </Shot>

        {/* EXHIBIT C · the statement, the amount nobody agreed to */}
        <Shot t={t} a={B.why} b={B.end} push={0.015} ox="62%" oy="55%">
          <Doc x={300} y={300} w={1300} r={-1}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 30, color: "#6E6658" }}><span>CREDIT CARD STATEMENT</span><span>PAGE 2 OF 4</span></div>
            <div style={{ marginTop: 26 }}>
              {[["EMI 1/6 · ELECTRONICS", "₹16,667"], ["INTEREST", "₹0.00"], ["FUEL SURCHARGE", "₹0.00"]].map(([l, r]) => <Row key={l} l={l} r={r} size={40} />)}
              <div style={{ marginTop: 8 }}><Row l="██████ ██ ███" r={`₹${Math.round(meter796(t))}`} bold size={46} color={C.red} /></div>
            </div>
            <Ring t={t} at={B.seven} x={1040} y={262} w={200} h={70} />
          </Doc>
          <Exhibit t={t} at={B.rupees} label="UNEXPLAINED" x={1000} y={640} r={-6} />
          <Caption t={t} at={B.why + 0.2} kicker="EXHIBIT C · CARD STATEMENT" text="An amount you never agreed to." />
        </Shot>

        {/* the board: investigator Nikhil sets the case */}
        <Shot t={t} a={B.end} b={B.three} push={0.012}>
          <div style={{ position: "absolute", left: 760, top: 150, width: 1060, height: 720, background: "#2B2620", boxShadow: "inset 0 0 80px #000" }}>
            {[["A", 60, 60, -4], ["B", 380, 90, 3], ["C", 700, 50, -2]].map(([l, x, y, r]) => (
              <div key={l as string} style={{ position: "absolute", left: x as number, top: y as number, width: 280, height: 200, background: "#E8E2D0", transform: `rotate(${r}deg)`, boxShadow: "0 10px 20px #000", fontFamily: F.mono, fontWeight: 700, fontSize: 34, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>EXHIBIT {l}</div>
            ))}
            <div style={{ position: "absolute", left: 140, top: 340, fontFamily: F.headline, fontSize: 80, color: C.paper, lineHeight: 1.05 }}>WHERE DID<br /><span style={{ color: C.red }}>₹796</span> COME FROM?</div>
            <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", background: "radial-gradient(circle at 50% 30%, rgba(255,240,200,.18), transparent 60%)" }} />
          </div>
          <div style={{ position: "absolute", left: 60, top: 140 }}>
            <Actor t={t} look={NIKHIL} keys={[[0, "explain"], [B.where, "neutral"]]} talk width={560} />
          </div>
          <Caption t={t} at={B.end + 0.2} kicker="OPEN QUESTION" text="By the end, you'll know." />
        </Shot>

        {/* the line-up: three costs, easiest to hardest */}
        <Shot t={t} a={B.three} b={B.question} push={0.01}>
          <AbsoluteFill style={{ background: "#1E2024" }}>
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 150 + i * 90, borderTop: "3px solid rgba(244,241,232,.25)", fontFamily: F.mono, fontSize: 24, color: "rgba(244,241,232,.4)", paddingLeft: 30 }}>{`${7 - i * 0.5}'`.replace(".5", "'6")}</div>
            ))}
          </AbsoluteFill>
          {["EASIEST TO SPOT", "HARDER", "HARDEST"].map((lab, i) => {
            const a = B.costAt[i];
            const lit = t >= [B.easiest, B.easiest + 0.7, B.hardest][i];
            return (
              <div key={i} style={{ position: "absolute", left: 230 + i * 520, top: 230, width: 420, opacity: t >= a ? 1 : 0, filter: lit ? "none" : "brightness(.45)" }}>
                <div style={{ height: 470, background: "linear-gradient(180deg,#0C0C0E,#2B2B31)", borderRadius: "200px 200px 20px 20px", boxShadow: "0 0 0 4px rgba(255,255,255,.08)" }} />
                <div style={{ marginTop: -60, marginLeft: 60, width: 300, background: C.paper, fontFamily: F.mono, fontWeight: 700, fontSize: 34, color: C.ink, textAlign: "center", padding: "10px 0" }}>COST #{i + 1}</div>
                <div style={{ marginTop: 16, textAlign: "center", fontFamily: F.mono, fontSize: 30, color: lit ? C.highlighter : C.paperDim }}>{lab}</div>
              </div>
            );
          })}
          <Caption t={t} at={B.three + 0.1} kicker="SUSPECTS" text="Three costs inside no-cost EMI." />
        </Shot>

        {/* the one question, sealed */}
        <Shot t={t} a={B.question} b={B.story}>
          <Doc x={460} y={250} w={1000} r={1} bg="#D9C9A3">
            <div style={{ fontFamily: F.mono, fontSize: 30, color: "#5A4C2E", letterSpacing: 4 }}>CONFIDENTIAL · FOR THE COUNTER</div>
            <div style={{ fontFamily: F.headline, fontSize: 80, color: C.ink, marginTop: 20 }}>THE ONE QUESTION</div>
            <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 18 }}>
              {[0.9, 0.7, 0.8].map((w, i) => <div key={i} style={{ height: 50, width: `${w * 100}%`, background: C.ink }} />)}
            </div>
            <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 34, color: C.green, marginTop: 30, opacity: p(t, B.counter - 0.4, 0.3) }}>► unsealed at the end of the file</div>
          </Doc>
        </Shot>

        {/* chapter card */}
        <Shot t={t} a={B.story} b={B.app}>
          <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <div style={{ fontFamily: F.mono, fontSize: 34, color: C.paperDim, letterSpacing: 8 }}>PART ONE</div>
            <div style={{ fontFamily: F.headline, fontSize: 96, color: C.paper, marginTop: 20 }}><Type t={t} at={B.story + 0.2} text="THE STORY EVERYONE BELIEVES" cps={22} /></div>
          </AbsoluteFill>
        </Shot>

        {/* EXHIBIT D · the app screenshot, printed */}
        <Shot t={t} a={B.app} b={B.store} push={0.02} ox="45%" oy="65%">
          <Doc x={560} y={110} w={640} r={-2} bg="#FFFFFF" pad={30}>
            <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 32, color: "#777" }}>Shopping app · screenshot</div>
            <div style={{ height: 330, background: "#EEE9DD", margin: "18px 0", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 130, height: 240, borderRadius: 22, background: "#1B1B20" }} /></div>
            <div style={{ fontFamily: F.headline, fontSize: 84, color: C.ink, opacity: t >= B.lakh ? 1 : 0.1 }}>₹1,00,000</div>
            <div style={{ display: "inline-block", marginTop: 14, fontFamily: F.body, fontWeight: 800, fontSize: 40, color: C.ink, background: C.green, padding: "8px 20px", borderRadius: 8, opacity: t >= B.tag + 1.5 ? 1 : 0 }}>No Cost EMI · 6 months</div>
            <Ring t={t} at={B.nce} x={24} y={630} w={500} h={70} />
          </Doc>
          <Exhibit t={t} at={B.sixm} label="EXHIBIT D" x={1250} y={560} r={8} />
          <div style={{ position: "absolute", left: 1270, top: 240, fontFamily: HAND, fontWeight: 700, fontSize: 70, color: C.paper, transform: `rotate(-4deg)`, opacity: p(t, B.feels, 0.3) }}>“feels true”</div>
        </Shot>

        {/* witness statement */}
        <Shot t={t} a={B.store} b={B.bigzero} push={0.012}>
          <Doc x={340} y={330} w={1240} r={0.5} bg="#F1EDE2">
            <div style={{ fontFamily: F.mono, fontSize: 30, color: "#6E6658", letterSpacing: 4 }}>WITNESS STATEMENT · TRANSCRIPT</div>
            <div style={{ fontFamily: F.mono, fontSize: 44, color: C.ink, marginTop: 40, lineHeight: 1.5 }}>
              <div><b>Q:</b> <Type t={t} at={B.store + 0.3} text="Is it really free?" /></div>
              <div style={{ marginTop: 20 }}><b>SALESPERSON:</b> <Type t={t} at={B.sir} text="Sir, same price, just in instalments." cps={20} /></div>
            </div>
          </Doc>
        </Shot>

        {/* EXHIBIT E · the zero */}
        <Shot t={t} a={B.bigzero} b={B.addup} push={0.04}>
          <div style={{ position: "absolute", left: 560, top: 230, display: "flex", alignItems: "center", gap: 40 }}>
            <div style={{ fontFamily: F.headline, fontSize: 560, color: C.paper, lineHeight: 0.9 }}>0</div>
            <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 60, color: C.paperDim }}>%<br />INTEREST</div>
          </div>
          <Ring t={t} at={B.bigzero + 1.2} x={540} y={260} w={380} h={460} />
          <Exhibit t={t} at={B.bigzero + 1.6} label="EXHIBIT E" x={1180} y={700} r={-5} />
        </Shot>

        {/* the subject does the maths */}
        <Shot t={t} a={B.addup} b={B.catchQ}>
          <div style={{ position: "absolute", left: 220, top: 150, width: 560, padding: 26, background: "#fff", transform: "rotate(-4deg)", boxShadow: "0 30px 60px #000" }}>
            <div style={{ height: 560, background: "linear-gradient(180deg,#8EB7D6,#CFE2EF)", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 60, top: 40 }}><Actor t={t} look={RAHUL} keys={[[0, "confused"]]} width={430} /></div>
            </div>
            <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 48, marginTop: 14 }}>SUBJECT: Rahul, 27</div>
          </div>
          <div style={{ position: "absolute", left: 960, top: 230, fontFamily: F.mono, fontSize: 48, color: C.paper }}>
            {B.emiAt.map((a, i) => <div key={i} style={{ opacity: t >= B.addup + 0.4 + (a - 3.36) * 0.8 ? 1 : 0 }}>+ ₹16,667</div>)}
            <div style={{ borderTop: `4px solid ${C.paper}`, marginTop: 10, paddingTop: 10, fontWeight: 700, fontSize: 64, color: C.highlighter, opacity: p(t, 52.9, 0.2) }}>≈ ₹1,00,000</div>
          </div>
        </Shot>

        {/* the question */}
        <Shot t={t} a={B.catchQ} b={60}>
          <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: F.headline, fontSize: 130, color: C.paper }}><Type t={t} at={B.catchQ + 0.1} text="So where's the catch?" cps={24} /></div>
          </AbsoluteFill>
        </Shot>
      </AbsoluteFill>
      <Hud t={t} />
      <Grain opacity={0.18} />
      <Vignette strength={0.6} />
      <Soundtrack bed={0.18} cues={baseCues([[B.six - 0.05, "slam", 0.35], [B.why, "slam", 0.4], [B.end, "slam", 0.35], [B.three, "slam", 0.35], [B.question, "slam", 0.3], [B.story, "riser", 0.3], [B.app, "slam", 0.35], [B.store, "slam", 0.3], [B.store + 0.3, "printer", 0.25], [B.sir, "printer", 0.3], [B.bigzero, "slam", 0.35], [B.addup, "slam", 0.3], [B.catchQ + 0.1, "printer", 0.35]])} />
      <EndSlate t={t} id="F" name="Investigation" line="A documentary file: evidence, red circles, exhibits, hard cuts." />
    </AbsoluteFill>
  );
};
