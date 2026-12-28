import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate } from "remotion";
import { registry } from "./registry";
import { SLOT_BOXES, useLayout } from "../lib/layout";
import type { Layer } from "../lib/types";
import { colors } from "../brand/tokens";
import { fonts } from "../brand/fonts";

const Fade: React.FC<{ dur: number; off?: boolean; children: React.ReactNode }> = ({ dur, off, children }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [dur - 8, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: off ? 1 : o }}>{children}</AbsoluteFill>;
};

// These have no background of their own, so over a room they get a dark panel to stay readable.
const BARE = new Set(["RupeeMeter", "ChipRow", "Countdown", "TrapScore"]);

// Places one scenes.json layer: picks the slot box for this layout, scales the component's design box into it.
export const LayerView: React.FC<{ layer: Layer; from: number; dur: number; plate?: boolean }> = ({ layer, from, dur, plate }) => {
  const kind = useLayout();
  const entry = registry[layer.c];
  const tall = kind === "tall" ? layer.tall : undefined;
  if (tall?.hide) return null;
  if (!entry) {
    return (
      <Sequence from={from} durationInFrames={dur} layout="none">
        <div style={{ position: "absolute", left: 40, top: 40, padding: 20, background: colors.red, color: colors.ink, fontFamily: fonts.mono, fontSize: 30 }}>Unknown component: {layer.c}</div>
      </Sequence>
    );
  }
  const props = { ...layer.props, ...(tall?.props ?? {}) };
  const slot = tall?.slot ?? layer.slot ?? "center";
  const { C } = entry;
  if (entry.full) {
    return (
      <Sequence from={from} durationInFrames={dur} layout="none">
        <Fade dur={dur}><C {...props} /></Fade>
      </Sequence>
    );
  }
  const box = SLOT_BOXES[kind][slot] ?? SLOT_BOXES[kind].center;
  const scale = Math.min(box.w / entry.w, box.h / entry.h);
  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <Fade dur={dur} off={!!props.carryOut}>
        <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: entry.w, height: entry.h, flex: "0 0 auto", transform: `scale(${scale})`, display: "flex", alignItems: "center", justifyContent: "center", ...(plate && BARE.has(layer.c) ? { background: "rgba(17,17,20,.93)", borderRadius: 36 } : {}) }}>
            <C {...props} />
          </div>
        </div>
      </Fade>
    </Sequence>
  );
};
