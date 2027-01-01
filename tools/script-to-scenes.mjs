#!/usr/bin/env node
// script.md -> scenes.json skeleton. One scene per VO paragraph; [VISUAL]/[ON-SCREEN]/Retention notes
// are attached to the scene whose estimated time window contains their timestamp.
// Re-running keeps existing layers/camera for scenes whose id still exists.
import fs from "node:fs";
import path from "node:path";
import { VideoSchema } from "../src/lib/schema.js";

const slug = process.argv[2];
if (!slug) { console.error("usage: npm run scenes:skeleton -- <slug>"); process.exit(1); }
const dir = path.join("videos", slug);
const md = fs.readFileSync(path.join(dir, "script.md"), "utf8");

const toSec = (t) => { const [m, s] = t.split(":").map(Number); return m * 60 + s; };
const BEAT_MAP = [
  [/cold open/i, "cold-open"], [/popular story/i, "popular-story"], [/sting/i, "sting"], [/machine/i, "machine"],
  [/mode change|pause and check/i, "mode-change"], [/counter/i, "counter"], [/clause|fine print/i, "fine-print"],
  [/who benefits/i, "who-benefits"], [/the fix/i, "fix"], [/trap score/i, "trap-score"], [/answer first/i, "answer"],
  [/why it matters/i, "why-it-matters"], [/mistake/i, "mistakes"],
];
const beatOf = (name) => (BEAT_MAP.find(([re]) => re.test(name)) ?? [null, "other"])[1];

const title = (md.match(/^#\s+(?:Video \d+:\s*)?(.+)$/m) ?? [, slug])[1].trim();
const format = /\|\s*Format\s*\|\s*Decoder/i.test(md) ? "decoder" : "investigation";
const body = md.split(/^## Script\s*$/m)[1]?.split(/^## (?!#)/m)[0] ?? md;

// 1. blocks: a heading (### or **Label · m:ss–m:ss · Title**) and its content
const lines = body.split("\n");
const blocks = [];
let cur = null;
const headRe = /^###\s+(\d+:\d{2})[–-](\d+:\d{2})\s*·\s*(.+?)(?:\s*\(\d[\d,]* words\))?\s*$/;
const subRe = /^\*\*(?:(.+?)\s*·\s*)?(\d+:\d{2})[–-](\d+:\d{2})\s*·\s*(.+?)\*\*\s*$/;
for (const line of lines) {
  let m;
  if ((m = headRe.exec(line))) {
    cur = { name: m[3].trim(), start: toSec(m[1]), end: toSec(m[2]), lines: [] };
    blocks.push(cur);
  } else if ((m = subRe.exec(line))) {
    cur = { name: `${m[1] ? m[1] + " · " : ""}${m[4]}`.trim(), start: toSec(m[2]), end: toSec(m[3]), lines: [], parent: cur?.parent ?? cur?.name };
    blocks.push(cur);
  } else if (cur) cur.lines.push(line);
}

// 2. per block: VO paragraphs and notes
const scenes = [];
let n = 0;
const sid = () => `s${String(++n).padStart(2, "0")}`;
for (const b of blocks) {
  const text = b.lines.join("\n");
  const voPart = text.split(/\*\*VO:\*\*/)[1];
  const paras = voPart ? voPart.split(/\n\s*-\s*\[|\n\s*-\s*Retention:/)[0].split(/\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("- ")) : [];
  const notes = [...text.matchAll(/^\s*-\s*(\[(?:VISUAL|ON-SCREEN):[\s\S]*?\])\s*$/gm)].map((m) => m[1]);
  const retention = [...text.matchAll(/^\s*-\s*Retention:\s*(.+)$/gm)].map((m) => m[1]);
  const beat = beatOf(b.parent && !/clause|counter|mode change/i.test(b.name) ? b.parent : b.name);
  if (!paras.length) {
    if (beat === "sting" || notes.length) {
      scenes.push({ id: sid(), beat, vo: "", notes: [...notes, ...retention.map((r) => "Retention: " + r)], layers: beat === "sting" ? [{ c: "Sting", slot: "full", at: 0 }] : [], minDuration: beat === "sting" ? 3 : 2, scriptTime: fmt(b.start) });
    }
    continue;
  }
  // time window per paragraph by word share
  const words = paras.map((p) => p.split(/\s+/).length);
  const total = words.reduce((a, c) => a + c, 0);
  let t = b.start;
  const made = paras.map((p, i) => {
    const dur = ((b.end - b.start) * words[i]) / total;
    const sc = { id: sid(), beat, vo: p, notes: [], layers: [], scriptTime: fmt(t), _from: t, _to: t + dur };
    t += dur;
    return sc;
  });
  // split each note into timestamped items and attach by time
  for (const note of notes) {
    const kind = note.startsWith("[VISUAL") ? "VISUAL" : "ON-SCREEN";
    const inner = note.replace(/^\[(VISUAL|ON-SCREEN):\s*/, "").replace(/\]$/, "");
    const items = inner.split(/(?:(?<=^)|(?<=[.;]\s))(?=\d+:\d{2}\s)/).map((s) => s.trim().replace(/\.$/, "")).filter(Boolean);
    for (const it of items) {
      const tm = /^(\d+:\d{2})\s/.exec(it);
      const at = tm ? toSec(tm[1]) : null;
      const target = at === null ? made[0] : made.find((s) => at >= s._from - 0.5 && at < s._to) ?? made[made.length - 1];
      target.notes.push(`[${kind}: ${it}]`);
    }
  }
  for (const r of retention) {
    for (const m of r.matchAll(/\[LOOP (\d+) (OPEN|PAID)(?:[^\]]*?(\d+:\d{2}))?[^\]]*\]/g)) {
      const at = m[3] ? toSec(m[3]) : null;
      const target = at === null ? (m[2] === "OPEN" ? made[made.length - 1] : made[made.length - 1]) : made.find((s) => at >= s._from - 0.5 && at < s._to) ?? made[made.length - 1];
      target.loops ??= { open: [], paid: [] };
      target.loops[m[2] === "OPEN" ? "open" : "paid"].push(Number(m[1]));
    }
    if (/rehook/i.test(r)) made[made.length - 1].rehook = true;
    if (/mode change/i.test(r)) made[0].modeChange = true;
    made[0].notes.push("Retention: " + r);
  }
  for (const s of made) { delete s._from; delete s._to; if (/rupees\b|₹/.test(s.vo)) s.pauseAfter = 0.5; scenes.push(s); }
}
function fmt(x) { const s = Math.round(x); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }

// 3. merge with existing scenes.json (keep the animator's work)
const out = path.join(dir, "scenes.json");
let prev = null;
if (fs.existsSync(out)) prev = JSON.parse(fs.readFileSync(out, "utf8"));
const prevById = new Map((prev?.scenes ?? []).map((s) => [s.id, s]));
let kept = 0, changedVo = [];
for (const s of scenes) {
  const p = prevById.get(s.id);
  if (!p) continue;
  if (p.layers?.length) { s.layers = p.layers; kept++; }
  if (p.camera) s.camera = p.camera;
  if (p.vo && p.vo !== s.vo) changedVo.push(s.id);
}
const video = VideoSchema.parse({
  slug, title, format,
  targetSeconds: blocks.length ? Math.max(...blocks.map((b) => b.end)) : undefined,
  ...(prev?.music ? { music: prev.music } : {}),
  ...(prev?.beds ? { beds: prev.beds } : {}),
  ...(prev?.endScreen ? { endScreen: prev.endScreen } : {}),
  scenes,
});
fs.writeFileSync(out, JSON.stringify(video, null, 1));
const words = scenes.reduce((a, s) => a + (s.vo ? s.vo.split(/\s+/).length : 0), 0);
console.log(`${scenes.length} scenes, ${words} VO words (~${(words / 138).toFixed(1)} min at 138 wpm; target 8 to 10) -> ${out}`);
if (prev) console.log(`Kept layers for ${kept} scene(s).${changedVo.length ? ` VO changed in: ${changedVo.join(", ")} (re-run voice synth; check their layers)` : ""}`);
const loopsOpen = new Set(scenes.flatMap((s) => s.loops?.open ?? []));
const loopsPaid = new Set(scenes.flatMap((s) => s.loops?.paid ?? []));
const unpaid = [...loopsOpen].filter((l) => !loopsPaid.has(l));
if (unpaid.length) console.log(`⚠ Loops opened but never paid: ${unpaid.join(", ")}`);
