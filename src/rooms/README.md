# 3D rooms

The locked look (Bible §9): Nikhil and Rahul in 3D rooms, one slow camera, no cuts inside a take. Each scene in `scenes.json` can have a `room`. Layers (₹ meter, clause card, phone) and captions sit on top, so changing a text never re-renders a room.

```json
"room": {
  "set": "flat", "time": "night",
  "camera": [{ "shot": "wide" }, { "at": "w:minimum", "shot": "mid:rahul@left" }],
  "cast": {
    "rahul":  [{ "mark": "sofa", "pose": "phone", "look": "phone" }, { "at": "w:lakh", "expr": "shock", "look": "camera" }],
    "nikhil": [{ "mark": "off-right", "look": "rahul" }, { "at": 0.2, "mark": "beside" }]
  },
  "mood": [{ "at": "w:khatam", "cold": 0.6 }]
}
```

`at` is seconds from the scene start or `"w:word"`, as for layers. A key changes only what it names; the rest carries on.

## Sets

| `set` | What | `time` | Marks (`sit` = a seat) | Named shots |
|---|---|---|---|---|
| `flat` | Rahul's flat: sofa, big window, lamp, chai | `night`, `day`, `evening` | `sofa` (sit), `sofa-right` (sit), `beside`, `rug`, `rug-left`, `by-table`, `window`, `off-left`, `off-right` | `wide`, `sofa`, `lamp`, `window`, `pair-left`, `pair-right`, `seats-left`, `seats-left-far` |
| `phone-shop` | Mobile shop: glass counter, lit shelves, offer posters | `day`, `evening` | `behind-counter`, `behind-counter-left`, `behind-counter-right`, `customer`, `asking`, `front`, `left`, `right`, `door`, `row-1` to `row-4`, `off-left`, `off-right` | `wide`, `counter`, `shelves`, `posters`, `stage` and `stage-close` (top half free for a wide card), `pair-right`, `row-start`, `row-end` |
| `drawing-room` | The rishte wali aunty's drawing room: carved sofa for three, laddoos, show-cabinet, photos of couples | `day`, `evening` | `seat-left`, `seat-mid`, `seat-right` (sit), `left`, `front`, `right`, `off-left`, `off-right` | `wide`, `trio`, `stage` and `stage-close` (top half free for a wide card), `pair-left` (`left` + `seat-left`), `pair-right` (`seat-right` + `right`), `seats-left` (`seat-left` + `seat-mid`), `photos` |
| `app-lane` | A market lane of four loan-app stalls with string lights | `evening`, `day` | `stall-1` to `stall-4` (behind the counters), `lane-left`, `lane`, `lane-right`, `off-left`, `off-right` | `wide`, `row-left`, `row-right`, `stage` (top half free), `signs` |
| `gully` | A gully turned into a cricket pitch: four chalk lines, brick stumps, painted scoreboard, balconies, third-umpire cabin | `day`, `evening` | `bowler`, `bowler-line`, `over-line`, `bowler-far`, `bowler-2`, `batsman`, `umpire`, `umpire-left`, `umpire-right`, `mid`, `mid-left`, `row-1` to `row-3`, `slip`, `chalker`, `board-left`, `board-right`, `bench-1` to `bench-3` (sit), `balcony-1` to `balcony-4`, `cabin-left`, `off-left`, `off-right` | `wide`, `stage` (top half free), `pitch`, `lines`, `board`, `board-close`, `umpire-view`, `cabin`, `balconies`, `spectators` |
| `front-door` | The flat's front door cut open: Rahul's side on the left, corridor and stairs on the right | `day`, `night` | `inside`, `inside-left`, `inside-far`, `outside`, `outside-right`, `at-line`, `landing-1`, `landing-2`, `corridor-1`, `corridor-2`, `corridor-in`, `corridor-in2`, `off-left`, `off-right`, `off-right-back` | `wide`, `stage` (top half free), `door`, `corridor`, `outside` |
| `loan-desk` | A small home-loan office: desk, model house, credit report standing on it | `day` | `officer` (sit), `customer`, `customer-far`, `desk-front`, `side`, `off-left`, `off-right` | `wide`, `page`, `desk-left` |

## Moving parts
Some sets have parts that move. `props` on the room gives each one a list of `{at, to, over}`: go to `to`, taking `over` seconds.
- `flat`: `clock` (hour, 0 to 24).
- `gully`: `lines` (all four chalk lines, 0 to 1) or `line1` to `line4` (one each, 0 to 1), `live` (1 to 4 = that line glows yellow), `ballx`/`bally`/`ballz` (metres; `ballx` 99 hides the ball), `net` (spectators' net, 0 to 1), `cabin` (third-umpire screen).
- `front-door`: `door` (0 shut, 1 open), `line4`.
- `loan-desk`: `page` (the credit report: 0 lying, 1 standing, -1 not there).

`board` on the room fills the gully scoreboard; rows flip when they change: `"board": [{"title": "SETTLEMENT", "rows": [["BANK", ""]]}, {"at": "w:saath", "title": "SETTLEMENT", "rows": [["BANK", "₹60,000", "fix"]]}]`. Four rows at most.

## Camera
- `wide` or another named shot of the set.
- `close:`, `mid:` or `full:` + a character, for example `mid:rahul`. Add `@left` or `@right` to put them on that side and leave the other side free for a graphic.
- `pair-left` / `pair-right`: two people on one side, the other half free for a card.
- `two`: everyone in the room.
- `{ "pos": [x, y, z], "look": [x, y, z] }` in metres, only when nothing else works.
- The camera glides from one key to the next for the whole time between them. Leave 2 seconds or more per move; QA fails anything faster than 1.3 m/s.
- 9:16 (Shorts) is framed on its own from the same keys: faces sit just below the middle, the card goes above them, captions below. Add `"tall": "two"` or `"tall": "mid:rahul"` to a camera key when the 9:16 version needs another shot; a `pos`/`look` key becomes `two`. Look at stills of every Shorts scene before rendering with `--tall`.

## Cast
- `rahul`, `nikhil`, `shopkeeper`, `person1`, `person2`, `aunty` (the rishte wali aunty; `aunty2` to `aunty4` are the same drawing in other sarees), `lender` (suit), `delivery` (pizza cap), `agent`, `agent2`, `agent3` (recovery agents in ties), `mummy`, `boss`, `friend`.
- `size`: draws a character smaller or larger (1 = normal).
- `mark`: a new mark makes them walk there. Start at an `off-` mark to walk in. Sitting down and standing up aren't animated: start a new scene without `continue`.
- `pose`: `rest`, `relax`, `phone`, `point-left`, `point-right`, `explain`, `explain-left`, `shrug`, `counter`, `hold`, `show`, `show-left`, `balance`, `wave`, `namaste`, `call`, `stop`, `cheer`, `dance`, and for cricket `bat`, `bat-up`, `bowl`, `no-ball`, `free-hit`. Someone seated and at `rest` puts their hands on their lap. Left and right are as seen on screen.
- `expr`: `neutral`, `happy`, `shock`, `worry`, `smug`, `point` (talking to you).
- `look`: `camera`, `phone`, `left`, `right`, `up`, `down`, or a character's name.
- `hold` / `holdLeft`: something in the hand on screen right / left: `box`, `slip`, `book`, `bag`, `notes`, `calc`, `cup`, `pizza` (`pizza:2` = two slices missing), `scroll` (KFS as a kundli), `frame` (a photo of notes), `handbag`, `handbag-open`, `suitcase`, `apr`, `bat` (`bat:150` turns it), `ball`, `gift`, `stamp`, `idcard`, `letter`, `receipt`, `report`, `tiffin` (`tiffin:1` = one roti gone), `thali`, `popcorn`, `laptop`, `sweets`, `wallet`, `shaadi`, `hat`, `cap`, `chalk`. `bag:1.4` is bigger, `""` puts it away. Goes with the poses `hold`, `show`, `show-left`, `balance`.
- `wear`: `sunglasses`, `hat` (umpire), `cap`, `safa`, `pads`, joined with `+` (`"hat+sunglasses"`); `""` takes everything off.
- `shade: true` shows only an outline, for someone we don't know yet.
- `hide: true` takes them out.
- `speaker` on the room says whose mouth follows the voice: `nikhil` (default), another character, or `none`. A list switches it: `[{"who": "none"}, {"at": "w:sir", "who": "shopkeeper"}]`.
- `tags` on the room puts a name above a person; `flows` sends money from one person to another. Both follow the camera and never need a new clip:
  `"tags": [{"who": "person1", "text": "Bank", "at": "w:bank"}]`, `"flows": [{"from": "person1", "to": "shopkeeper", "text": "₹1,00,000"}]`

## Takes
`"continue": true` joins a scene to the one before it: the same room, with people and camera carrying on from where they were. Without it the scene starts with a clean cut. A change in one scene of a take re-renders the whole take, so keep takes under about 40 seconds.

## Rendering
`npm run render:rooms -- <slug>` makes the clips (`videos/<slug>/rooms/`, git-ignored). `render:preview`, `render:long` and `render:shorts` run it for you. Only changed scenes are rendered again. `npm run studio` shows changed rooms live, without a clip.

## Adding a set
1. Build it in `sets/<name>.js` from `parts.js`. New furniture goes into `parts.js`, so the next room can use it too.
2. Add its marks and shots to `sets/layouts.js` and the builder to `sets/index.js`.
3. Add a row to the table above.
4. Check stills of every named shot, in 16:9 and 9:16.

The back wall is at `z = -depth`, the front is open, and people are about 1.6 m tall. Walls and floors in mid tones work best: near-white ones blow out. Names and offers on signs are always made up. Likely next: bank branch, office, hospital, street with a chai stall, call centre, vehicle showroom, 1990s home and market.

## Files
`plan.js` works out where everyone is (no drawing; QA uses it too) · `stage.js` draws a moment · `cast.js` character cards · `chars.js` the v2 character drawings · `engine.js` renderer and colour · `RoomView.tsx` Remotion side.
