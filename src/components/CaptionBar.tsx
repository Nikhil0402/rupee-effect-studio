import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";

type Word = { w: string; start: number; end: number };

const MAX = 4; // words per caption
// New caption after a sentence, after a breath, or when it is full.
const chunk = (sentences: { words: Word[] }[]): Word[][] =>
  sentences.flatMap(({ words }) => {
    const out: Word[][] = [];
    for (const w of words) {
      const cur = out[out.length - 1];
      if (!cur || cur.length >= MAX || w.start - cur[cur.length - 1].end > 0.25) out.push([w]);
      else cur.push(w);
    }
    // never leave one word alone at the end of a sentence
    const last = out[out.length - 1], prev = out[out.length - 2];
    if (prev && last.length === 1 && prev.length > 2) last.unshift(prev.pop()!);
    return out;
  });

// Captions for the 16:9 video: a dark pill low in the frame, the spoken word in yellow.
export const CaptionBar: React.FC<{ sentences: { words: Word[] }[] }> = ({ sentences }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chunks = React.useMemo(() => chunk(sentences), [sentences]);
  const t = frame / fps;
  let i = -1;
  chunks.forEach((c, n) => { if (c[0].start - 0.05 <= t) i = n; });
  if (i < 0) return null;
  const words = chunks[i], end = words[words.length - 1].end, next = chunks[i + 1]?.[0].start ?? Infinity;
  if (t > Math.min(next, end + 0.5)) return null;
  const active = words.reduce((k, w, n) => (w.start <= t + 0.03 ? n : k), 0);
  const show = interpolate(t, [words[0].start - 0.05, words[0].start + 0.08], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 52, display: "flex", justifyContent: "center", opacity: show }}>
      <div style={{ display: "flex", gap: 15, padding: "14px 36px", borderRadius: 28, background: "rgba(17,17,20,.86)", fontFamily: fonts.body, fontWeight: 800, fontSize: 56, lineHeight: 1.25 }}>
        {words.map((w, n) => <span key={n} style={{ color: n === active ? colors.highlighter : colors.paper }}>{w.w}</span>)}
      </div>
    </div>
  );
};
