#!/usr/bin/env node
// Runs Python from .venv if it exists (made by `npm run setup:voice`), else the system python.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const win = process.platform === "win32";
const venv = path.resolve(".venv", win ? "Scripts/python.exe" : "bin/python");
const py = fs.existsSync(venv) ? venv : win ? "python" : "python3";
const r = spawnSync(py, process.argv.slice(2), { stdio: "inherit" });
process.exit(r.status ?? 1);
