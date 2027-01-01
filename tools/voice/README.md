# Voice

The voice is Nikhil's own clone in Fish Audio Drama 3 (Bible §9), wired in as the `drama3` provider. **Built with Fish Audio**: that credit goes in every description.

| Provider | Runs | Use |
|---|---|---|
| `drama3` (default) | cloud thread only: Linux, ~16 GB of memory, no GPU | every real video |
| recorded (`import`) | anywhere | Nikhil's own recordings |
| `kokoro` | anywhere | English only, timing tests |
| `azure` | cloud | untested |

## Setup in a cloud thread (once per thread)
```
npm install
npm run setup:drama3      # builds audio.cpp, downloads the 16 GB model, checks it
```
The voice sample is `/mnt/project-files/voice/nikhil-ref-v4.wav` with its transcript in `nikhil-ref-v4.txt` (voice A, the excited part of his second recording, chosen on 30 Dec 2026, from video 3 on). Videos 1 and 2 were made with `nikhil-ref.wav`, `tempo` 1.07 and `maxPause` 0.25: set those back before redoing a scene of theirs. It lives in the project's shared files and must never be committed or sent anywhere. Set `RUPEE_VOICE_REF` if it moves. The laptop has 12 GB of memory, so the clone doesn't run there.

## The voice copy: `videos/<slug>/voice.json`
The clone reads Devanagari; captions and `"at": "w:word"` stay in Roman. So each scene has both:
```json
{ "s01": { "vo": "Bill aaya. Poore ek lakh!", "say": "बिल आया। [shocked] पूरे एक लाख!" } }
```
- `vo` is copied exactly from `scenes.json`. If the script changes, the scene is reported as out of date.
- `say` has **one Devanagari word for each Roman word**, in the same order. Join with a hyphen where Roman is one word: `EMI` → `ई-एम-आई`, `GST` → `जी-एस-टी`, `interest-free` → `इंटरेस्ट-फ़्री`.
- Cues are short acting notes in plain English where the feeling changes: `[very excited, loud]`, `[angry, shouting]`, `[suspicious]`, `[laughing]`, `[shouting like an umpire]`. They never reach the captions. Don't put two cues before `ई-एम-आई` (its start is swallowed) or `[whispering]` on a key fact.
- `"join": true` voices a scene in one go with the scene before it, so it flows like real talking. Keep a joined stretch under about 20 seconds. The take is cut back into scenes at the quietest moment.
- No Latin letters, digits or `...`.
- `"seed": 8` on a scene gives another take of the same words.

## Commands
```
npm run voice -- check  <slug>              # is voice.json complete, current and word for word?
npm run voice -- synth  <slug>              # all scenes; only changed ones are made again
npm run voice -- synth  <slug> --only s14   # one scene
npm run voice -- say    "बिल आया।"           # try a line -> out/say.wav
npm run voice -- import <slug> --dir ~/rec  # recordings: s01.wav, s02.wav, ... (or --file take.wav)
```
Add `--provider kokoro` for the English test voice.

Each scene is saved as soon as it is finished, so a stopped run continues where it was. Afterwards the fan noise the clone copies from the voice sample is removed, the finish of the approved clip is applied, empty starts and ends are cut and pauses inside a scene are at most `maxPause` (0.3 s), and Whisper listens to find when each word is spoken. Words it couldn't hear clearly are listed at the end: listen to those first. A sound check then looks for noise, long pauses, empty edges and clipping in every scene; Gate 2 stays closed while it finds any.

## Output
`audio/scenes/<id>.wav`, `audio/voice.wav` (Gate 2 listen) and `audio/manifest.json`: durations, word timings in Roman, and the voice level that moves the mouths.
