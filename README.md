# Rupee Effect Studio

The production pipeline for **The Rupee Effect**: Claude Code agents research, script, fact-check, voice, animate, QA, cut Shorts and package each video. You approve at four gates and upload by hand. Nothing here uploads or posts.

```
topic ─► researcher ─► scriptwriter ─► fact-checker ─► [GATE 1 script+facts]
      ─► scene-planner ─► voice-producer ─► [GATE 2 voice]
      ─► animator ─► qa-reviewer ─► [GATE 3 preview]
      ─► shorts-cutter ─► render ─► packager ─► [GATE 4 final watch + manual upload]
```

## Setup on the laptop (once)

Needs Node 20+, Python 3.10+, ffmpeg (for the loudness pass), Git. No GPU needed.

```bash
git clone https://github.com/Nikhil0402/rupee-effect-studio
cd rupee-effect-studio
npm run setup          # npm install + Python venv + Kokoro model (~350 MB) + public/videos link
npm run studio         # opens Remotion Studio; check the "Gallery" composition
```
Remotion downloads its own headless Chrome on the first render. On Windows, run commands from PowerShell or Git Bash; `npm run stage` makes a directory junction (no admin needed).

Then in Claude Code, from the repo folder:
```
/make-video 01-no-cost-emi
```

## What's where

| Path | What |
|---|---|
| `CLAUDE.md` | Rules every agent reads: facts policy, brand, pipeline, commands |
| `bible/` | Channel Bible and retention template (agents can't edit) |
| `docs/90-day-plan.md` | All 33 concepts in Hinglish with cold opens, loops, resets, ladders, close lines |
| `docs/plans/` | The published plan pages (90-day, pipeline, retention, monetization) |
| `.claude/agents/` | The nine subagents |
| `.claude/skills/make-video/` | The orchestrator with the four gates |
| `.claude/skills/rupee-effect-*` | Your script, thumbnail and publish-copy skills |
| `.claude/skills/remotion-*` | Remotion's official agent skills (`npx remotion skills update` to refresh) |
| `src/brand/` | Colours, tones, fonts from the Bible |
| `src/rooms/` | The 3D rooms, Nikhil and Rahul, the camera ([how to use them](src/rooms/README.md)) |
| `src/components/` | Graphics over the rooms: ₹ meter, clause card, phone, Trap Score, … ([catalogue](src/components/README.md)) |
| `src/compositions/` | `LongVideo` 1920×1080, `Short` 1080×1920, `Thumbnail` 1280×720, `Room` (one 3D room), `Gallery` |
| `src/lib/schema.js` | The `scenes.json` / `shorts.json` / `thumbs.json` contract |
| `tools/voice/` | Your voice clone (Fish Audio Drama 3, cloud thread only), your own recordings, Kokoro for tests ([README](tools/voice/README.md)) |
| `tools/*.mjs` | script→scenes, QA checks, gate checks, captions/chapters, stills, render |
| `videos/<nn-slug>/` | One folder per video (script, facts, claims, scenes, audio manifest, Shorts, upload kit, gates) |
| `out/<slug>/` | Renders (git-ignored) |

## Commands

```bash
npm run new-video -- 02-repo-rate-emi decoder   # new video folder
npm run scenes:skeleton -- 01-no-cost-emi        # script.md -> scenes.json (keeps existing layers)
npm run voice -- check 01-no-cost-emi            # is the voice copy complete and current?
npm run voice -- synth 01-no-cost-emi            # voice every scene (cached)
npm run voice -- import 01-no-cost-emi --dir ~/rec   # or use your own recordings
npm run qa -- 01-no-cost-emi                     # mechanical QA (cadence, loops, ₹ figures, sync, Shorts)
npm run gate -- 01-no-cost-emi 1                 # is gate 1 ready for review?
npm run stills -- 01-no-cost-emi s01,s02         # stills for review
npm run render:rooms -- 01-no-cost-emi           # 3D room clips; only changed scenes
npm run render:preview -- 01-no-cost-emi         # half-res preview with scene labels
npm run render:long -- 01-no-cost-emi            # final 1080p + -14 LUFS
npm run render:shorts -- 01-no-cost-emi
npm run render:thumbs -- 01-no-cost-emi
npm run captions -- 01-no-cost-emi --chapters    # captions.srt + chapter list
```

## Status (16 Dec 2026)

- Pipeline built and smoke-tested in the cloud: 75-scene skeleton from the video 1 script, full Kokoro voiceover (12:24, 3.5 min on 4 CPU cores), first 5 scenes animated and rendered in 16:9, one 9:16 Short and three thumbnails.
- **26 Dec 2026:** the Bible, rules, agents, skills and checks moved to Hinglish and 8 to 10 minute videos.
- **26 Dec 2026:** the voice (Nikhil's clone in Fish Audio Drama 3) and the look (3D rooms with Nikhil and Rahul: a flat and a phone shop so far) are wired in. Both run in a cloud thread; the laptop is for review.
- **Video 1 is still the old English, 13-minute script.** It needs a Hinglish rewrite at 8 to 10 minutes and its 7 [VERIFY] items checked before Gate 1. Its voice timings, scenes, Shorts and captions will be made again from the new script.
