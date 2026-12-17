// Style Lab: shared helpers for the three signature-style samples (video 1 cold open, 0:00-0:29).
// Sandbox only: nothing in the real pipeline imports this folder.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { Audio } from "@remotion/media";

export const LAB_SECONDS = 29.4;

// seconds since start
export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};

const EO = Easing.bezier(0.22, 1, 0.36, 1); // ease-out (snappy)
const EIO = Easing.bezier(0.65, 0, 0.35, 1); // ease-in-out (camera)

// 0..1 progress of an ease-out move that starts at `at` and lasts `dur`
export const p = (t: number, at: number, dur = 0.35, easing = EO) =>
  interpolate(t, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

// overshooting pop 0..1 (springy without spring())
export const popIn = (t: number, at: number, dur = 0.4) => {
  const x = Math.min(Math.max((t - at) / dur, 0), 1);
  if (x === 0) return 0;
  return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
};

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export type CamKey = { t: number; x: number; y: number; z: number; r?: number; dur?: number };
// Camera: keys hold their value until the next key's time; the move happens over the last `move` seconds before it.
export const camAt = (t: number, keys: CamKey[]) => {
  let cur = keys[0];
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const prev = keys[i - 1];
    const dur = k.dur ?? 0.8;
    if (t >= k.t) { cur = k; continue; }
    if (t > k.t - dur) {
      const e = interpolate(t, [k.t - dur, k.t], [0, 1], { easing: EIO, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      // zoom interpolated in log space so pull-backs feel even
      const z = Math.exp(lerp(Math.log(prev.z), Math.log(k.z), e));
      return { x: lerp(prev.x, k.x, e), y: lerp(prev.y, k.y, e), z, r: lerp(prev.r ?? 0, k.r ?? 0, e) };
    }
    return { ...prev, r: prev.r ?? 0 };
  }
  return { ...cur, r: cur.r ?? 0 };
};

// A world container: (x, y) is the world point at the centre of the 1920x1080 frame.
export const World: React.FC<{ cam: { x: number; y: number; z: number; r: number }; drift?: boolean; children: React.ReactNode }> = ({ cam, drift = true, children }) => {
  const t = useT();
  // a slow handheld drift keeps every hold alive
  const dx = drift ? Math.sin(t * 0.7) * 6 : 0;
  const dy = drift ? Math.cos(t * 0.53) * 4 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transformOrigin: "0 0",
          transform: `translate(${960 + dx}px, ${540 + dy}px) rotate(${cam.r}deg) scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ opacity?: number; blend?: React.CSSProperties["mixBlendMode"] }> = ({ opacity = 0.12, blend = "overlay" }) => {
  const f = useCurrentFrame();
  const ox = (f * 137) % 512;
  const oy = (f * 291) % 512;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile("stylelab/grain.png")})`,
        backgroundPosition: `${ox}px ${oy}px`,
        opacity,
        mixBlendMode: blend,
        pointerEvents: "none",
      }}
    />
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.5 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: "none" }} />
);

// camera shake offset for an impact at `at`
export const shake = (t: number, at: number, amp = 14, dur = 0.35) => {
  const k = t - at;
  if (k < 0 || k > dur) return { x: 0, y: 0 };
  const d = 1 - k / dur;
  return { x: Math.sin(k * 90) * amp * d, y: Math.cos(k * 71) * amp * d * 0.7 };
};

export type Cue = [number, string, number?];
export const Sfx: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {cues.map(([at, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * fps))} layout="none">
          <Audio src={staticFile(`stylelab/sfx/${name}.wav`)} volume={vol ?? 0.7} />
        </Sequence>
      ))}
    </>
  );
};

export const Soundtrack: React.FC<{ cues: Cue[]; bed?: number }> = ({ cues, bed = 0.22 }) => (
  <>
    <Audio src={staticFile("stylelab/vo.wav")} volume={1} />
    <Audio src={staticFile("stylelab/sfx/bed.wav")} volume={bed} />
    <Sfx cues={cues} />
  </>
);

export const Img2 = Img;

// counting number, Indian grouping
export const inr = (n: number) => {
  const int = Math.round(n).toString();
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return rest ? `${rest},${last3}` : last3;
};
