"""Provider interface. A provider turns one sentence of normalised text into mono float32 audio."""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np


@dataclass
class Audio:
    samples: np.ndarray  # mono float32, -1..1
    sr: int


class Provider:
    name = "base"
    scene_batch = False  # True: reads whole scenes from voice.json through synth_scenes()

    def __init__(self, config: dict):
        self.config = config

    @property
    def voice(self) -> str:
        return self.config.get("voice", "")

    def cache_key(self) -> str:
        """Anything that changes the sound must be in here (voice, speed, model)."""
        return f"{self.name}|{self.voice}|{self.config.get('speed', 1.0)}"

    def synth(self, text: str) -> Audio:  # pragma: no cover
        raise NotImplementedError


def get_provider(name: str, config: dict) -> Provider:
    name = name.lower()
    if name == "kokoro":
        from .kokoro import KokoroProvider
        return KokoroProvider(config)
    if name == "drama3":
        from .drama3 import Drama3Provider
        return Drama3Provider(config)
    if name == "azure":
        from .azure import AzureProvider
        return AzureProvider(config)
    raise SystemExit(f"Unknown voice provider '{name}'. Known: drama3, kokoro, azure (or use `import` for recorded audio).")
