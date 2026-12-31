import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { Audio } from "@remotion/media";
import { LayerView } from "../components/LayerView";
import { resolveAt } from "../lib/timeline.js";
import { audioSrc } from "../lib/load";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { RoomView, type SceneRoom } from "../rooms/RoomView";
import { RoomTags } from "../components/RoomTags";

type Entry = ReturnType<typeof import("../lib/timeline.js").buildTimeline>[number];

const Camera: React.FC<{ cam?: { zoomFrom?: number; zoomTo?: number; x?: number; y?: number }; dur: number; children: React.ReactNode }> = ({ cam, dur, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (!cam) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(frame, [0, dur], [0, 1], { extrapolateRight: "clamp" });
  const z = (cam.zoomFrom ?? 1) + ((cam.zoomTo ?? 1) - (cam.zoomFrom ?? 1)) * p;
  const tx = -(cam.x ?? 0) * (width / 2) * (z - 1) * p;
  const ty = -(cam.y ?? 0) * (height / 2) * (z - 1) * p;
  return <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>{children}</AbsoluteFill>;
};

// One scene: its 3D room (if it has one), its layers on cue, and its voice clip.
export const SceneView: React.FC<{ entry: Entry; slug: string; room?: SceneRoom; withAudio?: boolean; debug?: boolean }> = ({ entry, slug, room, withAudio = true, debug }) => {
  const { fps } = useVideoConfig();
  const dur = entry.durationInFrames;
  return (
    <AbsoluteFill>
      {room && <RoomView {...room} />}
      {room && <RoomTags entry={entry} plan={room.plan} />}
      <Camera cam={room ? undefined : entry.scene.camera} dur={dur}>
        {entry.scene.layers.map((layer: any, i: number) => {
          const from = Math.min(dur - 1, resolveAt(layer.at ?? 0, entry, fps) ?? 0);
          const untilF = layer.until !== undefined ? resolveAt(layer.until, entry, fps) : dur;
          const d = Math.max(1, Math.min(dur, untilF ?? dur) - from);
          return <LayerView key={layer.id ?? i} layer={layer} from={from} dur={d} plate={!!room} />;
        })}
      </Camera>
      {withAudio && entry.audio?.file && <Audio src={audioSrc(slug, entry.audio.file)} />}
      {withAudio && (entry.scene.sounds ?? []).map((s: any, i: number) => {
        const from = resolveAt(s.at ?? 0, entry, fps) ?? 0, up = s.rise ? (resolveAt(s.rise.at, entry, fps) ?? 0) - from : Infinity;
        const stop = s.until === undefined ? dur : Math.min(dur, Math.max(from + 2, resolveAt(s.until, entry, fps) ?? dur)), out = s.fadeOut || (stop < dur ? 0.15 : 0);
        const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, stop - from)} layout="none">
            <Audio src={staticFile(s.src)} volume={(f) => {
              const v = up < Infinity ? interpolate(f, [up, up + 2 * fps], [s.volume, s.rise.volume], clamp) : s.volume;
              return v * (s.fadeIn ? interpolate(f, [0, s.fadeIn * fps], [0, 1], clamp) : 1) * (out ? interpolate(f, [stop - from - out * fps, stop - from], [1, 0], clamp) : 1);
            }} />
          </Sequence>
        );
      })}
      {debug && (
        <div style={{ position: "absolute", left: 20, bottom: 16, fontFamily: fonts.mono, fontSize: 22, color: colors.paperDim, background: "rgba(0,0,0,.6)", padding: "4px 10px", borderRadius: 6 }}>
          {entry.scene.id} · {entry.scene.beat}{entry.estimated ? " · no audio (estimated timing)" : ""}
        </div>
      )}
    </AbsoluteFill>
  );
};
