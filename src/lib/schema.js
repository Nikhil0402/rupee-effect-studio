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

// The 3D room behind a scene (see src/rooms/README.md for sets, marks, poses and shots).
const Vec3 = z.tuple([z.number(), z.number(), z.number()]);
export const EXPRESSIONS = ["neutral", "happy", "shock", "worry", "smug", "point"];
export const RoomSchema = z.object({
  set: z.string(),                     // a key of src/rooms/sets/layouts.js
  time: z.string().optional(),         // the set's light, e.g. "night" or "day"
  continue: z.boolean().optional(),    // same take as the previous scene: people and camera carry on from where they were
  speaker: z.union([z.string(), z.array(z.strictObject({ at: At.default(0), who: z.string() }))]).default("nikhil"), // whose mouth moves with the voice; "none" = nobody's
  camera: z.array(z.union([
    z.strictObject({ at: At.default(0), shot: z.string(), tall: z.string().optional() }), // tall = another shot for the 9:16 version
    z.strictObject({ at: At.default(0), pos: Vec3, look: Vec3, tall: z.string().optional() }),
  ])).default([]),
  cast: z.partialRecord(z.enum(["rahul", "nikhil", "shopkeeper", "person1", "person2", "aunty", "aunty2", "aunty3", "aunty4", "lender", "delivery", "agent", "agent2", "agent3", "mummy", "boss", "friend"]), z.array(z.strictObject({
    at: At.default(0),
    mark: z.string().optional(),       // where they are; a new mark = they walk there
    pose: z.string().optional(),
    expr: z.enum(EXPRESSIONS).optional(),
    look: z.union([z.string(), z.tuple([z.number(), z.number()])]).optional(),
    hide: z.boolean().optional(),
    hold: z.string().optional(),       // in the hand on screen right: box, slip, book, bag, notes, calc, cup, pizza, scroll, frame, handbag, handbag-open, suitcase, apr and the rest in README.md; "bag:1.4" = bigger; "" = put away
    holdLeft: z.string().optional(),
    wear: z.string().regex(/^$|^(sunglasses|hat|cap|safa|pads)(\+(sunglasses|hat|cap|safa|pads))*$/).optional(), // "hat+pads" = both
    size: z.number().min(0.5).max(1.6).optional(), // 1.4 = a giant, for imagined people
    shade: z.boolean().optional(),     // only an outline: someone we don't know yet
  })).min(1)).default({}),
  // name tags above people and money moving between them. They follow the camera and are drawn over the clip.
  tags: z.array(z.strictObject({ who: z.string(), text: z.string(), tone: z.enum(TONES).default("neutral"), at: At.default(0), until: At.optional() })).default([]),
  flows: z.array(z.strictObject({ from: z.string(), to: z.string(), text: z.string(), tone: z.enum(TONES).default("catch"), at: At.default(0), until: At.optional() })).default([]),
  // moving parts of the set (a door, a chalk line, the ball), by name: see "Moving parts" in src/rooms/README.md
  props: z.record(z.string(), z.array(z.strictObject({ at: At.default(0), to: z.number(), over: z.number().optional() })).min(1)).default({}),
  // the painted scoreboard: each key is a new page, and tiles whose text changed turn over
  board: z.array(z.strictObject({ at: At.default(0), title: z.string().optional(), rows: z.array(z.tuple([z.string(), z.string()]).or(z.tuple([z.string(), z.string(), z.enum(TONES)]))).max(4) })).default([]),
  mood: z.array(z.strictObject({ at: At.default(0), cold: z.number().min(0).max(1) })).default([]),
});

export const SceneSchema = z.object({
  id: z.string().regex(/^s\d+[a-z]?$/),
  beat: z.string(),
  vo: z.string().default(""),          // spoken text exactly as in script.md (voice tool normalises it)
  notes: z.array(z.string()).default([]),
  layers: z.array(LayerSchema).default([]),
  camera: CameraSchema.optional(),     // 2D zoom/pan for the layers of a scene without a room
  room: RoomSchema.optional(),
  sounds: z.array(z.strictObject({ src: z.string(), at: At.default(0), until: At.optional(), volume: z.number().default(0.3), fadeIn: z.number().default(0), rise: z.object({ at: At, volume: z.number() }).optional(), fadeOut: z.number().default(0) })).default([]), // files in public/; rise = louder from there (after the voice), until = cut short there (0.15 s fade, or fadeOut)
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
  captions: z.boolean().default(true), // word captions in the 16:9 video (Shorts always have them)
  music: z.object({ src: z.string(), volume: z.number().default(0.08) }).optional(),
  // music and room sounds that run on under several scenes (a scene's own `sounds` start and stop with it).
  // from/to: a scene, `at` seconds or "w:word" into it; without `to.at` it runs to the end of that scene.
  beds: z.array(z.strictObject({
    src: z.string(), volume: z.number().default(0.1), fadeIn: z.number().default(1), fadeOut: z.number().default(1),
    from: z.strictObject({ scene: z.string(), at: At.default(0) }), to: z.strictObject({ scene: z.string(), at: At.optional() }),
  })).default([]),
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
  rows: z.array(z.tuple([z.string(), z.string()])).max(4).optional(), // lines of the "bill" visual; the last is ringed in red
  clause: z.boolean().optional(),      // a strip of fine print under the words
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
    env: z.string().optional(),        // voice level at 30 per second, one digit each (0-9), for mouth movement
    sentences: z.array(z.object({ text: z.string(), start: z.number(), end: z.number(), words: z.array(WordSchema) })).default([]),
  })),
});

// rooms/index.json, written by tools/render-rooms.mjs: which room clips exist and what they were rendered from
export const RoomClipsSchema = z.record(z.string(), z.object({ file: z.string(), key: z.string(), code: z.string() })); // "s01-wide" -> clip
