import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { Logo } from "./Logo";
import { ease, pop } from "../lib/anim";

// mode "short": the fixed Shorts/Reels end card. mode "long": end-screen backdrop with space for YouTube's end-screen elements.
export const EndCard: React.FC<{ mode?: "short" | "long"; next?: string; line?: string }> = ({ mode = "short", next, line }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps);
  if (mode === "short") {
    return (
      <AbsoluteFill style={{ background: colors.ink, alignItems: "center", justifyContent: "center", padding: 80 }}>
        <div style={{ transform: `scale(${p})` }}><Logo size={300} /></div>
        <div style={{ marginTop: 40, textAlign: "center", fontFamily: fonts.headline, fontSize: 84, lineHeight: 1.15, color: colors.paper, opacity: ease(frame, 6, 18) }}>
          Full breakdown<br />on <span style={{ background: colors.highlighter, color: colors.ink, padding: "0 16px", borderRadius: 8 }}>YouTube</span>
        </div>
        <div style={{ marginTop: 34, fontFamily: fonts.body, fontWeight: 800, fontSize: 56, color: colors.paperDim, opacity: ease(frame, 14, 26) }}>link in bio</div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: colors.ink }}>
      <div style={{ position: "absolute", left: 120, top: 120, fontFamily: fonts.headline, fontSize: 72, color: colors.paper, opacity: ease(frame, 0, 12) }}>{line ?? "Watch next"}</div>
      {next && <div style={{ position: "absolute", left: 120, top: 220, fontFamily: fonts.body, fontWeight: 600, fontSize: 40, color: colors.highlighter, opacity: ease(frame, 8, 20) }}>{next}</div>}
      {/* YouTube end-screen element zones (video at right, subscribe at left) are left empty on purpose */}
      <div style={{ position: "absolute", right: 120, top: 330, width: 900, height: 506, borderRadius: 18, border: `4px dashed ${colors.inkLine}` }} />
      <div style={{ position: "absolute", left: 230, top: 470, width: 300, height: 300, borderRadius: "50%", border: `4px dashed ${colors.inkLine}` }} />
    </AbsoluteFill>
  );
};
