#!/usr/bin/env node
// npm run setup:drama3   Sets up the voice clone in a Linux cloud thread: builds audio.cpp and downloads Drama 3 (16 GB).
// Safe to run again: finished steps are skipped and a broken download carries on.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const COMMIT = "f25a3a3639767894bf4eaeb87cb228e95bb501de"; // audio.cpp, 26 Dec 2026
const FILE = "drama-3-backbone-8bit-experts-Q2_K.gguf";
const SIZE = 17053647360, SHA256 = "5cb86588eff6404f4482830cfd3d69713f27115c02530a29f772535262fb7826";
const run = (cmd, args, cwd) => { console.log(`> ${cmd} ${args.join(" ")}`); if (spawnSync(cmd, args, { stdio: "inherit", cwd }).status !== 0) process.exit(1); };

const gb = os.totalmem() / 2 ** 30;
if (process.platform !== "linux" || gb < 15) {
  console.error(`The voice clone needs Linux and about 16 GB of memory; this machine is ${process.platform} with ${gb.toFixed(0)} GB. Ask for the voice in a cloud thread of the project instead.`);
  process.exit(1);
}
fs.mkdirSync("models", { recursive: true });
run("python3", ["-m", "pip", "install", "-q", "-r", "tools/voice/requirements-drama3.txt"]);

const src = path.resolve("models", "audio.cpp");
if (!fs.existsSync(path.join(src, "build/linux-cpu-release/bin/audiocpp_cli"))) {
  if (!fs.existsSync(src)) {
    fs.mkdirSync(src);
    run("git", ["init", "-q"], src);
    run("git", ["remote", "add", "origin", "https://github.com/0xShug0/audio.cpp"], src);
  }
  run("git", ["fetch", "-q", "--depth", "1", "origin", COMMIT], src);
  run("git", ["checkout", "-q", "FETCH_HEAD"], src);
  run("bash", ["scripts/build_linux.sh", "--backend", "cpu", "--model-set", "custom", "--models", "fish_drama3", "--target", "audiocpp_cli"], src);
}

const dest = path.resolve("models", FILE), part = `${dest}.part`;
if (!fs.existsSync(dest)) {
  run("curl", ["-fL", "-C", "-", "--retry", "20", "--retry-all-errors", "-o", part, `https://huggingface.co/Jmica/Drama-3-GGUF/resolve/main/${FILE}`]);
  console.log("checking the download ...");
  const h = crypto.createHash("sha256");
  for await (const chunk of fs.createReadStream(part, { highWaterMark: 1 << 24 })) h.update(chunk);
  if (fs.statSync(part).size !== SIZE || h.digest("hex") !== SHA256) {
    fs.rmSync(part);
    console.error("The model on Hugging Face is not the version this voice was approved with. Tell Nikhil before using a new one.");
    process.exit(1);
  }
  fs.renameSync(part, dest);
}
console.log("\nVoice clone ready (Built with Fish Audio). Next: npm run voice -- check <slug>");
