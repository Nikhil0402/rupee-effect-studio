import { interpolate, spring, Easing } from "remotion";

// Entrances ease in with no overshoot (Bible §9: slow and smooth).
export const pop = (frame: number, fps: number, delay = 0) =>
  spring({ frame: frame - delay, fps, config: { damping: 200, stiffness: 120, mass: 0.9 } });

export const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.33, 1, 0.68, 1),
  });

// Indian digit grouping: 100000 -> 1,00,000
export const inr = (n: number, decimals = 0) => {
  const neg = n < 0;
  const [int, dec] = Math.abs(n).toFixed(decimals).split(".");
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  const s = rest ? `${rest},${last3}` : last3;
  return `${neg ? "−" : ""}${s}${dec ? "." + dec : ""}`;
};
