// The shared kit every set is built from: walls, floors, furniture, screens and lights. Add new furniture here, not
// inside one set, so the next room can use it. Units are metres; everything is drawn in code (no image files).
import * as THREE from "three";

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const shade = (hex, k) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();
export const mat = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
export const glowMat = (color, i = 1) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i });
const solid = (mesh, x, y, z, parent) => { mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent?.add(mesh); return mesh; };
export const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => solid(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, parent);
export const cyl = (r1, r2, h, m, x = 0, y = 0, z = 0, parent, seg = 16) => solid(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m), x, y, z, parent);
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

/** A texture painted on a canvas. draw(g, w, h) */
export function paint(w, h, draw, rep = [1, 1]) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.repeat.set(rep[0], rep[1]);
  return t;
}

// ---------- surfaces ----------
export const planks = (col, rep) => paint(512, 512, (g, w, h) => {
  const ph = h / 8;
  for (let i = 0; i < 8; i++) {
    g.fillStyle = shade(col, 0.86 + rnd(i * 3) * 0.24); g.fillRect(0, i * ph, w, ph);
    g.strokeStyle = shade(col, 0.7); g.globalAlpha = 0.35; g.lineWidth = 2;
    for (let k = 0; k < 4; k++) { const y = i * ph + 8 + rnd(i * 7 + k) * (ph - 16); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + 2); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = shade(col, 0.45); g.fillRect(0, i * ph, w, 4); g.fillRect(rnd(i * 11) * w, i * ph, 4, ph);
  }
}, rep);
export const tiles = (col, rep) => paint(512, 512, (g, w, h) => {
  g.fillStyle = shade(col, 0.72); g.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = shade(col, 0.95 + rnd(r * 9 + c) * 0.08); g.fillRect(c * 128 + 2, r * 128 + 2, 124, 124); }
}, rep);
export const wallpaper = (col, motif, rep) => paint(256, 256, (g, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = motif;
  for (const [x, y] of [[64, 64], [192, 192]]) { g.beginPath(); g.moveTo(x, y - 36); g.bezierCurveTo(x + 16, y - 18, x + 16, y, x, y + 12); g.bezierCurveTo(x - 16, y, x - 16, y - 18, x, y - 36); g.fill(); g.beginPath(); g.arc(x - 20, y + 4, 11, 0, 7); g.arc(x + 20, y + 4, 11, 0, 7); g.fill(); g.fillRect(x - 3, y + 9, 6, 23); }
}, rep);
export const fabric = (col, rep = [3, 3]) => paint(256, 256, (g, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)"; g.fillRect((i * 37) % w, (i * 91 + (i >> 5)) % h, 2, 1); }
}, rep);
/** City outside the window. night: lit windows and a moon; day: pale sky and sunlit blocks. */
export const cityView = (night = true) => paint(1024, 512, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, night ? "#0B1036" : "#6DB9EE"); sky.addColorStop(1, night ? "#3A2E6E" : "#DDF0F7");
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  if (night) { for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + (i % 5) / 8})`; g.fillRect((i * 977) % w, (i * 331) % 200, 2, 2); } g.fillStyle = "#FFF1C9"; g.beginPath(); g.arc(800, 90, 34, 0, 7); g.fill(); }
  for (let i = 0; i < 22; i++) {
    const bw = 40 + ((i * 37) % 50), bh = 140 + ((i * 71) % 260), bx = i * 48 - 10;
    g.fillStyle = night ? (i % 2 ? "#1A1F4E" : "#262B66") : ["#C9B8A6", "#B7C3CF", "#D9C7AE"][i % 3]; g.fillRect(bx, h - bh, bw, bh);
    for (let r = 0; r < bh / 26; r++) for (let c = 0; c < 3; c++) if (!night || (i * 13 + r * 7 + c * 3) % 5 < 2) { g.fillStyle = night ? "#FFD27A" : "#7E93A6"; g.fillRect(bx + 6 + (c * (bw - 12)) / 3, h - bh + 10 + r * 26, 8, 12); }
  }
});

// ---------- the room itself ----------
/** Floor, ceiling, back wall (with an optional window) and two side walls. The front is open for the camera. */
export function shell(E, { w = 7, depth = 6, h = 3.3, wall, floor, ceiling = "#EDE8DC", panel = null, window: win = null, background = "#0E0B1A" }) {
  const S = new THREE.Scene();
  S.background = new THREE.Color(background);
  S.environment = E.envMap;
  S.environmentIntensity = 0.35;
  const L = depth + 2, midZ = -depth / 2 + 1;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, L), mat({ map: floor([w / 2.5, L / 2.5]) }));
  fl.rotation.x = -Math.PI / 2; fl.position.z = midZ; fl.receiveShadow = true; S.add(fl);
  const wp = (len, hh = h) => mat({ map: wall([len / 1.4, hh / 1.4]) });
  if (win) {
    const { w: ww, h: wh, y: wy, view, frame = "#2F5C52" } = win, side = (w - ww) / 2, top = h - wy - wh, fm = mat({ color: frame });
    for (const s of [-1, 1]) box(side, h, 0.2, wp(side), (s * (w + ww)) / 4, h / 2, -depth, S);
    box(ww, wy, 0.2, panel ? mat({ map: panel([ww / 2, 0.5]) }) : wp(ww, wy), 0, wy / 2, -depth, S);
    box(ww, top, 0.2, wp(ww, top), 0, h - top / 2, -depth, S);
    for (const y of [wy, wy + wh]) box(ww + 0.2, 0.14, 0.3, fm, 0, y, -depth + 0.05, S);
    for (const x of [-ww / 2, ww / 2]) box(0.12, wh, 0.3, fm, x, wy + wh / 2, -depth + 0.05, S);
    box(0.06, wh, 0.1, fm, 0, wy + wh / 2, -depth + 0.05, S);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(ww * 2.6, wh * 2.6), new THREE.MeshBasicMaterial({ map: view, toneMapped: false }));
    v.position.set(0, wy + wh / 2, -depth - 2.5); S.add(v);
  } else box(w, h, 0.2, wp(w), 0, h / 2, -depth, S);
  for (const s of [-1, 1]) {
    box(0.2, h, L, wp(L), (s * w) / 2, h / 2, midZ, S);
    if (panel) box(0.24, 1, L, mat({ map: panel([L / 2, 0.5]) }), s * (w / 2 - 0.02), 0.5, midZ, S);
    if (panel && win) box((w - win.w) / 2, 1, 0.24, mat({ map: panel([1, 0.5]) }), (s * (w + win.w)) / 4, 0.5, -depth + 0.02, S);
  }
  box(w, 0.2, L, mat({ color: ceiling }), 0, h + 0.1, midZ, S);
  box(w, 0.16, 0.3, mat({ color: "#E8DCC0" }), 0, h - 0.08, -depth + 0.1, S);
  return S;
}

// ---------- lights ----------
export const ambient = (S, sky, ground, i) => { const l = new THREE.HemisphereLight(sky, ground, i); S.add(l); return l; };
export const pointLight = (S, color, i, dist, x, y, z) => { const l = new THREE.PointLight(color, i, dist, 1.5); l.position.set(x, y, z); S.add(l); return l; };
export function spotLight(S, color, i, from, to, { angle = 1, dist = 9 } = {}) {
  const l = new THREE.SpotLight(color, i, dist, angle, 0.7, 1.4);
  l.position.set(...from); l.target.position.set(...to);
  l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0008; l.shadow.radius = 8;
  S.add(l, l.target);
  return l;
}
export function sunLight(S, color, i, from, to, size = 6) {
  const l = new THREE.DirectionalLight(color, i);
  l.position.set(...from); l.target.position.set(...to);
  l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; l.shadow.radius = 4;
  Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 30 });
  S.add(l, l.target);
  return l;
}

// ---------- furniture ----------
export function sofa(S, x, z, col = "#C9614C") {
  const g = group(S, x, 0, z), a = mat({ map: fabric(col), roughness: 0.95 }), b = mat({ map: fabric(shade(col, 0.72)), roughness: 0.95 });
  box(2.5, 0.28, 0.95, b, 0, 0.24, 0, g); box(2.3, 0.16, 0.85, a, 0, 0.44, 0.05, g); box(2.5, 0.62, 0.24, b, 0, 0.66, -0.38, g);
  for (const s of [-1, 1]) { box(0.24, 0.62, 0.95, b, s * 1.25, 0.36, 0, g); box(1.1, 0.42, 0.18, a, s * 0.57, 0.72, -0.22, g); }
  box(0.34, 0.32, 0.12, mat({ color: "#F2C94C" }), -0.95, 0.66, -0.12, g).rotation.z = 0.2;
  box(0.32, 0.3, 0.12, mat({ color: "#2EC4B6" }), 0.95, 0.66, -0.12, g).rotation.z = -0.2;
  return g;
}
export function rug(S, x, z, col = "#9E4450", edge = "#E8C17A") {
  for (const [geo, c, y] of [[new THREE.CircleGeometry(1.6, 40), col, 0.006], [new THREE.RingGeometry(1.4, 1.46, 48), edge, 0.008]]) {
    const m = new THREE.Mesh(geo, mat({ color: c })); m.scale.set(1.4, 0.7, 1); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; S.add(m);
  }
}
export function floorLamp(S, x, z, on = true) {
  cyl(0.025, 0.025, 1.6, mat({ color: "#D9D2C2" }), x, 0.8, z, S); cyl(0.18, 0.2, 0.04, mat({ color: "#2A2440" }), x, 0.02, z, S);
  const shadeMat = new THREE.MeshStandardMaterial({ color: "#FFC56B", emissive: "#FFB24A", emissiveIntensity: on ? 0.55 : 0, side: THREE.DoubleSide });
  cyl(0.16, 0.28, 0.32, shadeMat, x, 1.72, z, S).castShadow = false;
}
export function table(S, x, z, { w = 0.55, d = 0.45, h = 0.55, col = "#C97B4A" } = {}) {
  box(w, 0.04, d, mat({ color: col }), x, h, z, S);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.04, h, 0.04, mat({ color: shade(col, 0.75) }), x + a * (w / 2 - 0.05), h / 2, z + b * (d / 2 - 0.05), S);
}
/** A cup of chai with steam. Returns update(t). */
export function chai(S, x, y, z) {
  cyl(0.05, 0.045, 0.11, mat({ color: "#F4F1E8" }), x, y + 0.055, z, S); cyl(0.042, 0.042, 0.01, mat({ color: "#9A5A2E" }), x, y + 0.107, z, S);
  const puffs = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, depthWrite: false })); S.add(m); return m; });
  return (t) => puffs.forEach((m, i) => { const p = (t * 0.3 + i / 4) % 1; m.position.set(x + Math.sin(t * 1.4 + i) * 0.02, y + 0.14 + p * 0.28, z); m.material.opacity = 0.16 * Math.sin(p * Math.PI); m.scale.setScalar(1 + p * 1.6); });
}
export function plant(S, x, z, pot = "#C97B4A") {
  cyl(0.2, 0.15, 0.35, mat({ color: pot }), x, 0.175, z, S);
  const g = group(S, x, 0.35, z);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, l = solid(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat({ color: i % 2 ? "#2BB673" : "#1E9E5E" })), Math.cos(a) * 0.12, 0.3, Math.sin(a) * 0.12, g); l.scale.set(0.8, 3.2, 0.35); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }
  return (t) => { g.rotation.z = Math.sin(t * 1.2) * 0.015; };
}
/** A shelf with a row of coloured boxes (books, phone boxes, files). */
export function shelf(S, x, y, z, w, { d = 0.25, colors = ["#E9645A", "#3550A8", "#F2C94C", "#2EC4B6", "#8B7CFF"], itemW = 0.08, itemH = 0.27, gap = 0.02, board = "#8C6A4A", glow = false, fillTo = 1 } = {}) {
  box(w, 0.04, d, mat({ color: board }), x, y, z, S);
  if (glow) box(w, 0.02, 0.02, glowMat("#EAF6FF", 0.5), x, y - 0.03, z + d / 2 - 0.02, S).castShadow = false;
  const n = Math.floor(((w - 0.1) * fillTo) / (itemW + gap));
  for (let i = 0; i < n; i++) { const hh = itemH * (0.88 + rnd(i * 5 + y * 10) * 0.12); box(itemW, hh, d * 0.7, mat({ color: colors[(i + Math.round(y * 3)) % colors.length] }), x - w / 2 + 0.08 + itemW / 2 + i * (itemW + gap), y + 0.02 + hh / 2, z, S); }
}
export function ceilingFan(S, x, y, z, col = "#5A5070") {
  const g = group(S, x, y, z);
  cyl(0.02, 0.02, 0.3, mat({ color: "#2A2440" }), 0, 0.15, 0, g); cyl(0.12, 0.12, 0.1, mat({ color: col }), 0, 0, 0, g);
  for (let i = 0; i < 3; i++) { const b = box(0.85, 0.015, 0.14, mat({ color: col })); b.geometry.translate(0.5, 0, 0); b.rotation.y = (i * Math.PI * 2) / 3; g.add(b); }
  return (t) => { g.rotation.y = t * 4; };
}
export function wallClock(S, x, y, z) {
  cyl(0.2, 0.2, 0.04, mat({ color: "#F4F1E8" }), x, y, z, S, 32).rotation.x = Math.PI / 2;
  const hand = (len, wd, c) => { const m = box(wd, len, 0.01, new THREE.MeshBasicMaterial({ color: c })); m.geometry.translate(0, len / 2 - 0.02, 0); m.position.set(x, y, z + 0.03); S.add(m); return m; };
  hand(0.1, 0.018, "#26242E").rotation.z = 0.9; hand(0.15, 0.012, "#26242E").rotation.z = -1.2;
  const s = hand(0.17, 0.008, "#E0423A");
  return (t) => { s.rotation.z = (-t * Math.PI * 2) / 60; };
}
export function curtains(S, x, y, z, len, col = "#B5485A", half = 1.85) {
  const cs = [-1, 1].map((s) => { const c = group(S, x + s * half, y, z); box(0.55, len, 0.06, mat({ color: col }), 0, -len / 2, 0, c); for (let k = 0; k < 3; k++) box(0.05, len, 0.08, mat({ color: shade(col, 0.82) }), -0.18 + k * 0.18, -len / 2, 0.02, c); return c; });
  box(half * 2 + 0.7, 0.05, 0.05, mat({ color: "#8C7A5A" }), x, y + 0.01, z + 0.03, S);
  return (t) => cs.forEach((c, i) => { c.rotation.z = Math.sin(t * 1.1 + i) * 0.012; });
}
export const airConditioner = (S, x, y, z) => { box(0.9, 0.28, 0.22, mat({ color: "#ECEAE4" }), x, y, z, S); box(0.8, 0.03, 0.02, mat({ color: "#B9B6AE" }), x, y - 0.09, z + 0.115, S); };
/** Fits text on one line at the biggest size that suits the width. */
export function fitText(g, text, x, y, maxW, size, color, weight = 800) {
  let fs = size;
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color;
  do { g.font = `${weight} ${fs}px Inter, sans-serif`; fs -= 2; } while (g.measureText(text).width > maxW && fs > 8);
  g.fillText(text, x, y);
}
/** A poster or a lit screen on the back wall. lines: [{ text, size, color }] */
export function sign(S, x, y, z, w, h, { bg = "#F4F1E8", lines = [], lit = 0, frame = "#26242E" }) {
  const t = paint(Math.round(w * 400), Math.round(h * 400), (g, cw, ch) => {
    g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
    lines.forEach((l, i) => fitText(g, l.text, cw / 2, l.y != null ? l.y * ch : (ch * (i + 1)) / (lines.length + 1), cw * 0.88, (l.size ?? 0.2) * ch, l.color ?? "#26242E"));
  });
  box(w + 0.05, h + 0.05, 0.04, mat({ color: frame }), x, y, z, S);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: "#FFFFFF", emissiveMap: t, emissiveIntensity: lit, roughness: 0.6 }));
  m.position.set(x, y, z + 0.025); S.add(m);
  return m;
}
/** A shop counter with a glass display of phones. Its top is 1.02 m high. */
export function glassCounter(S, x, z, w, { body = "#F1F4F6", accent = "#17A398" } = {}) {
  const g = group(S, x, 0, z);
  box(w, 0.42, 0.62, mat({ color: body }), 0, 0.21, 0, g); box(w + 0.02, 0.07, 0.64, mat({ color: accent }), 0, 0.39, 0, g);
  box(w - 0.04, 0.02, 0.56, glowMat("#DCE8EE", 0.12), 0, 0.44, 0, g).castShadow = false;
  const n = Math.floor(w / 0.24);
  for (let i = 0; i < n; i++) {
    const px = -w / 2 + 0.2 + i * ((w - 0.4) / (n - 1)), ph = group(g, px, 0.6, 0.02); ph.rotation.x = -0.35;
    box(0.12, 0.24, 0.015, mat({ color: "#15161C", roughness: 0.3 }), 0, 0, 0, ph);
    box(0.105, 0.22, 0.004, glowMat(["#FF7AA2", "#5B8DEF", "#FFB347", "#2EC4B6", "#8B7CFF"][i % 5], 0.35), 0, 0, 0.009, ph).castShadow = false;
  }
  const glass = new THREE.MeshStandardMaterial({ color: "#CFE9F2", transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false });
  for (const [gw, gh, gd, gx, gy, gz] of [[w, 0.56, 0.01, 0, 0.72, 0.31]]) { const m = box(gw, gh, gd, glass, gx, gy, gz, g); m.castShadow = m.receiveShadow = false; }
  box(w, 0.56, 0.02, mat({ color: shade(body, 0.86) }), 0, 0.72, -0.3, g);
  for (const s of [-1, 1]) box(0.03, 0.58, 0.62, mat({ color: "#C4CDD3" }), s * (w / 2 - 0.015), 0.72, 0, g);
  box(w + 0.06, 0.035, 0.66, mat({ color: "#D3DADD", roughness: 0.45 }), 0, 1.01, 0, g);
  return g;
}
export function cardMachine(S, x, y, z) {
  const g = group(S, x, y, z); g.rotation.x = -0.35; g.rotation.y = -0.25;
  box(0.13, 0.05, 0.22, mat({ color: "#2B2E3A" }), 0, 0.05, 0, g); box(0.1, 0.01, 0.07, glowMat("#8BE8FF", 0.6), 0, 0.078, -0.05, g);
  for (let i = 0; i < 9; i++) box(0.022, 0.012, 0.016, mat({ color: i === 8 ? "#2BD47D" : "#E8E8EC" }), -0.032 + (i % 3) * 0.032, 0.078, 0.02 + Math.floor(i / 3) * 0.025, g);
  box(0.07, 0.1, 0.004, mat({ color: "#FFFFFF" }), 0, 0.12, -0.11, g);
}

// ---------- an Indian drawing room ----------
/** A carved wooden sofa with cushions: `seats` places. Seat height as sofa(), so people sit on it the same way. */
export function settee(S, x, z, seats = 3, { col = "#A63A4A", wood = "#6B3A22" } = {}) {
  const g = group(S, x, 0, z), w = seats * 0.95 + 0.2, a = mat({ map: fabric(col), roughness: 0.95 }), b = mat({ color: wood, roughness: 0.55 }), hi = mat({ color: shade(wood, 1.35), roughness: 0.5 });
  box(w, 0.12, 0.85, b, 0, 0.32, 0, g); box(w, 0.9, 0.08, b, 0, 0.72, -0.4, g); box(w + 0.1, 0.09, 0.12, hi, 0, 1.19, -0.4, g);
  for (let i = 0; i < seats; i++) { const cx = (i - (seats - 1) / 2) * 0.95; box(0.92, 0.14, 0.78, a, cx, 0.45, 0.03, g); box(0.82, 0.56, 0.1, a, cx, 0.8, -0.32, g); }
  for (const s of [-1, 1]) { box(0.1, 0.09, 0.85, hi, s * (w / 2 + 0.03), 0.72, 0, g); cyl(0.045, 0.045, 0.72, b, s * (w / 2 + 0.03), 0.36, 0.38, g); cyl(0.07, 0.07, 0.1, hi, s * (w / 2 + 0.03), 0.73, 0.4, g); solid(new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), hi), s * (w / 2), 1.26, -0.4, g); }
  return g;
}
/** Low centre table with a plate of laddoos and a tray of chai. Returns update(t). */
export function teaTable(S, x, z, { w = 1.15, d = 0.5, col = "#7A4528" } = {}) {
  table(S, x, z, { w, d, h: 0.42, col });
  box(w * 0.8, 0.008, d * 0.8, mat({ color: "#F4EFE2" }), x, 0.445, z, S);
  cyl(0.15, 0.11, 0.025, mat({ color: "#D9DEE2", metalness: 0.5, roughness: 0.35 }), x - 0.25, 0.465, z, S, 24);
  for (const [a, b, c] of [[-0.06, 0, 0.02], [0.05, 0, 0.05], [0.03, 0, -0.06], [-0.005, 0.07, 0.01]]) solid(new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), mat({ color: "#F0A02E" })), x - 0.25 + a, 0.52 + b, z + c, S);
  return chai(S, x + 0.25, 0.45, z + 0.04);
}
/** Wooden show-cabinet with glass shelves: brass pots, dolls, trophies. */
export function showcase(S, x, z, { w = 1.1, h = 2.1, wood = "#6B3A22" } = {}) {
  const g = group(S, x, 0, z), m = mat({ color: wood, roughness: 0.55 });
  box(w, h, 0.06, mat({ color: "#E7D3AE" }), 0, h / 2, -0.17, g); box(w, 0.6, 0.38, m, 0, 0.3, 0, g); box(w + 0.08, 0.08, 0.44, m, 0, h, 0, g);
  for (const s of [-1, 1]) { box(0.06, h, 0.38, m, s * (w / 2 - 0.03), h / 2, 0, g); cyl(0.02, 0.02, 0.04, mat({ color: "#F2C14E", metalness: 0.5, roughness: 0.4 }), s * 0.08, 0.36, 0.2, g).rotation.x = Math.PI / 2; }
  box(0.015, 0.56, 0.01, mat({ color: shade(wood, 0.6) }), 0, 0.3, 0.195, g);
  const cols = ["#F2C14E", "#D9DEE2", "#E9645A", "#2EC4B6", "#F2C14E", "#8B7CFF", "#F4F1E8", "#F2A32C"];
  [0.62, 1.1, 1.58].forEach((y, r) => { box(w - 0.1, 0.025, 0.32, m, 0, y, 0, g);
    for (let i = 0; i < 4; i++) { const px = -w / 2 + 0.2 + i * ((w - 0.4) / 3), c = mat({ color: cols[(i + r * 3) % 8], roughness: 0.4, metalness: (i + r) % 3 ? 0 : 0.4 }), k = (i + r) % 3;
      if (k === 0) { cyl(0.05, 0.03, 0.1, c, px, y + 0.13, 0, g); cyl(0.045, 0.055, 0.04, mat({ color: "#3A2A20" }), px, y + 0.035, 0, g); cyl(0.012, 0.012, 0.06, c, px, y + 0.07, 0, g); }
      else if (k === 1) { solid(new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), c), px, y + 0.085, 0, g); cyl(0.035, 0.05, 0.06, c, px, y + 0.17, 0, g); }
      else { cyl(0.02, 0.07, 0.17, c, px, y + 0.1, 0, g); solid(new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), mat({ color: "#E0A57E" })), px, y + 0.22, 0, g); } } });
  return g;
}
/** A framed picture painted by draw(g, w, h). */
export function picture(S, x, y, z, w, h, draw, frame = "#B98A3C") {
  box(w + 0.09, h + 0.09, 0.035, mat({ color: frame, roughness: 0.45, metalness: 0.2 }), x, y, z, S);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat({ map: paint(Math.round(w * 400), Math.round(h * 400), draw) }));
  m.position.set(x, y, z + 0.02); S.add(m); return m;
}
/** A made-up wedding couple, drawn flat, for the matchmaker's wall. */
export const couple = (i) => (g, w, h) => {
  g.fillStyle = ["#F6D9C0", "#CFE3E0", "#F3E2A9", "#E3CFE8", "#F2C9C9"][i % 5]; g.fillRect(0, 0, w, h);
  [[0.33, "#7A1F2E", "#C98A5E"], [0.67, ["#D8344A", "#E0702E", "#C22F6B"][i % 3], "#D9A074"]].forEach(([x, c, skin], k) => {
    g.fillStyle = c; g.beginPath(); g.ellipse(w * x, h * 1.02, w * 0.24, h * 0.44, 0, 0, 7); g.fill();
    if (k) { g.beginPath(); g.ellipse(w * x, h * 0.42, w * 0.19, h * 0.22, 0, 0, 7); g.fill(); }
    g.fillStyle = skin; g.beginPath(); g.ellipse(w * x, h * 0.42, w * 0.13, h * 0.15, 0, 0, 7); g.fill();
    if (!k) { g.fillStyle = "#E8B23A"; g.beginPath(); g.ellipse(w * x, h * 0.31, w * 0.16, h * 0.09, 0, 0, 7); g.fill(); }
    g.fillStyle = "#2A1D15"; for (const d of [-1, 1]) { g.beginPath(); g.arc(w * (x + d * 0.045), h * 0.41, w * 0.013, 0, 7); g.fill(); }
    g.strokeStyle = "#8A2A2A"; g.lineWidth = w * 0.014; g.beginPath(); g.arc(w * x, h * 0.45, w * 0.05, 0.4, 2.7); g.stroke();
    g.strokeStyle = i % 2 ? "#F4F1E8" : "#F2A32C"; g.lineWidth = w * 0.045; g.beginPath(); g.moveTo(w * (x - 0.13), h * 0.62); g.quadraticCurveTo(w * x, h * 1.05, w * (x + 0.13), h * 0.62); g.stroke();
  });
};
/** A string of marigolds and mango leaves. Returns update(t). */
export function toran(S, x, y, z, w) {
  const g = group(S, x, y, z), n = Math.round(w / 0.09), a = mat({ color: "#F2902A" }), b = mat({ color: "#F7C02F" }), leaf = mat({ color: "#2E8B4E" }), geo = new THREE.SphereGeometry(0.045, 10, 8);
  for (let i = 0; i <= n; i++) { const u = i / n, dip = 0.13 * Math.sin(u * Math.PI * 4) ** 2; solid(new THREE.Mesh(geo, i % 2 ? a : b), (u - 0.5) * w, -dip, 0, g).castShadow = false; if (i % 6 === 3) for (let k = 1; k < 4; k++) solid(new THREE.Mesh(geo, k % 2 ? b : a), (u - 0.5) * w, -dip - k * 0.08, 0, g).castShadow = false; if (i % 6 === 0) { const l = solid(new THREE.Mesh(geo, leaf), (u - 0.5) * w, -dip - 0.09, 0, g); l.scale.set(0.6, 1.9, 0.3); l.castShadow = false; } }
  return (t) => { g.rotation.x = 0.03 * Math.sin(t * 1.1); };
}

// ---------- a market lane ----------
/** Dusk or day sky with a row of buildings, for the end of a street. */
export const streetView = (evening = true) => paint(2048, 1024, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h);
  (evening ? ["#2B2A66", "#8A4C8C", "#F0925E"] : ["#5FB2EA", "#A9D8F2", "#E8F3F4"]).forEach((c, i) => sky.addColorStop(i / 2.4, c));
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) {
    const bw = 110 + rnd(i) * 70, bh = 330 + rnd(i + 40) * 330, bx = i * 132 - 20; g.fillStyle = (evening ? ["#4A3A6E", "#5C4478", "#3E3566"] : ["#D9B98E", "#B9C7CE", "#E0A98C"])[i % 3]; g.fillRect(bx, h - bh, bw, bh);
    g.fillStyle = evening ? "#352C58" : "#9A8468"; g.fillRect(bx - 5, h - bh - 10, bw + 10, 12);
    if (i % 3 === 0) { g.fillStyle = "#1E1B2E"; g.fillRect(bx + 20, h - bh - 60, 44, 46); } // rooftop water tank
    for (let r = 0; r < bh / 62; r++) for (let c = 0; c < 3; c++) { g.fillStyle = evening ? ((i * 13 + r * 7 + c * 5) % 5 < 3 ? "#FFCB76" : "#2C254A") : "#6E8494"; g.fillRect(bx + 16 + c * (bw - 32) / 2.6, h - bh + 22 + r * 62, 22, 32); }
  }
});
/** A loan stall: striped awning, app-icon sign on top, counter with an offer. Its counter is 0.92 m high. */
export function stall(S, x, z, { w = 1.6, col = "#5B4BE0", light = "#FFFFFF", icon = "₹", name = "LOAN", offer = "", lit = true } = {}) {
  const g = group(S, x, 0, z), post = mat({ color: "#D8D2C4" });
  box(w, 2.3, 0.08, mat({ color: shade(col, 0.55) }), 0, 1.15, -1.0, g); // back
  for (const s of [-1, 1]) { box(0.05, 2.35, 0.05, post, s * (w / 2 - 0.03), 1.175, 0.02, g); box(0.05, 2.3, 1.0, mat({ color: shade(col, 0.7) }), s * (w / 2 - 0.03), 1.15, -0.5, g); }
  const front = paint(640, 330, (c, cw, ch) => { c.fillStyle = col; c.fillRect(0, 0, cw, ch); c.fillStyle = light; c.beginPath(); c.roundRect(26, 40, cw - 52, ch - 80, 24); c.fill(); fitText(c, offer, cw / 2, ch / 2, cw - 100, 92, "#1C1C22", 900); });
  box(w, 0.88, 0.4, mat({ color: shade(col, 0.8) }), 0, 0.44, -0.2, g); box(w + 0.06, 0.05, 0.48, mat({ color: "#F1E9D8" }), 0, 0.9, -0.2, g);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, 0.72), mat({ map: front })); f.position.set(0, 0.45, 0.006); g.add(f);
  const stripes = paint(512, 64, (c, cw, ch) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#F7F2E6" : col; c.fillRect(i * 64, 0, 64, ch); } });
  const aw = box(w + 0.16, 0.04, 0.75, mat({ map: stripes }), 0, 2.36, 0.05, g); aw.rotation.x = 0.32;
  for (let i = 0; i < 8; i++) { const v = new THREE.Mesh(new THREE.CircleGeometry((w + 0.16) / 16, 18, Math.PI, Math.PI), mat({ color: i % 2 ? "#F7F2E6" : col, side: THREE.DoubleSide })); v.position.set(-(w + 0.16) / 2 + ((i + 0.5) * (w + 0.16)) / 8, 2.25, 0.415); g.add(v); } // scalloped edge
  // the sign: a rounded app icon and a name
  const s = paint(768, 256, (c, cw, ch) => { c.clearRect(0, 0, cw, ch); c.fillStyle = "#17171D"; c.beginPath(); c.roundRect(4, 28, cw - 8, ch - 56, 40); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(24, 14, 228, 228, 56); c.fill(); fitText(c, icon, 138, 138, 190, 150, "#FFFFFF", 900); fitText(c, name, 502, 132, 440, 84, "#FFFFFF", 900); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.98, w * 0.327), new THREE.MeshStandardMaterial({ map: s, transparent: true, emissive: "#FFFFFF", emissiveMap: s, emissiveIntensity: lit ? 0.45 : 0.1 })); m.position.set(0, 2.78, 0.0); g.add(m);
  return g;
}
/** Bulbs on a sagging wire. */
export function stringLights(S, x1, x2, y, z, n = 14, sag = 0.3, on = true) {
  const m = on ? glowMat("#FFD27A", 1.1) : mat({ color: "#FFF1D6" }), geo = new THREE.SphereGeometry(0.04, 10, 8);
  for (let i = 0; i <= n; i++) { const u = i / n, b = solid(new THREE.Mesh(geo, m), x1 + (x2 - x1) * u, y - sag * 4 * u * (1 - u), z, S); b.castShadow = b.receiveShadow = false; if (i) { const a = (i - 0.5) / n, wire = box(Math.abs(x2 - x1) / n * 1.02, 0.008, 0.008, mat({ color: "#1E1B2E" }), x1 + (x2 - x1) * a, y + 0.035 - sag * 4 * a * (1 - a), z, S); wire.rotation.z = Math.atan(-sag * 4 * (1 - 2 * a) / (x2 - x1)); wire.castShadow = false; } }
}
/** A parked auto-rickshaw, seen from the side. */
export function auto(S, x, z, turn = 0) {
  const g = group(S, x, 0, z); g.rotation.y = turn; const y = mat({ color: "#F4C21F", roughness: 0.5 }), gr = mat({ color: "#1F7A4A", roughness: 0.5 }), k = mat({ color: "#1C1C22" });
  box(1.5, 0.42, 0.95, gr, 0, 0.5, 0, g); box(1.45, 0.1, 1.0, y, 0.02, 1.52, 0, g); box(0.5, 0.75, 0.95, y, 0.52, 1.1, 0, g); box(0.4, 0.45, 0.8, gr, -0.85, 0.55, 0, g); box(0.05, 0.62, 0.85, mat({ color: "#BFE0EA", roughness: 0.2 }), -0.72, 1.12, 0, g).rotation.z = -0.25; box(0.55, 0.12, 0.8, k, 0.2, 0.76, 0, g);
  for (const s of [-1, 1]) { cyl(0.2, 0.2, 0.1, k, 0.5, 0.2, s * 0.45, g, 20).rotation.x = Math.PI / 2; } cyl(0.2, 0.2, 0.1, k, -0.85, 0.2, 0, g, 20).rotation.x = Math.PI / 2; solid(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), glowMat("#FFF1C9", 0.6)), -1.07, 0.65, 0, g);
  return g;
}
