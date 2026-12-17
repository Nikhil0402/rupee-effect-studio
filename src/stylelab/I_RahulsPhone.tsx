// I · Rahul's phone: the story plays on his phone screen, big and centred. Rahul reacts in a face-cam
// bubble, Nikhil stands on the other side and annotates with marker callouts.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, Grain, Vignette, Soundtrack, shake, Cue } from "./shared";
import { B, C, F, HAND, Actor, baseCues, EndSlate, Row, meter796, Phone, Draw } from "./lib";
import { NIKHIL, RAHUL } from "./characters/Person";

const PW = 480; // phone width
// a screen that slides in from the right
const Screen: React.FC<{ t: number; a: number; b: number; children: React.ReactNode; bg?: string }> = ({ t, a, b, children, bg = "#FFFFFF" }) => {
  if (t < a || t >= b + 0.3) return null;
  const x = (1 - p(t, a, 0.35)) * 100 - p(t, b, 0.3) * 100;
  return <div style={{ position: "absolute", inset: 0, background: bg, transform: `translateX(${x}%)`, padding: "70px 30px 30px", boxSizing: "border-box", fontFamily: F.body, color: C.ink }}>{children}</div>;
};
const Bar: React.FC<{ title: string }> = ({ title }) => <div style={{ fontWeight: 800, fontSize: 30, marginBottom: 20 }}>{title}</div>;
const Bubble: React.FC<{ t: number; at: number; me?: boolean; children: React.ReactNode }> = ({ t, at, me, children }) =>
  t < at ? null : (
    <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", marginBottom: 14 }}>
      <div style={{ maxWidth: 330, background: me ? "#DCF3E5" : "#F0EDE5", borderRadius: 22, padding: "14px 18px", fontWeight: 600, fontSize: 25, lineHeight: 1.25, transform: `scale(${popIn(t, at, 0.3)})`, transformOrigin: me ? "right" : "left" }}>{children}</div>
    </div>
  );
const Note: React.FC<{ t: number; at: number; b: number; x: number; y: number; text: string; arrow: [number, number, number, number]; color?: string }> = ({ t, at, b, x, y, text, arrow, color = C.highlighter }) => {
  if (t < at || t > b) return null;
  const [x1, y1, x2, y2] = arrow;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - p(t, b - 0.2, 0.2) }}>
        <Draw t={t} at={at + 0.15} dur={0.35} w={7} stroke={color} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - 70} ${x2} ${y2}`} />
        <circle cx={x2} cy={y2} r={10 * p(t, at + 0.45, 0.15)} fill={color} />
      </svg>
      <div style={{ position: "absolute", left: x, top: y, fontFamily: HAND, fontWeight: 700, fontSize: 56, color, transform: `rotate(-3deg) scale(${popIn(t, at, 0.3)})`, transformOrigin: "left", whiteSpace: "nowrap", opacity: 1 - p(t, b - 0.2, 0.2) }}>{text}</div>
    </>
  );
};

export const RahulsPhone: React.FC = () => {
  const t = useT();
  const buzz = shake(t, B.statement - 0.3, 10, 0.4);
  const buzz2 = shake(t, B.rupees, 16);
  const buzz3 = shake(t, B.catchQ, 12, 0.4);
  const punch = (() => {
    const holds: [number, number, number, number][] = [[B.rupees, B.end, 1.3, 560], [B.nce, B.store, 1.25, 700], [B.bigzero + 0.8, B.addup, 1.2, 450], [52.6, B.catchQ, 1.2, 450]];
    for (const [a, b, z, oy] of holds) if (t >= a - 0.1 && t < b + 0.3) return { z: 1 + (z - 1) * p(t, a - 0.1, 0.3) * (1 - p(t, b - 0.05, 0.3)), oy };
    return { z: 1, oy: 540 };
  })();
  const tilt = Math.sin(t * 0.6) * 1.2;
  const n = Math.min(6, Math.max(0, Math.floor((t - B.addup - 0.4) / 0.4) + 1));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #3B3040 0%, #1A161E 60%, #0E0C10 100%)" }}>
      {/* soft bokeh room lights */}
      {[[300, 200, 160, "#FFB86B"], [1600, 160, 220, "#6BA8FF"], [1700, 860, 180, "#FFB86B"], [200, 900, 140, "#FF8A6B"]].map(([x, y, r, c], i) => (
        <div key={i} style={{ position: "absolute", left: (x as number) - (r as number), top: (y as number) - (r as number), width: (r as number) * 2, height: (r as number) * 2, borderRadius: "50%", background: c as string, opacity: 0.12, filter: "blur(30px)" }} />
      ))}

      {/* the phone */}
      <div style={{ position: "absolute", inset: 0, transformOrigin: `960px ${punch.oy}px`, transform: `scale(${punch.z})` }}>
      <div style={{ position: "absolute", left: 960 - PW / 2 + buzz.x + buzz2.x + buzz3.x, top: 60 + buzz.y + buzz2.y, transform: `rotate(${tilt}deg)` }}>
        <Phone w={PW} style={{ position: "relative" }}>
          {/* 1 · shop app, EMI sheet */}
          <Screen t={t} a={-1} b={B.why}>
            <div style={{ height: 300, background: "#EEE9DD", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              <div style={{ width: 110, height: 220, borderRadius: 20, background: "#1B1B20" }} />
              <div style={{ position: "absolute", left: 14, top: 14, background: C.highlighter, fontFamily: F.headline, fontSize: 30, padding: "4px 12px", transform: `scale(${popIn(t, B.zero - 0.1, 0.3)})`, transformOrigin: "left" }}>ZERO INTEREST*</div>
            </div>
            <div style={{ fontFamily: F.headline, fontSize: 54, marginTop: 20 }}>₹1,00,000</div>
            <div style={{ marginTop: 14, background: C.ink, color: C.paper, fontWeight: 800, fontSize: 28, textAlign: "center", padding: 16, borderRadius: 14 }}>Pay with EMI</div>
            {t > B.checked + 0.2 && (
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: "#fff", borderRadius: "28px 28px 0 0", padding: 28, boxShadow: "0 -20px 40px rgba(0,0,0,.25)", transform: `translateY(${(1 - p(t, B.checked + 0.2, 0.35)) * 100}%)` }}>
                <div style={{ fontWeight: 800, fontSize: 28, marginBottom: 10 }}>6 monthly EMIs</div>
                {B.emiAt.map((a, i) => <div key={i} style={{ opacity: p(t, a, 0.15) }}><Row l={`Month ${i + 1}`} r="₹16,667" size={22} /></div>)}
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, opacity: p(t, B.price, 0.2) }}>
                  <b style={{ fontSize: 32 }}>₹1,00,000</b>
                  <span style={{ background: C.green, fontWeight: 800, fontSize: 24, padding: "4px 12px", borderRadius: 8, transform: `scale(${popIn(t, B.zero2, 0.3)})` }}>Interest ₹0</span>
                </div>
              </div>
            )}
          </Screen>
          {/* 2 · statement */}
          <Screen t={t} a={B.why} b={B.end}>
            <Bar title="Card statement" />
            {[["Phone EMI 1/6", "₹16,667"], ["Interest", "₹0"], ["Coffee", "₹220"]].map(([l, r]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: 26, padding: "18px 0", borderBottom: "2px solid #EEE" }}><span>{l}</span><span>{r}</span></div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 30, padding: "18px 10px", color: C.red, background: `rgba(255,90,78,${0.14 * p(t, B.seven, 0.3)})`, borderRadius: 10, opacity: p(t, B.seven - 0.2, 0.2) }}>
              <span>???</span><span>+₹{Math.round(meter796(t))}</span>
            </div>
          </Screen>
          {/* 3 · Nikhil texts Rahul the plan */}
          <Screen t={t} a={B.end} b={B.story} bg="#FBFAF7">
            <Bar title="Nikhil" />
            <Bubble t={t} at={B.where}>Where did that ₹796 come from? 👀</Bubble>
            <Bubble t={t} at={B.three}>3 costs hide inside no-cost EMI</Bubble>
            <Bubble t={t} at={B.easiest}>#1 easiest to spot</Bubble>
            <Bubble t={t} at={B.hardest}>#3 hardest 🔒</Bubble>
            <Bubble t={t} at={B.question}>+ 1 question for the counter</Bubble>
            <Bubble t={t} at={B.counter} me>ok tell me 🙏</Bubble>
          </Screen>
          {/* 4 · home screen, open the shop app, search, product */}
          <Screen t={t} a={B.story} b={B.store} bg="#20263A">
            {t < B.app + 0.3 ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 26, marginTop: 40 }}>
                {Array.from({ length: 16 }, (_, i) => <div key={i} style={{ height: 80, borderRadius: 20, background: i === 5 ? C.highlighter : ["#5468A8", "#3E8E7E", "#A85C54", "#7A6BB0"][i % 4], transform: i === 5 && t > B.app ? `scale(${1 + p(t, B.app, 0.3) * 5})` : undefined, zIndex: i === 5 ? 2 : 1 }} />)}
              </div>
            ) : (
              <div style={{ position: "absolute", inset: 0, background: "#fff", padding: "70px 30px", boxSizing: "border-box" }}>
                <div style={{ background: "#F0EDE5", borderRadius: 30, padding: "14px 20px", fontWeight: 600, fontSize: 26 }}>Search: {"phone".slice(0, Math.max(0, Math.floor((t - B.app - 0.5) * 10)))}</div>
                <div style={{ height: 300, background: "#EEE9DD", borderRadius: 18, marginTop: 24, display: "flex", alignItems: "center", justifyContent: "center", opacity: p(t, B.lakh - 0.3, 0.3) }}><div style={{ width: 110, height: 220, borderRadius: 20, background: "#1B1B20" }} /></div>
                <div style={{ fontFamily: F.headline, fontSize: 56, marginTop: 20, opacity: p(t, B.lakh, 0.3) }}>₹1,00,000</div>
                <div style={{ display: "inline-block", marginTop: 14, background: C.green, fontWeight: 800, fontSize: 28, padding: "6px 14px", borderRadius: 8, transform: `scale(${popIn(t, B.tag + 1.5, 0.35)})` }}>No Cost EMI</div>
                <div style={{ fontWeight: 600, fontSize: 26, marginTop: 14, opacity: p(t, B.sixm, 0.3) }}>6 months × ₹16,667</div>
              </div>
            )}
          </Screen>
          {/* 5 · the store's message */}
          <Screen t={t} a={B.store} b={B.bigzero} bg="#FBFAF7">
            <Bar title="Store helpdesk" />
            <Bubble t={t} at={B.store + 0.3} me>is it really free?</Bubble>
            <Bubble t={t} at={B.sir}>Sir, same price, just in instalments. 😊</Bubble>
          </Screen>
          {/* 6 · the zero */}
          <Screen t={t} a={B.bigzero} b={B.addup}>
            <Bar title="EMI plan details" />
            <div style={{ textAlign: "center", fontFamily: F.headline, fontSize: 210, lineHeight: 1, marginTop: 80, transform: `scale(${popIn(t, B.bigzero + 0.8, 0.4)})` }}>0%</div>
            <div style={{ textAlign: "center", fontWeight: 800, fontSize: 44 }}>interest</div>
          </Screen>
          {/* 7 · calculator */}
          <Screen t={t} a={B.addup} b={B.catchQ} bg={C.ink}>
            <div style={{ color: C.paper, textAlign: "right", fontFamily: F.mono, marginTop: 160 }}>
              <div style={{ fontSize: 34, color: C.paperDim }}>16,667 × {Math.max(1, n)}</div>
              <div style={{ fontSize: 52, fontWeight: 700, marginTop: 16, whiteSpace: "nowrap", color: t > 52.6 ? C.highlighter : C.paper }}>{t > 52.6 ? "≈ ₹1,00,000" : `₹${(16667 * Math.max(1, n)).toLocaleString("en-IN")}`}</div>
            </div>
          </Screen>
          {/* 8 · lock screen notification */}
          <Screen t={t} a={B.catchQ} b={60} bg="linear-gradient(180deg,#30395C,#151826)">
            <div style={{ textAlign: "center", color: C.paper, fontFamily: F.body, fontWeight: 300, fontSize: 110, marginTop: 40 }}>9:41</div>
            <div style={{ marginTop: 60, background: "rgba(255,255,255,.92)", borderRadius: 26, padding: 22, transform: `translateY(${(1 - p(t, B.catchQ + 0.2, 0.35)) * -300}px)` }}>
              <div style={{ fontWeight: 800, fontSize: 22, color: "#777" }}>NIKHIL · now</div>
              <div style={{ fontWeight: 800, fontSize: 36, marginTop: 6 }}>So where's the catch? 🤔</div>
            </div>
          </Screen>
          {/* incoming notification banner over the shop app */}
          {t > B.statement - 0.6 && t < B.why + 2.2 && (
            <div style={{ position: "absolute", left: 14, right: 14, top: 14, background: "rgba(30,30,36,.95)", color: C.paper, borderRadius: 22, padding: "16px 20px", fontWeight: 700, fontSize: 24, transform: `translateY(${(1 - p(t, B.statement - 0.6, 0.3)) * -150}%)`, zIndex: 5 }}>Your card statement is ready</div>
          )}
        </Phone>
      </div>
      <Note t={t} at={B.interest + 0.3} b={B.six} x={1260} y={110} text="see the * ?" arrow={[1250, 160, 1000, 185]} />
      <Note t={t} at={B.rupees} b={B.end} x={1250} y={150} text="never agreed!" arrow={[1250, 210, 1160, 520]} color={C.red} />
      <Note t={t} at={B.nce} b={B.store} x={1250} y={120} text="this little tag" arrow={[1250, 180, 1060, 620]} color={C.green} />
      <Note t={t} at={B.bigzero + 1.0} b={B.addup} x={1250} y={120} text="0 ... really?" arrow={[1250, 180, 1080, 400]} />
      </div>

      {/* Rahul, in a face-cam bubble */}
      <div style={{ position: "absolute", left: 130, top: 230, width: 440, height: 440, borderRadius: 220, overflow: "hidden", background: "linear-gradient(180deg,#9EC9E8,#D9EAF5)", border: `10px solid ${C.paper}`, boxShadow: "0 30px 60px rgba(0,0,0,.5)", transform: `scale(${popIn(t, 0.2, 0.4)})` }}>
        <div style={{ position: "absolute", left: 20, top: 20 }}>
          <Actor t={t} look={RAHUL} width={400} keys={[[0, "neutral"], [B.checked, "thumbsUp"], [B.why, "confused"], [B.rupees, "shocked"], [B.end, "neutral"], [B.counter, "thumbsUp"], [B.story, "neutral"], [B.tag + 1.5, "thumbsUp"], [B.addup, "confused"], [B.catchQ, "shocked"]]} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 220, top: 700, fontFamily: F.mono, fontWeight: 700, fontSize: 30, color: C.paper, background: C.red, padding: "6px 18px", borderRadius: 8 }}>● RAHUL, 27</div>

      {/* Nikhil annotates from the right */}
      <div style={{ position: "absolute", left: 1410, top: 300, transform: `translateX(${(1 - p(t, 0.3, 0.5)) * 600}px)` }}>
        <Actor t={t} look={NIKHIL} width={500} flip keys={[[0, "explain"], [B.rupees, "shocked"], [B.end, "explain"], [B.question, "thumbsUp"], [B.story, "explain"], [B.addup, "confused"], [B.catchQ, "shocked"]]} talk />
      </div>

      <Grain opacity={0.08} />
      <Vignette strength={0.45} />
      <Soundtrack cues={baseCues([[B.statement - 0.6, "ding", 0.5], [B.where, "pop", 0.4], [B.three, "pop", 0.4], [B.easiest, "pop", 0.4], [B.hardest, "pop", 0.4], [B.counter, "pop", 0.4], [B.store + 0.3, "pop", 0.4], [B.catchQ + 0.2, "ding", 0.55]] as Cue[])} />
      <EndSlate t={t} id="I" name="Rahul's phone" line="The story on Rahul's phone: apps, statement, texts. Nikhil annotates." />
    </AbsoluteFill>
  );
};
