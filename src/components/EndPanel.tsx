import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

// The end screen beside the characters: what comes next, and an empty 16:9 space where YouTube's next-video box goes.
export const EndPanel: React.FC<{ title?: string; next: string; subscribeAt?: number }> = ({ title = "Agla video", next, subscribeAt = 8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 24, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ background: "rgba(17,17,20,.93)", borderRadius: 26, padding: "26px 40px 30px" }}>
        <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 36, color: colors.highlighter }}>{title}</div>
        <div style={{ fontFamily: fonts.headline, fontSize: 52, lineHeight: 1.15, color: colors.paper }}>{next}</div>
      </div>
      <div style={{ width: 840, height: 472, borderRadius: 22, background: "rgba(17,17,20,.8)", border: `6px solid ${colors.paper}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 0, height: 0, borderLeft: `70px solid ${colors.paper}`, borderTop: "44px solid transparent", borderBottom: "44px solid transparent", opacity: 0.35 }} />
      </div>
      <div style={{ alignSelf: "center", padding: "14px 40px", borderRadius: 18, background: colors.highlighter, fontFamily: fonts.headline, fontSize: 32, whiteSpace: "nowrap", color: colors.ink, opacity: ease(frame, subscribeAt * fps, subscribeAt * fps + 14) }}>Subscribe karo, fine print hum padhenge</div>
    </div>
  );
};
