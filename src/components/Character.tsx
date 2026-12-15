import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, toneColor, Tone } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { pop } from "../lib/anim";

export type Who = "rahul" | "salesperson" | "cashier" | "bank" | "shop" | "govt" | "unknown" | "lender" | "insurer";
export type Pose = "idle" | "talk" | "shock" | "happy" | "point" | "hidden";

const skin = "#C98E64";
const cloth = "#3A3F55";
const clothB = "#4B4F63";
const line = colors.ink;
const hair = "#4A3426";

const Face: React.FC<{ cx: number; cy: number; pose: Pose; frame: number; r?: number }> = ({ cx, cy, pose, frame, r = 1 }) => {
  const blink = frame % 96 > 90 ? 0.15 : 1;
  const eyeR = pose === "shock" ? 9 * r : 7 * r;
  const talk = pose === "talk" ? Math.abs(Math.sin(frame / 3.2)) : 0;
  return (
    <g>
      <ellipse cx={cx - 18 * r} cy={cy} rx={eyeR} ry={eyeR * blink} fill={line} />
      <ellipse cx={cx + 18 * r} cy={cy} rx={eyeR} ry={eyeR * blink} fill={line} />
      {pose === "shock" ? (
        <ellipse cx={cx} cy={cy + 30 * r} rx={10 * r} ry={14 * r} fill={line} />
      ) : pose === "happy" ? (
        <path d={`M ${cx - 20 * r} ${cy + 22 * r} Q ${cx} ${cy + 42 * r} ${cx + 20 * r} ${cy + 22 * r}`} stroke={line} strokeWidth={6 * r} fill="none" strokeLinecap="round" />
      ) : (
        <ellipse cx={cx} cy={cy + 28 * r} rx={14 * r} ry={3 * r + talk * 9 * r} fill={line} />
      )}
    </g>
  );
};

const Person: React.FC<{ who: Who; pose: Pose; frame: number }> = ({ who, pose, frame }) => {
  const arm = pose === "point" ? -50 : pose === "shock" ? -25 : 0;
  return (
    <g>
      {/* body */}
      <path d="M 90 520 Q 90 330 200 320 Q 310 330 310 520 Z" fill={who === "salesperson" ? colors.paperDim : who === "cashier" ? clothB : cloth} />
      {who === "salesperson" && <path d="M 200 330 L 186 360 L 200 450 L 214 360 Z" fill={cloth} />}
      {who === "cashier" && <rect x="150" y="380" width="100" height="60" rx="10" fill={colors.paperDim} />}
      {/* arms */}
      <g transform={`rotate(${arm} 290 360)`}>
        <rect x="282" y="350" width="34" height="140" rx="17" fill={who === "salesperson" ? colors.paperDim : cloth} />
        <circle cx="299" cy="495" r="20" fill={skin} />
      </g>
      <rect x="84" y="350" width="34" height="140" rx="17" fill={who === "salesperson" ? colors.paperDim : cloth} />
      <circle cx="101" cy="495" r="20" fill={skin} />
      {/* neck + head */}
      <rect x="182" y="270" width="36" height="60" fill={skin} />
      <circle cx="200" cy="200" r="92" fill={skin} />
      {/* hair */}
      {who === "rahul" && <path d="M 110 190 Q 110 100 200 100 Q 300 100 292 196 Q 270 140 200 146 Q 140 146 110 190 Z" fill={hair} />}
      {who === "salesperson" && <path d="M 112 176 Q 130 104 200 106 Q 276 108 288 176 Q 240 130 112 176 Z" fill={hair} />}
      {who === "cashier" && <path d="M 108 230 Q 96 104 200 104 Q 306 104 292 230 Q 290 150 200 150 Q 120 150 108 230 Z" fill={hair} />}
      <Face cx={200} cy={210} pose={pose} frame={frame} />
    </g>
  );
};

const Building: React.FC<{ who: Who; pose: Pose; frame: number }> = ({ who, pose, frame }) => {
  if (who === "shop") {
    return (
      <g>
        <rect x="60" y="200" width="280" height="320" rx="10" fill={colors.paperDim} />
        {Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d={`M ${60 + i * 40} 150 h 40 v 70 q -20 20 -40 0 Z`} fill={i % 2 ? colors.paper : cloth} />
        ))}
        <rect x="60" y="130" width="280" height="24" fill={line} />
        <rect x="100" y="250" width="200" height="140" rx="8" fill={colors.paper} />
        <Face cx={200} cy={300} pose={pose} frame={frame} r={1.1} />
        <rect x="170" y="410" width="60" height="110" fill={cloth} />
      </g>
    );
  }
  if (who === "govt") {
    // the empty "fourth chair" that lights up when the government appears
    return (
      <g>
        <rect x="110" y="70" width="180" height="300" rx="24" fill={pose === "hidden" ? colors.inkLine : cloth} />
        <rect x="90" y="330" width="220" height="60" rx="14" fill={pose === "hidden" ? colors.inkLine : clothB} />
        <rect x="110" y="390" width="22" height="130" fill={pose === "hidden" ? colors.inkLine : line} />
        <rect x="268" y="390" width="22" height="130" fill={pose === "hidden" ? colors.inkLine : line} />
        {pose !== "hidden" && (
          <g>
            <circle cx="200" cy="170" r="70" fill={colors.paperDim} />
            <Face cx={200} cy={160} pose={pose} frame={frame} r={0.9} />
            <rect x="150" y="270" width="100" height="40" rx="6" fill={colors.paper} />
            <text x="200" y="299" textAnchor="middle" fontFamily={fonts.mono} fontWeight={700} fontSize="26" fill={line}>GST</text>
          </g>
        )}
      </g>
    );
  }
  // bank, lender, insurer: columns + pediment, no logo
  return (
    <g>
      <path d="M 40 190 L 200 90 L 360 190 Z" fill={colors.paperDim} />
      <rect x="50" y="190" width="300" height="30" fill={colors.paper} />
      {[80, 140, 200, 260, 320].map((x) => (
        <rect key={x} x={x - 16} y="220" width="32" height="240" fill={colors.paper} />
      ))}
      <rect x="40" y="460" width="320" height="50" fill={colors.paperDim} />
      <rect x="120" y="250" width="160" height="110" rx="10" fill={cloth} />
      <g transform="translate(0 -10)">
        <Face cx={200} cy={300} pose={pose} frame={frame} r={1} />
      </g>
      <text x="200" y="160" textAnchor="middle" fontFamily={fonts.headline} fontSize="40" fill={line}>
        {who === "insurer" ? "INSURER" : who === "lender" ? "LENDER" : "BANK"}
      </text>
    </g>
  );
};

// A brand character. Generic on purpose: no real logos, faces or people.
export const Character: React.FC<{ who: Who; pose?: Pose; label?: string; tone?: Tone; flip?: boolean; bob?: boolean }> = ({
  who, pose = "idle", label, tone = "neutral", flip, bob = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = pop(frame, fps);
  const y = bob ? Math.sin(frame / 18) * 5 : 0;
  const isPerson = who === "rahul" || who === "salesperson" || who === "cashier" || who === "unknown";
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
      <svg viewBox="0 0 400 540" style={{ width: "100%", flex: 1, transform: `translateY(${(1 - enter) * 80 + y}px) scaleX(${flip ? -1 : 1})`, opacity: enter }}>
        {who === "unknown" ? (
          <g opacity={0.9}>
            <circle cx="200" cy="200" r="92" fill={colors.inkLine} />
            <path d="M 90 520 Q 90 330 200 320 Q 310 330 310 520 Z" fill={colors.inkLine} />
            <text x="200" y="232" textAnchor="middle" fontFamily={fonts.headline} fontSize="110" fill={colors.paperDim}>?</text>
          </g>
        ) : isPerson ? (
          <Person who={who} pose={pose} frame={frame} />
        ) : (
          <Building who={who} pose={pose} frame={frame} />
        )}
      </svg>
      {label && (
        <div style={{ marginTop: 10, padding: "8px 22px", borderRadius: 999, background: tone === "neutral" ? colors.inkSoft : toneColor(tone), color: tone === "neutral" ? colors.paper : colors.ink, fontFamily: fonts.body, fontWeight: 800, fontSize: 34, opacity: enter }}>
          {label}
        </div>
      )}
    </div>
  );
};
