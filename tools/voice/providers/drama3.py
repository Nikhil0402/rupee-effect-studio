"""Nikhil's voice clone in Fish Audio Drama 3 (audio.cpp, CPU). Needs ~16 GB of RAM, so it runs in a cloud thread, not on the laptop.

Unlike the other providers it reads whole scenes in Devanagari from voice.json (see voicecopy.py) and makes them in one batch,
because loading the 16 GB model takes much longer than starting a sentence.
"""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
import tempfile
from pathlib import Path

import numpy as np

from .base import Audio, Provider

ROOT = Path(__file__).resolve().parents[3]


class Drama3Provider(Provider):
    name = "drama3"
    scene_batch = True

    def __init__(self, config: dict):
        super().__init__(config)
        self.cli = ROOT / config["cli"]
        self.model = ROOT / config["model"]
        self.ref = Path(os.environ.get("RUPEE_VOICE_REF") or config["reference"])
        self.ref_text = self.ref.with_suffix(".txt")
        for p, what in ((self.cli, "audio.cpp"), (self.model, "the Drama 3 model")):
            if not p.exists():
                raise SystemExit(f"{what} is missing ({p}). In a cloud thread run: npm run setup:drama3")
        for p in (self.ref, self.ref_text):
            if not p.exists():
                raise SystemExit(f"Voice sample missing: {p}. It is kept in the project's shared files, never in git. Set RUPEE_VOICE_REF if it moved.")

    def cache_key(self) -> str:
        c = self.config
        ref = hashlib.sha1(self.ref.read_bytes() + self.ref_text.read_bytes()).hexdigest()[:12]
        return f"{self.name}|{c['model']}|{ref}"

    def synth_scenes(self, items: list[dict], on_ready) -> None:
        """items: [{id, text, seed}]. Calls on_ready(id, Audio) as soon as each one is finished, so a stop loses one at most.

        Some seeds crash the program ("nonfinite logits"): that one is tried again with other seeds and the rest carries on."""
        left, tries = [dict(it) for it in items], 0
        while left:
            before = len(left)
            left = self._batch(left, on_ready)
            tries = tries + 1 if len(left) == before else 1
            if left:
                if tries > 4:
                    raise SystemExit(f"Drama 3 keeps stopping at {left[0]['id']}. Finished scenes are kept. Log: {ROOT / 'out' / 'drama3.log'}")
                left[0]["seed"] += 101
                print(f"  {left[0]['id']}: crashed, trying seed {left[0]['seed']}", flush=True)

    def _batch(self, items: list[dict], on_ready) -> list[dict]:
        """One run of the program. Returns the items it didn't get to."""
        c = self.config
        ref_text = self.ref_text.read_text(encoding="utf-8").strip()
        with tempfile.TemporaryDirectory() as tmp:
            t = Path(tmp)
            seq = [{"id": it["id"], "text": it["text"], "voice_ref": str(self.ref.resolve()),
                    "options": {"reference_text": ref_text, "seed": it["seed"], "text_chunk_size": 600}} for it in items]
            (t / "requests.json").write_text(json.dumps(seq, ensure_ascii=False), encoding="utf-8")
            cache = ROOT / "models" / "drama3-cache"
            cache.mkdir(parents=True, exist_ok=True)
            cmd = [str(self.cli), "--task", "clon", "--family", "fish_drama3", "--backend", "cpu", "--threads", str(c.get("threads", os.cpu_count() or 4)),
                   "--model", str(self.model), "--request-sequence", str(t / "requests.json"), "--out-dir", str(t / "out")]
            for k, v in {"moe_cpu_expert_layers": 40, "moe_cpu_expert_mmap": "true", "fish_drama3.reuse_reference_prefill": "true",
                         "fish_drama3.prefill_cache_dir": cache, "fish_drama3.reference_cache_dir": cache}.items():
                cmd += ["--session-option", f"{k}={v}"]
            log = ROOT / "out" / "drama3.log"
            log.parent.mkdir(exist_ok=True)
            with log.open("w") as lf:
                proc = subprocess.Popen(cmd, stdout=lf, stderr=subprocess.STDOUT)
                pending = [it["id"] for it in items]
                try:
                    while pending:
                        done = proc.poll() is not None
                        # a file is complete once the next one exists or the program has ended
                        while pending and (t / "out" / f"{pending[0]}.wav").exists() and (done or (len(pending) > 1 and (t / "out" / f"{pending[1]}.wav").exists())):
                            on_ready(pending[0], self._read(t / "out" / f"{pending.pop(0)}.wav"))
                        if done:
                            break
                        try:
                            proc.wait(3)
                        except subprocess.TimeoutExpired:
                            pass
                finally:
                    if proc.poll() is None:
                        proc.terminate()
                        proc.wait()
            return [it for it in items if it["id"] in pending]

    @staticmethod
    def _read(p: Path) -> Audio:
        import soundfile as sf
        x, sr = sf.read(str(p), dtype="float32")
        return Audio(x.mean(axis=1) if x.ndim > 1 else np.asarray(x), int(sr))
