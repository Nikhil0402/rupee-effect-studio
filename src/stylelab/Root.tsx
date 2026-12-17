import React from "react";
import { Composition } from "remotion";
import { FinePrint } from "./FinePrint";
import { RunningBill } from "./RunningBill";
import { XrayScan } from "./XrayScan";
import { LAB_SECONDS } from "./shared";

const common = { fps: 30, width: 1920, height: 1080, durationInFrames: Math.round(LAB_SECONDS * 30) };

export const StyleLabRoot: React.FC = () => (
  <>
    <Composition id="A-FinePrint" component={FinePrint} {...common} />
    <Composition id="B-RunningBill" component={RunningBill} {...common} />
    <Composition id="C-FinePrintScan" component={XrayScan} {...common} />
  </>
);
