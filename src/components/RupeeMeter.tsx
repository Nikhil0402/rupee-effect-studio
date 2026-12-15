import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { inr, pop } from "../lib/anim";

// The ₹ meter: counts up through steps. steps: [{ value: 299, at: 0.5, label: "fee" }, { value: 353, at: 2, label: "+ GST" }]
export const RupeeMeter: React.FC<{
  steps: { value: number; at: number; label?: string }[];
  start?: number;
  tone?: Tone;
  label?: string;            // caption above the number, e.g. "Cost #1"
  sign?: "+" | "−" | "";
  countSeconds?: number;
  formula?: string;          // small mono line under the number, e.g. "₹67,491 × 3% = ₹2,025"
}> = ({ steps, start = 0, tone = "cost", label, sign = "", countSeconds = 0.9, formula }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let value = start;
  let activeLabel: string | undefined;
  let prev = start;
  let bump = 0;
  for (const s of steps) {
    if (t < s.at) break;
    const p = interpolate(t, [s.at, s.at + countSeconds], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    value = prev + (s.value - prev) * p;
    activeLabel = s.label ?? activeLabel;
    bump = Math.max(0, 1 - (t - s.at - countSeconds) * 3) * (p >= 1 ? 1 : 0);
    prev = s.value;
  }
  const enter = pop(frame, fps);
  const col = toneColor(tone);
  const max = Math.max(...steps.map((s) => s.value), 1);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", transform: `scale(${0.85 + 0.15 * enter})`, opacity: enter }}>
      {label && <div style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize: 34, letterSpacing: 4, color: colors.paperDim, marginBottom: 6 }}>{label.toUpperCase()}</div>}
      <div style={{ fontFamily: fonts.headline, fontSize: 190, lineHeight: 1, color: col, transform: `scale(${1 + bump * 0.06})`, fontVariantNumeric: "tabular-nums", textShadow: `0 0 ${30 * bump}px ${col}` }}>
        {sign}₹{inr(Math.round(value))}
      </div>
      <div style={{ width: 720, height: 18, borderRadius: 9, background: colors.inkLine, marginTop: 26, overflow: "hidden" }}>
        <div style={{ width: `${(value / max) * 100}%`, height: "100%", background: col, borderRadius: 9 }} />
      </div>
      <div style={{ height: 50, marginTop: 18, fontFamily: fonts.body, fontWeight: 600, fontSize: 36, color: colors.paper }}>{activeLabel ?? ""}</div>
      {formula && <div style={{ fontFamily: fonts.mono, fontSize: 32, color: colors.paperDim }}>{formula}</div>}
    </div>
  );
};
