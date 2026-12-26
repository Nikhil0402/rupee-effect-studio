import { staticFile } from "remotion";
import { VideoSchema, ManifestSchema, ShortsSchema, ThumbsSchema, RoomClipsSchema } from "./schema.js";
import type { Video, Manifest, RoomClips, Shorts, Thumbs } from "./types";

// public/videos is a link to ../videos (made by `npm run stage`), so these read videos/<slug>/*.
const getJson = async (path: string, optional = false) => {
  const res = await fetch(staticFile(path));
  if (!res.ok) {
    if (optional) return null;
    throw new Error(`Could not load ${path} (${res.status}). Run: npm run stage`);
  }
  return res.json();
};

export const loadVideo = async (slug: string): Promise<{ video: Video; manifest: Manifest | null }> => {
  const video = VideoSchema.parse(await getJson(`videos/${slug}/scenes.json`)) as Video;
  const raw = await getJson(`videos/${slug}/audio/manifest.json`, true);
  const manifest = raw ? (ManifestSchema.parse(raw) as Manifest) : null;
  return { video, manifest };
};

export const loadRoomClips = async (slug: string): Promise<RoomClips> => RoomClipsSchema.parse((await getJson(`videos/${slug}/rooms/index.json`, true)) ?? {}) as RoomClips;
export const loadShorts = async (slug: string): Promise<Shorts> => ShortsSchema.parse(await getJson(`videos/${slug}/shorts.json`)) as Shorts;
export const loadThumbs = async (slug: string): Promise<Thumbs> => ThumbsSchema.parse(await getJson(`videos/${slug}/thumbs.json`)) as Thumbs;

export const audioSrc = (slug: string, file: string) => staticFile(`videos/${slug}/${file}`);
