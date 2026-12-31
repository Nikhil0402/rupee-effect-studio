import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { loadThumbs } from "../lib/load";
import { Product } from "../components/Bits";
import { TrapScore } from "../components/TrapScore";
import type { Thumb } from "../lib/types";
// @ts-ignore plain JS drawing code, shared with the 3D rooms
import { body } from "../rooms/chars.js";

export const thumbSchema = z.object({ slug: z.string(), thumb: z.string() });
type Props = z.infer<typeof thumbSchema> & { spec?: Thumb };

export const calculateThumbMetadata = async ({ props }: { props: Props }) => {
  const t = await loadThumbs(props.slug);
  const spec = t.thumbs.find((x) => x.id === props.thumb);
  if (!spec) throw new Error(`Thumb ${props.thumb} not in thumbs.json`);
  return { props: { ...props, spec } };
};

// The locked v2 characters, drawn large from the waist up. "rahul-shock", "nikhil-point", "rahul-worry"...
type Pose = { armB: any[]; armF: any[]; tilt?: number; look?: number[]; expr?: string; wear?: string; x?: number; y?: number; s?: number };
const ARMS: Record<string, Pose> = {
  shock: { armB: [20, 150, "open"], armF: [-6, 158, "phone"], tilt: -3, look: [0.5, 0.6] },
  worry: { armB: [12, 20, "open"], armF: [-6, 158, "phone"], tilt: 4, look: [0.5, 0.6] },
  point: { armB: [38, 78, "point"], armF: [12, 24, "open"], tilt: -3, look: [-0.9, 0.1] },
  // the umpire's arm is out behind the words; the recovery agent with his tiffin of coins
  noball: { armB: [90, 0, "open"], armF: [10, 14, "open"], look: [0, 0], expr: "point", wear: "hat", x: 600, y: 1590, s: 1.42 },
  coins: { armB: [10, 14, "open"], armF: [26, -78, "tiffin:1"], tilt: 3, look: [-0.7, 0.5], expr: "smug", x: 500, y: 1330, s: 1.25 },
  smug: { armB: [38, 78, "point"], armF: [12, 24, "open"], tilt: -3, look: [-0.9, 0.1] },
};
type Who = "rahul" | "nikhil" | "aunty" | "agent";
const PERSON = { w: 900, h: 720 };
const Person: React.FC<{ who: Who; pose: string }> = ({ who, pose }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, PERSON.w, PERSON.h);
    // feet far below the frame: the head and chest fill it
    const a = who === "aunty"; // her bun needs headroom
    const p = ARMS[pose] ?? ARMS.shock;
    body(ctx, who, p.x ?? (a ? 560 : 590), p.y ?? (a ? 1540 : 1645), p.s ?? (a ? 1.38 : 1.55), { ...p, expr: p.expr ?? pose, noShadow: true });
  }, [who, pose]);
  return <canvas ref={ref} width={PERSON.w * 2} height={PERSON.h * 2} style={{ display: "block", width: PERSON.w, height: PERSON.h }} />;
};

// Bible: max two accents. Yellow highlight + red figure already uses both, so the sticker goes neutral.
// A paper bill: every line, with the last one ringed in red. visual "bill", rows from the thumb.
const Bill: React.FC<{ rows: string[][] }> = ({ rows }) => (
  <div style={{ width: 560, background: colors.paper, borderRadius: 14, padding: "34px 36px", transform: "rotate(4deg)", boxShadow: "0 30px 70px rgba(0,0,0,.6)", fontFamily: fonts.body, color: colors.ink }}>
    {rows.map(([k, v], i) => {
      const last = i === rows.length - 1;
      return (
        <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: 800, fontSize: last ? 64 : 46, padding: last ? "16px 18px" : "16px 0", marginTop: last ? 14 : 0, borderBottom: last ? "none" : "3px dashed #B9B2A0", border: last ? `8px solid ${colors.red}` : undefined, borderRadius: last ? 16 : 0 }}>
          <span>{k}</span><span>{v}</span>
        </div>
      );
    })}
  </div>
);
// A credit report whose last word is taped over. visual "report".
const Report: React.FC = () => (
  <div style={{ width: 540, height: 600, background: colors.paper, borderRadius: 14, padding: "38px 40px", transform: "rotate(4deg)", boxShadow: "0 30px 70px rgba(0,0,0,.6)", fontFamily: fonts.headline, color: colors.ink, position: "relative" }}>
    <div style={{ fontSize: 48, borderBottom: `6px solid ${colors.ink}`, paddingBottom: 16 }}>CREDIT REPORT</div>
    {[420, 350, 390].map((w, i) => <div key={i} style={{ width: w, height: 20, borderRadius: 10, background: "#B9B2A0", marginTop: 32 }} />)}
    <div style={{ fontSize: 50, marginTop: 44 }}>Status:</div>
    <div style={{ position: "absolute", left: 40, bottom: 50, transform: "rotate(-6deg)", border: `10px solid ${colors.ink}`, borderRadius: 16, padding: "4px 22px", fontSize: 72, letterSpacing: 2 }}>S<span style={{ filter: "blur(14px)" }}>ETTLED</span></div>
  </div>
);
// A strip of fine print with all but one line greyed out.
const ClauseStrip: React.FC = () => (
  <div style={{ width: 560, background: colors.paper, borderRadius: 12, padding: "22px 26px", transform: "rotate(-2deg)", display: "flex", flexDirection: "column", gap: 14 }}>
    {[500, 0, 420].map((w, i) => w
      ? <div key={i} style={{ width: w, height: 16, borderRadius: 8, background: "#B9B2A0" }} />
      : <div key={i} style={{ width: 460, height: 40, borderRadius: 6, background: colors.highlighter, display: "flex", alignItems: "center", paddingLeft: 14 }}><div style={{ width: 430, height: 16, borderRadius: 8, background: colors.ink }} /></div>)}
  </div>
);
const Visual: React.FC<{ v: string; twoAccents?: boolean; rows?: string[][] }> = ({ v, twoAccents, rows }) => {
  const [kind, extra] = v.split("-");
  if (kind === "bill") return <Bill rows={rows ?? []} />;
  if (kind === "report") return <Report />;
  if (kind === "phone") return <Product kind="phone" sticker={extra === "sticker" ? "No Cost EMI" : undefined} stickerTone={twoAccents ? "neutral" : "fix"} />;
  return <Product kind={(kind as any) || "box"} />;
};

// Rendered as a still of the LAST frame (THUMB_FRAME) so entrance animations have settled.
export const THUMB_FRAMES = 60;

// 1280x720 thumbnail: ≤4 words left, one word on the highlighter, optional red −₹ figure, visual right.
export const Thumbnail: React.FC<Props> = ({ spec }) => {
  if (!spec) return null;
  const [kind, pose] = spec.visual.split("-");
  const person = kind === "rahul" || kind === "nikhil" || kind === "aunty" || kind === "agent";
  const n = spec.words.length;
  const size = n <= 2 ? 150 : n === 3 ? 124 : 108;
  return (
    <AbsoluteFill style={{ background: colors.ink }}>
      <div style={{ position: "absolute", left: 60, top: 70, width: 720, zIndex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
        {spec.words.map((w, i) => (
          <div key={i} style={{ fontFamily: fonts.headline, fontSize: size, lineHeight: 1.02, color: w === spec.highlight ? colors.ink : colors.paper }}>
            <span style={w === spec.highlight ? { background: colors.highlighter, padding: "0 18px", borderRadius: 10 } : undefined}>{w}</span>
          </div>
        ))}
        {spec.figure && <div style={{ marginTop: 14, fontFamily: fonts.headline, fontSize: 120, color: colors.red }}>{spec.figure}</div>}
        {spec.clause && <div style={{ marginTop: 40 }}><ClauseStrip /></div>}
      </div>
      {person ? (
        <>
          <div style={{ position: "absolute", right: -160, top: -60, width: 860, height: 860, background: "radial-gradient(closest-side, #5A5C6B 0%, #2C2D36 58%, transparent 100%)" }} />
          <div style={{ position: "absolute", right: 0, bottom: 0 }}><Person who={kind as Who} pose={pose || "shock"} /></div>
        </>
      ) : (
        <div style={{ position: "absolute", right: 60, top: 40, width: 560, height: 640, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 700, height: 600, flexShrink: 0, transform: "scale(1.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Visual v={spec.visual} rows={spec.rows} twoAccents={!!spec.figure} />
          </div>
        </div>
      )}
      {spec.score && (
        <div style={{ position: "absolute", right: 20, bottom: 10, width: 260, height: 260 }}>
          <div style={{ width: 1200, height: 760, transform: "scale(0.3)", transformOrigin: "0 0" }}><TrapScore score={spec.score} compact /></div>
        </div>
      )}
    </AbsoluteFill>
  );
};
