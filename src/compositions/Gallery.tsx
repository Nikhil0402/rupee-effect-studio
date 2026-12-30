import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { LayerView } from "../components/LayerView";
import { LayoutProvider } from "../lib/layout";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import type { Layer } from "../lib/types";

// A 4-second showcase of each component with sample props. Open "Gallery" in the Studio to see the kit.
export const demos: { name: string; layers: Partial<Layer>[] }[] = [
  { name: "Headline", layers: [{ c: "Headline", props: { text: "No interest. Interest you don't see.", highlight: "don't see" } }] },
  { name: "ClauseCard", layers: [{ c: "ClauseCard", props: { label: "CLAUSE 2 · GST", text: "GST will be applicable on interest amount, processing fee & foreclosure charges.", highlights: ["interest amount"], source: "Sample bank, charges page" } }] },
  { name: "RupeeMeter", layers: [{ c: "RupeeMeter", props: { label: "Cost #1", steps: [{ value: 299, at: 0.3, label: "Processing fee" }, { value: 353, at: 1.8, label: "+ 18% GST" }] } }] },
  { name: "MoneyFlow", layers: [{ c: "MoneyFlow", props: { nodes: [{ id: "r", who: "rahul", label: "You" }, { id: "s", who: "shop", label: "Shop" }, { id: "b", who: "bank", label: "Bank" }], arrows: [{ from: "b", to: "r", label: "₹1,00,000 loan", at: 0.6 }, { from: "s", to: "b", label: "₹4,420", tone: "cost", at: 1.6 }] } }] },
  { name: "Characters", layers: [
    { c: "Character", slot: "upper-left", props: { who: "rahul", pose: "talk", label: "Rahul" } },
    { c: "Character", slot: "left", props: { who: "salesperson", pose: "happy" } },
    { c: "Character", slot: "right", props: { who: "govt", pose: "idle", label: "Govt" } },
  ] },
  { name: "SplitCompare", layers: [{ c: "SplitCompare", props: { left: { title: "#1 + #2", value: "₹1,149", tone: "catch" }, right: { title: "#3 foreclosure", value: "₹2,389", tone: "cost" }, verdict: "Getting out costs more than getting in." } }] },
  { name: "Checklist", layers: [{ c: "Checklist", props: { stamp: "SCREENSHOT THIS", items: [{ text: "Find the processing fee", sub: "Fee + 18%" }, { text: "Check GST on interest", sub: "Interest × 18%" }, { text: "Know the exit cost", sub: "Foreclosure %?" }] } }] },
  { name: "TrapScore", layers: [{ c: "TrapScore", props: { score: 5, verdict: "Not free. Cheaper than it looks, if you check." } }] },
  { name: "PhoneMock + ChipRow", layers: [
    { c: "PhoneMock", slot: "left", props: { screen: "statement", title: "Card statement", lines: [{ text: "EMI 1/6", amount: "₹16,667" }, { text: "GST on interest", amount: "₹225", tone: "cost", glow: true }] } },
    { c: "ChipRow", slot: "right", props: { chips: ["₹225", "₹189", "₹152", "₹115", "₹77", "₹39"], total: "₹796" } },
  ] },
  { name: "CostSlots + Sticker", layers: [
    { c: "CostSlots", slot: "top", props: { title: "3 hidden costs", count: 3, lockLast: true, filled: [{ label: "Fee", value: "₹353", at: 1 }] } },
    { c: "Sticker", slot: "bottom", props: { text: "No Cost EMI", strike: true } },
  ] },
  { name: "Countdown + Bubble", layers: [
    { c: "Countdown", slot: "left", props: { from: 3, label: "Search 'GST'" } },
    { c: "Bubble", slot: "right", props: { text: "Sir, same price, just in instalments." } },
  ] },
  { name: "OfferBanner + GroupChat", layers: [
    { c: "OfferBanner", slot: "left", props: { greeting: "Congratulations Rahul!", amount: "₹1,00,000 ready*", line: "Interest 14% se shuru" } },
    { c: "GroupChat", slot: "right", props: { title: "Goa Plan", sub: "2019 se pending", messages: [{ from: "Neha", text: "Tickets dekh li!", at: 0.4 }, { text: "Rohit left the group", left: true, at: 1.4 }] } },
  ] },
  { name: "OfferRow", layers: [{ c: "OfferRow", slot: "top", props: { items: [{ did: "Recharge", icon: "✓", at: 0.2 }, { did: "Shopping", icon: "✓", at: 1 }, { did: "₹20 bheje", icon: "✓", at: 1.8 }] } }] },
  { name: "KfsPage + FeeBounce", layers: [
    { c: "KfsPage", slot: "left", props: { note: "Sample", rows: [{ text: "Interest rate", value: "36%", at: 0.2 }, { text: "APR", value: "59.83%", at: 0.5, revealAt: 2, markAt: 2 }], ring: 2, ask: "Guess karo" } },
    { c: "FeeBounce", slot: "right", props: {} },
  ] },
  { name: "BallCard + DayDial", layers: [
    { c: "BallCard", slot: "left", props: { n: 1, text: "\"Sir, EMI pending hai.\"", askAt: 0.8, answerAt: 2.2, answer: "LEGAL", tone: "fix", why: "Paisa maangna uska kaam hai", whyAt: 2.5 } },
    { c: "DayDial", slot: "right", props: { verdictAt: 2.4 } },
  ] },
  { name: "OverCard + CoinShare", layers: [
    { c: "OverCard", slot: "left", props: { step: 2, head: "Naam lo", lines: [{ text: "Bank ki list dekho", at: 0.8 }] } },
    { c: "CoinShare", slot: "right", props: { from: "₹1,00,000", to: "₹5,000", title: "Example" } },
  ] },
  { name: "CallScreen + CreditReport", layers: [
    { c: "CallScreen", slot: "left", props: { quote: "\"Kab bharoge?\"" } },
    { c: "CreditReport", slot: "right", props: { secondAt: 2 } },
  ] },
  { name: "UmpireCall + Gallery", layers: [
    { c: "UmpireCall", slot: "top", props: { text: "NO-BALL!" } },
    { c: "Gallery", slot: "bottom", props: {} },
  ] },
  { name: "Sting", layers: [{ c: "Sting", slot: "full" }] },
];

export const ComponentGallery: React.FC = () => {
  const { fps } = useVideoConfig();
  const each = fps * 4;
  return (
    <LayoutProvider kind="wide">
      <AbsoluteFill>
        <Background />
        {demos.map((d, i) => (
          <Sequence key={d.name} from={i * each} durationInFrames={each} name={d.name}>
            {d.layers.map((l, k) => (
              <LayerView key={k} layer={{ props: {}, at: 0, slot: "center", ...l } as Layer} from={0} dur={each} />
            ))}
            <div style={{ position: "absolute", left: 30, bottom: 20, fontFamily: fonts.mono, fontSize: 26, color: colors.paperDim }}>{d.name}</div>
          </Sequence>
        ))}
      </AbsoluteFill>
    </LayoutProvider>
  );
};
