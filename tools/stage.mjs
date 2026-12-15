#!/usr/bin/env node
// Links public/videos -> ../videos so Remotion can read scenes.json and audio via staticFile().
// Directory junction on Windows (no admin needed), symlink elsewhere. Safe to run repeatedly.
import fs from "node:fs";
import path from "node:path";

const link = path.resolve("public", "videos");
const target = path.resolve("videos");
fs.mkdirSync(path.dirname(link), { recursive: true });
try {
  const st = fs.lstatSync(link);
  if (st.isSymbolicLink() || st.isDirectory()) {
    const real = fs.realpathSync(link);
    if (real === fs.realpathSync(target)) process.exit(0);
    fs.rmSync(link, { recursive: false, force: true });
  }
} catch {}
fs.symlinkSync(target, link, process.platform === "win32" ? "junction" : "dir");
console.log(`linked public/videos -> videos`);
