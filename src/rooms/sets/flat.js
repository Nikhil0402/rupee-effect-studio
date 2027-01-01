// Rahul's flat (the approved 32f room), at night, by day or in the evening. Marks and shots: layouts.js.
import * as P from "../parts.js";

export function flat(E, time = "night") {
  const night = time !== "day" && time !== "evening", eve = time === "evening", Z = -6;
  const S = P.shell(E, {
    w: 7, depth: 6, h: 3.3, ceiling: night ? "#3E345E" : "#EFE9DE", background: night ? "#0E0B1A" : "#CFE0EA",
    wall: (r) => (night ? P.wallpaper("#4B4070", "#544879", r) : P.wallpaper("#D9C3A5", "#CFB692", r)),
    floor: (r) => { const t = P.planks("#7A5040", r); t.rotation = Math.PI / 2; return t; },
    panel: (r) => P.planks("#6B3E26", r),
    window: { w: 3.2, h: 1.9, y: 1.1, view: eve ? P.streetView(true) : P.cityView(night) },
  });
  if (night) {
    P.ambient(S, "#8C86C8", "#3A2A2A", 0.55);
    P.pointLight(S, "#FFC88A", 3, 12, 0, 3.0, -1);
    P.spotLight(S, "#FFC27A", 11, [-2.3, 1.75, Z + 1.2], [0.2, 0.5, Z + 1.2]);
    P.pointLight(S, "#9DB4FF", 2.2, 5, 0.2, 1.8, Z + 0.5);
    P.pointLight(S, "#FFB86A", 2.5, 4, -2.9, 1.6, Z + 1.1);
  } else if (eve) {
    P.ambient(S, "#F6D3BE", "#7A5A5A", 0.95);
    P.sunLight(S, "#FFB070", 2.2, [-2.5, 4.0, -13], [0.4, 0, -3]);
    P.pointLight(S, "#FFD0A0", 6, 12, 0, 3.0, -1.2);
  } else {
    P.ambient(S, "#FFF6E8", "#8A6A50", 1.5);
    P.sunLight(S, "#FFE9C4", 2.6, [-2.5, 5.5, -13], [0.4, 0, -3]);
    P.pointLight(S, "#FFEBD0", 7, 12, 0, 3.0, -1.5);
  }
  P.sofa(S, -0.3, Z + 0.75);
  P.rug(S, -0.2, Z + 2.4);
  P.floorLamp(S, -3.0, Z + 0.8, night); // in the corner: behind someone standing on the left, its glow washes out their face
  P.table(S, 1.55, Z + 0.8);
  P.shelf(S, 2.65, 1.75, Z + 0.22, 1.2, { itemW: 0.07, fillTo: 0.55 });
  P.airConditioner(S, -2.5, 2.8, Z + 0.21);
  const live = [
    P.chai(S, 1.45, 0.57, Z + 0.85),
    P.plant(S, 2.75, Z + 0.75),
    P.curtains(S, 0, 3.05, Z + 0.25, 2.9),
    P.ceilingFan(S, 0, 3.0, Z + 2.6),
  ];
  const clock = P.wallClock(S, 2.62, 2.5, Z + 0.14, 1.35);
  return { scene: S, exposure: night ? 1.05 : 0.95, update: (t, p) => { live.forEach((f) => f(t)); clock(t, p("clock", null)); } };
}
