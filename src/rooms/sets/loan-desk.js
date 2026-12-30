// A small home-loan office. The credit report gets there before Rahul does. Made-up signs, no real bank.
// Moving part: page (0 to 1) = the report on the desk stands up.
import * as THREE from "three";
import * as P from "../parts.js";

export function loanDesk(E) {
  const Z = -6, S = P.shell(E, {
    w: 7.6, depth: 6, h: 3.2, ceiling: "#D8DDE0", background: "#DCE6EA",
    wall: (r) => P.paint(64, 64, (g) => { g.fillStyle = "#8FA9C2"; g.fillRect(0, 0, 64, 64); }, r),
    floor: (r) => P.tiles("#A7A196", r), panel: (r) => P.planks("#7A5238", r),
  });
  P.ambient(S, "#F4FAFF", "#8F857A", 0.6);
  P.spotLight(S, "#FFF4E2", 7, [-1.4, 3.05, -1.4], [0.2, 0.7, -4.6], { angle: 1.1, dist: 10 });
  P.pointLight(S, "#FFE3BC", 1.6, 6, 2.4, 2.4, -4.2);
  P.sign(S, 0.9, 2.35, Z + 0.14, 2.9, 0.56, { bg: "#24446B", lit: 0.25, frame: "#1A3350", lines: [{ text: "HOME LOAN", size: 0.66, color: "#FFFFFF" }] });
  P.picture(S, -2.45, 2.0, Z + 0.13, 1.05, 1.2, (g, w, h) => { g.fillStyle = "#F4E3B8"; g.fillRect(0, 0, w, h); g.fillStyle = "#E9645A"; g.beginPath(); g.moveTo(w * 0.14, h * 0.46); g.lineTo(w * 0.5, h * 0.18); g.lineTo(w * 0.86, h * 0.46); g.fill(); g.fillStyle = "#FFF9EC"; g.fillRect(w * 0.22, h * 0.46, w * 0.56, h * 0.3); g.fillStyle = "#2F7D6B"; g.fillRect(w * 0.43, h * 0.55, w * 0.15, h * 0.21); P.fitText(g, "Apna ghar, jaldi!", w / 2, h * 0.88, w * 0.86, h * 0.1, "#26242E", 900); }, "#24446B");
  // the desk
  const wood = P.mat({ map: P.planks("#8A5A38", [2, 1]) }); P.box(2.3, 0.06, 0.85, wood, 0.8, 0.8, -4.25, S); P.box(2.2, 0.74, 0.06, P.mat({ color: "#6B4228" }), 0.8, 0.41, -3.92, S); for (const s of [-1, 1]) P.box(0.06, 0.78, 0.8, wood, 0.8 + s * 1.1, 0.39, -4.25, S);
  P.box(0.62, 0.4, 0.03, P.mat({ color: "#2B2E3A" }), 1.95, 1.13, -4.2, S).rotation.y = -0.6; P.box(0.06, 0.16, 0.06, P.mat({ color: "#2B2E3A" }), 1.95, 0.9, -4.22, S);
  // a little model house
  const h = P.group(S, -0.2, 0.83, -4.35); P.box(0.26, 0.18, 0.2, P.mat({ color: "#D9CDB4" }), 0, 0.09, 0, h); P.cyl(0.001, 0.22, 0.15, P.mat({ color: "#E9645A" }), 0, 0.255, 0, h, 4).rotation.y = Math.PI / 4;
  const pt = P.paint(512, 660, (g, w, ht) => { g.fillStyle = "#FFFDF4"; g.fillRect(0, 0, w, ht); P.fitText(g, "CREDIT REPORT", w / 2, 62, w - 60, 54, "#26242E", 900); g.fillStyle = "#26242E"; g.fillRect(30, 100, w - 60, 5); for (let i = 0; i < 11; i++) { g.fillStyle = "#CFC9BA"; g.fillRect(36, 136 + i * 46, i % 2 ? 300 : 430, 15); } g.save(); g.translate(w / 2 + 6, 390); g.rotate(-0.2); g.strokeStyle = "#3550A8"; g.lineWidth = 15; g.strokeRect(-205, -66, 410, 132); P.fitText(g, "SETTLED", 0, 6, 370, 96, "#3550A8", 900); g.restore(); });
  const page = P.group(S, 0.28, 0.83, -3.98), pm = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.6), new THREE.MeshStandardMaterial({ map: pt, side: THREE.DoubleSide, color: "#C9C6BC" })); pm.position.y = 0.3; pm.castShadow = true; page.add(pm);
  const live = [P.plant(S, 3.1, Z + 0.8, "#24446B"), P.wallClock(S, 3.0, 2.4, Z + 0.13), P.ceilingFan(S, 0, 2.95, -2.6, "#8E9BA6")];
  return { scene: S, exposure: 0.95, update: (t, p) => { live.forEach((f) => f(t)); page.visible = p("page", 1) >= 0; page.rotation.x = -1.5 + 1.38 * p("page", 1); } };
}
