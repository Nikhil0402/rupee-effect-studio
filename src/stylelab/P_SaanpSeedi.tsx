// P · Saanp-Seedi of Debt: a snakes-and-ladders board. Rahul is the piece, Nikhil rolls the dice.
// Each EMI is a square, the hidden charge is a snake that swallows ₹796, the one question is a ladder.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT, p, popIn, Grain, Vignette, Soundtrack, shake, Cue } from "./shared";
import { B, C, F, HAND, Actor, baseCues, EndSlate, meter796 } from "./lib";
import { NIKHIL, RAHUL } from "./characters/Person";

const CS = 148, BX = 110, BY = 90; // 6x6 board
const cell = (s: number) => {
  const r = Math.floor((s - 1) / 6), c = r % 2 === 0 ? (s - 1) % 6 : 5 - ((s - 1) % 6);
  return { x: BX + c * CS + CS / 2, y: BY + (5 - r) * CS + CS / 2 };
};
const SQ = ["#F2C14E", "#F4EAD5", "#E6794A", "#F4EAD5", "#3BA99C", "#F4EAD5"];

// where Rahul's piece is: [time, square]; "slide" entries travel down a snake
const MOVES: [number, number, boolean?][] = [
  [0, 1], ...B.emiAt.map((a, i): [number, number] => [a, 2 + i]), [B.price, 8],
  [B.seven - 0.6, 9], [B.seven - 0.45, 10], [B.seven - 0.3, 11], [B.seven - 0.15, 12], [B.seven, 13], [B.seven + 0.15, 14],
  [B.rupees + 0.1, 4, true],
  [B.app, 9], [B.lakh, 12], [B.tag + 1.5, 16], [B.sixm, 21], [B.store, 25], [B.sir, 27], [B.bigzero + 0.8, 30],
  ...[0, 1, 2, 3, 4, 5].map((i): [number, number] => [B.addup + 0.4 + i * 0.4, 31 + i]),
];
const pieceAt = (t: number) => {
  let i = 0;
  while (i < MOVES.length - 1 && t >= MOVES[i + 1][0]) i++;
  const [a, s] = MOVES[i];
  const prev = MOVES[Math.max(0, i - 1)][1];
  const slide = MOVES[i][2];
  const dur = slide ? 1.2 : 0.22;
  const k = p(t, a, dur, (x: number) => x);
  const A = cell(prev), Bc = cell(s);
  const hop = slide ? 0 : Math.sin(k * Math.PI) * 50;
  const wig = slide ? Math.sin(k * Math.PI * 4) * 40 : 0;
  return { x: A.x + (Bc.x - A.x) * k + wig, y: A.y + (Bc.y - A.y) * k - hop, s };
};
// labels on squares: [square, text, from, color]
const LBL: [number, string, number, string?][] = [
  [1, "START", 0], [8, "= PRICE ✓", B.price, C.green], ...B.emiAt.map((a, i): [number, string, number] => [2 + i, `EMI ${i + 1}`, a]),
  [14, "???", B.seven], [9, "APP", B.app], [12, "₹1 LAKH", B.lakh], [16, "NO COST EMI", B.tag + 1.5, C.green], [21, "6 MONTHS", B.sixm],
  [25, "SHOP", B.store], [27, "“SAME PRICE”", B.sir], [30, "0 INTEREST", B.bigzero + 0.8], [36, "≈ ₹1 LAKH", 52.7],
];
const Snake: React.FC<{ t: number; at: number; from: number; to: number; color: string; label?: string; ghost?: boolean }> = ({ t, at, from, to, color, label, ghost }) => {
  if (t < at) return null;
  const a = cell(from), b = cell(to);
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const d = `M ${a.x} ${a.y} C ${mx + 160} ${a.y + 40} ${mx - 160} ${b.y - 40} ${b.x} ${b.y}`;
  const k = p(t, at, 0.6);
  return (
    <g opacity={ghost ? 0.55 : 1}>
      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} stroke="#111" strokeWidth={44} fill="none" strokeLinecap="round" />
      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} stroke={color} strokeWidth={32} fill="none" strokeLinecap="round" />
      <path d={d} pathLength={1} strokeDasharray="0.02 0.04" strokeDashoffset={-t * 0.05} stroke="#111" strokeWidth={10} fill="none" opacity={0.35 * k} />
      <g transform={`translate(${a.x} ${a.y}) scale(${k})`}>
        <ellipse rx={38} ry={30} fill={color} stroke="#111" strokeWidth={6} />
        <circle cx={-12} cy={-8} r={7} fill="#fff" /><circle cx={12} cy={-8} r={7} fill="#fff" />
        <circle cx={-12} cy={-8} r={3} fill="#111" /><circle cx={12} cy={-8} r={3} fill="#111" />
        <path d={`M 0 26 l 0 ${14 + Math.sin(t * 12) * 6} m 0 0 l -8 8 m 8 -8 l 8 8`} stroke={C.red} strokeWidth={4} fill="none" />
      </g>
      {label && <text x={a.x + 50} y={a.y - 34} fontFamily={F.headline} fontSize={34} fill="#111" stroke="#F4EAD5" strokeWidth={8} paintOrder="stroke">{label}</text>}
    </g>
  );
};
const Ladder: React.FC<{ t: number; at: number; from: number; to: number; label: string }> = ({ t, at, from, to, label }) => {
  if (t < at) return null;
  const a = cell(from), b = cell(to);
  const k = p(t, at, 0.6);
  const ex = a.x + (b.x - a.x) * k, ey = a.y + (b.y - a.y) * k;
  const ang = Math.atan2(ey - a.y, ex - a.x) + Math.PI / 2;
  const ox = Math.cos(ang) * 26, oy = Math.sin(ang) * 26;
  const rungs = Math.floor(Math.hypot(ex - a.x, ey - a.y) / 40);
  return (
    <g>
      {[-1, 1].map((sgn) => <line key={sgn} x1={a.x + ox * sgn} y1={a.y + oy * sgn} x2={ex + ox * sgn} y2={ey + oy * sgn} stroke={C.green} strokeWidth={12} strokeLinecap="round" />)}
      {Array.from({ length: rungs }, (_, i) => { const q = (i + 0.5) / rungs; const x = a.x + (ex - a.x) * q, y = a.y + (ey - a.y) * q; return <line key={i} x1={x - ox} y1={y - oy} x2={x + ox} y2={y + oy} stroke={C.green} strokeWidth={8} />; })}
      <text x={b.x - 80} y={b.y - 46} fontFamily={F.headline} fontSize={32} fill="#111" stroke="#F4EAD5" strokeWidth={8} paintOrder="stroke" opacity={k}>{label}</text>
    </g>
  );
};
const Dice: React.FC<{ t: number; rolls: [number, number][] }> = ({ t, rolls }) => {
  const r = [...rolls].reverse().find(([a]) => t >= a - 0.6);
  const rolling = r && t < r[0];
  const n = rolling ? 1 + (Math.floor(t * 18) % 6) : r ? r[1] : 1;
  const pips: Record<number, [number, number][]> = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] };
  return (
    <div style={{ width: 170, height: 170, borderRadius: 30, background: C.paper, boxShadow: "0 20px 40px rgba(0,0,0,.5), inset 0 -10px 0 #D9D3C3", position: "relative", transform: `rotate(${rolling ? Math.sin(t * 30) * 25 : 0}deg) translateY(${rolling ? -Math.abs(Math.sin(t * 15)) * 40 : 0}px)` }}>
      {pips[n].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: 30 + x * 45, top: 30 + y * 45, width: 30, height: 30, borderRadius: 15, background: n === 1 ? C.red : C.ink }} />)}
    </div>
  );
};
const ROLLS: [number, number][] = [[B.emiAt[0], 6], [B.seven - 0.6, 6], [B.app, 5], [B.lakh, 3], [B.tag + 1.5, 4], [B.sixm, 5], [B.store, 4], [B.sir, 2], [B.bigzero + 0.8, 3], [B.addup + 0.4, 6]];

export const SaanpSeedi: React.FC = () => {
  const t = useT();
  const pc = pieceAt(t);
  const sh = shake(t, B.rupees + 0.1, 16);
  const info: [number, string, string][] = [[0, "ZERO INTEREST*", C.ink], [B.emiAt[0], "6 EMIs of ₹16,667", C.ink], [B.price, "= the phone's price ✓", "#1F7A4A"], [B.why, "Roll again…", C.ink], [B.seven, "SNAKE! −₹796", C.red], [B.end, "Where did it come from?", C.ink], [B.three, "3 snakes, easiest → hardest", C.ink], [B.question, "1 ladder: the question", "#1F7A4A"], [B.story, "Round 2: the story", C.ink], [B.tag + 1.5, "No Cost EMI · 6 months", "#1F7A4A"], [B.store, "“Same price, just in instalments”", C.ink], [B.bigzero, "0 interest", C.ink], [B.addup, "6 payments ≈ ₹1 lakh", C.ink], [B.catchQ, "Where's the catch?", C.red]];
  const cur = [...info].reverse().find(([a]) => t >= a)!;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 50%, #5B2A1E 0%, #2A1410 70%)" }}>
      {/* mandala-ish border pattern */}
      <AbsoluteFill style={{ background: "repeating-conic-gradient(from 0deg at 30% 50%, rgba(242,193,78,.05) 0 10deg, transparent 10deg 20deg)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        {/* board */}
        <div style={{ position: "absolute", left: BX - 26, top: BY - 26, width: CS * 6 + 52, height: CS * 6 + 52, background: "#7A3B1E", borderRadius: 24, boxShadow: "0 40px 80px rgba(0,0,0,.6), inset 0 0 0 8px #F2C14E" }} />
        {Array.from({ length: 36 }, (_, i) => {
          const s = i + 1, c = cell(s);
          return <div key={s} style={{ position: "absolute", left: c.x - CS / 2, top: c.y - CS / 2, width: CS, height: CS, background: SQ[(s + Math.floor((s - 1) / 6)) % 6], boxShadow: "inset 0 0 0 2px rgba(0,0,0,.18)", fontFamily: F.headline, fontSize: 22, color: "rgba(0,0,0,.35)", padding: 8, boxSizing: "border-box" }}>{s}</div>;
        })}
        {LBL.map(([s, txt, at, col], i) => {
          if (t < at) return null;
          const c = cell(s);
          return <div key={i} style={{ position: "absolute", left: c.x - CS / 2 + 6, top: c.y - 8, width: CS - 12, textAlign: "center", fontFamily: F.headline, fontSize: txt.length > 9 ? 20 : 26, lineHeight: 1, color: col ?? C.ink, transform: `scale(${popIn(t, at, 0.3)})` }}>{txt}</div>;
        })}
        <svg width={1100} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <Snake t={t} at={B.seven - 0.2} from={14} to={4} color={C.red} label={t > B.rupees ? "−₹796" : "???"} />
          <Snake t={t} at={B.costAt[0]} from={23} to={17} color="#E6A93A" label="#1" ghost={t > B.story} />
          <Snake t={t} at={B.costAt[1]} from={29} to={19} color="#D9822B" label="#2" ghost={t > B.story} />
          <Snake t={t} at={B.costAt[2]} from={35} to={22} color="#B5462B" label="#3" ghost={t > B.story} />
          <Ladder t={t} at={B.question} from={5} to={26} label="1 QUESTION" />
        </svg>
        {/* Rahul's piece */}
        <div style={{ position: "absolute", left: pc.x - 60, top: pc.y - 110, width: 120, height: 150 }}>
          <div style={{ position: "absolute", left: 10, top: 100, width: 100, height: 40, borderRadius: "50%", background: "rgba(0,0,0,.35)" }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: 120, height: 120, borderRadius: 60, overflow: "hidden", background: C.highlighter, border: "6px solid #111", boxSizing: "border-box" }}>
            <div style={{ position: "absolute", left: -48, top: -8 }}><Actor t={t} look={RAHUL} width={200} keys={[[0, "neutral"], [B.price, "thumbsUp"], [B.seven, "shocked"], [B.end, "confused"], [B.story, "neutral"], [B.tag + 1.5, "thumbsUp"], [B.catchQ, "shocked"]]} /></div>
          </div>
        </div>
        {/* the swallowed rupees fly out */}
        {t > B.rupees && t < B.rupees + 1.6 && <div style={{ position: "absolute", left: cell(14).x - 40, top: cell(14).y - 60 - p(t, B.rupees, 1.4) * 120, fontFamily: F.headline, fontSize: 70, color: C.red, opacity: 1 - p(t, B.rupees + 1.1, 0.4), textShadow: "0 6px 0 #111" }}>−₹{Math.round(meter796(t))}</div>}
      </div>

      {/* right side: Nikhil rolls, info card */}
      <div style={{ position: "absolute", left: 1150, top: 120 }}><Dice t={t} rolls={ROLLS} /></div>
      <div style={{ position: "absolute", left: 1340, top: 150, fontFamily: HAND, fontWeight: 700, fontSize: 44, color: C.highlighter, transform: "rotate(-4deg)" }}>Nikhil rolls…</div>
      <div style={{ position: "absolute", left: 1110, top: 340, width: 760, background: C.paper, borderRadius: 22, padding: "24px 30px", fontFamily: F.headline, fontSize: 52, lineHeight: 1.1, color: cur[2], boxShadow: "0 24px 50px rgba(0,0,0,.5)", transform: `scale(${popIn(t, cur[0], 0.3)})`, transformOrigin: "left" }}>{cur[1]}</div>
      <div style={{ position: "absolute", left: 1400, top: 520 }}>
        <Actor t={t} look={NIKHIL} width={420} keys={[[0, "explain"], [B.rupees, "shocked"], [B.end, "explain"], [B.question, "thumbsUp"], [B.story, "explain"], [B.addup, "confused"], [B.catchQ, "shocked"]]} talk />
      </div>
      {/* the final snake rises */}
      {t > B.catchQ && (
        <AbsoluteFill style={{ background: "rgba(20,8,6,.6)", opacity: p(t, B.catchQ, 0.3) }}>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <path d={`M 300 1100 C 300 ${900 - 300 * p(t, B.catchQ, 0.8)} 900 ${900 - 200 * p(t, B.catchQ, 0.8)} 760 ${560 - 120 * p(t, B.catchQ, 0.8)}`} stroke="#111" strokeWidth={120} fill="none" strokeLinecap="round" />
            <path d={`M 300 1100 C 300 ${900 - 300 * p(t, B.catchQ, 0.8)} 900 ${900 - 200 * p(t, B.catchQ, 0.8)} 760 ${560 - 120 * p(t, B.catchQ, 0.8)}`} stroke={C.red} strokeWidth={96} fill="none" strokeLinecap="round" />
            <g transform={`translate(760 ${560 - 120 * p(t, B.catchQ, 0.8)})`}>
              <ellipse rx={95} ry={72} fill={C.red} stroke="#111" strokeWidth={12} />
              <circle cx={-34} cy={-20} r={18} fill="#fff" /><circle cx={34} cy={-20} r={18} fill="#fff" />
              <circle cx={-30} cy={-18} r={8} fill="#111" /><circle cx={38} cy={-18} r={8} fill="#111" />
              <path d={`M 0 66 l 0 ${30 + Math.sin(t * 14) * 10} m 0 0 l -16 16 m 16 -16 l 16 16`} stroke={C.highlighter} strokeWidth={8} fill="none" />
            </g>
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", transform: `scale(${popIn(t, B.catchQ + 0.4, 0.4)})` }}>
            <span style={{ fontFamily: F.headline, fontSize: 110, color: C.ink, background: C.highlighter, padding: "6px 40px", borderRadius: 16 }}>Where's the catch?</span>
          </div>
        </AbsoluteFill>
      )}
      <Grain opacity={0.1} />
      <Vignette strength={0.4} />
      <Soundtrack cues={baseCues([...ROLLS.map(([a]): Cue => [a - 0.6, "scribble", 0.35]), [B.rupees + 0.1, "whoosh", 0.6], [B.question, "ding", 0.5], [B.catchQ, "riser", 0.5]])} />
      <EndSlate t={t} id="P" name="Saanp-Seedi" line="Snakes and ladders of debt: traps are snakes, fixes are ladders." />
    </AbsoluteFill>
  );
};
