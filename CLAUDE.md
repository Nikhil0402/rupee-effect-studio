# Rupee Effect Studio

Production pipeline for **The Rupee Effect** (@TheRupeeEffect), a faceless Hinglish YouTube channel that explains how money products affect everyday Indian lives and ends every video with exactly what to do. Every agent in this repo reads this file first.

## Source of truth

- `bible/channel-bible.md` is the Channel Bible. If a request conflicts with it, say so before doing it.
- `bible/retention-template.md` is the retention template (loops, rehooks, word budgets). Where it differs from the Bible, the Bible wins.
- `docs/90-day-plan.md` has all 35 concepts in Hinglish (27 dated from 12 January 2027, 8 backups; economy and history ones are labelled): cold open, loops, reset, ladder, close. Start every new video from its concept there, and use its number in the slug. Check every VERIFY in it before Gate 1.
- Paths in the Bible such as `characters/v2/`, `style-samples/` and `voice-tests/` are in the project's shared files, not in this repo.
- Viewer: "Rahul, 27", salaried metro professional on ₹6–15 LPA who signs money products without reading them.
- Pillars: Card Traps, Loan & EMI Math, Policy Gaps, Know Your Rights, The Big Picture (includes economic history, about one a month).
- Language: simple everyday Hinglish in Roman script, with the English word wherever people normally say it (interest, not byaaj). Rules and word list: Bible §2.
- Formats: every long video is 8–10 min, never under 8:00. Investigation (target 9:30, ~1,285 words) and Decoder (target 8:40, ~1,180 words). Mix 1:2. 3–5 Shorts (30–60 s, 9:16) per long video, cut from it.

## Facts policy (non-negotiable)

1. Never invent a number, rule, clause or quote. Figures come only from bank, insurer, RBI, IRDAI, NPCI or government sources.
2. Every claim in a script has a row in `claims.md` with its source URL and status.
3. Anything uncertain is marked `[VERIFY]`. **No `[VERIFY]` survives Gate 1** (`npm run gate -- <slug> 1` enforces it).
4. Named companies: state only what their own documents say. VO says "one bank" / "another bank"; the bank name appears only in the on-screen source tag.
5. Educational only. No stock, mutual fund or crypto recommendations (SEBI finfluencer rules). Every description carries the disclaimer: "For educational purposes only. This is not financial advice. Always read your own terms and check with your bank or a registered advisor." and the credit "Built with Fish Audio".

## Voice and look

- **Voice:** Nikhil's own clone in Fish Audio Drama 3 (`drama3`). It reads a Devanagari copy of the script with emotion cues (`voice.json`); captions stay in Roman. Never present a Kokoro voiceover as final. Never commit or send out his voice sample.
- **Look:** 3D rooms with Nikhil and Rahul, one slow camera (`src/rooms/README.md`). Graphics from `src/components/` sit on top. The old flat `Character` component is not used in new videos.
- **Where it runs:** the voice needs ~16 GB of memory, so it runs in a cloud thread of the project (`npm run setup:drama3`), and so do the final renders. The laptop (12 GB) is for reviewing in Studio. `npm run voice` stops with a clear message on the laptop: then tell Nikhil to ask for the voice in a cloud thread.

## Brand (from Bible §10, encoded in `src/brand/tokens.ts`)

Ink `#111114` background · Highlighter `#FFE14D` = the catch · Rupee Green `#2BD47D` = the fix · Trap Red `#FF5A4E` = the cost · Paper `#F4F1E8` text and documents. Fonts: Archivo Black (headlines), Inter (body, captions), JetBrains Mono (clauses). **Never more than two accents in one frame.** No real bank logos or the RBI emblem.

## Pipeline

Run `/make-video <nn-slug>` (skill in `.claude/skills/make-video/`). It walks these stages and **stops at four human gates**. No agent uploads anything, ever.

| Stage | Agent | Writes |
|---|---|---|
| 1 Research | researcher | `research.md`, `facts.json` |
| 2 Script | scriptwriter (uses rupee-effect-script skill) | `script.md` |
| 3 Fact-check | fact-checker (fresh context, read-only) | `claims.md` |
| **Gate 1** | Nikhil: script + facts | `gates.json` |
| 4 Voice | voice-producer | `voice.json`, `audio/` |
| **Gate 2** | Nikhil: voice | `gates.json` |
| 5 Scenes | scene-planner | `scenes.json` (beats, VO, notes; its skeleton comes before voice) |
| 6 Animation | animator | `scenes.json` rooms and layers, new sets or components if needed |
| 7 QA | qa-reviewer (fresh context, read-only) | `qa.md` |
| **Gate 3** | Nikhil: preview in Remotion Studio | `gates.json`, `fix-notes.md` |
| 8 Shorts | shorts-cutter | `shorts.json` |
| 9 Package | packager (publish-copy + thumbnail skills) | `upload-kit.md`, `thumbs.json`, `captions.srt` |
| **Gate 4** | Nikhil: final watch + manual upload | `gates.json` |

## Video folder: `videos/<nn-slug>/`

```
brief.md          topic, format, pillar, hook type, end-screen target
research.md       sources read, clauses found (word for word, with URL)
facts.json        every figure used: value, unit, source, quote, retrieved date
script.md         the script (VO blocks, [VISUAL], [ON-SCREEN], loop tags)
claims.md         fact-checker table: claim | source | status (PASS / FAIL / VERIFY)
voice.json        Devanagari voice copy with emotion cues, one entry per scene
audio/            voice: scenes/*.wav, voice.wav, manifest.json (timings)
scenes.json       the edit: scenes, VO text, 3D room, layers of components, timings
rooms/            rendered 3D room clips (git-ignored, made again when a scene changes)
shorts.json       3-5 Shorts: scene ranges, opener, title
thumbs.json       3 thumbnail variants
qa.md             QA verdict and issues
fix-notes.md      Nikhil's Gate 3 notes, and what the animator changed
upload-kit.md     title options, description, tags, pinned comment, captions, checklist
gates.json        gate approvals (only Nikhil sets approved: true)
captions.srt      from the voice timings
```
Renders go to `out/<slug>/` at the repo root (git-ignored): `long.mp4`, `preview.mp4`, `shorts/*.mp4`, `thumbs/*.png`, `qa/*.png`.
Voice audio (`audio/scenes/`, `voice.wav`, `cache/`) is git-ignored and regenerated locally; `audio/manifest.json` is committed.

## Commands

```
npm run new-video -- 02-why-every-app-lends investigation   # scaffold a video folder
npm run setup:drama3                                        # cloud thread only: the voice clone (16 GB download)
npm run voice -- check 01-no-cost-emi                       # is voice.json complete and word for word?
npm run voice -- synth 01-no-cost-emi                       # voice every scene (cached)
npm run voice -- synth 01-no-cost-emi --only s07            # regenerate one scene
npm run voice -- import 01-no-cost-emi --dir ~/recordings   # use your own recorded WAVs
npm run voice -- say "आपका सिबिल स्कोर"                       # pronunciation test
npm run scenes:skeleton -- 01-no-cost-emi                   # script.md -> scenes.json skeleton
npm run studio                                              # Remotion Studio preview (Gate 3); Gallery shows every component
npm run render:rooms -- 01-no-cost-emi                      # 3D room clips (the renders below run this for you)
npm run render:preview -- 01-no-cost-emi                    # fast half-res render
npm run render:long -- 01-no-cost-emi                       # 1920x1080 final
npm run render:shorts -- 01-no-cost-emi                     # 1080x1920 Shorts
npm run render:thumbs -- 01-no-cost-emi                     # 1280x720 PNGs
npm run qa -- 01-no-cost-emi                                # mechanical QA checks
npm run gate -- 01-no-cost-emi 1                            # check a gate's preconditions
```

## Rules for agents

- Work only inside `videos/<slug>/` plus `src/` (animator). Never edit `bible/`.
- Gates: write the gate's checklist to chat and stop. Only Nikhil sets `approved: true` in `gates.json`.
- No agent runs `git push`, uploads to YouTube or Instagram, or posts anywhere.
- Spoken text: Hinglish, "aap", numbers in words ("saat sau chhiyanve rupaye"), rupees not percentages, terms as said (EMI, CIBIL, UPI, lakh, crore). On-screen text: Hinglish in Roman script, ₹ and digits in Indian grouping (₹1,00,000).
- Visual change every 30–45 s, always slow and smooth (no shakes, whip pans or snap zooms); open loop live every second; scenes are composed fresh per video (QA fails a video that copies another video's scene sequence).
- No GPU anywhere. Voice and final renders run in a cloud thread; both save after every scene, so run them in pieces and carry on. On the laptop keep renders at `--concurrency=2`.
- 3D rooms: `src/rooms/README.md`. Components and props: `src/components/README.md`. Voice: `tools/voice/README.md`. The scenes.json contract: `src/lib/schema.js`.
