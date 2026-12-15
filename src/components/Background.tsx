import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { colors } from "../brand/tokens";

// Ink background with a faint drifting grid, so static moments never look frozen.
export const Background: React.FC<{ grid?: boolean }> = ({ grid = true }) => {
  const frame = useCurrentFrame();
  const off = (frame * 0.4) % 80;
  return (
    <AbsoluteFill style={{ background: colors.ink }}>
      {grid && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${colors.inkSoft} 2px, transparent 2px), linear-gradient(90deg, ${colors.inkSoft} 2px, transparent 2px)`,
            backgroundSize: "80px 80px",
            backgroundPosition: `${off}px ${off}px`,
            opacity: 0.55,
          }}
        />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,.55) 100%)" }} />
    </AbsoluteFill>
  );
};
