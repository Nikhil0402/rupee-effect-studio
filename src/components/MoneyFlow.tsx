import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { Character, Who, Pose } from "./Character";
import { ease } from "../lib/anim";

type Node = { id: string; who: Who; label?: string; pose?: Pose; tone?: Tone; at?: number; poseAt?: { at: number; pose: Pose }[]; bag?: string };
type Arrow = { from: string; to: string; label?: string; tone?: Tone; at?: number; curve?: number };

// "How the machine works" board: characters in a row, money arrows between them appearing on cue.
export const MoneyFlow: React.FC<{ nodes: Node[]; arrows?: Arrow[]; title?: string }> = ({ nodes, arrows = [], title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = 1700, H = 820;
  const n = nodes.length;
  const pos = (i: number) => ({ x: (W / n) * (i + 0.5), y: 330 });
  const idx = (id: string) => nodes.findIndex((m) => m.id === id);
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {title && <div style={{ position: "absolute", top: 0, width: "100%", textAlign: "center", fontFamily: fonts.headline, fontSize: 54, color: colors.paper }}>{title}</div>}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          {(["catch", "fix", "cost", "neutral"] as Tone[]).map((t) => (
            <marker key={t} id={`ah-${t}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={toneColor(t)} />
            </marker>
          ))}
        </defs>
        {arrows.map((a, k) => {
          const i = idx(a.from), j = idx(a.to);
          if (i < 0 || j < 0) return null;
          const p = ease(frame, (a.at ?? 0) * fps, (a.at ?? 0) * fps + 18);
          if (p <= 0) return null;
          const A = pos(i), B = pos(j);
          const dir = Math.sign(B.x - A.x) || 1;
          const x1 = A.x + dir * 150, x2 = B.x - dir * 150;
          const curve = a.curve ?? (k % 2 ? 1 : -1);
          const y = 560 + curve * 0;
          const cy = y + curve * 150;
          const d = `M ${x1} ${y} Q ${(x1 + x2) / 2} ${cy} ${x2} ${y}`;
          const len = Math.abs(x2 - x1) * 1.3;
          const col = toneColor(a.tone ?? "neutral");
          return (
            <g key={k}>
              <path d={d} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} markerEnd={p > 0.95 ? `url(#ah-${a.tone ?? "neutral"})` : undefined} />
              {a.label && (
                <g opacity={ease(frame, (a.at ?? 0) * fps + 10, (a.at ?? 0) * fps + 22)}>
                  <rect x={(x1 + x2) / 2 - 170} y={(y + cy) / 2 - 34 + curve * 10} width={340} height={64} rx={32} fill={colors.inkSoft} stroke={col} strokeWidth={3} />
                  <text x={(x1 + x2) / 2} y={(y + cy) / 2 + 10 + curve * 10} textAnchor="middle" fontFamily={fonts.body} fontWeight={800} fontSize={32} fill={col}>{a.label}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
      {nodes.map((m, i) => {
        const p = pos(i);
        const appear = (m.at ?? 0) * fps;
        if (frame < appear) return null;
        const pose = (m.poseAt ?? []).reduce<Pose>((acc, e) => (frame >= e.at * fps ? e.pose : acc), m.pose ?? "idle");
        return (
          <div key={m.id} style={{ position: "absolute", left: p.x - 150, top: 90, width: 300, height: 420 }}>
            <Seq from={appear}><Character who={m.who} pose={pose} label={m.label} tone={m.tone} /></Seq>
            {m.bag && (
              <div style={{ position: "absolute", top: -40, right: -40, padding: "6px 16px", borderRadius: 12, background: colors.inkSoft, border: `3px solid ${colors.paperDim}`, fontFamily: fonts.body, fontWeight: 800, fontSize: 28, color: colors.paper }}>{m.bag}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// local helper: offset the frame for a child so its entrance animation plays when it appears
import { Sequence } from "remotion";
const Seq: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => (
  <Sequence from={from} layout="none">{children}</Sequence>
);
