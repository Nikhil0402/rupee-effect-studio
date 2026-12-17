// Concept C: "The Scan". Two worlds in one frame. The ad world is bright, clean and cheerful (the promise).
// The Fine Print Scan is a highlighter-yellow bar that sweeps across the screen; behind it the same scene
// turns into an X-ray blueprint on ink, where the hidden parts and the real ₹ costs live.
// Hidden costs are locked compartments inside the product, deeper = harder to spot.
import React from "react";
import { AbsoluteFill } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { B, EndSlate, baseCues, Actor, Hi, ScanBar as Scan2, scanX as scanAt } from "./lib";
import { SALES, RAHUL } from "./characters/Person";
import { useT, p, popIn, camAt, World, Grain, Vignette, shake, Soundtrack, inr, CamKey, Cue } from "./shared";

const C = colors;
const SCAN_FROM = 8.35;
const SCAN_TO = 10.35;

const keys: CamKey[] = [
  { t: 0, x: 960, y: 540, z: 1.0 },
  { t: 8.0, x: 960, y: 540, z: 1.08, dur: 8.0 },
  { t: 10.5, x: 960, y: 540, z: 1.0, dur: 0.6 },
  { t: 14.6, x: 900, y: 560, z: 1.06, dur: 4.0 },
  { t: 19.2, x: 1060, y: 470, z: 1.32, dur: 0.9 }, // into the phone
  { t: 24.6, x: 1080, y: 480, z: 1.4, dur: 5.0 },
  { t: 25.5, x: 1150, y: 560, z: 0.86, dur: 0.8 }, // pull out to the counter
  { t: 29.4, x: 1150, y: 560, z: 0.9, dur: 3.5 },
];

const PHONE = { x: 790, y: 110, w: 360, h: 720 };
const coins = [3.36, 3.74, 4.06, 4.44, 4.75, 5.24];
const COMP = [
  { y: 250, at: 19.51 },
  { y: 430, at: 19.95 },
  { y: 610, at: 20.39 },
];

const H: React.CSSProperties = { fontFamily: fonts.headline, lineHeight: 0.95, position: "absolute" };

const AdLayer: React.FC<{ t: number }> = ({ t }) => {
  const badge = popIn(t, 6.8, 0.45);
  const total = popIn(t, 6.07, 0.4);
  const bob = Math.sin(t * 2.2) * 8;
  return (
    <div style={{ position: "absolute", left: -400, top: -300, width: 2720, height: 1680, background: `radial-gradient(circle at 50% 45%, #FFFFFF 0%, ${C.paper} 55%, #E4DFD0 100%)` }}>
      <div style={{ position: "absolute", left: 400, top: 300, width: 1920, height: 1080 }}>
        {/* headline */}
        <div style={{ ...H, left: 120, top: 250, fontSize: 150, color: C.ink, transform: `scale(${popIn(t, 0.55, 0.45)})`, transformOrigin: "left bottom" }}>ZERO</div>
        <div style={{ ...H, left: 120, top: 400, fontSize: 110, color: C.ink, transform: `scale(${popIn(t, 1.13, 0.45)})`, transformOrigin: "left bottom" }}>INTEREST</div>
        <svg width="220" height="200" viewBox="0 0 260 260" style={{ position: "absolute", left: 520, top: 110 }}>
          <path d="M 30 140 L 100 210 L 235 40" fill="none" stroke={C.ink} strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p(t, 1.98, 0.4)} />
        </svg>
        {/* phone */}
        <div style={{ position: "absolute", left: PHONE.x, top: PHONE.y + bob, width: PHONE.w, height: PHONE.h, borderRadius: 56, background: "#16161b", boxShadow: "0 50px 90px rgba(0,0,0,.35)", padding: 18, boxSizing: "border-box" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 40, background: "linear-gradient(160deg,#3a3f55,#1f2233 60%,#2b2f45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: 60, boxSizing: "border-box" }}>
            <div style={{ fontFamily: fonts.headline, fontSize: 52, color: C.paper }}>₹1,00,000</div>
            <div style={{ marginTop: 18, width: 220, height: 56, borderRadius: 14, background: C.paper, color: C.ink, fontFamily: fonts.body, fontWeight: 800, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>Buy now</div>
          </div>
          <div style={{ position: "absolute", left: 200, top: 120, background: C.green, color: C.ink, whiteSpace: "nowrap", fontFamily: fonts.headline, fontSize: 40, padding: "12px 26px", borderRadius: 12, transform: `rotate(-8deg) scale(${popIn(t, 0.1, 0.45)})`, boxShadow: "0 12px 30px rgba(0,0,0,.25)" }}>No Cost EMI</div>
        </div>
        {/* six coins */}
        {coins.map((a, i) => {
          const k = p(t, a, 0.35);
          return (
            <div key={i} style={{ position: "absolute", left: 640 + i * 110, top: 880 - (1 - k) * 260, width: 96, height: 96, borderRadius: 48, background: C.ink, color: C.paper, opacity: k, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.mono, fontWeight: 700, fontSize: 26 }}>
              EMI
            </div>
          );
        })}
        <div style={{ ...H, left: 1250, top: 600, fontSize: 80, color: C.ink, transform: `scale(${total})`, transformOrigin: "left center" }}>₹1,00,000 ✓</div>
        <div style={{ position: "absolute", left: 1255, top: 690, fontFamily: fonts.body, fontWeight: 800, fontSize: 38, color: C.ink, opacity: p(t, 6.2, 0.3) }}>6 EMIs = the phone's price</div>
        {/* ₹0 badge */}
        <div style={{ position: "absolute", left: 1330, top: 170, width: 300, height: 300, transform: `scale(${badge}) rotate(${-12 + Math.sin(t * 3) * 4}deg)` }}>
          <svg width="300" height="300" viewBox="-150 -150 300 300" style={{ position: "absolute" }}>
            <polygon fill={C.green} points={Array.from({ length: 28 }, (_, i) => { const r = i % 2 ? 120 : 148; const a = (i / 28) * Math.PI * 2; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(" ")} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: fonts.headline, color: C.ink }}>
            <div style={{ fontSize: 110, lineHeight: 1 }}>₹0</div>
            <div style={{ fontSize: 34 }}>interest</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const XLine = "rgba(244,241,232,.85)";

const XrayLayer: React.FC<{ t: number }> = ({ t }) => {
  const n = Math.min(796, Math.max(0, ((t - 10.61) / 1.79) * 796));
  const slam = popIn(t, 12.4, 0.35);
  const path = p(t, 15.4, 2.2);
  const gauge = p(t, 22.6, 1.45);
  const bubble = popIn(t, 25.36, 0.45);
  return (
    <div style={{ position: "absolute", left: -400, top: -300, width: 2720, height: 1680, background: C.ink }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(244,241,232,.06) 2px, transparent 2px), linear-gradient(90deg, rgba(244,241,232,.06) 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 400, top: 300, width: 1920, height: 1080 }}>
        {/* the ad's promise, as an outline, with its asterisk */}
        <div style={{ ...H, left: 120, top: 250, fontSize: 150, color: "transparent", WebkitTextStroke: `3px ${XLine}` }}>ZERO</div>
        <div style={{ ...H, left: 120, top: 400, fontSize: 110, color: "transparent", WebkitTextStroke: `3px ${XLine}` }}>
          INTEREST<span style={{ color: C.paper, WebkitTextStroke: "0" }}>*</span>
        </div>
        {/* the cost */}
        <div style={{ ...H, left: 120, top: 560, fontSize: 170, color: C.red, opacity: t > 10.55 ? 1 : 0, transform: `scale(${t < 12.4 ? 0.82 : 0.82 + 0.18 * slam})`, transformOrigin: "left top", whiteSpace: "nowrap" }}>+₹{inr(n)}</div>
        <div style={{ position: "absolute", left: 126, top: 740, fontFamily: fonts.mono, fontSize: 36, color: C.red, opacity: p(t, 12.85, 0.3) }}>you never agreed to this</div>
        {/* phone, as a blueprint */}
        <div style={{ position: "absolute", left: PHONE.x, top: PHONE.y, width: PHONE.w, height: PHONE.h, borderRadius: 56, border: `4px solid ${XLine}`, boxSizing: "border-box" }}>
          <div style={{ position: "absolute", inset: 18, borderRadius: 40, border: `2px dashed rgba(244,241,232,.4)` }} />
          <div style={{ position: "absolute", left: 22, top: -44, fontFamily: fonts.mono, fontSize: 24, color: "rgba(244,241,232,.6)", letterSpacing: 3 }}>PRODUCT · ₹1,00,000</div>
        </div>
        {COMP.map((c, i) => {
          const k = popIn(t, c.at, 0.4);
          const on = t > c.at;
          return (
            <div key={i} style={{ position: "absolute", left: PHONE.x + 50, top: c.y, width: PHONE.w - 100, height: 140, border: `3px ${on ? "solid" : "dashed"} ${on ? C.paper : "rgba(244,241,232,.3)"}`, borderRadius: 16, background: on ? `rgba(244,241,232,${0.05 + i * 0.05})` : "transparent", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", boxSizing: "border-box", transform: `scale(${on ? 0.9 + 0.1 * k : 1})` }}>
              <span style={{ fontFamily: fonts.headline, fontSize: 60, color: C.paper, opacity: on ? 1 : 0 }}>#{i + 1}</span>
              <svg width="64" height="74" viewBox="0 0 64 74" style={{ opacity: on ? 1 : 0 }}>
                <path d="M 14 34 V 22 a 18 18 0 0 1 36 0 V 34" fill="none" stroke={C.paper} strokeWidth="7" />
                <rect x="4" y="32" width="56" height="40" rx="8" fill={C.paper} />
              </svg>
            </div>
          );
        })}
        {/* trail from the cost into the product */}
        <svg width="1920" height="1080" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M 560 700 C 680 700, 700 560, 850 540" fill="none" stroke={C.red} strokeWidth="8" strokeDasharray="4 22" strokeLinecap="round" style={{ clipPath: `inset(0 ${(1 - path) * 100}% 0 0)` }} />
        </svg>
        <div style={{ position: "absolute", left: 600, top: 790, fontFamily: fonts.headline, fontSize: 64, color: C.paper, opacity: p(t, 16.6, 0.3) * (1 - p(t, 18.2, 0.25)) }}>
          where did it <span style={{ background: C.highlighter, color: C.ink, padding: "0 12px", borderRadius: 8 }}>come from?</span>
        </div>
        {/* depth gauge: easiest -> hardest */}
        <svg width="140" height="560" style={{ position: "absolute", left: PHONE.x + PHONE.w + 40, top: 240 }}>
          <path d="M 40 10 L 40 500" stroke={C.highlighter} strokeWidth="14" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - gauge} />
          <path d="M 12 470 L 40 520 L 68 470" fill="none" stroke={C.highlighter} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" opacity={gauge > 0.95 ? 1 : 0} />
        </svg>
        <div style={{ position: "absolute", left: PHONE.x + PHONE.w + 110, top: 236, fontFamily: fonts.mono, fontWeight: 700, fontSize: 28, color: C.paper, opacity: p(t, 22.6, 0.3) }}>EASIEST</div>
        <div style={{ position: "absolute", left: PHONE.x + PHONE.w + 110, top: 726, fontFamily: fonts.mono, fontWeight: 700, fontSize: 28, color: C.paper, opacity: p(t, 24.0, 0.3) }}>HARDEST</div>
        <div style={{ position: "absolute", left: 1200, top: 120, fontFamily: fonts.headline, fontSize: 56, color: C.paper, opacity: p(t, 18.4, 0.4) * (1 - p(t, 24.9, 0.3)) }}>3 hidden costs</div>
        {/* the counter + the one question */}
        <div style={{ position: "absolute", left: 300, top: 1010, width: 1700, height: 0, borderTop: `5px solid ${XLine}`, opacity: p(t, 25.0, 0.4) }} />
        <div style={{ position: "absolute", left: 300, top: 1030, fontFamily: fonts.mono, fontSize: 28, color: "rgba(244,241,232,.6)", letterSpacing: 4, opacity: p(t, 27.8, 0.3) }}>THE COUNTER</div>
        <div style={{ position: "absolute", left: 1420, top: 140, width: 620, transform: `scale(${bubble})`, transformOrigin: "left bottom" }}>
          <div style={{ background: C.paper, borderRadius: 28, padding: "34px 40px" }}>
            <div style={{ fontFamily: fonts.headline, fontSize: 92, color: C.ink, lineHeight: 1 }}>
              + 1 <span style={{ background: C.highlighter, padding: "0 10px", borderRadius: 8 }}>question</span>
            </div>
            <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 40, color: C.ink, marginTop: 14, opacity: p(t, 26.3, 0.3) }}>that gets you a better deal at the counter.</div>
          </div>
          <div style={{ width: 0, height: 0, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderTop: `44px solid ${C.paper}`, marginLeft: 80 }} />
        </div>
      </div>
    </div>
  );
};

const cues: Cue[] = [
  [0.1, "pop", 0.45], [0.55, "pop", 0.5], [1.13, "pop", 0.45], [2.0, "scribble", 0.5],
  ...coins.map((a): Cue => [a + 0.25, "tick", 0.55]), [6.07, "ding", 0.5], [6.8, "pop", 0.6],
  [8.2, "riser", 0.6], [8.35, "marker", 0.4], [8.9, "marker", 0.4], [9.45, "marker", 0.4], [10.0, "whoosh", 0.4],
  ...Array.from({ length: 12 }, (_, i): Cue => [10.61 + i * 0.15, "tick", 0.3]), [12.4, "slam", 0.9],
  [15.4, "scribble", 0.4], [17.5, "marker", 0.45], [18.4, "whoosh", 0.5],
  [19.51, "stamp", 0.75], [19.95, "stamp", 0.75], [20.39, "stamp", 0.8], [22.6, "marker", 0.45],
  [24.8, "whoosh", 0.5], [25.36, "pop", 0.55], [25.6, "marker", 0.4],
];

const ScanBar: React.FC<{ x: number; t: number }> = ({ x, t }) => {
  if (t < SCAN_FROM - 0.1 || t > SCAN_TO + 0.25) return null;
  const o = 1 - p(t, SCAN_TO, 0.25);
  return (
    <div style={{ position: "absolute", left: x - 14, top: 0, width: 28, height: 1080, background: C.highlighter, boxShadow: `0 0 60px 20px rgba(255,225,77,.55)`, opacity: o }}>
      <div style={{ position: "absolute", left: 40, top: 40, whiteSpace: "nowrap", fontFamily: fonts.mono, fontWeight: 700, fontSize: 28, color: C.ink, background: C.highlighter, padding: "6px 14px", borderRadius: 6 }}>FINE PRINT SCAN</div>
    </div>
  );
};


// ---- act 2: back to the bright ad world for the popular story; the scan starts again at "Where's the catch?" ----
const Story: React.FC<{ t: number }> = ({ t }) => {
  const z = 1 + (t - 28.7) * 0.004;
  const zero = popIn(t, 48.7, 0.45);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #FFFFFF 0%, ${C.paper} 55%, #E4DFD0 100%)`, transform: `scale(${z})` }}>
      <div style={{ ...H, left: 110, top: 90, fontSize: 72, color: C.ink, transform: `scale(${popIn(t, 28.9, 0.4)})`, transformOrigin: "left" }}>The story <Hi k={p(t, 30.0, 0.4)}>everyone</Hi> believes</div>
      {/* phone with the app */}
      <div style={{ position: "absolute", left: 760, top: 220, width: 380, height: 760, borderRadius: 58, background: "#16161b", padding: 18, boxSizing: "border-box", boxShadow: "0 50px 90px rgba(0,0,0,.35)", transform: `translateY(${(1 - p(t, 29.8, 0.6)) * 900}px)` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 42, background: "#FFFFFF", padding: 26, boxSizing: "border-box", fontFamily: fonts.body }}>
          <div style={{ fontWeight: 800, fontSize: 26, color: C.ink }}>Shopping app</div>
          <div style={{ height: 300, borderRadius: 20, background: "#ECE8DD", marginTop: 16, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 110, height: 220, borderRadius: 18, background: C.ink }} /></div>
          <div style={{ fontFamily: fonts.headline, fontSize: 52, color: C.ink, marginTop: 18, opacity: p(t, 33.9, 0.3) }}>₹1,00,000</div>
          <div style={{ display: "inline-block", marginTop: 10, background: C.green, color: C.ink, fontWeight: 800, fontSize: 24, padding: "6px 14px", borderRadius: 8, transform: `scale(${popIn(t, 37.44, 0.4)})`, transformOrigin: "left" }}>No Cost EMI{t > 39.15 ? " · 6 months" : ""}</div>
          <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", fontSize: 24, color: C.ink, opacity: p(t, 48.7, 0.3) }}><span>Interest</span><b>₹0</b></div>
          <div style={{ marginTop: 22, height: 64, borderRadius: 14, background: C.ink, color: C.paper, fontWeight: 800, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>Buy now</div>
        </div>
      </div>
      {/* the salesperson at the counter */}
      <div style={{ position: "absolute", left: 90, top: 300, opacity: p(t, 41.9, 0.3) }}>
        <Actor t={t} look={SALES} keys={[[0, "neutral"], [44.2, "explain"], [47.0, "thumbsUp"]]} talk={[[44.3, 46.85]]} width={330} />
      </div>
      {t > 44.2 && t < 47.1 && (
        <div style={{ position: "absolute", left: 380, top: 250, background: C.ink, color: C.paper, borderRadius: 26, padding: "22px 30px", fontFamily: fonts.body, fontWeight: 800, fontSize: 40, maxWidth: 360, transform: `scale(${popIn(t, 44.3, 0.35)})`, transformOrigin: "left bottom" }}>"Sir, same price, just in instalments."</div>
      )}
      <div style={{ position: "absolute", left: 0, top: 860, width: 1920, height: 230, background: "#C9A27A", borderTop: `8px solid ${C.ink}`, opacity: p(t, 41.9, 0.3) }} />
      {/* Rahul, adding it up */}
      <div style={{ position: "absolute", left: 1350, top: 300, transform: `translateX(${(1 - p(t, 40.5, 0.5)) * 700}px)` }}>
        <Actor t={t} look={RAHUL} keys={[[0, "neutral"], [41.0, "thumbsUp"], [50.2, "confused"], [53.97, "shocked"]]} width={330} />
      </div>
      <div style={{ position: "absolute", left: 1180, top: 170, width: 260, height: 260, transform: `scale(${zero}) rotate(-10deg)` }}>
        <svg width="260" height="260" viewBox="-150 -150 300 300" style={{ position: "absolute" }}><polygon fill={C.green} points={Array.from({ length: 28 }, (_, i) => { const r = i % 2 ? 120 : 148; const a = (i / 28) * Math.PI * 2; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(" ")} /></svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: fonts.headline, color: C.ink }}><div style={{ fontSize: 120, lineHeight: 1 }}>0</div><div style={{ fontSize: 30 }}>interest</div></div>
      </div>
      {t > 50.2 && (
        <div style={{ position: "absolute", left: 1150, top: 930, display: "flex", gap: 10, opacity: 1 - p(t, 53.8, 0.2) }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ width: 80, height: 80, borderRadius: 40, background: C.ink, color: C.paper, fontFamily: fonts.mono, fontWeight: 700, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${popIn(t, 50.6 + i * 0.3, 0.3)})` }}>EMI</div>
          ))}
          <div style={{ fontFamily: fonts.headline, fontSize: 60, color: C.ink, marginLeft: 16, alignSelf: "center", opacity: p(t, 52.9, 0.3) }}>= ₹1,00,000 ✓</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
const Catch: React.FC<{ t: number }> = ({ t }) => {
  if (t < 54.0) return null;
  const x = scanAt(t, 54.0, 1.3);
  return (
    <AbsoluteFill style={{ clipPath: `inset(0 ${Math.max(0, 1920 - x)}px 0 0)`, background: C.ink }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(244,241,232,.06) 2px, transparent 2px), linear-gradient(90deg, rgba(244,241,232,.06) 2px, transparent 2px)", backgroundSize: "60px 60px" }} />
      <div style={{ ...H, left: 0, right: 0, top: 380, textAlign: "center", fontSize: 170, color: C.paper }}>Where's the <span style={{ color: C.highlighter }}>catch?</span></div>
    </AbsoluteFill>
  );
};

export const XrayScan: React.FC = () => {
  const t = useT();
  const cam = camAt(t, keys);
  const s = shake(t, 12.4, 16);
  const scan = p(t, SCAN_FROM, SCAN_TO - SCAN_FROM, (x: number) => x * x * (3 - 2 * x));
  const scanX = -40 + scan * 2000; // screen-space
  const camS = { ...cam, x: cam.x + s.x / cam.z, y: cam.y + s.y / cam.z };
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {t < SCAN_TO + 0.05 && (
        <World cam={camS}>
          <AdLayer t={t} />
        </World>
      )}
      {t > SCAN_FROM && (
        <AbsoluteFill style={{ clipPath: t < SCAN_TO ? `inset(0 ${1920 - scanX}px 0 0)` : undefined }}>
          <World cam={camS}>
            <XrayLayer t={t} />
          </World>
        </AbsoluteFill>
      )}
      <ScanBar x={scanX} t={t} />
      {t >= 28.6 && <Story t={t} />}
      <Catch t={t} />
      <Scan2 t={t} from={54.0} dur={1.3} />
      <Grain opacity={0.1} />
      <Vignette strength={0.4} />
      <Soundtrack cues={[...cues, ...baseCues().filter((c) => c[0] > 28.5), [28.6, "whoosh", 0.5], [54.0, "marker", 0.4], [54.5, "marker", 0.4]]} />
      <EndSlate t={t} id="C" name="Fine print scan" line="A bright ad world. The scan bar turns it into an X-ray." />
    </AbsoluteFill>
  );
};
