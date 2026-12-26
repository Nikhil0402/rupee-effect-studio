#!/usr/bin/env node
// npm run qa -- <slug>   Mechanical QA. Exit 1 on blocking issues. The qa-reviewer agent adds the judgement.
import fs from "node:fs";
import path from "node:path";
import { VideoSchema, ManifestSchema, ShortsSchema } from "../src/lib/schema.js";
import { buildTimeline, totalFrames, resolveAt, sceneRange } from "../src/lib/timeline.js";
import { buildRuns, cameraAt, faceOnScreen } from "../src/rooms/plan.js";

const slug = process.argv[2];
const dir = path.join("videos", slug ?? "");
if (!slug || !fs.existsSync(dir)) { console.error("usage: npm run qa -- <slug>"); process.exit(1); }
const fps = 30;
const blocking = [], minor = [], info = [];
const read = (f) => (fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), "utf8") : null);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

// 1. schema
let video;
try { video = VideoSchema.parse(JSON.parse(read("scenes.json"))); }
catch (e) { console.error("scenes.json invalid:\n" + (e.issues ? JSON.stringify(e.issues, null, 1) : e.message)); process.exit(1); }
let manifest = null;
if (read("audio/manifest.json")) manifest = ManifestSchema.parse(JSON.parse(read("audio/manifest.json")));
else minor.push("No audio/manifest.json yet: timings are estimated at 138 wpm.");
const tl = buildTimeline(video, manifest, fps);
const total = totalFrames(tl) / fps;

// 1b. 3D rooms: names are valid, the camera stays slow, graphics keep off faces
let rooms = new Map();
try { rooms = buildRuns(tl, fps); } catch (e) { blocking.push(e.message); }
const bare = video.scenes.filter((s) => s.vo && !s.room).map((s) => s.id);
if (bare.length) minor.push(`${bare.length} spoken scene(s) have no 3D room (fine for full-screen cards): ${bare.slice(0, 12).join(", ")}${bare.length > 12 ? "…" : ""}`);
const layoutSrc = fs.readFileSync("src/lib/layout.tsx", "utf8").split("  tall: {")[0];
const SLOTS = Object.fromEntries([...layoutSrc.matchAll(/"?([\w-]+)"?: \{ x: (\d+), y: (\d+), w: (\d+), h: (\d+) \}/g)].map((m) => [m[1], { x: +m[2], y: +m[3], w: +m[4], h: +m[5] }]));
const sizeOf = Object.fromEntries([...fs.readFileSync("src/components/registry.ts", "utf8").matchAll(/^\s+(\w+): \{ C: \w+, w: (\d+), h: (\d+)(, full: true)?/gm)].map((m) => [m[1], { w: +m[2], h: +m[3], full: !!m[4] }]));
const MAX_CAMERA = 1.3; // metres per second
for (const e of tl) {
  const plan = rooms.get(e.scene.id);
  if (!plan) continue;
  let fastest = 0, prev = null;
  for (let t = plan.start; t < plan.end; t += 0.2) {
    const c = cameraAt(plan.run, t).pos;
    if (prev) fastest = Math.max(fastest, Math.hypot(...c.map((v, i) => v - prev[i])) / 0.2);
    prev = c;
  }
  if (fastest > MAX_CAMERA) blocking.push(`${e.scene.id}: camera moves at ${fastest.toFixed(1)} m/s (max ${MAX_CAMERA}); give the move more time or pick closer shots`);
  for (const l of e.scene.layers) {
    const size = sizeOf[l.c], slot = SLOTS[l.slot];
    if (!size || size.full || !slot) continue;
    const k = Math.min(slot.w / size.w, slot.h / size.h), w = size.w * k, h = size.h * k, x = slot.x + (slot.w - w) / 2, y = slot.y + (slot.h - h) / 2;
    const from = (resolveAt(l.at ?? 0, e, fps) ?? 0) / fps + 0.5, to = l.until !== undefined ? (resolveAt(l.until, e, fps) ?? 0) / fps : plan.end - plan.start;
    const hit = new Set();
    for (let t = from; t < to; t += 0.25) for (const who of Object.keys(plan.run.cast)) {
      const f = faceOnScreen(plan.run, who, plan.start + t);
      if (!f) continue;
      const fx = f.x * 1920, fy = f.y * 1080, r = f.r * 1080 * 0.5;
      if (fx + r > x && fx - r < x + w && fy + r > y && fy - r < y + h && fx > 0 && fx < 1920 && fy > 0) hit.add(who);
    }
    for (const who of hit) blocking.push(`${e.scene.id}: ${l.c} in "${l.slot}" covers ${who}'s face. Move it, or frame them on the other side (mid:${who}@left or @right)`);
  }
}

// 1c. a head cut off by the top of the frame, for more than a moment
for (const e of tl) {
  const plan = rooms.get(e.scene.id);
  if (!plan) continue;
  const cut = {};
  for (let t = plan.start; t < plan.end; t += 0.1) for (const who of Object.keys(plan.run.cast)) {
    const f = faceOnScreen(plan.run, who, t);
    if (f && f.x > 0.05 && f.x < 0.95 && f.y > 0 && f.y - f.r < 0) cut[who] = (cut[who] ?? 0) + 0.1;
  }
  for (const [who, sec] of Object.entries(cut)) if (sec > 0.6) blocking.push(`${e.scene.id}: the top of the frame cuts ${who}'s head for ${sec.toFixed(1)}s. Use "two", "wide" or a mid: shot`);
}

// 2. components exist
const reg = fs.readFileSync("src/components/registry.ts", "utf8");
const known = new Set([...reg.matchAll(/^\s+(\w+): \{ C:/gm)].map((m) => m[1]));
for (const s of video.scenes) for (const l of s.layers) if (!known.has(l.c)) blocking.push(`${s.id}: unknown component "${l.c}"`);

// 3. animation coverage and visual-change cadence (Bible: every 30-45 s)
const unanimated = video.scenes.filter((s) => !s.layers.length && !s.room).map((s) => s.id);
if (unanimated.length) (unanimated.length === video.scenes.length ? minor : blocking).push(`${unanimated.length} scene(s) have no room and no layers: ${unanimated.slice(0, 12).join(", ")}${unanimated.length > 12 ? "…" : ""}`);
const changes = [];
for (const e of tl) {
  const base = e.startFrame / fps;
  if (e.scene.camera) changes.push(base);
  if (e.scene.room) for (const k of [{ at: 0 }, ...e.scene.room.camera, ...Object.values(e.scene.room.cast).flat()]) changes.push(base + (resolveAt(k.at ?? 0, e, fps) ?? 0) / fps);
  for (const l of e.scene.layers) changes.push(base + (resolveAt(l.at ?? 0, e, fps) ?? 0) / fps);
  for (const l of e.scene.layers) for (const k of ["steps", "items", "arrows", "chips"]) {
    const arr = l.props?.[k];
    if (Array.isArray(arr)) for (const it of arr) if (typeof it?.at === "number") changes.push(base + (resolveAt(l.at ?? 0, e, fps) ?? 0) / fps + it.at);
  }
}
changes.sort((a, b) => a - b);
if (changes.length && !unanimated.includes(video.scenes[0].id)) {
  const pts = [0, ...changes, total];
  for (let i = 1; i < pts.length; i++) if (pts[i] - pts[i - 1] > 45) blocking.push(`No visual change for ${Math.round(pts[i] - pts[i - 1])}s from ${mmss(pts[i - 1])} (max 45s)`);
}

// 4. accent rule: max two of catch/fix/cost per scene
const tonesIn = (o, acc = new Set()) => {
  if (Array.isArray(o)) o.forEach((x) => tonesIn(x, acc));
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) {
    if ((k === "tone" || k === "border" || k === "stickerTone") && ["catch", "fix", "cost"].includes(v)) acc.add(v);
    else tonesIn(v, acc);
  }
  return acc;
};
const DEFAULT_TONE = { RupeeMeter: "cost", ClauseCard: "catch", Checklist: "fix", Sticker: "fix", Stamp: "fix", ChipRow: "cost", Drip: "cost", Headline: "catch" };
for (const s of video.scenes) {
  const t = tonesIn(s.layers.map((l) => l.props));
  for (const l of s.layers) if (DEFAULT_TONE[l.c] && l.props?.tone === undefined) t.add(DEFAULT_TONE[l.c]);
  if (t.size > 2) minor.push(`${s.id}: ${t.size} accents (${[...t].join(", ")}); Bible allows two per frame. Check they aren't on screen together.`);
}

// 5. loops
const opened = new Map(), paid = new Map();
tl.forEach((e) => { for (const l of e.scene.loops?.open ?? []) opened.set(l, e.startFrame / fps); for (const l of e.scene.loops?.paid ?? []) paid.set(l, e.startFrame / fps); });
for (const [l, t] of opened) {
  if (!paid.has(l)) blocking.push(`Loop ${l} opened at ${mmss(t)} is never paid`);
  else if (paid.get(l) < t) blocking.push(`Loop ${l} is paid (${mmss(paid.get(l))}) before it opens (${mmss(t)})`);
}
for (const l of paid.keys()) if (!opened.has(l)) minor.push(`Loop ${l} is paid but never opened`);
// live-loop coverage between first open and last pay
if (opened.size) {
  const spans = [...opened].filter(([l]) => paid.has(l)).map(([l, a]) => [a, paid.get(l)]).sort((x, y) => x[0] - y[0]);
  let reach = spans[0]?.[0] ?? 0;
  for (const [a, b] of spans) { if (a > reach + 1) minor.push(`No open loop from ${mmss(reach)} to ${mmss(a)}`); reach = Math.max(reach, b); }
}

// 6. duration
if (video.targetSeconds) {
  const d = total / video.targetSeconds - 1;
  (Math.abs(d) > 0.15 ? minor : info).push(`Runtime ${mmss(total)} vs target ${mmss(video.targetSeconds)} (${d >= 0 ? "+" : ""}${Math.round(d * 100)}%)`);
} else info.push(`Runtime ${mmss(total)}`);
// Bible §6: every long video is 8-10 min. Blocking once there is real audio; a warning while timings are estimates.
const [minRun, maxRun] = [8 * 60, 10 * 60];
if (total < minRun || total > maxRun) (manifest ? blocking : minor).push(`Runtime ${mmss(total)} is outside ${mmss(minRun)}–${mmss(maxRun)}`);

// 7. audio freshness
if (manifest) {
  const byId = new Map(manifest.scenes.map((s) => [s.id, s]));
  for (const s of video.scenes) {
    if (!s.vo) continue;
    const a = byId.get(s.id);
    if (!a || !a.file) { blocking.push(`${s.id}: VO has no audio`); continue; }
    const spoken = a.sentences.map((x) => x.text).join(" ").replace(/\s+/g, " ").trim();
    if (spoken && spoken !== s.vo.replace(/\s+/g, " ").trim()) blocking.push(`${s.id}: audio is stale (VO text changed). Run: npm run voice -- synth ${slug} --only ${s.id}`);
  }
}

// 8. on-screen ₹ figures must appear in the script
const script = read("script.md") ?? "";
const scriptNums = new Set([...script.matchAll(/₹\s?([\d,]+(?:\.\d+)?)/g)].map((m) => m[1].replace(/,/g, "")));
const propText = JSON.stringify(video.scenes.map((s) => s.layers));
for (const m of propText.matchAll(/₹\s?([\d,]+(?:\.\d+)?)/g)) {
  const n = m[1].replace(/,/g, "");
  if (!scriptNums.has(n)) blocking.push(`On-screen ₹${m[1]} is not in script.md (check the ₹ maths)`);
}
for (const s of video.scenes) for (const l of s.layers) if (l.c === "RupeeMeter") for (const st of l.props?.steps ?? []) if (!scriptNums.has(String(st.value))) blocking.push(`${s.id}: RupeeMeter value ${st.value} is not a ₹ figure in script.md`);
if (/\[VERIFY/i.test(propText)) blocking.push("A [VERIFY] tag is in on-screen text");

// 9. originality: 5-scene runs of beat+components shared with another video
const sig = (v) => v.scenes.map((s) => `${s.beat}:${s.room ? `${s.room.set}(${(s.room.camera ?? []).map((k) => k.shot ?? "free").join(">")})` : ""}${(s.layers ?? []).map((l) => l.c).sort().join("+")}`);
const mine = sig(video);
for (const other of fs.readdirSync("videos")) {
  if (other === slug) continue;
  const f = path.join("videos", other, "scenes.json");
  if (!fs.existsSync(f)) continue;
  const theirs = sig(JSON.parse(fs.readFileSync(f, "utf8"))).join("|");
  for (let i = 0; i + 5 <= mine.length; i++) {
    const run = mine.slice(i, i + 5);
    if (run.some((x) => x.endsWith(":"))) continue;
    if (theirs.includes(run.join("|"))) { blocking.push(`Scenes ${video.scenes[i].id}–${video.scenes[i + 4].id} repeat a 5-scene sequence from ${other}. Compose them differently.`); break; }
  }
}

// 10. shorts
const shortsRaw = read("shorts.json");
if (shortsRaw) {
  const shorts = ShortsSchema.parse(JSON.parse(shortsRaw));
  if (shorts.shorts.length < 3 || shorts.shorts.length > 5) minor.push(`${shorts.shorts.length} Shorts (Bible: 3–5)`);
  const byId = new Map(tl.map((e) => [e.scene.id, e]));
  for (const sh of shorts.shorts) {
    try {
      const ids = sh.segments.flatMap((g) => sceneRange(video, g.from, g.to));
      const secs = ids.reduce((a, id) => a + byId.get(id).durationInFrames / fps, 0) + (sh.opener ? sh.opener.seconds ?? 2.5 : 0) + 3;
      if (secs < 30 || secs > 63) blocking.push(`Short ${sh.id}: ${Math.round(secs)}s incl. end card (needs 30–60s)`);
      else info.push(`Short ${sh.id} (${sh.type}): ${Math.round(secs)}s`);
      if (sh.title.length > 60) minor.push(`Short ${sh.id}: title over 60 characters`);
    } catch (e) { blocking.push(`Short ${sh.id}: ${e.message}`); }
  }
}

const out = [`# QA checks: ${slug}`, "", `Verdict: ${blocking.length ? `FAIL (${blocking.length} blocking, ${minor.length} minor)` : `PASS (${minor.length} minor)`}`, "",
  "## Blocking", ...(blocking.length ? blocking.map((x) => "- " + x) : ["- none"]), "", "## Minor", ...(minor.length ? minor.map((x) => "- " + x) : ["- none"]), "", "## Info", ...info.map((x) => "- " + x)];
console.log(out.join("\n"));
process.exit(blocking.length ? 1 : 0);
