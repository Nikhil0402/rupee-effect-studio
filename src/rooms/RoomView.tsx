import React, { useEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useLayout } from "../lib/layout";
import { fontsReady } from "../brand/fonts";
import { buildTimeline } from "../lib/timeline.js";
import type { Manifest, RoomClips, Video } from "../lib/types";
import { buildRuns, planKey } from "./plan.js";
import { makeStage } from "./stage.js";

export type RoomPlan = { run: any; start: number; end: number };

const RES = 0.6; // live rooms in Studio are drawn at 60% size to stay quick; the clips for the video are full size (render-rooms.mjs)

// Draws one scene's 3D room live. Used by `npm run render:rooms` and as the Studio preview.
export const RoomLive: React.FC<{ plan: RoomPlan; res?: number }> = ({ plan, res = RES }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const kind = useLayout();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState<ReturnType<typeof makeStage> | null>(null);
  const w = Math.round(width * res), h = Math.round(height * res);
  useEffect(() => {
    const handle = delayRender("Building the 3D room", { timeoutInMilliseconds: 120000 });
    let st: ReturnType<typeof makeStage> | null = null, gone = false;
    fontsReady()
      .then(() => {
        if (gone || !canvas.current) return;
        st = makeStage(canvas.current, plan.run, { width: w, height: h, kind });
        setStage(st);
      })
      .then(() => continueRender(handle), cancelRender);
    return () => { gone = true; st?.dispose(); continueRender(handle); };
  }, [plan.run, w, h, kind]);
  const drawn = useMemo(() => ({ stage }), [stage]);
  React.useLayoutEffect(() => {
    drawn.stage?.draw(plan.start + frame / fps);
  }, [drawn, frame, fps, plan.start]);
  return <canvas key={`${w}x${h}`} ref={canvas} width={w} height={h} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
};

export type SceneRoom = { plan: RoomPlan; clip: string | null };

/** Room plan and clip for every scene. Always from the full video, so a Short shows exactly the same take. */
export const useRooms = (slug: string, video: Video | undefined, manifest: Manifest | null | undefined, clips: RoomClips | undefined): Record<string, SceneRoom> => {
  const { fps } = useVideoConfig();
  const kind = useLayout();
  return useMemo(() => {
    if (!video) return {};
    const runs = buildRuns(buildTimeline(video, manifest ?? null, fps), fps);
    return Object.fromEntries([...runs].map(([id, plan]) => {
      const c = clips?.[`${id}-${kind}`];
      return [id, { plan, clip: c && c.key === planKey(plan) ? `videos/${slug}/${c.file}` : null }];
    }));
  }, [slug, video, manifest, clips, fps, kind]);
};

// In the edit: the clip made by `npm run render:rooms` if it is up to date, else the live room.
export const RoomView: React.FC<SceneRoom> = ({ plan, clip }) => (
  <AbsoluteFill>{clip ? <OffthreadVideo muted src={staticFile(clip)} /> : <RoomLive plan={plan} />}</AbsoluteFill>
);
