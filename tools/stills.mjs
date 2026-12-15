#!/usr/bin/env node
// npm run stills -- <slug> [s07,s12] [--at=0.5]
// Renders one still per scene (default: its midpoint) to out/<slug>/qa/<id>.png at half size, for QA and fix notes.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { VideoSchema, ManifestSchema } from "../src/lib/schema.js";
import { buildTimeline } from "../src/lib/timeline.js";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const only = args.filter((a) => !a.startsWith("--"))[1]?.split(",");
const at = Number((args.find((a) => a.startsWith("--at=")) ?? "--at=0.5").slice(5));
const dir = path.join("videos", slug ?? "");
if (!slug || !fs.existsSync(dir)) { console.error("usage: npm run stills -- <slug> [s01,s02] [--at=0.5]"); process.exit(1); }
spawnSync(process.execPath, ["tools/stage.mjs"], { stdio: "inherit" });
const video = VideoSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, "scenes.json"), "utf8")));
const mf = path.join(dir, "audio", "manifest.json");
const manifest = fs.existsSync(mf) ? ManifestSchema.parse(JSON.parse(fs.readFileSync(mf, "utf8"))) : null;
const tl = buildTimeline(video, manifest, 30);
const out = path.join("out", slug, "qa");
fs.mkdirSync(out, { recursive: true });
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const browser = process.env.REMOTION_BROWSER ? [`--browser-executable=${process.env.REMOTION_BROWSER}`] : [];
for (const e of tl) {
  if (only && !only.includes(e.scene.id)) continue;
  const frame = e.startFrame + Math.floor(e.durationInFrames * at);
  const f = path.join(out, `${e.scene.id}.png`);
  const r = spawnSync(npx, ["remotion", "still", "src/index.ts", "LongVideo", f, `--props=${JSON.stringify({ slug, debug: true })}`, `--frame=${frame}`, "--scale=0.5", "--log=error", ...browser], { stdio: "inherit", shell: process.platform === "win32" });
  console.log(`${r.status === 0 ? "ok" : "FAILED"} ${e.scene.id} frame ${frame} -> ${f}`);
}
