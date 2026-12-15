import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease, pop } from "../lib/anim";

// Small reusable parts. Each fills its slot box.

// "3 hidden costs" with slots that fill as each cost is revealed.
export const CostSlots: React.FC<{ title?: string; count: number; filled?: { label: string; value?: string; tone?: Tone; at: number }[]; lockLast?: boolean }> = ({ title, count, filled = [], lockLast }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 30 }}>
      {title && <div style={{ fontFamily: fonts.headline, fontSize: 64, color: colors.paper, opacity: ease(frame, 0, 10) }}>{title}</div>}
      <div style={{ display: "flex", gap: 30, width: "100%" }}>
        {Array.from({ length: count }).map((_, i) => {
          const f = filled[i];
          const p = f ? pop(frame, fps, f.at * fps) : 0;
          const locked = lockLast && i === count - 1 && !f;
          return (
            <div key={i} style={{ flex: 1, height: 220, borderRadius: 22, border: `5px ${f && p > 0.05 ? "solid" : "dashed"} ${f ? toneColor(f.tone ?? "cost") : locked ? colors.red : colors.inkLine}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: colors.inkSoft, opacity: ease(frame, i * 4, i * 4 + 10) }}>
              {f && p > 0.05 ? (
                <div style={{ transform: `scale(${p})`, textAlign: "center" }}>
                  <div style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: 36, color: colors.paper }}>{f.label}</div>
                  {f.value && <div style={{ fontFamily: fonts.headline, fontSize: 64, color: toneColor(f.tone ?? "cost") }}>{f.value}</div>}
                </div>
              ) : (
                <div style={{ fontFamily: fonts.headline, fontSize: 90, color: locked ? colors.red : colors.inkLine }}>{locked ? "🔒" : `#${i + 1}`}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// A row of chips appearing one by one, optional total. Used for monthly drips (₹225 · ₹189 · …).
export const ChipRow: React.FC<{ chips: string[]; tone?: Tone; total?: string; stagger?: number; label?: string }> = ({ chips, tone = "cost", total, stagger = 0.35, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const col = toneColor(tone);
  const totalAt = (chips.length * stagger + 0.3) * fps;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 24 }}>
      {label && <div style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: colors.paperDim }}>{label}</div>}
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
        {chips.map((c, i) => {
          const p = pop(frame, fps, i * stagger * fps);
          return (
            <div key={i} style={{ padding: "14px 26px", borderRadius: 16, background: colors.inkSoft, border: `4px solid ${col}`, fontFamily: fonts.headline, fontSize: 52, color: col, transform: `translateY(${(1 - p) * -60}px)`, opacity: p }}>{c}</div>
          );
        })}
        {total && (
          <div style={{ padding: "14px 30px", borderRadius: 16, background: col, fontFamily: fonts.headline, fontSize: 60, color: colors.ink, transform: `scale(${pop(frame, fps, totalAt)})` }}>= {total}</div>
        )}
      </div>
    </div>
  );
};

// Pause-and-check countdown ring.
export const Countdown: React.FC<{ from?: number; label?: string }> = ({ from = 5, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const n = Math.max(1, from - Math.floor(t));
  const frac = 1 - (t % 1);
  const R = 200, C = 2 * Math.PI * R;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <svg width={480} height={480} viewBox="0 0 480 480">
        <circle cx={240} cy={240} r={R} stroke={colors.inkLine} strokeWidth={22} fill="none" />
        <circle cx={240} cy={240} r={R} stroke={colors.highlighter} strokeWidth={22} fill="none" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} transform="rotate(-90 240 240)" strokeLinecap="round" />
        <text x={240} y={290} textAnchor="middle" fontFamily={fonts.headline} fontSize={170} fill={colors.paper}>{t >= from ? "✓" : n}</text>
      </svg>
      {label && <div style={{ marginTop: 20, fontFamily: fonts.headline, fontSize: 60, color: colors.highlighter }}>{label}</div>}
    </div>
  );
};

// Rubber stamp ("SCREENSHOT THIS", "NOT FREE").
export const Stamp: React.FC<{ text: string; tone?: Tone; rotate?: number }> = ({ text, tone = "fix", rotate = -8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps);
  const col = toneColor(tone);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ padding: "18px 40px", border: `10px solid ${col}`, borderRadius: 18, color: col, fontFamily: fonts.headline, fontSize: 90, transform: `rotate(${rotate}deg) scale(${2 - p})`, opacity: p }}>{text}</div>
    </div>
  );
};

// Sticker or tag ("No Cost EMI"). peel: 0..1 peels it off over time from `peelAt`.
export const Sticker: React.FC<{ text: string; tone?: Tone; rotate?: number; peelAt?: number; strike?: boolean }> = ({ text, tone = "fix", rotate = -4, peelAt, strike }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps);
  const peel = peelAt !== undefined ? ease(frame, peelAt * fps, peelAt * fps + 20) : 0;
  const st = strike ? ease(frame, 12, 22) : 0;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", padding: "22px 44px", borderRadius: 18, background: toneColor(tone), color: colors.ink, fontFamily: fonts.headline, fontSize: 76, transform: `rotate(${rotate + peel * 30}deg) translate(${peel * 400}px, ${peel * 300}px) scale(${p})`, opacity: 1 - peel }}>
        {text}
        {strike && <div style={{ position: "absolute", left: 20, right: 20, top: "50%", height: 12, background: colors.red, transformOrigin: "left", transform: `scaleX(${st})` }} />}
      </div>
    </div>
  );
};

// Speech bubble for the salesperson, the ad, or Rahul's thought.
export const Bubble: React.FC<{ text: string; tail?: "left" | "right" | "none"; tone?: Tone; thought?: boolean }> = ({ text, tail = "left", tone = "neutral", thought }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", padding: "30px 42px", borderRadius: thought ? 60 : 30, background: colors.paper, border: tone !== "neutral" ? `6px solid ${toneColor(tone)}` : undefined, fontFamily: fonts.body, fontWeight: 800, fontSize: 52, color: colors.ink, transform: `scale(${p})`, transformOrigin: tail === "left" ? "0% 100%" : "100% 100%" }}>
        {text}
        {tail !== "none" && <div style={{ position: "absolute", bottom: -30, [tail]: 60, width: 0, height: 0, borderLeft: "24px solid transparent", borderRight: "24px solid transparent", borderTop: `34px solid ${colors.paper}` }} />}
      </div>
    </div>
  );
};

// A tappable button; pressedAt makes it depress; trapdoor opens under it after.
export const ButtonTap: React.FC<{ text: string; tone?: Tone; pressedAt?: number; trapdoor?: boolean }> = ({ text, tone = "fix", pressedAt = 1, trapdoor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const press = ease(frame, pressedAt * fps, pressedAt * fps + 5) - ease(frame, pressedAt * fps + 6, pressedAt * fps + 12);
  const door = trapdoor ? ease(frame, pressedAt * fps + 10, pressedAt * fps + 24) : 0;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ padding: "34px 80px", borderRadius: 26, background: toneColor(tone), fontFamily: fonts.headline, fontSize: 70, color: colors.ink, transform: `translateY(${press * 12}px) scale(${1 - press * 0.04})`, boxShadow: `0 ${16 - press * 12}px 0 rgba(0,0,0,.5)` }}>{text}</div>
      {trapdoor && (
        <div style={{ marginTop: 50, width: 640, height: 40, perspective: 600 }}>
          <div style={{ display: "flex", width: "100%", height: "100%" }}>
            <div style={{ flex: 1, background: colors.inkLine, transformOrigin: "left", transform: `rotateY(${door * 80}deg)` }} />
            <div style={{ flex: 1, background: colors.inkLine, transformOrigin: "right", transform: `rotateY(${-door * 80}deg)` }} />
          </div>
          <div style={{ marginTop: -40, height: 40, background: "#000", opacity: door, borderRadius: 6 }} />
        </div>
      )}
    </div>
  );
};

// Generic product illustration (no brands).
export const Product: React.FC<{ kind?: "phone" | "card" | "laptop" | "tv" | "policy" | "box"; sticker?: string; stickerTone?: Tone }> = ({ kind = "box", sticker, stickerTone = "fix" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps);
  const s = pop(frame, fps, 10);
  const shape: Record<string, React.ReactNode> = {
    phone: <div style={{ width: 250, height: 480, borderRadius: 42, background: "#0A0A0C", border: `10px solid #4B4F63`, padding: 14 }}><div style={{ width: "100%", height: "100%", borderRadius: 30, background: `linear-gradient(160deg, ${colors.paper}, ${colors.paperDim})` }} /></div>,
    card: <div style={{ width: 480, height: 300, borderRadius: 26, background: `linear-gradient(135deg, ${colors.inkLine}, #3A3F55)`, padding: 34 }}><div style={{ width: 80, height: 60, borderRadius: 10, background: colors.paperDim }} /><div style={{ marginTop: 90, fontFamily: fonts.mono, fontSize: 34, color: colors.paperDim }}>•••• •••• •••• 1234</div></div>,
    laptop: <div><div style={{ width: 460, height: 290, borderRadius: 18, background: "#0A0A0C", border: `10px solid ${colors.inkLine}` }} /><div style={{ width: 540, height: 26, marginLeft: -40, borderRadius: 8, background: colors.inkLine }} /></div>,
    tv: <div style={{ width: 560, height: 330, borderRadius: 14, background: "#0A0A0C", border: `12px solid ${colors.inkLine}` }} />,
    policy: <div style={{ width: 340, height: 440, borderRadius: 12, background: colors.paper, padding: 30 }}>{Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ height: 14, width: `${60 + ((i * 37) % 40)}%`, background: "#CFCABD", borderRadius: 7, marginBottom: 20 }} />)}</div>,
    box: <div style={{ width: 380, height: 380, borderRadius: 18, background: "#3A3F55", border: `8px solid ${colors.inkLine}` }} />,
  };
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
      <div style={{ transform: `translateY(${(1 - p) * 60}px)`, opacity: p }}>{shape[kind]}</div>
      {sticker && (
        <div style={{ position: "absolute", right: "8%", bottom: "16%", padding: "12px 24px", borderRadius: 14, background: toneColor(stickerTone), fontFamily: fonts.headline, fontSize: 44, color: colors.ink, transform: `rotate(-8deg) scale(${s})` }}>{sticker}</div>
      )}
    </div>
  );
};

// Bucket that fills as coins drip in (the "drip" metaphor).
export const Drip: React.FC<{ drops?: number; tone?: Tone; label?: string }> = ({ drops = 6, tone = "cost", label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const col = toneColor(tone);
  const fill = Math.min(1, frame / (drops * 0.5 * fps));
  const dropY = interpolate(frame % (0.5 * fps), [0, 0.5 * fps], [0, 330]);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <svg width={420} height={520} viewBox="0 0 420 520">
        {fill < 1 && <circle cx={210} cy={40 + dropY} r={20} fill={col} />}
        <path d="M 70 200 L 110 500 L 310 500 L 350 200 Z" fill={colors.inkSoft} stroke={colors.paperDim} strokeWidth={8} />
        <clipPath id="bk"><path d="M 70 200 L 110 500 L 310 500 L 350 200 Z" /></clipPath>
        <rect clipPath="url(#bk)" x={60} y={500 - 300 * fill} width={300} height={300} fill={col} opacity={0.85} />
      </svg>
      {label && <div style={{ fontFamily: fonts.headline, fontSize: 64, color: col }}>{label}</div>}
    </div>
  );
};
