import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";

type Word = { w: string; start: number; end: number };

// Burned-in word captions (Shorts). Shows a 3-5 word window, current word on the highlighter.
export const Captions: React.FC<{ words: Word[]; offsetSeconds?: number; y?: number; size?: number }> = ({ words, offsetSeconds = 0, y = 1420, size = 76 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - offsetSeconds;
  if (!words.length) return null;
  let cur = words.findIndex((w) => t >= w.start && t < w.end + 0.15);
  if (cur < 0) {
    const next = words.findIndex((w) => w.start > t);
    if (next <= 0 || t - words[next - 1].end > 0.6) return null;
    cur = next - 1;
  }
  const chunk = 4;
  const startIdx = Math.floor(cur / chunk) * chunk;
  const shown = words.slice(startIdx, startIdx + chunk);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 18px" }}>
      {shown.map((w, i) => {
        const active = startIdx + i === cur;
        return (
          <span key={i} style={{ fontFamily: fonts.headline, fontSize: size, lineHeight: 1.15, color: active ? colors.ink : colors.paper, background: active ? colors.highlighter : "transparent", padding: "0 12px", borderRadius: 10, textShadow: active ? "none" : "0 0 10px rgba(0,0,0,.95), 0 0 22px rgba(0,0,0,.75), 0 4px 6px rgba(0,0,0,.9)" }}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};
