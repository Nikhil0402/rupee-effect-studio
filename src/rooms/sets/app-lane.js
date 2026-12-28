// A market lane where every stall gives loans: one stall per loan app. All names and offers are made up. No walls or ceiling.
import * as THREE from "three";
import * as P from "../parts.js";

export const STALLS = [-3.0, -1.0, 1.0, 3.0]; // x of each stall (layouts.js uses the same)

export function appLane(E, time = "evening") {
  const ev = time !== "day", S = new THREE.Scene();
  S.background = new THREE.Color(ev ? "#8A4C8C" : "#A9D8F2");
  S.environment = E.envMap; S.environmentIntensity = 0.3;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(30, 15), new THREE.MeshBasicMaterial({ map: P.streetView(ev), toneMapped: false }));
  sky.position.set(0, 5.6, -13); S.add(sky);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(26, 18), P.mat({ map: P.tiles(ev ? "#7C6A78" : "#A79A8C", [13, 9]) }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -5); road.receiveShadow = true; S.add(road);
  P.ambient(S, ev ? "#B9A2D8" : "#F4FAFF", "#6A5560", ev ? 0.75 : 0.6);
  if (ev) P.spotLight(S, "#FFD9A8", 10, [-2.5, 4.6, 0.8], [0.3, 0.4, -4.4], { angle: 1.15, dist: 13 });
  else P.sunLight(S, "#FFF0CF", 1.1, [-4, 7, 2], [0.3, 0, -4.5]);
  const looks = [["#5B4BE0", "₹", "LOAN LE LO", "2 min mein!*"], ["#E0503E", "♥", "LOAN PLEASE", "Aapke liye!*"], ["#0E9F8A", "✓", "LOAN PAKKA", "Pre-approved!*"], ["#D9408F", "%", "LOAN HI LOAN", "Bas 5 tap!*"]];
  looks.forEach(([col, icon, name, offer], i) => {
    P.stall(S, STALLS[i], -4.45, { w: 1.75, col, icon, name, offer, lit: ev });
    if (ev) P.pointLight(S, "#FFD79A", 1.5, 3.2, STALLS[i], 2.05, -4.3);
  });
  for (const x of [-6, -2, 2]) P.stringLights(S, x, x + 4, 3.75, -4.6, 13, 0.3, ev);
  for (const x of [-6, -2, 2, 6]) P.cyl(0.035, 0.045, 3.8, P.mat({ color: "#3A3448" }), x, 1.9, -5.5, S);
  P.auto(S, 5.3, -4.4, 0.25);
  const live = [P.plant(S, -4.6, -4.2), P.plant(S, 4.35, -4.3)];
  return { scene: S, exposure: ev ? 1.02 : 0.95, update: (t) => live.forEach((f) => f(t)) };
}
