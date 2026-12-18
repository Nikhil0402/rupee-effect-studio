import React from "react";
import { Composition } from "remotion";
import { FinePrint } from "./FinePrint";
import { RunningBill } from "./RunningBill";
import { XrayScan } from "./XrayScan";
import { RahulsWorld } from "./D_RahulsWorld";
import { CaseFile } from "./E_CaseFile";
import { Investigation } from "./F_Investigation";
import { Screencast } from "./G_Screencast";
import { Sketchnote } from "./H_Sketchnote";
import { RahulsPhone } from "./I_RahulsPhone";
import { Spreadsheet } from "./J_Spreadsheet";
import { MoneyFactory } from "./L_MoneyFactory";
import { ToScale } from "./M_ToScale";
import { CaptionsShort } from "./K_CaptionsShort";
import { BossBattle } from "./N_BossBattle";
import { TwoRahuls } from "./O_TwoRahuls";
import { SaanpSeedi } from "./P_SaanpSeedi";
import { TrapOrNot } from "./Q_TrapOrNot";
import { Explainer3D } from "./S19_Explainer3D";
import { LAB_SECONDS } from "./shared";
import { NikhilPoses, Duo, RahulPoses, Hero } from "./characters/Sheet";

const common = { fps: 30, width: 1920, height: 1080, durationInFrames: Math.round(LAB_SECONDS * 30) };

export const StyleLabRoot: React.FC = () => (
  <>
    <Composition id="A-FinePrint" component={FinePrint} {...common} />
    <Composition id="B-RunningBill" component={RunningBill} {...common} />
    <Composition id="C-FinePrintScan" component={XrayScan} {...common} />
    <Composition id="D-RahulsWorld" component={RahulsWorld} {...common} />
    <Composition id="E-CaseFile" component={CaseFile} {...common} />
    <Composition id="F-Investigation" component={Investigation} {...common} />
    <Composition id="G-Screencast" component={Screencast} {...common} />
    <Composition id="H-Sketchnote" component={Sketchnote} {...common} />
    <Composition id="I-RahulsPhone" component={RahulsPhone} {...common} />
    <Composition id="J-Spreadsheet" component={Spreadsheet} {...common} />
    <Composition id="L-MoneyFactory" component={MoneyFactory} {...common} />
    <Composition id="M-ToScale" component={ToScale} {...common} />
    <Composition id="K-CaptionsShort" component={CaptionsShort} fps={30} width={1080} height={1920} durationInFrames={Math.round(LAB_SECONDS * 30)} />
    <Composition id="N-BossBattle" component={BossBattle} {...common} />
    <Composition id="O-TwoRahuls" component={TwoRahuls} {...common} />
    <Composition id="P-SaanpSeedi" component={SaanpSeedi} {...common} />
    <Composition id="Q-TrapOrNot" component={TrapOrNot} {...common} />
    <Composition id="S19-Explainer3D" component={Explainer3D} {...common} />
    <Composition id="Char-NikhilPoses" component={NikhilPoses} fps={30} width={1920} height={1080} durationInFrames={1} />
    <Composition id="Char-RahulPoses" component={RahulPoses} fps={30} width={1920} height={1080} durationInFrames={1} />
    <Composition id="Char-Hero" component={Hero} fps={30} width={1080} height={1350} durationInFrames={1} />
    <Composition id="Char-Duo" component={Duo} fps={30} width={1920} height={1080} durationInFrames={1} />
  </>
);
