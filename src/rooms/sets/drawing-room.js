// The rishte wali aunty's drawing room: carved sofa, laddoos, show-cabinet, and a wall of couples she has matched.
import * as P from "../parts.js";

export function drawingRoom(E, time = "day") {
  const day = time !== "evening", Z = -6;
  const S = P.shell(E, {
    w: 7.6, depth: 6, h: 3.2, ceiling: "#D8D2C2", background: "#DDE8E2",
    wall: (r) => P.wallpaper(day ? "#8FB59A" : "#6E9384", day ? "#84AA8F" : "#658A7B", r),
    floor: (r) => P.tiles("#A8896A", r),
  });
  P.ambient(S, day ? "#FFF8EA" : "#D9C9E8", "#8A6F58", day ? 0.75 : 0.45);
  P.spotLight(S, "#FFEFD2", 6.5, [1.6, 3.1, -1.4], [-0.1, 0.5, -4.9], { angle: 1.1, dist: 11 });
  P.pointLight(S, day ? "#FFF1D8" : "#FFC081", 2.2, 9, -2.6, 2.4, -2.2);
  P.pointLight(S, "#FFDDAA", 1.4, 5, 2.4, 2.2, -4.6);
  P.settee(S, 0, Z + 0.72, 3);
  P.rug(S, 0, Z + 2.3, "#7E3148", "#E8C17A");
  P.showcase(S, 2.75, Z + 0.4, { w: 1.15 });
  // couples above the sofa
  const spots = [[-1.75, 2.02, 0.5, 0.62], [-1.05, 2.18, 0.56, 0.7], [-0.3, 2.0, 0.52, 0.64], [0.42, 2.2, 0.56, 0.7], [1.14, 2.02, 0.52, 0.62]];
  spots.forEach(([x, y, w, h], i) => P.picture(S, x, y, Z + 0.13, w, h, P.couple(i), i % 2 ? "#7A4528" : "#C9973F"));
  P.box(1.7, 0.05, 0.08, P.glowMat("#FFFDF2", 0.8), -2.55, 2.9, Z + 0.15, S).castShadow = false; // tube light
  // a small TV cabinet on the left, with a lace cloth and flowers
  P.table(S, -2.85, Z + 0.5, { w: 1.0, d: 0.5, h: 0.62, col: "#7A4528" });
  P.box(0.86, 0.54, 0.09, P.mat({ color: "#1C1C22", roughness: 0.35 }), -2.85, 0.98, Z + 0.45, S);
  P.box(0.78, 0.46, 0.01, P.mat({ color: "#30435C", roughness: 0.25 }), -2.85, 0.99, Z + 0.5, S);
  P.box(0.7, 0.012, 0.16, P.mat({ color: "#F4EFE2" }), -2.85, 1.257, Z + 0.45, S);
  const live = [P.teaTable(S, 1.95, Z + 2.05, { w: 0.8 }), P.plant(S, -3.35, Z + 1.25, "#B5563A"), P.wallClock(S, 1.9, 2.3, Z + 0.13), P.toran(S, -0.1, 2.98, Z + 0.32, 4.6), P.ceilingFan(S, 0, 2.95, -2.6, "#A98B62")];
  return { scene: S, exposure: day ? 0.98 : 0.95, update: (t) => live.forEach((f) => f(t)) };
}
