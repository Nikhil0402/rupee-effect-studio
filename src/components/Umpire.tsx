import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

const panel: React.CSSProperties = { width: "100%", background: "rgba(17,17,20,.93)", borderRadius: 30, boxShadow: "0 30px 80px rgba(0,0,0,.4)" };

// A small umpire drawn in one colour: arm "out" = no-ball, "none" = nothing wrong.
const Umpire: React.FC<{ arm: number; size: number; color: string }> = ({ arm, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "0 0 auto" }}>
    <ellipse cx={50} cy={24} rx={24} ry={5} fill={color} /><path d="M36 24 Q36 8 50 8 Q64 8 64 24Z" fill={color} /><circle cx={50} cy={34} r={11} fill={color} />
    <path d="M34 50 Q50 42 66 50 L62 94 L38 94Z" fill={color} />
    <g transform={`rotate(${-80 * arm} 36 54)`}><path d="M36 54 L36 86" stroke={color} strokeWidth={9} strokeLinecap="round" /></g><path d="M64 54 L66 84" stroke={color} strokeWidth={9} strokeLinecap="round" />
  </svg>
);

// The umpire's decision, big and short: NO-BALL!, LEGAL.
export const UmpireCall: React.FC<{ text: string; tone?: Tone; sub?: string; arm?: boolean }> = ({ text, tone = "catch", sub, arm = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps), col = toneColor(tone);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 36, background: col, borderRadius: 30, padding: "22px 60px 22px 40px", boxShadow: "0 30px 80px rgba(0,0,0,.45)" }}>
        <Umpire arm={arm ? ease(frame, 6, 26) : 0} size={190} color={colors.ink} />
        <div>
          <div style={{ fontFamily: fonts.headline, fontSize: 150, lineHeight: 1.05, color: colors.ink, whiteSpace: "nowrap" }}>{text}</div>
          {sub && <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 46, color: colors.ink }}>{sub}</div>}
        </div>
      </div>
    </div>
  );
};

// One ball of the quiz: what the agent said, a ring while the viewer decides, then the umpire's answer.
export const BallCard: React.FC<{ n: number; time?: string; from?: string; text: string; textAt?: number; facts?: { text: string; value: string; at: number; tone?: Tone }[]; askAt: number; answerAt: number; answer: string; tone?: Tone; why?: string; whyAt?: number; source?: string }> = ({ n, time, from, text, textAt = 0.4, facts = [], askAt, answerAt, answer, tone = "catch", why, whyAt = 99, source }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps, p = pop(frame, fps), a = ease(frame, answerAt * fps, answerAt * fps + 12), ask = ease(frame, askAt * fps, askAt * fps + 10) * (1 - a), left = Math.max(0, Math.min(1, (answerAt - t) / Math.max(0.1, answerAt - askAt)));
  const y = ease(frame, whyAt * fps, whyAt * fps + 12);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ ...panel, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "30px 44px 6px" }}>
          <svg width={96} height={96} viewBox="0 0 100 100" style={{ transform: `rotate(${ease(frame, 0, 40, -160, 0)}deg)` }}><circle cx={50} cy={50} r={47} fill="#C6E03A" /><path d="M10 26 Q44 50 10 74 M90 26 Q56 50 90 74" fill="none" stroke="#F7F7E8" strokeWidth={7} /><text x={50} y={68} textAnchor="middle" fontFamily={fonts.headline} fontSize={50} fill={colors.ink}>{n}</text></svg>
          <div style={{ fontFamily: fonts.headline, fontSize: 56, color: colors.paper }}>Ball {n}</div>
          {time && <div style={{ marginLeft: "auto", fontFamily: fonts.mono, fontWeight: 700, fontSize: 44, color: colors.paper }}>{time}</div>}
        </div>
        <div style={{ padding: "14px 44px 30px" }}>
          <div style={{ background: colors.paper, borderRadius: "26px 26px 26px 6px", padding: "24px 34px 28px", opacity: 0.3 + 0.7 * ease(frame, textAt * fps, textAt * fps + 10) }}>
            {from && <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 32, color: "#6B675E" }}>{from}</div>}
            <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 52, lineHeight: 1.22, color: colors.ink, opacity: ease(frame, textAt * fps, textAt * fps + 10) }}>{text}</div>
          </div>
          {facts.map((f, i) => { const e = ease(frame, f.at * fps, f.at * fps + 12); return <div key={i} style={{ display: "grid", gridTemplateRows: `${e}fr`, opacity: e }}><div style={{ overflow: "hidden", minHeight: 0, display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14 * e }}><span style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 37, whiteSpace: "nowrap", color: colors.paper }}>{f.text}</span><span style={{ fontFamily: fonts.headline, fontSize: 62, color: toneColor(f.tone) }}>{f.value}</span></div></div>; })}
        </div>
        <div style={{ position: "relative", height: 176, background: a > 0 ? colors.ink : undefined }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 28, padding: "0 44px", opacity: ask }}>
            <svg width={118} height={118} viewBox="0 0 130 130"><circle cx={65} cy={65} r={54} fill="none" stroke={colors.inkLine} strokeWidth={13} /><circle cx={65} cy={65} r={54} fill="none" stroke={colors.highlighter} strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray={`${left} 1`} transform="rotate(-90 65 65)" /><text x={65} y={86} textAnchor="middle" fontFamily={fonts.headline} fontSize={60} fill={colors.paper}>?</text></svg>
            <span style={{ fontFamily: fonts.headline, fontSize: 58, color: colors.paper }}>Legal ya no-ball?</span>
          </div>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 24, padding: "0 44px", background: toneColor(tone), opacity: a }}>
            <Umpire arm={tone === "catch" ? ease(frame, answerAt * fps + 4, answerAt * fps + 22) : 0} size={140} color={colors.ink} />
            <div><div style={{ fontFamily: fonts.headline, fontSize: 82, lineHeight: 1.05, color: colors.ink }}>{answer}</div>{why && <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 34, height: 48 * y, opacity: y, overflow: "hidden", color: colors.ink, whiteSpace: "nowrap" }}>{why}</div>}</div>
          </div>
        </div>
        {source && <div style={{ padding: "12px 44px 16px", fontFamily: fonts.mono, fontSize: 27, color: colors.paperDim, opacity: a }}>Source: {source}</div>}
      </div>
    </div>
  );
};

// A 24-hour dial: the green arc is when calls are allowed, the hand moves to the time in question.
export const DayDial: React.FC<{ from?: number; to?: number; arcAt?: number; hand?: number; handAt?: number; verdict?: string; verdictAt?: number; note?: string; noteAt?: number; source?: string }> = ({ from = 8, to = 19, arcAt = 0.2, hand = 21, handAt = 1.6, verdict = "NO-BALL!", verdictAt = 99, note, noteAt = 99, source }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps), R = 210, pt = (h: number, r: number) => { const a = (h / 24) * Math.PI * 2; return [300 + Math.sin(a) * r, 300 - Math.cos(a) * r]; };
  const g = ease(frame, arcAt * fps, (arcAt + 1.2) * fps), end = from + (to - from) * g, [x0, y0] = pt(from, R), [x1, y1] = pt(end, R), big = end - from > 12 ? 1 : 0;
  const h = from + (hand - from) * ease(frame, handAt * fps, (handAt + 1.1) * fps), [hx, hy] = pt(h, 150), out = h > to || h < from, v = ease(frame, verdictAt * fps, verdictAt * fps + 10), hh = Math.floor(h) % 24, label = `${((hh + 11) % 12) + 1}:00 ${hh < 12 ? "AM" : "PM"}`;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ ...panel, padding: "26px 40px 30px", textAlign: "center" }}>
        <svg width={600} height={560} viewBox="0 20 600 560">
          <circle cx={300} cy={300} r={R} fill={colors.ink} stroke={colors.inkLine} strokeWidth={46} />
          <path d={`M ${x0} ${y0} A ${R} ${R} 0 ${big} 1 ${x1} ${y1}`} fill="none" stroke={colors.green} strokeWidth={46} />
          {[["12 AM", 0], ["6 AM", 6], ["12 PM", 12], ["6 PM", 18]].map(([l, a]) => { const [x, y] = pt(Number(a), 132); return <text key={l} x={x} y={y + 10} textAnchor="middle" fontFamily={fonts.mono} fontWeight={700} fontSize={25} fill={colors.paperDim}>{l}</text>; })}
          {[[from, "8"], [to, "7"]].map(([a, l]) => { const [x, y] = pt(Number(a), 262); return <text key={l} x={x} y={y + 16} textAnchor="middle" fontFamily={fonts.headline} fontSize={52} fill={colors.green} opacity={g}>{l}</text>; })}
          {frame > (handAt - 0.3) * fps && <><line x1={300} y1={300} x2={hx} y2={hy} stroke={out ? colors.highlighter : colors.paper} strokeWidth={13} strokeLinecap="round" /><circle cx={pt(h, R)[0]} cy={pt(h, R)[1]} r={27} fill={out ? colors.highlighter : colors.paper} stroke={colors.ink} strokeWidth={7} /></>}
          <circle cx={300} cy={300} r={18} fill={colors.paper} />
        </svg>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 26, minHeight: 110 }}>
          <span style={{ fontFamily: fonts.headline, fontSize: 70, color: out ? colors.highlighter : colors.green }}>{frame > (handAt - 0.3) * fps ? label : "Subah 8 se shaam 7"}</span>
          {v > 0 && <span style={{ opacity: v, background: colors.highlighter, color: colors.ink, borderRadius: 16, padding: "4px 24px", fontFamily: fonts.headline, fontSize: 58, whiteSpace: "nowrap" }}>{verdict}</span>}
        </div>
        {note && <div style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 36, color: colors.paper, opacity: ease(frame, noteAt * fps, noteAt * fps + 12) }}>{note}</div>}
        {source && <div style={{ marginTop: 8, fontFamily: fonts.mono, fontSize: 27, color: colors.paperDim }}>Source: {source}</div>}
      </div>
    </div>
  );
};

// The fix as one over of four balls: the ball being played is big, the ones before it shrink to a tick, the rest wait.
export const OverCard: React.FC<{ title?: string; names?: string[]; step?: number; head?: string; lines?: { text: string; at: number; tone?: Tone }[]; source?: string; note?: string; noteAt?: number; carryIn?: boolean; carryOut?: boolean }> = ({ title = "Aapka over", names = ["Batao", "Naam", "Receipt", "Free hit"], step = 0, head, lines = [], source, note, noteAt = 0.6, carryIn }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = carryIn ? 1 : pop(frame, fps), m = ease(frame, 4, 22);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ ...panel, borderTop: `12px solid ${colors.green}`, padding: "28px 44px 34px" }}>
        <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 38, color: colors.paperDim, marginBottom: 16 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {names.map((n, i) => {
            const k = i + 1, done = k < step, now = k === step, on = now ? m : done ? 1 : 0, wait = step ? 1 : ease(frame, (0.3 + i * 0.25) * fps, (0.3 + i * 0.25) * fps + 12);
            return (
              <div key={n} style={{ width: 170, textAlign: "center", opacity: wait }}>
                <div style={{ width: 118, height: 118, margin: "0 auto", borderRadius: "50%", border: `8px solid ${on ? colors.green : colors.inkLine}`, background: on ? `rgba(43,212,125,${on})` : colors.inkSoft, transform: `scale(${now ? 1 + 0.12 * m : 1})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.headline, fontSize: 60, color: on > 0.5 ? colors.ink : colors.paperDim }}>{done ? "✓" : k}</div>
                <div style={{ marginTop: 14, fontFamily: fonts.body, fontWeight: 800, fontSize: 32, color: on ? colors.green : colors.paperDim }}>{n}</div>
              </div>
            );
          })}
        </div>
        {head && <div style={{ marginTop: 24, fontFamily: fonts.headline, fontSize: 60, lineHeight: 1.14, color: colors.paper, opacity: m }}>{head}</div>}
        {lines.map((l, i) => { const e = ease(frame, l.at * fps, l.at * fps + 12); return <div key={i} style={{ display: "grid", gridTemplateRows: `${e}fr`, opacity: e }}><div style={{ overflow: "hidden", minHeight: 0 }}><div style={{ paddingTop: 14, fontFamily: fonts.body, fontWeight: 800, fontSize: 46, lineHeight: 1.22, color: l.tone ? toneColor(l.tone) : colors.paper }}>{l.text}</div></div></div>; })}
        {note && <div style={{ marginTop: 18, fontFamily: fonts.body, fontWeight: 600, fontSize: 36, color: colors.paperDim, opacity: ease(frame, noteAt * fps, noteAt * fps + 12) }}>{note}</div>}
        {source && <div style={{ marginTop: 16, fontFamily: fonts.mono, fontSize: 28, color: colors.paperDim }}>Source: {source}</div>}
      </div>
    </div>
  );
};
