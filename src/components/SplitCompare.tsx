import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

type Side = { title: string; value?: string; tone?: Tone; lines?: string[]; at?: number };

// Split screen: option A vs option B, or expected vs actual. Optional verdict line under it.
export const SplitCompare: React.FC<{ left: Side; right: Side; verdict?: string; verdictAt?: number; vs?: string }> = ({ left, right, verdict, verdictAt = 2, vs = "VS" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const side = (s: Side, i: number) => {
    const p = pop(frame, fps, (s.at ?? i * 0.4) * fps);
    const col = toneColor(s.tone ?? "neutral");
    return (
      <div style={{ flex: 1, background: colors.inkSoft, borderRadius: 24, borderTop: `10px solid ${col}`, padding: "38px 44px", transform: `translateY(${(1 - p) * 40}px)`, opacity: p }}>
        <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 42, color: colors.paper }}>{s.title}</div>
        {s.value && <div style={{ fontFamily: fonts.headline, fontSize: 110, color: col, marginTop: 14 }}>{s.value}</div>}
        {(s.lines ?? []).map((l, k) => (
          <div key={k} style={{ fontFamily: fonts.mono, fontSize: 32, color: colors.paperDim, marginTop: 12 }}>{l}</div>
        ))}
      </div>
    );
  };
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 40, alignItems: "stretch", position: "relative" }}>
        {side(left, 0)}
        <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 110, height: 110, borderRadius: "50%", background: colors.ink, border: `4px solid ${colors.inkLine}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.headline, fontSize: 36, color: colors.paper, zIndex: 2 }}>{vs}</div>
        {side(right, 1)}
      </div>
      {verdict && <div style={{ marginTop: 36, textAlign: "center", fontFamily: fonts.headline, fontSize: 54, color: colors.paper, opacity: ease(frame, verdictAt * fps, verdictAt * fps + 12) }}>{verdict}</div>}
    </div>
  );
};
