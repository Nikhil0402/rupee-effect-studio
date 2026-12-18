// Shared building blocks for the 13 one-minute style samples (same VO, same beats, different looks).
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { p, popIn, inr, Cue } from "./shared";
import { Person, POSES, Pose, Look } from "./characters/Person";
import timing from "./vo-timing.json";

export const C = colors;
export const F = fonts;
export const VO_END = 55.1;

// ---- beat clock (seconds), shared by every style ----
export const B = {
  ad: 0, zero: 0.81, interest: 1.13, checked: 1.98, six: 3.05, emiAt: [3.36, 3.74, 4.06, 4.44, 4.75, 5.24], price: 6.07, zero2: 6.8,
  why: 8.18, statement: 9.32, seven: 10.61, rupees: 12.4, never: 12.85,
  end: 14.67, where: 17.06, three: 19.51, costAt: [19.51, 19.95, 20.39], easiest: 22.62, hardest: 24.05,
  question: 25.36, counter: 28.02,
  story: 28.7, app: 31.09, lakh: 32.82, tag: 35.08, nce: 37.44, sixm: 39.15,
  feels: 40.55, store: 41.99, sir: 44.3, bigzero: 47.13, addup: 50.21, catchQ: 53.97, outro: 55.3,
};
export const meter796 = (t: number) => Math.min(796, Math.max(0, ((t - B.seven) / (B.rupees - B.seven)) * 796));

export const speaking = (t: number) => (timing.sentences as number[][]).some(([a, b]) => t >= a && t <= b);
export const WORDS = timing.words as [string, number, number][];

// standard sound design per beat; styles add their own on top
export const baseCues = (extra: Cue[] = []): Cue[] => [
  [B.zero - 0.05, "pop", 0.45], [B.checked, "scribble", 0.4], [B.six - 0.1, "whoosh", 0.4],
  ...B.emiAt.map((a): Cue => [a, "tick", 0.45]), [B.price, "ding", 0.45], [B.zero2, "pop", 0.5],
  [B.why - 0.05, "whoosh", 0.5], ...Array.from({ length: 12 }, (_, i): Cue => [B.seven + i * 0.15, "tick", 0.28]), [B.rupees, "slam", 0.85],
  [B.end - 0.1, "whoosh", 0.4], ...B.costAt.map((a): Cue => [a, "stamp", 0.65]), [B.easiest, "marker", 0.4],
  [B.question - 0.05, "pop", 0.5], [B.story - 0.1, "riser", 0.45], [B.app, "whoosh", 0.4], [B.lakh + 1.1, "ding", 0.35],
  [B.tag, "pop", 0.45], [B.store, "whoosh", 0.4], [B.sir, "pop", 0.4], [B.bigzero + 1.6, "slam", 0.5],
  ...B.emiAt.map((a): Cue => [B.addup + 0.4 + (a - 3.36) * 0.8, "tick", 0.4]), [B.catchQ, "riser", 0.5], [B.outro, "whoosh", 0.5], [B.outro + 0.3, "stamp", 0.6],
  ...extra,
];

// ---- type helpers ----
export const Hi: React.FC<{ k: number; color?: string; children: React.ReactNode; ink?: boolean }> = ({ k, color = C.highlighter, children, ink = true }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: -12, right: -12, top: "14%", bottom: "6%", background: color, transformOrigin: "left", transform: `scaleX(${k}) skewX(-8deg)`, borderRadius: 6 }} />
    <span style={{ position: "relative", color: ink && k > 0.5 ? C.ink : undefined }}>{children}</span>
  </span>
);
export const GOLD: React.CSSProperties = { background: "linear-gradient(180deg,#FFE97A 0%,#FFD23F 45%,#E9A21A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 18px rgba(233,162,26,.35))" };
export const Pop: React.FC<{ t: number; at: number; children: React.ReactNode; style?: React.CSSProperties; from?: "left" | "bottom" | "scale" }> = ({ t, at, children, style, from = "scale" }) => {
  if (t < at) return null;
  const k = popIn(t, at, 0.4);
  const tr = from === "scale" ? `scale(${k})` : from === "left" ? `translateX(${(1 - p(t, at, 0.3)) * -120}px)` : `translateY(${(1 - p(t, at, 0.3)) * 80}px)`;
  return <div style={{ ...style, transform: `${style?.transform ?? ""} ${tr}`, opacity: Math.min(1, (t - at) * 8) }}>{children}</div>;
};
// show children only in [a, b) with a quick fade out
export const Win: React.FC<{ t: number; a: number; b: number; children: React.ReactNode; fade?: number }> = ({ t, a, b, children, fade = 0.2 }) => {
  if (t < a || t >= b) return null;
  return <AbsoluteFill style={{ opacity: 1 - p(t, b - fade, fade) }}>{children}</AbsoluteFill>;
};

// ---- characters with pose keyframes, talking mouth and blinks ----
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const arm = (x: Pose["left"], y: Pose["left"]) => ({ ...(k < 0.5 ? x : y), to: [lerp(x.to[0], y.to[0], k), lerp(x.to[1], y.to[1], k)] as [number, number], handAngle: x.handAngle !== undefined && y.handAngle !== undefined ? lerp(x.handAngle, y.handAngle, k) : (k < 0.5 ? x : y).handAngle });
  return {
    left: arm(a.left, b.left), right: arm(a.right, b.right),
    face: { ...(k < 0.5 ? a.face : b.face), brow: lerp(a.face.brow, b.face.brow, k), browTilt: lerp(a.face.browTilt ?? 0, b.face.browTilt ?? 0, k) },
    tilt: lerp(a.tilt ?? 0, b.tilt ?? 0, k), lean: lerp(a.lean ?? 0, b.lean ?? 0, k),
  };
};
export type PoseKey = [number, keyof typeof POSES | Pose];
export const Actor: React.FC<{ t: number; look: Look; keys: PoseKey[]; talk?: boolean | [number, number][]; width?: number; style?: React.CSSProperties; flip?: boolean }> = ({ t, look, keys, talk, width = 400, style, flip }) => {
  const get = (k: PoseKey[1]) => (typeof k === "string" ? POSES[k] : k);
  let pose = get(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    if (t >= keys[i][0]) pose = get(keys[i][1]);
    if (t >= keys[i][0] && t < keys[i][0] + 0.35) { pose = mixPose(get(keys[i - 1][1]), get(keys[i][1]), p(t, keys[i][0], 0.35)); break; }
  }
  const talking = talk === true ? speaking(t) : Array.isArray(talk) ? talk.some(([a, b]) => t >= a && t <= b) : false;
  if (talking && ["smile", "neutral", "talk", "smirk", "flat"].includes(pose.face.mouth)) {
    const open = Math.floor(t * 9) % 3 !== 0;
    pose = { ...pose, face: { ...pose.face, mouth: open ? "talk" : "neutral" } };
  }
  const blink = (t % 3.7) < 0.12;
  // idle breathing
  const breathe = Math.sin(t * 2.4) * 0.006;
  return (
    <div style={{ ...style, transform: `${style?.transform ?? ""} ${flip ? "scaleX(-1)" : ""} scaleY(${1 + breathe})`, transformOrigin: "bottom center" }}>
      <Person look={look} pose={pose} blink={blink} width={width} />
    </div>
  );
};

// ---- the running receipt (B), reusable in any style ----
export type RLine = { at: number; h?: number; el: (t: number) => React.ReactNode };
export const Row: React.FC<{ l: string; r: string; bold?: boolean; color?: string; size?: number }> = ({ l, r, bold, color = C.ink, size = 30 }) => (
  <div style={{ display: "flex", alignItems: "baseline", fontFamily: F.mono, fontWeight: bold ? 700 : 400, fontSize: size, color, padding: "0 6px" }}>
    <span>{l}</span><span style={{ flex: 1, borderBottom: `3px dotted ${C.paperDim}`, margin: "0 12px 8px" }} /><span>{r}</span>
  </div>
);
export const Dash = () => <div style={{ borderTop: `3px dashed ${C.ink}`, opacity: 0.5, margin: "20px 0" }} />;
export const Center: React.FC<{ children: React.ReactNode; size?: number; bold?: boolean; color?: string }> = ({ children, size = 28, bold, color = C.ink }) => (
  <div style={{ textAlign: "center", fontFamily: F.mono, fontWeight: bold ? 700 : 400, fontSize: size, color, letterSpacing: 1 }}>{children}</div>
);
export const Receipt: React.FC<{ t: number; lines: RLine[]; width?: number; style?: React.CSSProperties; since?: number }> = ({ t, lines, width = 600, style, since = 0 }) => (
  <div style={{ position: "absolute", width, ...style }}>
    <div style={{ background: C.paper, padding: "0 30px 24px", boxShadow: "0 30px 80px rgba(0,0,0,.5)", display: "flex", flexDirection: "column" }}>
      <div style={{ height: 1200 }} />
      {lines.filter((l) => l.at >= since).map((l, i) => {
        const grow = p(t, l.at, 0.18);
        if (grow <= 0) return null;
        return (
          <div key={i} style={{ height: (l.h ?? 50) * grow, overflow: "hidden", flexShrink: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ clipPath: `inset(0 ${(1 - p(t, l.at, 0.32)) * 100}% 0 0)` }}>{l.el(t)}</div>
          </div>
        );
      })}
    </div>
  </div>
);

export const ScanBar: React.FC<{ t: number; from: number; dur?: number; vertical?: boolean; label?: string }> = ({ t, from, dur = 1.8, label = "FINE PRINT SCAN" }) => {
  if (t < from - 0.05 || t > from + dur + 0.3) return null;
  const k = interpolate(t, [from, from + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = -40 + k * 2000;
  return (
    <div style={{ position: "absolute", left: x - 14, top: 0, width: 28, height: 1080, background: C.highlighter, boxShadow: "0 0 60px 20px rgba(255,225,77,.55)", opacity: 1 - p(t, from + dur, 0.3) }}>
      <div style={{ position: "absolute", left: 40, top: 40, whiteSpace: "nowrap", fontFamily: F.mono, fontWeight: 700, fontSize: 28, color: C.ink, background: C.highlighter, padding: "6px 14px", borderRadius: 6 }}>{label}</div>
    </div>
  );
};
export const scanX = (t: number, from: number, dur = 1.8) => -40 + interpolate(t, [from, from + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * 2000;

// ---- generic phone ----
export const Phone: React.FC<{ w?: number; children: React.ReactNode; style?: React.CSSProperties; screen?: string }> = ({ w = 420, children, style, screen = "#FFFFFF" }) => (
  <div style={{ position: "absolute", width: w, height: w * 2.05, borderRadius: w * 0.14, background: "#15151A", padding: w * 0.04, boxSizing: "border-box", boxShadow: "0 40px 90px rgba(0,0,0,.45)", ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.1, background: screen, overflow: "hidden", position: "relative" }}>{children}</div>
    <div style={{ position: "absolute", left: "50%", top: w * 0.06, width: w * 0.25, height: w * 0.05, marginLeft: -w * 0.125, borderRadius: 20, background: "#15151A" }} />
  </div>
);

export const Count: React.FC<{ t: number; from: number; to: number; at: number; dur: number; prefix?: string; style?: React.CSSProperties }> = ({ t, from, to, at, dur, prefix = "₹", style }) => (
  <span style={style}>{prefix}{inr(from + (to - from) * p(t, at, dur, (x: number) => x))}</span>
);

// ---- the 4-second end slate shared by all 13 ----
export const EndSlate: React.FC<{ t: number; id: string; name: string; line: string }> = ({ t, id, name, line }) => {
  if (t < B.outro) return null;
  const k = popIn(t, B.outro + 0.1, 0.45);
  return (
    <AbsoluteFill style={{ background: "rgba(17,17,20,.92)", opacity: Math.min(1, (t - B.outro) * 5), alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <div style={{ fontFamily: F.mono, fontSize: 34, color: C.paperDim, letterSpacing: 8 }}>STYLE</div>
      <div style={{ display: "flex", alignItems: "center", gap: 40, transform: `scale(${k})`, marginTop: 10 }}>
        <div style={{ width: 200, height: 200, borderRadius: 100, background: C.highlighter, color: C.ink, fontFamily: F.headline, fontSize: 140, display: "flex", alignItems: "center", justifyContent: "center" }}>{id}</div>
        <div style={{ fontFamily: F.headline, fontSize: 110, color: C.paper }}>{name}</div>
      </div>
      <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 40, color: C.paperDim, marginTop: 30, opacity: p(t, B.outro + 0.5, 0.4) }}>{line}</div>
      <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 44, color: C.ink, background: C.paper, borderRadius: 40, padding: "14px 40px", marginTop: 50, opacity: p(t, B.outro + 1.0, 0.4) }}>Vote for style {id}</div>
    </AbsoluteFill>
  );
};

// ---- handwriting face for sticky notes, sketchnotes and marker labels ----
import { loadFont as loadKalam } from "@remotion/google-fonts/Kalam";
export const HAND = loadKalam("normal", { weights: ["400", "700"], subsets: ["latin", "latin-ext", "devanagari"] }).fontFamily;

// a hand-drawn stroke that draws itself between at and at+dur (pathLength-normalised)
export const Draw: React.FC<{ t: number; at: number; dur?: number; d: string; stroke?: string; w?: number; fill?: string }> = ({ t, at, dur = 0.6, d, stroke = C.ink, w = 8, fill = "none" }) => {
  const k = p(t, at, dur);
  if (k <= 0) return null;
  return <path d={d} pathLength={1} fill={fill} stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - k} />;
};

// ---- game and doodle faces for N-W ----
import { loadFont as loadPixel } from "@remotion/google-fonts/PressStart2P";
import { loadFont as loadComic } from "@remotion/google-fonts/ComicNeue";
export const PIXEL = `${loadPixel("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily}, ${fonts.mono}`;
export const COMIC = `${loadComic("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily}, ${HAND}`;
// typed text (chars per second)
export const typed = (t: number, at: number, s: string, cps = 30) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));
