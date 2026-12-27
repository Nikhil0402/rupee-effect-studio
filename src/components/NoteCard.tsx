import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

type Row = { text: string; value?: string; tone?: Tone; at?: number; tick?: boolean; strike?: boolean };

// The everyday card beside a person: a title, then rows that arrive one at a time. Made for the left and right slots.
export const NoteCard: React.FC<{ title?: string; rows: Row[]; note?: string; noteAt?: number; source?: string; tone?: Tone; size?: number; across?: boolean; carryIn?: boolean; carryOut?: boolean }> = ({ title, rows, note, noteAt = 0.6, source, tone, size = 54, across, carryIn }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = carryIn ? 1 : pop(frame, fps); // carryIn: the same card was already there in the scene before
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center" }}>
      <div style={{ width: "100%", background: "rgba(17,17,20,.93)", borderRadius: 30, borderTop: tone ? `12px solid ${toneColor(tone)}` : undefined, padding: "38px 46px 40px", boxShadow: "0 30px 80px rgba(0,0,0,.4)", opacity: enter, transform: `translateY(${(1 - enter) * 40}px)` }}>
        {title && <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 40, color: colors.paperDim, marginBottom: 14 }}>{title}</div>}
        <div style={across ? { display: "flex", gap: 60, justifyContent: "space-between" } : undefined}>
        {rows.map((r, i) => {
          const at = (r.at ?? 0.15 + i * 0.35) * fps, p = ease(frame, at, at + 14), cross = r.strike ? ease(frame, at + 20, at + 36) : 0;
          return (
            <div key={i} style={{ display: "grid", gridTemplateRows: `${p}fr`, opacity: p }}>{/* the card grows as rows arrive */}
              <div style={{ overflow: "hidden", minHeight: 0, padding: `${10 * p}px 0`, display: "flex", gap: 20, alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ position: "relative", fontFamily: r.value ? fonts.body : fonts.headline, fontWeight: 800, fontSize: r.value ? size * 0.82 : size, lineHeight: 1.18, color: r.tone && !r.value ? toneColor(r.tone) : colors.paper }}>
                  <span style={{ display: "flex", gap: 16 }}>{r.tick && <span style={{ color: colors.green }}>✓</span>}<span>{r.text}</span></span>
                  {r.strike && <div style={{ position: "absolute", left: 0, top: "50%", height: 9, width: `${cross * 100}%`, background: colors.red, borderRadius: 5 }} />}
                </div>
                {r.value && <div style={{ flex: "0 0 auto", fontFamily: fonts.headline, fontSize: size * 1.2, color: toneColor(r.tone), whiteSpace: "nowrap" }}>{r.value}</div>}
              </div>
            </div>
          );
        })}
        </div>
        {note && <div style={{ marginTop: 14, fontFamily: fonts.body, fontWeight: 600, fontSize: 36, lineHeight: 1.3, color: colors.paperDim, opacity: ease(frame, noteAt * fps, noteAt * fps + 12) }}>{note}</div>}
        {source && <div style={{ marginTop: 16, fontFamily: fonts.mono, fontSize: 29, color: colors.paperDim }}>Source: {source}</div>}
      </div>
    </div>
  );
};
