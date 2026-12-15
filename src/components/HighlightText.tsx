import React from "react";
import { colors, toneColor, Tone } from "../brand/tokens";

// Renders text with phrases marked by a highlighter sweep (progress 0..1 per phrase).
export const HighlightText: React.FC<{
  text: string;
  phrases?: string[];
  progress?: number[] | number;
  tone?: Tone;
  style?: React.CSSProperties;
  mode?: "fill" | "underline";
}> = ({ text, phrases = [], progress = 1, tone = "catch", style, mode = "fill" }) => {
  const parts: { t: string; i: number }[] = [];
  let rest = text;
  // split on the earliest phrase occurrence, in order
  while (rest.length) {
    let best = -1, bestIdx = -1;
    phrases.forEach((p, i) => {
      const k = p ? rest.toLowerCase().indexOf(p.toLowerCase()) : -1;
      if (k >= 0 && (best < 0 || k < best)) { best = k; bestIdx = i; }
    });
    if (best < 0) { parts.push({ t: rest, i: -1 }); break; }
    if (best > 0) parts.push({ t: rest.slice(0, best), i: -1 });
    parts.push({ t: rest.slice(best, best + phrases[bestIdx].length), i: bestIdx });
    rest = rest.slice(best + phrases[bestIdx].length);
  }
  const col = toneColor(tone);
  return (
    <span style={style}>
      {parts.map((p, k) => {
        if (p.i < 0) return <React.Fragment key={k}>{p.t}</React.Fragment>;
        const pr = Array.isArray(progress) ? progress[p.i] ?? 1 : progress;
        const pct = Math.max(0, Math.min(1, pr)) * 100;
        return (
          <span
            key={k}
            style={{
              backgroundImage:
                mode === "fill"
                  ? `linear-gradient(${col}, ${col})`
                  : `linear-gradient(${col}, ${col})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: mode === "fill" ? `${pct}% 100%` : `${pct}% 0.18em`,
              backgroundPosition: mode === "fill" ? "0 0" : "0 92%",
              color: mode === "fill" && pct > 50 ? colors.ink : undefined,
              padding: mode === "fill" ? "0 0.12em" : undefined,
              borderRadius: 4,
              boxDecorationBreak: "clone",
              WebkitBoxDecorationBreak: "clone",
            }}
          >
            {p.t}
          </span>
        );
      })}
    </span>
  );
};
