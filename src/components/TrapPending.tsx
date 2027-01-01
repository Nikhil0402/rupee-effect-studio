import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease } from "../lib/anim";

// The Trap Score badge still empty, small in the top-right corner: a promise that the score is coming.
export const TrapPending: React.FC<{ carryIn?: boolean; carryOut?: boolean; side?: "left" | "right" }> = ({ carryIn, side = "right" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", [side]: 44, top: 40, width: 200, height: 200, borderRadius: "50%", border: `7px dashed ${colors.paper}`, background: "rgba(17,17,20,.9)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: carryIn ? 1 : ease(frame, 0, 0.6 * fps) }}>
      <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 28, color: colors.paper, whiteSpace: "nowrap" }}>Trap Score</div>
      <div style={{ fontFamily: fonts.headline, fontSize: 72, lineHeight: 1.05, color: colors.paper }}>?</div>
    </div>
  );
};
