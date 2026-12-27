#!/usr/bin/env node
// npm run render:rooms -- <slug> [s01,s02] [--tall] [--force] [--check]
// Renders the 3D room behind each scene to videos/<slug>/rooms/<id>-<wide|tall>.mp4. Only scenes whose picture changed are
// rendered again, and every finished clip is recorded at once, so a stopped run carries on where it left off.
// --tall renders the 9:16 versions of the scenes used in shorts.json. --check only lists what is out of date.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ManifestSchema, RoomClipsSchema, ShortsSchema, VideoSchema } from "../src/lib/schema.js";
import { buildTimeline, sceneRange } from "../src/lib/timeline.js";
import { buildRuns, planKey } from "../src/rooms/plan.js";
import { layouts } from "../src/rooms/sets/layouts.js";

const args = process.argv.slice(2);
const [slug, list] = args.filter((a) => !a.startsWith("--"));
const has = (f) => args.includes(`--${f}`);
const dir = path.join("videos", slug ?? "");
if (!slug || !fs.existsSync(dir)) { console.error("usage: npm run render:rooms -- <slug> [s01,s02] [--tall] [--force] [--check]"); process.exit(1); }
const json = (f) => (fs.existsSync(path.join(dir, f)) ? JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) : null);

const video = VideoSchema.parse(json("scenes.json"));
const manifest = json("audio/manifest.json") ? ManifestSchema.parse(json("audio/manifest.json")) : null;
const runs = buildRuns(buildTimeline(video, manifest, 30), 30);
const kind = has("tall") ? "tall" : "wide";
let ids = [...runs.keys()];
if (kind === "tall") {
  const shorts = json("shorts.json");
  if (!shorts) { console.error("No shorts.json yet, so there is nothing to render in 9:16."); process.exit(1); }
  const used = new Set(ShortsSchema.parse(shorts).shorts.flatMap((s) => s.segments.flatMap((g) => sceneRange(video, g.from, g.to))));
  ids = ids.filter((id) => used.has(id));
}
if (list) ids = ids.filter((id) => list.split(",").includes(id));

// the look of a set depends on its code too: the shared files, its own file and its own marks and shots (not the other sets)
const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : [path.join(d, e.name)]));
const isSet = (f) => path.basename(path.dirname(f)) === "sets";
const shared = files("src/rooms").filter((f) => /\.(js|tsx)$/.test(f) && !isSet(f)).sort();
const codeKey = (id) => {
  const { set } = runs.get(id).run, own = path.join("src/rooms/sets", `${set}.js`), h = crypto.createHash("sha1").update(JSON.stringify(layouts[set]));
  for (const f of fs.existsSync(own) ? [...shared, own] : shared) h.update(fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n"));
  return h.digest("hex").slice(0, 12);
};

const roomDir = path.join(dir, "rooms"), indexFile = path.join(roomDir, "index.json");
const index = RoomClipsSchema.parse(json("rooms/index.json") ?? {});
const stale = ids.filter((id) => {
  const c = index[`${id}-${kind}`];
  return has("force") || !c || c.key !== planKey(runs.get(id)) || c.code !== codeKey(id) || !fs.existsSync(path.join(dir, c.file));
});
const seconds = (id) => runs.get(id).end - runs.get(id).start;
const total = stale.reduce((n, id) => n + seconds(id), 0);
console.log(`${ids.length} scene(s) with a ${kind} room, ${stale.length} to render (${total.toFixed(0)}s of video)${stale.length ? ": " + stale.join(", ") : ""}`);
if (has("check")) process.exit(stale.length ? 1 : 0);
if (!stale.length) process.exit(0);

spawnSync(process.execPath, ["tools/stage.mjs"], { stdio: "inherit" });
fs.mkdirSync(roomDir, { recursive: true });
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const remotion = (a) => spawnSync(npx, ["remotion", ...a], { stdio: "inherit", shell: process.platform === "win32" }).status === 0;
const bundle = path.resolve("out", ".room-bundle");
if (!remotion(["bundle", "src/index.ts", "--out-dir", bundle, "--log=error"])) process.exit(1);
const browser = process.env.REMOTION_BROWSER ? [`--browser-executable=${process.env.REMOTION_BROWSER}`] : [];
const t0 = Date.now();
let done = 0;
for (const id of stale) {
  const name = `${id}-${kind}`, props = path.resolve("out", ".room-props.json"), tmp = path.join(roomDir, `${name}.part.mp4`);
  fs.writeFileSync(props, JSON.stringify({ slug, scene: id, kind }));
  if (!remotion(["render", bundle, "Room", tmp, `--props=${props}`, "--codec=h264", "--crf=15", "--jpeg-quality=95", "--muted", "--log=error", ...browser])) { console.error(`FAILED ${name}. Finished clips are kept.`); process.exit(1); }
  fs.renameSync(tmp, path.join(roomDir, `${name}.mp4`));
  index[name] = { file: `rooms/${name}.mp4`, key: planKey(runs.get(id)), code: codeKey(id) };
  fs.writeFileSync(indexFile, JSON.stringify(index, null, 1));
  done += seconds(id);
  const spent = (Date.now() - t0) / 1000;
  console.log(`  ${name}: done, ${Math.round(spent / 60)} min so far, about ${Math.ceil(((total - done) * spent) / done / 60)} min left`);
}
