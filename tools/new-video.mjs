#!/usr/bin/env node
// npm run new-video -- 02-why-every-app-lends investigation
import fs from "node:fs";
import path from "node:path";

const [slug, format = "investigation"] = process.argv.slice(2);
if (!slug || !/^\d{2}-[a-z0-9-]+$/.test(slug)) { console.error("usage: npm run new-video -- <nn-slug> [investigation|decoder]"); process.exit(1); }
const dir = path.join("videos", slug);
if (fs.existsSync(dir)) { console.error(`${dir} already exists`); process.exit(1); }
fs.mkdirSync(path.join(dir, "audio"), { recursive: true });
const w = (f, s) => fs.writeFileSync(path.join(dir, f), s);
w("brief.md", `# ${slug}

| | |
|---|---|
| Format | ${format === "decoder" ? "Decoder" : "Investigation"} |
| Pillar | |
| Topic | |
| Hook type | |
| Promise (what Rahul will know) | |
| Loops / reset / close (from the 90-day plan) | |
| End screen target | |
| Publish date | |
`);
w("gates.json", JSON.stringify({ g1: { approved: false }, g2: { approved: false }, g3: { approved: false }, g4: { approved: false } }, null, 2));
w("fix-notes.md", `# Gate 3 fix notes\n\nOne per line: \`s14: meter too fast, hold ₹2,389 for 2s\`. The animator appends \`→ done: ...\`.\n\n`);
console.log(`Created ${dir}/ (brief.md, gates.json, fix-notes.md). Next: fill brief.md, then /make-video ${slug}`);
