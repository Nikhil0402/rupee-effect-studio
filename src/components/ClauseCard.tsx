import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { HighlightText } from "./HighlightText";
import { ease, pop } from "../lib/anim";

// The Fine Print Scan "Highlight" step: the real clause in mono on Paper, highlighter sweeps over key phrases.
export const ClauseCard: React.FC<{
  text: string;
  label?: string;            // "CLAUSE 1 · Processing fee"
  highlights?: string[];
  tone?: Tone;               // highlight colour: catch (default) or fix for the Counter
  border?: Tone;             // card border accent, e.g. fix for an RBI rule
  source?: string;
  sweepAt?: number;          // seconds after entry when the first sweep starts
  sweepGap?: number;         // seconds between sweeps
  variant?: "card" | "letter";
  blurUntil?: number;        // letter variant: seconds the text stays blurred
  fontSize?: number;
  meaning?: string;          // the clause in one Hinglish line, below it
  meaningAt?: number;
  question?: boolean;        // a yellow "?" over text that is still blurred
}> = ({ text, label, highlights = [], tone = "catch", border, source, sweepAt = 1, sweepGap = 0.8, variant = "card", blurUntil, fontSize = 40, meaning, meaningAt = 2.5, question }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = pop(frame, fps);
  const progress = highlights.map((_, i) => ease(frame, (sweepAt + i * sweepGap) * fps, (sweepAt + i * sweepGap) * fps + 16));
  const blur = blurUntil !== undefined ? (1 - ease(frame, blurUntil * fps, blurUntil * fps + 12)) * 24 : 0;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "relative",
          width: "100%",
          background: colors.paper,
          borderRadius: 16,
          padding: variant === "letter" ? "34px 56px 40px" : "44px 56px",
          boxShadow: "0 30px 80px rgba(0,0,0,.45)",
          border: border ? `8px solid ${toneColor(border)}` : undefined,
          transform: `translateY(${(1 - enter) * 60}px) rotate(${(1 - enter) * -2}deg)`,
          opacity: enter,
        }}
      >
        {variant === "letter" && (
          <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `3px double ${colors.ink}`, paddingBottom: 14, marginBottom: 26, fontFamily: fonts.mono, fontSize: 28, color: "#55534C" }}>
            <span>REGULATOR · CIRCULAR</span>
            <span>(illustration)</span>
          </div>
        )}
        {label && (
          <div style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: "#6B675E", marginBottom: 20 }}>{label}</div>
        )}
        {question && <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, textAlign: "center", zIndex: 1 }}><span style={{ display: "inline-block", width: 150, height: 150, lineHeight: "150px", borderRadius: "50%", background: colors.highlighter, color: colors.ink, fontFamily: fonts.headline, fontSize: 110 }}>?</span></div>}
        <div style={{ fontFamily: fonts.mono, fontSize, lineHeight: 1.45, color: colors.ink, filter: blur ? `blur(${blur}px)` : undefined, whiteSpace: "pre-wrap" }}>
          <HighlightText text={text} phrases={highlights} progress={progress} tone={tone} />
        </div>
        {source && (
          <div style={{ marginTop: 26, fontFamily: fonts.body, fontSize: 30, color: "#6B675E" }}>Source: {source}</div>
        )}
        {meaning && (
          <div style={{ display: "grid", gridTemplateRows: `${ease(frame, meaningAt * fps - 6, meaningAt * fps + 10)}fr`, margin: "26px -56px -44px", padding: "0 56px", borderRadius: "0 0 12px 12px", background: colors.ink, fontFamily: fonts.body, fontWeight: 800, fontSize: fontSize * 1.15, lineHeight: 1.25, color: colors.paper }}><div style={{ overflow: "hidden", minHeight: 0 }}><div style={{ padding: "26px 0 30px" }}>{meaning}</div></div></div>
        )}
      </div>
    </div>
  );
};
