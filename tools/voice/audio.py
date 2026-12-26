"""Small audio helpers (numpy only): trim, silence, resample, level, word timing estimates."""
from __future__ import annotations

import re
from pathlib import Path

import numpy as np


def to_mono(x: np.ndarray) -> np.ndarray:
    return x.mean(axis=1).astype(np.float32) if x.ndim > 1 else x.astype(np.float32)


def resample(x: np.ndarray, sr: int, target: int) -> np.ndarray:
    if sr == target:
        return x
    n = int(round(len(x) * target / sr))
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


def frame_db(x: np.ndarray, sr: int, win: float = 0.02) -> np.ndarray:
    hop = max(1, int(sr * win))
    n = len(x) // hop
    if n == 0:
        return np.array([-120.0])
    frames = x[: n * hop].reshape(n, hop)
    rms = np.sqrt((frames ** 2).mean(axis=1) + 1e-12)
    return 20 * np.log10(rms)


def trim(x: np.ndarray, sr: int, thresh_db: float = -45, pad: float = 0.05) -> np.ndarray:
    db = frame_db(x, sr)
    hop = int(sr * 0.02)
    voiced = np.where(db > thresh_db)[0]
    if not len(voiced):
        return x
    a = max(0, voiced[0] * hop - int(pad * sr))
    b = min(len(x), (voiced[-1] + 1) * hop + int(pad * sr))
    return x[a:b]


def silences(x: np.ndarray, sr: int, min_len: float = 0.5, thresh_db: float = -42) -> list[tuple[float, float]]:
    """(start, end) seconds of every silence longer than min_len."""
    db = frame_db(x, sr)
    quiet = db < thresh_db
    out, start = [], None
    for i, q in enumerate(quiet):
        if q and start is None:
            start = i
        elif not q and start is not None:
            if (i - start) * 0.02 >= min_len:
                out.append((start * 0.02, i * 0.02))
            start = None
    return out


def level(x: np.ndarray, target_db: float = -18.0, peak: float = 0.95) -> np.ndarray:
    """Bring speech RMS to target (final loudness is done on the mix with ffmpeg loudnorm)."""
    db = frame_db(x, 24000)
    voiced = db[db > -45]
    if not len(voiced):
        return x
    cur = 20 * np.log10(np.mean(10 ** (voiced / 20)))
    y = x * (10 ** ((target_db - cur) / 20))
    return limit(y, peak).astype(np.float32)


def limit(x: np.ndarray, peak: float, hold: int = 480) -> np.ndarray:
    """Turn down only the moments that are too loud (a laugh, a shout), so one peak can't make its whole scene quieter."""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    need = np.minimum(1.0, peak / np.maximum(np.abs(x), 1e-9)).astype(np.float64)
    if need.min() >= 1:
        return x
    # the lowest gain needed nearby, averaged over a shorter window: smooth, and never above what a peak needs
    return x * np.minimum(uniform_filter1d(minimum_filter1d(need, 2 * hold + 1), hold), need)


def estimate_words(text: str, start: float, end: float) -> list[dict]:
    """Spread words over a sentence by character length. Good to ~0.3 s; enough to cue a layer."""
    words = re.findall(r"\S+", text)
    if not words:
        return []
    weights = np.array([len(re.sub(r"\W", "", w)) + 1.5 for w in words], dtype=float)
    edges = start + (end - start) * np.concatenate([[0], np.cumsum(weights) / weights.sum()])
    return [{"w": re.sub(r"^[^\w₹]+|[^\w%]+$", "", w), "start": round(float(edges[i]), 3), "end": round(float(edges[i + 1]), 3)} for i, w in enumerate(words)]


def cap_pauses(x: np.ndarray, sr: int, longest: float = 0.35) -> np.ndarray:
    """Shorten every pause to at most `longest` seconds, with a tiny crossfade so the cut can't click."""
    fade = int(0.01 * sr)
    out, pos = [], 0
    # the clone's pauses carry a little room noise and breath, so "quiet" is measured from the voice's own level
    quiet = float(np.percentile(frame_db(x, sr), 90)) - 18
    for a, b in silences(x, sr, longest + 0.04, quiet):
        cut0, cut1 = int((a + longest / 2) * sr), int((b - longest / 2) * sr)
        if cut1 - cut0 <= fade:
            continue
        ramp = np.linspace(1, 0, fade, dtype=np.float32)
        out += [x[pos:cut0], x[cut0:cut0 + fade] * ramp + x[cut1 - fade:cut1] * ramp[::-1]]
        pos = cut1
    return np.concatenate(out + [x[pos:]]) if out else x


DEEP_FILTER = Path(__file__).resolve().parents[2] / "models" / "deep-filter"  # DeepFilterNet, downloaded by npm run setup:drama3


def denoise(x: np.ndarray, sr: int) -> np.ndarray:
    """Remove the room or fan noise the clone copies from the voice sample.

    DeepFilterNet cleans the speech. It also takes out some laughs, breaths and whispers, so where it cut something that is
    clearly louder than the noise, a gentle subtraction of the measured noise is used instead."""
    import subprocess
    import tempfile
    import librosa
    import soundfile as sf
    from scipy.ndimage import gaussian_filter1d, uniform_filter
    if not DEEP_FILTER.exists():
        raise SystemExit("The noise cleaner is missing. Run: npm run setup:drama3")
    raw = librosa.resample(x.astype(np.float32), orig_sr=sr, target_sr=48000)
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "x.wav"
        sf.write(str(src), np.concatenate([raw, np.zeros(4800, dtype=np.float32)]), 48000, subtype="FLOAT")  # the filter drops the last 30 ms
        r = subprocess.run([str(DEEP_FILTER), "-D", "-o", str(Path(tmp) / "out"), str(src)], capture_output=True)
        if r.returncode:
            raise SystemExit("The noise cleaner failed: " + r.stderr.decode()[-400:])
        clean = sf.read(str(Path(tmp) / "out" / "x.wav"), dtype="float32")[0][:len(raw)]
    fft = {"n_fft": 2048, "hop_length": 480}
    a, d = librosa.stft(raw, **fft), librosa.stft(clean, **fft)
    power = np.abs(a) ** 2
    db = 10 * np.log10(power.sum(0) + 1e-12)
    noise = power[:, db <= np.percentile(db, 8)].mean(1, keepdims=True)
    gentle = a * np.clip(1 - 1.6 * noise / np.maximum(uniform_filter(power, (5, 5)), 1e-12), 0.08, 1)
    cut = db - 10 * np.log10((np.abs(d) ** 2).sum(0) + 1e-12)
    keep = np.clip((cut - 3) / 4, 0, 1) * np.clip((db - 10 * np.log10(noise.sum() + 1e-12) - 9) / 5, 0, 1)
    keep = np.clip(gaussian_filter1d(keep, 3), 0, 1)
    y = librosa.istft(d * (1 - keep) + gentle * keep, hop_length=480, length=len(raw))
    y = librosa.resample(y, orig_sr=48000, target_sr=sr)
    return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)].astype(np.float32)


def polish(x: np.ndarray, sr: int, tempo: float = 1.07) -> np.ndarray:
    """The finish of the approved clip: slightly faster, a little presence, gentle compression. Needs ffmpeg."""
    import subprocess
    chain = f"highpass=f=70,atempo={tempo},equalizer=f=3500:t=q:w=1.0:g=2.5,equalizer=f=250:t=q:w=1.0:g=-1.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", chain, "-f", "f32le", "-ar", str(sr), "-ac", "1", "-"],
                       input=x.astype(np.float32).tobytes(), capture_output=True)
    if r.returncode:
        raise SystemExit("ffmpeg failed on the voice: " + r.stderr.decode()[-400:])
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def envelope(x: np.ndarray, sr: int, fps: int = 30) -> str:
    """Voice level per video frame as digits 0-9, for mouth movement."""
    hop = sr / fps
    v = np.array([np.sqrt(np.mean(x[int(i * hop): int((i + 1) * hop)] ** 2) + 1e-12) for i in range(int(len(x) / hop))])
    top = np.percentile(v, 92) if len(v) else 1
    return "".join(str(int(d)) for d in np.clip((v / max(top, 1e-6)) ** 0.8 * 8.5 - 0.6, 0, 9))
