import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

type Row = { text: string; value: string; at?: number; markAt?: number; tone?: Tone; revealAt?: number };

// A clean redrawing of a Key Fact Statement. Rows arrive at `at`; `markAt` sweeps the highlighter over a row;
// `revealAt` keeps the value as "?" until then. `ring` = a countdown for "guess karo".
export const KfsPage: React.FC<{ title?: string; note?: string; rows: Row[]; source?: string; ring?: number; ringAt?: number; ask?: string; carryIn?: boolean; carryOut?: boolean }> = ({ title = "KEY FACT STATEMENT", note, rows, source, ring, ringAt = 0, ask, carryIn }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps, p = carryIn ? 1 : pop(frame, fps), left = ring ? Math.max(0, Math.min(ring, ring - (t - ringAt))) : 0;
  const r = ring ? ease(frame, ringAt * fps, ringAt * fps + 10) : 0;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
      <div style={{ position: "relative", width: "100%", background: colors.paper, borderRadius: 12, padding: "36px 44px 34px", boxShadow: "0 30px 80px rgba(0,0,0,.45)", color: colors.ink }}>
        <div style={{ borderBottom: `4px double ${colors.ink}`, paddingBottom: 16, marginBottom: 10 }}>
          <div style={{ fontFamily: fonts.headline, fontSize: 46 }}>{title}</div>
          {note && <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 30, color: "#6B675E" }}>{note}</div>}
        </div>
        {rows.map((row, i) => {
          const at = row.at ?? 0.2 + i * 0.3, e = ease(frame, at * fps, at * fps + 12);
          const m = row.markAt === undefined ? 0 : ease(frame, row.markAt * fps, row.markAt * fps + 18);
          const open = row.revealAt === undefined ? 1 : ease(frame, row.revealAt * fps, row.revealAt * fps + 10);
          const col = toneColor(row.tone ?? "catch");
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, minHeight: 104, padding: "10px 20px", borderBottom: "2px solid #DAD5C7", opacity: e, background: `linear-gradient(${col}, ${col}) no-repeat 0 0 / ${m * 100}% 100%` }}>
              <span style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 42 }}>{row.text}</span>
              <span style={{ position: "relative", fontFamily: fonts.headline, fontSize: 60, whiteSpace: "nowrap" }}>
                <span style={{ opacity: open }}>{row.value}</span>
                {open < 1 && <span style={{ position: "absolute", right: 0, opacity: 1 - open }}>?</span>}
              </span>
            </div>
          );
        })}
        {ring && (
          <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 20, opacity: r }}>
            <svg width={110} height={110} viewBox="0 0 130 130">
              <circle cx={65} cy={65} r={54} fill={colors.ink} stroke={colors.inkLine} strokeWidth={12} />
              <circle cx={65} cy={65} r={54} fill="none" stroke={colors.highlighter} strokeWidth={12} pathLength={1} strokeDasharray={`${left / ring} 1`} transform="rotate(-90 65 65)" />
              <text x={65} y={85} textAnchor="middle" fontFamily={fonts.headline} fontSize={56} fill={colors.paper}>{Math.ceil(left) || "!"}</text>
            </svg>
            <span style={{ fontFamily: fonts.headline, fontSize: 48 }}>{ask}</span>
          </div>
        )}
        {source && <div style={{ marginTop: 20, fontFamily: fonts.body, fontWeight: 600, fontSize: 28, color: "#6B675E" }}>Source: {source}</div>}
      </div>
    </div>
  );
};

// A fee that is not in the KFS drifts towards the page, touches it and softly floats back out, stamped "not allowed".
export const FeeBounce: React.FC<{ fee?: string; rows?: string[]; hitAt?: number; verdict?: string }> = ({ fee = "Nayi fee", rows = ["Loan amount", "Fees", "APR", "Cooling-off"], hitAt = 1.6, verdict = "KFS mein nahi hai" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps), go = ease(frame, 0.5 * fps, hitAt * fps), back = ease(frame, hitAt * fps, (hitAt + 1.1) * fps);
  const y = -40 + 190 * go - 150 * back, x = 90 * back;
  return (
    <div style={{ position: "relative", width: 840, height: 810, opacity: p }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 330, bottom: 20, background: colors.paper, borderRadius: 12, padding: "30px 40px", boxShadow: "0 30px 80px rgba(0,0,0,.45)" }}>
        <div style={{ fontFamily: fonts.headline, fontSize: 48, color: colors.ink, borderBottom: `4px double ${colors.ink}`, paddingBottom: 10 }}>KFS</div>
        {rows.map((r) => <div key={r} style={{ display: "flex", justifyContent: "space-between", fontFamily: fonts.body, fontWeight: 700, fontSize: 40, color: colors.ink, padding: "13px 0", borderBottom: "2px solid #DAD5C7" }}><span>{r}</span><span style={{ color: "#1E8E57" }}>✓</span></div>)}
      </div>
      <div style={{ position: "absolute", left: 170 + x, top: 40 + y, width: 500, borderRadius: 22, background: colors.red, color: colors.ink, padding: "24px 34px", fontFamily: fonts.headline, fontSize: 58, textAlign: "center", transform: `rotate(${-3 + 9 * back}deg)`, boxShadow: "0 20px 50px rgba(0,0,0,.4)" }}>
        {fee}
        <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 38, height: 48 * back, opacity: back, overflow: "hidden" }}>✕ {verdict}</div>
      </div>
    </div>
  );
};
