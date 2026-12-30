import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { colors, toneColor } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

// Trap Score badge: spins in and counts to the score. Same badge, same corner, every video.
export const TrapScore: React.FC<{ score: number; verdict?: string; compact?: boolean; scoreAt?: number; carryIn?: boolean; carryOut?: boolean }> = ({ score, verdict, compact, scoreAt = 0, carryIn }) => {
  const frame = useCurrentFrame() + (carryIn ? 90 : 0); // carryIn: the badge has already landed in the scene before
  const { fps } = useVideoConfig();
  const s = pop(frame, fps);
  const from = scoreAt ? scoreAt * fps - 6 : 0, waiting = frame < from + 4 && scoreAt > 0; // scoreAt: the badge waits with a "?"
  const shown = Math.round(interpolate(frame, [from + 6, from + (scoreAt ? 18 : 30)], [1, score], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const tone = score >= 7 ? "cost" : score >= 4 ? "catch" : "fix";
  const col = waiting ? colors.paper : toneColor(tone);
  const size = compact ? 300 : 580;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: size, height: size, borderRadius: "50%", border: `${size * 0.05}px solid ${col}`, background: colors.inkSoft, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${s}) rotate(${(1 - s) * -200}deg)` }}>
        <div style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize: size * 0.075, letterSpacing: 4, color: colors.paperDim }}>TRAP SCORE</div>
        <div style={{ fontFamily: fonts.headline, fontSize: size * 0.42, color: col, lineHeight: 1 }}>
          {waiting ? "?" : shown}<span style={{ fontSize: size * 0.16, color: colors.paperDim }}>/10</span>
        </div>
      </div>
      {verdict && <div style={{ marginTop: 34, maxWidth: 1100, textAlign: "center", fontFamily: fonts.headline, fontSize: 56, color: colors.paper, opacity: ease(frame, from + 34, from + 48) }}>{verdict}</div>}
    </div>
  );
};
