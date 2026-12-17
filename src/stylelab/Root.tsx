import React from "react";
import { Composition } from "remotion";
import { FinePrint } from "./FinePrint";
import { RunningBill } from "./RunningBill";
import { XrayScan } from "./XrayScan";
import { LAB_SECONDS } from "./shared";
import { NikhilPoses, Duo, RahulPoses, Hero } from "./characters/Sheet";

const common = { fps: 30, width: 1920, height: 1080, durationInFrames: Math.round(LAB_SECONDS * 30) };

export const StyleLabRoot: React.FC = () => (
  <>
    <Composition id="A-FinePrint" component={FinePrint} {...common} />
    <Composition id="B-RunningBill" component={RunningBill} {...common} />
    <Composition id="C-FinePrintScan" component={XrayScan} {...common} />
    <Composition id="Char-NikhilPoses" component={NikhilPoses} fps={30} width={1920} height={1080} durationInFrames={1} />
    <Composition id="Char-RahulPoses" component={RahulPoses} fps={30} width={1920} height={1080} durationInFrames={1} />
    <Composition id="Char-Hero" component={Hero} fps={30} width={1080} height={1350} durationInFrames={1} />
    <Composition id="Char-Duo" component={Duo} fps={30} width={1920} height={1080} durationInFrames={1} />
  </>
);
