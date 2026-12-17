import React from "react";
import { AbsoluteFill } from "remotion";
import { colors } from "../../brand/tokens";
import { fonts } from "../../brand/fonts";
import { Person, POSES, NIKHIL, RAHUL } from "./Person";

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: fonts.mono, fontSize: 26, color: colors.paperDim, letterSpacing: 3, textAlign: "center", marginTop: 6 }}>{children}</div>
);

export const NikhilPoses: React.FC = () => (
  <AbsoluteFill style={{ background: colors.ink, padding: "40px 30px" }}>
    <div style={{ fontFamily: fonts.headline, fontSize: 58, color: colors.paper }}>
      NIKHIL <span style={{ fontFamily: fonts.mono, fontSize: 28, color: colors.paperDim, letterSpacing: 3 }}>· HOST · POSE SHEET v1</span>
    </div>
    <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", marginTop: 20 }}>
      {(["neutral", "explain", "shocked", "thumbsUp", "facepalm"] as const).map((k) => (
        <div key={k}>
          <Person look={NIKHIL} pose={POSES[k]} width={330} />
          <Label>{k.toUpperCase()}</Label>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const Duo: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #2A2A33 0%, #111114 70%)" }}>
    <div style={{ position: "absolute", left: 80, top: 60, fontFamily: fonts.headline, fontSize: 64, color: colors.paper, lineHeight: 1.1 }}>
      Nikhil <span style={{ color: colors.paperDim, fontSize: 40 }}>the guide</span>
      <br />
      Rahul <span style={{ color: colors.paperDim, fontSize: 40 }}>the viewer</span>
    </div>
    <div style={{ position: "absolute", left: 470, top: 140 }}>
      <Person look={NIKHIL} pose={POSES.explain} width={400} />
    </div>
    <div style={{ position: "absolute", left: 1060, top: 215 }}>
      <Person look={RAHUL} pose={POSES.confused} width={365} />
    </div>
    <div style={{ position: "absolute", left: 1420, top: 210, background: colors.paper, borderRadius: 24, padding: "22px 30px", fontFamily: fonts.body, fontWeight: 800, fontSize: 38, color: colors.ink, maxWidth: 400 }}>
      "But the ad said zero interest…"
    </div>
  </AbsoluteFill>
);

export const RahulPoses: React.FC = () => (
  <AbsoluteFill style={{ background: colors.ink, padding: "40px 30px" }}>
    <div style={{ fontFamily: fonts.headline, fontSize: 58, color: colors.paper }}>
      RAHUL <span style={{ fontFamily: fonts.mono, fontSize: 28, color: colors.paperDim, letterSpacing: 3 }}>· VIEWER · SAME RIG</span>
    </div>
    <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", marginTop: 20 }}>
      {(["neutral", "confused", "shocked", "thumbsUp", "facepalm"] as const).map((k) => (
        <div key={k}>
          <Person look={RAHUL} pose={POSES[k]} width={330} />
          <Label>{k.toUpperCase()}</Label>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const Hero: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #2A2A33 0%, #111114 70%)" }}>
    <div style={{ position: "absolute", left: 70, top: 70, fontFamily: fonts.headline, fontSize: 120, color: colors.paper, lineHeight: 1 }}>NIKHIL</div>
    <div style={{ position: "absolute", left: 76, top: 200, fontFamily: fonts.mono, fontSize: 34, color: colors.paperDim, letterSpacing: 4 }}>YOUR GUIDE TO THE FINE PRINT</div>
    <div style={{ position: "absolute", left: 240, top: 300 }}>
      <Person look={NIKHIL} pose={POSES.neutral} width={600} />
    </div>
  </AbsoluteFill>
);
