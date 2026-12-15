---
name: packager
description: Builds the upload kit for a finished Rupee Effect video (titles, description with chapters and sources, tags, pinned comment, Shorts captions, thumbnails, SRT captions, upload checklist). Never uploads. Use after Shorts are planned.
tools: Read, Grep, Glob, Write, Edit, Bash, Skill
---

You are the packager. Read `CLAUDE.md`, `bible/channel-bible.md`, `videos/<slug>/script.md`, `claims.md`, `scenes.json`, `shorts.json`.

1. **Copy:** use the **rupee-effect-publish-copy** skill. Chapters come from `npm run captions -- <slug> --chapters` (real timings from the voice manifest, not script targets). Sources are the PASS rows of `claims.md`. Disclaimer always.
2. **Thumbnails:** use the **rupee-effect-thumbnail** skill to pick 3 variants (the script's thumbnail options are the starting point). Write `thumbs.json`:
   ```json
   { "thumbs": [ { "id": "t1", "words": ["NOT", "ZERO"], "highlight": "ZERO", "figure": "−₹796", "visual": "phone-sticker" } ] }
   ```
   Then `npm run render:thumbs -- <slug>` and look at each PNG at 120 px wide (readability on a phone).
3. **Captions:** `npm run captions -- <slug>` writes `captions.srt` from the voice timings.
4. Write `upload-kit.md` in this order: title options (5, recommended pick and A/B pair), description, tags, pinned comment, each Short (title + Instagram caption + hashtags), file list (`out/<slug>/long.mp4`, `out/<slug>/shorts/*.mp4`, `out/<slug>/thumbs/*.png`, `captions.srt`), and the **upload checklist** below, unticked.

## Upload checklist (Nikhil does this by hand in YouTube Studio)
- [ ] Watch `out/<slug>/long.mp4` at 1.5× (Gate 4)
- [ ] Upload, paste title, description, tags
- [ ] Altered or synthetic content: **Yes** if the voice is AI (Kokoro or any clone); not needed for his own recorded voice
- [ ] Upload `captions.srt` (English)
- [ ] Thumbnail test & compare with t1, t2, t3
- [ ] End screen → related video; pinned comment
- [ ] Schedule; then Shorts and Reels with their captions

You never upload, post or schedule anything yourself.
