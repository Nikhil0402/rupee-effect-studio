import React from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";
import { LayoutProvider } from "../lib/layout";
import { buildTimeline } from "../lib/timeline.js";
import { loadVideo } from "../lib/load";
import { sizes } from "../brand/tokens";
import { RoomLive } from "../rooms/RoomView";
import { buildRuns } from "../rooms/plan.js";

export const roomSchema = z.object({ slug: z.string(), scene: z.string(), kind: z.enum(["wide", "tall"]).default("wide"), res: z.number().default(0.6) });
type Props = z.infer<typeof roomSchema> & { plan?: any };

export const calculateRoomMetadata = async ({ props }: { props: Props }) => {
  const { video, manifest } = await loadVideo(props.slug);
  const tl = buildTimeline(video, manifest, 30);
  const entry = tl.find((e: any) => e.scene.id === props.scene);
  const plan = buildRuns(tl, 30).get(props.scene);
  return { durationInFrames: entry?.durationInFrames ?? 30, ...(props.kind === "tall" ? sizes.short : sizes.long), props: { ...props, plan } };
};

// One scene's 3D room and nothing else. `npm run render:rooms` turns each into a clip.
export const Room: React.FC<Props> = ({ plan, kind, res }) => (
  <LayoutProvider kind={kind}>
    <AbsoluteFill style={{ background: "#111114" }}>{plan && <RoomLive plan={plan} res={res} />}</AbsoluteFill>
  </LayoutProvider>
);
