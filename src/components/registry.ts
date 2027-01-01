import React from "react";
import { Headline } from "./Headline";
import { ClauseCard } from "./ClauseCard";
import { NoteCard } from "./NoteCard";
import { EndPanel } from "./EndPanel";
import { RupeeMeter } from "./RupeeMeter";
import { Character } from "./Character";
import { MoneyFlow } from "./MoneyFlow";
import { TrapScore } from "./TrapScore";
import { TrapPending } from "./TrapPending";
import { Checklist } from "./Checklist";
import { SplitCompare } from "./SplitCompare";
import { Sting } from "./Sting";
import { EndCard } from "./EndCard";
import { PhoneMock } from "./PhoneMock";
import { SourceTag, SourceNote } from "./SourceTag";
import { Logo } from "./Logo";
import { OfferBanner, OfferRow } from "./OfferBanner";
import { GroupChat } from "./GroupChat";
import { KfsPage, FeeBounce } from "./KfsPage";
import { UmpireCall, BallCard, DayDial, OverCard } from "./Umpire";
import { CallScreen, Gallery, CoinShare, CreditReport, DreamFrame } from "./Recovery";
import { Shower, Pulse } from "./Shower";
import { CostSlots, ChipRow, Countdown, Stamp, Sticker, Bubble, ButtonTap, Product, Drip } from "./Bits";

// Every component the animator may use in scenes.json, with its design size (w x h).
// The layer renderer scales the design box to fit the layer's slot, so components are
// drawn once at a fixed size and work in 16:9 and 9:16.
export const registry: Record<string, { C: React.FC<any>; w: number; h: number; full?: boolean }> = {
  Headline: { C: Headline, w: 1600, h: 500 },
  ClauseCard: { C: ClauseCard, w: 1400, h: 700 },
  ClauseSide: { C: ClauseCard, w: 840, h: 810 },
  NoteCard: { C: NoteCard, w: 840, h: 810 },
  NoteWide: { C: NoteCard, w: 1600, h: 460 },
  ClauseWide: { C: ClauseCard, w: 1600, h: 460 },
  EndPanel: { C: EndPanel, w: 840, h: 810 },
  RupeeMeter: { C: RupeeMeter, w: 1000, h: 520 },
  Character: { C: Character, w: 400, h: 600 },
  MoneyFlow: { C: MoneyFlow, w: 1700, h: 820 },
  TrapScore: { C: TrapScore, w: 1200, h: 760 },
  Checklist: { C: Checklist, w: 1300, h: 820 },
  SplitCompare: { C: SplitCompare, w: 1600, h: 640 },
  PhoneMock: { C: PhoneMock, w: 520, h: 1000 },
  SourceNote: { C: SourceNote, w: 640, h: 300 },
  SourceTag: { C: SourceTag, w: 1300, h: 100 },
  Logo: { C: Logo, w: 400, h: 400 },
  CostSlots: { C: CostSlots, w: 1500, h: 400 },
  ChipRow: { C: ChipRow, w: 1100, h: 420 },
  Countdown: { C: Countdown, w: 700, h: 640 },
  Stamp: { C: Stamp, w: 900, h: 260 },
  Sticker: { C: Sticker, w: 700, h: 220 },
  Bubble: { C: Bubble, w: 1000, h: 260 },
  ButtonTap: { C: ButtonTap, w: 900, h: 400 },
  Product: { C: Product, w: 700, h: 600 },
  Drip: { C: Drip, w: 500, h: 620 },
  OfferBanner: { C: OfferBanner, w: 840, h: 810 },
  OfferRow: { C: OfferRow, w: 1600, h: 460 },
  GroupChat: { C: GroupChat, w: 840, h: 810 },
  KfsPage: { C: KfsPage, w: 840, h: 810 },
  FeeBounce: { C: FeeBounce, w: 840, h: 810 },
  UmpireCall: { C: UmpireCall, w: 1600, h: 460 },
  BallCard: { C: BallCard, w: 840, h: 810 },
  DayDial: { C: DayDial, w: 840, h: 810 },
  OverCard: { C: OverCard, w: 840, h: 810 },
  CallScreen: { C: CallScreen, w: 840, h: 810 },
  Gallery: { C: Gallery, w: 840, h: 810 },
  CoinShare: { C: CoinShare, w: 840, h: 810 },
  CreditReport: { C: CreditReport, w: 840, h: 810 },
  DreamFrame: { C: DreamFrame, w: 1920, h: 1080, full: true },
  Shower: { C: Shower, w: 1920, h: 1080, full: true },
  Pulse: { C: Pulse, w: 1920, h: 1080, full: true },
  Sting: { C: Sting, w: 1920, h: 1080, full: true },
  TrapPending: { C: TrapPending, w: 1920, h: 1080, full: true },
  EndCard: { C: EndCard, w: 1920, h: 1080, full: true },
};

export const componentNames = Object.keys(registry);
