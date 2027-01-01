import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

const wrap = (p: number): React.CSSProperties => ({ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 50}px)` });

// A phone with a call coming in, what the caller says, or a list of calls that keeps growing.
export const CallScreen: React.FC<{ time?: string; name?: string; quote?: string; quoteAt?: number; calls?: { icon?: string; text: string; at: number; tone?: Tone }[]; note?: string; noteAt?: number }> = ({ time = "9:00 PM", name = "Unknown number", quote, quoteAt = 1, calls, note, noteAt = 99 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps), q = ease(frame, quoteAt * fps, quoteAt * fps + 12), n = ease(frame, noteAt * fps, noteAt * fps + 12), ring = (k: number) => ((frame / fps) * 0.7 + k) % 1;
  return (
    <div style={wrap(p)}>
      <div style={{ width: 760, borderRadius: 60, border: `12px solid ${colors.inkLine}`, background: "#17171D", padding: "26px 40px 40px", boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
        <div style={{ textAlign: "center", fontFamily: fonts.headline, fontSize: calls ? 44 : 84, color: calls ? colors.paper : colors.highlighter }}>{time}</div>
        {!calls && (
          <div style={{ position: "relative", height: 236, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {[0, 0.5].map((k) => <div key={k} style={{ position: "absolute", width: 130 + 120 * ring(k), height: 130 + 120 * ring(k), borderRadius: "50%", border: `5px solid ${colors.paper}`, opacity: 0.4 * (1 - ring(k)) }} />)}
            <svg width={140} height={140} viewBox="0 0 100 100"><circle cx={50} cy={50} r={50} fill={colors.inkLine} /><circle cx={50} cy={38} r={17} fill={colors.paperDim} /><path d="M18 88 Q22 58 50 58 Q78 58 82 88Z" fill={colors.paperDim} /></svg>
          </div>
        )}
        {!calls && <div style={{ textAlign: "center", fontFamily: fonts.body, fontWeight: 800, fontSize: 46, color: colors.paper }}>{name}</div>}
        {quote && <div style={{ marginTop: 24, background: colors.paper, borderRadius: 24, padding: "20px 30px 24px", fontFamily: fonts.body, fontWeight: 800, fontSize: 45, lineHeight: 1.22, color: colors.ink, opacity: q }}>{quote}</div>}
        {calls && <div style={{ marginTop: 18, minHeight: 440 }}>{calls.map((c, i) => { const e = ease(frame, c.at * fps, c.at * fps + 12); return <div key={i} style={{ display: "grid", gridTemplateRows: `${e}fr`, opacity: e }}><div style={{ overflow: "hidden", minHeight: 0 }}><div style={{ display: "flex", alignItems: "center", gap: 24, background: "#26262F", borderRadius: 24, padding: "20px 28px", marginTop: 14 }}><span style={{ width: 62, height: 62, flex: "0 0 auto", borderRadius: "50%", background: c.tone ? toneColor(c.tone) : colors.paperDim, color: colors.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.headline, fontSize: 32 }}>{c.icon ?? "✆"}</span><span style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 44, color: colors.paper }}>{c.text}</span></div></div></div>; })}</div>}
        {note && <div style={{ marginTop: 22, textAlign: "center", fontFamily: fonts.body, fontWeight: 700, fontSize: 38, color: colors.paper, opacity: n }}>{note}</div>}
      </div>
    </div>
  );
};

// A phone gallery where every photo is a screenshot.
export const Gallery: React.FC<{ title?: string; note?: string }> = ({ title = "Meri gallery", note = "Screenshots · 2,047" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps), cols = ["#2E6F86", "#7E4A8C", "#A8574A", "#3E7F5C", "#5B6E9A", "#8C6A3A"];
  return (
    <div style={wrap(p)}>
      <div style={{ width: 700, borderRadius: 60, border: `12px solid ${colors.inkLine}`, background: "#17171D", padding: "30px 36px 40px", boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
        <div style={{ fontFamily: fonts.headline, fontSize: 52, color: colors.paper }}>{title}</div>
        <div style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 34, color: colors.paperDim, marginBottom: 18 }}>{note}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} style={{ height: 160, borderRadius: 12, background: cols[(i * 5 + 1) % 6], padding: 12, opacity: ease(frame, 4 + i * 2, 14 + i * 2) }}>
              <div style={{ height: 16, width: "60%", borderRadius: 6, background: "rgba(255,255,255,.75)" }} />
              {[0, 1, 2, 3].map((k) => <div key={k} style={{ height: 11, width: `${[92, 70, 84, 40][(k + i) % 4]}%`, borderRadius: 5, marginTop: 11, background: "rgba(255,255,255,.32)" }} />)}
              <div style={{ height: 22, width: "46%", borderRadius: 8, marginTop: 12, background: "rgba(255,255,255,.6)" }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// What the agency earns: coins in a tiffin. `mine` of `count` coins move to the agent's side and turn yellow.
export const CoinShare: React.FC<{ title?: string; count?: number; mine?: number; splitAt?: number; from: string; to: string; toAt?: number; zeroAt?: number; zeroFrom?: string; zeroTo?: string; note?: string; source?: string }> = ({ title, count = 20, mine = 1, splitAt = 1, from, to, toAt = 1.4, zeroAt = 99, zeroFrom = "₹0", zeroTo = "₹0", note, source }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps), m = ease(frame, splitAt * fps, splitAt * fps + 34), z = ease(frame, zeroAt * fps, zeroAt * fps + 16), Coin: React.FC<{ on: number }> = ({ on }) => <div style={{ width: 92, height: 92, borderRadius: "50%", border: `7px solid ${on ? "#C79A00" : "#9A7432"}`, background: on ? colors.highlighter : "#D2A24C", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.headline, fontSize: 44, color: on ? colors.ink : "#6E4E1E" }}>₹</div>;
  return (
    <div style={wrap(p)}>
      <div style={{ width: "100%", background: "rgba(17,17,20,.93)", borderRadius: 30, borderTop: `12px solid ${colors.highlighter}`, padding: "28px 44px 32px", boxShadow: "0 30px 80px rgba(0,0,0,.4)" }}>
        {title && <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 38, color: colors.paperDim, marginBottom: 18 }}>{title}</div>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 92px)", gap: 14, justifyContent: "center", opacity: 1 - 0.85 * z }}>
          {Array.from({ length: count }, (_, i) => { const own = i >= count - mine; return <div key={i} style={{ transform: own ? `translate(${m * 106}px, 0) scale(${1 + 0.16 * m})` : undefined }}><Coin on={own && m > 0.25 ? 1 : 0} /></div>; })}
        </div>
        <div style={{ position: "relative", marginTop: 26, height: 210 }}>
          {[{ o: 1 - z, a: from, b: to, e: ease(frame, toAt * fps, toAt * fps + 12) }, { o: z, a: zeroFrom, b: zeroTo, e: 1 }].map((r, i) => (
            <div key={i} style={{ position: "absolute", inset: 0, opacity: r.o }}>
              {[["Bank ko wapas", r.a, 1, colors.paper], ["Agency ka hissa", r.b, r.e, colors.highlighter]].map(([l, v, e, c]) => <div key={String(l)} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", opacity: Number(e) }}><span style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 42, whiteSpace: "nowrap", color: colors.paper }}>{l}</span><span style={{ fontFamily: fonts.headline, fontSize: 76, color: String(c) }}>{v}</span></div>)}
            </div>
          ))}
        </div>
        {note && <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 32, color: colors.paperDim }}>{note}</div>}
        {source && <div style={{ marginTop: 10, fontFamily: fonts.mono, fontSize: 29, color: colors.paperDim }}>Source: {source}</div>}
      </div>
    </div>
  );
};

// A redrawn credit report line whose status changes: "closed" first, then a rubber stamp says "settled" (or the other way round).
export const CreditReport: React.FC<{ note?: string; first?: string; firstTone?: Tone; firstSub?: string; firstSubAt?: number; firstAt?: number; second?: string; secondTone?: Tone; secondSub?: string; secondAt?: number; foot?: string; footAt?: number; source?: string }> = ({ note = "Example", first = "CLOSED", firstTone = "fix", firstSub, firstSubAt = 0, firstAt = 0.4, second = "SETTLED", secondTone = "catch", secondSub, secondAt = 99, foot, footAt = 99, source }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps), a = ease(frame, firstAt * fps, firstAt * fps + 12), b = ease(frame, secondAt * fps, secondAt * fps + 22), f = ease(frame, footAt * fps, footAt * fps + 12);
  const Status: React.FC<{ text: string; tone: Tone; o: number; k: number }> = ({ text, tone, o, k }) => <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: o }}><div style={{ background: toneColor(tone), color: colors.ink, border: `9px solid ${colors.ink}`, borderRadius: 16, padding: "6px 44px", fontFamily: fonts.headline, fontSize: 104, transform: `rotate(-5deg) scale(${1 + 0.5 * k})` }}>{text}</div></div>;
  return (
    <div style={wrap(p)}>
      <div style={{ width: "100%", background: colors.paper, borderRadius: 14, padding: "32px 46px 34px", boxShadow: "0 30px 80px rgba(0,0,0,.45)", color: colors.ink }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `4px double ${colors.ink}`, paddingBottom: 14 }}><span style={{ fontFamily: fonts.headline, fontSize: 48 }}>CREDIT REPORT</span><span style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 32, color: "#6B675E" }}>{note}</span></div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "18px 4px", borderBottom: "2px solid #DAD5C7", fontFamily: fonts.body, fontWeight: 800, fontSize: 42 }}><span>Personal loan</span><span>₹1,00,000</span></div>
        <div style={{ padding: "18px 4px 0", fontFamily: fonts.body, fontWeight: 800, fontSize: 42 }}>Status</div>
        <div style={{ position: "relative", height: 190 }}><Status text={first} tone={firstTone} o={a * (1 - b)} k={0} /><Status text={second} tone={secondTone} o={b} k={1 - b} /></div>
        <div style={{ position: "relative", height: 60, fontFamily: fonts.body, fontWeight: 800, fontSize: 42, textAlign: "center" }}>{[[firstSub, a * (1 - b) * (firstSubAt ? ease(frame, firstSubAt * fps, firstSubAt * fps + 12) : 1)], [secondSub, b]].map(([t, o], i) => <div key={i} style={{ position: "absolute", inset: 0, opacity: Number(o) }}>{t}</div>)}</div>
        {foot && <div style={{ marginTop: 14, background: colors.ink, color: colors.paper, borderRadius: 14, padding: "18px 26px", fontFamily: fonts.mono, fontWeight: 700, fontSize: 38, lineHeight: 1.3, opacity: f }}>{foot}</div>}
        {source && <div style={{ marginTop: 16, fontFamily: fonts.body, fontWeight: 600, fontSize: 28, color: "#6B675E" }}>Source: {source}</div>}
      </div>
    </div>
  );
};

// Soft clouds round the edge of the frame: what follows happens only in someone's head.
export const DreamFrame: React.FC<{ label?: string }> = ({ label = "Rahul ke dimaag mein" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = ease(frame, 0, 0.9 * fps), puffs = Array.from({ length: 34 }, (_, i) => { const u = i / 34, s = u * 4, k = Math.floor(s), f = s - k, r = 120 + ((i * 53) % 70); const [x, y] = [[f * 1920, 0], [1920, f * 1080], [(1 - f) * 1920, 1080], [0, (1 - f) * 1080]][k]; return { x, y, r, i }; });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="none"><g fill="#F4F1E8">{puffs.map(({ x, y, r, i }) => <circle key={i} cx={x} cy={y} r={r + 9 * Math.sin((frame / fps) * 0.9 + i)} />)}</g></svg>
      {label && <div style={{ position: "absolute", top: 34, left: 0, right: 0, textAlign: "center" }}><span style={{ fontFamily: fonts.headline, fontSize: 50, color: colors.ink, background: "#F4F1E8", borderRadius: 40, padding: "10px 40px" }}>{label}</span></div>}
    </AbsoluteFill>
  );
};
