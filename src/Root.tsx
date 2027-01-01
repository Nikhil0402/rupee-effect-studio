import React from "react";
import { Composition } from "remotion";
import { LongVideo, longSchema, calculateLongMetadata } from "./compositions/LongVideo";
import { Short, shortSchema, calculateShortMetadata } from "./compositions/Short";
import { Thumbnail, thumbSchema, calculateThumbMetadata, THUMB_FRAMES } from "./compositions/Thumbnail";
import { Room, roomSchema, calculateRoomMetadata } from "./compositions/Room";
import { ComponentGallery, demos } from "./compositions/Gallery";
import { sizes, fps } from "./brand/tokens";

// Default slug for the Studio; change it in the props panel or pass --props on the CLI.
const SLUG = "01-no-cost-emi";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="LongVideo" component={LongVideo as any} schema={longSchema} defaultProps={{ slug: SLUG, debug: false }} calculateMetadata={calculateLongMetadata as any} fps={fps} {...sizes.long} durationInFrames={300} />
    <Composition id="Short" component={Short as any} schema={shortSchema} defaultProps={{ slug: SLUG, short: "sh1" }} calculateMetadata={calculateShortMetadata as any} fps={fps} {...sizes.short} durationInFrames={300} />
    <Composition id="Thumbnail" component={Thumbnail as any} schema={thumbSchema} defaultProps={{ slug: SLUG, thumb: "t1" }} calculateMetadata={calculateThumbMetadata as any} fps={fps} {...sizes.thumb} durationInFrames={THUMB_FRAMES} />
    <Composition id="Room" component={Room as any} schema={roomSchema} defaultProps={{ slug: "00-test-minimum-due", scene: "s01", kind: "wide" as const, res: 1 }} calculateMetadata={calculateRoomMetadata as any} fps={fps} {...sizes.long} durationInFrames={300} />
    <Composition id="Gallery" component={ComponentGallery} fps={fps} {...sizes.long} durationInFrames={fps * 4 * demos.length} />
  </>
);
