#!/usr/bin/env node
// npm run gate -- <slug> <1-4>   Checks a gate's preconditions before the gate is shown to Nikhil.
// It never approves a gate: only Nikhil's reply does, recorded in gates.json by /make-video.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [slug, nStr] = process.argv.slice(2);
const n = Number(nStr);
const dir = path.join("videos", slug ?? "");
if (!slug || !fs.existsSync(dir) || ![1, 2, 3, 4].includes(n)) { console.error("usage: npm run gate -- <slug> <1|2|3|4>"); process.exit(1); }
const read = (f) => (fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), "utf8") : null);
const fails = [], notes = [];
const gates = JSON.parse(read("gates.json") ?? "{}");
for (let k = 1; k < n; k++) if (!gates[`g${k}`]?.approved) fails.push(`Gate ${k} is not approved yet`);

if (n === 1) {
  const script = read("script.md");
  const claims = read("claims.md");
  if (!script) fails.push("script.md missing");
  if (!claims) fails.push("claims.md missing: run the fact-checker");
  if (script) {
    const body = script.split(/^## \[VERIFY\]/m)[0];
    const tags = body.match(/\[VERIFY[^\]]*\]/g) ?? [];
    if (tags.length) fails.push(`${tags.length} [VERIFY] tag(s) in the script: ${tags.slice(0, 3).join(" ")}`);
    const list = script.split(/^## \[VERIFY\][^\n]*\n/m)[1]?.split(/^## /m)[0] ?? "";
    const open = list.split("\n").filter((l) => /^\s*(\d+\.|-)\s/.test(l) && !/^\s*(\d+\.|-)\s*(\[x\]|✓|~~|RESOLVED)/i.test(l));
    if (open.length) fails.push(`${open.length} item(s) in the [VERIFY] list not marked resolved (start each with ✓ once checked)`);
  }
  if (claims) {
    if (/Verdict:\s*FAIL/i.test(claims)) fails.push("claims.md verdict is FAIL");
    const bad = claims.split("\n").filter((l) => /\|\s*(FAIL|VERIFY)\s*\|/.test(l));
    if (bad.length) fails.push(`${bad.length} claim(s) still FAIL or VERIFY in claims.md`);
  }
} else if (n === 2) {
  if (!read("audio/manifest.json")) fails.push("No voice yet: npm run voice -- synth <slug> (or import)");
  for (const s of JSON.parse(read("audio/manifest.json") ?? '{"scenes":[]}').scenes) if (s.faults) fails.push(`${s.id} sound: ${s.faults.join("; ")}`);
  const r = spawnSync(process.execPath, ["tools/qa-check.mjs", slug], { encoding: "utf8" });
  const audio = (r.stdout ?? "").split("\n").filter((l) => /audio|VO has no/.test(l) && l.startsWith("- "));
  fails.push(...audio.map((l) => l.slice(2)));
  if (fs.existsSync(path.join(dir, "audio", "voice.wav"))) notes.push(`Listen: videos/${slug}/audio/voice.wav at 1.25x`);
} else if (n === 3) {
  const r = spawnSync(process.execPath, ["tools/qa-check.mjs", slug], { encoding: "utf8" });
  if (r.status !== 0) fails.push("npm run qa has blocking issues:\n" + (r.stdout ?? "").split("## Minor")[0]);
  const qa = read("qa.md");
  if (!qa) fails.push("qa.md missing: run the qa-reviewer");
  else if (!/Verdict:\s*PASS/i.test(qa)) fails.push("qa.md verdict is not PASS");
  notes.push("Preview: npm run studio (LongVideo) or npm run render:preview -- " + slug);
} else if (n === 4) {
  const out = path.join("out", slug);
  for (const f of ["long.mp4"]) if (!fs.existsSync(path.join(out, f))) fails.push(`out/${slug}/${f} not rendered`);
  if (!fs.existsSync(path.join(out, "shorts")) || !fs.readdirSync(path.join(out, "shorts")).some((f) => f.endsWith(".mp4"))) fails.push("Shorts not rendered");
  if (!fs.existsSync(path.join(out, "thumbs"))) fails.push("Thumbnails not rendered");
  for (const f of ["upload-kit.md", "captions.srt"]) if (!read(f)) fails.push(`${f} missing`);
  const kit = read("upload-kit.md") ?? "";
  if (kit && !/not financial advice/i.test(kit)) fails.push("upload-kit.md has no disclaimer");
  if (kit && !/Built with Fish Audio/i.test(kit)) fails.push('upload-kit.md has no "Built with Fish Audio" credit');
}

console.log(fails.length ? `Gate ${n}: NOT READY\n` + fails.map((f) => "- " + f).join("\n") : `Gate ${n}: ready for Nikhil's review`);
if (notes.length) console.log(notes.join("\n"));
process.exit(fails.length ? 1 : 0);
