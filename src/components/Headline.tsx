import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { colors, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { HighlightText } from "./HighlightText";
import { ease, pop } from "../lib/anim";

// Big on-screen line. typed: reveals letter by letter (reframe lines). strike: crosses out text then shows `replace`.
export const Headline: React.FC<{
  text: string;
  highlight?: string;
  tone?: Tone;
  sub?: string;
  typed?: boolean;
  strike?: boolean;
  replace?: string;
  size?: number;
  align?: "left" | "center";
}> = ({ text, highlight, tone = "catch", sub, typed, strike, replace, size = 96, align = "center" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shown = typed ? text.slice(0, Math.floor(interpolate(frame, [0, Math.max(1, text.length * 1.6)], [0, text.length], { extrapolateRight: "clamp" }))) : text;
  const sweep = ease(frame, typed ? text.length * 1.6 : 10, (typed ? text.length * 1.6 : 10) + 14);
  const s = typed ? 1 : pop(frame, fps);
  const strikeP = strike ? ease(frame, 18, 30) : 0;
  const replP = strike ? ease(frame, 32, 44) : 0;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: align === "center" ? "center" : "flex-start", textAlign: align, transform: `scale(${0.9 + 0.1 * s})`, opacity: s }}>
      <div style={{ position: "relative", fontFamily: fonts.headline, fontSize: size, lineHeight: 1.12, color: colors.paper, letterSpacing: -1 }}>
        <HighlightText text={shown} phrases={highlight ? [highlight] : []} progress={sweep} tone={tone} />
        {strike && (
          <div style={{ position: "absolute", left: 0, top: "52%", height: size * 0.12, width: `${strikeP * 100}%`, background: colors.highlighter, borderRadius: 6 }} />
        )}
      </div>
      {replace && (
        <div style={{ marginTop: 24, fontFamily: fonts.headline, fontSize: size * 0.8, color: colors.highlighter, opacity: replP, transform: `translateY(${(1 - replP) * 20}px)` }}>{replace}</div>
      )}
      {sub && <div style={{ marginTop: 22, fontFamily: fonts.body, fontWeight: 600, fontSize: size * 0.36, color: colors.paperDim, opacity: ease(frame, 8, 20) }}>{sub}</div>}
    </div>
  );
};
