import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, toneColor } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { ease } from "../lib/anim";
import { useLayout } from "../lib/layout";
import { resolveAt } from "../lib/timeline.js";
import { faceOnScreen } from "../rooms/plan.js";
import type { RoomPlan } from "../rooms/RoomView";

// Name tags above people, and money moving from one person to another. Both follow the camera.
export const RoomTags: React.FC<{ entry: any; plan: RoomPlan }> = ({ entry, plan }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const kind = useLayout();
  const { tags = [], flows = [] } = entry.scene.room ?? {};
  const at = (who: string) => {
    const f = faceOnScreen(plan.run, who, plan.start + frame / fps, kind) as { x: number; y: number; r: number } | null;
    return f && { x: f.x * width, y: f.y * height, r: f.r * height };
  };
  const shown = (o: any) => {
    const a = resolveAt(o.at ?? 0, entry, fps) ?? 0, b = o.until === undefined ? 1e9 : resolveAt(o.until, entry, fps) ?? 0;
    return { a, o: ease(frame, a, a + 12) * (1 - ease(frame, b - 8, b)) };
  };
  return (
    <AbsoluteFill>
      {flows.map((f: any, i: number) => {
        const s = shown(f), A = at(f.from), B = at(f.to);
        if (!A || !B || s.o <= 0) return null;
        const y0 = A.y + A.r * 1.9, y1 = B.y + B.r * 1.9, dir = Math.sign(B.x - A.x), x0 = A.x + dir * A.r * 1.3, x1 = B.x - dir * B.r * 1.3, mid = { x: (x0 + x1) / 2, y: Math.min(y0, y1) - A.r * 0.9 };
        const on = (u: number) => ({ x: (1 - u) ** 2 * x0 + 2 * u * (1 - u) * mid.x + u * u * x1, y: (1 - u) ** 2 * y0 + 2 * u * (1 - u) * mid.y + u * u * y1 });
        const u = ease(frame, s.a, s.a + 1.6 * fps), c = on(u), col = toneColor(f.tone);
        return (
          <React.Fragment key={i}>
            <svg width={width} height={height} style={{ position: "absolute", opacity: s.o }}>
              <path d={`M ${x0} ${y0} Q ${mid.x} ${mid.y} ${x1} ${y1}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${u} 1`} />
            </svg>
            <div style={{ position: "absolute", left: c.x, top: c.y, transform: "translate(-50%,-50%)", padding: "10px 24px", borderRadius: 40, background: col, color: colors.ink, fontFamily: fonts.headline, fontSize: 40, whiteSpace: "nowrap", opacity: s.o }}>{f.text}</div>
          </React.Fragment>
        );
      })}
      {tags.map((g: any, i: number) => {
        const s = shown(g), p = at(g.who);
        if (!p || s.o <= 0) return null;
        const half = g.text.length * 13 + 34; // about half the tag's width, to keep all of it in the frame
        return <div key={i} style={{ position: "absolute", left: Math.min(width - half, Math.max(half, p.x)), top: p.y - p.r * (g.who.startsWith("aunty") ? 1.5 : 1.12), /* above the bun */ transform: "translate(-50%,-100%)", padding: "8px 24px", borderRadius: 14, background: g.tone === "neutral" ? colors.paper : toneColor(g.tone), color: colors.ink, fontFamily: fonts.headline, fontSize: 40, whiteSpace: "nowrap", opacity: s.o, boxShadow: "0 8px 24px rgba(0,0,0,.35)" }}>{g.text}</div>;
      })}
    </AbsoluteFill>
  );
};
