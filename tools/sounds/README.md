# Sound effects and music

Every file in `public/sounds/` except `sting.mp3` and `end-theme.mp3` is made in code by `make.py`. Nothing is downloaded or sampled, so no licence or Content ID match to worry about. `python3 tools/sounds/make.py` makes them all again (15 s); add a name to make one.

| Effects (`.mp3`) | |
|---|---|
| Phone | `ring`, `buzz`, `message` |
| Cricket | `bat`, `bounce`, `whistle` (no-ball), `cheer`, `flip` (scoreboard), `chalk` |
| Money | `coin`, `coins`, `cash` |
| Home | `bangles` (aunty), `clasp` (her handbag), `doorbell`, `bite` |
| Paper | `pen` (highlighter on a clause), `strike`, `stamp`, `paper` |
| Door | `knock`, `bang`, `door`, `steps` |
| Feeling | `boom`, `riser`, `womp`, `shimmer`, `scratch`, `drumroll`, `dhol` |
| Small | `tick` (right answer), `tap` (a line appears), `whoosh` |

| Beds (`.wav`, they loop) | |
|---|---|
| Rooms | `gully` (birds, a far-off game), `night` (crickets), `shop` (far-off talk, horns, a till, demo phones), `office` (keys), `callcentre` |
| Music | `tension`, `threat` |

## In scenes.json
- `sounds` on a scene: `{"src": "sounds/bat.mp3", "at": "w:free", "volume": 0.3}`. `until` cuts it short, `fadeIn`/`fadeOut` in seconds.
- `beds` on the video run under several scenes (long video only): `{"src": "sounds/gully.wav", "volume": 0.2, "from": {"scene": "s15"}, "to": {"scene": "s23"}}`.

## Rules (Nikhil, 31 Dec 2026)
- A sound only when something happens on screen. Music only where tension builds.
- Always below the voice: effects 0.15 to 0.35, up to 0.5 in a gap between words, rooms about 0.2, music about 0.2.
- Nothing at all before and under a big line. The silence is the effect.
- No steady air or hum in a room sound: it is heard as a fan behind the voice, which he has already sent back once.
