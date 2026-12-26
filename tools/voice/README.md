# Voice

Provider-agnostic voiceover. The voice is decided: Nikhil's own clone in Fish Audio Drama 3 (Bible §9). It is **not wired in yet**, so `voice.config.json` still points to Kokoro, an English voice that can't read Hinglish. Use Kokoro for tests only.

| Provider | Cost | Runs | Status |
|---|---|---|---|
| `kokoro` (kokoro-onnx, Kokoro-82M, Apache-2.0) | free | CPU, ~4× faster than real time on 4 cores | default, tested |
| `azure` (Azure AI Speech, en-IN neural voices) | free tier, then paid | cloud | adapter written, untested (needs `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`) |
| recorded (your own voice) | free | `import` command | tested on synthetic input |

Switch with `"provider"` in `voice.config.json`. Every provider gets the same normalised text and produces the same outputs, so nothing downstream changes.

## Setup (once)
```
npm run setup:voice        # .venv + kokoro-onnx + model files (~350 MB) into models/
npm run voice -- say "Your CIBIL score, six EMIs, paid by UPI. ₹1,00,000 at 15%."
```

## Commands
```
npm run voice -- check  <slug>            # what the engine will read; flags risky tokens
npm run voice -- synth  <slug>            # all scenes (cached: only changed scenes re-run)
npm run voice -- synth  <slug> --only s14 # one scene after a Gate 2 note
npm run voice -- import <slug> --dir ~/rec   # your recordings: s01.wav, s02.wav, ...
npm run voice -- import <slug> --file take.wav  # one long take, split on pauses
npm run voice -- voices                   # list voices (kokoro)
```

Outputs in `videos/<slug>/audio/`: `scenes/<id>.wav`, `voice.wav` (whole VO for the Gate 2 listen), `manifest.json` (scene durations, sentence and word timings; committed), `cache/`.

## Pronunciation
`tools/voice/normalize.py` runs before every provider:
1. `×` → "times", `=` → "equals"; numbers to Indian English words (`₹1,00,000` → "one lakh rupees", `₹2,389` → "two thousand three hundred and eighty-nine rupees", `15%` → "fifteen percent", `2013` → "twenty thirteen", `4th` → "fourth").
2. `pronunciations.json`: whole-word, case-sensitive respellings (EMI → "E M I", EMIs → "E M Eyes", UPI, KYC, IRDAI, CIBIL → "sibil", …). Per-provider overrides under `_providers` (an Indian-English voice may say "EMIs" fine as written).
3. `GST/taxes` → "GST or taxes"; markdown and brackets stripped.

Gate 2 loop: note the word → add a respelling → `say` to test → `synth --only <scene>`.

## Recording your own voice
- One file per scene named by scene id (see `scenes.json`), WAV or FLAC, any sample rate. Phone voice memos converted to WAV are fine; a quiet room matters more than the mic.
- Or one long take with a clear 1-second pause between scenes: `--file`. Check the printed warnings; a cut that lands far from the expected boundary means a missed pause.
- Leading/trailing silence is trimmed and levels are matched; final loudness is set on the render (-14 LUFS).
- YouTube's altered/synthetic label: YouTube Help says cloning your own voice for a voiceover does not need it (read 26 Dec 2026, https://support.google.com/youtube/answer/14328491). Other AI voices: say yes.

## Adding a provider
Create `providers/<name>.py` with a `Provider` subclass implementing `synth(text) -> Audio(samples, sr)` (mono float32), include anything that changes the sound in `cache_key()`, and register it in `providers/base.py:get_provider`. Keep keys in env vars, never in the repo.
