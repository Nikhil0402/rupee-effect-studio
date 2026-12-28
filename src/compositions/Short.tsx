import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { z } from "zod";
import { Background } from "../components/Background";
import { Captions } from "../components/Captions";
import { EndCard } from "../components/EndCard";
import { Headline } from "../components/Headline";
import { LayoutProvider } from "../lib/layout";
import { SceneView } from "../scenes/SceneView";
import { buildTimeline, totalFrames, sceneRange } from "../lib/timeline.js";
import { loadRoomClips, loadVideo, loadShorts } from "../lib/load";
import { useRooms } from "../rooms/RoomView";
import type { Video, Manifest, RoomClips, Short as ShortT } from "../lib/types";

export const shortSchema = z.object({ slug: z.string(), short: z.string() });
type Props = z.infer<typeof shortSchema> & { video?: Video; manifest?: Manifest | null; spec?: ShortT; full?: Video; clips?: RoomClips };

const END_SECONDS = 3;

const pickScenes = (video: Video, spec: ShortT): Video => {
  const ids = spec.segments.flatMap((s) => sceneRange(video, s.from, s.to));
  const byId = new Map(video.scenes.map((s) => [s.id, s]));
  return { ...video, scenes: ids.map((id) => byId.get(id)!).filter(Boolean) };
};

export const calculateShortMetadata = async ({ props }: { props: Props }) => {
  const { video, manifest } = await loadVideo(props.slug);
  const shorts = await loadShorts(props.slug);
  const spec = shorts.shorts.find((s) => s.id === props.short);
  if (!spec) throw new Error(`Short ${props.short} not in shorts.json`);
  const cut = pickScenes(video, spec);
  const tl = buildTimeline(cut, manifest, 30);
  const opener = spec.opener ? Math.round((spec.opener.seconds ?? 2.5) * 30) : 0;
  return { durationInFrames: opener + totalFrames(tl) + END_SECONDS * 30, props: { ...props, video: cut, full: video, manifest, spec, clips: await loadRoomClips(props.slug) } };
};

// 9:16 Short cut from the long video's scenes: same audio, vertical layout, burned captions, fixed end card.
export const Short: React.FC<Props> = (props) => (
  <LayoutProvider kind="tall"><Edit {...props} /></LayoutProvider>
);

const Edit: React.FC<Props> = ({ slug, video, full, manifest, spec, clips }) => {
  const { fps } = useVideoConfig();
  const rooms = useRooms(slug, full ?? video, manifest, clips);
  if (!video || !spec) return null;
  const tl = buildTimeline(video, manifest ?? null, fps);
  const opener = spec.opener ? Math.round((spec.opener.seconds ?? 2.5) * fps) : 0;
  const body = totalFrames(tl);
  return (
    <AbsoluteFill>
      <Background />
      {spec.opener && (
        <Sequence durationInFrames={opener}>
          <AbsoluteFill style={{ padding: 70, justifyContent: "center" }}>
            <Headline text={spec.opener.text} highlight={spec.opener.highlight} size={110} />
          </AbsoluteFill>
        </Sequence>
      )}
      {tl.map((entry: any) => (
        <Sequence key={entry.scene.id} from={opener + entry.startFrame} durationInFrames={entry.durationInFrames}>
          <SceneView entry={entry} slug={slug} room={rooms[entry.scene.id]} />
          <Captions words={entry.words} />
        </Sequence>
      ))}
      <Sequence from={opener + body}>
        <EndCard mode="short" />
        {/* the channel's end theme, so a Short never ends in silence */}
        <Audio src={staticFile("sounds/end-theme.mp3")} volume={(f) => interpolate(f, [0, 8, (END_SECONDS - 0.6) * fps, END_SECONDS * fps], [0, 0.5, 0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      </Sequence>
    </AbsoluteFill>
  );
};
