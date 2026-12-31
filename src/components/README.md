# Component catalogue

Every layer in `scenes.json` names one of these in `c` and passes `props`. Design sizes are in `registry.ts`; the layer renderer scales each component into its `slot`, so the same layer works in 16:9 and 9:16. Times inside props (`at`, `sweepAt`, …) are **seconds from the layer's own start**.

Tones: `"catch"` (yellow), `"fix"` (green), `"cost"` (red), `"neutral"` (paper). Max two accents on screen at once.

Slots (16:9 → 9:16): `full`, `center`, `left`, `right`, `top`, `bottom`, `lower-third`, `upper-left`, `upper-right`. In 9:16, `left`/`right` stack as top/bottom and captions sit at y≈1400–1650, so keep `lower-third` text short in Shorts or override with `"tall": {"slot": "top"}`.

| Component | Use | Props |
|---|---|---|
| `Headline` | Big line, hooks, reframes, section titles | `text`, `highlight` (phrase), `tone`, `sub`, `typed` (letter by letter), `strike` + `replace` (cross out, write correction), `size` (96), `align` |
| `ClauseCard` | Fine Print Scan "Highlight": real clause in mono on Paper | `text` (verbatim), `label` ("CLAUSE 1 · Processing fee"), `highlights` [phrases], `tone` (highlight colour), `border` (tone, e.g. `fix` for an RBI rule), `source`, `sweepAt`, `sweepGap`, `variant` (`card`/`letter`), `blurUntil` (letter: un-blur time), `fontSize` |
| `ClauseSide`, `ClauseWide` | `ClauseCard` shaped for the `left`/`right` slots and for `top` (readable on a phone) | as `ClauseCard`, plus `meaning`, `meaningAt`: the clause in one Hinglish line |
| `NoteCard`, `NoteWide` | The everyday card beside a person; rows arrive one at a time. `NoteWide` is for `top` | `title`, `rows` [{`text`, `value`, `tone`, `at`, `tick`, `strike`}], `note`, `noteAt`, `source`, `tone` (top line), `size` (54), `across` (rows side by side, for `NoteWide`), `ring` (countdown seconds for "pause and check"), `carryIn`/`carryOut` (the same card continues from or into the next scene) |
| `EndPanel` | End screen beside the characters, with an empty box for YouTube's next-video element | `title`, `next`, `subscribeAt` |
| `SourceTag` | Where it's from; the only place a bank name appears | `text`, `note` (e.g. "past offer, Jan–Feb 2026") |
| `SourceNote` | `SourceTag` as a narrow block for `upper-left`/`upper-right`, beside a board | `text`, `note`, `width`, `align` |
| `RupeeMeter` | Fine Print Scan "Calculate": counts up through steps | `steps` [{`value`, `at`, `label`}], `start`, `tone` (cost), `label` ("Cost #1"), `sign` ("+"/"−"), `formula` ("₹67,491 × 3% = ₹2,025"), `countSeconds` |
| `MoneyFlow` | "How the machine works" board | `nodes` [{`id`, `who`, `label`, `pose`, `tone`, `at`, `poseAt` [{at, pose}], `bag` ("₹4,420")}], `arrows` [{`from`, `to`, `label`, `tone`, `at`, `curve`}], `title` |
| `Character` | Rahul, salesperson, cashier, bank, shop, govt chair, lender, insurer, unknown | `who`, `pose` (`idle`/`talk`/`shock`/`happy`/`point`/`hidden`), `label`, `tone`, `flip`, `bob` |
| `SplitCompare` | Expected vs actual, option A vs B | `left`/`right` {`title`, `value`, `tone`, `lines`, `at`}, `verdict`, `verdictAt`, `vs` |
| `CostSlots` | "3 hidden costs" counter that fills | `title`, `count`, `filled` [{`label`, `value`, `tone`, `at`}], `lockLast` |
| `ChipRow` | Monthly drips, lists of ₹ | `chips` ["₹225", …], `total`, `tone`, `stagger`, `label` |
| `Drip` | Bucket filling | `drops`, `tone`, `label` |
| `PhoneMock` | Generic phone: `product`, `statement`, `search`, `message`, `portal` | `screen`, `title`, `price`, `sticker`, `lines` [{`text`, `amount`, `tone`, `at`, `glow`}], `query`, `body`, `tilt`, `glowLine` + `glowAt` (highlight one statement line), `carryIn`/`carryOut` |
| `OfferBanner` | A made-up loan offer on a phone screen; `*` is always yellow | `greeting`, `amount`, `amountAt`, `line`, `lineAt`, `button`, `source` |
| `OfferRow` | For `top`: what you did, then the loan offer that followed, side by side | `items` [{`did`, `icon`, `at`, `offerAt`}] |
| `GroupChat` | A generic group chat; messages arrive one at a time | `title`, `sub`, `messages` [{`from`, `text`, `at`, `me`, `left` ("X left the group")}], `strikeAt` |
| `KfsPage` | A redrawn Key Fact Statement | `title`, `note`, `rows` [{`text`, `value`, `at`, `markAt` (highlighter), `tone`, `revealAt` (shows "?" until then)}], `ring` + `ringAt` + `ask` (guess countdown), `source`, `carryIn`/`carryOut` |
| `FeeBounce` | A fee that isn't in the KFS floats back out | `fee`, `rows`, `hitAt`, `verdict` |
| `Product` | Phone, card, laptop, tv, policy, box | `kind`, `sticker`, `stickerTone` |
| `Sticker` | "No Cost EMI" tag | `text`, `tone`, `rotate`, `peelAt`, `strike` |
| `Bubble` | Salesperson line, ad copy, thought | `text`, `tail` (`left`/`right`/`none`), `tone`, `thought` |
| `ButtonTap` | "Pay off now" press, optional trapdoor | `text`, `tone`, `pressedAt`, `trapdoor` |
| `Countdown` | Pause-and-check ring | `from` (5), `label` |
| `Stamp` | "SCREENSHOT THIS", "NOT FREE" | `text`, `tone`, `rotate` |
| `Checklist` | The fix, with stamp | `title`, `items` [{`text`, `sub`, `at`}], `stamp`, `stampAt` |
| `TrapScore` | The badge | `score` (1–10), `scoreAt` (shows "?" until then), `verdict`, `compact` |
| `TrapPending` | The same badge still empty ("?"), small in a top corner, to keep the loop open before the reveal | `side` (`right`/`left`), `carryIn`/`carryOut` |
| `UmpireCall` | The umpire's verdict across the top: NO-BALL!, LEGAL | `text`, `tone`, `sub`, `arm` |
| `BallCard` | "Legal ya no-ball?" quiz card: a line the agent says, facts, countdown, verdict | `n`, `time`, `from`, `text`, `textAt`, `facts` [{`text`, `value`, `at`, `tone`}], `askAt`, `answerAt`, `answer`, `tone`, `why`, `whyAt`, `source` |
| `DayDial` | A 24-hour dial with the allowed hours in green and a hand | `from`, `to`, `arcAt`, `hand`, `handAt`, `verdict`, `verdictAt`, `note`, `noteAt`, `source` |
| `OverCard` | The fix as one over: balls ticked off, one step at a time | `title`, `names`, `step`, `head`, `lines` [{`text`, `at`, `tone`}], `source`, `note`, `noteAt` |
| `CallScreen` | Incoming call, then a list of what the caller does | `time`, `name`, `quote`, `quoteAt`, `calls` [{`icon`, `text`, `at`, `tone`}], `note`, `noteAt` |
| `Gallery` | A phone gallery full of screenshots | `title`, `note` |
| `CoinShare` | A pile of coins, then the share that goes to someone else | `title`, `count`, `mine`, `splitAt`, `from`, `to`, `toAt`, `zeroAt`, `zeroFrom`, `zeroTo`, `source` |
| `CreditReport` | A generic credit report with a status stamp that can change | `first`, `firstTone`, `firstSub`, `firstAt`, `second`, `secondTone`, `secondSub`, `secondAt`, `foot`, `footAt`, `source` |
| `Shower` | Rupee notes or confetti drifting down (slot `full`, first in `layers`) | `kind` (`notes`, `confetti`), `count`, `pour` (seconds of new ones), `early` (seconds already falling at the start), `avoid` (columns with faces, `[[x0, x1]]` in pixels) |
| `Pulse` | The edges glow once, for a hit without a camera shake (slot `full`, first in `layers`) | `tone`, `strength` |
| `DreamFrame` | Soft edge that says "this is in his head" | `label` |
| `Logo` | ₹ mark | `size` |
| `Sting` | 3 s channel sting (slot ignored, full frame) | none |
| `EndCard` | `mode: "long"` end-screen backdrop; `"short"` is added to Shorts automatically | `mode`, `next`, `line` |

These sit over the 3D room (`src/rooms/README.md`). `RupeeMeter`, `ChipRow`, `Countdown` and `TrapScore` get a dark panel automatically. They must never cover a face: QA checks it. Captions take the bottom of the frame.

Scene-level, only for scenes without a room: `camera: {"zoomFrom": 1, "zoomTo": 1.08, "x": 0.3, "y": 0}` slowly pushes in over the scene (a cheap visual change).

Layer timing: `"at": 2.5` (seconds into the scene) or `"at": "w:seven"` (first spoken "seven"; `"w:seven#2"` for the second). Same for `until`. Word times come from `audio/manifest.json` (estimated within each sentence, accurate to about 0.3 s).

Open the **Gallery** composition in the Studio to see every component.

## Adding a component
1. Write it in this folder at a fixed design size, using `tokens.ts` tones and `fonts.ts`; entrance animation from frame 0 of the layer.
2. Register it in `registry.ts` with its design `w`/`h`.
3. Add a row here and a demo in `src/compositions/Gallery.tsx`.
4. Check it in 16:9 and in a Short.
