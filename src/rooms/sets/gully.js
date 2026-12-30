// The gully between two old buildings, turned into a cricket pitch. The agent bowls from the left, Rahul bats on the right.
// Four chalk lines (line1 to line4) are the four recovery rules. Moving parts: see "Moving parts" in src/rooms/README.md.
import * as THREE from "three";
import * as P from "../parts.js";

export const LINES = [-1.35, -0.55, 0.25, 1.05]; // x of the four chalk lines
const NAMES = ["TIME", "LOG", "ZUBAAN", "DARWAZA"];

export function gully(E, time = "day") {
  const ev = time === "evening", S = new THREE.Scene();
  S.background = new THREE.Color(ev ? "#8A4C8C" : "#A9D8F2");
  S.environment = E.envMap; S.environmentIntensity = 0.3;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(34, 17), new THREE.MeshBasicMaterial({ map: P.streetView(ev), toneMapped: false }));
  sky.position.set(0, 6.4, -15); S.add(sky);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(26, 20), P.mat({ map: P.tiles(ev ? "#8A7470" : "#B39C80", [12, 10]) }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -5); ground.receiveShadow = true; S.add(ground);
  P.ambient(S, ev ? "#C9A8D0" : "#F4FAFF", ev ? "#7A5A55" : "#8F7458", ev ? 0.8 : 0.85);
  if (ev) { P.sunLight(S, "#FFB070", 1.3, [-7, 5.5, 3], [0.5, 0, -4.5], 8); P.pointLight(S, "#FFD79A", 3, 7, -2.2, 3.4, -4.6); P.pointLight(S, "#FFD79A", 3, 7, 2.4, 3.4, -4.6); }
  else P.sunLight(S, "#FFF0CF", 1.9, [-5, 8, 3.5], [0.5, 0, -4.5], 8);
  // the two buildings, the gap between them, and the ends of the gully
  P.facade(S, -4.3, -7.4, 6.2, 8.1, { col: "#E0A764", trim: "#8C4F36", evening: ev, doors: ["door", "shutter"] });
  P.facade(S, 4.55, -7.4, 6.2, 8.1, { col: "#7FB0A6", trim: "#3F6A66", evening: ev, doors: ["shutter", "shutter", "door"] });
  P.facade(S, -7.4, -3.4, 8, 8.1, { col: "#D98E7E", trim: "#7E3F3A", evening: ev, turn: Math.PI / 2, doors: ["shutter", "door", "shutter"] });
  P.facade(S, 7.6, -3.4, 8, 8.1, { col: "#C9B27C", trim: "#7A5A34", evening: ev, turn: -Math.PI / 2, doors: ["door", "shutter", "shutter"] });
  const live = [
    P.balcony(S, -3.9, 2.75, -7.4, 3.3, { rail: "#8C3F3A", laundry: ["#F2C94C", "#5B8DEF"] }),
    P.balcony(S, 4.1, 2.75, -7.4, 3.3, { rail: "#2F5C73", laundry: [] }),
    P.plant(S, -6.6, -6.7, "#B5563A"), P.plant(S, 6.8, -6.2, "#3E6FD8"),
  ];
  for (const x of [-6.4, -0.2]) P.stringLights(S, x, x + 6.4, 4.9, -5.6, 18, 0.35, ev);
  P.auto(S, -5.4, -6.2, 0.2);
  // the pitch: a strip of trodden earth, stumps at Rahul's end, four chalk lines
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.75), P.mat({ map: P.paint(1024, 280, (g, w, h) => { g.fillStyle = ev ? "#B08A66" : "#CFA778"; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = i % 2 ? "rgba(255,240,210,0.14)" : "rgba(80,50,20,0.10)"; g.beginPath(); g.ellipse((i * 197) % w, (i * 83) % h, 12 + (i % 7) * 5, 3 + (i % 4) * 2, 0, 0, 7); g.fill(); } }) }));
  strip.rotation.x = -Math.PI / 2; strip.position.set(-0.1, 0.004, -3.85); strip.receiveShadow = true; S.add(strip);
  P.stumps(S, 2.95, -4.1);
  const lines = LINES.map((x, i) => {
    const tex = P.paint(128, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(255,255,255,${0.35 + ((k * 7) % 10) / 14})`; g.fillRect(18 + ((k * 53) % 88), (k * 131) % h, 14, 9); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 1.75), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.geometry.translate(0, -0.875, 0);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, -4.72); S.add(m); tex.offset.y = 0;
    const word = P.paint(512, 200, (g, w, h) => { g.clearRect(0, 0, w, h); P.fitText(g, `${i + 1} ${NAMES[i]}`, w / 2, h / 2, w - 20, 104, "#FFFFFF", 900); });
    const n = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.42), new THREE.MeshBasicMaterial({ map: word, transparent: true, depthWrite: false })); n.rotation.x = -Math.PI / 2; n.position.set(x, 0.013, -2.72); S.add(n);
    return { m, n, x };
  });
  const board = P.scoreboard(S, 0.15, -6.3);
  const cabin = P.thirdUmpire(S, 5.0, -5.6);
  // a bench for the spectators, and the net that keeps the ball away from them
  P.box(3.0, 0.07, 0.42, P.mat({ map: P.planks("#8C6A4A", [2, 1]) }), 2.3, 0.44, -5.35, S); for (const x of [1.0, 2.3, 3.6]) P.box(0.08, 0.42, 0.36, P.mat({ color: "#5B4030" }), x, 0.21, -5.35, S);
  const mesh = P.paint(1024, 340, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 4; for (let i = -8; i < 30; i++) { g.beginPath(); g.moveTo(i * 40, 0); g.lineTo(i * 40 + h, h); g.moveTo(i * 40 + h, 0); g.lineTo(i * 40, h); g.stroke(); } g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, 14); });
  const net = P.group(S, 2.3, 0, -4.55), nm = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.86), new THREE.MeshBasicMaterial({ map: mesh, transparent: true, side: THREE.DoubleSide, depthWrite: false })); nm.position.y = 0.43; net.add(nm);
  for (const s of [-1, 1]) P.cyl(0.025, 0.025, 0.95, P.mat({ color: "#D9D2C2" }), s * 1.7, 0.47, 0, net);
  // the tennis ball
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 18), P.mat({ map: P.paint(256, 128, (g, w, h) => { g.fillStyle = "#C6E03A"; g.fillRect(0, 0, w, h); g.strokeStyle = "#F7F7E8"; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 64; i++) { const x = (i * w) / 64, y = h / 2 + 30 * Math.sin((i / 64) * Math.PI * 4); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }) })); ball.castShadow = true; S.add(ball);
  return { scene: S, exposure: ev ? 1.0 : 0.95, update: (t, p, page) => {
    live.forEach((f) => f(t)); board(page); cabin(t, p("cabin"));
    lines.forEach(({ m, n }, i) => { const v = p(`line${i + 1}`, p("lines")), on = p("live") === i + 1; m.scale.y = Math.max(0.001, v); m.visible = n.visible = v > 0.01; n.material.opacity = v * v; const c = on ? "#FFE14D" : "#FFFFFF"; m.material.color.set(c); n.material.color.set(c); });
    const nv = p("net"); net.visible = nv > 0.01; net.scale.y = Math.max(0.001, nv);
    const bx = p("ballx", 99); ball.visible = bx < 50; ball.position.set(bx, 0.085 + p("bally"), p("ballz", -3.6)); ball.rotation.z = -bx / 0.075 / 2.4;
  } };
}
