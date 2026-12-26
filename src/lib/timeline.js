// Turns scenes.json + audio/manifest.json into frame timings. Shared by Remotion and tools/.

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9']/g, "");

// Estimate reading time when there's no audio yet (preview before Gate 2).
export const estimateSeconds = (vo) => {
  const words = (vo || "").trim().split(/\s+/).filter(Boolean).length;
  return words === 0 ? 0 : words / 2.3; // ~138 wpm, measured on Nikhil's voice clone
};

/**
 * @param {import('./types').Video} video
 * @param {import('./types').Manifest | null} manifest
 * @param {number} fps
 */
export const buildTimeline = (video, manifest, fps) => {
  const byId = new Map((manifest?.scenes ?? []).map((s) => [s.id, s]));
  let cursor = 0;
  return video.scenes.map((scene) => {
    const audio = byId.get(scene.id) ?? null;
    const voSeconds = audio ? audio.duration : estimateSeconds(scene.vo);
    const seconds = Math.max(scene.minDuration ?? 0, voSeconds + (scene.vo ? scene.pauseAfter ?? 0.25 : 0));
    const durationInFrames = Math.max(1, Math.round(seconds * fps));
    const words = (audio?.sentences ?? []).flatMap((s) => s.words);
    const entry = { scene, audio, words, startFrame: cursor, durationInFrames, estimated: !audio && !!scene.vo };
    cursor += durationInFrames;
    return entry;
  });
};

export const totalFrames = (timeline) => timeline.reduce((n, t) => n + t.durationInFrames, 0);

// Resolve a layer's "at"/"until" (seconds or "w:word#n") to a frame within the scene.
export const resolveAt = (at, entry, fps) => {
  if (at === undefined || at === null) return undefined;
  if (typeof at === "number") return Math.round(at * fps);
  const m = /^w:(.+?)(?:#(\d+))?$/.exec(at);
  if (!m) return 0;
  const target = norm(m[1]);
  const nth = Number(m[2] ?? 1);
  let seen = 0;
  for (const w of entry.words) {
    if (norm(w.w) === target && ++seen === nth) return Math.round(w.start * fps);
  }
  // No timings yet: place proportionally by word position in the VO text.
  const tokens = (entry.scene.vo || "").split(/\s+/).map(norm);
  let count = 0;
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === target && ++count === nth) return Math.round((i / Math.max(1, tokens.length)) * entry.durationInFrames);
  }
  return 0;
};

// Scene ids from..to inclusive, in video order.
export const sceneRange = (video, from, to) => {
  const ids = video.scenes.map((s) => s.id);
  const a = ids.indexOf(from);
  const b = ids.indexOf(to);
  if (a < 0 || b < 0 || b < a) throw new Error(`Bad scene range ${from}..${to}`);
  return ids.slice(a, b + 1);
};
