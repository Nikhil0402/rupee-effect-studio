// Concept A: "Follow the asterisk". The whole video lives on one giant page of fine print.
// The camera flies across it; every promise has an asterisk, and the camera follows it down to the footnote.
// Unknowns are redaction bars (open loops) that get un-redacted when the video answers them.
import React from "react";
import { AbsoluteFill, staticFile, Img } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { B, EndSlate, Hi, baseCues } from "./lib";
import { useT, p, popIn, camAt, World, Grain, Vignette, shake, Soundtrack, inr, CamKey, Cue } from "./shared";

const C = colors;
const PAGE_W = 2400;
const PAGE_H = 3400;

const keys: CamKey[] = [
  { t: 0, x: 760, y: 470, z: 1.05 },
  { t: 2.9, x: 860, y: 470, z: 1.2, dur: 2.9 }, // slow push while the ad reads
  { t: 3.45, x: 700, y: 1290, z: 1.15, dur: 0.5 }, // whip down to the EMI table
  { t: 6.7, x: 700, y: 1330, z: 1.22, dur: 3.2 },
  { t: 7.15, x: 700, y: 1450, z: 1.05, dur: 0.45 },
  { t: 9.0, x: 1200, y: 1700, z: 0.3, dur: 0.85 }, // pull back: the whole page
  { t: 10.55, x: 1750, y: 3110, z: 1.1, dur: 1.2 }, // dive to the footnote
  { t: 14.3, x: 1760, y: 3110, z: 1.25, dur: 3.6 },
  { t: 15.4, x: 1700, y: 3140, z: 0.95, dur: 1.0 },
  { t: 19.2, x: 1750, y: 1420, z: 0.92, dur: 0.9 }, // up to the redacted clauses
  { t: 24.4, x: 1750, y: 1450, z: 1.02, dur: 5.0 },
  { t: 25.3, x: 1750, y: 2330, z: 1.08, dur: 0.75 }, // the margin note
  { t: 28.4, x: 1760, y: 2330, z: 1.16, dur: 3.0 },
  { t: 29.4, x: 670, y: 1990, z: 1.12, dur: 0.8 },
  { t: 31.6, x: 670, y: 2360, z: 1.0, dur: 0.6 },
  { t: 41.0, x: 680, y: 2380, z: 1.12, dur: 8.0 },
  { t: 42.6, x: 670, y: 2810, z: 1.1, dur: 0.7 },
  { t: 47.7, x: 670, y: 3130, z: 1.05, dur: 0.6 },
  { t: 50.8, x: 700, y: 1330, z: 1.0, dur: 0.7 },
  { t: 54.6, x: 1400, y: 470, z: 1.8, dur: 0.75 },
  { t: 56.5, x: 1400, y: 470, z: 2.0, dur: 2.0 },
];

const cues: Cue[] = [
  [0.0, "pop", 0.4], [0.55, "pop", 0.5], [1.1, "marker", 0.5], [2.0, "scribble", 0.6],
  [3.0, "whoosh", 0.55],
  [3.36, "tick"], [3.74, "tick"], [4.06, "tick"], [4.44, "tick"], [4.75, "tick"], [5.24, "tick"], [6.07, "ding", 0.5],
  [6.8, "marker", 0.55],
  [8.15, "whoosh", 0.6], [9.0, "riser", 0.6], [9.4, "whoosh", 0.45],
  ...Array.from({ length: 12 }, (_, i): Cue => [10.61 + i * 0.15, "tick", 0.35]),
  [12.4, "slam", 0.9], [12.85, "paper", 0.4],
  [17.0, "pop", 0.5],
  [18.3, "whoosh", 0.55], [19.51, "stamp", 0.8], [19.95, "stamp", 0.8], [20.39, "stamp", 0.85], [22.6, "marker", 0.5],
  [24.6, "whoosh", 0.5], [25.55, "marker", 0.5], [26.4, "scribble", 0.4],
  [28.5, "whoosh", 0.5],
];

// highlighter swipe behind text
const Swipe: React.FC<{ k: number; color?: string; children: React.ReactNode; pad?: number }> = ({ k, color = C.highlighter, children, pad = 10 }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span
      style={{
        position: "absolute",
        left: -pad,
        right: -pad,
        top: "18%",
        bottom: "8%",
        background: color,
        transformOrigin: "left center",
        transform: `scaleX(${k}) skewX(-8deg)`,
        borderRadius: 6,
        opacity: 0.95,
      }}
    />
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);

const Block: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; pad?: number }> = ({ x, y, w, h, children, pad = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: C.paper, padding: pad, boxSizing: "border-box" }}>{children}</div>
);

const Ad: React.FC<{ t: number }> = ({ t }) => {
  const z = popIn(t, 0.55, 0.45);
  const i = popIn(t, 1.08, 0.45);
  const star = popIn(t, 1.55, 0.5);
  const pulse = (t > 8.2 && t < 10.2) || t > 54 ? 1.6 + 0.5 * Math.abs(Math.sin((t - 8.2) * 7)) : 1;
  const tick = p(t, 1.98, 0.45);
  return (
    <Block x={170} y={190} w={1500} h={560}>
      <div style={{ fontFamily: fonts.mono, fontSize: 26, color: C.ink, opacity: 0.55, letterSpacing: 3, marginLeft: 50, marginTop: 30 }}>FESTIVE SALE · SMARTPHONES</div>
      <div style={{ fontFamily: fonts.headline, fontSize: 190, lineHeight: 0.95, color: C.ink, marginLeft: 40, marginTop: 20 }}>
        <div style={{ transform: `scale(${z})`, transformOrigin: "left bottom", display: "inline-block" }}>
          <Swipe k={p(t, 1.1, 0.5)}>ZERO</Swipe>
        </div>
        <br />
        <div style={{ transform: `scale(${i})`, transformOrigin: "left bottom", display: "inline-block" }}>
          INTEREST
          <span
            style={{
              display: "inline-block",
              color: t > 8.2 ? C.highlighter : C.ink,
              transform: `scale(${star * pulse}) rotate(${(1 - star) * 120}deg)`,
              textShadow: t > 8.2 ? `0 0 30px ${C.highlighter}` : "none",
              WebkitTextStroke: t > 8.2 ? `4px ${C.ink}` : undefined,
            }}
          >
            *
          </span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 1010, top: 470, background: C.green, color: C.ink, whiteSpace: "nowrap", fontFamily: fonts.headline, fontSize: 40, padding: "10px 24px", borderRadius: 10, transform: `rotate(-6deg) scale(${0.9 + 0.1 * popIn(t, 0, 0.4)})` }}>No Cost EMI · 6 months</div>
      {/* "You checked." */}
      <svg width="260" height="260" viewBox="0 0 260 260" style={{ position: "absolute", left: 1180, top: 40 }}>
        <path d="M 30 140 L 100 210 L 235 40" fill="none" stroke={C.green} strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tick} />
      </svg>
      <div style={{ position: "absolute", left: 1200, top: 310, fontFamily: fonts.body, fontWeight: 800, fontSize: 44, color: C.ink, opacity: p(t, 2.1, 0.3) }}>you checked.</div>
    </Block>
  );
};

const Table: React.FC<{ t: number }> = ({ t }) => {
  const rowAt = [3.36, 3.74, 4.06, 4.44, 4.75, 5.24];
  const total = popIn(t, 6.07, 0.45);
  const interest = p(t, 6.8, 0.55);
  return (
    <Block x={250} y={1000} w={900} h={740} pad={40}>
      <div style={{ fontFamily: fonts.headline, fontSize: 54, color: C.ink, marginBottom: 18 }}>6 EMIs</div>
      {rowAt.map((a, i) => {
        const k = p(t, a, 0.3);
        return (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: fonts.mono, fontSize: 38, color: C.ink, height: 58, opacity: k, transform: `translateX(${(1 - k) * -40}px)` }}>
            <span>EMI {i + 1}/6</span>
            <span style={{ flex: 1, borderBottom: `3px dotted ${C.paperDim}`, margin: "0 16px 18px" }} />
            <span>₹16,667</span>
          </div>
        );
      })}
      <div style={{ borderTop: `4px solid ${C.ink}`, marginTop: 6, paddingTop: 12, display: "flex", justifyContent: "space-between", fontFamily: fonts.mono, fontWeight: 700, fontSize: 44, color: C.ink, transform: `scale(${total})`, transformOrigin: "left center" }}>
        <span>Total</span>
        <span>₹1,00,000 ✓</span>
      </div>
      <div style={{ marginTop: 34, display: "flex", justifyContent: "space-between", fontFamily: fonts.mono, fontWeight: 700, fontSize: 50, color: C.ink, opacity: p(t, 6.7, 0.2) }}>
        <Swipe k={interest} color={C.green}>Interest</Swipe>
        <Swipe k={interest} color={C.green}>₹0</Swipe>
      </div>
    </Block>
  );
};

// dotted trail from the asterisk to the footnote
const Trail: React.FC<{ t: number }> = ({ t }) => {
  const k = p(t, 8.9, 1.2);
  const fade = 1 - p(t, 11.0, 0.6);
  return (
    <svg width={PAGE_W} height={PAGE_H} style={{ position: "absolute", left: 0, top: 0, opacity: fade }}>
      <path
        d="M 1640 330 C 2250 500, 2250 1200, 1900 1800 S 1500 2600, 1400 2990"
        fill="none"
        stroke={C.ink}
        strokeWidth={14}
        strokeLinecap="round"
        strokeDasharray="2 38"
        style={{ clipPath: `inset(0 0 ${(1 - k) * 100}% 0)` }}
      />
    </svg>
  );
};

const Footnote: React.FC<{ t: number }> = ({ t }) => {
  const n = Math.min(796, Math.max(0, ((t - 10.61) / (12.4 - 10.61)) * 796));
  const slam = popIn(t, 12.4, 0.35);
  const q = popIn(t, 17.0, 0.45);
  return (
    <Block x={1280} y={2950} w={960} h={380} pad={36}>
      <div style={{ fontFamily: fonts.mono, fontSize: 30, color: C.ink, opacity: 0.7 }}>* YOUR CARD STATEMENT</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: fonts.mono, fontSize: 36, color: C.ink, marginTop: 18, opacity: 0.8 }}>
        <span>Interest</span>
        <span>₹0</span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 26, marginTop: 10, opacity: t > 10.5 ? 1 : 0 }}>
        <span style={{ fontFamily: fonts.headline, fontSize: 150, color: C.red, transform: `scale(${t < 12.4 ? 0.8 : 0.8 + 0.2 * slam})`, transformOrigin: "left bottom", display: "inline-block" }}>
          +₹{inr(n)}
        </span>
        <span
          style={{
            fontFamily: fonts.headline,
            fontSize: 110,
            background: C.highlighter,
            color: C.ink,
            padding: "0 22px",
            borderRadius: 12,
            transform: `scale(${q}) rotate(${-8 + (1 - q) * 30}deg)`,
            display: "inline-block",
          }}
        >
          ?
        </span>
      </div>
      <div style={{ fontFamily: fonts.mono, fontSize: 34, color: C.red, opacity: p(t, 12.85, 0.3), marginTop: -6 }}>you never agreed to this</div>
    </Block>
  );
};

const Redacted: React.FC<{ t: number }> = ({ t }) => {
  const at = [19.51, 19.95, 20.39];
  const arrow = p(t, 22.6, 1.5);
  return (
    <Block x={1280} y={1000} w={960} h={900} pad={40}>
      <div style={{ fontFamily: fonts.headline, fontSize: 58, color: C.ink, marginBottom: 20, opacity: p(t, 18.4, 0.4) }}>3 hidden costs</div>
      {at.map((a, i) => {
        const k = popIn(t, a, 0.35);
        return (
          <div key={i} style={{ marginBottom: 34, transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 2), transformOrigin: "left center" }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 28, color: C.ink, opacity: 0.6 }}>CLAUSE {i + 1}</div>
            {Array.from({ length: i + 1 }).map((_, j) => (
              <div key={j} style={{ height: 34, width: `${92 - j * 14}%`, background: C.ink, marginTop: 10, borderRadius: 3 }} />
            ))}
          </div>
        );
      })}
      <svg width="880" height="90" style={{ position: "absolute", left: 40, bottom: 40 }}>
        <path d="M 20 45 L 840 45" stroke={C.highlighter} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} />
        <path d="M 800 15 L 850 45 L 800 75" fill="none" stroke={C.highlighter} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" opacity={arrow > 0.95 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", left: 50, bottom: 120, fontFamily: fonts.mono, fontWeight: 700, fontSize: 30, color: C.ink, opacity: p(t, 22.6, 0.3) }}>EASIEST</div>
      <div style={{ position: "absolute", right: 50, bottom: 120, fontFamily: fonts.mono, fontWeight: 700, fontSize: 30, color: C.ink, opacity: p(t, 24.0, 0.3) }}>HARDEST</div>
    </Block>
  );
};

const MarginNote: React.FC<{ t: number }> = ({ t }) => {
  const k = popIn(t, 25.36, 0.45);
  const circle = p(t, 27.9, 0.5);
  return (
    <Block x={1280} y={2080} w={960} h={520} pad={44}>
      <div style={{ fontFamily: fonts.headline, fontSize: 120, color: C.ink, transform: `scale(${k})`, transformOrigin: "left center", lineHeight: 1.05 }}>
        + 1 <Swipe k={p(t, 25.6, 0.5)}>question</Swipe>
      </div>
      <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 54, color: C.ink, marginTop: 20, opacity: p(t, 26.3, 0.4) }}>that gets you a better deal</div>
      <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 54, color: C.ink, opacity: p(t, 27.6, 0.4) }}>at the counter.</div>
      <svg width="900" height="200" style={{ position: "absolute", left: 20, top: 290 }}>
        <path d="M 10 150 C 200 120, 420 135, 560 128" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circle} />
      </svg>
    </Block>
  );
};


// ---- act 2: the popular story, further down the same page ----
const Story: React.FC<{ t: number }> = ({ t }) => {
  if (t < 28.5) return null;
  const tag = popIn(t, B.tag + 0.9, 0.45);
  const zero = popIn(t, B.bigzero + 1.6, 0.45);
  return (
    <>
      <Block x={170} y={1880} w={1000} h={200} pad={40}>
        <div style={{ fontFamily: fonts.mono, fontSize: 28, color: C.ink, opacity: 0.6, letterSpacing: 3 }}>SECTION 2</div>
        <div style={{ fontFamily: fonts.headline, fontSize: 70, color: C.ink, transform: `scale(${popIn(t, B.story + 0.2, 0.4)})`, transformOrigin: "left" }}>The story <Hi k={p(t, 30.0, 0.4)}>everyone</Hi> believes</div>
      </Block>
      <Block x={170} y={2120} w={1000} h={500} pad={40}>
        <div style={{ fontFamily: fonts.mono, fontSize: 30, color: C.ink, opacity: p(t, B.app, 0.3) }}>SHOPPING APP · SMARTPHONE</div>
        <div style={{ display: "flex", gap: 40, marginTop: 24, alignItems: "center" }}>
          <div style={{ width: 230, height: 330, borderRadius: 34, background: C.ink, transform: `scale(${popIn(t, B.app + 0.4, 0.45)})` }} />
          <div>
            <div style={{ fontFamily: fonts.headline, fontSize: 120, color: C.ink, opacity: p(t, B.lakh + 1.0, 0.3) }}>₹1,00,000</div>
            <div style={{ display: "inline-block", marginTop: 20, background: C.green, color: C.ink, fontFamily: fonts.headline, fontSize: 46, padding: "10px 24px", borderRadius: 10, whiteSpace: "nowrap", transform: `scale(${tag}) rotate(-4deg)` }}>No Cost EMI{t > B.sixm ? " · 6 months" : ""}</div>
          </div>
        </div>
      </Block>
      <Block x={170} y={2660} w={1000} h={300} pad={44}>
        <div style={{ fontFamily: fonts.mono, fontSize: 28, color: C.ink, opacity: 0.6 }}>AT THE STORE</div>
        <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 60, color: C.ink, marginTop: 16, clipPath: `inset(0 ${(1 - p(t, B.sir, 2.2, (x: number) => x)) * 100}% 0 0)` }}>"Sir, same price, just in instalments."</div>
      </Block>
      <Block x={170} y={2990} w={1000} h={300} pad={40}>
        <div style={{ display: "flex", alignItems: "center", gap: 50 }}>
          <div style={{ fontFamily: fonts.headline, fontSize: 90, color: C.ink }}>INTEREST</div>
          <div style={{ fontFamily: fonts.headline, fontSize: 230, color: C.ink, transform: `scale(${zero})`, lineHeight: 1 }}><Hi k={p(t, B.bigzero + 2.0, 0.4)} color={C.green}>0</Hi></div>
        </div>
      </Block>
    </>
  );
};
const Catch: React.FC<{ t: number }> = ({ t }) => {
  if (t < B.catchQ) return null;
  return (
    <div style={{ position: "absolute", left: 1420, top: 600, fontFamily: fonts.headline, fontSize: 64, color: C.ink, background: C.highlighter, padding: "6px 22px", borderRadius: 10, transform: `scale(${popIn(t, B.catchQ + 0.4, 0.4)}) rotate(-6deg)`, whiteSpace: "nowrap" }}>where's the catch?</div>
  );
};

export const FinePrint: React.FC = () => {
  const t = useT();
  const cam = camAt(t, keys);
  const s = shake(t, 12.4, 18);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <World cam={{ ...cam, x: cam.x + s.x / cam.z, y: cam.y + s.y / cam.z }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: PAGE_W, height: PAGE_H, boxShadow: "0 40px 120px rgba(0,0,0,.6)" }}>
          <Img src={staticFile("stylelab/page.png")} style={{ width: PAGE_W, height: PAGE_H, display: "block" }} />
          <Ad t={t} />
          <Table t={t} />
          <Redacted t={t} />
          <MarginNote t={t} />
          <Footnote t={t} />
          <Story t={t} />
          <Catch t={t} />
          <Trail t={t} />
        </div>
      </World>
      <Grain opacity={0.1} />
      <Vignette strength={0.35} />
      <Soundtrack cues={[...cues, ...baseCues().filter((c) => c[0] > 28.5), [B.catchQ + 0.4, "marker", 0.5]]} />
      <EndSlate t={t} id="A" name="Follow the asterisk" line="One giant page of fine print. The camera follows the asterisk." />
    </AbsoluteFill>
  );
};
