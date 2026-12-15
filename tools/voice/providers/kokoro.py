"""Kokoro-82M via kokoro-onnx: Apache-2.0 weights, runs on CPU (~4x faster than real time on 4 cores)."""
from __future__ import annotations

from pathlib import Path

import numpy as np

from .base import Audio, Provider

ROOT = Path(__file__).resolve().parents[3]


class KokoroProvider(Provider):
    name = "kokoro"

    def __init__(self, config: dict):
        super().__init__(config)
        try:
            from kokoro_onnx import Kokoro
        except ImportError as e:  # pragma: no cover
            raise SystemExit("kokoro-onnx is not installed. Run: npm run setup:voice") from e
        model = ROOT / config.get("model", "models/kokoro-v1.0.onnx")
        voices = ROOT / config.get("voices", "models/voices-v1.0.bin")
        if not model.exists() or not voices.exists():
            raise SystemExit(f"Kokoro model files missing ({model.name}, {voices.name}). Run: npm run setup:voice")
        self.k = Kokoro(str(model), str(voices))

    def cache_key(self) -> str:
        return super().cache_key() + f"|{self.config.get('lang', 'en-us')}|{self.config.get('model', 'kokoro-v1.0')}"

    def voices(self) -> list[str]:
        return sorted(self.k.get_voices())

    def synth(self, text: str) -> Audio:
        samples, sr = self.k.create(text, voice=self.voice or "am_michael", speed=float(self.config.get("speed", 1.0)), lang=self.config.get("lang", "en-us"))
        return Audio(np.asarray(samples, dtype=np.float32), int(sr))
