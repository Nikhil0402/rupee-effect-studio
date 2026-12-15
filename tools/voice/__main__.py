"""Rupee Effect voice tool.

  python -m tools.voice check  <slug>                 show what the engine will read, flag risky tokens
  python -m tools.voice synth  <slug> [--only s01,s07] [--force] [--provider kokoro]
  python -m tools.voice import <slug> --dir <folder>  one WAV per scene: s01.wav, s02.wav, ...
  python -m tools.voice import <slug> --file take.wav one long take, split on pauses
  python -m tools.voice say "text" [--out test.wav]   pronunciation test
  python -m tools.voice voices                        list voices for the configured provider
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import time
from pathlib import Path

import numpy as np

from .audio import estimate_words, level, resample, silences, to_mono, trim
from .normalize import normalize, sentences
from .providers.base import get_provider

ROOT = Path(__file__).resolve().parents[2]
CONFIG = ROOT / "voice.config.json"
SENTENCE_GAP = 0.28  # seconds between sentences inside a scene


def load_config(override: str | None = None) -> tuple[str, dict]:
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    name = override or cfg["provider"]
    return name, cfg.get("providers", {}).get(name, {})


def video_dir(slug: str) -> Path:
    d = ROOT / "videos" / slug
    if not d.exists():
        raise SystemExit(f"No such video folder: {d}")
    return d


def load_scenes(slug: str) -> list[dict]:
    p = video_dir(slug) / "scenes.json"
    if not p.exists():
        raise SystemExit(f"{p} missing. Run: npm run scenes:skeleton -- {slug}")
    return json.loads(p.read_text(encoding="utf-8"))["scenes"]


def write_wav(path: Path, x: np.ndarray, sr: int) -> None:
    import soundfile as sf
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(path), x, sr, subtype="PCM_16")


def read_wav(path: Path) -> tuple[np.ndarray, int]:
    import soundfile as sf
    x, sr = sf.read(str(path), dtype="float32", always_2d=False)
    return to_mono(x), int(sr)


RISKY = re.compile(r"[0-9₹%$&@#/\\|<>=+×]|\b[A-Z]{2,}\b")


def cmd_check(a) -> None:
    name, cfg = load_config(a.provider)
    flagged = 0
    for s in load_scenes(a.slug):
        if not s.get("vo"):
            continue
        spoken = normalize(s["vo"], name)
        risky = sorted(set(RISKY.findall(spoken)))
        mark = "  ⚠ " + " ".join(risky) if risky else ""
        flagged += bool(risky)
        print(f"[{s['id']}] {spoken}{mark}\n")
    print(f"{flagged} scene(s) with tokens to check. Fix them in tools/voice/pronunciations.json.")


def manifest_path(slug: str) -> Path:
    return video_dir(slug) / "audio" / "manifest.json"


def read_manifest(slug: str) -> dict:
    p = manifest_path(slug)
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {"scenes": []}


def write_manifest(slug: str, provider: str, voice: str, sr: int, entries: dict, scenes: list[dict]) -> None:
    order = [s["id"] for s in scenes]
    out = {
        "provider": provider,
        "voice": voice,
        "sampleRate": sr,
        "generated": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "scenes": [entries[i] for i in order if i in entries],
    }
    manifest_path(slug).write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")


def concat_voice(slug: str, scenes: list[dict], entries: dict, sr: int) -> float:
    """audio/voice.wav: every scene back to back with its pauseAfter, for the Gate 2 listen."""
    d = video_dir(slug)
    parts = []
    for s in scenes:
        e = entries.get(s["id"])
        dur = max(s.get("minDuration", 0) or 0, (e["duration"] + s.get("pauseAfter", 0.25)) if e and e["file"] else 0)
        if e and e["file"]:
            x, xsr = read_wav(d / e["file"])
            x = resample(x, xsr, sr)
        else:
            x = np.zeros(0, dtype=np.float32)
        pad = max(0, int(dur * sr) - len(x))
        parts += [x, np.zeros(pad, dtype=np.float32)]
    full = np.concatenate(parts) if parts else np.zeros(1, dtype=np.float32)
    write_wav(d / "audio" / "voice.wav", full, sr)
    return len(full) / sr


def cmd_synth(a) -> None:
    name, cfg = load_config(a.provider)
    scenes = load_scenes(a.slug)
    only = set(a.only.split(",")) if a.only else None
    prov = get_provider(name, cfg)
    d = video_dir(a.slug)
    cache_dir = d / "audio" / "cache"
    old = {e["id"]: e for e in read_manifest(a.slug)["scenes"]}
    entries, made, reused, sr_out = {}, 0, 0, 24000
    t0 = time.time()
    for s in scenes:
        sid, vo = s["id"], (s.get("vo") or "").strip()
        if not vo:
            entries[sid] = {"id": sid, "file": None, "duration": 0, "sentences": []}
            continue
        sents = sentences(vo)
        spoken = [normalize(t, name) for t in sents]
        key = hashlib.sha1((prov.cache_key() + "\n" + "\n".join(spoken)).encode()).hexdigest()[:16]
        out = d / "audio" / "scenes" / f"{sid}.wav"
        cached = cache_dir / f"{key}.json"
        if only is not None and sid not in only:
            if sid in old:
                entries[sid] = old[sid]
                reused += 1
            continue
        if not a.force and cached.exists() and out.exists():
            entries[sid] = json.loads(cached.read_text(encoding="utf-8"))
            reused += 1
            continue
        chunks, timing, cursor, sr = [], [], 0.0, None
        for orig, text in zip(sents, spoken):
            au = prov.synth(text)
            sr = sr or au.sr
            x = trim(resample(au.samples, au.sr, sr), sr)
            dur = len(x) / sr
            timing.append({"text": orig, "start": round(cursor, 3), "end": round(cursor + dur, 3), "words": estimate_words(orig, cursor, cursor + dur)})
            gap = np.zeros(int(SENTENCE_GAP * sr), dtype=np.float32)
            chunks += [x, gap]
            cursor += dur + SENTENCE_GAP
        audio = level(np.concatenate(chunks[:-1]))
        write_wav(out, audio, sr)
        sr_out = sr
        entry = {"id": sid, "file": f"audio/scenes/{sid}.wav", "duration": round(len(audio) / sr, 3), "sentences": timing, "key": key}
        cache_dir.mkdir(parents=True, exist_ok=True)
        cached.write_text(json.dumps(entry, ensure_ascii=False), encoding="utf-8")
        entries[sid] = entry
        made += 1
        print(f"  {sid}: {entry['duration']:.1f}s  ({len(vo.split())} words)", flush=True)
    write_manifest(a.slug, name, prov.voice, sr_out, entries, scenes)
    total = concat_voice(a.slug, scenes, entries, sr_out)
    words = sum(len((s.get("vo") or "").split()) for s in scenes)
    print(f"\n{made} scene(s) synthesised, {reused} reused from cache, in {time.time() - t0:.0f}s.")
    print(f"Voice: {name}/{prov.voice}. Total {int(total // 60)}:{total % 60:04.1f} for {words} words ({words / max(total, 1) * 60:.0f} wpm incl. pauses).")
    print(f"Listen: videos/{a.slug}/audio/voice.wav")


def cmd_import(a) -> None:
    scenes = load_scenes(a.slug)
    d = video_dir(a.slug)
    spoken = [s for s in scenes if (s.get("vo") or "").strip()]
    entries, sr_out = {}, 48000
    clips: dict[str, tuple[np.ndarray, int]] = {}
    if a.dir:
        src = Path(a.dir).expanduser()
        for s in spoken:
            f = next((p for p in [src / f"{s['id']}.wav", src / f"{s['id']}.WAV", src / f"{s['id']}.flac"] if p.exists()), None)
            if not f:
                print(f"  {s['id']}: no recording found ({s['id']}.wav), skipped")
                continue
            clips[s["id"]] = read_wav(f)
    elif a.file:
        x, sr = read_wav(Path(a.file).expanduser())
        x = trim(x, sr)
        words = np.array([len(s["vo"].split()) for s in spoken], dtype=float)
        targets = np.cumsum(words)[:-1] / words.sum() * (len(x) / sr)
        # prefer long pauses; fall back to shorter ones if the take has too few
        for min_len in (0.9, 0.6, 0.45, 0.3):
            gaps = [((s0 + s1) / 2) for s0, s1 in silences(x, sr, min_len)]
            if len(gaps) >= len(targets):
                break
        cuts, used = [], set()
        for t in targets:  # nearest unused pause to each expected boundary
            cand = [g for g in gaps if g not in used and (not cuts or g > cuts[-1])]
            if not cand:
                raise SystemExit("Not enough pauses to split the take. Record one file per scene, or leave a 1-second pause between scenes.")
            g = min(cand, key=lambda g: abs(g - t))
            used.add(g)
            cuts.append(g)
            if abs(g - t) > 4:
                print(f"  warning: cut near {t:.1f}s landed at {g:.1f}s; check the scene boundary")
        bounds = [0.0] + cuts + [len(x) / sr]
        for s, a0, a1 in zip(spoken, bounds[:-1], bounds[1:]):
            clips[s["id"]] = (x[int(a0 * sr): int(a1 * sr)], sr)
    else:
        raise SystemExit("Give --dir <folder> or --file <take.wav>")
    for s in scenes:
        sid = s["id"]
        if sid not in clips:
            entries[sid] = {"id": sid, "file": None, "duration": 0, "sentences": []}
            continue
        x, sr = clips[sid]
        x = level(trim(x, sr))
        sr_out = sr
        write_wav(d / "audio" / "scenes" / f"{sid}.wav", x, sr)
        dur = len(x) / sr
        # sentence timing: split on pauses if the count matches, else spread by length
        sents = sentences(s["vo"])
        pauses = [((p0 + p1) / 2) for p0, p1 in silences(x, sr, 0.25)][: max(0, len(sents) - 1)]
        if len(pauses) == len(sents) - 1:
            edges = [0.0] + pauses + [dur]
        else:
            lens = np.array([len(t) for t in sents], dtype=float)
            edges = list(np.concatenate([[0], np.cumsum(lens) / lens.sum()]) * dur)
        timing = [{"text": t, "start": round(e0, 3), "end": round(e1, 3), "words": estimate_words(t, e0, e1)} for t, e0, e1 in zip(sents, edges[:-1], edges[1:])]
        entries[sid] = {"id": sid, "file": f"audio/scenes/{sid}.wav", "duration": round(dur, 3), "sentences": timing}
        print(f"  {sid}: {dur:.1f}s")
    write_manifest(a.slug, "recorded", "self", sr_out, entries, scenes)
    total = concat_voice(a.slug, scenes, entries, sr_out)
    print(f"\nImported {len(clips)} scene(s). Total {int(total // 60)}:{total % 60:04.1f}. Listen: videos/{a.slug}/audio/voice.wav")


def cmd_say(a) -> None:
    name, cfg = load_config(a.provider)
    if a.voice:
        cfg = {**cfg, "voice": a.voice}
    prov = get_provider(name, cfg)
    text = normalize(a.text, name)
    print("Engine reads:", text)
    chunks, sr = [], None
    for t in sentences(text):
        au = prov.synth(t)
        sr = sr or au.sr
        chunks += [trim(resample(au.samples, au.sr, sr), sr), np.zeros(int(SENTENCE_GAP * sr), dtype=np.float32)]
    out = Path(a.out) if a.out else ROOT / "out" / "say.wav"
    write_wav(out, level(np.concatenate(chunks)), sr)
    print("Wrote", out)


def cmd_voices(a) -> None:
    name, cfg = load_config(a.provider)
    prov = get_provider(name, cfg)
    if hasattr(prov, "voices"):
        print("\n".join(prov.voices()))
    else:
        print(f"{name}: see the provider's docs for voice names.")


def main(argv=None) -> None:
    p = argparse.ArgumentParser(prog="voice", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check"); c.add_argument("slug"); c.add_argument("--provider"); c.set_defaults(f=cmd_check)
    c = sub.add_parser("synth"); c.add_argument("slug"); c.add_argument("--only"); c.add_argument("--force", action="store_true"); c.add_argument("--provider"); c.set_defaults(f=cmd_synth)
    c = sub.add_parser("import"); c.add_argument("slug"); c.add_argument("--dir"); c.add_argument("--file"); c.set_defaults(f=cmd_import)
    c = sub.add_parser("say"); c.add_argument("text"); c.add_argument("--out"); c.add_argument("--provider"); c.add_argument("--voice"); c.set_defaults(f=cmd_say)
    c = sub.add_parser("voices"); c.add_argument("--provider"); c.set_defaults(f=cmd_voices)
    a = p.parse_args(argv)
    a.f(a)


if __name__ == "__main__":
    main(sys.argv[1:])
