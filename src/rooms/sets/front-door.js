// The flat's front door, cut open like a doll's house: Rahul's side on the left, the corridor on the right.
// Moving parts: door (0 shut, 1 open), line4 (the chalk line at the doorstep).
import * as THREE from "three";
import * as P from "../parts.js";

export function frontDoor(E, time = "day") {
  const night = time === "night", S = new THREE.Scene(), Z = -5.6, H = 3.15;
  S.background = new THREE.Color("#0E0B1A"); S.environment = E.envMap; S.environmentIntensity = 0.32;
  const plane = (w, d, m, x, z) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); f.rotation.x = -Math.PI / 2; f.position.set(x, 0, z); f.receiveShadow = true; S.add(f); };
  plane(5, 7.5, P.mat({ map: P.planks("#7A5040", [2, 3]) }), -2.5, -2.4);
  plane(5, 7.5, P.mat({ map: P.tiles("#9A9488", [3, 4]) }), 2.5, -2.4);
  P.box(5, H, 0.2, P.mat({ map: night ? P.wallpaper("#4B4070", "#544879", [3.4, 2.2]) : P.wallpaper("#D9C3A5", "#CFB692", [3.4, 2.2]) }), -2.5, H / 2, Z, S);
  const cor = P.paint(64, 512, (g, w, h) => { g.fillStyle = night ? "#8F8468" : "#D8C48C"; g.fillRect(0, 0, w, h); g.fillStyle = night ? "#54685F" : "#6E9A86"; g.fillRect(0, h * 0.62, w, h); g.fillStyle = "#4F6F60"; g.fillRect(0, h * 0.61, w, 8); });
  P.box(5, H, 0.2, P.mat({ map: cor }), 2.5, H / 2, Z, S);
  for (const s of [-1, 1]) P.box(0.2, H, 7.5, P.mat({ color: s < 0 ? (night ? "#4B4070" : "#D9C3A5") : night ? "#7B7560" : "#C9B884" }), s * 5, H / 2, -2.4, S);
  P.box(10.2, 0.2, 7.5, P.mat({ color: night ? "#3E345E" : "#EFE9DE" }), 0, H + 0.1, -2.4, S);
  P.ambient(S, night ? "#8C86C8" : "#FFF6E8", night ? "#3A2A2A" : "#8A6A50", night ? 0.6 : 1.15);
  P.spotLight(S, "#FFD9A8", night ? 7 : 6, [-2.6, 2.9, -1.6], [-1.3, 0.8, -4.4], { angle: 1.0, dist: 9 });
  P.spotLight(S, night ? "#FFE7B8" : "#FFF4E2", night ? 6 : 7, [2.6, 2.95, -1.8], [1.6, 0.7, -4.4], { angle: 1.05, dist: 9 });
  // the wall between them, with the door in it
  const wall = P.mat({ color: night ? "#6B5F8E" : "#E8DCC0" }), wood = P.mat({ map: P.planks("#7E4A2C", [1, 1]) });
  P.box(0.16, H, 0.75, wall, 0, H / 2, -5.15, S); P.box(0.16, H - 2.15, 1.75, wall, 0, 2.15 + (H - 2.15) / 2, -4.0, S); P.box(0.2, 0.1, 1.2, wood, 0, 2.18, -4.2, S);
  for (const z of [-4.8, -3.62]) P.box(0.2, 2.2, 0.09, wood, 0, 1.1, z, S);
  P.box(0.16, H, 0.42, wall, 0, H / 2, -3.38, S);
  const door = P.group(S, 0, 0, -4.74); P.box(0.06, 2.08, 1.06, wood, 0, 1.06, 0.54, door); for (const y of [0.55, 1.5]) for (const s of [-1, 1]) P.box(0.02, 0.66, 0.76, P.mat({ color: "#64381F" }), s * 0.035, y, 0.54, door);
  for (const s of [-1, 1]) { P.cyl(0.035, 0.035, 0.05, P.mat({ color: "#F2C14E", metalness: 0.5, roughness: 0.35 }), s * 0.055, 1.0, 0.96, door).rotation.z = Math.PI / 2; P.cyl(0.028, 0.028, 0.03, P.glowMat("#FFE9A8", 0.8), s * 0.045, 1.52, 0.54, door).rotation.z = Math.PI / 2; }
  // Rahul's side: shoes, a small shelf with keys, a picture, a lamp; the corridor: name plate, a neighbour's door, stairs with a landing
  P.shelf(S, -3.1, 1.25, Z + 0.24, 1.2, { itemW: 0.07, fillTo: 0.7 }); P.picture(S, -1.45, 1.85, Z + 0.13, 0.7, 0.55, (g, w, h) => { g.fillStyle = "#F2B45E"; g.fillRect(0, 0, w, h); g.fillStyle = "#E9645A"; g.beginPath(); g.arc(w * 0.68, h * 0.42, h * 0.17, 0, 7); g.fill(); g.fillStyle = "#3E8E6B"; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.3, h * 0.45); g.lineTo(w * 0.55, h * 0.8); g.lineTo(w * 0.8, h * 0.55); g.lineTo(w, h); g.fill(); });
  P.table(S, -3.1, Z + 0.45, { w: 1.1, d: 0.4, h: 0.5 });
  P.sign(S, 0.62, 1.95, Z + 0.14, 0.62, 0.26, { bg: "#7E4A2C", frame: "#4A2A18", lines: [{ text: "RAHUL · 302", size: 0.44, color: "#FFE9B0" }] });
  P.box(0.95, 2.05, 0.06, P.mat({ color: "#2F6F86" }), 1.65, 1.03, Z + 0.13, S); P.box(1.07, 2.13, 0.04, P.mat({ color: "#27424E" }), 1.65, 1.06, Z + 0.11, S); P.cyl(0.03, 0.03, 0.05, P.mat({ color: "#F2C14E" }), 1.3, 1.0, Z + 0.18, S).rotation.x = Math.PI / 2;
  // the landing, where the neighbours stand
  const st = P.mat({ map: P.tiles("#A59C8E", [2, 1]) });
  P.box(2.5, 0.72, 1.0, st, 3.75, 0.36, Z + 0.6, S); for (let i = 0; i < 3; i++) P.box(0.3, 0.18 * (3 - i), 1.0, st, 2.37 - i * 0.3, 0.09 * (3 - i), Z + 0.6, S);
  const rail = P.mat({ color: "#8C3F3A" }); P.box(2.45, 0.06, 0.06, rail, 3.75, 1.5, Z + 1.08, S); for (let i = 0; i < 13; i++) P.box(0.03, 0.78, 0.03, rail, 2.56 + i * 0.2, 1.11, Z + 1.08, S);
  const chalk = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1.6), new THREE.MeshBasicMaterial({ color: "#FFE14D", transparent: true })); chalk.rotation.x = -Math.PI / 2; chalk.position.set(0.34, 0.012, -3.95); S.add(chalk);
  const live = [P.plant(S, -4.3, Z + 0.7)];
  return { scene: S, exposure: night ? 1.05 : 0.95, update: (t, p) => { live[0](t); door.rotation.y = -1.45 * p("door"); const v = p("line4"); chalk.visible = v > 0.01; chalk.scale.y = Math.max(0.001, v); } };
}
