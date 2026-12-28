import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../brand/tokens";
import { useLayout } from "../lib/layout";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

const star = (t: string) => t.split("*").flatMap((x, i) => (i ? [<span key={i} style={{ color: colors.highlighter }}>*</span>, x] : [x]));

// A made-up loan offer, as a banner on a phone: greeting, big amount, small line. The asterisk is always yellow.
export const OfferBanner: React.FC<{ greeting: string; amount: string; line?: string; amountAt?: number; lineAt?: number; button?: string; source?: string }> = ({ greeting, amount, line, amountAt = 0.4, lineAt = 1, button = "Abhi lo", source }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps), e = (at: number) => ease(frame, at * fps, at * fps + 14);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
      <div style={{ borderRadius: 44, border: `10px solid ${colors.inkLine}`, background: "#0A0A0C", padding: 18, boxShadow: "0 30px 80px rgba(0,0,0,.45)" }}>
        <div style={{ borderRadius: 28, background: "linear-gradient(135deg, #5B4BE0, #8A3FC4)", padding: "40px 48px 44px", color: colors.paper }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: fonts.body, fontWeight: 800, fontSize: 30, opacity: 0.9 }}>
            <span style={{ width: 56, height: 56, borderRadius: 16, background: colors.paper, color: "#5B4BE0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.headline, fontSize: 34 }}>₹</span>Loan app · abhi
          </div>
          <div style={{ marginTop: 26, fontFamily: fonts.headline, fontSize: 54, lineHeight: 1.12 }}>{greeting}</div>
          <div style={{ marginTop: 16, fontFamily: fonts.headline, fontSize: 92, lineHeight: 1.05, opacity: e(amountAt) }}>{star(amount)}</div>
          {line && <div style={{ marginTop: 12, fontFamily: fonts.body, fontWeight: 800, fontSize: 46, opacity: e(lineAt) }}>{star(line)}</div>}
          <div style={{ marginTop: 28, height: 84, borderRadius: 42, background: colors.paper, color: colors.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.headline, fontSize: 38 }}>{button}</div>
        </div>
      </div>
      {source && <div style={{ marginTop: 18, alignSelf: "flex-start", padding: "10px 22px", borderRadius: 12, background: "rgba(17,17,20,.9)", fontFamily: fonts.mono, fontSize: 28, color: colors.paperDim, opacity: e(lineAt) }}>{source}</div>}
    </div>
  );
};

// Notifications that settle side by side: what you did, and the loan offer that followed. For the top slot.
export const OfferRow: React.FC<{ items: { did: string; icon: string; at: number; offerAt?: number }[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tall = useLayout() === "tall"; // 9:16: one full-width line each, so it can be read on a phone
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: tall ? "column" : "row", gap: 34, alignItems: "center", justifyContent: "center" }}>
      {items.map((it, i) => {
        const p = pop(frame, fps, it.at * fps), q = ease(frame, (it.offerAt ?? it.at + 0.6) * fps, (it.offerAt ?? it.at + 0.6) * fps + 12);
        return (
          <div key={i} style={{ width: tall ? 1560 : 500, flexShrink: 0, ...(tall ? { display: "flex", justifyContent: "space-between", alignItems: "center" } : {}), borderRadius: 30, background: "rgba(17,17,20,.94)", padding: "30px 34px 34px", opacity: p, transform: `translateY(${(1 - p) * 50}px)`, boxShadow: "0 24px 60px rgba(0,0,0,.4)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: fonts.body, fontWeight: 800, fontSize: tall ? 76 : 40, color: colors.paper }}><span style={{ color: colors.green, fontSize: tall ? 80 : 44 }}>{it.icon}</span>{it.did}</div>
            <div style={{ marginTop: tall ? 0 : 22, borderRadius: 20, background: colors.highlighter, color: colors.ink, padding: "18px 24px", fontFamily: fonts.headline, fontSize: tall ? 76 : 46, opacity: q, transform: `scale(${0.92 + 0.08 * q})` }}>₹ Loan offer!</div>
          </div>
        );
      })}
    </div>
  );
};
