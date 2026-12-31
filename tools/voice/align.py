"""Finds when each word is spoken, by listening to the audio with Whisper and matching it to the voice copy."""
from __future__ import annotations

import re
import unicodedata
from difflib import SequenceMatcher

import numpy as np

_model = None


def _listen(x: np.ndarray, sr: int) -> list[tuple[str, float, float]]:
    global _model
    import librosa
    from faster_whisper import WhisperModel
    _model = _model or WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = _model.transcribe(librosa.resample(x, orig_sr=sr, target_sr=16000), language="hi", word_timestamps=True, condition_on_previous_text=False)
    out = [(w.word, float(w.start), float(w.end)) for s in segs for w in s.words]
    _model = None  # give the memory back: the voice clone needs all of it, or it keeps reading its model from disk again
    return out


def _key(w: str) -> str:
    w = unicodedata.normalize("NFD", w).replace("\u093c", "")  # फ़ = फ
    return re.sub(r"[^\u0900-\u0963]", "", w)


def match(say: list[str], heard: list[tuple[str, float, float]], roman: list[str] | None = None) -> list[int | None]:
    """For each written word, the index of the heard word it matches, in order (None = not heard clearly).
    Whisper sometimes writes an English word in English letters ("policy"): that is compared with the Roman script."""
    n, m, GAP = len(say), len(heard), -0.35
    a, b = [_key(w) for w in say], [_key(w[0]) for w in heard]
    low = lambda w: re.sub(r"[^a-z]", "", w.lower())
    ra, rb = [low(w) for w in roman or [""] * n], [low(w[0]) for w in heard]
    S = np.zeros((n + 1, m + 1)); S[:, 0] = np.arange(n + 1) * GAP; S[0, :] = np.arange(m + 1) * GAP
    sim = np.array([[SequenceMatcher(None, *((p, q) if q or not s else (r, s))).ratio() - 0.4 for q, s in zip(b, rb)] for p, r in zip(a, ra)]).reshape(n, m)
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            S[i, j] = max(S[i - 1, j - 1] + sim[i - 1, j - 1], S[i - 1, j] + GAP, S[i, j - 1] + GAP)
    out, i, j = [None] * n, n, m
    while i and j:
        if S[i, j] == S[i - 1, j - 1] + sim[i - 1, j - 1]:
            i, j = i - 1, j - 1
            out[i] = j if sim[i, j] > 0 else None
        elif S[i, j] == S[i - 1, j] + GAP:
            i -= 1
        else:
            j -= 1
    return out


def split_points(x: np.ndarray, sr: int, parts: list[list[str]]) -> list[int]:
    """Where to cut one take into scenes: the quietest moment between the last word of a scene and the first of the next."""
    say = [w for p in parts for w in p]
    timed, _ = time_words(x, sr, say, say)
    hop, cuts, n = int(0.01 * sr), [], 0
    db = 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(6 * hop) / (6 * hop), "same"))[::hop] + 1e-9)
    for p in parts[:-1]:
        n += len(p)
        a, b = int((timed[n - 1]["end"] - 0.25) * 100), int((timed[n]["start"] + 0.25) * 100)
        a = max(a, int(timed[n - 1]["start"] * 100), 0)
        b = max(b, a + 5)
        w = db[a:b]
        low = np.flatnonzero(w <= w.min() + 3)  # the middle of the quietest stretch
        runs = np.split(low, np.flatnonzero(np.diff(low) > 1) + 1)
        r = max(runs, key=len)
        cuts.append(int((a + (r[0] + r[-1]) / 2) * hop))
    return cuts


def time_words(x: np.ndarray, sr: int, say: list[str], roman: list[str]) -> tuple[list[dict], list[str]]:
    """Returns ([{w, start, end}] with the Roman words, [Devanagari words that were not heard clearly])."""
    heard, dur = _listen(x, sr), len(x) / sr
    hit = match(say, heard, roman)
    spans: list = [heard[h][1:] if h is not None else None for h in hit]
    used = {h for h in hit if h is not None}
    for i, h in enumerate(hit):  # "नो-बॉल" heard as two words and matched to the second: start at the first
        if h and h - 1 not in used and "-" in say[i] and _key(heard[h - 1][0] or "") and _key(say[i]).startswith(_key(heard[h - 1][0])) or h and h - 1 not in used and "-" in roman[i] and re.sub("[^a-z]", "", heard[h - 1][0].lower()) == roman[i].lower().split("-")[0]:
            spans[i] = (heard[h - 1][1], spans[i][1])
    i = 0
    while i < len(spans):  # share the time between known neighbours among words Whisper misheard
        if spans[i] is None:
            j = i
            while j < len(spans) and spans[j] is None:
                j += 1
            a = spans[i - 1][1] if i else 0.0
            b = max(a, spans[j][0] if j < len(spans) else dur)
            edges = a + (b - a) * np.concatenate([[0], np.cumsum([len(w) + 1 for w in say[i:j]]) / sum(len(w) + 1 for w in say[i:j])])
            spans[i:j] = list(zip(edges[:-1], edges[1:]))
            i = j
        i += 1
    clean = lambda w: re.sub(r"^[^\w₹]+|[^\w%]+$", "", w)
    return [{"w": clean(r), "start": round(float(s), 3), "end": round(float(e), 3)} for r, (s, e) in zip(roman, spans)], [w for w, h in zip(say, hit) if h is None]
