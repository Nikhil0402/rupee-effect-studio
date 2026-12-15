// The scenes.json / shorts.json / thumbs.json contract. Plain JS (ESM) so both
// Remotion (TypeScript) and the Node tools in tools/ can import it.
import { z } from "zod";

export const TONES = ["catch", "fix", "cost", "neutral"];
export const SLOTS = ["full", "center", "left", "right", "top", "bottom", "lower-third", "upper-left", "upper-right"];
export const BEATS = [
  "cold-open", "popular-story", "sting", "machine", "fine-print", "mode-change", "counter",
  "who-benefits", "fix", "trap-score", "answer", "why-it-matters", "mistakes", "end",
];

// "at" is seconds from scene start, or "w:<word>" / "w:<word>#2" = the (2nd) spoken word in this scene.
const At = z.union([z.number().min(0), z.string().regex(/^w:.+/)]);

export const LayerSchema = z.object({
  c: z.string(),                       // component name from src/components/registry.ts
  props: z.record(z.string(), z.any()).default({}),
  at: At.default(0),
  until: At.optional(),                // default: end of scene
  slot: z.enum(SLOTS).default("center"),
  tall: z.object({ slot: z.enum(SLOTS).optional(), hide: z.boolean().optional(), props: z.record(z.string(), z.any()).optional() }).optional(),
  id: z.string().optional(),
});

export const CameraSchema = z.object({
  zoomFrom: z.number().default(1),
  zoomTo: z.number().default(1),
  x: z.number().default(0),           // pan target, -1..1 of half-width
  y: z.number().default(0),
}).partial();

export const SceneSchema = z.object({
  id: z.string().regex(/^s\d+[a-z]?$/),
  beat: z.string(),
  vo: z.string().default(""),          // spoken text exactly as in script.md (voice tool normalises it)
  notes: z.array(z.string()).default([]),
  layers: z.array(LayerSchema).default([]),
  camera: CameraSchema.optional(),
  minDuration: z.number().default(0),  // seconds; used for scenes without VO (sting)
  pauseAfter: z.number().default(0.25),// seconds of silence after the VO
  loops: z.object({ open: z.array(z.number()).default([]), paid: z.array(z.number()).default([]) }).partial().optional(),
  rehook: z.boolean().optional(),
  modeChange: z.boolean().optional(),
  scriptTime: z.string().optional(),   // target timestamp from script.md, e.g. "0:30"
});

export const VideoSchema = z.object({
  slug: z.string(),
  title: z.string(),
  format: z.enum(["investigation", "decoder"]),
  targetSeconds: z.number().optional(),
  music: z.object({ src: z.string(), volume: z.number().default(0.08) }).optional(),
  endScreen: z.object({ next: z.string(), line: z.string().optional() }).optional(),
  scenes: z.array(SceneSchema),
});

export const ShortSchema = z.object({
  id: z.string(),
  type: z.enum(["hook", "clause", "maths", "fix", "verdict", "other"]),
  title: z.string(),
  segments: z.array(z.object({ from: z.string(), to: z.string() })).min(1),
  opener: z.object({ text: z.string(), highlight: z.string().optional(), seconds: z.number().default(2.5) }).nullable().optional(),
});
export const ShortsSchema = z.object({ shorts: z.array(ShortSchema) });

export const ThumbSchema = z.object({
  id: z.string(),
  words: z.array(z.string()).min(1).max(4),
  highlight: z.string(),
  figure: z.string().optional(),       // e.g. "−₹796" (red)
  visual: z.string().default("phone"), // see src/compositions/Thumbnail.tsx
  score: z.number().min(1).max(10).optional(), // Trap Score badge (Decoders)
});
export const ThumbsSchema = z.object({ thumbs: z.array(ThumbSchema).min(1) });

// audio/manifest.json, written by tools/voice
export const WordSchema = z.object({ w: z.string(), start: z.number(), end: z.number() });
export const ManifestSchema = z.object({
  provider: z.string(),
  voice: z.string().optional(),
  sampleRate: z.number(),
  scenes: z.array(z.object({
    id: z.string(),
    file: z.string().nullable(),       // relative to the video folder
    duration: z.number(),              // seconds of audio
    sentences: z.array(z.object({ text: z.string(), start: z.number(), end: z.number(), words: z.array(WordSchema) })).default([]),
  })),
});
