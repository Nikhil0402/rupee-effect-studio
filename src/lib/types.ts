import type { z } from "zod";
import type {
  LayerSchema, SceneSchema, VideoSchema, ShortSchema, ShortsSchema, ThumbSchema, ThumbsSchema, ManifestSchema, RoomClipsSchema,
} from "./schema.js";

export type Layer = z.infer<typeof LayerSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type Video = z.infer<typeof VideoSchema>;
export type Short = z.infer<typeof ShortSchema>;
export type Shorts = z.infer<typeof ShortsSchema>;
export type Thumb = z.infer<typeof ThumbSchema>;
export type Thumbs = z.infer<typeof ThumbsSchema>;
export type Manifest = z.infer<typeof ManifestSchema>;
export type RoomClips = z.infer<typeof RoomClipsSchema>;
export type ManifestScene = Manifest["scenes"][number];
