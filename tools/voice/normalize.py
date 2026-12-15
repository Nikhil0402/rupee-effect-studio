"""Turns script VO into what the TTS engine should read: dictionary first, then numbers to words."""
import json
import re
from pathlib import Path

from .numbers import speak_numbers

DICT_PATH = Path(__file__).with_name("pronunciations.json")


def load_dictionary(provider: str = "") -> dict:
    raw = json.loads(DICT_PATH.read_text(encoding="utf-8"))
    d = {k: v for k, v in raw.items() if not k.startswith("_")}
    d.update(raw.get("_providers", {}).get(provider, {}))
    return d


def apply_dictionary(text: str, d: dict) -> str:
    # longest keys first so "EMIs" wins over "EMI"
    for k in sorted(d, key=len, reverse=True):
        if k == d[k]:
            continue
        pat = r"(?<![\w&])" + re.escape(k) + r"(?![\w&])"
        text = re.sub(pat, d[k], text)
    return text


def clean(text: str) -> str:
    text = text.replace("—", ", ").replace("–", " to ").replace("…", "...")
    text = re.sub(r"[\[\]{}<>*_#]", "", text)          # stray markdown or brackets
    text = text.replace("&", " and ")
    text = re.sub(r"(?<=\w)/(?=\w)", " or ", text)  # GST/taxes -> GST or taxes
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def normalize(text: str, provider: str = "") -> str:
    d = load_dictionary(provider)
    text = text.replace("×", " times ").replace("=", " equals ")
    text = speak_numbers(text)
    text = apply_dictionary(text, d)
    text = clean(text)
    return text


SENT_SPLIT = re.compile(r"(?:(?<=[.!?])|(?<=[.!?][\"”’']))\s+(?=[A-Z0-9\"“‘(])")


def sentences(text: str) -> list[str]:
    parts = [p.strip() for p in SENT_SPLIT.split(text.strip()) if p.strip()]
    return parts or ([text.strip()] if text.strip() else [])
