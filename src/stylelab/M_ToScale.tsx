// M · To-scale shapes: money as area, on a Paper card inside the Ink frame. ₹1,00,000 is a big square
// that slices into six EMIs; ₹796 is a tiny red square drawn to the same scale, and the camera dives into it.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, camAt, Grain, Vignette, Soundtrack, CamKey, Cue } from "./shared";
import { B, C, F, baseCues, EndSlate, meter796 } from "./lib";

const CW = 1780, CH = 960;
const SIDE = 640; // ₹1,00,000
const TINY = SIDE * Math.sqrt(796 / 100000); // ₹796 at the same scale (≈57 px)
const SX = 260, SY = 170;

const Label: React.FC<{ x: number; y: number; t: number; at: number; children: React.ReactNode; size?: number; color?: string; align?: "left" | "center" }> = ({ x, y, t, at, children, size = 44, color = C.ink, align = "left" }) =>
  t < at ? null : (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: F.headline, fontSize: size, color, whiteSpace: "nowrap", opacity: p(t, at, 0.25), transform: `translateY(${(1 - p(t, at, 0.3)) * 20}px) ${align === "center" ? "translateX(-50%)" : ""}` }}>{children}</div>
  );

const keys: CamKey[] = [
  { t: 0, x: 900, y: 480, z: 1.0 },
  { t: B.why + 0.4, x: 900, y: 480, z: 1.0 },
  { t: B.rupees, x: 1230 + TINY / 2, y: 690 + TINY / 2, z: 5.0, dur: 1.0 },
  { t: B.end + 0.5, x: 1100, y: 480, z: 0.95, dur: 1.0 },
  { t: B.story + 0.8, x: 2900, y: 480, z: 1.0, dur: 1.2 },
  { t: B.bigzero + 0.2, x: 3150, y: 560, z: 1.25, dur: 0.6 },
  { t: B.addup + 0.2, x: 2900, y: 480, z: 1.0, dur: 0.6 },
  { t: B.catchQ + 0.4, x: 1900, y: 480, z: 0.47, dur: 1.0 },
];

export const ToScale: React.FC = () => {
  const t = useT();
  const cam = camAt(t, keys);
  const strips = B.emiAt.map((a) => p(t, a, 0.3));
  const regroup = p(t, B.addup + 0.3, 2.2);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <div style={{ position: "absolute", left: 70, top: 60, width: CW, height: CH, background: C.paper, borderRadius: 18, overflow: "hidden", boxShadow: "0 40px 100px rgba(0,0,0,.6)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${CW / 2}px, ${CH / 2}px) scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)` }}>
          {/* ---- act 1: the price as a square ---- */}
          {/* the opening "0" */}
          <div style={{ position: "absolute", left: 1150, top: 160, width: 420, height: 420, borderRadius: 210, border: `56px solid ${C.ink}`, boxSizing: "border-box", transform: `scale(${popIn(t, B.zero - 0.1, 0.45)})`, opacity: 1 - p(t, B.six, 0.3) }} />
          {t < B.six + 0.3 && <div style={{ opacity: 1 - p(t, B.six, 0.3) }}><Label x={1170} y={620} t={t} at={B.interest} size={64}>INTEREST<span style={{ color: C.red }}>*</span></Label></div>}
          {/* the square, ₹1,00,000 */}
          <div style={{ position: "absolute", left: SX, top: SY, width: SIDE, height: SIDE, background: C.ink, transform: `scale(${popIn(t, 0.25, 0.5)})`, transformOrigin: "0 100%" }} />
          <Label x={SX} y={SY - 80} t={t} at={0.5} size={52}>₹1,00,000</Label>
          {strips.map((k, i) => (
            <div key={i} style={{ position: "absolute", left: SX + (i * SIDE) / 6, top: SY, width: SIDE / 6 - 6, height: SIDE, background: i % 2 ? C.highlighter : "#FFD23F", transformOrigin: "50% 100%", transform: `scaleY(${k})` }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, transform: "rotate(-90deg) translateX(40%)", transformOrigin: "50% 50%", fontFamily: F.headline, fontSize: 34, color: C.ink, whiteSpace: "nowrap", opacity: k }}>₹16,667</div>
            </div>
          ))}
          <Label x={SX} y={SY + SIDE + 20} t={t} at={B.price} size={40}>6 EMIs = the price. <span style={{ color: C.green }}>₹0 extra.</span></Label>

          {/* the tiny square: ₹796 at the same scale */}
          {t > B.seven - 0.2 && (
            <>
              <div style={{ position: "absolute", left: 1230, top: 690, width: TINY, height: TINY, background: C.red, transform: `scale(${Math.max(0.05, meter796(t) / 796)})`, transformOrigin: "0 100%" }} />
              <div style={{ position: "absolute", left: 1230, top: 690 + TINY + 6, fontFamily: F.headline, fontSize: 13, color: C.red, whiteSpace: "nowrap" }}>₹{Math.round(meter796(t))}</div>
              <div style={{ position: "absolute", left: 1230 + TINY + 6, top: 690, fontFamily: F.body, fontWeight: 800, fontSize: 8, color: C.ink, whiteSpace: "nowrap", opacity: p(t, B.rupees, 0.3) }}>same scale as<br />the ₹1,00,000 square</div>
              <div style={{ position: "absolute", left: 1230, top: 690 - 16, fontFamily: F.headline, fontSize: 10, color: C.ink, whiteSpace: "nowrap", opacity: p(t, B.never, 0.3) }}>never agreed to</div>
            </>
          )}
          <Label x={1150} y={140} t={t} at={B.why + 0.2} size={58}>Your statement:</Label>
          <Label x={1150} y={220} t={t} at={B.seven} size={58} color={C.red}>+ a tiny square.</Label>

          {/* where from: three unknown squares, same size, locked */}
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: "absolute", left: 1180 + i * 190, top: 380, width: 150, height: 150, border: `8px dashed ${C.ink}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.headline, fontSize: 70, color: C.ink, transform: `scale(${popIn(t, B.costAt[i], 0.35)})`, background: t > [B.easiest, B.easiest + 0.7, B.hardest][i] ? C.highlighter : "transparent" }}>#{i + 1}</div>
          ))}
          <Label x={1180} y={545} t={t} at={B.easiest} size={30}>easiest</Label>
          <Label x={1560} y={545} t={t} at={B.hardest} size={30}>hardest</Label>
          <div style={{ position: "absolute", left: 1600, top: 610, width: 150, height: 150, borderRadius: 75, background: C.green, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.headline, fontSize: 90, color: C.ink, transform: `scale(${popIn(t, B.question, 0.4)})` }}>?</div>
          <Label x={1400} y={780} t={t} at={B.question + 0.3} size={30}>1 question for the counter</Label>

          {/* ---- act 2: the story, in shapes ---- */}
          <Label x={2150} y={70} t={t} at={B.story} size={60}>THE STORY EVERYONE BELIEVES</Label>
          {/* the phone */}
          <div style={{ position: "absolute", left: 2150, top: 200, width: 340, height: 420, background: C.ink, borderRadius: 40, transform: `scale(${popIn(t, B.app, 0.45)})`, transformOrigin: "50% 100%" }} />
          <Label x={2160} y={640} t={t} at={B.lakh} size={52}>₹1,00,000</Label>
          {/* the little green tag: a triangle */}
          <svg width={240} height={200} style={{ position: "absolute", left: 2420, top: 470, transform: `scale(${popIn(t, B.tag + 1.5, 0.35)}) rotate(-10deg)` }}><path d="M 10 100 L 120 10 L 230 10 L 230 190 L 120 190 Z" fill={C.green} /><circle cx={60} cy={100} r={14} fill={C.paper} /></svg>
          <Label x={2440} y={690} t={t} at={B.nce} size={36}>No Cost EMI</Label>
          {/* six months: six bars */}
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 2750 + i * 60, top: 300, width: 44, height: 300, background: C.ink, transformOrigin: "50% 100%", transform: `scaleY(${p(t, B.sixm + i * 0.08, 0.3)})` }} />)}
          <Label x={2750} y={620} t={t} at={B.sixm + 0.4} size={40}>6 months</Label>
          {/* the salesperson: a half circle speaking */}
          <div style={{ position: "absolute", left: 3180, top: 140, width: 560, height: 280, borderRadius: "280px 280px 0 0", background: C.ink, transform: `scale(${popIn(t, B.store, 0.4)})`, transformOrigin: "50% 100%", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 30, boxSizing: "border-box" }}>
            <div style={{ fontFamily: F.headline, fontSize: 36, color: C.paper, textAlign: "center", width: 420, opacity: p(t, B.sir, 0.3) }}>“Sir, same price, just in instalments.”</div>
          </div>
          {/* the big zero */}
          <div style={{ position: "absolute", left: 3260, top: 470, width: 320, height: 320, borderRadius: 160, border: `50px solid ${C.highlighter}`, boxSizing: "border-box", transform: `scale(${popIn(t, B.bigzero + 0.8, 0.45)})` }} />
          <Label x={3620} y={600} t={t} at={B.bigzero + 1.4} size={44}>interest</Label>
          {/* the six payments add back up to the square */}
          {t > B.addup && <div style={{ position: "absolute", left: 2100, top: 120, width: 1800, height: 780, background: C.paper, opacity: p(t, B.addup, 0.3) * (1 - p(t, B.catchQ + 0.1, 0.4)) }} />}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const k = p(t, B.addup + 0.4 + i * 0.4, 0.4);
            return t < B.addup ? null : <div key={i} style={{ position: "absolute", left: 2150 + (i * SIDE) / 6 * (0.6 + 0.4 * regroup), top: 260, width: SIDE / 6 - 6, height: SIDE * 0.9, background: i % 2 ? C.highlighter : "#FFD23F", transformOrigin: "50% 100%", transform: `scaleY(${k})`, opacity: 1 - p(t, B.catchQ + 0.1, 0.4) }} />;
          })}
          <Label x={2150} y={150} t={t} at={52.7} size={56}>≈ ₹1,00,000</Label>
        </div>
        {/* the closing question, with the tiny square called out */}
        {t > B.catchQ + 0.6 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", transform: `scale(${popIn(t, B.catchQ + 0.6, 0.4)})` }}>
            <span style={{ fontFamily: F.headline, fontSize: 120, color: C.paper, background: C.red, padding: "8px 40px", borderRadius: 16 }}>Where's the catch?</span>
          </div>
        )}
      </div>
      <Grain opacity={0.08} />
      <Vignette strength={0.3} />
      <Soundtrack cues={baseCues([[0.25, "pop", 0.5], [B.rupees - 0.9, "riser", 0.4], [B.story + 0.3, "whoosh", 0.5], [B.bigzero + 0.8, "pop", 0.5], [B.catchQ + 0.4, "whoosh", 0.4]] as Cue[])} />
      <EndSlate t={t} id="M" name="To-scale shapes" line="Money drawn to scale: ₹1 lakh is a big square, ₹796 is a tiny one." />
    </AbsoluteFill>
  );
};
