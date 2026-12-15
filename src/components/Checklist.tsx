import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

// "Screenshot this" fix card. items appear at their `at` (seconds) with a green tick.
export const Checklist: React.FC<{ title?: string; items: { text: string; at?: number; sub?: string }[]; stamp?: string; stampAt?: number }> = ({
  title = "THE FIX", items, stamp, stampAt = 0.6,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = pop(frame, fps);
  const st = pop(frame, fps, stampAt * fps);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: "100%", background: colors.inkSoft, border: `6px solid ${colors.green}`, borderRadius: 28, padding: "46px 56px", transform: `translateY(${(1 - enter) * 40}px)`, opacity: enter }}>
        <div style={{ fontFamily: fonts.headline, fontSize: 56, color: colors.green, marginBottom: 26 }}>{title}</div>
        {items.map((it, i) => {
          const p = ease(frame, (it.at ?? i * 0.8) * fps, (it.at ?? i * 0.8) * fps + 12);
          return (
            <div key={i} style={{ display: "flex", gap: 26, alignItems: "flex-start", marginBottom: 24, opacity: p, transform: `translateX(${(1 - p) * 30}px)` }}>
              <div style={{ flex: "0 0 auto", width: 58, height: 58, borderRadius: 14, background: colors.green, color: colors.ink, fontFamily: fonts.headline, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div>
              <div>
                <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 46, color: colors.paper, lineHeight: 1.2 }}>{it.text}</div>
                {it.sub && <div style={{ fontFamily: fonts.mono, fontSize: 32, color: colors.paperDim, marginTop: 6 }}>{it.sub}</div>}
              </div>
            </div>
          );
        })}
        {stamp && (
          <div style={{ position: "absolute", right: -30, top: -40, padding: "14px 28px", border: `6px solid ${colors.green}`, borderRadius: 14, background: colors.ink, color: colors.green, fontFamily: fonts.headline, fontSize: 44, transform: `rotate(8deg) scale(${1.6 - 0.6 * st})`, opacity: st }}>
            {stamp}
          </div>
        )}
      </div>
    </div>
  );
};
