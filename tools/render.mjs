#!/usr/bin/env node
// npm run render:long|preview|shorts|thumbs -- <slug> [extra remotion flags, e.g. --concurrency=3]
// Output: out/<slug>/long.mp4, preview.mp4, shorts/<id>.mp4, thumbs/<id>.png
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [mode, slug, ...extra] = process.argv.slice(2);
if (!slug || !fs.existsSync(path.join("videos", slug))) { console.error("usage: npm run render:<long|preview|shorts|thumbs> -- <slug>"); process.exit(1); }
spawnSync(process.execPath, ["tools/stage.mjs"], { stdio: "inherit" });
const outDir = path.join("out", slug);
fs.mkdirSync(outDir, { recursive: true });
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const browser = process.env.REMOTION_BROWSER ? [`--browser-executable=${process.env.REMOTION_BROWSER}`] : [];
const run = (args) => {
  console.log(`> remotion ${args.join(" ")}`);
  const r = spawnSync(npx, ["remotion", ...args, ...browser, ...extra], { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
const hasFfmpeg = spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0;
// YouTube normalises to about -14 LUFS; master there so nothing gets turned down or pumped.
const loudnorm = (file) => {
  if (!hasFfmpeg) { console.log("(ffmpeg not found: skipped loudness pass)"); return; }
  const tmp = file.replace(/\.mp4$/, ".tmp.mp4");
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", tmp], { stdio: "inherit" });
  if (r.status === 0) fs.renameSync(tmp, file);
  console.log(`loudness normalised: ${file}`);
};
// The 3D rooms are rendered to clips first; only scenes that changed take time.
const rooms = (...flags) => {
  const r = spawnSync(process.execPath, ["tools/render-rooms.mjs", slug, ...flags], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
const props = (o) => `--props=${JSON.stringify(o)}`;

if (mode === "long") {
  const f = path.join(outDir, "long.mp4");
  rooms();
  run(["render", "src/index.ts", "LongVideo", f, props({ slug }), "--codec=h264", "--crf=17", "--jpeg-quality=95"]);
  loudnorm(f);
} else if (mode === "preview") {
  const f = path.join(outDir, "preview.mp4");
  rooms();
  run(["render", "src/index.ts", "LongVideo", f, props({ slug, debug: true }), "--scale=0.5", "--crf=28"]);
} else if (mode === "shorts") {
  const { shorts } = JSON.parse(fs.readFileSync(path.join("videos", slug, "shorts.json"), "utf8"));
  fs.mkdirSync(path.join(outDir, "shorts"), { recursive: true });
  rooms("--tall");
  for (const s of shorts) {
    const f = path.join(outDir, "shorts", `${s.id}.mp4`);
    run(["render", "src/index.ts", "Short", f, props({ slug, short: s.id }), "--codec=h264", "--crf=18", "--jpeg-quality=95"]);
    loudnorm(f);
  }
} else if (mode === "thumbs") {
  const { thumbs } = JSON.parse(fs.readFileSync(path.join("videos", slug, "thumbs.json"), "utf8"));
  fs.mkdirSync(path.join(outDir, "thumbs"), { recursive: true });
  for (const t of thumbs) run(["still", "src/index.ts", "Thumbnail", path.join(outDir, "thumbs", `${t.id}.png`), props({ slug, thumb: t.id }), "--frame=59"]);
} else {
  console.error(`unknown mode ${mode}`);
  process.exit(1);
}
