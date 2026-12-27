#!/usr/bin/env node
// npm run captions -- <slug> [--chapters]
// Writes videos/<slug>/captions.srt from the voice timings, and prints YouTube chapters from real scene starts.
import fs from "node:fs";
import path from "node:path";
import { VideoSchema, ManifestSchema } from "../src/lib/schema.js";
import { buildTimeline } from "../src/lib/timeline.js";

const slug = process.argv[2];
const dir = path.join("videos", slug ?? "");
if (!slug || !fs.existsSync(dir)) { console.error("usage: npm run captions -- <slug> [--chapters]"); process.exit(1); }
const video = VideoSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, "scenes.json"), "utf8")));
const manifest = ManifestSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, "audio", "manifest.json"), "utf8")));
const fps = 30;
const tl = buildTimeline(video, manifest, fps);

const ts = (s, sep = ",") => {
  const ms = Math.round(s * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}${sep}${String(ms % 1000).padStart(3, "0")}`;
};

// SRT: each sentence is split into even cues of up to ~40 characters, so no cue is one leftover word
const cues = [];
for (const e of tl) {
  const base = e.startFrame / fps;
  for (const s of e.audio?.sentences ?? []) {
    const total = s.words.map((w) => w.w).join(" ").length, pieces = Math.ceil(total / 40), goal = total / pieces;
    let chunk = [], used = 0, cut = 1;
    s.words.forEach((w, i) => {
      chunk.push(w);
      used += w.w.length + 1;
      const next = s.words[i + 1];
      if (next && (cut === pieces || used + next.w.length / 2 < goal)) return;
      cues.push({ a: base + chunk[0].start, b: base + w.end, t: chunk.map((x) => x.w).join(" ") });
      chunk = [];
      used = 0;
      cut++;
    });
  }
}
// hold each cue until the next one when the gap is short, and at least a second when there is room
cues.forEach((c, i) => {
  const next = cues[i + 1]?.a ?? c.b + 1;
  c.b = next - c.b < 0.4 ? next : Math.min(next, Math.max(c.b, c.a + 1));
});
// restore punctuation from the original sentence text is not needed for YouTube; keep words clean
const srt = cues.map((c, i) => `${i + 1}\n${ts(c.a)} --> ${ts(c.b)}\n${c.t}\n`).join("\n");
fs.writeFileSync(path.join(dir, "captions.srt"), srt);
console.log(`captions.srt: ${cues.length} cues`);

if (process.argv.includes("--chapters")) {
  const NAMES = { "cold-open": null, "popular-story": "The popular story", machine: "How it really works", "fine-print": "The fine print", "mode-change": null, counter: null, "who-benefits": "Who benefits", fix: "What to do", "trap-score": "Trap Score", answer: null, "why-it-matters": "Why it matters", mistakes: "Three common mistakes" };
  const out = ["0:00 Intro"];
  let last = "cold-open";
  for (const e of tl) {
    const b = e.scene.beat;
    if (b === last || NAMES[b] === null || b === "sting") continue;
    if (NAMES[b] === undefined) continue;
    const s = Math.round(e.startFrame / fps);
    if (!out.some((l) => l.endsWith(NAMES[b]))) out.push(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} ${NAMES[b]}`);
    last = b;
  }
  console.log("\nChapters (paste into the description):\n" + out.join("\n"));
}
