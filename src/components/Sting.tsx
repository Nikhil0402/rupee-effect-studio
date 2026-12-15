import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { Logo } from "./Logo";
import { ease, pop } from "../lib/anim";

// 3-second channel sting: highlighter swipe across the frame, ₹ logo, asterisk pop, wordmark.
export const Sting: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const swipe = ease(frame, 0, 12);
  const out = ease(frame, 2.4 * fps, 3 * fps);
  const logo = pop(frame, fps, 8);
  const star = pop(frame, fps, 22);
  const s = Math.min(width, height) / 1080;
  return (
    <AbsoluteFill style={{ background: colors.ink, alignItems: "center", justifyContent: "center", opacity: 1 - out }}>
      <div style={{ position: "absolute", left: 0, top: height * 0.44, height: height * 0.12, width: `${swipe * 100}%`, background: colors.highlighter, transform: `scaleY(${1 - ease(frame, 10, 20) * 0.7})` }} />
      <div style={{ transform: `scale(${logo})` }}>
        <Logo size={380 * s} stroke={ease(frame, 14, 24)} star={star} />
      </div>
      <div style={{ position: "absolute", top: height * 0.5 + 220 * s, fontFamily: fonts.headline, fontSize: 64 * s, color: colors.paper, letterSpacing: 2, opacity: ease(frame, 18, 30), transform: `translateY(${interpolate(ease(frame, 18, 30), [0, 1], [20, 0])}px)` }}>
        THE RUPEE EFFECT
      </div>
    </AbsoluteFill>
  );
};
