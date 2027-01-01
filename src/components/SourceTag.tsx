import React from "react";
import { useCurrentFrame } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease } from "../lib/anim";

// Where a clause or number comes from. The only place a bank or company name appears on screen.
export const SourceTag: React.FC<{ text: string; note?: string }> = ({ text, note }) => {
  const frame = useCurrentFrame();
  const o = ease(frame, 0, 12);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", opacity: o, transform: `translateX(${(1 - o) * -20}px)` }}>
      <div style={{ display: "inline-flex", gap: 14, alignItems: "center", background: colors.inkSoft, border: `2px solid ${colors.inkLine}`, borderRadius: 999, padding: "12px 26px", fontFamily: fonts.body, fontSize: 30, color: colors.paperDim }}>
        <span style={{ fontFamily: fonts.mono, fontWeight: 700, color: colors.paper, fontSize: 28, letterSpacing: 2 }}>SOURCE</span>
        <span>{text}</span>
        {note && <span style={{ color: colors.highlighter }}>· {note}</span>}
      </div>
    </div>
  );
};

// The same tag as a narrow block for the upper-left corner, beside a board or a tall prop.
export const SourceNote: React.FC<{ text: string; note?: string; width?: number; align?: "left" | "right" }> = ({ text, note, width = 370, align = "left" }) => {
  const frame = useCurrentFrame();
  const o = ease(frame, 0, 12);
  return (
    <div style={{ width: "100%", height: "100%" }}><div style={{ width, marginLeft: align === "right" ? "auto" : 0, boxSizing: "border-box", background: colors.inkSoft, border: `2px solid ${colors.inkLine}`, borderRadius: 18, padding: "14px 22px 16px", opacity: o, fontFamily: fonts.body, fontWeight: 600, fontSize: 30, lineHeight: 1.25, color: colors.paper }}>
      <div style={{ fontFamily: fonts.mono, fontWeight: 700, color: colors.paperDim, fontSize: 28, letterSpacing: 2 }}>SOURCE</div>
      <div>{text}</div>
      {note && <div style={{ color: colors.highlighter }}>{note}</div>}
    </div></div>
  );
};
