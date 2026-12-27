import React, { createContext, useContext } from "react";

export type LayoutKind = "wide" | "tall";
const LayoutCtx = createContext<LayoutKind>("wide");
export const LayoutProvider: React.FC<{ kind: LayoutKind; children: React.ReactNode }> = ({ kind, children }) => (
  <LayoutCtx.Provider value={kind}>{children}</LayoutCtx.Provider>
);
export const useLayout = () => useContext(LayoutCtx);

type Box = { x: number; y: number; w: number; h: number };
export const SLOT_BOXES: Record<LayoutKind, Record<string, Box>> = {
  // 16:9: captions sit at y=940-1030, so graphics end above them.
  wide: {
    full: { x: 0, y: 0, w: 1920, h: 1080 },
    center: { x: 210, y: 90, w: 1500, h: 810 },
    left: { x: 90, y: 90, w: 840, h: 810 },
    right: { x: 990, y: 90, w: 840, h: 810 },
    top: { x: 160, y: 50, w: 1600, h: 460 },
    bottom: { x: 160, y: 500, w: 1600, h: 400 },
    "lower-third": { x: 160, y: 780, w: 1600, h: 130 },
    "upper-left": { x: 70, y: 50, w: 640, h: 300 },
    "upper-right": { x: 1210, y: 50, w: 640, h: 300 },
  },
  // 9:16: one card at a time, above the faces (they sit just below the middle); captions sit around y=1400-1650.
  tall: {
    full: { x: 0, y: 0, w: 1080, h: 1920 },
    center: { x: 50, y: 330, w: 980, h: 980 },
    left: { x: 50, y: 110, w: 980, h: 790 },
    right: { x: 50, y: 110, w: 980, h: 790 },
    top: { x: 50, y: 110, w: 980, h: 790 },
    bottom: { x: 50, y: 860, w: 980, h: 480 },
    "lower-third": { x: 50, y: 1160, w: 980, h: 200 },
    "upper-left": { x: 60, y: 110, w: 460, h: 220 },
    "upper-right": { x: 560, y: 110, w: 460, h: 220 },
  },
};
