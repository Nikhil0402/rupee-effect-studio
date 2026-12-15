import React from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { loadThumbs } from "../lib/load";
import { Product } from "../components/Bits";
import { Character } from "../components/Character";
import { TrapScore } from "../components/TrapScore";
import type { Thumb } from "../lib/types";

export const thumbSchema = z.object({ slug: z.string(), thumb: z.string() });
type Props = z.infer<typeof thumbSchema> & { spec?: Thumb };

export const calculateThumbMetadata = async ({ props }: { props: Props }) => {
  const t = await loadThumbs(props.slug);
  const spec = t.thumbs.find((x) => x.id === props.thumb);
  if (!spec) throw new Error(`Thumb ${props.thumb} not in thumbs.json`);
  return { props: { ...props, spec } };
};

// Bible: max two accents. Yellow highlight + red figure already uses both, so the sticker goes neutral.
const Visual: React.FC<{ v: string; twoAccents?: boolean }> = ({ v, twoAccents }) => {
  const [kind, extra] = v.split("-");
  if (kind === "rahul" || kind === "bank" || kind === "shop") return <Character who={kind as any} pose={(extra as any) || "shock"} bob={false} />;
  if (kind === "phone") return <Product kind="phone" sticker={extra === "sticker" ? "No Cost EMI" : undefined} stickerTone={twoAccents ? "neutral" : "fix"} />;
  return <Product kind={(kind as any) || "box"} />;
};

// Rendered as a still of the LAST frame (THUMB_FRAME) so entrance animations have settled.
export const THUMB_FRAMES = 60;

// 1280x720 thumbnail: ≤4 words left, one word on the highlighter, optional red −₹ figure, visual right.
export const Thumbnail: React.FC<Props> = ({ spec }) => {
  if (!spec) return null;
  const n = spec.words.length;
  const size = n <= 2 ? 150 : n === 3 ? 124 : 108;
  return (
    <AbsoluteFill style={{ background: colors.ink }}>
      <div style={{ position: "absolute", left: 60, top: 70, width: 720, display: "flex", flexDirection: "column", gap: 10 }}>
        {spec.words.map((w, i) => (
          <div key={i} style={{ fontFamily: fonts.headline, fontSize: size, lineHeight: 1.02, color: w === spec.highlight ? colors.ink : colors.paper }}>
            <span style={w === spec.highlight ? { background: colors.highlighter, padding: "0 18px", borderRadius: 10 } : undefined}>{w}</span>
          </div>
        ))}
        {spec.figure && <div style={{ marginTop: 14, fontFamily: fonts.headline, fontSize: 120, color: colors.red }}>{spec.figure}</div>}
      </div>
      <div style={{ position: "absolute", right: 30, top: 40, width: 480, height: 640, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 700, height: 600, transform: "scale(1.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Visual v={spec.visual} twoAccents={!!spec.figure} />
        </div>
      </div>
      {spec.score && (
        <div style={{ position: "absolute", right: 20, bottom: 10, width: 260, height: 260 }}>
          <div style={{ width: 1200, height: 760, transform: "scale(0.3)", transformOrigin: "0 0" }}><TrapScore score={spec.score} compact /></div>
        </div>
      )}
    </AbsoluteFill>
  );
};
