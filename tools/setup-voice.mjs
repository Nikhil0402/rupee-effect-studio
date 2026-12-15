#!/usr/bin/env node
// One-time voice setup: Python venv with kokoro-onnx, and the Kokoro model files (~350 MB) into models/.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const win = process.platform === "win32";
const run = (cmd, args) => {
  console.log(`> ${cmd} ${args.join(" ")}`);
  const r = spawnSync(cmd, args, { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

if (!fs.existsSync(".venv")) run(win ? "python" : "python3", ["-m", "venv", ".venv"]);
const py = path.resolve(".venv", win ? "Scripts/python.exe" : "bin/python");
run(py, ["-m", "pip", "install", "-q", "-r", "tools/voice/requirements.txt"]);

const base = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/";
fs.mkdirSync("models", { recursive: true });
for (const f of ["kokoro-v1.0.onnx", "voices-v1.0.bin"]) {
  const dest = path.join("models", f);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 1e6) { console.log(`ok ${dest}`); continue; }
  console.log(`downloading ${f} ...`);
  const res = await fetch(base + f);
  if (!res.ok) { console.error(`download failed: ${res.status} ${base + f}`); process.exit(1); }
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  console.log(`ok ${dest} (${(fs.statSync(dest).size / 1e6).toFixed(0)} MB)`);
}
console.log('\nVoice ready. Try: npm run voice -- say "Your CIBIL score and six EMIs, paid by UPI."');
