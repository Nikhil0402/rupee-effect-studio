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

from . import voicecopy
from .audio import cap_pauses, denoise, envelope, estimate_words, faults, level, noisy, polish, resample, silences, tighten, to_mono, trim
from .normalize import normalize, sentences
from .providers.base import Audio, get_provider

ROOT = Path(__file__).resolve().parents[2]
CONFIG = ROOT / "voice.config.json"
SENTENCE_GAP = 0.28  # seconds between sentences inside a scene


# Raise this when the finishing in audio.py changes, so finished scenes are made again from the saved takes.
FINISH = 5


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


def reads_copy(name: str) -> bool:
    return name == "drama3"


def check_copy(slug: str, scenes: list[dict]) -> dict:
    """The voice copy, or stop with everything that is wrong with it."""
    copy = voicecopy.load(video_dir(slug))
    bad = [f"  {s['id']}: {p}" for s in scenes if (s.get("vo") or "").strip() for p in voicecopy.problems(s, copy)]
    if bad:
        raise SystemExit(f"Fix videos/{slug}/voice.json first:\n" + "\n".join(bad))
    return copy


def cmd_check(a) -> None:
    name, cfg = load_config(a.provider)
    if reads_copy(name):
        scenes = load_scenes(a.slug)
        copy = check_copy(a.slug, scenes)
        for s in scenes:
            if (s.get("vo") or "").strip():
                print(f"[{s['id']}] {s['vo']}\n      {copy[s['id']]['say']}\n")
        print("Voice copy OK: every scene is up to date and matches its Roman line word for word.")
        return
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


def finish(x: np.ndarray, sr: int, cfg: dict) -> tuple[np.ndarray, list[str]]:
    """From the clone's raw take to the finished scene, and what is still wrong with it."""
    pause = float(cfg.get("maxPause", 0.25))
    x = polish(denoise(cap_pauses(trim(x, sr), sr), sr), sr, float(cfg.get("tempo", 1.07)))
    y = level(tighten(x, sr, pause))
    return y, noisy(x, sr) + faults(y, sr, pause)


def synth_scenes(a, name: str, cfg: dict) -> None:
    """For providers that read whole scenes from voice.json (the voice clone)."""
    from .align import split_points, time_words
    scenes = load_scenes(a.slug)
    copy = check_copy(a.slug, scenes)
    prov = get_provider(name, cfg)
    d = video_dir(a.slug)
    only = set(a.only.split(",")) if a.only else None
    entries = {e["id"]: e for e in read_manifest(a.slug)["scenes"]}
    spoken = {s["id"]: s for s in scenes if (s.get("vo") or "").strip()}
    entries = {k: v for k, v in entries.items() if k in spoken}
    entries.update({s["id"]: {"id": s["id"], "file": None, "duration": 0, "sentences": []} for s in scenes if s["id"] not in spoken})
    seeds = {i: int(copy[i].get("seed", cfg.get("seed", 7))) for i in spoken}
    sha = lambda t: hashlib.sha1(t.encode()).hexdigest()[:16]
    groups = voicecopy.passages(list(spoken), copy)
    of = {i: g for g in groups for i in g}
    script = lambda g: " ".join(copy[i]["say"] for i in g)
    takes = {i: sha(f"{prov.cache_key()}|{seeds[of[i][0]]}|{script(of[i])}" + (f"|{of[i].index(i)}" if len(of[i]) > 1 else "")) for i in spoken}  # what the model made
    keys = {i: sha(f"{takes[i]}|{s['vo']}|{cfg.get('tempo', 1.07)}|{cfg.get('maxPause', 0.25)}|{FINISH}") for i, s in spoken.items()}  # ... and how it was finished
    raw = lambda i: d / "audio" / "cache" / f"{takes[i]}.wav"
    wav = lambda i: d / "audio" / "scenes" / f"{i}.wav"
    if only and only - set(spoken):
        raise SystemExit(f"No spoken scene called {', '.join(sorted(only - set(spoken)))}")
    todo = [i for i in spoken if (only is None or i in only) and (a.force or entries.get(i, {}).get("key") != keys[i] or not wav(i).exists())]
    fresh = [i for i in todo if a.force or not raw(i).exists()]  # the rest only need finishing again, which takes seconds
    runs = [g for g in groups if any(i in fresh for i in g)]  # a joined scene is made again together with its neighbours
    todo += [i for g in runs for i in g if i not in todo]
    fresh = [i for g in runs for i in g]
    words = sum(len(voicecopy.words(spoken[i]["vo"])) for i in fresh)
    rate = float(cfg.get("secondsPerWord", 9))
    print(f"{len(todo)} of {len(spoken)} scenes to do, {len(fresh)} of them new ({words} words, about {round(words * rate / 60 + 0.5) if fresh else 0} min). Finished scenes are saved as they come.", flush=True)
    t0, unclear = time.time(), []

    def ready(sid: str, au) -> None:
        s, say = spoken[sid], copy[sid]["say"]
        x, wrong = finish(au.samples, au.sr, cfg)
        write_wav(wav(sid), x, au.sr)
        timed, missed = time_words(x, au.sr, voicecopy.words(say), voicecopy.words(s["vo"]))
        sents, n = [], 0
        for t in sentences(s["vo"]):
            k = len(voicecopy.words(t))
            if k:
                sents.append({"text": t, "start": timed[n]["start"], "end": timed[n + k - 1]["end"], "words": timed[n:n + k]})
            n += k
        entries[sid] = {"id": sid, "file": f"audio/scenes/{sid}.wav", "duration": round(len(x) / au.sr, 3), "env": envelope(x, au.sr), "sentences": sents, "key": keys[sid]}
        if wrong:
            entries[sid]["faults"] = wrong
        write_manifest(a.slug, name, prov.voice, au.sr, entries, scenes)
        if missed:
            unclear.append(f"  {sid}: {' '.join(missed)}")
        print(f"  {sid}: {entries[sid]['duration']:.1f}s, {time.time() - t0:.0f}s so far", flush=True)

    def made(first: str, au) -> None:
        g = of[first]
        cuts = split_points(au.samples, au.sr, [voicecopy.words(copy[i]["say"]) for i in g]) if len(g) > 1 else []
        for sid, x in zip(g, np.split(au.samples, cuts)):
            write_wav(raw(sid), x, au.sr)
            ready(sid, Audio(x, au.sr))

    for i in todo:
        if i not in fresh:
            ready(i, Audio(*read_wav(raw(i))))
    if fresh:
        prov.synth_scenes([{"id": g[0], "text": script(g), "seed": seeds[g[0]]} for g in runs], made)
    gone = [i for i in spoken if i not in entries or not wav(i).exists()]
    if gone:
        print(f"Still to make: {', '.join(gone)}")
        return
    sr = read_manifest(a.slug)["sampleRate"]
    total = concat_voice(a.slug, scenes, entries, sr)
    write_manifest(a.slug, name, prov.voice, sr, entries, scenes)
    print(f"\nTotal {int(total // 60)}:{total % 60:04.1f}. Listen: videos/{a.slug}/audio/voice.wav")
    wrong = [f"  {i}: {'; '.join(entries[i]['faults'])}" for i in spoken if entries[i].get("faults")]
    print("Sound check FAILED, fix before anyone listens:\n" + "\n".join(wrong) if wrong else "Sound check OK: no noise behind the voice, no long pauses, no empty edges, no clipping.")
    if unclear:
        print("Listen to these words, the speech check didn't hear them clearly:\n" + "\n".join(unclear))


def cmd_synth(a) -> None:
    name, cfg = load_config(a.provider)
    if reads_copy(name):
        return synth_scenes(a, name, cfg)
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
        entry = {"id": sid, "file": f"audio/scenes/{sid}.wav", "duration": round(len(audio) / sr, 3), "env": envelope(audio, sr), "sentences": timing, "key": key}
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
        entries[sid] = {"id": sid, "file": f"audio/scenes/{sid}.wav", "duration": round(dur, 3), "env": envelope(x, sr), "sentences": timing}
        print(f"  {sid}: {dur:.1f}s")
    write_manifest(a.slug, "recorded", "self", sr_out, entries, scenes)
    total = concat_voice(a.slug, scenes, entries, sr_out)
    print(f"\nImported {len(clips)} scene(s). Total {int(total // 60)}:{total % 60:04.1f}. Listen: videos/{a.slug}/audio/voice.wav")


def cmd_say(a) -> None:
    name, cfg = load_config(a.provider)
    if a.voice:
        cfg = {**cfg, "voice": a.voice}
    prov = get_provider(name, cfg)
    if reads_copy(name):
        bad = [p for p in voicecopy.problems({"id": "say", "vo": a.text}, {"say": {"vo": a.text, "say": a.text}}) if "cue" in p or "Latin" in p or "..." in p]
        if bad:
            raise SystemExit("\n".join(bad))
        out = Path(a.out) if a.out else ROOT / "out" / "say.wav"
        prov.synth_scenes([{"id": "say", "text": a.text, "seed": int(cfg.get("seed", 7))}], lambda _, au: write_wav(out, finish(au.samples, au.sr, cfg)[0], au.sr))
        print("Wrote", out)
        return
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
