import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { LayerView } from "../components/LayerView";
import { LayoutProvider } from "../lib/layout";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import type { Layer } from "../lib/types";

// A 4-second showcase of each component with sample props. Open "Gallery" in the Studio to see the kit.
const demos: { name: string; layers: Partial<Layer>[] }[] = [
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
