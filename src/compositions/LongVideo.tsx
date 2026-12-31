import React from "react";
import { AbsoluteFill, Sequence, interpolate, useVideoConfig, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { z } from "zod";
import { Background } from "../components/Background";
import { LayoutProvider } from "../lib/layout";
import { SceneView } from "../scenes/SceneView";
import { buildTimeline, resolveAt, totalFrames } from "../lib/timeline.js";
import { loadRoomClips, loadVideo } from "../lib/load";
import { useRooms } from "../rooms/RoomView";
import { CaptionBar } from "../components/CaptionBar";
import type { Video, Manifest, RoomClips } from "../lib/types";

export const longSchema = z.object({
  slug: z.string(),
  debug: z.boolean().default(false),
  fromScene: z.string().optional(),   // preview a range: start at this scene id
  toScene: z.string().optional(),
});
type Props = z.infer<typeof longSchema> & { video?: Video; manifest?: Manifest | null; full?: Video; clips?: RoomClips };

const sliceVideo = (video: Video, from?: string, to?: string): Video => {
  if (!from && !to) return video;
  const ids = video.scenes.map((s) => s.id);
  const a = from ? Math.max(0, ids.indexOf(from)) : 0;
  const b = to ? ids.indexOf(to) : ids.length - 1;
  return { ...video, scenes: video.scenes.slice(a, (b < 0 ? ids.length - 1 : b) + 1) };
};

export const calculateLongMetadata = async ({ props }: { props: Props }) => {
  const { video, manifest } = await loadVideo(props.slug);
  const sliced = sliceVideo(video, props.fromScene, props.toScene);
  const tl = buildTimeline(sliced, manifest, 30);
  return { durationInFrames: Math.max(30, totalFrames(tl)), props: { ...props, video: sliced, full: video, manifest, clips: await loadRoomClips(props.slug) } };
};

export const LongVideo: React.FC<Props> = (props) => (
  <LayoutProvider kind="wide"><Edit {...props} /></LayoutProvider>
);

const Edit: React.FC<Props> = ({ slug, video, full, manifest, clips, debug }) => {
  const { fps } = useVideoConfig();
  const rooms = useRooms(slug, full ?? video, manifest, clips);
  if (!video) return null;
  const tl = buildTimeline(video, manifest ?? null, fps);
  const total = totalFrames(tl);
  return (
    <AbsoluteFill>
      <Background />
      {tl.map((entry: any) => (
        <Sequence key={entry.scene.id} from={entry.startFrame} durationInFrames={entry.durationInFrames} name={`${entry.scene.id} ${entry.scene.beat}`}>
          <SceneView entry={entry} slug={slug} room={rooms[entry.scene.id]} debug={debug} />
          {video.captions && <CaptionBar sentences={entry.audio?.sentences ?? []} />}
        </Sequence>
      ))}
      {(video.beds ?? []).map((b: any, i: number) => {
        const a = tl.find((e: any) => e.scene.id === b.from.scene), z = tl.find((e: any) => e.scene.id === b.to.scene);
        if (!a || !z) return null; // outside the previewed range
        const from = a.startFrame + (resolveAt(b.from.at, a, fps) ?? 0), end = z.startFrame + (resolveAt(b.to.at, z, fps) ?? z.durationInFrames), n = Math.max(2, end - from);
        const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
        return (
          <Sequence key={`bed${i}`} from={from} durationInFrames={n} layout="none">
            <Audio src={staticFile(b.src)} loop loopVolumeCurveBehavior="extend" volume={(f) => b.volume * interpolate(f, [0, Math.max(1, b.fadeIn * fps)], [0, 1], clamp) * interpolate(f, [n - Math.max(1, b.fadeOut * fps), n], [1, 0], clamp)} />
          </Sequence>
        );
      })}
      {video.music && (
        <Audio src={staticFile(video.music.src)} loop volume={video.music.volume ?? 0.08} durationInFrames={total} />
      )}
    </AbsoluteFill>
  );
};
