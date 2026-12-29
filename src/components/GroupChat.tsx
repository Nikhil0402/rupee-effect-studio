import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

type Msg = { from?: string; text: string; at: number; me?: boolean; left?: boolean };
const NAME = ["#1E8E57", "#B0541E", "#5B4BE0", "#B02457"];

// A generic group chat. left: true = the grey "X left the group" line. Messages arrive one at a time; older ones move up.
export const GroupChat: React.FC<{ title: string; sub?: string; messages: Msg[]; strikeAt?: number }> = ({ title, sub, messages, strikeAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps), names = [...new Set(messages.map((m) => m.from).filter(Boolean))];
  const cross = strikeAt === undefined ? 0 : ease(frame, strikeAt * fps, strikeAt * fps + 18);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 50}px)` }}>
      <div style={{ width: "100%", borderRadius: 40, overflow: "hidden", border: `10px solid ${colors.inkLine}`, background: "#E9E2D3", boxShadow: "0 30px 80px rgba(0,0,0,.45)" }}>
        <div style={{ background: "#17594A", padding: "26px 36px", display: "flex", alignItems: "center", gap: 24, color: colors.paper }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: "#F2A32C", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.headline, fontSize: 40, color: colors.ink }}>G</div>
          <div>
            <div style={{ position: "relative", display: "inline-block", fontFamily: fonts.headline, fontSize: 48 }}>{title}<div style={{ position: "absolute", left: 0, top: "50%", height: 9, width: `${cross * 100}%`, background: colors.red, borderRadius: 5 }} /></div>
            {sub && <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 32, opacity: 0.85 }}>{sub}</div>}
          </div>
        </div>
        <div style={{ height: 560, padding: "20px 30px 26px", display: "flex", flexDirection: "column", justifyContent: "flex-end", fontFamily: fonts.body, color: colors.ink, overflow: "hidden" }}>
          {messages.map((m, i) => {
            const e = ease(frame, m.at * fps, m.at * fps + 12);
            return (
              <div key={i} style={{ display: "grid", gridTemplateRows: `${e}fr`, opacity: e, flex: "0 0 auto" }}>
                <div style={{ overflow: "hidden", minHeight: 0 }}>
                  <div style={{ display: "flex", justifyContent: m.left ? "center" : m.me ? "flex-end" : "flex-start", padding: "8px 0" }}>
                    {m.left
                      ? <div style={{ background: "#D8CFBC", borderRadius: 14, padding: "10px 26px", fontWeight: 600, fontSize: 36, color: "#55534C" }}>{m.text}</div>
                      : <div style={{ background: m.me ? "#CDEFC4" : "#FFFFFF", borderRadius: 22, padding: "14px 28px 18px", maxWidth: 640 }}>{m.from && <div style={{ fontWeight: 800, fontSize: 30, color: NAME[names.indexOf(m.from) % 4] }}>{m.from}</div>}<div style={{ fontWeight: 600, fontSize: 42, lineHeight: 1.2 }}>{m.text}</div></div>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
