"""The voice copy: videos/<slug>/voice.json, the Devanagari text the clone reads.

  { "s01": { "vo": "Bill aaya. Ek lakh!", "say": "बिल आया। [shocked] एक लाख!" }, ... }

`vo` is the Roman line it was written from, so an edited script shows up as stale. `say` has exactly one Devanagari
word for every Roman word, in the same order. That is what lets captions and "at": "w:word" stay in Roman.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

CUE_OK = re.compile(r"[a-z]+(,? [a-z]+){0,8}")  # an acting note in plain English: "shocked", "very excited, loud", "building panic, faster and faster"
CUE = re.compile(r"\[([^\]]*)\]")
WORD = re.compile(r"\S*\w\S*")


def passages(ids: list[str], copy: dict) -> list[list[str]]:
    """Scenes voiced in one go: `"join": true` carries on in the same breath as the scene before."""
    out: list[list[str]] = []
    for i in ids:
        if out and copy[i].get("join"):
            out[-1].append(i)
        else:
            out.append([i])
    return out


def words(text: str) -> list[str]:
    """Spoken words only: no cues, no lone punctuation."""
    return WORD.findall(CUE.sub(" ", text))


def squash(text: str) -> str:
    return " ".join(text.split())


def load(video: Path) -> dict:
    p = video / "voice.json"
    if not p.exists():
        raise SystemExit(f"{p} is missing. The voice-producer writes it from the approved script (format: tools/voice/README.md).")
    return json.loads(p.read_text(encoding="utf-8"))


def problems(scene: dict, copy: dict) -> list[str]:
    c = copy.get(scene["id"])
    if not c or not c.get("say", "").strip():
        return ["no voice copy"]
    out, say = [], c["say"]
    if squash(c.get("vo", "")) != squash(scene["vo"]):
        out.append("the script line changed after this voice copy was written")
    bad = [t for t in CUE.findall(say) if not CUE_OK.fullmatch(t)]
    if bad:
        out.append(f"unclear cue(s) {bad}; use a few plain lower-case English words")
    if re.search(r"\][\s]*\[[^\]]*\]\s*ई-एम-आई", say):
        out.append("two cues right before ई-एम-आई: the clone swallows its start")
    body = CUE.sub(" ", say)
    if re.search(r"[A-Za-z0-9₹%]", body):
        out.append("has Latin letters, digits or symbols; write everything in Devanagari words")
    if "..." in body or "…" in body:
        out.append('has "...", which makes long pauses')
    a, b = words(scene["vo"]), words(say)
    if len(a) != len(b):
        i = next((i for i, (x, y) in enumerate(zip(a, b)) if x[-1] in ".!?" and y[-1] not in ".!?।"), min(len(a), len(b)) - 1)
        out.append(f"{len(a)} Roman words but {len(b)} Devanagari words; look near \"{a[max(0, i - 1)]} {a[i]}\"")
    return out
