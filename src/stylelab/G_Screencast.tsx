// G · Mascot Screencast: Nikhil stands beside a big desktop screen and walks Rahul's money apps:
// the shop's EMI picker, the card statement, his notes, a chat, a calculator. Cursor, clicks, zooms.
import React from "react";
import { AbsoluteFill, interpolate, Easing } from "remotion";
import { useT, p, popIn, Grain, Vignette, Soundtrack, shake, Cue } from "./shared";
import { B, C, F, Actor, baseCues, EndSlate, Row, meter796, Win } from "./lib";
import { NIKHIL } from "./characters/Person";

const W = { x: 640, y: 110, w: 1220, h: 860 };
const Window: React.FC<{ title: string; children: React.ReactNode; t: number; at: number }> = ({ title, children, t, at }) => (
  <div style={{ position: "absolute", left: W.x, top: W.y, width: W.w, height: W.h, borderRadius: 22, background: "#FBFAF6", overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,.6), 0 0 0 2px rgba(255,255,255,.08)", transform: `scale(${0.94 + 0.06 * p(t, at, 0.3)})`, opacity: Math.min(1, (t - at) * 6) }}>
    <div style={{ height: 64, background: "#E9E5DA", display: "flex", alignItems: "center", gap: 12, padding: "0 24px" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />)}
      <div style={{ marginLeft: 30, flex: 1, height: 38, borderRadius: 10, background: "#F7F5EF", fontFamily: F.body, fontWeight: 600, fontSize: 24, color: "#6F6A5F", display: "flex", alignItems: "center", padding: "0 18px" }}>{title}</div>
    </div>
    <div style={{ position: "relative", height: W.h - 64, padding: 40, boxSizing: "border-box" }}>{children}</div>
  </div>
);

type CK = [number, number, number, boolean?];
const CUR: CK[] = [
  [0, 1500, 900], [1.0, 1180, 560], [B.checked, 1550, 760, true], [B.six + 0.4, 1520, 520], [B.price, 1560, 860],
  [B.why + 0.6, 1400, 700], [B.seven, 1650, 640], [B.never, 1690, 650, true],
  [B.end + 0.6, 1000, 400], [B.costAt[0], 820, 440, true], [B.costAt[1], 820, 540, true], [B.costAt[2], 820, 640, true], [B.question + 0.2, 820, 800, true],
  [B.app, 1100, 260, true], [B.lakh, 1300, 520], [B.nce, 1220, 720, true], [B.store + 0.4, 1600, 880], [B.sir, 1500, 600],
  [B.bigzero + 1.0, 1250, 560, true], [B.addup + 0.2, 1500, 860], [52.6, 1580, 860, true], [B.catchQ + 0.6, 1260, 640],
];
const cursorAt = (t: number) => {
  let i = 0;
  while (i < CUR.length - 1 && t >= CUR[i + 1][0]) i++;
  const a = CUR[i], b = CUR[Math.min(i + 1, CUR.length - 1)];
  const dur = 0.5, start = b[0] - dur;
  const k = b === a ? 1 : interpolate(t, [start, b[0]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return { x: a[1] + (b[1] - a[1]) * k, y: a[2] + (b[2] - a[2]) * k };
};
const Cursor: React.FC<{ t: number }> = ({ t }) => {
  const { x, y } = cursorAt(t);
  const last = [...CUR].reverse().find((c) => c[3] && t >= c[0] && t < c[0] + 0.5);
  const press = last ? p(t, last[0], 0.45) : 1;
  return (
    <>
      {last && <div style={{ position: "absolute", left: last[1] - 50 * press, top: last[2] - 50 * press, width: 100 * press, height: 100 * press, borderRadius: "50%", border: `5px solid ${C.highlighter}`, opacity: 1 - press }} />}
      <svg width={60} height={70} style={{ position: "absolute", left: x - 6, top: y - 4, transform: `scale(${last && press < 0.3 ? 0.85 : 1})`, filter: "drop-shadow(0 6px 8px rgba(0,0,0,.4))" }}>
        <path d="M 6 4 L 6 52 L 18 41 L 27 61 L 36 57 L 27 38 L 44 38 Z" fill="#111" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      </svg>
    </>
  );
};
// zoom the whole screen into a point (screen coords) for punch-ins
const zoomAt = (t: number): { z: number; x: number; y: number } => {
  const holds: [number, number, number, number, number][] = [[B.rupees - 0.1, B.end - 0.2, 1.45, 1500, 600], [B.nce, B.store - 0.2, 1.6, 1250, 600], [B.bigzero + 0.9, B.addup - 0.1, 1.6, 1250, 520]];
  for (const [a, b, z, x, y] of holds) if (t >= a && t < b + 0.4) { const k = p(t, a, 0.4) * (1 - p(t, b, 0.4)); return { z: 1 + (z - 1) * k, x, y }; }
  return { z: 1, x: 960, y: 540 };
};

const Btn: React.FC<{ children: React.ReactNode; bg?: string; color?: string }> = ({ children, bg = C.ink, color = C.paper }) => (
  <div style={{ display: "inline-block", background: bg, color, fontFamily: F.body, fontWeight: 800, fontSize: 32, padding: "16px 34px", borderRadius: 14 }}>{children}</div>
);

export const Screencast: React.FC = () => {
  const t = useT();
  const zm = zoomAt(t);
  const sh = shake(t, B.rupees, 14);
  const sh2 = shake(t, B.catchQ + 0.1, 16);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 70% 30%, #2A2A3A 0%, #15151C 55%, #0D0D11 100%)" }}>
      {/* desk wallpaper glow */}
      <div style={{ position: "absolute", left: 900, top: -200, width: 1100, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,225,77,.10), transparent 65%)" }} />
      <AbsoluteFill style={{ transformOrigin: `${zm.x}px ${zm.y}px`, transform: `translate(${sh.x + sh2.x}px, ${sh.y + sh2.y}px) scale(${zm.z})` }}>
        {/* 1 · shop checkout and the EMI picker */}
        <Win t={t} a={0} b={B.why} fade={0.15}>
          <Window t={t} at={0} title="shop · Phone checkout">
            <div style={{ display: "flex", gap: 40 }}>
              <div style={{ width: 380, height: 480, background: "#EEE9DD", borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 150, height: 300, borderRadius: 26, background: "#1B1B20" }} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "inline-block", fontFamily: F.headline, fontSize: 56, color: C.ink, background: C.highlighter, padding: "4px 18px", transform: `rotate(-2deg) scale(${popIn(t, B.zero - 0.2, 0.3)})` }}>ZERO INTEREST*</div>
                <div style={{ fontFamily: F.headline, fontSize: 80, color: C.ink, marginTop: 30 }}>₹1,00,000</div>
                <div style={{ marginTop: 30 }}><Btn>Pay in 6 EMIs</Btn></div>
              </div>
            </div>
            {/* EMI modal */}
            {t > B.checked + 0.2 && (
              <div style={{ position: "absolute", left: 420, top: 80, width: 660, background: "#fff", borderRadius: 20, padding: 34, boxShadow: "0 30px 80px rgba(0,0,0,.35)", transform: `scale(${popIn(t, B.checked + 0.2, 0.35)})`, transformOrigin: "80% 80%" }}>
                <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 34, color: C.ink, marginBottom: 16 }}>Choose your plan</div>
                {B.emiAt.map((a, i) => <div key={i} style={{ opacity: p(t, a, 0.15) }}><Row l={`Month ${i + 1}`} r="₹16,667" size={30} /></div>)}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20, opacity: p(t, B.price, 0.2) }}>
                  <span style={{ fontFamily: F.headline, fontSize: 44 }}>₹1,00,000</span>
                  <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 30, background: C.green, color: C.ink, padding: "6px 16px", borderRadius: 10, transform: `scale(${popIn(t, B.zero2, 0.3)})` }}>Interest ₹0</span>
                </div>
              </div>
            )}
          </Window>
        </Win>

        {/* 2 · the card statement */}
        <Win t={t} a={B.why} b={B.end} fade={0.15}>
          <Window t={t} at={B.why} title="netbanking · Card statement">
            <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 40, color: C.ink, marginBottom: 24 }}>Transactions this month</div>
            {[["Phone · EMI 1 of 6", "₹16,667"], ["Interest", "₹0"], ["Groceries", "₹2,140"]].map(([l, r]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", fontFamily: F.body, fontWeight: 600, fontSize: 34, padding: "22px 10px", borderBottom: "2px solid #E6E1D5", color: C.ink }}><span>{l}</span><span>{r}</span></div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.body, fontWeight: 800, fontSize: 38, padding: "22px 10px", color: C.red, background: `rgba(255,90,78,${0.15 * p(t, B.seven, 0.3)})`, opacity: p(t, B.seven - 0.2, 0.2), borderRadius: 10 }}>
              <span>???</span><span>+₹{Math.round(meter796(t))}</span>
            </div>
            {t > B.never && <div style={{ position: "absolute", left: 830, top: 470, background: C.ink, color: C.paper, fontFamily: F.body, fontWeight: 600, fontSize: 26, padding: "10px 18px", borderRadius: 10, whiteSpace: "nowrap", transform: `scale(${popIn(t, B.never, 0.25)})` }}>You never agreed to this</div>}
          </Window>
        </Win>

        {/* 3 · Nikhil's notes: the plan of the video */}
        <Win t={t} a={B.end} b={B.story} fade={0.15}>
          <Window t={t} at={B.end} title="notes · Case 01">
            <div style={{ fontFamily: F.headline, fontSize: 58, color: C.ink }}>Where did <span style={{ background: C.highlighter, padding: "0 10px" }}>₹796</span> come from?</div>
            {["Cost #1 · easiest to spot", "Cost #2 · harder", "Cost #3 · hardest", "The 1 question for the counter"].map((s, i) => {
              const at = i < 3 ? B.costAt[i] : B.question + 0.2;
              const done = t >= at + 0.15;
              return (
                <div key={s} style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 34, opacity: t >= at - 0.4 ? 1 : 0.25 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 12, border: `5px solid ${C.ink}`, background: done ? (i < 3 ? C.highlighter : C.green) : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.headline, fontSize: 34 }}>{done ? "✓" : ""}</div>
                  <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 42, color: C.ink }}>{s}</div>
                </div>
              );
            })}
          </Window>
        </Win>

        {/* 4 · the story: search, product, the green tag */}
        <Win t={t} a={B.story} b={B.store} fade={0.15}>
          <Window t={t} at={B.story} title="shop · search">
            <div style={{ height: 80, borderRadius: 40, background: "#EFECE4", fontFamily: F.body, fontWeight: 600, fontSize: 34, color: C.ink, display: "flex", alignItems: "center", padding: "0 34px" }}>
              Search:&nbsp;{"phone".slice(0, Math.max(0, Math.floor((t - B.app - 0.2) * 10)))}
            </div>
            {t > B.lakh - 0.3 && (
              <div style={{ display: "flex", gap: 40, marginTop: 40, opacity: p(t, B.lakh - 0.3, 0.3) }}>
                <div style={{ width: 320, height: 420, background: "#EEE9DD", borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 130, height: 260, borderRadius: 24, background: "#1B1B20" }} /></div>
                <div>
                  <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 34, color: "#6F6A5F" }}>Phone · 256 GB</div>
                  <div style={{ fontFamily: F.headline, fontSize: 84, color: C.ink, marginTop: 10 }}>₹1,00,000</div>
                  <div style={{ display: "inline-block", marginTop: 26, fontFamily: F.body, fontWeight: 800, fontSize: 40, color: C.ink, background: C.green, padding: "8px 20px", borderRadius: 10, transform: `scale(${popIn(t, B.tag + 1.5, 0.35)})` }}>No Cost EMI</div>
                  <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 32, color: C.ink, marginTop: 18, opacity: p(t, B.sixm, 0.3) }}>6 months · ₹16,667/month</div>
                </div>
              </div>
            )}
          </Window>
        </Win>

        {/* 5 · store chat */}
        <Win t={t} a={B.store} b={B.bigzero} fade={0.15}>
          <Window t={t} at={B.store} title="chat · Store helpdesk">
            {[["Is the EMI really free?", B.store + 0.4, true], ["Sir, same price, just in instalments.", B.sir, false]].map(([s, at, me], i) => (
              t >= (at as number) ? (
                <div key={i} style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", marginTop: 30 }}>
                  <div style={{ maxWidth: 720, background: me ? C.ink : "#ECE8DE", color: me ? C.paper : C.ink, fontFamily: F.body, fontWeight: 600, fontSize: 44, padding: "24px 32px", borderRadius: 30, transform: `scale(${popIn(t, at as number, 0.3)})`, transformOrigin: me ? "right" : "left" }}>{s as string}</div>
                </div>
              ) : null
            ))}
            {t > B.store + 1.2 && t < B.sir && <div style={{ marginTop: 30, fontFamily: F.headline, fontSize: 60, color: "#9A958A" }}>{".".repeat(1 + (Math.floor(t * 4) % 3))}</div>}
          </Window>
        </Win>

        {/* 6 · the big zero */}
        <Win t={t} a={B.bigzero} b={B.addup} fade={0.15}>
          <Window t={t} at={B.bigzero} title="shop · EMI plan details">
            <div style={{ display: "flex", alignItems: "center", gap: 40, marginTop: 40, marginLeft: 120 }}>
              <div style={{ fontFamily: F.headline, fontSize: 380, color: C.ink, lineHeight: 1 }}>0<span style={{ fontSize: 160 }}>%</span></div>
              <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 70, color: C.ink }}>interest</div>
            </div>
          </Window>
        </Win>

        {/* 7 · calculator */}
        <Win t={t} a={B.addup} b={60} fade={0.15}>
          <Window t={t} at={B.addup} title="calculator">
            <div style={{ background: C.ink, borderRadius: 24, height: 300, padding: 40, boxSizing: "border-box", textAlign: "right", fontFamily: F.mono, color: C.paper }}>
              <div style={{ fontSize: 40, color: C.paperDim }}>16,667 × {Math.min(6, Math.max(1, Math.floor((t - B.addup - 0.4) / 0.4) + 1))}</div>
              <div style={{ fontSize: 110, fontWeight: 700, marginTop: 20, color: t > 52.6 ? C.highlighter : C.paper }}>{t > 52.6 ? "≈ ₹1,00,000" : `₹${(16667 * Math.min(6, Math.max(1, Math.floor((t - B.addup - 0.4) / 0.4) + 1))).toLocaleString("en-IN")}`}</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, marginTop: 30 }}>
              {"789÷456×123−0.=+".split("").map((k) => <div key={k} style={{ height: 70, borderRadius: 16, background: k === "=" ? C.highlighter : "#ECE8DE", fontFamily: F.mono, fontWeight: 700, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>{k}</div>)}
            </div>
            {t > B.catchQ && (
              <div style={{ position: "absolute", left: 230, top: 170, width: 700, background: "#fff", borderRadius: 24, padding: 40, boxShadow: "0 40px 100px rgba(0,0,0,.5)", transform: `scale(${popIn(t, B.catchQ + 0.1, 0.35)})`, textAlign: "center" }}>
                <div style={{ width: 110, height: 110, borderRadius: 55, background: C.red, color: C.paper, fontFamily: F.headline, fontSize: 80, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center" }}>!</div>
                <div style={{ fontFamily: F.headline, fontSize: 64, color: C.ink, marginTop: 10 }}>Where's the catch?</div>
                <div style={{ marginTop: 26 }}><Btn bg={C.red}>Show me</Btn></div>
              </div>
            )}
          </Window>
        </Win>
        <Cursor t={t} />
      </AbsoluteFill>

      {/* Nikhil, host, beside the screen */}
      <div style={{ position: "absolute", left: -10, top: 280, transform: `translateX(${(1 - p(t, 0.1, 0.5)) * -500}px)` }}>
        <Actor t={t} look={NIKHIL} width={600}
          keys={[[0, "explain"], [B.checked, "thumbsUp"], [B.why, "confused"], [B.rupees, "shocked"], [B.end, "explain"], [B.question, "thumbsUp"], [B.story, "explain"], [B.store, "neutral"], [B.bigzero, "explain"], [B.addup, "confused"], [B.catchQ, "shocked"]]}
          talk />
      </div>
      <Grain opacity={0.08} />
      <Vignette strength={0.4} />
      <Soundtrack cues={baseCues(CUR.filter((c) => c[3]).map((c): Cue => [c[0], "tick", 0.6]))} />
      <EndSlate t={t} id="G" name="Screencast" line="Nikhil walks you through the real screens: apps, statement, chat." />
    </AbsoluteFill>
  );
};
