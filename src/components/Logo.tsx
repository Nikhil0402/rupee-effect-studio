import React from "react";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";

// ₹ with a yellow highlighter stroke and a small asterisk ("*T&C apply"), on ink.
export const Logo: React.FC<{ size?: number; stroke?: number; star?: number }> = ({ size = 400, stroke = 1, star = 1 }) => (
  <div style={{ position: "relative", width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ position: "absolute", left: size * 0.1, top: size * 0.5, width: size * 0.8 * stroke, height: size * 0.2, background: colors.highlighter, borderRadius: size * 0.03, transform: "rotate(-6deg)" }} />
    <div style={{ position: "relative", fontFamily: fonts.headline, fontSize: size * 0.78, lineHeight: 1, color: colors.paper }}>₹</div>
    <div style={{ position: "absolute", right: size * 0.1, top: size * 0.08, fontFamily: fonts.headline, fontSize: size * 0.3, color: colors.highlighter, transform: `scale(${star}) rotate(${star * 90}deg)` }}>*</div>
  </div>
);
