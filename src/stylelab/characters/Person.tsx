// Character rig for the host (Nikhil) and the viewer (Rahul). Pure SVG, drawn in code, so the
// same character comes out identical in every video and every pose can be tweened.
// Design box: 600 x 1400 (full body, front view). Sandbox for Gate-0 style review only.
import React from "react";
import { fonts } from "../../brand/fonts";

export type Mouth = "smile" | "grin" | "neutral" | "o" | "flat" | "talk" | "smirk" | "frown";
export type Eyes = "open" | "wide" | "closed" | "happy" | "squint";
export type Hand = "relaxed" | "fist" | "open" | "point" | "thumb";
export type Arm = { to: [number, number]; hand: Hand; handAngle?: number; elbowIn?: boolean };
export type Face = { eyes: Eyes; mouth: Mouth; brow: number; browTilt?: number; look?: [number, number] };
export type Pose = { left: Arm; right: Arm; face: Face; tilt?: number; lean?: number };

export type Look = {
  skin: string;
  skinShade: string;
  hair: "quiff" | "sidepart" | "curlytop";
  glasses: boolean;
  beard: "full" | "trim" | "none" | "stubble";
  moustache: boolean;
  headphones: boolean | "neck";
  outfit: "varsity" | "office";
  shirt?: string;
  pants?: string;
};

const INK = "#16161A";
const OUT = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const NIKHIL: Look = { skin: "#C98A5E", skinShade: "#AD6F45", hair: "curlytop", glasses: true, beard: "trim", moustache: true, headphones: "neck", outfit: "varsity" };
export const RAHUL: Look = { skin: "#B97B52", skinShade: "#A2663F", hair: "sidepart", glasses: false, beard: "stubble", moustache: true, headphones: false, outfit: "office" };

// ---------- palette per outfit ----------
const OUTFIT = {
  varsity: { body: "#1B1B20", sleeve: "#EFE6D0", rib: "#1B1B20", stripe: "#EFE6D0", tee: "#6F7A45", pants: "#5E6A3B", pantsShade: "#4D5830", shoe: "#1D1D22", sole: "#F4F1E8" },
  office: { body: "#8DB7DD", sleeve: "#8DB7DD", rib: "#8DB7DD", stripe: "#7AA6CF", tee: "#8DB7DD", pants: "#2E3550", pantsShade: "#252B42", shoe: "#2A1F1A", sole: "#2A1F1A" },
};

const outfitOf = (look: Look) => ({ ...OUTFIT[look.outfit], ...(look.shirt ? { body: look.shirt, sleeve: look.shirt, rib: look.shirt, tee: look.shirt } : {}), ...(look.pants ? { pants: look.pants } : {}) });

// ---------- hands (local frame: wrist at 0,0, fingers point +y) ----------
const HandShape: React.FC<{ kind: Hand; skin: string; shade: string }> = ({ kind, skin, shade }) => {
  const s = { fill: skin, ...OUT };
  if (kind === "open") {
    return (
      <g>
        {[-22, -7, 8, 22].map((x, i) => (
          <rect key={i} x={x - 8} y={30} width={16} height={i === 0 || i === 3 ? 44 : 52} rx={8} {...s} />
        ))}
        <rect x={-30} y={-2} width={60} height={52} rx={22} {...s} />
        <rect x={20} y={6} width={16} height={40} rx={8} transform="rotate(-40 28 10)" {...s} />
      </g>
    );
  }
  if (kind === "point") {
    return (
      <g>
        <rect x={-14} y={36} width={18} height={62} rx={9} {...s} />
        <rect x={-30} y={-2} width={58} height={54} rx={22} {...s} />
        <path d="M -14 40 h 34" stroke={shade} strokeWidth={5} strokeLinecap="round" />
        <rect x={18} y={4} width={16} height={34} rx={8} transform="rotate(-30 26 8)" {...s} />
      </g>
    );
  }
  if (kind === "thumb") {
    return (
      <g transform="translate(0 -6)">
        <rect x={-14} y={-58} width={24} height={56} rx={12} {...s} />
        <rect x={-32} y={-14} width={64} height={60} rx={20} {...s} />
        <path d="M -22 8 h 44 M -22 24 h 44" stroke={shade} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  }
  if (kind === "fist") {
    return (
      <g>
        <rect x={-30} y={-2} width={60} height={56} rx={22} {...s} />
        <path d="M -20 30 h 36" stroke={shade} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  }
  // relaxed
  return (
    <g>
      <rect x={-28} y={-2} width={56} height={62} rx={24} {...s} />
      <path d="M -10 46 v 10 M 6 46 v 12" stroke={shade} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

// ---------- arm: two-bone IK from shoulder to a wrist target (design coords) ----------
const L1 = 175;
const L2 = 160;
const ang = (dx: number, dy: number) => (Math.atan2(-dx, dy) * 180) / Math.PI; // SVG rotation that points "down" along (dx, dy)

const ArmView: React.FC<{ arm: Arm; x: number; y: number; side: 1 | -1; look: Look }> = ({ arm, x, y, side, look }) => {
  const o = outfitOf(look);
  const sleeveW = look.outfit === "varsity" ? 78 : 66;
  const foreW = look.outfit === "varsity" ? 68 : 58;
  const [tx, ty] = arm.to;
  let dx = tx - x;
  let dy = ty - y;
  let d = Math.hypot(dx, dy);
  const dMax = L1 + L2 - 2;
  const dMin = Math.abs(L1 - L2) + 20;
  const k = Math.min(dMax, Math.max(dMin, d)) / d;
  dx *= k; dy *= k; d = Math.hypot(dx, dy);
  const base = Math.atan2(dy, dx);
  const alpha = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  // elbow bends outward (away from the body) by default
  const bend = (arm.elbowIn ? -1 : 1) * (side === -1 ? -1 : 1);
  const eb = base + bend * alpha;
  const ex = x + L1 * Math.cos(eb);
  const ey = y + L1 * Math.sin(eb);
  const t1 = ang(ex - x, ey - y);
  const t2 = ang(x + dx - ex, y + dy - ey);
  const hand = arm.hand === "thumb" ? 0 : (arm.handAngle ?? t2);
  return (
    <g>
      <g transform={`translate(${x} ${y}) rotate(${t1})`}>
        <rect x={-sleeveW / 2} y={-30} width={sleeveW} height={L1 + 50} rx={sleeveW / 2} fill={o.sleeve} {...OUT} />
      </g>
      <g transform={`translate(${ex} ${ey}) rotate(${t2})`}>
        <rect x={-foreW / 2} y={-26} width={foreW} height={L2 + 26} rx={foreW / 2} fill={o.sleeve} {...OUT} />
        {look.outfit === "varsity" ? (
          <g>
            <rect x={-foreW / 2 + 2} y={L2 - 26} width={foreW - 4} height={30} rx={8} fill={o.rib} {...OUT} />
            <path d={`M ${-foreW / 2 + 8} ${L2 - 15} h ${foreW - 16} M ${-foreW / 2 + 8} ${L2 - 5} h ${foreW - 16}`} stroke={o.stripe} strokeWidth={4} />
          </g>
        ) : (
          <rect x={-foreW / 2 + 2} y={L2 - 22} width={foreW - 4} height={24} rx={6} fill="#A9CBEA" {...OUT} />
        )}
      </g>
      <g transform={`translate(${x + dx} ${y + dy}) rotate(${hand}) scale(${side === -1 ? 1 : -1} 1)`}>
        <g transform="scale(1.18)"><HandShape kind={arm.hand} skin={look.skin} shade={look.skinShade} /></g>
      </g>
    </g>
  );
};

// ---------- face ----------
const FaceView: React.FC<{ face: Face; look: Look; blink?: boolean }> = ({ face, look, blink }) => {
  const [lx, ly] = face.look ?? [0, 0];
  const eyeY = 262;
  const eyeX = [252, 348];
  const eyes = blink ? "closed" : face.eyes;
  const browY = 214 - face.brow * 12;
  const tilt = face.browTilt ?? 0; // + = angry (inner ends down), - = worried
  const mouthY = 352;
  const beard = look.beard === "full";
  const lipFill = beard ? "#2A1A16" : "#5A2A22";
  const mouth = (() => {
    switch (face.mouth) {
      case "smile": return <path d={`M 264 ${mouthY + 6} Q 300 ${mouthY + 32} 336 ${mouthY + 6}`} fill="none" stroke={beard ? "#F4F1E8" : INK} strokeWidth={beard ? 6 : 7} strokeLinecap="round" />;
      case "grin": return <path d={`M 262 ${mouthY - 4} Q 300 ${mouthY + 44} 338 ${mouthY - 4} Z`} fill="#F4F1E8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
      case "o": return <ellipse cx={300} cy={mouthY + 12} rx={18} ry={26} fill={lipFill} stroke={INK} strokeWidth={6} />;
      case "talk": return <path d={`M 272 ${mouthY} Q 300 ${mouthY + 30} 328 ${mouthY} Z`} fill={lipFill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
      case "flat": return <path d={`M 274 ${mouthY + 6} h 52`} stroke={beard ? "#F4F1E8" : INK} strokeWidth={7} strokeLinecap="round" />;
      case "smirk": return <path d={`M 276 ${mouthY + 8} Q 304 ${mouthY + 14} 330 ${mouthY - 6}`} fill="none" stroke={beard ? "#F4F1E8" : INK} strokeWidth={7} strokeLinecap="round" />;
      case "frown": return <path d={`M 272 ${mouthY + 14} Q 300 ${mouthY - 6} 328 ${mouthY + 14}`} fill="none" stroke={beard ? "#F4F1E8" : INK} strokeWidth={7} strokeLinecap="round" />;
      default: return <path d={`M 278 ${mouthY + 4} Q 300 ${mouthY + 12} 322 ${mouthY + 4}`} fill="none" stroke={beard ? "#F4F1E8" : INK} strokeWidth={7} strokeLinecap="round" />;
    }
  })();
  return (
    <g>
      {/* eyes */}
      {eyeX.map((x, i) => {
        if (eyes === "closed") return <path key={i} d={`M ${x - 20} ${eyeY + 2} Q ${x} ${eyeY + 14} ${x + 20} ${eyeY + 2}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
        if (eyes === "happy") return <path key={i} d={`M ${x - 20} ${eyeY + 8} Q ${x} ${eyeY - 14} ${x + 20} ${eyeY + 8}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
        const ry = eyes === "wide" ? 25 : eyes === "squint" ? 10 : 19;
        const rx = eyes === "wide" ? 21 : 17;
        const pr = eyes === "wide" ? 9 : 11;
        return (
          <g key={i}>
            <ellipse cx={x} cy={eyeY} rx={rx} ry={ry} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
            <circle cx={x + lx * 7} cy={eyeY + ly * 6 + (eyes === "squint" ? 0 : 2)} r={pr} fill="#2B1B14" />
            <circle cx={x + lx * 7 + 4} cy={eyeY + ly * 6 - 3} r={3.5} fill="#FFFFFF" />
          </g>
        );
      })}
      {/* brows */}
      <path d={`M 222 ${browY - tilt * 8} Q 250 ${browY - 8} 278 ${browY + 4 + tilt * 10}`} fill="none" stroke={look.hair === "quiff" ? "#141417" : "#1B1310"} strokeWidth={15} strokeLinecap="round" />
      <path d={`M 322 ${browY + 4 + tilt * 10} Q 350 ${browY - 8} 378 ${browY - tilt * 8}`} fill="none" stroke={look.hair === "quiff" ? "#141417" : "#1B1310"} strokeWidth={15} strokeLinecap="round" />
      {/* glasses */}
      {look.glasses && (
        <g fill="rgba(255,255,255,.12)" stroke="#121215" strokeWidth={8} strokeLinejoin="round">
          <rect x={210} y={232} width={82} height={60} rx={14} />
          <rect x={308} y={232} width={82} height={60} rx={14} />
          <path d="M 292 252 q 8 -8 16 0" fill="none" />
          <path d="M 210 246 L 178 238 M 390 246 L 422 238" fill="none" />
          <path d="M 222 244 l 18 -6" stroke="rgba(255,255,255,.7)" strokeWidth={5} fill="none" />
        </g>
      )}
      {/* nose */}
      <path d="M 300 278 q -8 30 -2 40 q 10 4 18 -2" fill="none" stroke={look.skinShade} strokeWidth={7} strokeLinecap="round" />
      {mouth}
    </g>
  );
};

const Head: React.FC<{ pose: Pose; look: Look; blink?: boolean }> = ({ pose, look, blink }) => {
  const beardFill = "#1C1A1C";
  return (
    <g transform={`rotate(${pose.tilt ?? 0} 300 420) translate(300 430) scale(1.12) translate(-300 -430)`}>
      {/* neck */}
      <rect x={262} y={370} width={76} height={80} fill={look.skinShade} {...OUT} />
      {look.headphones === "neck" && (
        <g>
          <path d="M 214 452 Q 300 520 386 452" fill="none" stroke="#2A2A31" strokeWidth={20} strokeLinecap="round" />
          <rect x={196} y={414} width={50} height={84} rx={22} fill="#2A2A31" {...OUT} transform="rotate(-24 221 456)" />
          <rect x={354} y={414} width={50} height={84} rx={22} fill="#2A2A31" {...OUT} transform="rotate(24 379 456)" />
          <rect x={210} y={430} width={12} height={52} rx={6} fill="#4A4A55" transform="rotate(-24 221 456)" />
          <rect x={378} y={430} width={12} height={52} rx={6} fill="#4A4A55" transform="rotate(24 379 456)" />
        </g>
      )}
      {/* ears */}
      <ellipse cx={178} cy={280} rx={24} ry={34} fill={look.skin} {...OUT} />
      <ellipse cx={422} cy={280} rx={24} ry={34} fill={look.skin} {...OUT} />
      {/* face */}
      <path d="M 186 200 Q 186 120 300 118 Q 414 120 414 200 L 414 300 Q 414 418 300 424 Q 186 418 186 300 Z" fill={look.skin} {...OUT} />
      {/* beard */}
      {look.beard === "full" && (
        <path d="M 188 268 L 192 330 Q 206 420 300 430 Q 394 420 408 330 L 412 268 Q 402 300 392 318 Q 360 318 340 334 Q 300 322 260 334 Q 240 318 208 318 Q 198 300 188 268 Z" fill={beardFill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      )}
      {look.beard === "trim" && (
        <g>
          <path d="M 189 292 Q 190 408 300 438 Q 410 408 411 292 Q 408 326 398 342 Q 376 384 332 388 Q 300 382 268 388 Q 224 384 202 342 Q 192 326 189 292 Z" fill={beardFill} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M 284 384 Q 300 378 316 384 L 312 404 Q 300 408 288 404 Z" fill={beardFill} />
        </g>
      )}
      {look.beard === "stubble" && <path d="M 196 320 Q 210 412 300 420 Q 390 412 404 320 Q 380 380 300 386 Q 220 380 196 320 Z" fill={look.skinShade} opacity={0.55} />}
      {look.moustache && <path d={look.beard === "trim" ? "M 254 346 Q 262 326 300 328 Q 338 326 346 346 Q 330 340 300 342 Q 270 340 254 346 Z" : look.beard === "full" ? "M 254 338 Q 300 316 346 338 Q 324 330 300 334 Q 276 330 254 338 Z" : "M 262 336 Q 300 320 338 336 Q 300 330 262 336 Z"} fill={beardFill} stroke={INK} strokeWidth={4} />}
      {/* hair */}
      {look.hair === "curlytop" ? (
        <g>
          {/* faded sides */}
          <path d="M 186 262 Q 180 190 206 160 L 232 168 Q 206 200 204 262 Z" fill="#231D1F" opacity={0.75} />
          <path d="M 414 262 Q 420 190 394 160 L 368 168 Q 394 200 396 262 Z" fill="#231D1F" opacity={0.75} />
          {/* tall curly top: a base plus a crown of curls */}
          <path d="M 200 176 Q 196 120 224 96 L 380 96 Q 408 120 400 176 Q 360 156 300 158 Q 240 156 200 176 Z" fill="#17151A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {[[212,128,30],[234,98,32],[266,80,34],[302,72,35],[340,74,35],[374,88,33],[398,118,28],[254,116,30],[292,106,30],[332,108,30],[368,122,26],[224,154,22],[388,150,22],[402,92,22]].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#17151A" stroke={INK} strokeWidth={5} />
          ))}
          {[[212,128,30],[234,98,32],[266,80,34],[302,72,35],[340,74,35],[374,88,33],[398,118,28],[254,116,30],[292,106,30],[332,108,30],[368,122,26],[224,154,22],[388,150,22],[402,92,22]].map(([cx, cy, r], i) => (
            <circle key={"f" + i} cx={cx} cy={cy} r={r - 4} fill="#17151A" />
          ))}
          {[[262,78],[300,68],[340,70],[376,86],[246,110],[318,104]].map(([x, y], i) => (
            <path key={"h" + i} d={`M ${x - 10} ${y + 4} q 10 -12 20 0`} fill="none" stroke="#3A3640" strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
      ) : look.hair === "quiff" ? (
        <path d="M 182 236 Q 166 140 210 96 Q 236 50 296 34 Q 360 22 396 52 Q 380 54 372 62 Q 432 92 420 236 Q 410 186 384 166 Q 344 154 300 150 Q 252 156 222 170 Q 194 190 182 236 Z" fill="#141417" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      ) : (
        <path d="M 184 240 Q 172 150 230 118 Q 290 92 360 110 Q 420 132 418 236 Q 404 176 380 160 Q 330 150 268 166 Q 236 140 222 172 Q 196 196 184 240 Z" fill="#1B1310" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      )}
      {look.hair === "quiff" && <path d="M 236 92 Q 280 52 350 50 M 252 118 Q 300 90 380 96" fill="none" stroke="#3A3A44" strokeWidth={6} strokeLinecap="round" />}
      <FaceView face={pose.face} look={look} blink={blink} />
      {/* headphones */}
      {look.headphones === true && (
        <g>
          <path d="M 170 250 Q 160 70 300 58 Q 440 70 430 250" fill="none" stroke="#2A2A31" strokeWidth={22} strokeLinecap="round" />
          <path d="M 170 250 Q 160 70 300 58 Q 440 70 430 250" fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" opacity={0} />
          <rect x={146} y={226} width={54} height={104} rx={24} fill="#2A2A31" {...OUT} />
          <rect x={400} y={226} width={54} height={104} rx={24} fill="#2A2A31" {...OUT} />
          <rect x={156} y={244} width={14} height={68} rx={7} fill="#4A4A55" />
          <rect x={430} y={244} width={14} height={68} rx={7} fill="#4A4A55" />
        </g>
      )}
    </g>
  );
};

const Torso: React.FC<{ look: Look }> = ({ look }) => {
  const o = outfitOf(look);
  if (look.outfit === "varsity") {
    return (
      <g>
        {/* tee */}
        <path d="M 250 440 L 350 440 L 352 820 L 248 820 Z" fill={o.tee} {...OUT} />
        <path d="M 262 440 Q 300 476 338 440" fill="none" stroke="#56602F" strokeWidth={8} />
        {/* jacket halves */}
        <path d="M 160 470 Q 170 444 236 436 L 268 452 L 262 834 L 168 834 Q 156 650 160 470 Z" fill={o.body} {...OUT} />
        <path d="M 440 470 Q 430 444 364 436 L 332 452 L 338 834 L 432 834 Q 444 650 440 470 Z" fill={o.body} {...OUT} />
        {/* rib collar */}
        <path d="M 236 436 L 268 452 L 262 560" fill="none" stroke={o.stripe} strokeWidth={14} strokeLinecap="round" />
        <path d="M 364 436 L 332 452 L 338 560" fill="none" stroke={o.stripe} strokeWidth={14} strokeLinecap="round" />
        {/* hem band */}
        <rect x={166} y={800} width={98} height={40} rx={8} fill={o.rib} {...OUT} />
        <rect x={336} y={800} width={98} height={40} rx={8} fill={o.rib} {...OUT} />
        <path d="M 172 814 h 86 M 172 826 h 86 M 342 814 h 86 M 342 826 h 86" stroke={o.stripe} strokeWidth={4} />
        {/* snaps */}
        {[520, 600, 680, 760].map((y) => (
          <circle key={y} cx={258} cy={y} r={7} fill={o.stripe} />
        ))}
        {/* ₹ chenille patch, our own mark instead of a letter */}
        <g transform="translate(352 590) rotate(-6) scale(0.85)">
          <rect x={-40} y={-46} width={80} height={92} rx={14} fill={o.sleeve} stroke={INK} strokeWidth={5} />
          <text x={0} y={26} textAnchor="middle" fontFamily={fonts.headline} fontSize={74} fill={INK}>₹</text>
        </g>
        {/* welt pocket */}
        <path d="M 186 700 l 34 -18" stroke={o.stripe} strokeWidth={10} strokeLinecap="round" />
      </g>
    );
  }
  // office shirt, lanyard
  return (
    <g>
      <path d="M 166 476 Q 176 446 250 438 L 350 438 Q 424 446 434 476 Q 444 660 430 830 L 170 830 Q 156 660 166 476 Z" fill={o.body} {...OUT} />
      <path d="M 300 450 L 300 830" stroke="#6E9BC6" strokeWidth={5} />
      {[520, 600, 680, 760].map((y) => (
        <circle key={y} cx={312} cy={y} r={6} fill="#F4F1E8" stroke={INK} strokeWidth={3} />
      ))}
      <path d="M 250 438 L 300 470 L 282 500 Z M 350 438 L 300 470 L 318 500 Z" fill="#A9CBEA" {...OUT} />
      {/* lanyard + ID card */}
      <path d="M 262 452 Q 270 600 300 640 Q 330 600 338 452" fill="none" stroke="#C0392B" strokeWidth={9} />
      <rect x={262} y={636} width={76} height={100} rx={10} fill="#F4F1E8" {...OUT} />
      <rect x={276} y={652} width={48} height={40} rx={6} fill="#B9C2CF" />
      <path d="M 278 708 h 44 M 278 722 h 30" stroke="#8A8F99" strokeWidth={5} strokeLinecap="round" />
      {/* belt */}
      <rect x={172} y={812} width={256} height={30} fill="#2A1F1A" {...OUT} />
      <rect x={284} y={814} width={32} height={26} rx={4} fill="#C9B26A" stroke={INK} strokeWidth={3} />
    </g>
  );
};

const Legs: React.FC<{ look: Look }> = ({ look }) => {
  const o = outfitOf(look);
  const cargo = look.outfit === "varsity";
  return (
    <g>
      <path d={cargo ? "M 178 830 L 300 830 L 296 1300 L 196 1300 Q 182 1050 178 830 Z" : "M 182 836 L 300 836 L 294 1300 L 204 1300 Q 188 1050 182 836 Z"} fill={o.pants} {...OUT} />
      <path d={cargo ? "M 422 830 L 300 830 L 304 1300 L 404 1300 Q 418 1050 422 830 Z" : "M 418 836 L 300 836 L 306 1300 L 396 1300 Q 412 1050 418 836 Z"} fill={o.pants} {...OUT} />
      {cargo && (
        <g>
          <rect x={170} y={980} width={60} height={110} rx={10} fill={o.pantsShade} {...OUT} />
          <rect x={370} y={980} width={60} height={110} rx={10} fill={o.pantsShade} {...OUT} />
          <path d="M 170 1006 h 60 M 370 1006 h 60" stroke={INK} strokeWidth={5} />
          <path d="M 248 1160 q 0 40 0 120 M 352 1160 q 0 40 0 120" stroke={o.pantsShade} strokeWidth={6} />
        </g>
      )}
      {/* shoes */}
      {[[246, -1], [354, 1]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} 1300)`}>
          {cargo ? (
            <g>
              <path d={`M ${-56} -20 L ${-56} 40 L ${s * 0 + 64} 40 Q 70 6 30 -2 L 30 -28 L -52 -28 Z`} transform={s === -1 ? "scale(-1 1)" : undefined} fill={o.shoe} {...OUT} />
              <rect x={-64} y={34} width={128} height={24} rx={10} fill={o.sole} {...OUT} />
              <path d="M -24 -10 h 30 M -24 4 h 30 M -24 18 h 30" stroke="#F4F1E8" strokeWidth={5} strokeLinecap="round" transform={s === -1 ? "scale(-1 1)" : undefined} />
            </g>
          ) : (
            <path d="M -50 0 L -50 30 Q -50 48 -30 48 L 62 48 Q 76 46 70 30 Q 60 8 24 4 L 24 0 Z" transform={s === -1 ? "scale(-1 1)" : undefined} fill={o.shoe} {...OUT} />
          )}
        </g>
      ))}
    </g>
  );
};

export const Person: React.FC<{ look: Look; pose: Pose; blink?: boolean; width?: number; style?: React.CSSProperties }> = ({ look, pose, blink, width = 600, style }) => (
  <svg width={width} height={(width * 1400) / 600} viewBox="0 0 600 1400" style={{ overflow: "visible", ...style }}>
    <ellipse cx={300} cy={1362} rx={190} ry={20} fill="rgba(0,0,0,.18)" />
    <g transform={`rotate(${pose.lean ?? 0} 300 1300)`}>
      <Legs look={look} />
      <Torso look={look} />
      <Head pose={pose} look={look} blink={blink} />
      <ArmView arm={pose.left} x={176} y={486} side={-1} look={look} />
      <ArmView arm={pose.right} x={424} y={486} side={1} look={look} />
    </g>
  </svg>
);

// ---------- named poses (wrist targets in the 600 x 1400 design box) ----------
export const POSES: Record<string, Pose> = {
  neutral: { left: { to: [132, 810], hand: "relaxed" }, right: { to: [468, 810], hand: "relaxed" }, face: { eyes: "open", mouth: "smile", brow: 0 } },
  explain: {
    left: { to: [112, 690], hand: "open", handAngle: 160 },
    right: { to: [610, 320], hand: "point", handAngle: -125 },
    face: { eyes: "open", mouth: "talk", brow: 0.6, browTilt: -0.2, look: [1, -0.3] },
    tilt: 4,
  },
  shocked: {
    left: { to: [196, 390], hand: "open", handAngle: 175 },
    right: { to: [404, 390], hand: "open", handAngle: -175 },
    face: { eyes: "wide", mouth: "o", brow: 1.6, browTilt: -0.5 },
    lean: -2,
  },
  thumbsUp: {
    left: { to: [132, 810], hand: "relaxed" },
    right: { to: [520, 540], hand: "thumb" },
    face: { eyes: "happy", mouth: "grin", brow: 0.5 },
    tilt: -4,
  },
  facepalm: {
    left: { to: [160, 790], hand: "relaxed" },
    right: { to: [372, 360], hand: "open", handAngle: 150 },
    face: { eyes: "closed", mouth: "frown", brow: -0.3, browTilt: 0.6 },
    tilt: 8,
  },
  confused: {
    left: { to: [186, 250], hand: "open", handAngle: 200 },
    right: { to: [450, 800], hand: "relaxed" },
    face: { eyes: "open", mouth: "flat", brow: 0.8, browTilt: -0.7, look: [-1, 0] },
    tilt: -6,
  },
};

export const SALES: Look = { skin: "#C48A60", skinShade: "#A86E46", hair: "sidepart", glasses: false, beard: "none", moustache: true, headphones: false, outfit: "office", shirt: "#B5574B", pants: "#3B3B44" };
