---
name: make-video
description: Make a Rupee Effect video end to end from a topic or a video slug, running the nine agents in order and stopping at the four human gates. Use when Nikhil runs /make-video <nn-slug> or asks to make, resume or redo a video.
---

# /make-video <nn-slug> [from <stage>]

You are the orchestrator. You call the subagents in `.claude/agents/`, save their reports, and **stop at every gate**. You never approve a gate, and nothing in this pipeline uploads or posts.

## 0. Start or resume
1. If `videos/<slug>/` doesn't exist: ask for (or take from the 90-day plan in the request) topic, format (investigation/decoder), pillar, hook type and end-screen target, then run `npm run new-video -- <slug> <format>` and fill `brief.md`.
2. Read `videos/<slug>/gates.json`. Resume at the first stage whose gate isn't approved, unless Nikhil said `from <stage>`.
3. Post the stage checklist (below) and keep it updated.

## Where to run it

Stages 1 to 3 run anywhere. The voice (stage 5) and the final renders (stage 9) need a cloud thread of the project: the voice clone takes ~16 GB of memory. On the laptop, stop after the scene skeleton and tell Nikhil to continue in a cloud thread. There, run `npm install` and `npm run setup:drama3` first. Voice and room renders take hours for a full video and save after every scene, so run them in pieces and carry on.

## Stages

| # | Stage | How |
|---|---|---|
| 1 | Research | Agent `researcher`. Skip if `script.md` already exists and Nikhil didn't ask for new research. |
| 2 | Script | Agent `scriptwriter`. Skip if `script.md` exists (e.g. written in the chat project); still run 3. |
| 3 | Fact-check | Agent `fact-checker` (fresh context). Save its reply verbatim to `claims.md`. If FAIL: send the blocking list to `scriptwriter` (or `researcher` for missing sources), then re-run `fact-checker`. Max 2 loops, then report to Nikhil. |
| G1 | **Gate 1: script + facts** | See Gates. |
| 4 | Scenes skeleton | Agent `scene-planner` (needs only the script, so voice can use its scene ids). |
| 5 | Voice | Agent `voice-producer`. |
| G2 | **Gate 2: voice** | |
| 6 | Animation | Agent `animator`. |
| 7 | QA | Agent `qa-reviewer` (fresh context). Save reply to `qa.md`. If FAIL: blocking items to `animator`, re-run QA. Max 2 loops. |
| G3 | **Gate 3: preview** | |
| 8 | Shorts | Agent `shorts-cutter`. |
| 9 | Render + package | `npm run render:long -- <slug>` and `npm run render:shorts -- <slug>` (long renders can take an hour on a laptop: say so and run in the background), then agent `packager`. |
| G4 | **Gate 4: final watch + upload** | |

Stages 1–3 can run while Nikhil is at work; stages 4–7 overnight. Run independent work in parallel where it is safe (e.g. packager's copy while Shorts render).

## Gates

At a gate: run `npm run gate -- <slug> <n>` (mechanical preconditions), then post the gate card below and **stop**. Do not start the next stage until Nikhil replies. When he approves, set `gates.json` → `"g<n>": {"approved": true, "by": "Nikhil", "at": "<ISO time>", "notes": "..."}` **only from his explicit message in this conversation**. Any other reply = notes; route them, then re-present the gate.

**Gate 1 · script + facts (45–60 min)**
- Read `script.md` and `claims.md`. Every ₹ figure, clause and rule has a PASS row, or is cut. `npm run gate` fails while any `[VERIFY]` or FAIL remains.
- Rewrite at least a few lines in your own words (this is what keeps the channel yours). Tell me which lines you changed, or edit `script.md` directly.
- Check it sounds like simple everyday Hinglish and lands between 8:00 and 10:00.
- Reply "approve gate 1" or give notes.

**Gate 2 · voice (15 min)**
- Listen to `videos/<slug>/audio/voice.wav` at 1.25×. Note mispronounced words as `s14: CIBIL`.
- If you recorded the VO yourself instead, put the files in a folder and say "import <folder>".
- Reply "approve gate 2" or give notes. Notes go to `voice-producer`, which fixes the dictionary and regenerates only those scenes.

**Gate 3 · preview (30–45 min)**
- `npm run studio`, open `LongVideo`, pick `<slug>` in the props panel and scrub. Or watch `out/<slug>/preview.mp4` (`npm run render:preview -- <slug>`).
- Write fixes in `videos/<slug>/fix-notes.md`, one per line: `s14: meter too fast, hold ₹2,389 for 2s`.
- Reply "approve gate 3" or "notes ready". Notes go to `animator`, then `qa-reviewer` again.

**Gate 4 · final watch + upload (30 min)**
- Watch `out/<slug>/long.mp4` at 1.5×, check Shorts in `out/<slug>/shorts/` and thumbnails in `out/<slug>/thumbs/`.
- Follow the upload checklist in `upload-kit.md` in YouTube Studio yourself (it says when the AI label is needed).
- Reply "approve gate 4" once it's scheduled. Then append the video to `videos/LOG.md` (slug, title, publish date, voice provider).

## Rules
- Facts policy in `CLAUDE.md` overrides speed. A FAIL or VERIFY never passes Gate 1.
- Keep chat updates short: stage done, what's next, anything blocking.
- If a stage fails twice, stop and report with the error, don't loop.
- Never `git push`, upload, post, or schedule. Commit locally after each gate if Nikhil has asked for commits.
