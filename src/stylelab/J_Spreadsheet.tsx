// J · Spreadsheet Film: an EMI sheet is the stage. The camera glides between cells, formulas type in
// the bar, values fill, conditional formats flash red, comments pop up. Sheet tab 2 tells the story.
import React from "react";
import { AbsoluteFill, interpolate, Easing } from "remotion";
import { useT, p, popIn, Grain, Vignette, Soundtrack, Cue } from "./shared";
import { B, C, F, HAND, Actor, baseCues, EndSlate, meter796 } from "./lib";
import { NIKHIL } from "./characters/Person";

const CWID = [90, 330, 300, 300, 300, 360, 380, 300]; // row-number column + A..G
const RH = 84;
const colX = (c: number) => CWID.slice(0, c + 1).reduce((a, b) => a + b, 0); // c: 0 = A
const cellBox = (c: number, r: number, span = 1) => ({ x: colX(c), y: r * RH, w: CWID.slice(c + 1, c + 1 + span).reduce((a, b) => a + b, 0), h: RH });

type Cell = { c: number; r: number; at: number; v: React.ReactNode | ((t: number) => React.ReactNode); bg?: string; color?: string; bold?: boolean; span?: number; size?: number; align?: "left" | "right" | "center" };
const n6 = (t: number) => Math.min(6, Math.max(0, Math.floor((t - B.addup - 0.4) / 0.4) + 1));

const SHEET1: Cell[] = [
  { c: 0, r: 1, at: 0, v: "NO-COST EMI · RAHUL'S SHEET", bold: true, span: 4, size: 40 },
  { c: 0, r: 3, at: 0.3, v: "The ad says" }, { c: 1, r: 3, at: B.zero, v: "Interest", bold: true }, { c: 2, r: 3, at: B.interest, v: "0%", bold: true, bg: C.highlighter, size: 44 },
  { c: 3, r: 3, at: B.checked, v: "checked ✓", color: "#1F7A4A", bold: true },
  { c: 0, r: 4, at: B.six - 0.2, v: "Month", bold: true, bg: "#E6E2D6" }, { c: 1, r: 4, at: B.six - 0.2, v: "EMI", bold: true, bg: "#E6E2D6", align: "right" },
  ...B.emiAt.map((a, i): Cell => ({ c: 0, r: 5 + i, at: a, v: `${i + 1}` })),
  ...B.emiAt.map((a, i): Cell => ({ c: 1, r: 5 + i, at: a, v: "₹16,667", align: "right" })),
  { c: 0, r: 11, at: B.price, v: "TOTAL", bold: true }, { c: 1, r: 11, at: B.price + 0.6, v: "₹1,00,000", bold: true, align: "right", size: 40 },
  { c: 2, r: 11, at: B.zero2, v: "= price ✓", bg: C.green, bold: true },
  { c: 0, r: 13, at: B.statement, v: "Card statement", bold: true, bg: "#E6E2D6", span: 2 },
  { c: 0, r: 14, at: B.statement + 0.3, v: "EMI 1/6" }, { c: 1, r: 14, at: B.statement + 0.3, v: "₹16,667", align: "right" },
  { c: 0, r: 15, at: B.statement + 0.5, v: "Interest" }, { c: 1, r: 15, at: B.statement + 0.5, v: "₹0", align: "right" },
  { c: 0, r: 16, at: B.seven, v: "???", bold: true, color: C.red }, { c: 1, r: 16, at: B.seven, v: (t) => `+₹${Math.round(meter796(t))}`, bold: true, color: C.red, align: "right", size: 40 },
  { c: 4, r: 4, at: B.three, v: "HIDDEN COSTS", bold: true, bg: C.ink, color: C.paper, span: 2 },
  { c: 4, r: 5, at: B.costAt[0], v: "Cost #1" }, { c: 5, r: 5, at: B.easiest, v: "easiest to spot", bg: "#FFF3B0" },
  { c: 4, r: 6, at: B.costAt[1], v: "Cost #2" }, { c: 5, r: 6, at: B.easiest + 0.6, v: "harder", bg: "#FFE07A" },
  { c: 4, r: 7, at: B.costAt[2], v: "Cost #3" }, { c: 5, r: 7, at: B.hardest, v: "hardest 🔒", bg: "#FFC94D" },
  { c: 4, r: 9, at: B.question, v: "The 1 question", bold: true }, { c: 5, r: 9, at: B.counter, v: "ask at the counter", bg: C.green, bold: true },
];
const SHEET2: Cell[] = [
  { c: 0, r: 1, at: B.story, v: "THE STORY EVERYONE BELIEVES", bold: true, span: 4, size: 40 },
  { c: 0, r: 3, at: B.app, v: "App", bold: true }, { c: 1, r: 3, at: B.app + 0.4, v: "Shopping app" },
  { c: 0, r: 4, at: B.lakh - 0.4, v: "Phone price", bold: true }, { c: 1, r: 4, at: B.lakh, v: "₹1,00,000", align: "right", size: 40, bold: true },
  { c: 0, r: 5, at: B.tag, v: "Little tag", bold: true }, { c: 1, r: 5, at: B.tag + 1.5, v: "No Cost EMI", bg: C.green, bold: true },
  { c: 0, r: 6, at: B.sixm - 0.3, v: "Tenure", bold: true }, { c: 1, r: 6, at: B.sixm, v: "6 months" },
  { c: 0, r: 7, at: B.feels, v: "Feels", bold: true }, { c: 1, r: 7, at: B.feels + 0.6, v: "true ✓", color: "#1F7A4A", bold: true },
  { c: 0, r: 8, at: B.store, v: "Store says", bold: true }, { c: 1, r: 8, at: B.sir, v: "“Sir, same price, just in instalments.”", span: 3, bold: true },
  { c: 0, r: 9, at: B.bigzero, v: "Interest", bold: true }, { c: 1, r: 9, at: B.bigzero + 0.9, v: "0", bg: C.highlighter, bold: true, size: 56, align: "center" },
  { c: 4, r: 3, at: B.addup, v: "Payment", bold: true, bg: "#E6E2D6" }, { c: 5, r: 3, at: B.addup, v: "Amount", bold: true, bg: "#E6E2D6", align: "right" },
  ...[0, 1, 2, 3, 4, 5].map((i): Cell => ({ c: 4, r: 4 + i, at: B.addup + 0.4 + i * 0.4, v: `${i + 1}` })),
  ...[0, 1, 2, 3, 4, 5].map((i): Cell => ({ c: 5, r: 4 + i, at: B.addup + 0.4 + i * 0.4, v: "₹16,667", align: "right" })),
  { c: 4, r: 10, at: 52.6, v: "TOTAL", bold: true }, { c: 5, r: 10, at: 52.9, v: "≈ ₹1,00,000", bold: true, align: "right", size: 40 },
  { c: 4, r: 12, at: B.catchQ, v: "Catch", bold: true }, { c: 5, r: 12, at: B.catchQ + 0.2, v: "#CATCH?", bold: true, bg: C.red, color: C.paper, size: 40, align: "center" },
];

// active cell + formula bar timeline: [t, col, row, formula]
const ACT: [number, number, number, string][] = [
  [0, 2, 3, "0%"], [B.six, 1, 5, "16667"], [B.price, 1, 11, "=SUM(B5:B10)"], [B.zero2, 2, 11, "=B11=PRICE"],
  [B.why, 1, 14, "16667"], [B.seven, 1, 16, "=???"], [B.end, 1, 16, "=FIND_SOURCE(B16)"],
  [B.three, 5, 5, "easiest to spot"], [B.hardest, 5, 7, "hardest"], [B.question, 5, 9, "the 1 question"],
  [B.story, 0, 1, "THE STORY EVERYONE BELIEVES"], [B.lakh, 1, 4, "100000"], [B.tag, 1, 5, "No Cost EMI"], [B.sixm, 1, 6, "6"],
  [B.sir, 1, 8, "Sir, same price, just in instalments."], [B.bigzero, 1, 9, "0"], [B.addup, 5, 4, "16667"], [52.6, 5, 10, "=SUM(F4:F9)"], [B.catchQ, 5, 12, "=WHERE(CATCH)"],
];
const actAt = (t: number) => {
  let i = 0;
  while (i < ACT.length - 1 && t >= ACT[i + 1][0]) i++;
  return { i, a: ACT[i] };
};

const Grid: React.FC<{ t: number; cells: Cell[]; rows: number }> = ({ t, cells, rows }) => (
  <div style={{ position: "absolute", left: 0, top: 0 }}>
    {/* header row and row numbers */}
    {CWID.slice(1).map((w, i) => <div key={i} style={{ position: "absolute", left: colX(i), top: 0, width: w, height: RH, background: "#EDEAE1", borderRight: "2px solid #D6D1C4", borderBottom: "2px solid #C9C3B4", fontFamily: F.body, fontWeight: 600, fontSize: 28, color: "#7B7566", display: "flex", alignItems: "center", justifyContent: "center" }}>{"ABCDEFG"[i]}</div>)}
    {Array.from({ length: rows }, (_, r) => <div key={r} style={{ position: "absolute", left: 0, top: (r + 1) * RH, width: CWID[0], height: RH, background: "#EDEAE1", borderBottom: "2px solid #D6D1C4", borderRight: "2px solid #C9C3B4", fontFamily: F.body, fontSize: 26, color: "#7B7566", display: "flex", alignItems: "center", justifyContent: "center" }}>{r + 1}</div>)}
    <div style={{ position: "absolute", left: CWID[0], top: RH, width: colX(7) - CWID[0], height: rows * RH, background: "#FFFFFF", backgroundImage: `linear-gradient(#E4E0D6 2px, transparent 2px)`, backgroundSize: `100% ${RH}px` }}>
      {CWID.slice(1, 7).map((_, i) => <div key={i} style={{ position: "absolute", left: colX(i + 1) - CWID[0], top: 0, bottom: 0, borderLeft: "2px solid #E4E0D6" }} />)}
    </div>
    {cells.map((c, i) => {
      if (t < c.at) return null;
      const b = cellBox(c.c, c.r, c.span);
      const flash = c.bg ? p(t, c.at, 0.3) : 1;
      return (
        <div key={i} style={{ position: "absolute", left: b.x + 1, top: b.y + 2, width: b.w - 2, height: b.h - 2, background: c.bg ? c.bg : "transparent", opacity: c.bg ? 0.3 + 0.7 * flash : 1, display: "flex", alignItems: "center", justifyContent: c.align === "right" ? "flex-end" : c.align === "center" ? "center" : "flex-start", padding: "0 18px", boxSizing: "border-box", fontFamily: F.body, fontWeight: c.bold ? 800 : 600, fontSize: c.size ?? 32, color: c.color ?? C.ink, whiteSpace: "nowrap", overflow: "visible" }}>
          {typeof c.v === "function" ? c.v(t) : c.v}
        </div>
      );
    })}
  </div>
);

export const Spreadsheet: React.FC = () => {
  const t = useT();
  const sheet2 = t >= B.story;
  const { i, a } = actAt(t);
  const prev = ACT[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : interpolate(t, [a[0], a[0] + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const ba = cellBox(a[1], a[2]), bp = cellBox(prev[1], prev[2]);
  const sel = { x: bp.x + (ba.x - bp.x) * k, y: bp.y + (ba.y - bp.y) * k, w: bp.w + (ba.w - bp.w) * k };
  // camera follows the active cell, with punch-ins on the reveals
  const punch = (t > B.rupees - 0.1 && t < B.end + 0.2) || (t > B.bigzero + 0.8 && t < B.addup) || t > B.catchQ ? 1.35 : 1;
  const zt = interpolate(t, [0, 1], [1, 1]) * punch;
  const z = 1.05 + (zt - 1);
  const cx = sel.x + sel.w / 2, cy = sel.y + RH / 2;
  const camX = Math.max(820, Math.min(cx, 1700)), camY = Math.max(470, cy);
  const typed = a[3].slice(0, Math.max(0, Math.floor((t - a[0]) * 26)));
  return (
    <AbsoluteFill style={{ background: "#F6F4EE" }}>
      <AbsoluteFill style={{ top: 170, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(960px, 420px) scale(${z}) translate(${-camX}px, ${-camY}px)` }}>
          <Grid t={t} cells={sheet2 ? SHEET2 : SHEET1} rows={22} />
          {/* active cell outline */}
          <div style={{ position: "absolute", left: sel.x - 2, top: sel.y - 2, width: sel.w + 4, height: RH + 4, border: "5px solid #1A7F4B", boxSizing: "border-box", pointerEvents: "none" }}>
            <div style={{ position: "absolute", right: -9, bottom: -9, width: 14, height: 14, background: "#1A7F4B", border: "2px solid #fff" }} />
          </div>
          {/* comments */}
          {!sheet2 && t > B.never && t < B.story && (
            <div style={{ position: "absolute", left: colX(2) + 20, top: 15 * RH, width: 440, background: "#FFF6C7", border: "2px solid #D8C36A", padding: 20, fontFamily: HAND, fontWeight: 700, fontSize: 44, color: C.ink, boxShadow: "0 16px 30px rgba(0,0,0,.18)", transform: `scale(${popIn(t, B.never, 0.3)})`, transformOrigin: "left top" }}>
              Nikhil: you never agreed to this!
            </div>
          )}
          {sheet2 && t > B.catchQ + 0.4 && (
            <div style={{ position: "absolute", left: colX(4) + 20, top: 13 * RH, width: 520, background: "#FFF6C7", border: "2px solid #D8C36A", padding: 20, fontFamily: HAND, fontWeight: 700, fontSize: 48, color: C.ink, boxShadow: "0 16px 30px rgba(0,0,0,.18)", transform: `scale(${popIn(t, B.catchQ + 0.4, 0.3)})`, transformOrigin: "left top" }}>
              Nikhil: so where's the catch?
            </div>
          )}
        </div>
      </AbsoluteFill>
      {/* toolbar + formula bar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 90, background: "#1A7F4B", display: "flex", alignItems: "center", padding: "0 40px", gap: 30, fontFamily: F.body, fontWeight: 800, fontSize: 34, color: "#fff" }}>
        <div style={{ width: 50, height: 50, borderRadius: 10, background: "#fff", color: "#1A7F4B", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.headline, fontSize: 30 }}>₹</div>
        no-cost-emi.xlsx
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 90, height: 80, background: "#fff", borderBottom: "2px solid #D6D1C4", display: "flex", alignItems: "center", fontFamily: F.mono, fontSize: 34, color: C.ink }}>
        <div style={{ width: 160, textAlign: "center", borderRight: "2px solid #D6D1C4", fontWeight: 700 }}>{"ABCDEFG"[a[1]]}{a[2]}</div>
        <div style={{ padding: "0 26px", color: "#7B7566", fontStyle: "italic" }}>fx</div>
        <div style={{ fontWeight: 700, color: a[3].startsWith("=") ? "#1A7F4B" : C.ink }}>{typed}{Math.floor(t * 3) % 2 ? "|" : ""}</div>
      </div>
      {/* sheet tabs */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70, background: "#EDEAE1", borderTop: "2px solid #D6D1C4", display: "flex", alignItems: "flex-end", padding: "0 40px", gap: 6 }}>
        {["Statement", "The story"].map((s, j) => (
          <div key={s} style={{ padding: "14px 34px", fontFamily: F.body, fontWeight: 800, fontSize: 28, background: (j === 1) === sheet2 ? "#fff" : "transparent", color: (j === 1) === sheet2 ? "#1A7F4B" : "#7B7566", borderBottom: (j === 1) === sheet2 ? "5px solid #1A7F4B" : "none" }}>{s}</div>
        ))}
      </div>
      {/* Nikhil at the corner of the sheet */}
      <div style={{ position: "absolute", left: 1500, top: 560, transform: `translateY(${(1 - p(t, 0.3, 0.5)) * 500}px)` }}>
        <Actor t={t} look={NIKHIL} width={390} flip keys={[[0, "explain"], [B.rupees, "shocked"], [B.end, "explain"], [B.question, "thumbsUp"], [B.story, "explain"], [B.addup, "confused"], [B.catchQ, "shocked"]]} talk />
      </div>
      <Grain opacity={0.05} />
      <Vignette strength={0.25} />
      <Soundtrack cues={baseCues(ACT.slice(1).map((x): Cue => [x[0], "tick", 0.5]))} />
      <EndSlate t={t} id="J" name="Spreadsheet film" line="The EMI sheet is the stage: formulas, cells and red flags." />
    </AbsoluteFill>
  );
};
