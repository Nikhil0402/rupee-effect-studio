// A mobile phone shop. All names and offers on the walls are made up; no real brands. Marks and shots: layouts.js.
import * as P from "../parts.js";

export function phoneShop(E, time = "day") {
  const day = time !== "evening", Z = -6;
  const S = P.shell(E, {
    w: 8, depth: 6, h: 3.4, ceiling: "#C9CFD2", background: "#DCE6EA",
    wall: (r) => P.paint(64, 64, (g) => { g.fillStyle = day ? "#7FB3AE" : "#6B8F9E"; g.fillRect(0, 0, 64, 64); }, r),
    floor: (r) => P.tiles("#A89C8C", r),
  });
  P.ambient(S, day ? "#F4FAFF" : "#C9D3F0", "#9A8F80", day ? 0.5 : 0.3);
  P.spotLight(S, "#FFF4E2", 7, [-1.2, 3.2, -1.2], [0.2, 0.6, -4.8], { angle: 1.1, dist: 11 });
  P.pointLight(S, "#EAF6FF", 1.2, 6, 1.2, 2.9, -4.6);
  P.pointLight(S, day ? "#FFE9C8" : "#FFB97A", 1.6, 8, -3, 2.4, -1.8);
  for (const x of [-1.8, 1.0]) P.box(1.7, 0.05, 0.2, P.glowMat("#FFFFFF", 0.7), x, 3.36, -3.6, S).castShadow = false;
  // back wall: lit shelves of phone boxes, shop sign, offer posters
  P.box(3.7, 2.05, 0.1, P.mat({ color: "#12736B" }), 1.4, 1.65, Z + 0.13, S);
  for (const y of [1.25, 1.75, 2.25]) P.shelf(S, 1.4, y, Z + 0.3, 3.5, { d: 0.26, itemW: 0.15, itemH: 0.3, gap: 0.055, board: "#D5DEDE", glow: true, colors: ["#CFCBC2", "#2B2E3A", "#FF8A5B", "#CFCBC2", "#5B8DEF", "#FFD166"] });
  P.sign(S, 1.4, 2.95, Z + 0.16, 3.2, 0.42, { bg: "#12736B", frame: "#0C5650", lit: 0.15, lines: [{ text: "MOBILE BAZAAR", size: 0.62, color: "#FFFFFF" }] });
  P.sign(S, -1.55, 2.0, Z + 0.13, 1.05, 1.45, { bg: "#FF5C7A", lit: 0.1, lines: [{ text: "NO-COST", size: 0.17, color: "#FFFFFF", y: 0.24 }, { text: "EMI*", size: 0.34, color: "#FFE14D", y: 0.5 }, { text: "aaj hi le jao!", size: 0.1, color: "#FFFFFF", y: 0.74 }, { text: "*T&C apply", size: 0.05, color: "#FFFFFF", y: 0.92 }] });
  P.sign(S, -2.95, 2.0, Z + 0.13, 1.05, 1.45, { bg: "#3D5AFE", lit: 0.1, lines: [{ text: "NEW", size: 0.16, color: "#BFD0FF", y: 0.2 }, { text: "PHONE", size: 0.22, color: "#FFFFFF", y: 0.42 }, { text: "Exchange offer*", size: 0.1, color: "#FFFFFF", y: 0.68 }, { text: "*T&C apply", size: 0.05, color: "#FFFFFF", y: 0.92 }] });
  // counter, card machine, stools, a second display on the left
  P.glassCounter(S, 0.75, -4.45, 3.0, { body: "#C3CCD1" });
  P.cardMachine(S, 0.15, 1.03, -4.35);
  P.box(0.3, 0.03, 0.2, P.mat({ color: "#2B2E3A" }), 1.8, 1.045, -4.45, S); // laptop
  P.box(0.3, 0.2, 0.012, P.mat({ color: "#2B2E3A" }), 1.8, 1.15, -4.36, S).rotation.x = 0.15;
  for (const x of [1.35, 2.05]) { P.cyl(0.17, 0.17, 0.06, P.mat({ color: "#FF8A5B" }), x, 0.62, -3.75, S, 24); P.cyl(0.025, 0.025, 0.6, P.mat({ color: "#B9C0C6", metalness: 0.5 }), x, 0.3, -3.75, S); P.cyl(0.16, 0.18, 0.03, P.mat({ color: "#B9C0C6", metalness: 0.5 }), x, 0.015, -3.75, S, 24); }
  P.airConditioner(S, -2.3, 3.0, Z + 0.21);
  const live = [P.plant(S, -3.5, Z + 0.6, "#F4F1E8"), P.wallClock(S, 3.55, 2.7, Z + 0.13), P.ceilingFan(S, -0.6, 3.1, -2.4, "#DADFE2")];
  return { scene: S, exposure: day ? 1 : 0.95, update: (t) => live.forEach((f) => f(t)) };
}
