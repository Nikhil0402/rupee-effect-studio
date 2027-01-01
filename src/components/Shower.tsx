import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease } from "../lib/anim";

const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

// Rupee notes or confetti drifting down for a happy moment. Put it first in `layers`, so the cards stay on top.
export const Shower: React.FC<{ kind?: "notes" | "confetti"; count?: number; pour?: number; early?: number; avoid?: [number, number][] }> = ({ kind = "confetti", count = 46, pour = 1.6, early = 0.4, avoid = [] }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const t = frame / fps, note = kind === "notes", fade = ease(frame, 0, 0.25 * fps) - ease(frame, durationInFrames - 0.5 * fps, durationInFrames);
  return (
    <AbsoluteFill style={{ opacity: fade, overflow: "hidden", perspective: 1400 }}>
      {Array.from({ length: count }, (_, i) => {
        const near = 0.6 + 0.8 * rnd(i, 1), age = t + early - rnd(i, 2) * pour, speed = (note ? 250 : 330) * near, w = (note ? 150 : 20 + 14 * rnd(i, 7)) * near, h = note ? w * 0.46 : w * 1.5;
        if (age < 0) return null;
        const y = -h - 40 + speed * age, x = rnd(i, 3) * width + 46 * near * Math.sin(age * (1.6 + rnd(i, 4)) + i);
        if (y > height + 60) return null;
        // `avoid`: columns with faces in them; things fade out there before they reach the lower half
        const gone = Math.max(0, ...avoid.map(([a, b]) => (x > a - w / 2 && x < b + w / 2 ? 1 : 0))) * Math.min(1, Math.max(0, (y - height * 0.33) / (height * 0.12)));
        if (gone >= 1) return null;
        return (
          <div key={i} style={{ position: "absolute", opacity: 1 - gone, left: x - w / 2, top: y, width: w, height: h, borderRadius: note ? 8 : 4, transform: `rotateZ(${rnd(i, 5) * 360 + age * 50 * (rnd(i, 6) - 0.5)}deg) rotateX(${age * (110 + 90 * rnd(i, 8))}deg)`,
            background: note ? "#7FA98F" : [colors.highlighter, colors.green, colors.paper][i % 3], border: note ? "4px solid #E8E2CF" : undefined, display: "flex", alignItems: "center", justifyContent: "center", filter: near > 1.25 ? "blur(2px)" : undefined }}>
            {note && <span style={{ fontFamily: fonts.headline, fontSize: h * 0.6, lineHeight: 1, color: "#F4F1E8" }}>₹</span>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// The edge of the picture glows in one colour and settles again: a hit you feel without shaking the camera.
export const Pulse: React.FC<{ tone?: Tone; strength?: number }> = ({ tone = "cost", strength = 0.55 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = ease(frame, 0, 0.18 * fps) * (1 - ease(frame, 0.3 * fps, 1.5 * fps)) * strength;
  return <AbsoluteFill style={{ opacity: o, background: `radial-gradient(ellipse at center, transparent 45%, ${toneColor(tone)} 125%)` }} />;
};
