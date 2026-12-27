import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

type Line = { text: string; amount?: string; tone?: Tone; at?: number; glow?: boolean };

// A generic phone (no real app UI). screen: product | statement | search | message | portal
export const PhoneMock: React.FC<{
  screen: "product" | "statement" | "search" | "message" | "portal";
  title?: string;
  price?: string;
  sticker?: string;          // product: green tag under the price
  lines?: Line[];            // statement / portal
  query?: string;            // search: typed text
  body?: string;             // message: email or chat text
  tilt?: number;
  glowLine?: number;         // statement: this line (from 0) is highlighted at glowAt seconds
  glowAt?: number;
  carryIn?: boolean;         // already on screen in the scene before
  carryOut?: boolean;
}> = ({ screen, title, price, sticker, lines = [], query = "", body = "", tilt = 0, glowLine, glowAt = 0, carryIn }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const big = screen === "statement" && lines.length <= 4 && lines.every((l) => l.amount && l.amount.length <= 10); // few lines: large, readable on a phone
  const enter = carryIn ? 1 : pop(frame, fps);
  const typed = query.slice(0, Math.floor(interpolate(frame, [10, 11 + query.length * 4], [0, query.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  return (
    <div style={{ width: 520, height: 1000, borderRadius: 64, background: "#0A0A0C", border: `10px solid ${colors.inkLine}`, padding: 26, transform: `translateY(${(1 - enter) * 120}px) rotate(${tilt}deg)`, opacity: enter, boxShadow: "0 40px 90px rgba(0,0,0,.5)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 40, background: colors.paper, overflow: "hidden", padding: 30, fontFamily: fonts.body, color: colors.ink }}>
        <div style={{ width: 120, height: 10, borderRadius: 5, background: "#D8D4C8", margin: "0 auto 28px" }} />
        {title && <div style={{ fontWeight: 800, fontSize: 36, marginBottom: 22 }}>{title}</div>}
        {screen === "product" && (
          <div>
            <div style={{ height: 330, borderRadius: 24, background: "#E5E1D6", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 150, height: 270, borderRadius: 26, background: colors.ink }} />
            </div>
            {price && <div style={{ fontFamily: fonts.headline, fontSize: 64, marginTop: 26 }}>{price}</div>}
            {sticker && (
              <div style={{ display: "inline-block", marginTop: 14, padding: "8px 18px", borderRadius: 10, background: colors.green, fontWeight: 800, fontSize: 30, transform: `scale(${pop(frame, fps, 14)})` }}>{sticker}</div>
            )}
            <div style={{ marginTop: 30, height: 80, borderRadius: 16, background: colors.ink, color: colors.paper, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 32 }}>Buy now</div>
          </div>
        )}
        {big && (
          <div>
            {lines.map((l, i) => {
              const p = ease(frame, (l.at ?? 0.3 + i * 0.25) * fps, (l.at ?? 0.3 + i * 0.25) * fps + 10);
              const col = l.tone ? toneColor(l.tone) : colors.highlighter;
              return (
                <div key={i} style={{ padding: "20px 22px", marginBottom: 20, borderRadius: 20, background: l.glow ? `${col}88` : "#E9E5DA", opacity: p }}>
                  <div style={{ fontSize: 32, fontWeight: 600 }}>{l.text}</div>
                  <div style={{ fontFamily: fonts.headline, fontSize: 62, lineHeight: 1.2 }}>{l.amount}</div>
                </div>
              );
            })}
          </div>
        )}
        {!big && (screen === "statement" || screen === "portal") &&
          lines.map((l, i) => {
            const p = ease(frame, (l.at ?? 0.3 + i * 0.25) * fps, (l.at ?? 0.3 + i * 0.25) * fps + 10);
            const col = l.tone ? toneColor(l.tone) : undefined;
            return (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: `${lines.length <= 6 ? 32 : 18}px 12px`, borderBottom: "2px solid #E0DCD0", fontSize: 36, opacity: p, background: l.glow ? `${col ?? colors.highlighter}55` : undefined, borderRadius: l.glow ? 10 : 0, ...(i === glowLine ? { borderRadius: 10, background: `linear-gradient(${colors.highlighter}, ${colors.highlighter}) no-repeat 0 0 / ${100 * ease(frame, glowAt * fps, glowAt * fps + 24)}% 100%`, fontWeight: 800 } : {}) }}>
                <span style={{ fontFamily: fonts.mono }}>{l.text}</span>
                {l.amount && <span style={{ fontWeight: 800, color: l.tone === "cost" ? "#C0392B" : l.tone === "fix" ? "#1E8E57" : colors.ink }}>{l.amount}</span>}
              </div>
            );
          })}
        {screen === "search" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 22px", borderRadius: 999, border: `3px solid ${colors.ink}`, fontFamily: fonts.mono, fontSize: 34 }}>
              <span>🔍</span>
              <span>{typed}<span style={{ opacity: frame % 20 < 10 ? 1 : 0 }}>|</span></span>
            </div>
            {lines.map((l, i) => (
              <div key={i} style={{ marginTop: 22, padding: 16, borderRadius: 12, background: l.glow ? `${colors.highlighter}88` : "#ECE8DD", fontFamily: fonts.mono, fontSize: 26, opacity: ease(frame, (l.at ?? 2) * fps, (l.at ?? 2) * fps + 10), display: "flex", justifyContent: "space-between" }}>
                <span>{l.text}</span><b>{l.amount}</b>
              </div>
            ))}
          </div>
        )}
        {screen === "message" && (
          <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.36, padding: 28, borderRadius: 20, background: "#E6F7EE", border: `3px solid ${colors.green}` }}>{body}</div>
        )}
      </div>
    </div>
  );
};
