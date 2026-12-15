"""Azure AI Speech (en-IN neural voices) over REST. Free tier F0 has a monthly character allowance;
check current limits and terms before relying on it. Needs AZURE_SPEECH_KEY and AZURE_SPEECH_REGION.
Untested in the build environment (no key): run `npm run voice -- say "..." --provider azure` first."""
from __future__ import annotations

import io
import os
import urllib.request
from xml.sax.saxutils import escape

import numpy as np

from .base import Audio, Provider


class AzureProvider(Provider):
    name = "azure"

    def __init__(self, config: dict):
        super().__init__(config)
        self.key = os.environ.get("AZURE_SPEECH_KEY")
        self.region = os.environ.get("AZURE_SPEECH_REGION")
        if not self.key or not self.region:
            raise SystemExit("Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION (e.g. centralindia) in .env or your shell.")

    def synth(self, text: str) -> Audio:
        import soundfile as sf

        voice = self.voice or "en-IN-PrabhatNeural"
        rate = f"{int((float(self.config.get('speed', 1.0)) - 1) * 100):+d}%"
        ssml = (
            f"<speak version='1.0' xml:lang='en-IN'><voice name='{voice}'>"
            f"<prosody rate='{rate}'>{escape(text)}</prosody></voice></speak>"
        )
        req = urllib.request.Request(
            f"https://{self.region}.tts.speech.microsoft.com/cognitiveservices/v1",
            data=ssml.encode("utf-8"),
            headers={
                "Ocp-Apim-Subscription-Key": self.key,
                "Content-Type": "application/ssml+xml",
                "X-Microsoft-OutputFormat": "riff-24khz-16bit-mono-pcm",
                "User-Agent": "rupee-effect-studio",
            },
        )
        with urllib.request.urlopen(req, timeout=60) as r:
            data, sr = sf.read(io.BytesIO(r.read()), dtype="float32")
        if data.ndim > 1:
            data = data.mean(axis=1)
        return Audio(np.asarray(data, dtype=np.float32), int(sr))
