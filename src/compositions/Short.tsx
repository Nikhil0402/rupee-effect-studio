import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { z } from "zod";
import { Background } from "../components/Background";
import { Captions } from "../components/Captions";
import { EndCard } from "../components/EndCard";
import { Headline } from "../components/Headline";
import { LayoutProvider } from "../lib/layout";
import { SceneView } from "../scenes/SceneView";
import { buildTimeline, totalFrames, sceneRange } from "../lib/timeline.js";
import { loadVideo, loadShorts } from "../lib/load";
import type { Video, Manifest, Short as ShortT } from "../lib/types";

export const shortSchema = z.object({ slug: z.string(), short: z.string() });
type Props = z.infer<typeof shortSchema> & { video?: Video; manifest?: Manifest | null; spec?: ShortT };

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
  return { durationInFrames: opener + totalFrames(tl) + END_SECONDS * 30, props: { ...props, video: cut, manifest, spec } };
};

// 9:16 Short cut from the long video's scenes: same audio, vertical layout, burned captions, fixed end card.
export const Short: React.FC<Props> = ({ slug, video, manifest, spec }) => {
  const { fps } = useVideoConfig();
  if (!video || !spec) return null;
  const tl = buildTimeline(video, manifest ?? null, fps);
  const opener = spec.opener ? Math.round((spec.opener.seconds ?? 2.5) * fps) : 0;
  const body = totalFrames(tl);
  return (
    <LayoutProvider kind="tall">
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
            <SceneView entry={entry} slug={slug} />
            <Captions words={entry.words} />
          </Sequence>
        ))}
        <Sequence from={opener + body}>
          <EndCard mode="short" />
        </Sequence>
      </AbsoluteFill>
    </LayoutProvider>
  );
};
